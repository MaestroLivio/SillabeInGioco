#!/usr/bin/env python3
"""Worker di sintesi per la voce Piper «Serena» (it_IT-serena-high).

Carica il modello una sola volta e sintetizza un elenco di clip descritte in
un file JSON. Ogni job può essere:

  { "id": "0001", "mode": "text", "text": "Il gatto beve il latte",
    "length_scale": 1.25, "sentence_silence": 0.3 }

oppure, per le sillabe e i fonemi, con i fonemi IPA (sintassi Piper `[[ … ]]`):

  { "id": "0001", "mode": "ipa", "text": "kˈe", "length_scale": 1.35 }

Per i fonemi si aggiunge `phonemes` (simboli da tenere) ed `extend_ms`:
il taglio usa l'allineamento dei fonemi restituito da Piper, così il file
contiene solo il suono richiesto (senza la vocale portatrice).

Per le sillabe e le parole isolate che finiscono in consonante si aggiunge
`keep_tokens` (numero di fonemi iniziali da tenere, spazi compresi) e
`skip_tokens` (quanti saltarne all'inizio, per esempio la /s/ di «stˈata»): il
taglio è posizionale e conserva esattamente il contesto richiesto.
`trim_end_ms` accorcia la fine del target di alcuni millisecondi
(l'allineamento include la vocale portatrice nell'ultima consonante);
`support_ms`/`support_gain` aggiungono un appoggio neutro brevissimo e sfumato
del fonema successivo (dopo le occlusive finali, per far sentire lo scoppio);
`fade_out_ms` e `fade_in_ms` fanno le dissolvenze di uscita/attacco.

Con `pulisci_hf: true` la banda alta (sopra ~3,2 kHz) viene ripulita dal
ronzio periodico che il modello mette in alcune fricative (s, sc, ts, tʃ, dʒ):
si conservano spettro e inviluppo, ma le fasi della banda alta diventano
casuali. La banda sotto ~2,5 kHz (vocali, sonorità) resta invariata.

Uso:
  python piper_worker.py --jobs jobs.json --model it_IT-serena-high.onnx --out cartella

Richiede piper-tts con il supporto `alignment` (pacchetto onnx), installato
da scripts/voce/setup.sh.
"""
import argparse
import io
import json
import os
import sys
import time
import wave
import warnings

warnings.filterwarnings("ignore")


def leggi_wav(buf):
    """Restituisce (canali, larghezza_campione, frequenza, n_frame, byte)."""
    with wave.open(buf, "rb") as wf:
        return (wf.getnchannels(), wf.getsampwidth(), wf.getframerate(),
                wf.getnframes(), wf.readframes(wf.getnframes()))


def taglia_con_allineamento(alignment, frames_bytes, sr, ch, sw, phonemes, extend_ms=0,
                            support_ms=0, trim_start_ms=0):
    """Taglia i byte audio dal primo all'ultimo fonema richiesto.

    L'allineamento di Piper è un elenco di PhonemeAlignment con `phoneme` e
    `num_samples`: i segmenti sono consecutivi, quindi la posizione assoluta
    si ottiene sommando le durate. Restituisce i byte del taglio.

    `support_ms` aggiunge after l'ultimo fonema i primi millisecondi del
    fonema successivo (per esempio l'inizio della vocale portatrice, che
    resta come appoggio brevissimo). `trim_start_ms` toglie l'attacco.
    """
    voluti = set(phonemes)
    pos = 0
    inizio = None
    fine = None
    for a in alignment or []:
        dur = int(a.num_samples)
        if a.phoneme in voluti:
            if inizio is None:
                inizio = pos
            fine = pos + dur
        pos += dur
    if inizio is None or fine is None:
        trovati = [a.phoneme for a in (alignment or [])]
        raise RuntimeError("fonema %s assente nell'allineamento (trovati: %s)" % (phonemes, trovati))
    fine += int(round((float(extend_ms) + float(support_ms)) * sr / 1000.0))
    inizio += int(round(float(trim_start_ms) * sr / 1000.0))
    n_frame = len(frames_bytes) // (ch * sw)
    inizio = max(0, min(inizio, n_frame))
    fine = max(inizio, min(fine, n_frame))
    return frames_bytes[inizio * ch * sw:fine * ch * sw], (fine - inizio)


def taglia_posizionale(alignment, frames_bytes, sr, ch, sw, keep_tokens, support_ms=0,
                       trim_start_ms=0, trim_end_ms=0, skip_tokens=0):
    """Taglia dal token `skip_tokens` ai successivi `keep_tokens` token.

    I token `^` e `$` (inizio/fine frase) non contano; gli spazi sì. Restituisce
    (byte del taglio, numero di campioni, fine del target in campioni relativi
    all'inizio del taglio, campioni di appoggio richiesti). L'appoggio
    (`support_ms`) è l'inizio del token successivo, che verrà attenuato e
    sfumato da `applica_coda`.
    """
    pos = 0
    visti = 0
    inizio = None
    fine_target = None
    skip_tokens = max(0, int(skip_tokens or 0))
    ultimo = skip_tokens + max(1, int(keep_tokens)) - 1
    for a in alignment or []:
        dur = int(a.num_samples)
        if a.phoneme not in ("^", "$"):
            if visti == skip_tokens:
                inizio = pos
            if visti == ultimo:
                fine_target = pos + dur
            visti += 1
        pos += dur
    if inizio is None or fine_target is None:
        trovati = [a.phoneme for a in (alignment or [])]
        raise RuntimeError("token %d..%d assenti nell'allineamento (trovati: %s)" % (skip_tokens, ultimo, trovati))
    n_frame = len(frames_bytes) // (ch * sw)
    inizio += int(round(float(trim_start_ms) * sr / 1000.0))
    inizio = max(0, min(inizio, n_frame))
    fine_target -= int(round(float(trim_end_ms) * sr / 1000.0))
    fine_target = max(inizio, fine_target)
    supporto = max(0, int(round(float(support_ms) * sr / 1000.0)))
    fine = min(n_frame, fine_target + supporto)
    fine = max(inizio, fine)
    fine_target_rel = max(0, fine_target - inizio)
    return frames_bytes[inizio * ch * sw:fine * ch * sw], (fine - inizio), fine_target_rel, supporto


def applica_coda(frames_bytes, ch, sw, sr, fine_target_rel, support_samples,
                 support_gain=1.0, fade_out_ms=0.0, fade_in_ms=0.0):
    """Attenua e sfuma l'appoggio dopo il target, sfuma l'uscita e l'attacco."""
    if ch != 1 or sw != 2:
        return frames_bytes
    import numpy as np
    x = np.frombuffer(frames_bytes, dtype="<i2").astype(np.float64) / 32768.0
    n = len(x)
    if support_samples > 0:
        s = max(0, min(int(fine_target_rel), n))
        e = min(n, s + support_samples)
        L = e - s
        if L > 0:
            guadagno = max(0.0, min(1.0, float(support_gain)))
            # appoggio neutro brevissimo: parte attenuato e sfuma subito a
            # zero, così lo scoppio della consonante si sente ma non diventa
            # una seconda vocale piena.
            k = (np.arange(L) + 0.5) / L
            env = guadagno * 0.5 * (1.0 + np.cos(np.pi * k))
            x[s:e] *= env
    if fade_out_ms and fade_out_ms > 0:
        f = min(n, int(round(float(fade_out_ms) * sr / 1000.0)))
        if f > 0:
            k = (np.arange(f) + 0.5) / f
            x[-f:] *= 0.5 * (1.0 + np.cos(np.pi * k))
    if fade_in_ms and fade_in_ms > 0:
        f = min(n, int(round(float(fade_in_ms) * sr / 1000.0)))
        if f > 0:
            k = (np.arange(f) + 0.5) / f
            x[:f] *= 0.5 * (1.0 - np.cos(np.pi * k))
    y = np.clip(x, -1.0, 1.0)
    return (y * 32767.0).round().astype("<i2").tobytes()


def pulisci_fricative_hf(x, sr, fc=3200.0, larghezza=450.0, seed=12345):
    """Toglie il ronzio periodico dalla banda alta, senza toccare le vocali.

    x: campioni float in [-1, 1]. La banda sotto ~2,4 kHz si riprende con
    una maschera morbida (FFT); sopra fc la magnitudine per frame STFT resta
    quella originale, ma la fase diventa casuale. Così il rumore conserva
    spettro e inviluppo ma perde la periodicità (~191 Hz) che si sente come
    ronzio.
    """
    import numpy as np
    x = np.asarray(x, dtype=np.float64)
    n = len(x)
    if n < 256:
        return x.copy()
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1.0 / sr)
    m = 0.5 * (1.0 + np.tanh((f - fc) / larghezza))   # 0 sotto ~2,4k, 1 sopra ~4k
    basso = np.fft.irfft(X * (1.0 - m), n)
    nfft = 512 if n >= 512 else 256
    hop = nfft // 4
    finestra = np.hanning(nfft + 1)[:-1]
    p = nfft
    xp = np.concatenate([np.zeros(p), x, np.zeros(p)])
    nfr = 1 + (len(xp) - nfft) // hop
    rng = np.random.default_rng(seed)
    kmin = int(np.ceil(fc / (sr / float(nfft))))
    y = np.zeros(len(xp))
    norm = np.zeros(len(xp))
    w2 = finestra * finestra
    for k in range(nfr):
        a = k * hop
        fr = xp[a:a + nfft] * finestra
        mag = np.abs(np.fft.rfft(fr))
        ph = rng.uniform(-np.pi, np.pi, len(mag))
        ph[:kmin] = 0.0
        mag[:kmin] = 0.0
        y[a:a + nfft] += np.fft.irfft(mag * np.exp(1j * ph), nfft) * finestra
        norm[a:a + nfft] += w2
    ok = norm > 1e-9
    y[ok] /= norm[ok]
    return basso + y[p:p + n]


def pulisci_banda_alta(frames_bytes, ch, sw, sr):
    """Applica pulisci_fricative_hf a un WAV PCM 16 bit mono (come quelli di Piper)."""
    if ch != 1 or sw != 2:
        return frames_bytes
    import numpy as np
    x = np.frombuffer(frames_bytes, dtype="<i2").astype(np.float64) / 32768.0
    y = pulisci_fricative_hf(x, sr)
    y = np.clip(y, -1.0, 1.0)
    return (y * 32767.0).round().astype("<i2").tobytes()


def main():
    ap = argparse.ArgumentParser(description="Sintesi batch con Piper (voce Serena).")
    ap.add_argument("--jobs", required=True, help="file JSON con l'elenco dei job")
    ap.add_argument("--model", required=True, help="file .onnx del modello Piper")
    ap.add_argument("--out", required=True, help="cartella dei WAV generati")
    ap.add_argument("--progress", type=int, default=20, help="stampa una riga ogni N clip")
    args = ap.parse_args()

    if not os.path.isfile(args.model):
        print("ERR modello Piper assente: %s" % args.model, file=sys.stderr)
        return 2
    try:
        from piper import PiperVoice, SynthesisConfig
    except Exception as e:  # pragma: no cover
        print("ERR piper-tts non installato (%s): esegui bash scripts/voce/setup.sh" % e, file=sys.stderr)
        return 2

    with open(args.jobs, encoding="utf-8") as f:
        jobs = json.load(f)
    if not isinstance(jobs, list):
        print("ERR jobs.json deve contenere una lista", file=sys.stderr)
        return 2

    os.makedirs(args.out, exist_ok=True)
    serve_allineamento = any(j.get("phonemes") or j.get("keep_tokens") for j in jobs)
    try:
        voice = PiperVoice.load(args.model, include_alignments=serve_allineamento)
    except Exception as e:
        print("ERR caricamento modello: %s" % e, file=sys.stderr)
        return 2

    t0 = time.time()
    fatti = 0
    errori = 0
    for i, job in enumerate(jobs, 1):
        ident = str(job.get("id", i))
        try:
            testo = str(job["text"])
            if job.get("mode") == "ipa":
                testo = "[[ %s ]]" % testo

            def numero(chiave, predefinito):
                v = job.get(chiave)
                return predefinito if v is None else float(v)

            cfg = SynthesisConfig(
                length_scale=numero("length_scale", 1.25),
                # Valori stabili: con noise_w_scale 0.8 le durate cambiavano
                # troppo (vocali da 0,03 s in «uva» e «chi»).
                noise_scale=numero("noise_scale", 0.5),
                noise_w_scale=numero("noise_w_scale", 0.2),
                sentence_silence=numero("sentence_silence", 0.0),
            )
            buf = io.BytesIO()
            with wave.open(buf, "wb") as wf:
                alignment = voice.synthesize_wav(
                    testo, wf, syn_config=cfg, include_alignments=serve_allineamento
                )
            buf.seek(0)
            ch, sw, sr, n_frame, frames = leggi_wav(buf)

            if job.get("keep_tokens"):
                frames, n_frame, fine_target, supporto = taglia_posizionale(
                    alignment, frames, sr, ch, sw,
                    int(job["keep_tokens"]), job.get("support_ms", 0),
                    job.get("trim_start_ms", 0), job.get("trim_end_ms", 0),
                    job.get("skip_tokens", 0)
                )
                if job.get("support_ms") or job.get("fade_out_ms") or job.get("fade_in_ms") or job.get("support_gain") is not None:
                    frames = applica_coda(
                        frames, ch, sw, sr, fine_target, supporto,
                        job.get("support_gain", 1.0) if job.get("support_ms") else 1.0,
                        job.get("fade_out_ms", 0), job.get("fade_in_ms", 0)
                    )
                    n_frame = len(frames) // (ch * sw)
            elif job.get("phonemes"):
                frames, n_frame = taglia_con_allineamento(
                    alignment, frames, sr, ch, sw,
                    job["phonemes"], job.get("extend_ms", 0),
                    job.get("support_ms", 0), job.get("trim_start_ms", 0)
                )
            if job.get("pulisci_hf"):
                frames = pulisci_banda_alta(frames, ch, sw, sr)
                n_frame = len(frames) // (ch * sw)
            if n_frame <= 0:
                raise RuntimeError("audio vuoto")

            out_file = os.path.join(args.out, ident + ".wav")
            with wave.open(out_file, "wb") as wf:
                wf.setnchannels(ch)
                wf.setsampwidth(sw)
                wf.setframerate(sr)
                wf.writeframes(frames)
            fatti += 1
            if args.progress > 0 and (i % args.progress == 1 or i == len(jobs)):
                print("[voce] %d/%d · %s · %.2fs" % (i, len(jobs), ident, n_frame / float(sr)), flush=True)
        except Exception as e:
            errori += 1
            print("[voce] ERRORE %s: %s" % (ident, e), flush=True)

    print("[voce] fine: %d clip in %.1fs, %d errori" % (fatti, time.time() - t0, errori), flush=True)
    return 0 if errori == 0 else 1


if __name__ == "__main__":
    sys.exit(main())

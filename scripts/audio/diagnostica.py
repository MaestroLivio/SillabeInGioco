#!/usr/bin/env python3
"""Diagnostica acustica dei clip audio generati (sillabe e parole).

Non si fida della sintesi: analizza i file MP3 finali e controlla che il suono
atteso sia davvero presente.
  - vocali: formanti (LPC) del nucleo più sonoro confrontati con le vocali di
    riferimento in audio/fonemi (a, e, i, o, u);
  - attacco: energia e centroide dello scoppio/frizione prima della vocale
    (per esempio /t/ troppo basso o /k/ davanti a /i/ trasformato in [tʃ]);
  - coda: chiusura e scoppio/rumore dell'ultima consonante (p/t/k/b/d/g,
    f/s/ʃ, nasali e liquide), con l'eventuale appoggio neutro finale.

Uso: python3 scripts/audio/diagnostica.py [--gruppo=syl|parole|all] [--json=file]
Uscita: tabella delle misure e elenco dei clip da controllare.
"""
import json, math, os, subprocess, sys
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
AUDIO = os.path.join(ROOT, "audio")
SR = 22050
VOCALI = "aeiouɛɔ"
FONEMI = ["a", "e", "i", "o", "u"]

def decodifica(path):
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.int16).astype(np.float64) / 32768.0

def frame_feats(x, hop=0.01, win=0.02):
    W = int(win * SR); H = int(hop * SR); out = []
    f = np.fft.rfftfreq(W, 1.0 / SR)
    for i in range(0, max(0, len(x) - W + 1), H):
        s = x[i:i + W]
        r = 10.0 * math.log10(float(np.mean(s * s)) + 1e-12)
        s2 = s - s.mean()
        ac = np.correlate(s2, s2, "full")[len(s2) - 1:]
        ac = ac / (ac[0] + 1e-12) if ac[0] > 0 else ac
        v = float(ac[45:260].max()) if len(ac) > 260 else 0.0
        sp = np.abs(np.fft.rfft(s * np.hanning(W))) ** 2
        lo = 10.0 * math.log10(float(sp[(f >= 100) & (f < 1200)].sum()) + 1e-12)
        hi = 10.0 * math.log10(float(sp[(f >= 2500) & (f < 8000)].sum()) + 1e-12)
        out.append((i / SR, r, lo, hi, v))
    return out

def decima(x, factor=2):
    n = len(x); X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1.0 / SR)
    X[f > (SR / factor) * 0.45] = 0
    return np.fft.irfft(X, n)[::factor]

def lpc(x, order):
    w = x * np.hamming(len(x))
    r = np.correlate(w, w, "full")[len(w) - 1:len(w) + order]
    if r[0] <= 1e-12: return None
    a = np.zeros(order + 1); a[0] = 1.0; e = r[0]
    for i in range(1, order + 1):
        acc = r[i] + np.sum(a[1:i] * r[i - 1:0:-1])
        k = acc / e if e > 1e-12 else 0.0
        an = a.copy()
        for j in range(1, i): an[j] = a[j] - k * a[i - j]
        an[i] = -k; a = an; e *= (1.0 - k * k)
        if e <= 1e-12: break
    return a

def formanti(seg, sr=SR // 2, order=10):
    seg = seg - seg.mean()
    if len(seg) < 150 or np.std(seg) < 3e-4: return None
    y = np.append(seg[0], seg[1:] - 0.97 * seg[:-1])
    a = lpc(y, order)
    if a is None: return None
    fr = []
    for r in np.roots(a):
        if np.imag(r) > 0:
            f = np.angle(r) * sr / (2 * np.pi)
            bw = -0.5 * (sr / (2 * np.pi)) * math.log(abs(r) + 1e-12)
            if 150 < f < 4500 and bw < 500: fr.append(f)
    fr.sort()
    return fr[:2] if len(fr) >= 2 else None

def traccia_formanti(x, hop=0.01, win=0.025):
    d = decima(x, 2); sr2 = SR // 2
    n = int(win * sr2); h = int(hop * sr2); out = []
    W = int(0.02 * SR); H = int(hop * SR)
    for i in range(0, max(0, len(d) - n + 1), h):
        seg = d[i:i + n]
        j = i * 2
        s = x[j:j + W]
        r = 10.0 * math.log10(float(np.mean(s * s)) + 1e-12) if len(s) else -99
        f = formanti(seg, sr2, 10)
        out.append((i * 2 / SR, r, f))
    return out

def reference_vocali():
    refs = {}
    for v in FONEMI:
        p = os.path.join(AUDIO, "fonemi", v + ".mp3")
        x = decodifica(p)
        fe = frame_feats(x)
        t0 = next(((t, r) for t, r, lo, hi, vv in fe if r > -42), (0, -40))[0]
        tr = traccia_formanti(x, 0.01, 0.025)
        vals = [f[:2] for t, r, f in tr if f and r > -30 and t >= t0 + 0.02]
        refs[v] = tuple(float(z) for z in np.median(np.array(vals), axis=0)) if vals else None
    return refs

def analizza_clip(path, ipa, refs):
    x = decodifica(path)
    dur = len(x) / SR
    fe = frame_feats(x)
    attivi = [f for f in fe if f[1] > -42]
    if not attivi:
        return {"durata": round(dur, 2), "errore": "vuoto"}
    t0 = attivi[0][0]; t1 = attivi[-1][0] + 0.02
    mx = max(f[1] for f in attivi)
    base = [c for c in ipa if c not in "ˈˌː"]
    voc_attese = [c for c in base if c in VOCALI]
    ultimo = base[-1] if base else ""
    primo = base[0] if base else ""
    # nucleo vocalico: frame più sonori (fra il 15% e il 85% del tratto attivo)
    tr = traccia_formanti(x, 0.01, 0.025)
    candidati = [(t, r, f) for t, r, f in tr if f and t0 + 0.01 <= t <= t1 - 0.01 and r > mx - 12]
    voc = None; dist = None
    if candidati and refs:
        med = np.median(np.array([f[:2] for _, _, f in candidati]), axis=0)
        migliore = None
        for v, rr in refs.items():
            if rr is None: continue
            d = ((med[0] - rr[0]) / 260.0) ** 2 + ((med[1] - rr[1]) / 520.0) ** 2
            if migliore is None or d < migliore[1]: migliore = (v, d)
        voc = (float(med[0]), float(med[1]), migliore[0], float(migliore[1]))
    # consonante iniziale: frame prima della prima vocale periodica
    vo = None
    for t, r, lo, hi, v in fe:
        if t < t0: continue
        if v > 0.55 and r > -22:
            vo = t; break
    if vo is None: vo = min(t1, t0 + 0.08)
    pre = [f for f in fe if t0 <= f[0] <= max(t0 + 0.005, vo - 0.005)]
    a = int(t0 * SR); b = int(min(len(x), vo * SR + 0.01 * SR))
    s = x[a:b]
    cen = 0.0; frachi = 0.0; pot = -99.0
    if len(s) > 80:
        X = np.abs(np.fft.rfft(s * np.hanning(len(s)))) ** 2
        fr = np.fft.rfftfreq(len(s), 1.0 / SR)
        m = (fr >= 200) & (fr < 9000)
        if X[m].sum() > 0:
            cen = float((fr[m] * X[m]).sum() / X[m].sum())
            frachi = float(X[m & (fr >= 3000)].sum() / X[m].sum())
        pot = max([f[1] for f in pre], default=-99)
    # coda: ultimo 45% del tratto attivo
    coda_t = t1 - max(0.06, (t1 - t0) * 0.40)
    coda = [f for f in fe if f[0] >= coda_t]
    coda_mx = max([f[1] for f in coda], default=-99)
    coda_hi = max([f[3] - f[2] for f in coda], default=-99)
    # chiusura: minimo locale prima dell'ultimo 25% (per le occlusive)
    taglio = t1 - max(0.025, (t1 - t0) * 0.12)
    chius = [f for f in fe if coda_t <= f[0] <= taglio]
    chius_min = min([f[1] for f in chius], default=-99)
    return {
        "durata": round(dur, 3),
        "attivo": round(t1 - t0, 3),
        "voc": voc,
        "voc_attese": voc_attese,
        "inizio": {"primo": primo, "gap_ms": round((vo - t0) * 1000), "pot": round(pot, 1), "centroide": round(cen), "frac_hi": round(frachi, 2)},
        "coda": {"ultimo": ultimo, "coda_mx": round(coda_mx, 1), "coda_hi": round(coda_hi, 1), "chius_min": round(chius_min, 1), "rel_max": round(mx, 1)}
    }

def giudica(ipa, m):
    avvisi = []
    if "errore" in m: return [m["errore"]]
    base = [c for c in ipa if c not in "ˈˌː"]
    voc_attese = m["voc_attese"]; ultimo = base[-1] if base else ""; primo = base[0] if base else ""
    if m["durata"] < 0.14: avvisi.append("durata molto breve")
    if m["voc"]:
        f1, f2, v, dist = m["voc"]
        # confronto per categoria ampia: e/ɛ insieme, o/ɔ insieme
        def cat(c): return {"ɛ": "e", "ɔ": "o"}.get(c, c)
        attese = set(cat(c) for c in voc_attese)
        # con due vocali (ia, io, uo, au...) la mediana dei formanti non basta:
        # si controlla solo la vocale singola
        if len(voc_attese) == 1 and cat(v) not in attese and dist < 1.2:
            avvisi.append("vocale %s al posto di %s (F1 %.0f F2 %.0f)" % (v, "".join(voc_attese), f1, f2))
        if len(voc_attese) == 1 and "u" in attese and f2 > 1900 and cat(v) != "u":
            avvisi.append("u avanzata/errata (F2 %.0f)" % f2)
    ini = m["inizio"]
    # controllo dell'attacco solo per una consonante singola seguita da vocale
    semplice = len(base) >= 2 and base[1] in VOCALI
    if semplice and primo in "pbtdkɡg":
        if primo in "ptk" and ini["gap_ms"] < 12 and ini["pot"] < -30:
            avvisi.append("scoppio iniziale assente/debole")
        if primo in "ptk" and ini["pot"] < -35:
            avvisi.append("attacco sordo debole")
        if primo in "bdɡg" and ini["gap_ms"] > 125:
            avvisi.append("attacco troppo lungo/fricativo")
        if primo == "t" and base[1] == "a" and ini["centroide"] < 3200:
            avvisi.append("t con scoppio poco nitido (rischio k)")
        if primo == "p" and base[1] in "aeɛ" and ini["centroide"] < 1500:
            avvisi.append("p con scoppio poco nitido")
        if primo == "k" and base[1] in "ieɛ" and ini["gap_ms"] > 70 and ini["frac_hi"] > 0.25:
            avvisi.append("k davanti a vocale palatale (possibile [tʃ])")
        if primo == "ɡ" and base[1] in "ieɛ" and ini["gap_ms"] > 75 and ini["frac_hi"] > 0.25:
            avvisi.append("g dura davanti a vocale palatale (possibile [dʒ])")
    co = m["coda"]
    if ultimo in "ptkbdɡg":
        if co["chius_min"] > -20 and co["coda_hi"] < 6:
            avvisi.append("occlusiva finale senza chiusura/scoppio netto")
    if ultimo in "fsʃ":
        if co["coda_hi"] < 3 and co["coda_mx"] < -25:
            avvisi.append("fricativa finale debole")
    if ultimo in "mnɲlrʎ":
        if co["coda_mx"] < -30:
            avvisi.append("sonorante finale debole")
    return avvisi

def main():
    gruppo = "syl"
    solo_json = None
    for a in sys.argv[1:]:
        if a.startswith("--gruppo="): gruppo = a.split("=", 1)[1]
        if a.startswith("--json="): solo_json = a.split("=", 1)[1]
    man = json.load(open(os.path.join(AUDIO, "manifest.json"), encoding="utf-8"))
    refs = reference_vocali()
    voci = []
    for g in (["syl", "parole", "frasiViaggio"] if gruppo == "all" else [gruppo]):
        for k, e in man.get("groups", {}).get(g, {}).items():
            if not e.get("file"): continue
            if g == "syl" and e.get("ipa"):
                voci.append((g, k, e["file"], e["ipa"]))
            elif g == "parole":
                ipa = e.get("ipa")
                if not ipa:
                    try:
                        ipa = subprocess.run(["espeak-ng", "-v", "it", "--ipa", "-q", k], capture_output=True, text=True).stdout.strip()
                        ipa = ipa.replace("\u200d", "").replace("ɪ", "i").replace("ʊ", "u").replace("g", "ɡ")
                    except Exception:
                        ipa = ""
                if ipa: voci.append((g, k, e["file"], ipa))
            if e.get("varianti"):
                for vk, ve in e["varianti"].items():
                    if ve.get("file") and ve.get("ipa"): voci.append((g, k + "/" + vk, ve["file"], ve["ipa"]))
    risultati = []; tutti_avvisi = 0
    for g, k, rel, ipa in voci:
        p = os.path.join(ROOT, rel)
        if not os.path.exists(p): continue
        m = analizza_clip(p, ipa, refs)
        av = giudica(ipa, m)
        if av: tutti_avvisi += 1
        risultati.append({"gruppo": g, "id": k, "file": rel, "ipa": ipa, "misure": m, "avvisi": av})
        if av:
            print("! %-10s %-7s ipa=%-9s %s" % (g, k, ipa, "; ".join(av)))
    print("\n%s: %d clip analizzati, %d con avvisi" % (gruppo, len(risultati), tutti_avvisi))
    if refs: print("riferimenti vocali F1/F2:", {k: (round(v[0]), round(v[1])) if v else None for k, v in refs.items()})
    if solo_json:
        json.dump(risultati, open(solo_json, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print("report:", solo_json)

if __name__ == "__main__":
    main()

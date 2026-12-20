# Fonemi — voce e provenienza

I 30 file di `audio/fonemi/` sono generati con **la stessa voce di tutto il
programma**: Piper · Serena (it_IT-serena-high), modello Piper `it_IT-serena-high` di Committa
(voce sintetica italiana, licenza CC BY 4.0 (committa/it_IT-serena-high)), motore Piper TTS (VITS,
ONNX). Non ci sono registrazioni di terzi: una sola voce per sillabe, parole,
frasi, battute, lezioni e fonemi.

## Come sono costruiti

Piper non legge in modo affidabile una consonante da sola. Ogni consonante
si chiede quindi dentro una parola italiana vera (per esempio
`[[ pˈane ]]`, `[[ sˈole ]]`, `[[ ɲˈɔmo ]]`, `[[ fˈiʎʎo ]]`) e si
taglia con l'allineamento dei fonemi che Piper restituisce: il file contiene
la consonante e un appoggio brevissimo (50 ms) dei primi millisecondi della
vocale che segue, attenuato e in dissolvenza. La u non è il nome della
lettera e non è una vocale piena: è appena accennata e rende udibile lo
scoppio o la transizione. Per le affricate si tengono i due fonemi che le
compongono (`t+s`, `d+z`, `t+ʃ`, `d+ʒ`). Le vocali /a/ e /u/ vengono
dalle parole «ape» e «uva», senza il loro attacco; le altre sono vocali
lunghe accentate (`[[ ˈeː ]]`, `[[ ˈɛː ]]`, `[[ ˈɔː ]]`).
Nelle sibilanti che lo richiedono (sc, ts, tʃ, dʒ) la banda alta viene
ripulita dal ronzio periodico del modello, lasciando intatta la banda sotto
2,5 kHz; s, z, f, gn, gli e r vengono da parole naturali senza ronzio.

Ogni clip viene rifilata, tagliata alla durata massima del tipo di suono,
normalizzata di picco a −3 dBFS e codificata in MP3 mono 96 kbps, 44,1 kHz.
Il progetto è distribuito con licenza CC BY 4.0.

Rigenerazione: `npm run fonemi` (dopo `bash scripts/voce/setup.sh`).
Verifica: `npm run test:fonemi`.

## Elenco dei file

### `a.mp3`

- **Fonema**: /a/
- **Fonemi chiesti alla voce**: `[[ ˈape ]]` (tenuti: `ˈa`, tolti 35 ms di attacco)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.28 s
- **File**: `audio/fonemi/a.mp3`

### `e.mp3`

- **Fonema**: /e/
- **Fonemi chiesti alla voce**: `[[ ˈeː ]]` (tenuti: `ˈeː`)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.49 s
- **File**: `audio/fonemi/e.mp3`

### `e_aperta.mp3`

- **Fonema**: /ɛ/
- **Fonemi chiesti alla voce**: `[[ ˈɛː ]]` (tenuti: `ˈɛː`)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.35 s
- **File**: `audio/fonemi/e_aperta.mp3`

### `i.mp3`

- **Fonema**: /i/
- **Fonemi chiesti alla voce**: `[[ ˈiː ]]` (tenuti: `ˈiː`)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.38 s
- **File**: `audio/fonemi/i.mp3`

### `o.mp3`

- **Fonema**: /o/
- **Fonemi chiesti alla voce**: `[[ ˈoː ]]` (tenuti: `ˈoː`)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.42 s
- **File**: `audio/fonemi/o.mp3`

### `o_aperta.mp3`

- **Fonema**: /ɔ/
- **Fonemi chiesti alla voce**: `[[ ˈɔː ]]` (tenuti: `ˈɔː`)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.50 s
- **File**: `audio/fonemi/o_aperta.mp3`

### `u.mp3`

- **Fonema**: /u/
- **Fonemi chiesti alla voce**: parola «uva» (tenuti: `ˈu`)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.30 s
- **File**: `audio/fonemi/u.mp3`

### `p.mp3`

- **Fonema**: /p/
- **Fonemi chiesti alla voce**: `[[ pˈane ]]` (tenuti: `p`, appoggio di 50 ms attenuato e in dissolvenza)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.10 s
- **File**: `audio/fonemi/p.mp3`

### `b.mp3`

- **Fonema**: /b/
- **Fonemi chiesti alla voce**: `[[ bˈu ]]` (tenuti: `bˈu`)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.27 s
- **File**: `audio/fonemi/b.mp3`

### `t.mp3`

- **Fonema**: /t/
- **Fonemi chiesti alla voce**: `[[ tˈɔpo ]]` (tenuti: `t`, appoggio di 50 ms attenuato e in dissolvenza)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.12 s
- **File**: `audio/fonemi/t.mp3`

### `d.mp3`

- **Fonema**: /d/
- **Fonemi chiesti alla voce**: `[[ dˈito ]]` (tenuti: `d`, appoggio di 50 ms attenuato e in dissolvenza)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.12 s
- **File**: `audio/fonemi/d.mp3`

### `k.mp3`

- **Fonema**: /k/
- **Fonemi chiesti alla voce**: `[[ kˈu ]]` (tenuti: `kˈu`)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.21 s
- **File**: `audio/fonemi/k.mp3`

### `g.mp3`

- **Fonema**: /g/
- **Fonemi chiesti alla voce**: `[[ ɡˈatto ]]` (tenuti: `ɡ`, appoggio di 50 ms attenuato e in dissolvenza)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.13 s
- **File**: `audio/fonemi/g.mp3`

### `f.mp3`

- **Fonema**: /f/
- **Fonemi chiesti alla voce**: `[[ fˈata ]]` (tenuti: `f`, appoggio di 50 ms attenuato e in dissolvenza)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.14 s
- **File**: `audio/fonemi/f.mp3`

### `v.mp3`

- **Fonema**: /v/
- **Fonemi chiesti alla voce**: `[[ vˈela ]]` (tenuti: `v`, appoggio di 50 ms attenuato e in dissolvenza)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.12 s
- **File**: `audio/fonemi/v.mp3`

### `s.mp3`

- **Fonema**: /s/
- **Fonemi chiesti alla voce**: `[[ sˈole ]]` (tenuti: `s`, appoggio di 50 ms attenuato e in dissolvenza)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.21 s
- **File**: `audio/fonemi/s.mp3`

### `z_sonora_fricativa.mp3`

- **Fonema**: /z/
- **Fonemi chiesti alla voce**: `[[ zˈu ]]` (tenuti: `z`, appoggio di 50 ms attenuato e in dissolvenza)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.14 s
- **File**: `audio/fonemi/z_sonora_fricativa.mp3`

### `m.mp3`

- **Fonema**: /m/
- **Fonemi chiesti alla voce**: `[[ mˈare ]]` (tenuti: `m`, appoggio di 50 ms attenuato e in dissolvenza)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.12 s
- **File**: `audio/fonemi/m.mp3`

### `n.mp3`

- **Fonema**: /n/
- **Fonemi chiesti alla voce**: `[[ nˈave ]]` (tenuti: `n`, appoggio di 50 ms attenuato e in dissolvenza)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.15 s
- **File**: `audio/fonemi/n.mp3`

### `gn.mp3`

- **Fonema**: /ɲ/
- **Fonemi chiesti alla voce**: `[[ ɲˈɔmo ]]` (tenuti: `ɲ`, appoggio di 50 ms attenuato e in dissolvenza)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.19 s
- **File**: `audio/fonemi/gn.mp3`

### `l.mp3`

- **Fonema**: /l/
- **Fonemi chiesti alla voce**: `[[ lˈu ]]` (tenuti: `lˈu`)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.17 s
- **File**: `audio/fonemi/l.mp3`

### `gli.mp3`

- **Fonema**: /ʎ/
- **Fonemi chiesti alla voce**: `[[ fˈiʎʎo ]]` (tenuti: `ʎ`, appoggio di 50 ms attenuato e in dissolvenza)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.20 s
- **File**: `audio/fonemi/gli.mp3`

### `r.mp3`

- **Fonema**: /r/
- **Fonemi chiesti alla voce**: `[[ tˈɛrra ]]` (tenuti: `r`, appoggio di 50 ms attenuato e in dissolvenza)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.17 s
- **File**: `audio/fonemi/r.mp3`

### `sc_dolce.mp3`

- **Fonema**: /ʃ/
- **Fonemi chiesti alla voce**: `[[ ʃˈu ]]` (tenuti: `ʃˈu`, banda alta ripulita dal ronzio)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.50 s
- **File**: `audio/fonemi/sc_dolce.mp3`

### `j.mp3`

- **Fonema**: /j/
- **Fonemi chiesti alla voce**: `[[ jˈɛri ]]` (tenuti: `j`, appoggio di 50 ms attenuato e in dissolvenza)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.17 s
- **File**: `audio/fonemi/j.mp3`

### `w.mp3`

- **Fonema**: /w/
- **Fonemi chiesti alla voce**: `[[ wˈɔvo ]]` (tenuti: `w`, appoggio di 50 ms attenuato e in dissolvenza)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.12 s
- **File**: `audio/fonemi/w.mp3`

### `z_sorda_affricata.mp3`

- **Fonema**: /ts/
- **Fonemi chiesti alla voce**: `[[ tsˈukka ]]` (tenuti: `ts`, appoggio di 50 ms attenuato e in dissolvenza, banda alta ripulita dal ronzio)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.20 s
- **File**: `audio/fonemi/z_sorda_affricata.mp3`

### `z_sonora_affricata.mp3`

- **Fonema**: /dz/
- **Fonemi chiesti alla voce**: `[[ dzˈɛro ]]` (tenuti: `dz`, appoggio di 50 ms attenuato e in dissolvenza)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.22 s
- **File**: `audio/fonemi/z_sonora_affricata.mp3`

### `c_dolce.mp3`

- **Fonema**: /tʃ/
- **Fonemi chiesti alla voce**: `[[ tʃˈena ]]` (tenuti: `tʃ`, appoggio di 50 ms attenuato e in dissolvenza, banda alta ripulita dal ronzio)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.17 s
- **File**: `audio/fonemi/c_dolce.mp3`

### `g_dolce.mp3`

- **Fonema**: /dʒ/
- **Fonemi chiesti alla voce**: `[[ dʒˈu ]]` (tenuti: `dʒˈu`, banda alta ripulita dal ronzio)
- **Voce**: Piper · Serena (it_IT-serena-high) (modello it_IT-serena-high)
- **Durata**: 0.42 s
- **File**: `audio/fonemi/g_dolce.mp3`

---

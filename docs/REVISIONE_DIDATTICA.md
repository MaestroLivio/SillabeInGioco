# Revisione didattica dei repertori (modello LLM)

**Data:** 1 dicembre 2026 · **Baseline:** `v2.13.0`
**Metodo:** revisione documentale e visiva svolta dal modello LLM in uso, senza
insegnanti o bambini in carne e ossa. Non sostituisce una validazione sul campo:
serve a trovare errori evidenti prima di proporre il materiale a una classe.

## Cosa è stato controllato

- Coppie immagine–parola delle 20 parole illustrate (`illustrations/41–60`).
- Segmentazione in sillabe usata dal Tachitoscopio per parole, sillabe e lettere.
- Coerenza fra lettera iniziale, parola-guida e suono pronunciato.
- Distrattori delle prove di riconoscimento e ricostruzione.
- Testi delle consegne, delle alternative e del riepilogo.

## Esito per parola

| Parola | Segmentazione | Immagine e parola-guida | Note |
| --- | --- | --- | --- |
| ape | a · pe | ape sopra i fiori | corretta |
| mela | me · la | mela con picciolo e foglia | corretta |
| sole | so · le | disco con raggi | corretta |
| luna | lu · na | disco notturno con crateri | corretta |
| pane | pa · ne | pagnotta sul tavolo | corretta |
| casa | ca · sa | edificio con tetto e finestre | corretta |
| dado | da · do | cubo con pallini | corretta |
| faro | fa · ro | torre costiera con fascio di luce | corretta |
| gatto | gat · to | felino seduto sul prato | split didattico accettabile |
| cane | ca · ne | cane con osso | corretta |
| pesce | pe · sce | pesce sott'acqua | il digramma *sce* è una sillaba, non due lettere |
| rana | ra · na | rana sullo stagno | corretta |
| topo | to · po | roditore vicino al formaggio | corretta |
| fiore | fio · re | corolla su stelo | dittongo mantenuto |
| palla | pal · la | palla sul prato | split didattico, non fonologico |
| treno | tre · no | locomotiva e vagone | nesso *tr* mantenuto |
| nave | na · ve | barca a vela | corretta |
| libro | li · bro | pagine aperte | nesso *br* mantenuto |
| ombrello | om · brel · lo | ombrello aperto | split didattico accettabile |
| campana | cam · pa · na | campana con batacchio | corretta |

Le segmentazioni con coda consonantica (*gat-to*, *pal-la*, *om-brel-lo*,
*cam-pa-na*) seguono la divisione ortografica usata nei materiali scolastici,
non la sillabazione fonologica stretta. Sono state mantenute perché il gioco
lavora sulle sillabe scritte; la documentazione lo dichiara.

## Lettere e suoni iniziali

Il repertorio delle lettere usa 13 iniziali uniche: **a, c, d, f, g, l, m, n, o,
p, r, s, t**. Ogni lettera è ancorata alla prima parola illustrata che la
contiene all'inizio.

- **C** è presentata solo nel contesto duro di *casa*; **G** solo nel contesto
  duro di *gatto*. Le varianti dolci (*ce/ci*, *ge/gi*) non sono coperte.
- Mancano ancora **b, e, i, q, u, v, z** e i digrammi. Non è un errore, ma il
  repertorio va dichiarato parziale e ampliato con nuove parole illustrate,
  non con lettere isolate senza immagine.
- Il suono viene riprodotto con il fonema nel contesto della parola-guida, non
  con il nome della lettera: è la scelta corretta per un percorso di letto-
  scrittura.

## Distrattori e consegne

- I distrattori delle parole hanno ora lunghezza simile al bersaglio; quelli
  delle sillabe provengono dallo stesso repertorio illustrato.
- L'attività immagine → parola non mostra più il testo della soluzione: resta
  solo l'immagine, la domanda e le alternative.
- Le consegne usano verbi concreti («guarda», «scegli», «scrivi», «copia») e
  non anticipano la risposta.
- Il riepilogo non usa percentuali né giudizi di velocità: distingue risposte
  autonome, con aiuto, dopo un nuovo tentativo e prove saltate.

## Modifiche applicate dopo la revisione

1. Sillabazione esplicita per le otto parole brevi che nel laboratorio sono
   presentate lettera per lettera.
2. Dataset di sillabe derivato dalle stesse parole illustrate, senza unità
   inventate o consonanti isolate.
3. Distrattori scelti per lunghezza simile.
4. Descrizioni alternative specifiche per ogni illustrazione.
5. Rimozione del testo-soluzione dall'attività immagine → parola.
6. Nota esplicita, nell'interfaccia e nella documentazione, che le immagini
   sono supporti multimodali ispirati alla CAA e non pittogrammi standard.

## Limiti e prossimi passi

- Questa revisione non misura apprendimento, attenzione sostenuta o usabilità
  con bambini reali.
- Servono prove brevi con 3–5 bambini e con almeno un insegnante di sostegno,
  registrando comprensione della consegna, errori ricorrenti e tempi di
  risposta senza trasformarli in voti.
- Prima di aggiungere parole, verificare che ogni nuova immagine sia
  riconoscibile senza etichetta e che la sillaba estratta sia pronunciabile.
- Le varianti dolci di C e G richiedono parole illustrate dedicate e una
  revisione separata: non vanno aggiunte come eccezioni testuali.

Riferimenti e criteri generali: [Tachitoscopio — obiettivi e criteri
didattici](TACHITOSCOPIO.md).

## Aggiornamento 2.14.0 — 20 dicembre 2026

- Voce unica Piper «Serena» (`it_IT-serena-high`) per sillabe, parole, frasi,
  battute, clip, lezioni e fonemi; nessuna voce di sistema.
- Varianti di sillaba per suono: ZIO /dzjo/ e /tsjo/ (NEGOZIO, SILENZIO, SPAZIO),
  SA /sa/–/za/, SO /so/–/zo/, SI /si/–/zi/, scelte da parola e posizione.
- Lessico completo per tutte le parole dell'app (E/O aperte e chiuse, S/Z
  sorde e sonore): nessuna parola proposta resta ambigua.
- Formule delle lezioni senza nomi di lettera: si presenta il suono («La m con
  la a fa ma»).
- 313 frasi del viaggio, almeno tre per unità-sillaba, ordinate per complessità
  interna (campo `ordine`, senza etichette visibili).
- Restano da fare le prove sul campo con bambini e insegnanti (VER-01).

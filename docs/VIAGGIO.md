# Il viaggio delle sillabe

Modulo di letto-scrittura fonico-sillabica aggiunto a **Sillabe in gioco** a
partire dalla versione 2.3.0. Non sostituisce i percorsi esistenti: si apre
dalla home, ha una navigazione propria e riusa voce, illustrazioni, effetti,
token CSS e impostazioni dell'app.

## 1. Cosa c'è

- **8 livelli** di curricolo, dalle vocali ai gruppi complessi.
- **136 unità**: 104 sillabe, 20 segmenti fonologici, 3 grafemi, 9 moduli.
- **469 parole illustrate** con sillabazione esplicita, categoria, difficoltà
  lessicale, prerequisiti e stato di revisione.
- **313 frasi** con sillaba bersaglio e occorrenze calcolate sulla sillabazione
  vera: almeno 3 per ogni unità-sillaba, ordinate per complessità interna.
- **1.971 esercizi generati** (minimo 12 per unità; 12–17 in tutte
  dei casi), distribuiti su 40 modelli didattici.
- **7 giochi**: mercato, bosco, trenino, pesca, ponte, detective, famiglie.
- **4 modalità di frase**: ascolta e osserva, ascolta e completa, costruisci,
  inventa (solo dove esistono almeno due soluzioni approvate).
- **Pannello insegnante** con PIN, selezione unità, ordine famiglie, numero di
  alternative, tipologie attive, parole/immagini/audio personali, sillabazioni
  corrette, frasi con parole del dizionario, risultati, CSV/PDF e azzeramento
  per unità.
- **Progressi per profilo** e per competenza: uditivo, iniziale, finale,
  interna, segmentazione, composizione, frase, lettura, posizione.
- **22 clip di spiegazione e riepilogo** in motion graphics: una per ogni
  famiglia di esercizi (11 famiglie × «spiega» e «riepiloga»), con voce
  italiana registrata e didascalie sincronizzate alla durata dell'audio.
- **130 lezioni sui contenuti** (non sulle meccaniche): una sulle vocali, una
  per ognuna delle 31 famiglie di consonanti e una per ciascuna delle 99
  sillabe. Sono scritte in stampato maiuscolo, hanno la scena `M + A → MA`,
  la sillaba isolata e una parola che la contiene, e si aprono dalla card 🎓
  della scheda unità o dal pulsante 🎓 durante il gioco.
- **Un solo percorso**: le tappe del laboratorio (prima parola, formazione di
  parole, frasi da leggere) si aprono dalla mappa del viaggio; il «Continua»
  della home riprende l'ultimo passo toccato in qualunque percorso.
- **L'ascolto del pittogramma** su ogni figura: un pulsante 🔊 dice che cosa
  rappresenta l'immagine, senza scegliere la risposta.
- **La scrittura facoltativa** della parola composta (tastiera del dispositivo
  o tastiera a schermo) alla fine del treno delle sillabe.

## 1b. Le attività del Viaggio come scene (Fase 3)

Dalla Valle e dalla scheda **Percorsi → Viaggio** le attività di un'unità si
aprono come **Sfida** del motore di scena (scelte, conteggio, lacuna,
composizione, riordino di frasi): stessi contenuti e stesso store
`sillabe.viaggio.v1`, aggiornato tramite il contratto di evidenze. Le attività
P2 (inventa frase, caccia alle occorrenze, memory e caccia multipla) restano
nella veste storica secondo il piano §11. La schermata `#screen-viaggio` resta
come indice per l'adulto con il pulsante «Gioca nella Valle».

## 2. File

| File | Ruolo |
|---|---|
| `js/viaggio-dati.js` | dizionario, curricolo, frasi, moduli, generatore, validazione. Nessuna UI. |
| `js/viaggio.js` | schermate, sessione, risposte, memoria, ordine, frasi, giochi, pannello docente. |
| `js/viaggio-clips.js` | testi, lezioni, scene e lettore delle clip «spiega»/«riepiloga»/«lezione» (browser e Node). |
| `scripts/clips/build.js` | registra le voci delle clip con Piper «Serena», sempre in italiano. |
| `scripts/clips/verify.js` | verifica copertura dei modelli, scene, mp3 e durate delle clip. |
| `audio/clips/*.mp3` | una clip per id, più `manifest.json` con le durate misurate. |
| `css/viaggio.css` | stili del modulo, responsive e touch. |
| `scripts/validate-viaggio.js` | test dei contenuti e del generatore (Node). |
| `scripts/viaggio-audit.js` | test d'interfaccia in Electron. |
| `scripts/illustrations/word-cards.js` | genera le schede SVG delle parole che non hanno già un PNG. |
| `scripts/audio/extract.js` | estrae anche le unità, parole e frasi del viaggio per la voce. |
| `audio/frasiViaggio/*.mp3` | frasi del viaggio, un file per id stabile. |

I dati sono caricabili sia dal browser (`window.ViaggioDati`) sia da Node
(`require`): la stessa fonte alimenta app, test e generazione degli asset.

## 3. Scelte linguistiche

- La sillabazione è **sempre esplicita** in ogni parola e in ogni parola delle
  frasi. Non si ricava mai cercando lettere all'inizio o alla fine.
- Le trappole sono trattate come dati, non come eccezioni nel codice:
  - MAMMA → MAM-MA (MA è la sillaba **finale**);
  - MUCCA → MUC-CA (MU **non** è la prima sillaba);
  - GATTO → GAT-TO; CHIAVE → CHIA-VE; ZAINO → ZAI-NO;
  - GOMMA → GOM-MA; PALLA → PAL-LA; CAMPANA → CAM-PA-NA.
- **Segmenti** (`AM`, `EM`, … `UN`) e **grafemi** (`GLI`, `SCIE`, `ZU`) non
  sono presentati come sillabe: le consegne dicono «suono» o «gruppo». Solo le
  unità di tipo `sillaba` sono soggette alla regola delle dieci attività per
  sillaba.
- Dove l'italiano non offre parole aperte sufficienti (per esempio `VU`, `ZU`,
  `QUI`, `GNU`), il generatore usa attività di ascolto, segmentazione e
  riconoscimento del gruppo, e il limite è documentato nell'unità.
- I moduli del livello 7 (CVC, gruppi con L/R, gruppi con S, doppie, dittonghi,
  parole lunghe, accento, trappole) sono attività **lessicali**: non si pretende
  che ogni combinazione teorica abbia dieci parole familiari.

## 4. Generatore

`generaEsercizi(unitId, opzioni)` produce esercizi completi e validati:

1. ascolto della sillaba;
2. discriminazione con distrattori simili;
3. famiglia da completare;
4. immagine → prima sillaba;
5. sillaba → immagine che inizia così;
6. una seconda immagine per la stessa sillaba;
7. immagine → ultima sillaba;
8. caccia alla sillaba finale (una o più risposte);
9. completamento della parola;
10. treno delle sillabe;
11. memory immagine/sillaba;
12. conteggio delle sillabe;
13. posizione iniziale/mezzo/finale;
14. riordino della frase;
15. caccia alle occorrenze nella frase;
16. parola mancante nella frase;
17. invenzione di una frase con soluzioni approvate.

Se una tipologia non è applicabile (per esempio non esistono parole finali
adeguate), il generatore aggiunge un'attività di pari difficoltà: non riduce il
totale sotto le dieci. Il mescolamento delle risposte avviene a ogni rendering;
la risposta corretta non ha una posizione fissa.

Ogni esercizio dichiara: unità, modello, interazione, competenza, difficoltà,
consegna, stimolo, opzioni, soluzione, aiuto, feedback e prerequisiti.
`validaEsercizio` controlla una sola risposta corretta, opzioni uniche e
soluzione coerente.

## 5. Frasi e lettura animata

Le frasi hanno parole con sillabazione esplicita e `occorrenze` calcolate. La
modalità «Leggi a pezzi» pronuncia una sillaba alla volta e illumina la tessera
corrispondente: la sincronizzazione è quella del clip, non una stima. La frase
intera ha un file dedicato in `audio/frasiViaggio/`.

Le frasi di ogni unità sono ordinate per complessità interna (parola più lunga,
struttura della sillaba, numero di sillabe e parole) attraverso i campi `ordine`
(1–5), `maxSillabe`, `totSillabe` e `nParole`: l'ordine non compare mai come
etichetta o annuncio nell'interfaccia.

Per la modalità «Inventa» il sistema non valuta testo libero con un confronto
di stringhe: confronta la sequenza con `soluzioniValide`, approvate nel dato.
Se non ci sono almeno due soluzioni, la modalità non viene proposta.

## 6. Pannello insegnante

Il PIN predefinito è `1234`. Non è una protezione crittografica: evita le
modifiche accidentali. Dal pannello si può:

- scegliere le unità attive (o un solo livello);
- riordinare le famiglie;
- mettere in evidenza iniziale/finale/interna;
- scegliere 2–5 alternative;
- regolare la soglia di acquisizione (50–100%);
- attivare bassa stimolazione, percorso semplificato (2 alternative), voce lenta, stampato maiuscolo/minuscolo;
- disattivare tipologie di esercizio (se il filtro scende sotto 10, l'app
  avvisa e mostra tutte);
- aggiungere parole con immagine (file o emoji) e audio;
- correggere una sillabazione dopo verifica linguistica;
- creare frasi usando parole del dizionario o già presenti nelle frasi;
- esportare CSV e PDF/stampa;
- azzerare i progressi di una singola unità o dell'intero profilo;
- creare più profili.

Tutto resta nel browser (localStorage). Non ci sono account né servizi online.

## 7. Immagini e audio

- Le parole che hanno già un'illustrazione vettoriale dell'app usano il PNG
  esistente (`illustrations/NN.png`).
- Le altre usano una scheda SVG generata (`illustrations/parole/<id>.svg`):
  sfondo per categoria, cornice, ombra e pittogramma emoji. Le schede non
  contengono testo, così non suggeriscono la risposta.
- L'audio è preregistrato con la voce unica Piper «Serena»
  (`it_IT-serena-high`, CC BY 4.0), in MP3 mono 96 kbps, e indicizzato in
  `audio/manifest.json`. Le sillabe ambigue hanno varianti scelte da parola e
  posizione (`js/fonemi.js`, `pronunciaSillaba`): SA→za in CASA, SO→zo in NASO,
  SI→zi in SUSINA, ZIO→tsjo in NEGOZIO/SILENZIO/SPAZIO e dzjo in ZIO. Le unità
  rare e i gruppi complessi vanno ascoltati e, se necessario, sostituiti dal
  docente: il pannello accetta un audio personalizzato per ogni parola.
- **Le singole lettere non passano dalla voce.** Una lettera isolata è un fonema:
  i 30 suoni vivono in `audio/fonemi/` (generati con la stessa voce Piper «Serena»,
  l'allineamento dei fonemi e una u brevissima e neutra dopo ogni consonante, letti
  adagio, vedi `audio/fonemi/ATTRIBUZIONI.md`) e la scelta del
  suono nel contesto della parola sta in `js/fonemi.js`. Nel viaggio le unità sono
  sillabe, segmenti e grafemi (`syl`): lì si ascolta la registrazione dell'unità,
  non i suoi fonemi.
- Le immagini e gli audio personali sono data URL locali, con limiti di
  dimensione (320 KB immagine, 900 KB audio) per non saturare lo spazio.
- **Le lezioni** si generano dai dati (`costruisciLezioni` in
  `js/viaggio-clips.js`): la scena usa la sillaba di `u.testo` in maiuscolo e la
  formula presenta il suono della lettera, mai il suo nome («La m con la a fa
  ma»). Tutte le 130 lezioni sono registrate con Piper «Serena». Se l'mp3 di una
  lezione manca, il lettore mostra le didascalie con l'avviso «Audio non
  disponibile per questa clip»: non usa la voce di sistema. `npm run clips --
  --filtro=lezioni` registra le lezioni mancanti; `--force` le rigenera tutte.
- **Le clip del viaggio** hanno una voce propria in `audio/clips/`, generata
  con Piper «Serena» (`npm run clips`). Il `manifest.json` contiene la durata
  reale misurata con ffprobe: le scene si aprono su quel tempo, non su un timer
  fisso. Le clip sono cache-first come gli altri audio e funzionano offline.

## 8. Test

```bash
npm run test:viaggio       # contenuti, generatore, trappole, immagini, audio, ordine frasi
npm run test:voce          # voce unica, varianti di sillaba, lessico, ordine frasi
npm run test:clips         # clip: modelli coperti, scene, mp3, durate, lingua italiana
npm run test:viaggio:ui    # interfaccia Electron: mappa, unità, esercizi, frasi, docente
npm run validate           # controlli storici dell'app
npm test                   # suite completa
```

Il test dei contenuti verifica, tra l'altro:

- ricomposizione di ogni parola dalle sillabe;
- esistenza di ogni immagine;
- occorrenze delle frasi ricalcolate in modo indipendente;
- almeno 12 esercizi validi per unità;
- almeno 3 interazioni, 2 attività uditive, 2 associazioni con immagini,
  1 costruzione e 1 frase per ogni sillaba;
- trappole MAMMA/MUCCA/GATTO/CHIAVE/ZAINO/GOMMA/PALLA/CAMPANA;
- copertura audio dei gruppi `syl`, `parole`, `frasiViaggio`, `ui`.

## 9. Limiti dichiarati

- **Audio TTS**: è una voce neurale (Piper «Serena»), non una registrazione di un
  insegnante. Le unità rare (`GNE`, `GNI`, `SCIA`, `SCIO`, `SCIU`, `ACQUA`, `CQU`) e
  le parole con accento vanno riascoltate e validate dal docente. Ogni clip è
  sostituibile.
- **Immagini emoji**: per molte parole la scheda è un pittogramma emoji, non un
  disegno vettoriale originale. È coerente, offline e riconoscibile, ma non ha
  la stessa fattura delle 67 scene storiche. Le parole astratte usano un
  contesto (per esempio un libro per l'articolo IL) e sono marcate come tali.
- **Livello 7**: i moduli non sono scomposti in una unità per ogni combinazione
  teorica; sarebbero stati necessari contenuti artificiali. Le attività sono
  lessicali e verificano i gruppi dentro parole reali.
- **Frasi**: ogni unità-sillaba ha almeno tre frasi in ordine di complessità
  interna; non tutte hanno più varianti per la modalità «Inventa». Dove manca,
  la modalità è disattivata e spiegata.
- **Sillabe rare**: `ZU` è un grafema (zucca, zuppa, zucchero hanno ZUC/ZUP);
  `VU`, `QUI`, `GNU` hanno pochissime parole aperte. Le attività sostitutive
  sono dichiarate nell'unità.
- **PIN**: non è sicurezza informatica, solo una soglia d'accesso.

## 10. Come aggiungere contenuti

1. Aggiungi la parola in `js/viaggio-dati.js` con `P(id, TESTO, "SIL-LA-BE", "@emoji" o "42", categoria, livello)`.
2. Se usi `@emoji`, esegui `npm run illustrations:parole`.
3. Aggiungi la frase con `S(id, "SILLABA", livello, [["PAROLA","SIL-LA-BE"]], ["emoji"], { soluzioni: [...] })`.
4. Esegui `npm run test:viaggio`; se mancano audio, `npm run audio -- --missing`
   (o i singoli gruppi) e poi `npm run test:audio`.
5. Per un modulo nuovo, aggiungilo a `MODULI` con `parole` e `tipi`.

# Changelog

Tutte le modifiche rilevanti di questo progetto sono documentate in questo file.
Il formato segue [Keep a Changelog](https://keepachangelog.com/it/1.1.0/) e il progetto
usa il [Versionamento Semantico](https://semver.org/lang/it/).

## [2.18.0] — 30 dicembre 2026

- Aggiunto Il volo delle dita con 15 tappe, tre giochi, guida alla posizione delle mani e velocità regolabile.
- Introdotti allenamenti adattivi e sfide facoltative nei 28 giochi della Valle e del Viaggio.
- Aggiunte le 20 pagine del Libro disperso e 67 registrazioni di Serena per consegne, conteggi e parole.
- Resa flottante e minimizzabile la tastiera a schermo, con icona più grande e comando per ricentrarla. Le schermate di gioco si adattano allo spazio disponibile.
- Aggiornati testi e illustrazioni di cinque livelli. Corretti il completamento di Fotogramma e il rientro dal Viaggio nella Valle.

## [2.17.2] — 27 dicembre 2026

- Mantenute le figure sugli stimoli e nelle scelte visive. Le alternative di lettura, ortografia e riordino mostrano solo il testo. Nel Memory la figura si abbina alla parola; in «Inventa» le tessere restano illustrate.

## [2.17.1] — 27 dicembre 2026

- Ripristinate le figure nei quiz, nelle Unità, nel Viaggio e nella Valle. Le parole e le frasi usano illustrazioni locali o simboli, anche nelle risposte.
- Corretto il quiz misto: le domande sulle parole usano la sillabazione del dizionario.
- Migliorato il contrasto nei temi chiaro e notte, anche per risposte, comandi, tastiera e testi sulle scene animate.
- Aggiunto `npm run test:caa` per controllare i contenuti illustrati e misurare il contrasto in Electron.

## [2.17.0] — 26 dicembre 2026

### Valle delle Sillabe

#### Aggiunto
- **Fase 3 del piano giochi — tutto il percorso diventa scena.** Nuovo file
  `js/avventura/scene/archetipi.js` con gli archetipi generici **Lanterna,
  Treno, Ponte, Tamburo, Memory, Telaio, Teatro e Sfida** (più Eco, Proiettore
  e Lanterna del Ricordo già presenti): scenari Canvas procedurali, specchio
  accessibile DOM, pausa/riprendi, rispetto di `reduceMotion`, evidenze solo
  via `ctx.evidenzia`. Ogni scena dichiara `mondi`, `momenti`, `abilita`,
  `contenuti` e `a11y`.
- **Ponte tra attività e scene** (`js/avventura/attivita.js`): Prima parola,
  Formazione di parole, Le frasi (Sentiero delle Frasi), Viaggio delle sillabe,
  Esercizi (Sfida dei 4 Giochi), Suoni difficili (Officina), Storie (Teatro),
  Tachitoscopio completo (Proiettore: 4 attività, 3 configurazioni, preset) e
  Scrittura (Telaio con tastiera fisica e a schermo). Le scene aggiornano gli
  stessi store didattici tramite il contratto di evidenze
  (`progress.syll/words/levels`, `sillabe.viaggio.v1`,
  `sillabe.tachitoscopio.v1`) e alimentano la capsula del ripasso.
- **La Prova del Capitolo**: il momento Verifica apre un'unica Sfida di 8 prove
  che attraversa i momenti obbligatori dell'unità.
- **Schermate storiche come «indice per l'adulto»**: `#screen-level`,
  `#screen-words`, `#screen-syll`, `#screen-exercises`, `#screen-tachy`,
  `#screen-stories`, `#screen-viaggio` hanno `data-legacy="true"` e il pulsante
  «Gioca nella Valle». Le voci principali di Percorsi aprono le scene.
- **Test**: `scripts/avventura/verify.js` esteso a 10 giochi + 11 archetipi,
  metadati, copertura di ogni momento per ogni unità, contratto di evidenze e
  offline; nuovo `scripts/avventura/offline.js` (`test:avventura:offline`).

- **Fase 4 — Gamification etica estesa**: reazioni del compagno nella
  schermata dei risultati; campi additivi `album`, `imprese`, `reazioniViste`,
  `capitoli` in `sillabe.avventura.v1`; tab **Album e imprese** nel Diario
  (figurine delle scene/luoghi e imprese facoltative con condizioni chiare);
  eventi cosmetici del Nido, **Racconto del capitolo** e **Piccola Impresa di
  Oggi** stabile nella giornata. Nuovi `scripts/avventura/asset-budget.js`
  (`test:avventura:budget`) e `scripts/avventura/scene-audit.js`
  (`test:avventura:scene`, 119 controlli su archetipi, pausa, tastiera,
  `reduce-motion`, evidenze e ponti). Documentazione aggiornata:
  `Istruzioni.md`, `docs/VIAGGIO.md`, `docs/UNITA_DI_APPRENDIMENTO.md`,
  `docs/COLLAUDO_FASE4.md` con esiti e piano di rollback. Sistemati due
  controlli obsolescenti in `smoke-test.js` (focus impostazioni dalla home) e
  l'audit visivo della mascotte (classe `av-lino` sul contenitore SVG).
- **Sala dei Trofei ampliata** con 6 trofei narrativi della Valle (storia
  ricavata dal diario locale) e **Indicatori locali** in `#screen-trophies`:
  pannello con riepilogo e tabella per scena, esportabile in CSV (§12.2), solo
  dati sul dispositivo. La Piccola Impresa di Oggi nel Nido è ora illustrata
  dal compagno del mondo.
- Nuovi controlli in `scripts/avventura/scene-audit.js`: `soundOn: false`,
  `focusMode`, Sala dei Trofei, CSV indicatori e Nido (119 controlli).

#### Modificato
- Service worker: cache `sillabe-v2.17.0-5` con `scene/archetipi.js` e
  `attivita.js`; `index.html` carica i nuovi moduli.
- `percorso.js`: preferenze dei momenti aggiornate (Lanterna, Treno, Telaio,
  Teatro, Sfida) e Verifica → Prova del Capitolo.
- `proiettore.js`: preset/configurazione Tachitoscopio da scena, immagini
  normalizzate.
- Controlli di accessibilità: bersagli ≥ 44 px anche nei pulsanti secondari
  degli archetipi; nessun overflow orizzontale a 320 px nelle scene e in
  Percorsi.
- Documentazione: `README.md` aggiornato.

### Menu e navigazione

#### Aggiunto
- **Percorsi: un solo menu a 6 tab.** Nuova schermata `#screen-percorsi` con
  **Frasi · Parole · Unità · Viaggio · Giochi · Allenamento**. Tutti i percorsi
  e i giochi si aprono da qui; le tab sono accessibili (`role="tablist"`,
  frecce, Home/Fine, `aria-selected`, pannello con focus) e ricordano l’ultima
  scelta (`sillabe.menu.v1`).
- **Home/Nido semplificata.** La home contiene il Nido di Lino con «Continua»,
  «Percorsi» e «Diario»; rimossi la vecchia griglia `.home-grid` e la
  fisarmonica `.home-menu` con le sue 5 voci e 3 etichette di sezione.
- **Diario di Lino** in `#screen-trophies`: trofei + fiori, semi, adesivi,
  compagni e ultimi giochi.
- **Leggibilità dei menu**: scala `--menu-fs-*` (`--menu-fs-tab` ≥ 16 px,
  `--menu-fs-item` ≥ 17 px su desktop / 18 px touch, `--menu-fs-desc` ≥ 14 px,
  `--menu-fs-meta` ≥ 13 px, pavimento 12 px), target ≥ 52/56 px, adeguamento
  di tab, card, topbar, badge, tabelle, Diario e pannelli.
- **Test**: `npm run test:menu` verifica struttura, tab, token e cache.

#### Modificato
- Le tab interne di Frasi e Pannello insegnante usano il nuovo stile leggibile.
- La tab Unità filtra per fase; la tab Viaggio offre mappa, frasi delle sillabe,
  ripasso e gli 8 livelli; la tab Giochi riunisce 10 giochi arcade, 7 giochi del
  Viaggio e i quiz; la tab Allenamento riunisce Tachitoscopio, esercizi, suoni
  difficili, ripasso e strumenti.
- Service worker: cache `sillabe-v2.17.0-1` con `css/percorsi.css` e
  `js/app/19-percorsi.js`.
- Test aggiornati: smoke, visual audit, layout audit; documentazione e
  `docs/improvement-plan/piano-menu-leggibilita.md`.

## [2.16.0] — 24 dicembre 2026

### Aggiunto
- **Avventura · Lino e la Valle delle Sillabe.** Sei mondi (Radura dei Suoni, Prato
  delle Sillabe, Bosco dei Suoni che Cambiano, Officina delle Forme, Villaggio
  delle Frasi, Castello della Padronanza) sovrapposti alle 6 fasi del curricolo,
  con ambienti parallasse, sprite SVG di Lino (8 pose) e 5 compagni, particelle e
  transizioni locali, senza immagini o font remoti.
- **Nido nella home.** Un riquadro accogliente con Lino, il mondo e l’unità in
  corso, «Continua», la mappa dei mondi, i giochi di oggi, missione del giorno,
  semi e fiori; i percorsi storici restano sotto «Tutti i percorsi e gli strumenti».
- **Mappa dei mondi** (`#screen-avventura`): 6 mondi, 20 unità con stato e
  prossimo momento, giochi del mondo e Diario di Lino (fiori, adesivi, ultimi giochi).
- **10 giochi arcade contestuali** in `js/avventura/giochi/`: Corsa delle sillabe,
  Pesca delle sillabe, Giardino dei suoni, Robot componi-parola, Bolle e
  mongolfiere, Il mercato delle parole, Il labirinto di Lino, Astronave delle
  frasi, Officina dei suoni difficili, Fotogramma arcade. Ogni gioco usa solo
  sillabe, parole, frasi e suoni dell’unità corrente (o di ripasso), con audio
  Piper esistente, risposta gentile con un nuovo tentativo, nessun game over e
  nessun tempo obbligatorio. Agganciati alla scheda unità e ai 7 momenti.
- **Gamification etica**: semi, fiori-sillaba (3 stadi), adesivi, diario locale,
  missione del giorno che si completa giocando, **Capsula del ripasso** con i
  contenuti fragili, compagni di viaggio che si sbloccano, diario di Lino anche
  nel pannello insegnante; store `sillabe.avventura.v1` separato dai progressi
  didattici, con azzeramento solo dell’Avventura.
- **Suoni e impostazioni**: 12 nuovi SFX Web Audio (`av-*`), musica generativa
  opzionale, sezione «Giochi e movimento» (senza tempo, musica, particelle,
  «Profilo calmo»), cursori e transizioni del mondo.
- **Test**: `npm run test:avventura` verifica 10 giochi, 6 mondi, copertura delle
  20 unità e asset in `index.html`/`sw.js`.

### Modificato
- Service worker: cache `sillabe-v2.16.0-2` con CSS e script dell’Avventura.
- Scheda unità, sessione dei momenti e schermata Giochi del Viaggio mostrano i
  giochi arcade del momento; restano i 7 giochi storici.
- Documentazione: `docs/improvement-plan/piano-gamification.md` e
  `docs/improvement-plan/prompt-piano-gamification.md`.

## [Non rilasciato]

### Corretto
- **Sillabe e parole con consonante finale udibili.** Piper, da solo,
  indeboliva fino a far sparire la fine delle sillabe isolate e delle parole
  che finiscono in consonante. Ora sillabe (tutte, comprese le varianti), le
  parole isolate con consonante finale e la frase «Rosa ama il robot» si
  sintetizzano dentro un breve contesto portatore e si tagliano con
  l'allineamento dei fonemi: la consonante finale resta netta, la vocale
  piena, e dopo p/t/k/b/d/g un appoggio neutro brevissimo fa sentire lo
  scoppio senza creare una seconda sillaba. Corretti anche /u/ (resa con /ʊ/),
  la g dura davanti a vocale palatale (resa con /ɟ/) e i contesti di «ta»,
  «chio», «gio»; aggiunta la diagnostica acustica
  `npm run diagnostica:audio`. Le parole che contengono /u/ sono state
  rigenerate in IPA con /ʊ/. Aggiornata la cache del service worker
  (`sillabe-v2.15.0-3`).

## [2.15.0] — 20 dicembre 2026

### Aggiunto
- **Fase 3: Unità di apprendimento.** Curricolo unico con 6 fasi, 20 unità
  (U01–U20), 9 abilità (ASCOLTO, MEMORIA, GRAFema, SILLABE, PAROLA, FRASI,
  RICONOSCIMENTO, SCRITTURA, PADRONANZA) e 7 momenti (Ascolto, Riconoscimento,
  Costruzione, Lettura, Occhio veloce, Scrittura, Verifica).
- **Tachistoscopio integrato** in ogni unità: esposizione manuale, nessun
  lampeggio, tempo illimitato per le risposte, nessun punteggio di velocità.
- **Integrazione suoni e immagini.** Tutte le frasi di ogni unità costruite solo
  con parole che hanno clip audio in `audio/manifest.json`. Target sentence
  automatico; non si producono nuovi clip audio (CON-05).
- **Dashboard insegnante.** Nuova tabella «Unità del Viaggio»: mappa, soglia,
  sblocco gratuito, frasi target aggiuntive, esporta CSV/PDF.
- **Home riorganizzata** con CSS grid: `percorso` in alto, poi `label`, poi
  `hero/viaggio/learn/tools/tachy`; colonne coerenti fino a 980px.
- **Migrazione dati.** Solo copia da vecchie stores; `migrato:true` evita
  doppia migrazione; niente cancellazione.
- **Mastery e storie.** Padronanza per abilità; stories dedicate U18-U19
  senza nuovi dictation.

## [2.14.1] — 2026-12-20

### Corretto
- **Tessere sempre lette.** Una lettera distrattore fuori dalla parola (es. «c»
  per comporre «mela») ora usa il suono isolato: ogni tessera toccata si sente,
  anche se sbagliata. Nel Viaggio la lettura della scelta precede «Riprova».
- **Frasi semplici raddoppiate.** Nel Viaggio le prime due frasi di ogni unità
  propongono riordino, ricerca delle sillabe e completamento; l'invenzione
  raddoppia dove disponibile.
- **Pulsanti di recupero.** Nei risultati del livello ci sono «Rifai
  trascinando» e «Rifai con la tastiera» al posto di «Rifai».
- **Voce prima del menu successivo.** Le sillabe inserite si leggono per intero
  prima della schermata dei risultati o del pannello di scrittura; nel Viaggio
  «Prossimo» si abilita a lettura finita.

### Modificato
- **Trascinamento più tollerante.** Il rilascio accetta la casella libera più
  vicina entro circa 48–52 px e la evidenzia durante il trascinamento.

## [2.14.0] — 2026-12-20

### Cambiato
- **Voce unica Piper «Serena».** Tutto l'audio (sillabe, parole, frasi, frasi del
  viaggio, battute, clip e lezioni) è rigenerato con Piper e il modello italiano
  `it_IT-serena-high` (CC BY 4.0): voce italiana neutra, al posto di VoiceStudio.
- **Fonemi con una u brevissima e neutra.** I 30 suoni di `audio/fonemi/`
  nascono dalla stessa voce: ogni consonante è letta con una u brevissima e
  neutra che la segue e resta nel clip (per /m/, /ɲ/, /r/ e /ts/ la consonante
  è doppia nell'IPA per renderla più netta; /w/ è chiesta come «ua» di QUA).
  Le vocali /a/ e /u/ vengono dalle parole «ape» e «uva», con il loro attacco;
  le altre sono vocali lunghe e rallentate. Le fricative (s, sc, ts, tʃ, f,
  dʒ, z) hanno la banda alta ripulita dal ronzio periodico del modello. File
  MP3 mono 96 kbps, 44,1 kHz.
- **Audio più chiaro e stabile.** I file audio di sillabe, parole, frasi,
  frasi del viaggio, battute e clip/lezioni sono MP3 mono 96 kbps. La voce usa
  impostazioni di rumore più stabili (`noise_w_scale` 0.2, `noise_scale` 0.5):
  niente più vocali mangiate in «chi», «uva» e «bimbo», che hanno anche una
  lettura un po' più lenta. La parola «pesce» ha la banda alta ripulita dal
  ronzio della /ʃ/; «zuppa» e «zucchero» sono lette con la z sorda /ts/
  (forma IPA) e «gli» con la i piena (/ʎi/). La cache del service worker è
  stata aggiornata per i nuovi file.
- **Sillabe lette con i fonemi IPA** (espeak-ng), non con il testo grezzo; le frasi
  del viaggio in maiuscolo sono lette in minuscolo.
- **Nuovi strumenti**: `bash scripts/voce/setup.sh` installa la voce in
  `cache/voce/`, `scripts/voce/piper_worker.py` sintetizza in blocco;
  `npm run audio`, `npm run fonemi` e `npm run clips` usano la nuova voce.

### Aggiunto
- **Sillabe con il suono della parola.** Varianti registrate per le sillabe
  ambigue (`audio/syl/<sillaba>/`): SA /sa/–/za/, SO /so/–/zo/, SI /si/–/zi/ e
  ZIO /tsjo/–/dzjo/. `pronunciaSillaba` in `js/fonemi.js` sceglie il file da
  parola e posizione: ZIO il parente suona /dzjo/, in NEGOZIO, SILENZIO e
  SPAZIO suona /tsjo/. Tutti gli esercizi passano il contesto alla voce.
- **Lessico fonetico completo.** Tutte le parole dell'app (469 parole
  illustrate e 592 parole anche nelle frasi) hanno la voce nel lessico per
  E/O aperte e chiuse e S/Z sorde e sonore: nessuna parola proposta resta
  «ambigua». La Z di ZIO è sonora /dz/.
- **313 frasi del viaggio in progressione (DID-01).** Da 109 a 313 frasi
  (almeno 3 per ognuna delle 104 unità-sillaba), con audio nella voce unica e
  ordine di complessità interno (`ordine` 1–5, parola più lunga, struttura,
  sillabe e parole). Nessuna etichetta o annuncio di difficoltà nell'interfaccia.
- **Lezioni senza nomi di lettera.** Le 130 lezioni presentano il suono («La m
  con la a fa ma») e non più «emme con la a»; tutte rigenerate con Piper
  «Serena».
- **Test dedicato `npm run test:voce`.** Controlla voce unica nei manifest,
  assenza di voce di sistema, varianti di sillaba, completezza del lessico e
  ordine delle frasi; aggiornati anche `test:audio`, `test:fonemi`,
  `test:pronuncia`, `test:viaggio` e `test:clips`.

### Corretto
- **Niente voce di sistema.** Rimosse `speechSynthesis` e la scelta della voce
  di sistema: se un file audio manca, l'app avvisa e non legge con un'altra
  voce. Le formule con numeri («Hai totalizzato…») usano clip dell'interfaccia.
  Le consegne del viaggio che nominano la sillaba o il gruppo usano 14 nuove
  clip generiche dell'interfaccia (44 battute in tutto); gli aiuti ripetono
  l'audio dell'esercizio invece di leggere testi senza registrazione.
- **Accessibilità e sicurezza.** Aggiunto il landmark `main`; i testi inseriti
  dal docente (profili, parole e frasi personalizzate) sono escapati prima di
  entrare nell'interfaccia.
- **Smoke test dello slider.** Il ripristino dell'altezza ammette la piccola
  differenza dovuta alle preferenze dell'updater; la CI usa `npm ci`.
- **Documentazione e versione 2.14.0**: README, `PRIVACY.md`, `docs/VIAGGIO.md`,
  `docs/REVISIONE_DIDATTICA.md`, `audio/fonemi/ATTRIBUZIONI.md`, piano Fase 2 e
  cache del service worker aggiornati.

## [2.13.2] — 2026-12-02

### Corretto
- **Tachitoscopio senza scorrimento.** Impostazioni, sessione e riepilogo non
  chiedono più di trascinare: il contenuto si adatta alla finestra compattando
  spazi e campi e, solo se serve, riduce l'interfaccia entro la soglia leggibile.
  Il bambino raggiunge i pulsanti senza saper scorrere.
- Su finestra larga i campi delle impostazioni passano a tre colonne e il
  repertorio delle parole resta su due; su finestra bassa si compattano prima
  spazi e controlli, così il testo resta più grande.
- L'audit di layout controlla ora anche le tre schermate del Tachitoscopio a
  finestra desktop, finestra bassa e telefono, e forza lo zoom 1 per non misurare
  una finestra falsata dallo zoom salvato dal browser.

## [2.13.1] — 2026-12-01

### Corretto
- **Versione desktop su Windows: caratteri più piccoli e spazio non sfruttato.**
  Chromium salva il fattore di zoom per origine: un valore ridotto in passato
  (menu «Vista → Riduci» o Ctrl+−) restava attivo anche dopo il riavvio, così
  l'app disegnava il contenuto più stretto della finestra mentre la PWA restava
  a zoom 1. Ora lo zoom è bloccato a 1 all'avvio e dopo ogni caricamento, il
  pizzico è disattivato e i comandi zoom del menu sono sostituiti da «Testo più
  grande/piccolo», che usa il ridimensionamento interno e rimisura il layout.
- La finestra ricorda posizione, dimensione e stato massimizzato; al primo
  avvio su Windows si apre massimizzata e usa tutto lo schermo.

## [2.13.0] — 2026-12-01

### Aggiunto
- Configurazioni iniziali del Tachitoscopio: «Lessico illustrato», «Riconoscimento
  senza immagine» e «Lettere e sillabe», salvate sul dispositivo e ripristinabili.
- Scelta del repertorio di parole (tutte, brevi e regolari, con gruppi ortografici
  o più sillabe) e riepilogo che distingue risposte autonome, con aiuto, dopo un
  nuovo tentativo e prove saltate, senza punteggi di velocità.
- Comandi «Rivedi», «Salta la prova» e «Termina» nel Tachitoscopio; l’esposizione
  manuale è l’impostazione iniziale e la risposta non ha scadenza.
- In «Scrivi» la modalità è un interruttore: resta accesa fra un livello e
  l’altro finché non la si spegne. Mentre è accesa le tessere spariscono e le
  sillabe si compongono solo con la tastiera visiva o fisica.
- La mascotte, in modalità «Scrivi», pronuncia la prossima sillaba e la mostra
  nella casella vuota corrispondente come modello da ricopiare.

### Modificato
- Prompt e immagini del Tachitoscopio: descrizioni alternative specifiche,
  immagine nascosta quando non serve, nessun testo che anticipi la soluzione
  nell’attività immagine → parola.
- Dataset di sillabe e lettere ancorato alle parole illustrate; i distrattori
  hanno lunghezza simile al bersaglio.
- Il focus torna al comando di apertura dopo un dialogo, al ritorno dalla
  sezione Tachitoscopio e al termine della sessione.
- Riattivato lo zoom del browser rimuovendo il blocco del viewport.

### Corretto
- Timer e voce interrotti quando si termina o si salta una prova del
  Tachitoscopio, senza audio residuo al cambio di schermata.
- Il riepilogo non somma più le prove saltate come risposte corrette.
- La chiusura dei dialoghi con Esc e la navigazione da tastiera non escono più
  dal pannello aperto.

### Documentazione
- Aggiunti il piano per la prossima versione e la revisione didattica dei
  repertori, con criteri di accettazione e limiti delle evidenze.

## [2.12.7] — 2026-12-01

### Aggiunto
- Tachitoscopio come sezione autonoma dalla home, con attività di riconoscimento,
  richiamo scritto, associazione immagine-parola e ricostruzione.
- Stimoli illustrati per parole, sillabe e lettere nel contesto di parole-guida;
  prompt statici configurabili, immagine prima/dopo/sempre oppure disattivata,
  voce facoltativa e riepilogo non diagnostico.
- Esposizione regolabile o manuale, senza lampeggi, pressione sul tempo di
  risposta o aumento automatico della velocità.
- In modalità «Scrivi», le sillabe si digitano direttamente nelle caselle;
  quelle corrette vengono rimosse dal vassoio e il livello termina all'ultima.

### Modificato
- Rimossi la frase-guida e il pulsante suggerimento separato. La mascotte
  fornisce al massimo un aiuto sulla prossima sillaba.
- Il Tachitoscopio non è incorporato nella tastiera: è un percorso distinto.

## [2.12.6] — build annullata, non pubblicata

Il tag di questa build non ha una release distribuita: la pubblicazione è stata
annullata dopo aver chiarito che il Tachitoscopio deve essere una sezione autonoma.

## [2.12.5] — 2026-12-01

### Corretto
- In modalità «Scrivi» dei livelli, la tastiera compare senza ridimensionare
  l'interfaccia o spostare lo slider e le sillabe.

## [2.12.4] — 2026-12-01

### Modificato
- In modalità «Scrivi», lo slider resta disponibile per ingrandire caselle e
  tessere. Nei livelli, la composizione delle sillabe non completa più
  l'esercizio: serve digitare correttamente la frase.

## [2.12.3] — 2026-12-01

### Corretto
- Lo smoke test acquisisce la dimensione iniziale delle caselle solo dopo la
  stabilizzazione del layout, evitando misure premature nel runner macOS.

## [2.12.2] — 2026-12-01

### Corretto
- Lo smoke test attende che il ridimensionamento delle caselle si rifletta nel
  layout prima di verificarlo, anche quando il renderer CI è rallentato.

## [2.12.1] — 2026-12-01

### Corretto
- Lo smoke test attende il completamento del riadattamento asincrono prima di
  verificare che lo slider riporti le caselle alla dimensione iniziale. Il test
  misurava dopo 140 ms, prima della verifica differita del layout (240 ms), e
  falliva su uno stato intermedio; ora verifica il risultato stabilizzato.

## [2.12.0] — 2026-11-30

### Aggiunto
- **Scrittura libera delle frasi** in tutti e quattro i percorsi e sottosezioni:
  il pulsante ⌨️ apre la tastiera senza obbligare a comporre prima le sillabe.
  Si può usare la tastiera fisica o quella sullo schermo (lettere, spazio e
  apostrofo); la scrittura è registrata separatamente dalle stelle del livello.
- **Quattro storie illustrate**, una per ciascun percorso: tre scene, attività
  di completamento della frase e riordino di parole intere. Lessico e frasi
  sono presi dai livelli del percorso, con ascolto e feedback sonoro.
- Animazioni brevi per entrata delle caselle, comparsa delle scene e passaggio
  fra schermate; le preferenze di movimento ridotto continuano a disattivarle.

### Cambiato
- **TV degli esercizi ingrandita del 40%**, con adattamento automatico alle
  finestre piccole e alle caselle ingrandite.
- Quando si ingrandiscono le caselle, la TV si riduce ulteriormente per
  mantenere libere le tessere e la barra inferiore anche nelle finestre basse.
- Le tessere e le caselle danno un feedback visivo e sonoro al tocco; le tessere
  continuano a volare verso la casella corretta.

## [2.11.0] — 2026-11-29

### Aggiunto
- **APK Android firmato** (TWA) che apre la PWA a schermo intero: si installa
  direttamente sul dispositivo, senza Play Store, root o ADB. Firma release
  v1 + v2 + v3 con chiave RSA 4096 custodita fuori dal repository, allineamento
  `zipalign` e verifica automatica prima di ogni pubblicazione; istruzioni e
  backup della chiave in [docs/ANDROID.md](docs/ANDROID.md).
- **130 lezioni didattiche** sui contenuti che gli esercizi poi chiedono, in
  **stampato maiuscolo**: una sulle vocali, una per ognuna delle 31 famiglie di
  consonanti (M, P, L, T, S, …) e una per ciascuna delle 99 sillabe, con la scena
  `M + A → MA`, la sillaba isolata e una parola che la contiene. Nella scheda
  dell'unità la card 🎓 «Prima la lezione» propone lezione della sillaba e
  lezione della famiglia; durante il gioco la stessa lezione è a un tocco.
  Le lezioni usano l'mp3 registrato quando c'è e la voce italiana di sistema
  quando il file non è ancora stato prodotto.
- **Un solo percorso**: le tappe del laboratorio («La prima parola»,
  «Formazione di parole», «Le frasi da leggere») sono entrate nella mappa del
  viaggio, con lo stesso avanzamento; un unico **Continua** in home riprende
  l'ultimo passo toccato in qualunque percorso, e la scheda «Il tuo percorso»
  somma unità acquisite, livelli, stelle e parole.
- `npm run clips -- --filtro=lezioni` per registrare solo le lezioni mancanti, e
  controlli nuovi in `test:clips`: ogni sillaba deve avere la sua lezione e le
  prime sette lezioni devono avere l'audio.

### Cambiato
- **I menu scorrono invece di rimpicciolire la schermata.** Home e mappa del
  viaggio restano sempre alla stessa scala: quando i menu aperti superano
  l'altezza della finestra il contenuto scorre, con la barra del titolo ferma in
  alto. Niente più testo ridotto fino all'illeggibile.
- **La TV degli esercizi è dimezzata** e si adatta allo slider delle sillabe:
  ingrandendo le tessere la TV si riduce (`--tv-k`), così lo spazio va alle
  sillabe invece che alla figura.
- **Il monolite è modularizzato**: lo stile sta in `css/app.css` e la logica in
  `js/app/01-dati.js … 16-eventi.js`, un file per sezione, nello stesso ordine
  di prima; `index.html` contiene solo il markup delle schermate.

### Corretto
- **Le verifiche leggono il codice nella nuova sede**: dopo la modularizzazione
  `scripts/audio/extract.js` cerca i blocchi in `js/app/01-dati.js` (con
  `index.html` come ripiego per i rami vecchi) e `scripts/fonemi/verify.js`
  controlla anche `js/app/*.js`, non solo `index.html`. `npm run test:audio` e
  `npm run test:fonemi` tornano verdi, e con loro la generazione dei clip.
- **«Caselle grandi» non resta più fuori schermo in CI**: un `ResizeObserver`
  riarma l'adattamento quando il contenuto cambia misura dopo l'ultimo
  controllo (font di ripiego, tessere che vanno a capo) e l'audit di layout
  aspetta che le verifiche differite siano finite prima di misurare.

### Nota
- Tutte e 130 lezioni hanno la voce registrata con VoiceStudio (lingua
  `Italian`), comprese le 105 prodotte in questa passata (`npm run clips
  -- --filtro=lezioni`).

## [2.10.0] — 2026-11-29

### Aggiunto
- **22 clip di spiegazione e di riepilogo** per il viaggio delle sillabe. Ogni
  famiglia di esercizi (ascolto, sillaba iniziale, finale, caccia, completa,
  treno, memory, segmentazione, posizione, frasi, famiglie) ha la sua clip
  «come si fa» — da vedere prima di giocare — e la sua clip «cosa ricordare»,
  che chiude la sessione. Le scene sono motion graphics disegnate con gli
  stessi materiali dell'app (tessere, caselle, figure, passaggi di voce) e
  didascalie sincronizzate con la durata reale dell'audio.
- **Voci italiane registrate con VoiceStudio** (`npm run clips`), lingua
  impostata esplicitamente su `Italian` e non lasciata in «Auto»; i file
  stanno in `audio/clips/` con il manifest delle durate, quindi le clip
  funzionano anche offline.
- **Un altoparlante su ogni pittogramma.** Le figure degli esercizi hanno un
  pulsante 🔊 che dice che cosa rappresentano: ascoltare la figura non sceglie
  la risposta e non fa perdere punti. Così un disegno ambiguo non blocca più
  il bambino, che può sempre farsi dire di che cosa si tratta.
- **La scrittura dopo la composizione è facoltativa.** In «Formazione di
  parole» l'app chiede se si vuole scrivere la parola appena composta e offre
  due strade: la tastiera del dispositivo o quella a schermo. La stessa
  proposta arriva alla fine del treno delle sillabe nel viaggio.
- **Verifica dedicata `npm run test:clips`**: copertura di tutti i modelli di
  esercizio, scene con didascalia, mp3 presenti, durata coerente col manifest,
  lingua italiana e presenza nella cache offline.

### Corretto
- **Sette schede illustrate mostravano un oggetto diverso dalla parola**:
  FLAUTO (note musicali), CUBO (cubetto di ghiaccio), SUSINA (mirtillo),
  IMBUTO (barattolo), ASCIUGAMANO (carta igienica), SCIUPARE (giacca) e
  VOLANTE (joystick). Ora il pittogramma corrisponde alla parola.

## [2.9.0] — 2026-11-29

### Aggiunto
- **Quattro ambienti** scegliibili dalle impostazioni: **Giorno**, **Notte**,
  **Prato** e **Mare**. Cambiano cielo, tavolozza, luci delle schede e colore
  del sole, mentre struttura, contrasti e bersagli restano quelli verificati.
- **Modalità concentrazione.** Un interruttore ferma cielo animato, riflessi,
  pulsazioni e coriandoli, e toglie le transizioni: per chi si distrae o si
  stanca con il movimento, senza dover rinunciare al colore.
- **La mascotte è un disegno dell'app.** L'orsetto Lino non è più l'emoji di
  sistema: è un SVG originale, uguale su ogni dispositivo, con una posa di
  saluto e una di festa, la sciarpa verde e un'inclinazione gentile della testa.
- **La tessera vola nella casella.** Il pezzo lascia il vassoio, segue una
  traiettoria curva e si posa nella casella, che risponde con dieci scintille:
  il gesto ha un inizio e una fine visibili, non solo un suono.
- **Festa proporzionata al risultato.** Tre stelle fanno una festa piena, due
  un applauso, una un cenno sobrio; le stelle compaiono una alla volta con un
  piccolo suono, e nella schermata del quiz la festa segue il punteggio.
- **Suoni d'interfaccia.** Un carillon breve per le stelle e un soffio leggero
  quando si cambia schermata, sempre dentro l'interruttore «Effetti sonori».
- **Audit visivo di regressione** (`npm run test:visual`): verifica che il
  saluto non si schiacci, che le quattro schede e il cielo ci siano, che la
  mascotte sia disegnata, che la TV resti 16:9, che i quattro ambienti cambino
  davvero e che la modalità concentrazione spenga il movimento. Gira headless,
  quindi anche in CI, senza immagini di riferimento fragili da mantenere.

### Cambiato
- **Le 67 scene illustrate sono state rigenerate** con la tavolozza 2.8:
  rossi corallo, verdi menta, gialli sole e blu più luminosi, coerenti con
  l'interfaccia. Sorgenti SVG e PNG 1280×720 aggiornati insieme.
- **La TV non ha più bande nere.** La scena tiene il suo 16:9 dentro una
  cornice chiara, il disegno resta intero e la cornice si accende d'oro quando
  il livello è completato.
- **Cambio schermata direzionale**: le schede entrano da destra quando si
  avanza e da sinistra quando si torna indietro. La barra in fondo non si muove
  (nessun transform sul contenitore della schermata).
- **La mappa del viaggio ha un sentiero**: una pista tratteggiata scorre lungo
  il bordo colorato di ogni livello e l'unità in corso pulsa piano.
- **Scheda di stampa rinnovata**: cornice, angoli arrotondati, riga del nome e
  piè di pagina coerenti con l'app.
- **Icone, favicon e immagine social rigenerate** con il nuovo cielo, il sole
  pieno e la nuova tavolozza.

## [2.8.0] — 2026-11-29

### Cambiato
- **Veste grafica nuova, pensata per i bambini.** Tavolozza più calda e
  luminosa (cielo azzurro, sole giallo, menta, corallo, viola), schede con luce
  e ombre più morbide, una striscia di colore in cima a ogni area della home,
  intestazioni con un carattere arrotondato e pastiglie colorate che rendono
  ogni menu riconoscibile a colpo d'occhio. Le caselle vuote hanno un contorno
  tratteggiato, quelle riempite un segno di spunta, e le tessere hanno tinte
  diverse per non confondersi fra loro.

### Aggiunto
- **Motion graphics in tutta l'app.** Dietro le schede si muovono un sole con
  i raggi che girano lentamente, nuvole che attraversano il cielo, una mongolfiera
  e qualche lettera che galleggia; la barra in alto ha un riflesso che passa, la
  TV una luce che scorre sullo schermo, il pulsante principale una scintilla
  periodica. Le schede entrano una dopo l'altra, i menu si aprono con un piccolo
  scatto, le icone salutano al passaggio del dito e i pulsanti si abbassano
  quando si premono.
- **Scintille sulla casella giusta.** Ogni sillaba o lettera messa al posto
  giusto fa partire dieci scintille colorate dal bordo della casella, oltre al
  suono e al messaggio della mascotte. Nelle schermate di risultato il trofeo
  oscilla, le stelle hanno rilievo e i trofei sbloccati brillano.
- **Anche «Il viaggio delle sillabe» si muove**: famiglie e unità entrano in
  sequenza, la figura dello stimolo ondeggia piano, i pulsanti di ascolto
  respirano e le opzioni si abbassano al tocco.

### Note
- Tutto il movimento è solo `transform`, `opacity` e ombre: nessuna misura dei
  blocchi cambia, quindi gli audit di layout restano validi. Con «Riduci
  animazioni» o con la preferenza di sistema le animazioni si spengono, il
  cielo resta fermo e l'app torna immediata.

## [2.6.0] — 2026-11-28

### Aggiunto
- **Dopo la composizione si scrive la parola.** Finito di mettere a posto le
  lettere o le sillabe, l'esercizio prosegue da solo: compare «Scrivi la
  parola» con una casella per lettera, la figura e il pulsante di ascolto. La
  lettera giusta diventa verde, quella sbagliata rossa; ⌫ cancella l'ultima,
  Pulisci ricomincia. La parola giusta fa i coriandoli, viene letta ad alta voce
  e apre AVANTI per il passo successivo. Funziona anche con la tastiera fisica
  (lettere, Backspace, Invio, Esc). Vale per Formazione di parole e per «La
  prima parola», e la scrittura riuscita viene salvata nei progressi.
- **Tastiera flottante, spostabile e riducibile.** La tastiera a schermo (a–z,
  ⌫, Pulisci) è un pannello che si trascina per l'intestazione, si riduce a una
  barretta con ▾ e si riapre con ▸. La posizione resta memorizzata sul
  dispositivo; la schermata riserva lo spazio in fondo così le caselle non
  finiscono mai sotto la tastiera.
- **Pulsante ⌨️ TASTIERA** nelle barre di Formazione di parole e de «La prima
  parola»: prima della composizione spiega che si scrive dopo, poi riapre
  l'esercizio di scrittura.

### Cambiato
- **Il menu della home e le parole hanno una veste grafica nuova.** Le voci di
  menu hanno pastiglie colorate e sfumature, le parole dell'elenco mostrano la
  miniatura della stessa illustrazione del laboratorio (con l'emoji come
  riserva) e la scena TV ha bordi e ombre più curati.
- **Zoom e ridimensionamento del browser bloccati.** Il viewport è fissato
  (`user-scalable=no`, scala minima e massima 1) e un controllo JavaScript
  intercetta pizzico, Ctrl/Cmd + rotella e Ctrl/Cmd + `+` `-` `0`: l'interfaccia
  non si deforma più su tablet e telefono.

### Aggiunto (build)
- **La release torna a includere la versione web / PWA.** La 2.5.3 era uscita
  senza `sillabe-web-2.5.3.zip`, perché la build web era stata tolta dalla CI
  insieme a Linux e macOS Intel. Ora un job `web` impacchetta PWA ed estensione
  ChromeOS a ogni tag, e i due zip vengono allegati alla release.

- **La PWA è pubblicata su GitHub Pages**, all'indirizzo
  https://maestrolivio.github.io/SillabeInGioco/: si apre nel browser e da
  Chrome o Edge si installa come app, con il service worker attivo. Il workflow
  `.github/workflows/pages.yml` ricostruisce e ripubblica `dist/web` a ogni push
  in `main` che tocchi l'app, gli asset o il pacchetto web.

### Corretto
- **Niente file `._*` nel pacchetto PWA.** Su un volume exFAT macOS affianca ogni
  file con un gemello AppleDouble: finiva nello zip e il browser lo scaricava
  come se fosse parte dell'app. La copia ora li salta e `zip` li esclude.

## [2.5.3] — 2026-11-22

### Corretto
- **Su Windows lo slider non nasconde più la scena troppo presto.** Il livello
  di sacrificio della scena TV era deciso da soglie fisse (1,4× e 1,65×): con
  font e barra più alti, Windows perdeva la scena e lasciava un vuoto in fondo
  anche quando c'era ancora spazio. Ora `fitScreen()` misura l'ingombro reale,
  calcola lo spazio disponibile e riduce la scena solo quanto serve; se la
  scena resta visibile, si allunga fino a riempire la parte bassa. Lo stesso
  riadattamento viene rifatto subito quando cambia la dimensione del testo.
- **Le figure riservano il loro spazio prima di caricarsi.** Le immagini 16:9
  della scena e del percorso sillabico hanno ora `aspect-ratio`, così il
  riadattamento non misura una schermata più bassa di quella che diventa dopo
  la decodifica e non lascia la barra sopra le tessere.

### Cambiato
- **Le release future contengono solo Windows x64 e macOS Apple Silicon.**
  Rimossi dal flusso di pubblicazione macOS Intel, Linux, PWA e ChromeOS: la CI
  costruisce solo le due piattaforme richieste, il manifest degli aggiornamenti
  contiene solo i relativi pacchetti e i test di release non cercano più gli
  artefatti delle piattaforme ritirate.

## [2.5.2] — 2026-11-14

### Cambiato
- **Home con i sottomenu, senza sezioni ripetute.** Le sette schede della home
  sono diventate tre blocchi: benvenuto (con le statistiche, che prima stavano
  in una scheda a parte e ripetevano lo stesso progresso), la card del viaggio e
  due menu a soffitto — «Imparare a leggere» (frasi, la prima parola, formazione
  di parole) e «Giochi e strumenti» (suoni difficili, esercizi, stampa, trofei,
  aiuto). Ogni voce apre il proprio elenco, uno alla volta; tornando alla home i
  menu si richiudono.
  - Ripetizioni eliminate: il pulsante «Parole» della scheda Strumenti duplicava
    la scheda «Formazione di parole» (ora un solo elenco, con «Continua dal
    laboratorio»); «Suoni difficili» ed «Esercizi» erano due riquadri per la
    stessa schermata e ora stanno insieme sotto «Giochi».

### Aggiunto
- **Slider della dimensione negli esercizi.** In fondo alle tre schermate di
  lavoro (frasi, parole, prima parola) uno slider da 1× a 1,9× ingrandisce le
  caselle da riempire e i pezzi da trascinare, testo compreso, così il pezzo
  resta proporzionato alla casella che lo aspetta. La scelta è salvata fra le
  impostazioni.
- **Le caselle hanno la priorità sulla scena.** Con lo slider alto la scena TV
  si riduce a metà, poi sparisce, poi cedono la riga della parola e le etichette
  del vassoio e infine si compatta la barra in basso: lo spazio si toglie a
  tutto tranne che alle caselle.

## [2.5.1] — 2026-11-11

### Corretto
- **La lettera O si sentiva come una U.** La registrazione usata per /o/ era una
  vocale arretrata e chiusa: al bambino arrivava il suono di una «u». La /o/ è
  ora una vocale italiana registrata con la stessa voce delle sillabe, e si
  distingue nettamente da /u/: F1 e F2 non sono più sovrapposte a quelle della
  «u». Gli altri 29 fonemi restano le registrazioni fonetiche di prima.
- **Nei suoni difficili la risposta era scritta.** Sopra la domanda comparivano
  il gruppo da riconoscere in grande («CHI») e la parola che lo contiene con il
  gruppo evidenziato, e il titolo diceva «Suono CHI»: bastava copiare invece di
  scegliere. Ora la parola si ascolta soltanto e la scelta è sulle tessere.
- **Qualche pixel fuori quando la misura arrivava troppo presto.** Il
  riadattamento misura il layout appena ricostruito; se un'altezza cambia dopo
  (figura decodificata, font di ripiego, tessera in più) la schermata restava
  più alta della finestra di pochi pixel e la barra copriva l'ultima fila di
  tessere. Dopo il disegno una verifica rimisura e, se serve, riadatta.

### Cambiato
- **Tolte le scritte che regalavano la risposta.** Le domande «con quale sillaba
  inizia la parola…» e «quante sillabe ha la parola…» non scrivono più la parola
  (il conteggio e la sillaba iniziale si fanno sull'ascolto); il laboratorio
  «Formazione di parole» non intitola più la scheda con la parola da comporre; la
  TV del percorso sillabico mostra il disegno o il simbolo dell'ascolto, non la
  parola o la sillaba da mettere nelle caselle. Resta la domanda «quale sillaba
  manca», dove la parola con i puntini *è* il compito.

## [2.5.0] — 2026-11-08

### Cambiato
- **L'interfaccia sta sempre in una schermata: niente più scorrimento.** La pagina
  non si scorre più (`html` e `body` con `overflow:hidden`) e un motore di
  adattamento (`fitScreen`) misura la schermata attiva e la riduce con `zoom` quel
  tanto che serve perché entri fra il bordo alto e la barra inferiore. La scala si
  cerca per bisezione, così resta la più grande possibile (e vale 1 quando c'è
  spazio); si ricalcola a ogni cambio di schermata, ridimensionamento della
  finestra e variazione del contenuto, e il fantasma del trascinamento segue la
  stessa scala. I pannelli (impostazioni, aiuto, tappe) usano lo stesso criterio
  con `fitSheet` e non hanno più scorrimento interno.
- Home e mappa del viaggio impacchettano le schede su più colonne, la lista delle
  20 parole prende tutta la larghezza e, nelle finestre basse, le figure si
  abbassano invece di far rimpicciolire il testo.
- **Meno testo, più gioco negli esercizi.** Tolte le schede «Come si gioca» dai tre
  schermi di lavoro (frase, formazione di parole, prima parola): restano il
  pulsante ASCOLTA e l'avanzamento. La scena sulla TV si dimensiona sull'altezza
  della finestra (42% per la frase, 34% per le parole, 22% per la figura del
  percorso), così i livelli entrano a scala piena invece di ridurre tutto.

## [2.4.0] — 2026-11-08

### Cambiato
- **I fonemi delle lettere singole sono registrazioni fonetiche, non più ritagli
  della voce sintetica.** Nuova libreria `audio/fonemi/`: 30 suoni — i 27 delle
  *IPA sound files* di Ruben Schachtenhaufen (CC0 1.0) più `/tʃ/`, `/dʒ/` e `/dz/`
  da Wikimedia Commons — con nomi stabili (`a`, `e_aperta`, `k`, `gn`, `gli`,
  `sc_dolce`, `z_sorda_affricata`, `c_dolce`, …), MP3 mono 64 kbps (≈84 kB in
  tutto, scelti al posto dell'OGG perché Safari non decodifica Vorbis in
  `<audio>`). Fonti, autori, licenze e ritagli sono in
  `audio/fonemi/ATTRIBUZIONI.md`; si rigenerano con `npm run fonemi`.
- **Nuovo motore grafema→fonema** in `js/fonemi.js`: una sola fonte per tutte le
  attività. Riceve parola, lettera e posizione e restituisce fonema, file,
  gruppo ortografico e casi ambigui (`getPhonemeForLetter`, `getPhonemesForWord`,
  `playPhoneme`, `playLetter`, `playPhonemeSequence`, `stopPhoneme`,
  `preloadPhonemes`, `validatePhonemeLibrary`). Regole per C e G (dure, dolci,
  CH/GH, CIA/GIA con I muta), S e Z dal lessico, E e O aperte o chiuse, GN,
  GLI (con le eccezioni come GLICINE), SCI/SCE, SC + A/O/U, QU, CQ, doppie e
  lettere mute. Niente nomi di lettera, niente Web Speech per le lettere: se un
  file manca il motore lo dichiara in console e tace.
- **Ascolto in sequenza dei fonemi** di una parola (pulsante **SUONI** nel
  laboratorio, pausa regolabile dalle impostazioni), con la parola intera che
  resta la registrazione naturale.
- **Pulizia del vecchio sistema**: rimossi i 20 clip di lettere/nome dal gruppo
  `syl` (`a…z` e `è` è rimasto: è una parola), e tutta la pipeline che li
  ritagliava dalla voce (`LETTER_PHONEMES`, `STOP_PAD`, i passaggi di
  `scripts/audio/build.js`, il blocco 3 di `test-pronunciation.js`).
  `audio/syl/` non contiene più lettere: un test lo verifica.

### Corretto
- `analizzaParola` non riconosceva le consonanti semplici (B D F L M N P R T V):
  MARE dava `a e`. Aggiunto il ramo, più la doppia dolce di C e G (GHIACCIO,
  MAGGIO) che produceva `/k/ + /tʃ/` invece di un solo `/tʃ/`.
- Corretti cinque indici del lessico (CROCE, LIBRO, GHIRO, GHIACCIO, SCIVOLO) e
  SCENA, che dichiarava la E dove c'è la C: il motore restava sul ripiego
  silenziosamente. Ora un test verifica che ogni voce del lessico cada su una
  lettera vera.

### Aggiunto
- **Confine di parola nei livelli**: le caselle della frase sono raggruppate per
  parola, con una barra azzurra fra una parola e la successiva e il trattino
  arancione riservato alle sillabe della stessa parola; lo stesso segno compare
  sulla scheda stampata. Vale per tutti i 40 livelli, comprese le frasi
  coordinate e complesse.
- **Lettura animata del viaggio**: la parola in corso si illumina intera e fra
  una parola e la successiva la pausa è più lunga, così il confine si vede e si
  sente anche mentre si legge sillaba per sillaba.
- `npm run test:fonemi`, nella suite `npm test`: presenza e integrità dei 30
  clip, associazioni lettera→fonema, C/G, S/Z, vocali aperte e chiuse, GN/GLI/
  SC/CH/GH, lettere mute, doppie, riproduzione con un solo gesto, sillabe e
  frasi intatte, funzionamento offline, nessuna doppia riproduzione.
- Il service worker precarica i 30 fonemi (cache `sillabe-v2.4.0`) e `index.html`
  carica `js/fonemi.js` prima dello script dell'app.

## [2.3.1] — 2026-10-31

### Corretto
- Gli interruttori delle impostazioni (compreso «Tutto maiuscolo» e «Testi in
  stampato maiuscolo» del viaggio) ora si attivano anche toccando la levetta,
  non solo il testo dell'etichetta.

## [2.3.0] — 2026-10-28

### Aggiunto
- **«Il viaggio delle sillabe»**: percorso fonico-sillabico sistematico
  accessibile dalla home, con 8 livelli e 136 unità (104 sillabe, 20 segmenti,
  3 grafemi, 9 moduli).
- **Dizionario di 469 parole illustrate** con sillabazione esplicita, categoria,
  difficoltà lessicale, prerequisiti, sillaba iniziale/finale/interna e stato di
  revisione.
- **109 frasi delle sillabe** con occorrenze calcolate sulla sillabazione vera e
  quattro modalità: ascolta e osserva, ascolta e completa, costruisci, inventa
  (solo con soluzioni approvate).
- **Generatore di esercizi** con 40 modelli didattici e almeno 12 attività
  giocabili per ogni unità; 1.971 esercizi generati nella configurazione
  predefinita.
- **7 giochi**: mercato, bosco, trenino, pesca, ponte, detective, famiglie.
- **Pannello insegnante**: profili, selezione unità, ordine famiglie, posizione,
  2–5 alternative, tipologie attive, soglia, bassa stimolazione, voce lenta,
  stampato maiuscolo/minuscolo, parole con immagini/audio, correzione
  sillabazioni, frasi con parole del dizionario, risultati, CSV/PDF, azzeramento
  per unità.
- **Progressi per competenza** (uditivo, grafico, iniziale, finale, interna,
  segmentazione, composizione, frase, lettura, posizione), ripasso consigliato
  e soglia di acquisizione configurabile.
- **Schede illustrate SVG** per le parole senza un PNG storico, generate da
  `scripts/illustrations/word-cards.js`.
- **Nuovo gruppo audio** `frasiViaggio` e nuove consegne preregistrate; il
  pannello docente può sostituire l'audio di ogni parola.
- **Test**: `npm run test:viaggio` (contenuti e generatore) e
  `npm run test:viaggio:ui` (Electron), integrati nella suite.

### Corretto / chiarito
- La sillabazione non viene mai dedotta cercando lettere: MAMMA è MAM-MA,
  MUCCA è MUC-CA, GATTO è GAT-TO, CHIAVE è CHIA-VE, ZAINO è ZAI-NO.
- I segmenti (`AM`, `EM`, …) e i grafemi (`GLI`, `SCIE`, `ZU`) non sono
  presentati come sillabe; le consegne dicono «suono» o «gruppo».
- Il service worker cacha anche CSS/JS del nuovo modulo e le schede delle
  parole; il pacchetto Electron include `css/` e `js/`.

## [2.2.7] — 2026-10-26

### Aggiunto
- **Quinto percorso: «La prima parola»**, quello che viene prima della lettura.
  101 esercizi divisi in **12 tappe**, con numerazione propria: non fa parte dei
  40 livelli delle frasi e non li sposta.
  - Si parte dalle **cinque vocali**, si aggiunge **una consonante alla volta**
    (M; L e R; S e Z; N e F; V e P; T e B; D con i suoni duri *ca, co, cu, ga, go, gu*),
    poi i **digrammi della H** (*che, chi, ghe, ghi*), i **suoni dolci**
    (*ce, ci, ge, gi, cia, cio, ciu, giu*), i **gruppi difficili** (*gn, gli, sce, sci*
    dentro una parola vera) e infine **dieci parole** da comporre con le sillabe.
  - **La sillaba si costruisce**: la consonante e la vocale stanno in due caselle
    separate, e le tessere del vassoio contengono le consonanti della tappa più le
    cinque vocali. È l'atto che insegna il metodo sillabico; nel laboratorio parole,
    invece, la sillaba arriva già intera.
  - Pulsante **TAPPE** con l'elenco delle dodici tappe e quante voci sono completate.
- **Nomi nuovi per i cinque percorsi**: *La prima parola*, *La prima frase*,
  *Frasi semplici*, *Frasi che si uniscono*, *Frasi che si intrecciano*.

### Come è fatto, e perché
- **Le tappe sono un inventario, non cento oggetti scritti a mano.** `SYLL_SERIES`
  dichiara per ogni tappa nome, tipo e l'elenco delle voci; il codice costruisce da
  lì caselle e tessere. Una serie incompleta si nota subito nel dato, e
  `scripts/audio/extract.js` legge lo stesso elenco per generare i clip mancanti:
  aggiungere una sillaba in un punto basta a far esistere il suo suono.
- **La numerazione è separata apposta.** Il contatore dei livelli resta `x / 40`, le
  statistiche restano `/40` e `/120`, `groupStats` non è stato toccato. Il percorso
  sillabico ha il suo contatore (`1 / 101`) e il suo salvataggio (`progress.syll`).
- **29 sillabe e 2 parole avevano bisogno di un clip nuovo** (*che, ghi, cia, glia,
  ghe, giu, zi, zu…* e le parole *maglia*, *scivolo*). Sono state generate con
  `--missing`, senza rigenerare i 393 file già validati: il manifest è passato da
  393 a 424 clip.
- **Le figure delle parole sono scene disegnate, non emoji.** Le dieci parole della
  tappa finale usano le scene che il laboratorio «Formazione di parole» aveva già
  (`illustrations/43-53`), quindi il bambino ritrova lo stesso disegno in due punti
  dell'app. Le sette parole dei gruppi difficili che non ne avevano una — *bagno*,
  *aglio*, *scivolo*, *formiche*, *chitarra*, *alghe*, *maglia* — sono state
  disegnate per l'occasione (`illustrations/61-67`): il catalogo passa da 60 a 67
  scene. L'emoji resta solo come riserva, se un file dovesse mancare.

### Corretto
- **Il manifest degli aggiornamenti indicava nomi di file inesistenti.** GitHub
  pubblica gli allegati di una release trasformando gli spazi in punti: il DMG
  «Sillabe in Gioco-2.2.7-arm64.dmg» diventa «Sillabe.in.Gioco-2.2.7-arm64.dmg».
  `scripts/make-update-manifest.js` scriveva invece il nome letto dal disco, così
  l'app su macOS chiedeva un file che non c'era e il download finiva in 404. Ora
  il nome viene normalizzato prima di finire nel manifest (`releaseName()`), e un
  controllo in `npm run test:updater` impedisce che la normalizzazione sparisca.

- **I distrattori non si inventano.** Sono sillabe e lettere che hanno già un clip
  nell'app: una tessera che non si può ascoltare sarebbe un esercizio rotto.

---

## [2.2.6] — 2026-10-26

### Aggiunto
- **Avviso automatico delle nuove versioni** (versione desktop macOS/Windows/Linux).
  All'avvio l'app controlla se nel repository c'è una release più recente e, se
  c'è, chiede se scaricarla. Il pacchetto viene scaricato con una barra di
  avanzamento, verificato e poi aperto: su macOS e Windows si apre l'installer,
  su Linux si prepara l'AppImage e si spiega come sostituirlo.
  - Tre pulsanti: **Scarica e installa**, **Più tardi**, **Salta questa versione**.
    «Salta» non ripropone quella versione ai successivi avvii.
  - Si può disattivare dalle impostazioni («Avvisami delle nuove versioni») e
    c'è **Verifica aggiornamenti…** nel menu Aiuto.
  - **Il file scaricato viene verificato con l'impronta SHA-256** dichiarata
    nella release: se non combacia, il file viene buttato e non si apre nulla.

### Come è fatto, e perché
- **Un manifest allegato alla release, non l'API di GitHub.** Il controllo legge
  `aggiornamento.json` da `/releases/latest/download/`, un indirizzo stabile.
  L'API REST di GitHub consente **60 richieste l'ora per indirizzo IP**: in una
  scuola tutte le macchine escono dallo stesso router, quindi il controllo
  avrebbe smesso di funzionare proprio dove serve — e proprio con l'app usata da
  venti computer in aula. Il file allegato non ha questo limite.
- Il manifest è generato in CI dagli artefatti veri
  (`scripts/make-update-manifest.js`), non in locale: gli hash devono essere
  quelli dei file che finiscono nella release. Un manifest costruito su una
  build locale non combacerebbe, e la verifica dell'hash — cioè la protezione
  contro un file manomesso — rifiuterebbe ogni aggiornamento.
- **I nomi dei DMG cambiano fra locale e release**: `actions/upload-artifact`
  sostituisce gli spazi con i punti, quindi lo stesso file è
  `Sillabe in Gioco-2.2.6.dmg` sul disco e `Sillabe.in.Gioco-2.2.6.dmg` nella
  release. Lo script accetta entrambe le forme e scrive nel manifest il nome
  vero trovato.
- Solo HTTPS e solo host di GitHub, **ricontrollati a ogni redirect**: senza
  questo controllo un host consentito potrebbe rimandare a uno qualsiasi e la
  lista bianca non servirebbe a niente.
- Nessun download parte senza un click esplicito. Se non c'è rete il controllo
  fallisce in silenzio e l'app funziona normalmente.

### Cambiato
- **La privacy diceva «nessuna connessione remota»: non è più vero.** Il
  controllo aggiornamenti è una richiesta in uscita. `PRIVACY.md` ora ha una
  sezione dedicata con cosa viene inviato (solo la richiesta del file, nessun
  dato dell'utente), quando, dove, come disattivarlo e il fatto che GitHub
  registra l'indirizzo IP nei propri log come qualsiasi sito. Aggiornati anche
  `README.md`, `Istruzioni.md`, il contratto `build/eula.txt` e la finestra
  «Informazioni su».
- Il controllo esiste **solo nella versione desktop**. Nella PWA e
  nell'estensione ChromeOS gli aggiornamenti li gestisce il browser: non c'è
  nulla da controllare e nessuna richiesta in più.

### Verificato
- 8 casi provati automaticamente con un finto server
  (`scripts/test-updater-integration.js`): versione uguale, rimanda, salta,
  hash sbagliato, manifest malformato, server in errore, controllo disattivato,
  percorso completo fino all'apertura del pacchetto. In tutti i casi di errore
  l'installer **non** viene aperto.
- Download e calcolo dell'hash provati **contro la release vera** su GitHub
  (`scripts/test-updater-net.js`): hash calcolato = hash dichiarato.

## [2.7.0] — 2026-11-28

### Aggiunto
- **Verifiche dei suoni fra una tappa e l'altra.** In fondo alle tappe dalla 1
  alla 11 del percorso «La prima parola» arriva «Ascolta e scegli»: si sente un suono e lo
  si riconosce fra quattro, mescolando la consonante nuova con quelle già
  studiate (per esempio *li* con *la, le* e con *mi*). Solo chi ha già confuso
  due suoni simili impara a distinguerli: la verifica non è un quiz in più, è il
  passaggio che separa la consonante nuova da quella vecchia.
- **Parole di raccordo con le sillabe già imparate.** Nelle tappe 2–8 e nella 10
  compare anche una parola vera composta *solo* con sillabe già viste —
  *mimo, mela, sole, naso, vela, tela, dito, cima* — con il suo clip e la sua
  figura: l'apprendimento precedente non resta in un cassetto, serve subito a
  leggere e a scrivere. Il percorso passa così da 101 a **120 esercizi**, con
  contatore, progressi e stampa aggiornati.
- **La verifica dei suoni ha una disposizione propria**: TV con l'invito ad
  ascoltare, quattro pulsanti grandi al posto delle tessere, nessuna risposta
  scritta da copiare. L'errore fa riascoltare la scelta sbagliata, il suggerimento
  (💡) illumina la risposta giusta e il progresso viene salvato come per gli
  altri esercizi.

### Corretto
- **Su iPhone e iPad in modalità PWA la home non mostrava il menu «Imparare a
  leggere».** Le schede della home erano impacchettate con `column-count`; in
  alcune versioni di WebKit iOS la seconda colonna (quella con i due menu) non
  veniva disegnata. La home ora usa una griglia con aree esplicite — eroe,
  viaggio, «Imparare a leggere», «Giochi e strumenti» — così ogni scheda ha una
  posizione fissa e resta sempre visibile; l'adattamento alla finestra continua
  a ridurre la pagina senza scorrimento.

### Cambiato
- **L'app ora è pensata anche per il telefono.** Sotto i 680 px di larghezza
  (e sui telefoni coricati, finestra molto bassa) la home non viene più
  rimpicciolita per entrare in una schermata: resta a caratteri pieni, le
  schede vanno una per riga, i menu occupano tutta la larghezza e la pagina si
  scorre col dito. Anche la mappa del viaggio delle sillabe, che con quaranta
  livelli si riduceva a un francobollo, ora resta a caratteri pieni e scorre,
  con l'intestazione (profilo, Home, Chiudi) agganciata in alto. Le schermate
  di gioco continuano invece a entrare tutte senza scorrimento, ma con meno
  ingombro: sul telefono la TV perde cornice e decorazioni e ASCOLTA/avanzamento
  stanno su una riga sola, così l'adattamento riduce molto meno (per esempio un
  livello passa da scala 0,70 a 0,97 su iPhone).
- **Sul telefono i pannelli restano leggibili.** Impostazioni, aiuto e tappe
  non vengono più rimpiccioliti per entrare in una schermata: si aprono a
  caratteri pieni e si scorrono col dito, con l'intestazione e la ✕ agganciate
  in alto. Slider e pulsanti tornano grandi abbastanza da essere presi al primo
  tocco (prima lo zoom li riduceva anche sotto i 20 px).
- **«Tutto maiuscolo» ora è davvero tutto maiuscolo.** Prima la regola
  raggiungeva solo tessere, caselle e parole; menu, pulsanti, tastiera e lettere
  digitate restavano minuscoli. Ora il maiuscolo si applica a ogni testo visibile,
  comprese le lettere scritte con la tastiera sullo schermo.

- **Licenza: da MIT a CC BY 4.0** (Creative Commons Attribuzione 4.0
  Internazionale), su tutto il progetto — codice sorgente, illustrazioni,
  registrazioni audio e testi didattici. Il testo legale integrale è in
  `LICENSE`, che ora riporta in apertura un riepilogo in italiano con le
  condizioni d'uso e l'esempio di attribuzione, seguito dal testo ufficiale
  inglese (l'unico vincolante).
  - La differenza pratica rispetto a MIT è che CC BY 4.0 **richiede**
    l'attribuzione: chi ridistribuisce o modifica l'opera deve citare
    «Sillabe in Gioco» di Livio Luppino, indicare la licenza e segnalare le
    modifiche. MIT, invece, chiedeva solo di allegare l'avviso di copyright.
  - Il campo `license` di `package.json` e `package-lock.json` ora è
    `CC-BY-4.0`, il valore SPDX corretto per questa licenza.
  - Aggiornati di conseguenza: il contratto `build/eula.txt` davanti
    all'installer Windows (con un paragrafo dedicato all'obbligo di
    attribuzione), la finestra «Informazioni su» dell'app desktop,
    `README.md`, `PRIVACY.md`, `Istruzioni.md` e le note `README.txt` dentro i
    pacchetti web e ChromeOS.
  - **Il file `LICENSE` ora viaggia dentro i pacchetti**: è elencato in
    `build.files` di `package.json` (quindi entra in `app.asar` per macOS,
    Windows e Linux) e viene copiato in `dist/web` e `dist/chromeos` da
    `scripts/package-web.js`. Prima restava solo nel repository, quindi chi
    installava l'app non riceveva il testo della licenza — cosa che MIT
    tollerava ma CC BY 4.0 no, perché l'attribuzione deve accompagnare l'opera.

## [2.2.5] — 2026-10-25

### Corretto
- **Il tremolio sulle vocali era un'arcata di intonazione, non un loop.** La
  2.2.4 costruiva le vocali facendo pronunciare alla voce la lettera ripetuta
  (`"aaaaaa"`), dando per buono che una vocale ripetuta resti un solo suono
  tenuto. Misurata, quella stringa non produce affatto una vocale tenuta: la
  voce ci disegna sopra una **grande arcata di intonazione** — su `/a/` la F0
  sale da 202 a 315 Hz e ridiscende — e all'orecchio quell'onda è il tremolio
  segnalato. Non era una ripetizione di blocchi (il clip era correttamente un
  suono solo), quindi il controllo sui blocchi di 2.2.4 non poteva vederla.
  - Le vocali ora seguono la stessa strada delle consonanti: si **ritaglia**
    dalla parola portatrice un tratto di vocale a **F0 ferma e livello pieno**
    e lo si **rallenta** con `atempo`. Il clip finito misura una deviazione di
    F0 di 0,9–4,8 Hz contro 20–45 Hz di prima: una vocale dritta;
  - le finestre di ritaglio sono state rimisurate su 24–30 parole portatrici
    per vocale, con tre criteri insieme: F0 piatta (escursione < 5 Hz), livello
    pieno fino ai bordi (mai una coda in dissolvenza) e **correlazione
    spettrale ≥ 0,9** con la vocale isolata. Quest'ultimo serve perché in
    «lupo» la /l/ e la /u/ hanno la stessa altezza: senza il confronto di
    spettro si rischia di ritagliare la consonante;
  - la lunghezza scende da 0,50 a 0,45 s: il tratto di partenza è più corto,
    quindi il fattore di rallentamento è minore e `atempo` resta pulito.
- **Il test di pronuncia controllava la cosa sbagliata.** La misura della
  «ripetizione dell'inviluppo» non distingue un loop da una vocale **tenuta**:
  su un suono stazionario — cioè esattamente il risultato voluto — la varianza
  dell'inviluppo è quasi nulla e l'autocorrelazione non misura niente. Con la
  normalizzazione dell'intera finestra dava 0,89–1,02 su vocali corrette,
  quindi il test bocciava i clip giusti; con quella della sola sovrapposizione
  non riconosceva più nemmeno un loop ricostruito apposta (0,32). Al suo posto
  c'è un controllo che misura il difetto **reale**: la deviazione dell'altezza
  della voce (F0), che sull'arcata di intonazione schizza a 45 Hz. Soglia
  12 Hz, metà della vecchia vocale meno sbilanciata. `/r/` è esclusa perché è
  un trillo e l'altezza su un trillo si muove per definizione.
  Verificato in entrambe le direzioni: con il vecchio clip di `/a/` il test
  fallisce (45,1 Hz), con i nuovi passa.
- **La versione per Apple Silicon non si apriva.** La CI esporta
  `CSC_IDENTITY_AUTO_DISCOVERY=false`, quindi electron-builder non firma affatto
  il pacchetto: l'app usciva con la sola firma *linker-signed* che Electron si
  porta dietro (`Info.plist` non legato, nessuna risorsa sigillata) e
  `codesign --verify --deep --strict` la rifiutava. macOS su Apple Silicon
  controlla la firma prima di avviare, mentre la build x86_64 parte anche sotto
  Rosetta, che non fa lo stesso controllo: da qui «la versione per Apple Silicon
  non si apre, quella universal sì».
  - nuovo `scripts/sign-mac.js`, chiamato da `build:mac`, `build:mac:arm64` e
    `build:mac:x64` **dopo** electron-builder e **prima** di `make-dmg.js` (che
    altrimenti impacchetterebbe la copia non firmata): firma ad-hoc con
    `--options runtime` e le entitlements di Electron, verifica con
    `codesign --verify --deep --strict` e rigenera lo ZIP, che electron-builder
    aveva creato prima della firma;
  - la firma è **ad-hoc** (`--sign -`): non avendo un certificato Apple
    Developer non è riconosciuta da Gatekeeper come sviluppatore, ma è valida
    sul disco, lega l'`Info.plist` e sigilla le risorse. **Gatekeeper chiederà
    comunque conferma al primo avvio** di un pacchetto scaricato.

### Nota di onestà
Il crash della versione arm64 **non è stato riprodotto** su questa macchina:
anche la build non firmata si avviava. È provato solo il fatto oggettivo che la
firma pubblicata era invalida (`codesign --verify` falliva, `Info.plist` non
legato, nessuna risorsa sigillata). La correzione rende il pacchetto firmato e
verificabile, ma non è possibile affermare che la causa del mancato avvio fosse
solo quella finché qualcuno non riprova su un Mac Apple Silicon che prima
falliva.

## [2.2.4] — 2026-10-25

### Corretto
- **Il test headless aspettava un tempo fisso invece della schermata.** La
  verifica «schermata parole attiva» falliva a intermittenza: dopo aver
  completato il livello 1 l'app arma il passaggio ai risultati a 1,5 s, mentre
  il test fra quel momento e il controllo dormiva in tutto 1,09 s. Finché il
  codice in mezzo durava meno di ~0,4 s il timer scattava prima del cambio di
  schermata e il test passava; su una macchina più lenta scattava dopo e
  riportava la schermata sui risultati. Ora il test **aspetta la condizione**
  (schermata dei risultati prima, schermata delle parole poi) invece di un
  numero indovinato, e il controllo resta severo: rimuovendo l'apertura del
  laboratorio il test fallisce ancora.
- **La verifica dell'audio non conosceva i fonemi tenuti.** Le soglie di
  durata di `verify.js` citavano ancora il vecchio campo `reps`, quindi un
  fonema rallentato a 0,47 s non aveva un limite proprio; ora ogni tipo ha la
  sua soglia (vocale 1,4 s, fonema tenuto 0,75 s, scoppio 0,45 s) e si
  controlla anche che un fonema non sia **troppo corto** per essere udibile.

## [2.2.3] — 2026-10-25

### Corretto
- **I fonemi «vibravano»: il loop era il difetto.** La 2.2.2 allungava il
  fonema ripetendolo con un `acrossfade`, e all'orecchio quel giro continuo è
  una vibrazione (su `/s/` un ronzio). Ora il tratto ritagliato viene
  **rallentato** con `atempo`, un passaggio per volta e misurando ogni volta la
  durata reale: ne esce **un solo fonema continuo**, lo stesso suono
  pronunciato adagio. Nessun loop, nessuna ripetizione.
  - `atempo` conserva l'altezza: su «emme» il primo picco armonico resta
    159 Hz contro 157 Hz dell'originale, e il centroide spettrale di `/s/`
    passa da 8445 a 8423 Hz. Il fonema è lo stesso, non una voce più grave;
  - il ricampionamento (`asetrate`) dimezza l'altezza (79 Hz) e non si usa;
  - la lunghezza è ora un **bersaglio** (0,38–0,40 s), non un fattore di
    velocità: è la durata in cui `atempo` resta pulito. A 0,60 s la modulazione
    di `/s/` sale a 4,9 dB e si sente «pompare».
- **Il test approvava i loop e bocciava i clip giusti.** Il controllo sulla
  modulazione periodica 2–12 Hz (il «flutter») non distingue il loop dalla
  voce: sulla 2.2.2 il loop di `/m/` misurava 1,3 dB, indistinguibile dal
  tremolio naturale della voce, mentre su `/s/` corretto misura 3,7 dB e
  veniva bocciato. Ora `test-pronunciation.js` misura la **ripetizione
  dell'inviluppo** (autocorrelazione fra 0,10 e 0,40 s): un loop rimette in
  fila lo stesso frammento e sale a 0,77–0,97, un `atempo` resta a 0,00–0,48.
  Provato sui clip della 2.2.2, il nuovo controllo ne **boccia 7 su 8**.
- **Gli scoppi delle occlusive cadevano nel silenzio.** I tagli della 2.2.2
  erano misurati male: per `c` la finestra 0,382–0,412 s di «secco» è dentro
  la chiusura, cioè silenzio (centroide 1744 Hz), e il clip era il rumore di
  fondo e non `/k/`. Ogni occlusiva è stata rimisurata e ora la finestra
  comprende **chiusura + scoppio**, che è ciò che rende il colpo riconoscibile
  come consonante:
  - `b` da «gabbia» 0,434–0,470 s (centroide 2046 Hz);
  - `c` da «cima» 0,000–0,030 s (centroide 6119 Hz, il rumore vero di `/k/`);
  - `d` da «freddo» 0,462–0,492 s (centroide 3798 Hz);
  - `g` da «gallo» 0,070–0,096 s (centroide 2160 Hz);
  - `p` da «pala» 0,014–0,042 s (centroide 2174 Hz);
  - `t` da «tana» 0,001–0,025 s (centroide 3593 Hz).
- **La lettera `z` era una fricativa che l'italiano non ha.** In italiano la
  zeta è un'**affricata** `/ts/` (o `/dz/`), non una fricativa sonora: il clip
  ora è lo scoppio dell'affricata, preso da «zio» in posizione iniziale. La
  2.2.2 usava «pezzo», che è la stessa affricata ma con lo scoppio sepolto.

## [2.2.2] — 2026-10-25

### Corretto
- **Le lettere dicevano il nome tre volte («esse esse esse»).** La correzione
  della 2.2.1 era sbagliata: scrivere la lettera ripetuta (`sss`, `mmm`, `fff`)
  non produce un suono tenuto, perché la voce interpreta la stringa come una
  sigla e compita il **nome** della lettera per ogni lettera scritta. Il clip
  di `s` durava 1,40 s ed era «e-ss-e e-ss-e e-ss-e» (8 blocchi di suono
  separati, misurati): il bambino sentiva esattamente ciò che non doveva.
  Le sole stringhe ripetute che restano un suono unico sono quelle delle
  vocali.

  Ora i 19 clip delle lettere sono il fonema **ritagliato dall'audio della
  voce** e allungato:
  - **vocali** (`a e i o u`): la voce tiene già la vocale, si allunga la
    stringa (`aaaaaa`) e si tiene una /a:/ sola;
  - **continue** (`f l m n r s`): la geminata che ogni nome di lettera
    contiene (*e**ss**e*, *e**mm**e*, *e**ll**e*, *e**nn**e*, *e**ff**e*,
    *e**rr**e*) viene tagliata nei punti misurati sull'audio e allungata a
    0,78 s con un **loop sfumato** (`acrossfade`): la vocale del nome non si
    sente mai. Per `v` e `z`, il cui nome non ha la geminata, si parte da una
    parola vera (*a**vv**io*, *pe**zz**o*);
  - **occlusive** (`p b t d c g`): il clip è il solo **scoppio**, preso da una
    parola con la doppia (*fa**tt**o*, *do**pp**io*, *se**cc**o*) e ripetuto
    due volte, a picco uniforme: prima `/t/` usciva 30 dB sotto `/b/`.
- **Il test non poteva accorgersene.** La verifica della 2.2.1 chiedeva solo
  che il clip fosse *più lungo del nome della lettera*: «esse esse esse»
  (1,40 s) è più lungo di «esse» (0,66 s), quindi passava. Ora
  `test-pronunciation.js` analizza la **forma d'onda** dei clip: un fonema
  tenuto deve essere **un solo blocco di suono** senza pause interne, di
  durata fra 0,5 e 1,2 s, senza modulazione periodica 2–12 Hz (il «pompaggio»
  del loop); un'occlusiva deve avere esattamente `reps` scoppi. Il test è
  stato provato sui clip della 2.2.1 e li **boccia tutti** (`s`: 8 blocchi,
  `z`: 5, `f`: 4, `i`: 3).
- **Anche la riserva della sintesi di sistema ripeteva il nome.** `LETTER_SAY`
  in [index.html](index.html) mappava `s` su `"sss"`: se il clip preregistrato
  mancava, la sintesi diceva di nuovo «esse esse esse». Ora passa una lettera
  sola.
- **I fonemi erano troppo deboli.** `loudnorm` misura l'energia su tutto il
  clip: su un rumore sordo come /s/ o /f/ sbaglia e li lasciava 10 dB sotto le
  vocali (misurato: /s/ a −28,8 dB RMS contro −16/−17 delle vocali), con
  l'MP3 a 32 kbps che toglieva altri 7 dB alle alte frequenze. Ora il livello
  si misura **dopo la codifica**, si normalizza l'energia media e la codifica
  si rifà una sola volta dal WAV (nessuna doppia generazione lossy).

### Limite dichiarato
- `/v/` non è una fricativa pura: questa voce produce una labiodentale
  **approssimante** ([ʋ], centroide ~820 Hz), non un rumore in alta
  frequenza. È il suono più vicino che la voce sappia fare; resta distinto da
  `/b/`, `/f/` e `/l/`.

## [2.2.1] — 2026-10-25

### Corretto
- **Le singole lettere venivano lette con il loro nome.** Nel laboratorio
  «Formazione di parole» la tessera `s` diceva «esse», la `z` «zeta», la `m`
  «emme»: la voce di sistema legge una lettera isolata sempre come nome (la
  forma `say -v Emma "s"` è identica byte per byte a `"esse"`). I 19 clip delle
  lettere sono stati riscritti come fonema: per i suoni continui ripetendo la
  lettera (`sss`, `zzz`, `mmm`…) al 30% della velocità, per le occlusive
  tenendo il solo scoppio.

  **Attenzione:** la strategia dei suoni continui era sbagliata — `sss` non è un
  suono tenuto, è il nome compitato tre volte. Corretto in [2.2.2].
- **`c` e `g` usano il suono duro** (`/k/`, `/g/` come in *casa*, *gatto*),
  coerente con le parole della tappa «lettere». (Tuttora valido.)
- **Regola unica.** La tabella `LETTER_PHONEMES` in
  [pronunciation.js](scripts/audio/pronunciation.js) è la sola fonte di verità,
  letta da `build.js` e da `verify.js`. (Tuttora valido.)

## [2.2.0] — 2026-10-25

### Corretto
- **Sillaba letta due volte a ogni tocco.** Un tap produce un `pointerdown`
  *seguito* da un `click`: entrambi chiamavano `speak()`, quindi la sillaba
  partiva due volte e si sovrapponeva. Ora `pointerdown` non parla mai: parla il
  `click` per il tocco e `onDragMove` nel momento in cui il trascinamento
  comincia davvero. Un solo suono per gesto, verificato dallo smoke test che
  conta le chiamate a `speak()` durante un tap (`1`, non `2`).
- **La barra inferiore copriva le tessere del laboratorio parole.** La variabile
  `--bar-h` era misurata sulla prima barra del documento e non veniva ricalcolata
  al cambio di schermata; ora `syncBottomBarHeight()` misura la barra della
  schermata attiva e viene richiamata da `showScreen()`.

### Aggiunto
- **Formazione di parole: 20 parole illustrate**, in due tappe.
  - *Unisco le lettere* (8 parole): ape, mela, sole, luna, pane, casa, dado, faro.
  - *Unisco le sillabe* (12 parole): gatto, cane, pesce, rana, topo, fiore, palla,
    treno, nave, libro, ombrello, campana.
  - Ogni parola ha la sua figura (illustrazioni 41–60), i suoi pezzi e 3 distrattori.
  - La parola **cresce sotto le caselle** mentre viene composta.
  - Schermata dedicata con TV, radio, suggerimento, mescola, rifai e navigazione
    parola precedente/successiva; scorciatoie `←` `→` `H` `R`.
- **20 esercizi finali sui suoni difficili**: `che chi ce ci cia cio ciu ge gi ghe
  ghi gli gn gno sci sce spr str squ qua`. Si ascolta la parola
  (formiche, chitarra, cesto, città, camicia, ciotola, ciuffo, gelato, giraffa,
  alghe, ghiaccio, aglio, bagno, ragno, sciarpa, pesce, spremuta, strada, squalo,
  quaderno) e si sceglie la grafia giusta fra quattro. La scheda del suono mostra
  il gruppo e la parola con il gruppo evidenziato.
- **Tutto maiuscolo on/off** nelle impostazioni: tessere, caselle e parole in
  MAIUSCOLO, etichette dell'interfaccia invariate.
- **Lettura delle parole on/off**: spegne la voce sulle parole intere; i pulsanti
  ASCOLTA lo segnalano invece di contraddire l'impostazione.
- **Esercizio scelto dal docente** nel menu impostazioni: quiz misto, tutti e 20 i
  suoni difficili oppure un singolo suono, con ▶ *Avvia l'esercizio*.
- **Nuovi pulsanti in home**: 🔤 PAROLE e 👂 SUONI DIFFICILI, più l'elenco delle
  20 parole con lo stato di completamento.
- **60 illustrazioni** (erano 40): le 20 nuove scene delle parole sono disegnate
  dal generatore vettoriale e non contengono testo, come le altre.
- **25 nuovi clip audio**: 42 pezzi del laboratorio (lettere e sillabe) e 20 parole
  dei suoni difficili. In tutto **393 clip** con la voce neurale, sempre offline.

### Strumenti
- `scripts/audio/build.js --missing` sintetizza solo i clip assenti, senza
  riscrivere quelli già validati.
- `scripts/validate.js` controlla anche le 20 parole (pezzi che ricompongono la
  parola, distrattori, figura) e le 20 schede sui suoni (opzioni e unicità).
- Smoke test esteso a laboratorio parole, suoni difficili, impostazioni e
  regressione del doppio audio (48 controlli).
- L'audit di layout verifica anche le schermate PAROLE e SUONI DIFFICILI.

## [2.1.1] — 2026-10-25

### Corretto
- **Pacchetto Windows non più bloccante in CI**: le sillabe `con` producevano i file
  `audio/syl/con.mp3` e `audio/parole/con.mp3`. `CON` è un nome di dispositivo
  riservato di Windows, quindi il checkout del repository su `windows-latest`
  falliva con `invalid path 'audio/parole/con.mp3'` e il pacchetto Windows non
  veniva pubblicato. I file sono ora `con_.mp3` e lo slug del generatore
  (`scripts/audio/build.js`) aggiunge un `_` finale a tutti i nomi riservati, così
  una rigenerazione futura non può ricreare il problema.
- **Controllo di portabilità dei nomi audio** (`scripts/audio/verify.js`, §7):
  verifica nomi riservati (CON, PRN, AUX, NUL, COM1-9, LPT1-9), caratteri non
  ammessi, punto o spazio finale e collisioni case-insensitive prima del commit.

## [2.1.0] — 2026-10-25

### Aggiunto
- **Tutte le voci registrate con una voce neurale italiana e incluse nell'app.**
  Al posto della sintesi di sistema a runtime, l'app porta con sé 166 sillabe,
  40 frasi, 138 parole degli esercizi e le battute dell'interfaccia: 352 clip MP3
  (≈1 MB in tutto), identici su ogni dispositivo e disponibili anche senza alcuna
  voce italiana installata.
- **Riproduzione offline dei clip**: il service worker mette in cache i file al
  primo ascolto e li serve subito dopo; i clip sono inclusi nell'`app.asar` dei
  pacchetti desktop, nello ZIP PWA e nell'estensione ChromeOS.
- **Ripiego automatico**: se un file audio manca, l'app legge con la Web Speech
  API del sistema, preferendo le voci neurali/premium quando disponibili. Un test
  (`npm run test:audio`) verifica che nessuna sillaba, frase o parola resti senza clip.

### Corretto
- **Le sillabe non vengono più compitate come sigle.** Con la voce di sistema
  italiana (Alice) le sillabe isolate **`ac`, `ap`, `ia`, `ta`, `uc`** venivano lette
  lettera per lettera («a ci», «a pi», «i a», «ti a», «u ci»): un bambino sentiva
  un acronimo invece di una sillaba. La causa è stata isolata confrontando l'audio
  del token con quello delle lettere separate, che risultava **identico byte per byte**.
  Con la voce neurale le stesse cinque sillabe sono lette come sillabe singole
  (verificato: durata diversa e audio diverso dalla lettura compitata).
- **Test di regressione sulla pronuncia** (`npm run test:pronuncia`): confronta ogni
  sillaba critica con la sua lettura lettera per lettera e fallisce se l'audio
  coincide o se la durata è compatibile con una compitazione. Il test è nella CI,
  quindi una rigenerazione futura non può reintrodurre il difetto in silenzio.
- **Collisioni nei nomi dei file audio**: `e`/`è` e `pa`/`pà` sono sillabe diverse
  ma finivano nello stesso file; ora le vocali accentate hanno un suffisso dedicato.

### Strumenti
- `npm run audio` rigenera tutti i clip con la voce neurale (`--only=syl|frasi|parole|ui`
  per un solo gruppo), in parallelo su 8 processi.
- `npm run test:audio` valida copertura, durate, file mancanti e file orfani.
- `scripts/audio/` contiene estrazione dei testi da `index.html` (sorgente unica di
  verità), tabella delle correzioni di pronuncia, sintesi e verifica.

## [2.0.2] — 2026-10-25

### Aggiunto
- **Verifica automatica delle distribuzioni pubblicate** (`npm run test:release`):
  scarica gli artefatti della release da GitHub e controlla che ognuno contenga
  le 40 illustrazioni, aprendo `app.asar` per i pacchetti desktop e gestendo
  `.dmg` (hdiutil), `.deb` (formato ar) e `.AppImage` (immagine squashfs).
  Verificati tutti e 10 gli artefatti della release: 40/40 illustrazioni in
  ognuno, nessuna esclusa.
- **Un'illustrazione vettoriale per ognuna delle 40 frasi.** Ogni livello ha ora
  un disegno "da libro illustrato" al posto delle sole emoji: il gatto con la
  ciotola di latte, la mamma ai fornelli, il treno in stazione, la luna sul mare
  di notte, la festa a scuola. Scene complete di personaggi, animali, arredi e
  paesaggi (168 forme medie per scena), in 1280×720.
- **Sorgenti vettoriali versionati** in `illustrations/NN.svg`: le immagini
  possono essere modificate o ristampate a qualsiasi risoluzione. Le PNG sono
  generate da questi sorgenti.
- **Nessun testo dentro i disegni.** È un'app di letto-scrittura: l'illustrazione
  mostra il significato della frase, non la sua scrittura. Un controllo
  automatico (`scripts/illustrations/verify.js`) verifica che ogni PNG contenga
  i colori dei soggetti previsti e che tutte e 40 le scene siano diverse.
- `npm run illustrations` rigenera le 40 immagini; `npm run test:illustrations`
  le valida.

### Cambiato
- La TV del livello mostra il PNG dedicato alla frase, con lo SVG disegnato al
  volo come riserva se un file non fosse disponibile.
- La didascalia testuale sovraimpressa all'illustrazione è stata rimossa: la
  frase resta leggibile nel suggerimento guidato, nella lettura ad alta voce e
  nella schermata dei risultati.
- Le illustrazioni sono incluse nei pacchetti desktop, web/PWA e ChromeOS e
  precaricate dal service worker, quindi restano disponibili offline.
- `npm test` include ora il controllo delle illustrazioni.

## [2.0.1] — 2026-10-25

### Corretto
- **Diagnostica di layout fuorviante su schermo piccolo**: l'audit misurava la
  sovrapposizione con la barra inferiore subito dopo un ridimensionamento della
  finestra, quando lo scroll non era ancora arrivato in fondo. Ora lo scroll viene
  ripetuto fino al fondo reale e, se non ci arriva, l'audit lo segnala invece di
  mostrare un falso allarme. Verificato: 15 px di margine a 390 px di larghezza.
- **Build macOS inaffidabile**: electron-builder creava il DMG montando un volume
  in `/Volumes` e disponendo la finestra via automazione di Finder; se il volume
  restava occupato, `hdiutil detach` falliva e la build usciva con codice 1 anche a
  DMG e ZIP già scritti. Ora i DMG sono creati da `scripts/make-dmg.js` in un solo
  passaggio `hdiutil`, senza volume da smontare né AppleScript: app e collegamento
  ad *Applicazioni* restano identici. `scripts/clean-volumes.js` pulisce comunque
  i residui di build interrotte.

## [2.0.0] — 2026-10-24

### Aggiunto
- **Architettura a schermate multiple**: home con percorsi e statistiche, livello, esercizi,
  risultati, trofei. Navigazione con cronologia, tasto Home ed `Esc`.
- **40 livelli con 40 frasi diverse** (prima la stessa frase si ripeteva): 10 guidati,
  10 frasi semplici, 10 coordinate, 10 complesse con subordinate.
- **Illustrazioni SVG originali per ogni frase**, generate a runtime con personaggi,
  paesaggio e didascalia: nessun asset esterno, nessun diritto di terzi.
- **Modulo Esercizi**: 8 domande per sessione su quattro tipi (ascolto, sillaba iniziale,
  conteggio, lacuna), con punteggio, precisione, record e cronologia.
- **Sistema di trofei** con 8 traguardi e medagliere dedicato.
- **Scheda stampabile** per livello, con caselle, tessere da ritagliare e spazio per nome e data.
- **Impostazioni di accessibilità**: dimensione testo, velocità voce, scelta della voce
  italiana, tema scuro, effetti sonori, lettura automatica, riga suggerimento,
  riduzione animazioni.
- **Effetti sonori sintetizzati** con WebAudio (inserimento, errore, suggerimento, vittoria):
  nessun file audio.
- **Confetti e animazioni** rispettose di `prefers-reduced-motion`.
- **Tre modalità di input**: drag & drop con Pointer Events (mouse, dito, penna),
  tap tessera + tap casella, tastiera.
- **Pacchetti di distribuzione**: DMG e ZIP per macOS (arm64 + x64), installer NSIS e
  versione portabile per Windows, PWA installabile e estensione MV3 per ChromeOS.
- **App desktop Electron** con menu in italiano, stampa nativa, contesto isolato e
  allowlist dei permessi.
- **Service worker** per l'uso offline della PWA.
- **CI GitHub Actions** con matrice macOS, Windows e Linux.

### Modificato
- Interfaccia completamente ridisegnata: TV vintage, radio rossa, slot azzurri con
  separatori arancioni, tessere arancioni, mascotte Orsetto Lino.
- Lettura finale **scandita sillaba per sillaba** invece della sola frase intera.
- Le frasi coordinate mostrano due righe con connettore centrale (prima una sola riga).
- I suggerimenti sono contestuali: slot e tessera lampeggiano insieme.
- La sillaba viene pronunciata anche al tocco della tessera, non solo al drag.
- Distrattori generati automaticamente e verificati per non coincidere con sillabe corrette.
- Titoli dei livelli coerenti con il percorso (prima erano tutti uguali).

### Corretto
- Illustrazioni che mostravano la scritta generica "Livello N" invece della frase.
- Frasi duplicate tra livelli diversi.
- Mancata spaziatura nella didascalia delle illustrazioni.
- Tessere rimosse dal DOM senza aggiornare lo stato interno.
- Layout che si sovrapponeva alla barra inferiore su schermi piccoli.
- Nessuna gestione degli errori della sintesi vocale senza voci italiane installate.

### Sicurezza
- Content Security Policy restrittiva (`default-src 'self'`, `object-src 'none'`).
- Electron: `contextIsolation`, `sandbox`, `nodeIntegration: false`, blocco della
  navigazione esterna e dei popup.
- Nessuna connessione di rete a runtime: verificabile dai file inclusi nei pacchetti.

## [1.0.0] — 2026-10-18

### Aggiunto
- Prima versione dell'app in un singolo file HTML con 40 livelli, drag & drop,
  sintesi vocale italiana, suggerimento, rifai, stampa e navigazione.
- Struttura dati `LEVELS` con modalità semplice e coordinata.

[2.0.0]: https://github.com/MaestroLivio/SillabeInGioco/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/MaestroLivio/SillabeInGioco/releases/tag/v1.0.0

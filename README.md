# Sillabe in Gioco · Laboratorio di Letto‑Scrittura


## Miglioramenti A, B e C

Il Nido distingue missione e pratica. Il percorso **Il volo delle dita** comprende 15 tappe, tre giochi e cinque ritmi. Le scene propongono sfide facoltative senza valutazione aggiuntiva. Per il funzionamento consulta le [istruzioni](Istruzioni.md) e il [verbale di collaudo](docs/COLLAUDO_RILASCI_ABC.md).

Con Electron installato, esegui `npm run test:rilasci`, `npm run test:varianti` e `npm run test:offline:rilasci`. Le prove usano profili temporanei. Il test offline avvia un server locale su 127.0.0.1 e lo arresta prima della seconda navigazione.

## Laboratorio

App didattica per l'apprendimento della letto‑scrittura in italiano: si compongono frasi
trascinando tessere sillabiche, con voce italiana registrata, illustrazioni generate al volo,
esercizi, schede stampabili e trofei.

**5 percorsi storici · 120 esercizi suoni e sillabe · 40 livelli di frasi · 20 parole da comporre · 20 suoni difficili · e il «Viaggio delle sillabe» con 136 unità, 469 parole illustrate, 313 frasi, oltre 1.900 esercizi generati e 130 lezioni in stampato maiuscolo · nessun dato che lascia il dispositivo.**

> [!WARNING]
> **Progetto in sviluppo iniziale.**
> L'applicazione è in una fase iniziale di sviluppo: funzionalità, contenuti e
> formato dei dati salvati possono cambiare senza preavviso e possono contenere
> errori. Scaricala e usala **a tuo rischio**: non è fornita alcuna garanzia di
> funzionamento, stabilità o idoneità a uno scopo specifico. Non sostituisce il
> lavoro di insegnanti, logopedisti o altri professionisti.

![Home](build/screenshots/01-home.png)

---

## Indice

- [Funzionalità](#funzionalità)
- [Il viaggio delle sillabe](#il-viaggio-delle-sillabe)
- [Percorsi didattici](#percorsi-didattici)
- [Accessibilità](#accessibilità)
- [Avvio rapido](#avvio-rapido)
- [Installazione](#installazione)
- [Comandi di sviluppo](#comandi-di-sviluppo)
- [Struttura del progetto](#struttura-del-progetto)
- [Architettura](#architettura)
- [Privacy](#privacy)
- [Pubblicazione](#pubblicazione)
- [Licenza](#licenza)

---

## Funzionalità

### Gioco
- **Percorsi: un solo menu a 6 tab.** Dalla home si apre `Percorsi` con le tab
  **Frasi · Parole · Unità · Viaggio · Giochi · Allenamento**, tutte accessibili
  da tastiera, con testi grandi (≥ 16 px nei controlli, ≥ 14 px nelle
  descrizioni). La home è il solo Nido di Lino con «Continua», «Percorsi» e
  «Diario»; niente fisarmoniche.
- **Lino e la Valle delle Sillabe (Avventura).** La home si apre sul Nido di Lino:
  mondo corrente, unità in corso, «Continua», «Percorsi», «Diario», missione del
  giorno, semi e fiori. Il Diario di Lino mostra le 20 unità, i progressi per
  abilità, fiori, adesivi, compagni e ultimi giochi.
- **10 giochi arcade contestuali** (`js/avventura/giochi/`): Corsa delle sillabe,
  Pesca delle sillabe, Giardino dei suoni, Robot componi-parola, Bolle e
  mongolfiere, Il mercato delle parole, Il labirinto di Lino, Astronave delle
  frasi, Officina dei suoni difficili, Fotogramma arcade. Ogni gioco usa solo i
  contenuti dell’unità corrente, con voce Piper, risposta gentile, nessun tempo
  obbligatorio e nessun game over; si apre dalla scheda unità e dal sentiero dei
  7 momenti. Sprite SVG, ambienti parallasse, SFX Web Audio, diario e semi sono
  locali e funzionano offline.
- **Motore di scena e prime scene complete (Fase 0 del piano giochi).**
  `js/avventura/motore/` (animazione, loop, feedback a fasce, accessibilità,
  disegno procedurale su Canvas) e `js/avventura/evidenze.js` (contratto unico
  verso il curricolo). *Corsa delle sillabe* è ora **La Corsa dei Semi di Luce**
  (corsa calma a 3 corsie con Lino animato e Radura a strati), *Fotogramma
  arcade* e il Tachitoscopio vivono come **Il Proiettore del Castello**
  (esposizione manuale, nessun lampeggio), e **L'Eco del Gufo** porta in scena
  l'ascolto. Le scene compaiono nel Nido, nella scheda unità e nella mappa e
  registrano le risposte nelle abilità dell'unità. Vedi
  `docs/PIANO_MIGLIORAMENTO_GIOCHI.md` e `docs/DIREZIONE_ARTISTICA.md`.
- **Tutto il percorso diventa scena (Fase 3 del piano giochi).** Gli 11 archetipi
  del motore (Eco, Lanterna, Treno, Ponte, Tamburo, Memory, Telaio, Proiettore,
  Teatro, Sfida e Lanterna del Ricordo) sono scene generiche giocabili con i
  contenuti di qualunque unità e con lo specchio accessibile DOM. Le attività
  storiche — Prima parola, Formazione di parole, Le frasi (Sentiero), Viaggio
  delle sillabe, Esercizi (Sfida dei 4 Giochi), Suoni difficili (Officina),
  Storie (Teatro), Tachitoscopio completo (Proiettore) e Scrittura (Telaio con
  tastiera fisica e a schermo) — si aprono come scene dalla Valle e da Percorsi,
  scrivono gli stessi store didattici tramite il contratto di evidenze e
  conservano le schermate storiche come «indice per l'adulto» con il pulsante
  «Gioca nella Valle». La Verifica del capitolo è la *Prova del Capitolo*.
- **Gamification etica estesa (Fase 4).** Nella schermata dei risultati il
  compagno del mondo commenta con una battuta sempre positiva; il Diario ha la
  tab **Album e imprese** (figurine delle scene e dei luoghi giocate, imprese
  facoltative con condizioni chiare, senza rarità casuali né acquisti). Il Nido
  mostra gli **eventi cosmetici** (fiori, capitoli, figurine, compagni incontrati),
  il **Racconto del capitolo** quando l'unità è conclusa e la **Piccola Impresa
  di Oggi**, stabile nella giornata e legata all'unità in corso. Lo store
  `sillabe.avventura.v1` aggiunge in modo additivo `album`, `imprese`,
  `reazioniViste` e `capitoli`. La **Sala dei Trofei** unisce i trofei storici
  a 6 trofei narrativi della Valle; da lì si aprono gli **Indicatori locali**
  (riepilogo e tabella per scena, esportabile in CSV, solo dati sul
  dispositivo).
- **Trascinamento delle sillabe** con snap‑in magnetico nella casella corretta.
- Tre modalità d'ingresso alla tessera: **drag & drop** (mouse, dito, penna), **tap su tessera + tap sulla casella**, **tastiera** (Invio/Spazio).
- **Un'illustrazione originale per ognuna delle 40 frasi e per ognuna delle 20 parole**: scene vettoriali da libro illustrato (personaggi, animali, arredi, paesaggi) in 1280×720, senza alcun testo dentro il disegno.
- **Quattro storie illustrate**, una per ciascun percorso delle frasi: tre scene, completamento di una frase e riordino di parole intere, con lessico del livello.
- **Scrittura sillaba per sillaba**: ⌨️ «Scrivi» è un interruttore che resta acceso fra un livello e l’altro. Mentre è attivo le tessere spariscono e si scrive solo con la tastiera visiva o fisica; la mascotte pronuncia la prossima sillaba e la mostra nella casella vuota da ricopiare. Spegnendolo tornano le tessere da trascinare.
- **Tachitoscopio**, sezione autonoma dalla home: attività di riconoscimento, richiamo scritto, associazione immagine-parola e ricostruzione; allena parole, sillabe e lettere nel contesto di parole-immagine.
- Tre configurazioni iniziali salvate sul dispositivo (lessico illustrato, riconoscimento senza immagine, lettere e sillabe), scelta del repertorio di parole e riepilogo che distingue risposte autonome, con aiuto, dopo un nuovo tentativo e prove saltate.
- Prompt visivi configurabili, illustrazione associata prima/dopo/sempre oppure disattivata, audio facoltativo e esposizione regolabile o manuale. Nessun lampeggio o conto alla rovescia animato; la risposta non è a tempo. Le schermate del Tachitoscopio non richiedono di scorrere: si adattano alla finestra compattando spazi e controlli.
- La TV degli esercizi è **il 40% più grande** e si adatta alla finestra e alla dimensione scelta per le caselle.
- Tessere **distrattore** sempre presenti, rimescolabili con un tocco.
- **Slider della dimensione** (1×–1,9×) in fondo alle schermate di lavoro: ingrandisce caselle e tessere e fa cedere il posto alla scena, così le caselle restano sempre intere.
- **Home a menu**: cinque voci con i loro sottomenu (frasi, la prima parola, formazione di parole, giochi, strumenti), un elenco alla volta.
- Animazioni di comparsa e di conferma, errore (shake), completamento (pop + coriandoli) e transizione fra schermate; rispettano il movimento ridotto.
- **La tessera vola nella casella** e lascia dieci scintille: il gesto ha un dove
  e un perché, non solo un suono.
- Il Tachitoscopio riusa le illustrazioni e le parole-guida dell'app come
  supporti multimodali ispirati alla CAA; non sostituisce un sistema CAA
  personalizzato. Obiettivi, limiti delle evidenze e criteri di validazione
  sono documentati in [`docs/TACHITOSCOPIO.md`](docs/TACHITOSCOPIO.md).
- **Mascotte disegnata dall'app**: l'orsetto Lino è un SVG originale, uguale su
  ogni dispositivo, con una posa di saluto e una di festa.

### Formazione di parole
Una sezione propedeutica in due tappe, con **20 parole illustrate**:

| Tappa | Parole | Pezzi |
|---|---|---|
| 1 · Unisco le lettere | ape, mela, sole, luna, pane, casa, dado, faro | una lettera alla volta |
| 2 · Unisco le sillabe | gatto, cane, pesce, rana, topo, fiore, palla, treno, nave, libro, ombrello, campana | una sillaba alla volta |

- La parola **cresce sotto le caselle** mentre il bambino la compone.
- Ogni parola ha la sua **figura** (nessun testo nel disegno) e la sua voce.
- 3 distrattori per parola, sempre diversi dai pezzi corretti.
- Tappa successiva/precedente, mescola, suggerimento, rifai.
- **Dopo la composizione si scrive la parola**: si apre l'esercizio «scrivila» con
  una tastiera flottante (a–z, ⌫, Pulisci) che si trascina, si riduce a barretta e
  ricorda la posizione. Le lettere giuste diventano verdi, quelle sbagliate rosse;
  la scrittura riuscita entra nei progressi. Funziona anche la tastiera fisica.

### Suoni difficili
**20 esercizi finali** sui gruppi ortografici che creano più errori:
`che · chi · ce · ci · cia · cio · ciu · ge · gi · ghe · ghi · gli · gn · gno · sci · sce · spr · str · squ · qua`.

Si ascolta la parola intera (*formiche, chitarra, cesto, città…*) e si sceglie la grafia giusta
fra quattro; la scheda del suono mostra il gruppo e la parola con il gruppo evidenziato.

### Voce
- **Una sola voce, preregistrata**: Piper «Serena» (`it_IT-serena-high`, CC BY 4.0),
  inclusa nel pacchetto. Il manifest audio conta 1.454 clip (380 sillabe, 40 frasi,
  677 parole, 313 frasi del viaggio e 44 battute dell'interfaccia), più 152 clip del
  viaggio e 30 fonemi: MP3 mono 96 kbps, identici su ogni dispositivo, anche senza
  voci italiane installate nel sistema.
- **Ogni sillaba ha il suono della parola.** SA, SO, SI e ZIO hanno varianti registrate
  (`audio/syl/`): `js/fonemi.js` sceglie il file da parola e posizione. ZIO il parente
  suona /dzjo/, mentre in NEGOZIO, SILENZIO e SPAZIO suona /tsjo/; SA è /sa/ in SALE e
  /za/ in CASA; SO è /so/ in SOLE e /zo/ in NASO; SI è /si/ in SIRENA e /zi/ in SUSINA.
- **Le sillabe non vengono più compitate.** Con la sintesi di sistema alcune sillabe
  isolate (`ac`, `ap`, `ia`, `ta`, `uc`) venivano lette come sigle, lettera per lettera;
  i clip preregistrati eliminano il problema alla radice. Un test di regressione
  (`npm run test:pronuncia`) confronta ogni sillaba critica con la sua lettura
  compitata e fallisce se le due coincidono.
- **Le lettere suonano come fonema, non come nome**. `audio/fonemi/` contiene **30 suoni**
  isolati, generati con la stessa voce Piper «Serena» di sillabe e parole: ogni
  consonante è seguita da una u brevissima e neutra ed è letta adagio; le vocali /a/ e /u/
  vengono dalle parole «ape» e «uva», le altre sono più lunghe. I file sono MP3 mono 96 kbps (vedi `audio/fonemi/ATTRIBUZIONI.md`). La tessera `s` fa
  sentire /s/, non «esse»; la `m` /m/, non «emme». La lettera non è più un suono isolato:
  `js/fonemi.js` legge **la parola e la posizione della lettera**, quindi la `c` di
  CASA è /k/ e quella di CENA è /tʃ/, la `g` di GATTO è /g/ e quella di GELO è /dʒ/,
  la `s` di SOLE è sorda e quella di CASA sonora, la `z` di ZERO e ZIO è /dz/ (sonora),
  quella di ZUPPA, PIZZA e NEGOZIO è /ts/ (sorda). La `i` di CIA e la `h` di CHI sono
  mute e non producono suono; la doppia di GATTO e PALLA è un suono solo. Tutte le
  parole dell'app hanno la voce nel lessico (E/O aperte e chiuse comprese); una parola
  fuori lessico usa un ripiego **dichiarato ambiguo**.
- **Ascolto in sequenza**: il pulsante **SUONI** del laboratorio parole fa sentire i
  fonemi uno dopo l'altro (`/s/ — /o/ — /l/ — /e/`), con la pausa regolabile dalle
  impostazioni. Ogni consonante porta con sé una u brevissima e neutra. Non è una
  fusione fonetica: resta l'ascolto dei singoli suoni, e la parola intera resta la
  registrazione naturale.
- Il test `npm run test:fonemi` controlla i 30 file, le associazioni grafema→fonema
  delle parole di prova, il lessico, le sequenze e l'assenza di doppie riproduzioni.
- **Niente voce di sistema**: l'app non chiama la Web Speech API (`speechSynthesis`).
  Se un file audio manca, lo segnala con un avviso e non legge il contenuto con un'altra
  voce.
- Lettura **scandita sillaba per sillaba** con la pausa giusta tra una sillaba e l'altra.
- **Un solo suono per gesto**: un tocco legge la sillaba una volta sola (il *pointerdown* non
  parla, parlano il *click* per il tap e l'inizio del trascinamento).
- Voce, velocità e lettura automatica configurabili. La lettura delle parole intere si può
  spegnere: in quel caso la radio resta muta e i pulsanti lo dicono.
- Tasto **ASCOLTA** (radio vintage) per riascoltare la frase in qualsiasi momento.

### Supporto didattico
- **SUGGERIMENTO**: fa lampeggiare insieme la tessera corretta e la casella di destinazione.
- **RIFAI**: azzera il livello mantenendo la stessa frase.
- **HO FINITO**: verifica l'avanzamento e segnala quante sillabe mancano.
- **Mescola**: cambia l'ordine delle tessere.
- **Mascotte** Orsetto Lino con consigli contestuali e lettura della sillaba successiva.

### Esercizi
8 domande generate casualmente su quattro tipi:

1. **Ascolto** — riconoscere la sillaba pronunciata.
2. **Iniziale** — individuare la prima sillaba di una parola.
3. **Conteggio** — contare le sillabe.
4. **Lacuna** — completare la parola mancante.

Punteggio, precisione, record personale e numero di sessioni salvati.

### Stampa
Scheda di lavoro A4 pronta per la classe: frase, caselle da riempire, tessere da ritagliare e spazio per nome/data/stelle.

### Progressi e trofei
- Stelle per livello (3 = nessun errore, 2 = fino a 2 errori, 1 = oltre).
- 8 trofei: primo passo, esploratore, metà strada, campione, perfezionista, voce d'oro, allenamento, da solo.
- Salvataggio locale automatico e possibilità di azzerare i dati.

### Personalizzazione
- Dimensione del testo (90%–150%).
- Velocità e volume della voce.
- **Tutto maiuscolo on/off**: tessere, caselle e parole in MAIUSCOLO per chi sta imparando
  a riconoscere le lettere; le etichette dell'interfaccia restano in minuscolo leggibile.
- **Lettura delle parole on/off**: spegne la voce sulle parole intere (restano le sillabe).
- **Esercizio scelto dal docente**: dal menu impostazioni si sceglie il quiz misto, tutti e
  20 i suoni difficili oppure un singolo suono, e si avvia subito con ▶.
- **Quattro ambienti**: Giorno, Notte, Prato e Mare — cambiano cielo e
  tavolozza, non la struttura né i contrasti verificati.
- **Modalità concentrazione**: ferma cielo animato, riflessi, pulsazioni e
  coriandoli per chi si distrae con il movimento.
- **Tema scuro** per ridurre l'affaticamento visivo.
- Effetti sonori on/off e lettura automatica on/off.
- Riduzione delle animazioni.

![Livello guidato](build/screenshots/02-livello-guidato.png)

---

## Il viaggio delle sillabe

Il modulo fonico-sillabico sistematico, accessibile dalla home. È pensato per la
classe prima (e per l'ultimo anno dell'infanzia, la classe seconda e i percorsi
individualizzati) e **contiene** le tappe del laboratorio: dalla mappa si aprono
«La prima parola», «Formazione di parole» e «Le frasi da leggere», con lo stesso
registro di avanzamento della home. Un solo «Continua» riprende l'ultimo passo
toccato in qualunque percorso, e le statistiche di laboratorio e viaggio stanno
nella stessa scheda.

- **8 livelli**: vocali; M·P·L·T; S·N·R·F; V·B·D·Z; C e G dure/dolci; gruppi
  CIA/GIA/SCA/GN/GLI/QU/CQU; segmenti vocali+consonante; strutture complesse.
- **136 unità** (104 sillabe, 20 segmenti, 3 grafemi, 9 moduli) e **469 parole
  illustrate** con sillabazione verificata, categoria, difficoltà e prerequisiti.
- **313 frasi** con la sillaba bersaglio ripetuta, almeno tre per unità-sillaba e ordinate per complessità interna, con occorrenze calcolate sulla
  sillabazione vera, non con una ricerca di lettere.
- **Oltre 1.900 esercizi** generati: ascolto, discriminazione, immagine,
  posizione, segmentazione, completamento, treno, memory, frasi da riordinare,
  occorrenze da evidenziare, invenzione guidata. Minimo **12 esercizi validi per
  ogni unità**, con 3+ forme di interazione.
- **7 giochi** e **4 modalità di frase** (ascolta, completa, costruisci, inventa).
- **Pannello insegnante** con PIN, selezione unità, ordine famiglie, alternative,
  tipologie attive, parole/immagini/audio personali, sillabazioni corrette,
  frasi, risultati, CSV/PDF e azzeramento per unità.
- **Progressi per profilo e per competenza**, ripasso consigliato, soglia di
  acquisizione configurabile (predefinita 80%).
- **22 clip di spiegazione e riepilogo** in motion graphics: ogni famiglia di
  esercizi ha la sua clip «come si fa» e la sua clip «cosa ricordare». Sono
  animate dentro l'app (tessere, caselle, figure), con voce italiana registrata
  e didascalie sincronizzate; si aprono dalla scheda dell'unità, dal pulsante
  🎬 durante il gioco e dal riepilogo di fine sessione.
- **130 lezioni brevi sui contenuti che poi si esercitano**, in stampato
  maiuscolo: una sulle vocali, una per ogni famiglia di consonanti (M, P, L, T,
  …) e una per ciascuna delle 99 sillabe, con scena `M + A → MA`, la sillaba
  isolata e una parola che la contiene. Nella scheda dell'unità la card 🎓
  propone la lezione della sillaba e quella della famiglia prima degli esercizi;
  durante il gioco la stessa lezione è a un tocco dal pulsante 🎓. Tutte le 130
  lezioni sono registrate con la voce unica, e le formule nominano il suono
  della lettera («La m con la a fa ma»), mai il nome («emme»). Se un file
  manca restano didascalia e avviso, senza voce di sistema.
- **Ogni pittogramma si può ascoltare**: le figure degli esercizi hanno un
  altoparlante dedicato che dice che cosa rappresentano, senza scegliere la
  risposta.
- **Scrivere la parola composta è facoltativo**: dopo il treno delle sillabe
  l'app propone la scrittura con la tastiera del dispositivo o con quella a
  schermo, e si può saltare senza penalità.
- **Offline** come il resto dell'app; audio preregistrato con la voce unica,
  nessuna sintesi di sistema.

![Una clip di spiegazione durante il gioco](build/screenshots/14-viaggio-clip.png)

Dettagli, limiti dichiarati e guida all'estensione: [`docs/VIAGGIO.md`](docs/VIAGGIO.md).

---

## Percorsi didattici

### La prima parola — dal suono alla sillaba alla parola

Il percorso che viene *prima* della lettura. Ha una numerazione propria, fuori dai 40
livelli delle frasi: **12 tappe, 120 esercizi**. La sillaba non arriva già composta —
la consonante e la vocale stanno in due caselle diverse e il bambino le unisce.

| Tappa | Contenuto | Esercizi |
|---|---|---|
| 1 | Le vocali | 5 |
| 2 | La M | 5 |
| 3 | La L e la R | 10 |
| 4 | La S e la Z | 10 |
| 5 | La N e la F | 10 |
| 6 | La V e la P | 10 |
| 7 | La T e la B | 10 |
| 8 | La D e i suoni duri (*ca, co, cu, ga, go, gu*) | 11 |
| 9 | I digrammi della H (*che, chi, ghe, ghi*) | 4 |
| 10 | I suoni dolci (*ce, ci, ge, gi, cia, cio, ciu, giu*) | 8 |
| 11 | I gruppi difficili (*gn, gli, sce, sci* dentro una parola) | 8 |
| 12 | La prima parola (10 parole da comporre con le sillabe) | 10 |

La progressione è sistematica: ogni tappa aggiunge una consonante o un gruppo nuovo e
le precedenti restano, mescolate ai distrattori.

### I quattro percorsi delle frasi

| Percorso | Livelli | Contenuto | Modalità |
|---|---|---|---|
| La prima frase | 1–10 | Soggetto + verbo + oggetto | Riga suggerimento, 4–5 caselle precompilate |
| Frasi semplici | 11–20 | Frasi lineari complete | Tutte le caselle da riempire |
| Frasi che si uniscono | 21–30 | Due frasi unite da *e, ma, poi* | Due righe + connettore centrale |
| Frasi che si intrecciano | 31–40 | Causali, temporali, relative | Due parti: subordinata + principale |

Esempi:
- `1. Il gatto beve il latte` → `il · gat · to · be · ve · il · lat · te`
- `21. Il gatto dorme e il cane abbaia` → due righe unite dal connettore **e**
- `31. Quando piove il bambino apre l'ombrello` → parte 1 + parte 2

Tutte le 40 frasi sono diverse tra loro; il controllo è automatizzato (`npm run validate`).

---

## Accessibilità

- Tutti i controlli sono `<button>` nativi: focus visibile, attivabili con Invio/Spazio.
- Etichette `aria-label` su caselle, tessere, illustrazioni e pulsanti.
- Regioni `aria-live` per annunciare suggerimenti, errori e completamenti.
- Contrasto verificato su testo e controlli; target touch ≥ 44 px.
- `prefers-reduced-motion` rispettato, più opzione manuale di riduzione animazioni.
- Nessun limite di tempo, nessun suono obbligatorio, nessuna penalità bloccante.
- Testo ridimensionabile fino al 150% senza rotture di layout.

---

## Avvio rapido

Serve **Node.js 18+** solo per lo sviluppo e il packaging. L'app in sé non ha dipendenze runtime.

```bash
git clone https://github.com/MaestroLivio/SillabeInGioco.git
cd SillabeInGioco
npm install          # solo per gli strumenti di build
npm run serve        # http://localhost:4321
```

In alternativa, apri direttamente `index.html` nel browser: tutto funziona tranne il
service worker (che richiede `http://` o `https://`).

---

## Installazione

### macOS

```bash
npm run build:mac
```

Genera in `dist/`:

- `Sillabe in Gioco-2.9.0-arm64.dmg` (Apple Silicon)
- `Sillabe in Gioco-2.9.0-arm64-mac.zip` per l'aggiornamento automatico

Le release ufficiali includono **macOS Apple Silicon**, **Windows x64** e la
**versione web / PWA** (`sillabe-web-<versione>.zip`, con l'estensione ChromeOS).
macOS Intel e Linux non vengono più pacchettizzati.

Installazione: apri il `.dmg` e trascina l'app in **Applicazioni**.

> [!NOTE]
> Le build sono firmate **ad-hoc** (`scripts/sign-mac.js`), non con un
> certificato Apple Developer: la firma è valida sul disco e sigilla il
> pacchetto — è quello che serve a macOS su Apple Silicon per avviare l'app —
> ma Gatekeeper non riconosce lo sviluppatore. Al primo avvio di un pacchetto
> scaricato usa tasto destro → **Apri**, oppure *Impostazioni di Sistema →
> Privacy e sicurezza → Apri comunque*.
> Per la firma con un certificato vero: imposta `CSC_LINK` e
> `CSC_KEY_PASSWORD`, togli `CSC_IDENTITY_AUTO_DISCOVERY: "false"` dal workflow
> e togli la chiamata a `sign-mac.js` dagli script `build:mac*`.

Requisiti: macOS 10.15 Catalina o successivo.

### Windows

```bash
npm run build:win
```

Genera in `dist/`:

- `SillabeInGioco-Setup-2.9.0.exe` — installer NSIS (installazione per utente, scelta della cartella, collegamenti a Desktop e Start Menu, disinstallazione pulita)
- `SillabeInGioco-Portable-2.9.0.exe` — versione portabile su chiavetta USB

Requisiti: Windows 10/11 a 64 bit.

La finestra ricorda posizione, dimensione e stato massimizzato; al primo avvio
si apre massimizzata. Per leggere meglio usa **Vista → Testo più grande** oppure
la dimensione del testo nelle impostazioni: è un ingrandimento interno che
rimisura il layout, non lo zoom del browser (che resta bloccato a 1 in tutte le
versioni desktop, così l'interfaccia non si rimpicciolisce rispetto alla web).

> [!NOTE]
> L'installer non è firmato con un certificato EV, quindi SmartScreen può mostrare un avviso:
> *Ulteriori informazioni → Esegui comunque*.

### Android

L'APK è una **TWA** che apre la PWA a schermo intero. Si scarica dalla pagina
delle release (`SillabeInGioco-Android-<versione>.apk`) e si installa
direttamente sul dispositivo, senza Play Store, root o ADB: basta consentire
l'installazione da quella fonte. Ogni APK è **firmato in release** (v1 + v2 + v3)
con una chiave RSA 4096 custodita fuori dal repository, allineato con `zipalign`
e verificato prima della pubblicazione.

```bash
npm run android:keys    # crea la chiave (una sola volta)
npm run build:android   # APK firmato + verifica in dist/
npm run test:android    # riverifica l'APK in dist/
```

La chiave, i backup, i secret di GitHub Actions e la procedura di ripristino sono
descritti in [docs/ANDROID.md](docs/ANDROID.md). Requisiti per compilare:
JDK 17+, Android SDK con `platforms;android-36` e `build-tools;36.0.0`. Non
servono certificati a pagamento.

### Altre piattaforme

Le release automatiche includono **macOS Apple Silicon**, **Windows x64**,
l'**APK Android firmato** e il pacchetto **web / PWA** con l'estensione ChromeOS;
Linux e macOS Intel non vengono più generati.

La **PWA è online su GitHub Pages**: https://maestrolivio.github.io/SillabeInGioco/
— si apre nel browser, e da Chrome o Edge diventa un'app con *Installa app* (o
l'icona nella barra degli indirizzi). Offline funziona dal secondo avvio, grazie al
service worker. Il workflow `.github/workflows/pages.yml` ricostruisce e ripubblica
`dist/web` a ogni push in `main` che tocchi l'app o il pacchetto web.

In alternativa `sillabe-web-<versione>.zip` è allegato a ogni release e si può
scompattare su qualsiasi hosting statico HTTPS. In locale: `npm run build:web`,
poi `python3 -m http.server` dentro `dist/web` — il service worker vuole `http`,
non `file://`.

---

## Comandi di sviluppo

| Comando | Cosa fa |
|---|---|
| `npm start` | Avvia l'app desktop Electron in sviluppo |
| `npm run serve` | Server statico locale su `:4321` (service worker attivo) |
| `npm run validate` | Verifica i 40 livelli: unicità frasi, sillabe, distrattori, gruppi |
| `npm run illustrations` | Rigenera le 67 illustrazioni (SVG + PNG) dal generatore vettoriale |
| `npm run test:illustrations` | Valida le illustrazioni: dimensione, soggetti attesi, nessun duplicato |
| `bash scripts/voce/setup.sh` | Prepara la voce Piper «Serena». Per l’IPA delle sillabe serve espeak-ng. |
| `npm run voce -- "Segui le luci fino al ponte."` | Crea una nuova registrazione WAV in `dist/voce/` |
| `npm run voce:libro` | Rigenera i 20 MP3 da `js/avventura/libro.js` con Piper e FFmpeg |
| `npm run voce:missioni` | Rigenera con Piper Serena le 31 guide e 36 letture di supporto in `audio/missioni` |
| `npm run test:partite` | Esegue in ordine i 31 giochi e si ferma al primo errore. Verifica le guide e il rientro dal Viaggio. |
| `npm run test:catalogo` | Controlla dieci turni per ciascuna delle 28 varianti nelle 20 unità |
| `npm run test:varianti` | Verifica le proposte su 20 unità e tre profili |
| `npm run audio` | Rigenera tutti i clip vocali (sillabe, frasi, parole, interfaccia) con la voce Piper «Serena» |
| `npm run audio -- --only=syl` | Rigenera solo un gruppo (`syl`, `frasi`, `frasiViaggio`, `parole`, `ui`) |
| `npm run illustrations:parole` | Genera le schede SVG delle parole del viaggio (emoji + cornice) |
| `npm run test:viaggio` | Valida contenuti e generatore del viaggio: sillabazioni, immagini, frasi, ≥12 esercizi per unità, trappole, audio |
| `npm run clips` | Registra con Piper «Serena» le voci delle clip, delle spiegazioni e delle lezioni in `audio/clips/` |
| `npm run test:clips` | Verifica le clip: copertura dei modelli, scene con didascalia, mp3 presenti, durata dichiarata, lingua italiana, cache offline |
| `npm run test:viaggio:ui` | Audit Electron del viaggio: mappa, unità, esercizi, memoria, treno, frasi, pannello docente |
| `npm run test:audio` | Verifica i clip: copertura di sillabe/frasi/parole, durate, file orfani |
| `npm run test:avventura` | Verifica i 10 giochi arcade, i 6 mondi, la copertura delle 20 unità e gli asset in `index.html`/`sw.js` |
| `npm run test:menu` | Verifica il menu unico «Percorsi»: 6 tab, niente fisarmonica in home, token `--menu-*`, cache e struttura |
| `npm run test:pronuncia` | Controlla che le sillabe critiche non siano compitate lettera per lettera |
| `npm run test:release -- v2.10.0` | Scarica gli artefatti pubblicati e verifica che contengano le 67 illustrazioni e i clip audio dichiarati dal manifest |
| `npm run test:smoke` | Smoke test headless Electron: schermate, laboratorio parole, suoni, impostazioni e accesso al viaggio |
| `npm run test:levels` | Audit dei 40 livelli: illustrazione, caselle, tessere, distrattori |
| `npm run test:layout` | Audit di layout: overflow, barra inferiore, target ≥ 40 px, resa illustrazione |
| `npm run test:visual` | Audit visivo strutturale: composizione della home, cielo, mascotte, TV 16:9, ambienti, modalità concentrazione |
| `npm test` | Esegue validazione + viaggio + clip + illustrazioni + audio + pronuncia + smoke + livelli + layout + audit visivo (usato dalla CI) |
| `npm run icons` | Rigenera tutte le icone PNG da `build/icon.svg` |
| `npm run icons:native` | Genera `icon.icns` (macOS) e `icon.ico` (Windows) |
| `npm run screenshots` | Cattura le 14 schermate in `build/screenshots/` (finestra visibile, profilo temporaneo) |
| `npm run build:mac` | DMG + ZIP per macOS Apple Silicon |
| `npm run build:mac:arm64` | Alias di `build:mac` (solo Apple Silicon) |
| `npm run make:dmg` | Ricrea solo il DMG Apple Silicon dalle app già impacchettate in `dist/` |
| `npm run clean:volumes` | Smonta i volumi DMG rimasti agganciati da build interrotte (solo macOS) |
| `npm run build:win` | Installer NSIS + versione portabile per Windows x64 |
| `npm run build:all` | macOS Apple Silicon + Windows x64 |
| `npm run dist` | Icone + illustrazioni + validazione + macOS Apple Silicon + Windows x64 |

---

## Struttura del progetto

```
SillabeInGioco/
├── index.html                  # Scheletro della pagina: markup delle schermate
├── css/
│   ├── app.css                 # Stile dell'app (token, schermate, componenti)
│   └── viaggio.css             # Stile del viaggio delle sillabe
├── manifest.webmanifest        # Manifest PWA
├── sw.js                       # Service worker (offline)
├── favicon.png
├── icons/                      # Icone PNG 16→1024 + maskable
├── illustrations/              # 67 illustrazioni: NN.png (1280×720) + NN.svg (sorgente)
├── audio/                      # Voci preregistrate (Piper «Serena», offline)
│   ├── manifest.json           # Indice: token -> file, con durata e forma pronunciata
│   ├── syl/                    # 380 sillabe
│   ├── frasi/                  # 40 frasi complete (01.mp3 … 40.mp3)
│   ├── parole/                 # 677 parole degli esercizi e del viaggio
│   ├── frasiViaggio/           # 313 frasi del viaggio
│   ├── clips/                  # 152 voci di clip, spiegazioni e lezioni + manifest
│   ├── fonemi/                 # 30 suoni isolati (fonemi) + ATTRIBUZIONI.md
│   └── ui/                     # Battute fisse dell'interfaccia
├── js/
│   ├── app/                    # Logica dell'app, un file per sezione (01-dati … 16-eventi)
│   ├── fonemi.js               # Motore grafema→fonema per le lettere singole
│   ├── viaggio-dati.js         # Contenuti e generatore di esercizi del viaggio
│   ├── viaggio-clips.js        # Scene, lezioni e lettore delle clip (motion graphics)
│   └── viaggio.js              # Interfaccia e sessione del viaggio
├── scripts/illustrations/      # Generatore vettoriale delle scene (draw, props, scenes)
├── scripts/audio/              # Estrazione testi, sintesi Piper, verifica pronuncia
├── scripts/clips/              # Registrazione (Piper) e verifica delle clip
├── scripts/voce/               # Installazione voce Piper (setup.sh) e worker di sintesi
├── desktop/
│   ├── main.js                 # Processo principale Electron (finestra, menu, permessi)
│   ├── window.js               # Stato della finestra e blocco dello zoom
│   └── preload.js              # Bridge sicuro contextIsolation
├── chromeos/
│   ├── manifest.json           # Manifest estensione MV3
│   └── background.js           # Apre l'app in finestra dedicata
├── build/
│   ├── icon.svg                # Sorgente icona
│   ├── icon-maskable.svg       # Icona maskable (Android/ChromeOS)
│   ├── icon.icns / icon.ico    # Icone native generate
│   ├── entitlements.mac.plist  # Diritti macOS (hardened runtime)
│   ├── eula.txt                # Contratto di licenza per l'installer Windows
│   ├── screenshots/            # 14 screenshot dell'app
│   └── make-*.js               # Script di generazione icone
├── scripts/
│   ├── serve.js                # Server statico di sviluppo
│   ├── package-web.js          # Build web legacy (non usata dalle release)
│   ├── validate.js             # Validazione contenuti didattici
│   ├── smoke-test.js           # Test end-to-end headless
│   ├── levels-audit.js         # Audit illustrazioni/caselle dei 40 livelli
│   ├── layout-audit.js         # Audit responsive, target touch, resa SVG
│   ├── clean-volumes.js        # Smonta volumi DMG residui
│   ├── make-dmg.js             # Crea i DMG con hdiutil in un solo passaggio
│   └── screenshots.js          # Cattura screenshot
├── .github/workflows/          # CI: build matrix macOS arm64 + Windows x64
├── README.md
├── PRIVACY.md
├── CHANGELOG.md
└── LICENSE
```

---

## Architettura

```
┌──────────────────────────────────────────────────────────┐
│  index.html + css/app.css + js/app/*.js                  │
│  (nessuna dipendenza esterna, nessuna chiamata di rete)  │
│                                                          │
│  DATI          RAW[40] → LEVELS · WORDS[20] · SOUNDS[20] │
│  STATO         localStorage (progressi + impostazioni)   │
│  VOCE          clip MP3 preregistrati · una sola voce      │
│  SUONI         WebAudio API · oscillatori sintetici      │
│  GRAFICA       60 PNG/SVG pre-generati, nessun testo     │
│  INPUT         Pointer Events (mouse/penna/dito) + HTML5 │
│  SCHERMATE     home · parole · livello · esercizi ·      │
│                risultati · trofei (classe .active)       │
└──────────────────────────────────────────────────────────┘
        │                    │                    │
        ▼                    ▼
  Electron (desktop)    Browser (index.html)
  macOS arm64 / win x64  uso locale, senza pacchetto
```

Scelte tecniche rilevanti:

- **Nessuna libreria esterna**: zero CDN, zero npm a runtime, quindi nessuna chiamata di rete.
- **Un file per sezione**: `index.html` contiene il markup delle schermate, `css/app.css` lo stile e `js/app/01-dati.js … 16-eventi.js` la logica, nello stesso ordine del vecchio monolite. Gli script classici condividono le dichiarazioni di primo livello, quindi le sezioni si chiamano fra loro come prima; si apre un file solo per lavorare sulla parte che interessa.
- **Pointer Events** invece dei soli eventi touch/mouse: un unico percorso per dito, penna e mouse, con fallback HTML5 Drag and Drop.
- **Illustrazioni vettoriali originali**: 67 scene da libro illustrato (40 frasi + 27 parole), sorgenti SVG versionati nel repository e rasterizzati in PNG ad alta risoluzione. Nuove, senza diritti di terzi, incluse nell'app e disponibili offline.
- **Contesto sicuro** in Electron: `contextIsolation`, `sandbox`, `nodeIntegration: false`, navigazione esterna bloccata, permessi in allowlist.

---

## Privacy

Nessuna raccolta dati, nessun analytics, nessuna pubblicità.
I progressi restano in `localStorage` (web) o nella cartella dati dell'app (desktop).
La voce usa esclusivamente clip MP3 preregistrati inclusi nell'app: nessun testo viene inviato a un motore di sintesi, né locale né remoto.

L'unica connessione in uscita è il **controllo aggiornamenti** della versione desktop: una richiesta anonima del file `aggiornamento.json` a GitHub, disattivabile dalle impostazioni. Non trasporta dati dell'utente. Nella versione web e ChromeOS non c'è alcuna connessione oltre al caricamento iniziale.

Dettagli in [PRIVACY.md](PRIVACY.md).

---

## Pubblicazione

Il rilascio è **automatico**: a ogni tag `v*` la CI compila **macOS Apple
Silicon**, **Windows x64** e l'**APK Android firmato**, e pubblica gli artefatti
nella release GitHub.

```bash
npm version patch          # aggiorna package.json e crea il commit + tag
git push origin main --follow-tags
```

La release viene creata da `.github/workflows/build.yml` con le note prese da
`CHANGELOG.md`. La matrice di build contiene `macos-latest` e `windows-latest`,
un job su Ubuntu che impacchetta la PWA e l'estensione ChromeOS e un job
Android che firma e verifica l'APK; Linux e macOS Intel non vengono generati.

Per una build locale e un caricamento manuale:

```bash
npm run dist
npm run build:android
gh release upload "v$(node -p "require('./package.json').version")" \
  dist/*.dmg dist/*.zip dist/*.exe dist/*.apk dist/*.apk.sha256
```

> [!NOTE]
> I DMG sono creati da `scripts/make-dmg.js` con un solo passaggio `hdiutil`, senza
> montare il volume né usare l'automazione di Finder: il percorso usato da
> electron-builder lasciava il volume occupato e faceva fallire `hdiutil detach`
> con exit code 1 anche a pacchetti già scritti. Il risultato è lo stesso: app,
> collegamento ad *Applicazioni*, 100 MB circa.

---

## Licenza

CC BY 4.0 (Creative Commons Attribuzione 4.0 Internazionale) — vedi [LICENSE](LICENSE).

Puoi condividere e adattare l'opera, anche per scopi commerciali, a una sola condizione:
**attribuzione**. Cita «Sillabe in Gioco» di Livio Luppino, indica la licenza e segnala
eventuali modifiche.

La licenza copre tutto il progetto: codice sorgente, illustrazioni, registrazioni audio
e testi didattici. La voce è generata con Piper (MIT) e il modello italiano
`it_IT-serena-high` di Committa (CC BY 4.0); vedi `audio/fonemi/ATTRIBUZIONI.md`.

Progetto didattico senza scopo di lucro: l'uso in classe, in studio logopedico e in famiglia
è libero e gratuito.

**Stato del progetto:** sviluppo iniziale. Il software è fornito «così com'è», senza garanzie;
scaricarlo e usarlo è a proprio rischio.

Copyright © 2026 Livio Luppino

## Il libro disperso e la voce locale

Vedi il [piano di miglioramento e collaudo](docs/PIANO_LIBRO_DISPERSO.md). Su macOS la nuova installazione di Serena usa `~/Library/Application Support/SillabeInGioco/voce`. Il progetto riconosce anche l’installazione in `cache/voce`. Per indicare un'altra cartella impostare `VOICE_CACHE`. La cartella deve contenere `venv` e `model`.

La generazione avviene sul computer di sviluppo. I pacchetti per chi gioca contengono le registrazioni. Per distribuire nuovi contenuti includere i file nel catalogo e nella cache offline, verificare la lettura e mantenere i crediti del [modello Serena](https://huggingface.co/committa/it_IT-serena-high) con licenza CC BY 4.0.

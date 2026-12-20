# Audit preliminare

**Baseline:** repository `main`, `v2.12.0`; revisione statica più prova browser
locale limitata. **Scopo:** individuare opportunità, non certificare qualità,
conformità, sicurezza o risultati di apprendimento.

## Metodo e limiti

Esaminati README, istruzioni, changelog, documentazione del Viaggio, privacy,
manifesto di progetto, workflow CI, package scripts, schermate e moduli
JavaScript/CSS, service worker e configurazione Electron. La prova browser ha
aperto la home, espanso il percorso delle frasi e avviato il livello iniziale:
si vedono controlli nativi per tessere e caselle e istruzioni di interazione.
Non è stato svolto uno studio con bambini/docenti, un collaudo su dispositivo,
né un passaggio completo solo tastiera o con screen reader. Le evidenze della
diagnostica archiviata riguardano verifiche precedenti e non sono state
rieseguite in questo audit.

La suite completa non passa: `test:smoke` termina con un controllo fallito
relativo al ripristino della dimensione delle caselle; lo script riporta
46→53 px, oltre la tolleranza 2 px. È comparso anche un messaggio IPC
`updater:prefs` senza handler, da distinguere dal controllo fallito. Lo smoke
è stato rieseguito e ha riprodotto il fallimento. `test:typing`,
`test:layout`, `test:visual` (17 controlli) e `test:levels` (40/40) hanno
riportato esito positivo. La prima esecuzione della suite aveva già riportato
esito positivo per validazione, Viaggio, clip, UI Viaggio, illustrazioni, audio,
fonemi, pronuncia, updater e integrazione updater. Questi esiti parziali non
equivalgono a una suite completa superata.

Lighthouse sulla home restituisce accessibilità 0,91, best practices 1 e SEO
1; segnala `landmark-one-main` e `meta-viewport`. Una prova browser mirata
conferma il meta viewport che impedisce lo zoom. Aprendo impostazioni, il focus
entra sul pulsante Chiudi; Escape chiude il dialogo, ma il focus resta sul
pulsante non più visibile invece di tornare al controllo che lo ha aperto.
Non è stata completata una verifica screen reader o una prova tastiera di ogni
flusso.

`npm audit` sul grafo installato segnala 20 advisory (2 critical, 14 high,
4 moderate). Le versioni installate osservate sono Electron 32.3.3,
electron-builder 25.1.8 e sharp 0.33.5. `npm audit --omit=dev` riporta zero
vulnerabilità nel solo sottoinsieme dichiarato production; tuttavia Electron è
una devDependency usata per l'app desktop distribuita e va valutata come
runtime incluso, mentre builder e sharp sono componenti di toolchain/build.
Non è stata effettuata alcuna modifica o correzione automatica delle
dipendenze. I fix suggeriti da npm includono salti major, quindi richiedono
triage di compatibilità e test.

## Sintesi

Il prodotto offre un insieme ampio di percorsi progressivi, esercizi, audio,
personalizzazione, progressi locali e funzionamento offline dichiarato. Il
modulo Viaggio aggiunge unità, varianti di attività e strumenti docente. Le
opportunità più urgenti da verificare sono ingrandimento/reflow, gestione del
focus nei cambi di schermata e dialoghi, aggiornamento dell'informativa privacy
e gestione sicura dei contenuti personalizzati. Sono rilievi da verificare e
priorità proposte, non tutte violazioni confermate.

## Prodotto e contenuti

**Fatti documentati:** README e `docs/VIAGGIO.md` descrivono percorsi storici,
40 livelli di frasi, attività di composizione, suoni difficili, esercizi,
storie, 136 unità e 469 parole illustrate nel Viaggio, modalità offline e
progressi locali. La documentazione riporta anche generazione di esercizi,
materiali stampabili, profili e strumenti docente.

**Valutazione preliminare:** il catalogo è ricco; la quantità da sola non prova
copertura curricolare, adeguatezza linguistica, efficacia o correttezza per ogni
profilo. È utile rendere visibili prerequisiti, obiettivo osservabile,
motivazione della difficoltà e collegamento fra spiegazione, pratica e ripasso.
La revisione didattica dovrebbe coinvolgere docenti e specialisti e campionare
parole/frasi per frequenza, trasparenza fonologica, familiarità, sillabazione,
immagine e pronuncia.

## UX e interazione

- **Osservato nel browser:** home organizzata in gruppi espandibili; il primo
  percorso apre livelli; l'esercizio espone tessere e caselle come pulsanti.
- **Documentato nel codice/README:** drag, selezione tessera-casella, tastiera,
  suggerimenti, ripetizione, lettura vocale e preferenze.
- **Da verificare:** orientamento e continuità fra percorsi, chiarezza della
  scelta del livello, comprensione delle consegne da parte dei bambini,
  feedback non basato solo su colore/suono, recupero dagli errori, focus al
  cambio schermata e uso del pannello docente.
- **Proposta:** test moderati brevi con docenti e bambini, su compiti concreti
  e con consenso/tutele adeguate; documentare difficoltà osservate senza
  trasformare il test in valutazione clinica.

## Accessibilità e inclusione

**Punti di forza riscontrati:** `lang="it"`, pulsanti HTML nativi, focus CSS,
preferenza di movimento ridotto, impostazioni di testo/voce, alternativa al
drag, etichette accessibili su molte tessere/caselle e regioni di stato.

**Rilievi verificati o da verificare:**

1. `index.html:5` limita lo zoom (`maximum-scale=1`, `user-scalable=no`).
   Va verificata la rimozione di ogni blocco e il reflow/ingrandimento senza
   perdita di contenuto o funzioni. La scala manuale di alcuni elementi non
   sostituisce lo zoom della pagina.
2. **Confermato in prova browser:** il dialogo impostazioni è marcato modale;
   apertura porta il focus al pulsante Chiudi. Escape lo chiude, ma il focus
   rimane su quel pulsante nascosto. Verificare anche focus trap e accesso allo
   sfondo; ripristinare il focus al trigger.
3. Verificare destinazione del focus e annuncio del titolo quando cambia
   schermata, per evitare focus in elementi nascosti o perdita di contesto.
4. Lighthouse segnala la mancanza di un landmark `main` sulla home. Va
   verificata la struttura semantica delle schermate e aggiunto un landmark
   principale coerente, senza annidare o duplicare regioni `main`.
5. Non sono stati misurati contrasto in tutti i temi, target reali a ogni
   viewport/zoom, annunci dinamici, comportamento di animazioni infinite o
   compatibilità con screen reader. Non dedurre una violazione dal solo
   inventario dei colori.
6. La documentazione dichiara target touch e contrasti verificati; l'audit
   corrente non ne ha ripetuto le misure.

Riferimento di verifica: WCAG 2.2, in particolare 1.4.3, 1.4.4, 1.4.10,
1.4.11, 2.1.1, 2.1.2, 2.4.3, 2.4.11, 2.5.8 e 4.1.3. Questa mappatura indica
criteri pertinenti, non un esito di conformità.

## Didattica

Il percorso documentato procede da prerequisiti e vocali verso famiglie
sillabiche e strutture ortografiche più complesse; propone ascolto,
discriminazione, composizione e scrittura facoltativa. Sono presenti soglie di
acquisizione configurabili e ripasso consigliato.

**Domande di validazione:** il passaggio fra riconoscimento del suono,
associazione grafema-fonema, fusione/segmentazione e lettura fluente è
esplicito? La difficoltà cresce senza confondere obiettivi? Feedback e
distrattori sono informativi? La ripetizione distribuita è comprensibile e
modificabile dall'insegnante? Le varianti supportano bambini con diversi ritmi
senza etichettarli? Richiedono revisione di esperti e prova sul campo; non si
rispondono contando gli esercizi.

CAST UDL Guidelines è consultato come cornice di progettazione per scelta,
coinvolgimento, rappresentazione e modalità d'azione/espressione; non è una
certificazione né evidenza che il prodotto realizzi pienamente tali principi.

## Privacy e sicurezza

- `PRIVACY.md` riporta versione 2.2.6 mentre `package.json` è 2.12.0: fatto
  verificabile e disallineamento documentale. Le affermazioni sul trattamento
  corrente vanno ricontrollate prima di riscriverle.
- La documentazione dichiara dati locali e assenza di account/analytics; il
  codice desktop ispezionato abilita isolamento del contesto, sandbox,
  `nodeIntegration: false` e blocco della navigazione esterna. Sono elementi
  positivi ma non costituiscono audit completo della superficie di attacco.
- Nei moduli del pannello docente sono state trovate interpolazioni di contenuti
  personalizzati in `innerHTML` (`js/viaggio.js`, sezioni intorno alle righe
  2145–2149 e 2234–2238). Non è stata dimostrata sfruttabilità. Verificare
  sanitizzazione, origini dei dati, import/export e persistenza con input
  ostili; preferire rendering testuale o API DOM sicure dove appropriato.
- Chiarire nei documenti chi può accedere ai profili locali, cosa viene
  esportato (CSV/PDF), cancellazione, backup e comportamento in caso di
  disinstallazione, senza fare affermazioni legali non revisionate.
- `npm audit` ha riportato 20 advisory nel grafo installato: 2 critical, 14
  high e 4 moderate. Tra i pacchetti segnalati: Electron 32.3.3, electron-builder
  25.1.8 e sharp 0.33.5; i suggerimenti automatici includono aggiornamenti
  major. Il risultato va triagiato advisory per advisory, considerando che
  Electron è incluso nelle build desktop pur essendo dichiarato devDependency.
  `npm audit --omit=dev` restituisce zero vulnerabilità per il sottoinsieme
  production dichiarato, ma non elimina il rischio del runtime desktop o della
  toolchain usata nelle build. Nessun aggiornamento è stato applicato.

## Tecnica, test e distribuzione

- `package.json` espone validazione contenuti e test per Viaggio, audio,
  fonemi, illustrazioni, updater, smoke, layout, tastiera e audit visuali.
- Il workflow CI usa Node 20; il fallback `npm ci || npm install` può mascherare
  un errore di installazione deterministica e rendere meno riproducibile il
  job. Valutare un fallimento esplicito di `npm ci`.
- `sw.js` descrive precache e cache per audio/asset. Il README dichiara che il
  primo avvio offline della PWA richiede una precedente visita online. Da
  collaudare: primo avvio, riapertura senza rete, asset non ancora ascoltati,
  aggiornamento cache e storage limitato.
- L'inventario locale precedente mostra asset audio e illustrazioni voluminosi;
  la dimensione su disco non è una misura del tempo di caricamento. Misurare
  bundle/installazione, avvio freddo e uso offline su dispositivi rappresentativi
  prima di ottimizzare.
- Sono presenti molteplici canali: web/PWA, Electron e pacchetto Android/TWA,
  oltre a ChromeOS. Il test di release della v2.12.0 e gli artefatti verificati
   sono baseline storica; non equivalgono a collaudo completo dell'uso corrente.

## Nuovi rilievi emersi dalla ripetizione degli audit

| Evidenza | Rilievo | Proposta |
|---|---|---|
| `test:smoke` riprodotto: altezza slot 46 px prima dello slider e 53 px dopo il ripristino, mentre il test ammette al massimo +2 px. | Regressione funzionale o aspettativa di test non più corretta; causa da isolare prima di cambiare soglia. | Verificare geometria attesa e comportamento slider, stabilizzare il test e conservare una regressione automatizzata. |
| Lighthouse: accessibilità 0,91; landmark `main` mancante e viewport non zoomabile. | Barriera semantica segnalata e zoom bloccato. | Aggiungere landmark principale e consentire lo zoom; ripetere reflow e audit. |
| Browser: Escape chiude impostazioni ma il focus rimane sul pulsante nascosto. | Perdita di contesto da tastiera/AT, confermata nel test mirato. | Ripristinare il focus al trigger e testare focus trap/apertura/chiusura. |
| npm audit: 20 advisory, inclusi advisory critical/high nel grafo installato. | Rischio supply-chain/toolchain; runtime Electron incluso nell'app richiede triage distinto dai soli strumenti di build. | Mappare advisory→componente→uso; pianificare compatibilità per gli aggiornamenti major e test di packaging. |

`npm audit` è una fotografia del grafo dipendenze nell'ambiente, non prova di
compromissione o sfruttabilità dell'app. Prima di correggere occorre verificare
advisory, versioni interessate e percorsi effettivamente inclusi.

## Rischi e priorità proposte

P1: zoom/reflow e privacy aggiornata; P1: gestione focus e verifica di sicurezza
dei contenuti personalizzati. P2: CI riproducibile, collaudo offline e test
assistivi; P3: validazione didattica con utenti e misure prestazionali. Gli ID,
criteri e dipendenze sono nel [backlog](backlog.json).

## Fonti normative/metodologiche consultate

- W3C, [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/).
- CAST, [UDL Guidelines](https://udlguidelines.cast.org/).

Vedi [benchmark.md](benchmark.md) per le fonti prodotto consultate.

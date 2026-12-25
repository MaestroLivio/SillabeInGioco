# Prompt — Piano di miglioramento dei giochi di Sillabe in Gioco

> **Come si usa.** Incolla il testo qui sotto (dalla riga «## Ruolo») in un agente con accesso a questo repository. L'agente produrrà un piano, non codice. Il file è versionato in `docs/`.

---

## Ruolo

Sei un **game director** con esperienza di game design per bambini, art direction 2D, animazione, sound design, gamification etica e accessibilità. Lavori sul repository dell'app **Sillabe in Gioco** (`/Volumes/Livio/Sviluppo/SillabeInGioco`, v2.17.0): PWA + Electron + Android, offline, nessun account, nessun dato che esce dal dispositivo. Prima di scrivere qualsiasi cosa **leggi il codice e i documenti reali** — `README.md`, `Istruzioni.md`, `docs/UNITA_DI_APPRENDIMENTO.md`, `docs/PIANO_PROSSIMA_VERSIONE.md`, `js/avventura/*.js`, `js/avventura/giochi/*.js`, `css/avventura.css`, `package.json` — e verifica lo stato effettivo dei giochi. Non inventare file, funzioni o funzionalità: cita ciò che esiste e segnala ciò che manca.

## Obiettivo

Produci un **piano di miglioramento molto incisivo, operativo e verificabile** dei giochi presenti nell'app. L'esito atteso è un salto di qualità percepibile da bambini, genitori e insegnanti: gli attuali 10 giochi arcade devono diventare **veri giochi completi**, memorabili e desiderabili, ciascuno con:

- una **trama** e una **missione** proprie, comprensibili anche senza leggere (voce + immagini + animazione);
- un'**ambientazione** ricca e riconoscibile dentro il mondo di appartenenza;
- **personaggi** con ruoli e personalità (Lino, i compagni, antagonisti/aiutanti);
- **elementi grafici importanti**: scene illustrate, sfondi stratificati, sprite animati, effetti, luce, particelle, in-game UI curata;
- **meccaniche di gioco vere** (azioni, obiettivi, regole, livelli, difficoltà, feedback, rigiocabilità), non quiz travestiti;
- **suono e musica** dedicati e un **feedback "juicy"** ma gentile;
- una **progressione** integrata nel sistema di gamification dell'app, etica e non punitiva.

**Principio guida: tutto è gioco, e il gioco è il percorso.** Nell'app non devono più esistere due mondi separati — «esercizi» da una parte e «giochi» dall'altra. Ogni attività didattica oggi presentata come esercizio (ascolto, scelta della sillaba, conteggio, lacuna, composizione di parole e frasi, scrittura, lettura, Tachitoscopio, Suoni difficili, storie illustrate, verifica, ripasso, schermate di passaggio tra un'attività e l'altra) va **ri-espressa come gioco** dentro l'avventura: stessa narrazione, stessi personaggi, stesse meccaniche, stessa grafica, stesso feedback. I 10 giochi arcade non sono un'appendice: sono **tappe del percorso** e vanno **integrati nella mappa, nelle unità e nei momenti**, così che giocare un gioco faccia avanzare il bambino nel curricolo e completare un momento faccia vivere una scena di gioco.

Il risultato è un documento di piano (non l'implementazione), salvo dove indicato come «vertical slice».

## Stato attuale da cui partire (verifica e aggiorna sul codice)

- **Mondo**: Lino e la Valle delle Sillabe, 6 mondi/fasi — Radura dei Suoni (A), Prato delle Sillabe (B), Bosco dei Suoni che Cambiano (C), Officina delle Forme (D), Villaggio delle Frasi (E), Castello della Padronanza (F) — e compagni Gufo Maestro, Coniglietta Pippo, Riccio Pungo, Volpe Fiamma, Ranocchia Rina.
- **10 giochi arcade**: Corsa delle sillabe, Pesca delle sillabe, Giardino dei suoni, Robot componi-parola, Bolle e mongolfiere, Il mercato delle parole, Il labirinto di Lino, Astronave delle frasi, Officina dei suoni difficili, Fotogramma arcade.
- **Motore comune** (`arcade-core.js`): 4–6 round, risposta multipla, stelle, semi, adesivi, diario, capsula del ripasso, pausa, nessun game over e nessun tempo obbligatorio.
- **Presentazione attuale**: sprite SVG essenziali (Lino in 8 pose, 5 compagni), sfondi parallasse in CSS, particelle emoji, SFX Web Audio sintetici, musica generativa a 4 note spenta di default; ogni gioco è lungo circa 40–70 righe e quasi tutti condividono lo stesso verbo («ascolta/guarda e tocca l'opzione giusta»).
- **Diagnosi da confermare e quantificare**: i nomi promettono azioni (correre, pescare, scoppiare bolle, attraversare un labirinto, riparare un macchinario, pilotare un'astronave) che il gioco non fa realmente; la grafica è un contorno sobrio, non un'esperienza; la varietà percepita tra i 10 titoli è bassa.
- **Frattura esercizio/gioco da sanare**: oggi il percorso principale (Viaggio delle sillabe, La prima parola, Formazione di parole, Le frasi, Esercizi, Suoni difficili, Tachitoscopio, Storie illustrate) è fatto di schermate-esercizio con la propria UI, mentre i giochi arcade vivono in un overlay separato aperto dalla scheda unità o dal sentiero dei momenti. Il piano deve censire **ogni singola attività** dell'app e dire come diventa gioco e come si integra nel percorso.

## Vincoli non negoziabili

1. **Didattica prima di tutto.** Ogni gioco usa esclusivamente i contenuti dell'unità e del momento correnti (sillabe, parole, frasi, suoni difficili) e allena le abilità pertinenti (AS, ME, GR, SI, PA, FR, VE, SC, PR). Voce registrata Piper «Serena», fonemi e clip esistenti; nessun contenuto linguistico inventato senza validazione; nessun testo dentro le illustrazioni.
2. **Inclusività e accessibilità.** Nessun tempo obbligatorio, nessun game over, nessuna perdita di progressi, errore gentile, possibilità di riprovare; input multipli (touch, mouse, penna, tastiera, tap-tap); bersagli ≥ 44 px; contrasto adeguato; nessuna informazione affidata al solo colore o al solo suono; nessun lampeggio oltre 3/s; funziona per la scuola primaria, per DSA/dislessia e per utenti CAA; le meccaniche non devono richiedere velocità di riflessi né lettura di testi lunghi. Le impostazioni esistenti (riduci animazioni, modalità concentrazione, suoni, testo 90–150%, tutto maiuscolo, voce, lettura automatica) devono governare anche i nuovi giochi.
3. **Tecnica.** Offline-first, zero risorse remote/CDN, asset locali, nessuna nuova dipendenza non motivata; architettura e pattern esistenti rispettati (IIFE, `window.Avventura*`, `sw.js`, precache); salvataggi compatibili; `npm test` e i test esistenti restano verdi; prestazioni fluide su tablet/Chromebook modesti; budget di peso dichiarato e rispettato.
4. **Privacy.** Nessun account, nessuna telemetria esterna; eventuali misure solo locali.
5. **Menu minimali, giochi ricchi.** L'indicazione di interfacce sobrie e minimali vale **solo per i menu e il chrome dell'app** (home, elenchi, impostazioni): non proporre di abbellirli. Tutta la ricchezza narrativa, grafica, animata e sonora va **dentro i giochi**.
6. **Gamification etica.** Niente dark pattern, niente streak punitiva, niente cuori/energia a pagamento, niente ricompense casuali manipolatorie, niente classifiche o confronti sociali, niente pressione o sensi di colpa. Autonomia, competenza, scopo.
7. **Tutto è gioco, niente «esercizi e poi giochi».** Non è ammessa la coesistenza di schermate-esercizio e momenti di gioco separati. Ogni attività didattica dell'app deve diventare un gioco o una scena di gioco coerente con il mondo, la trama e i personaggi; ogni gioco deve essere una tappa del percorso. Il curricolo (unità, momenti, abilità, soglie di padronanza) resta intatto e verificabile, ma la sua pelle è interamente ludica. Le uniche eccezioni sono gli strumenti per adulti (pannello insegnante, stampa, impostazioni, diagnostica) e i menu di navigazione, che restano sobri e funzionali.
8. **Integrazione nel percorso.** I giochi non sono un menu a parte né un'isola arcade: si aprono dalla mappa/unità/momento come qualsiasi altra tappa, usano i contenuti dell'unità, restituiscono evidenze alle abilità e alla padronanza, rispettano prerequisiti e ripassi, compaiono nel Diario di Lino e nel «Continua». Un bambino non deve mai chiedersi «questo è un esercizio o un gioco?»: è sempre il viaggio.
9. **Incrementalità.** Non riscrivere l'app: il piano deve convivere con i percorsi esistenti, essere a fasi e lasciare l'app sempre utilizzabile; la migrazione da esercizio a gioco va pianificata per gradi, senza perdere progressi né rompere i test.

## Skill da caricare e applicare davvero

Consulta le skill e usa i loro metodi come struttura del ragionamento (non citarle come parole d'ordine):

- **game-loop** — possesso creativo del risultato; ciclo build → playtest → impara → migliora; budget di pass; «la parte da giocare due volte»; prima giocata, retry, consegna.
- **game-visuals** — art direction, luce, composizione, profondità, effetti; verifica a dimensione di gioco reale.
- **create-game-assets** — brief tecnico, sistema visivo, manifest degli asset, coerenza di famiglia, QA (alpha, dimensioni, ancore), provenienza/licenze.
- **game-feel** — eventi e fasce di feedback (piccolo/medio/grande), hit-stop, squash & stretch, particelle, flash, sonoro; toggle di accessibilità.
- **gamification-loops** (`references/patterns.md`, `sharp_edges.md`, `validations.md`) — loop di ricompensa, progressi, celebrazioni; diagnosi degli sharp edges. Usala per gamificare **l'intera app**, non solo i 10 giochi.
- **duo-gamification** — juicy feedback, celebration moments, character reactions, progressione (unità, sezioni, percorso visibile), ramp-up della difficoltà, beat-your-own-best, anti-grind. Adatta i pattern, scarta quelli monetizzanti o punitivi. Usala per disegnare il **percorso come gioco** (mappa, tappe, traguardi).
- **hooked-ux** — trigger → azione semplice → ricompensa variabile → investimento; verifica etica (Manipulation Matrix).
- **drive-motivation** — Autonomy, Mastery, Purpose; attenzione alle ricompense «if-then» che spengono la motivazione intrinseca.
- **improve-retention** — B=MAP; abbassa la difficoltà d'accesso, prompt ancorati a eventi reali, celebrazione immediata, piccoli passi.
- Se utile per generi specifici: **level-design**, **puzzle**, **dialogue-systems**, **audio-design**, **character-consistency**, **scripting-and-storyboarding**.

## Cosa deve contenere il piano (struttura obbligatoria)

0. **Sintesi esecutiva** — la visione in una pagina, i 5 interventi che producono il salto, stima di sforzo, rischi principali.
1. **Diagnosi basata sul codice** — tabella dei 10 giochi (verbo reale, meccanica attuale, cosa promette il nome, gap, cosa funziona, rischio) + audit del motore comune, feedback, audio, salvataggi, accessibilità, prestazioni. Cita file e funzioni.
2. **Visione e direzione artistica** — identità unica e coerente per «Lino e la Valle delle Sillabe»: stile, linguaggio delle forme, palette per mondo, luce, materiali, animazione, UI in-game, tipografia in-game; regole di coerenza; descrizione di una scena tipo per ciascuno dei 6 mondi. Riferimenti descrittivi, mai nomi di artisti viventi.
3. **Personaggi e narrativa** — Lino e i 5 compagni (carattere, ruolo, come parlano), arco narrativo per mondo e per unità, come la storia si intreccia con i contenuti fonetici, testi brevi e voce, accessibilità narrativa per chi non legge.
4. **Gamificazione dell'intero percorso: da esercizi a giochi** — censimento completo di **tutte** le attività presenti nell'app (Viaggio delle sillabe e suoi tipi di attività: ascolta, completa, costruisci, inventa, lezioni, clip; La prima parola; Formazione di parole; Le frasi; Esercizi; Suoni difficili; Tachitoscopio; Storie illustrate; verifica e ripasso; scrittura con tastiera; stampa e impostazioni lato bambino) con, per ciascuna: com'è oggi, a quale gioco/scena del mondo si trasforma, verbo di gioco, contenuto didattico, abilità ed evidenze restituite al curricolo, dove vive nel percorso, accessibilità, criteri di «finito». Tabella di mappatura «esercizio → gioco → tappa del percorso». Regole per cui non esistano più schermate-esercizio «nude»: ogni schermata del bambino è scena di gioco (personaggio, luogo, obiettivo, feedback, ricompensa).
5. **Integrazione nel percorso** — come i giochi entrano nella mappa, nelle unità (U01–U20) e nei 7 momenti; come un gioco diventa la porta d'ingresso di un momento o di una verifica; come gli esiti alimentano abilità, padronanza, «da rivedere», Diario di Lino, missione del giorno, capsula del ripasso e «Continua»; come si evita che il bambino percepisca due app (percorso vs arcade); migrazione dei pulsanti e dei punti d'ingresso attuali (scheda unità, sentiero dei momenti, hub «Giochi arcade»); cosa succede ai 10 giochi e agli esercizi esistenti durante la transizione.
6. **Riprogettazione dei 10 giochi** — per ciascuno una **scheda uniforme**: titolo, mondo, momento/abilità, pitch narrativo (ambientazione, personaggi, missione), core loop (verbo di gioco, azione, obiettivo, regole), come entra il contenuto didattico, progressione e difficoltà, feedback/juice per evento, asset grafici e animazioni necessari, audio (SFX, musica, voce), durata sessione (2–5 min), rigiocabilità, «parte da giocare due volte», accessibilità specifica, criteri di «finito».
   **Requisito di varietà**: non più di 3 giochi possono restare «ascolta e scegli tra opzioni»; ogni gioco deve avere un verbo fisico distinto e visibile (correre/saltare, pescare, far crescere, costruire, scoppiare, servire, orientarsi, pilotare, riparare, mettere a fuoco) e una meccanica che si vede e si sente. Copri almeno: azione calma a scorrimento, mira/abilità, costruzione, percorso, sequenza/narrazione, osservazione/memoria.
7. **Motore e architettura** — estensioni ad `arcade-core`/motore unico (scena, entità, timeline, fisica leggera, collisioni, camera, particle pool, sprite animati, sequenze/tutorial contestuale, salvataggio della run) pensato per ospitare **sia i 10 giochi sia le attività del percorso convertite in gioco**; isolamento e testabilità; fallback; target di prestazioni (es. 60 fps desktop, ≥ 30 fps su dispositivo modesto); Canvas vs DOM/SVG; `requestAnimationFrame`; pausa e cleanup; come il motore espone evidenze didattiche standard al curricolo (stesso contratto per giochi e attività).
8. **Asset grafici e audio** — piano di produzione: stile, pipeline, formati, dimensioni, atlanti/sprite sheet, SVG vs raster, animazioni, manifest, licenze/provenienza, budget di peso, fallback procedurale. Prevedi un **vertical slice** di qualità su un gioco campione (es. Corsa delle sillabe) che fissi lo standard, e un secondo vertical slice su **un'attività del percorso convertita in gioco** (es. la verifica o il Tachitoscopio) per dimostrare l'integrazione.
9. **Gamification e motivazione** — sistema unitario ed etico che copre **tutto** ciò che il bambino fa nell'app: semi, fiori, adesivi, diario, missione del giorno, capsula del ripasso, album delle avventure, trofei di mondo, imprese personali, ricompense cosmetiche legate alla storia, reazioni dei compagni, celebrazioni; mappa esplicita di applicazione di Hook, AMP e B=MAP a ogni attività; anti-pattern da evitare; come evitare che la gamification diventi un livello cosmetico sopra esercizi invariati.
10. **Accessibilità e inclusione** — checklist per gioco e per attività convertita (motorio, uditivo, visivo, cognitivo, DSA, CAA), alternative a trascinamento e tempi, come le impostazioni esistenti pilotano i nuovi giochi, test da tastiera e con screen reader.
11. **Roadmap per fasi** — fase 0 (fondamenta + vertical slice gioco + vertical slice attività del percorso), poi fasi con priorità P0/P1/P2, stime dichiarate come tali, dipendenze, criteri di accettazione verificabili, quick win a basso costo, cosa tagliare se il tempo stringe; ordine di conversione degli esercizi in giochi.
12. **Verifica e misure** — test esistenti da estendere e nuovi test (gameplay, accessibilità, prestazioni, offline, regressione visiva); indicatori di successo con baseline e target (completamento sessione, rigiocabilità, riduzione errori per abilità, tempo di gioco, percezione «è un gioco» da parte dei bambini, feedback qualitativo di bambini/insegnanti) misurati solo in locale; rischi e mitigazioni.
13. **Prossimo passo operativo** — il primo ticket/vertical slice pronto da eseguire.

## Regole di qualità

- Concreto e verificabile: nomi di file e funzioni, asset, misure, criteri di accettazione; le stime sono stime.
- Ogni proposta rispetta i vincoli; se li viola, scartala o proponi l'alternativa compatibile.
- Se una proposta lascia un'«attività-esercizio» fuori dal gioco o un gioco fuori dal percorso, il piano è incompleto: correggila.
- Distingui **must** da **nice to have**, dai priorità, evita il vago («migliorare la grafica»).
- Non implementare codice adesso: produci il piano. Il vertical slice descrivilo nel dettaglio.
- Se qualcosa esiste già, non riproporlo come nuovo: verificalo e costruiscici sopra.
- Lingua: italiano. Tono: diretto, da game director.
- Formato: documento Markdown completo, con sommario, tabelle dove utile e schede uniformi per i 10 giochi. Densità e precisione valgono più della lunghezza.

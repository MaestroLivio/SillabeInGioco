# Sillabe in Gioco · Verbale di collaudo A, B e C

**Versione di lavoro 2.17.2 · 30 dicembre 2026 · Cache web 6**

**Aggiornamento alla cache 7.** Il [piano del Libro disperso](PIANO_LIBRO_DISPERSO.md) documenta la sostituzione degli esempi fissi delle varianti, le 28 partite fino al riepilogo e la verifica delle 20 pagine vocali offline.

**Decisione** — Pronta per una prova guidata su dispositivi di test. La validazione in classe e la distribuzione pubblica restano aperte. Non sono stati pubblicati aggiornamenti. I pacchetti di collaudo mantengono il numero di versione del progetto. Prima della distribuzione usare un nuovo numero di versione, allineare i manifest e preparare i pacchetti firmati.

Il riferimento per i casi T1–T15 è il [piano di miglioramento](PIANO_MIGLIORAMENTO_APP.md). Le verifiche hanno usato profili sintetici. Il motore Electron 32.2.0 è stato avviato da una copia locale temporanea perché mancava l’eseguibile nella cartella delle dipendenze. Sono stati eseguiti i singoli script. Non è stato lanciato il comando aggregato npm test.

## A · Dati e accesso

| Caso | Verifica automatizzata e correzione | Limite |
|---|---|---|
| T1–T2 | Due caricamenti del record storico, cambio di profilo e azzeramento dei premi. Una scrittura rifiutata conserva i semi. La migrazione salva le dita separatamente. | Restano da ripetere su copie di archivi reali gli annullamenti e tutte le combinazioni di azzeramento. |
| T3 | Turbo memorizzato. Profilo calmo efficace nei tre giochi, senza barra a tempo. La preferenza resta disponibile. | Prova di sospensione del sistema operativo da eseguire. |
| T4–T5 | CITTÀ, pressione ripetuta, doppia volontaria, cancellazione e tasto accentato a schermo. Controllati i 36 comandi della tastiera flottante e il primo tasto ingrandito a 390 px. | Clic e tasti simulati. Verificare anche la selezione nativa con tastiera Bluetooth e i metodi di composizione. |
| T6 | Tre aperture e chiusure per motore. Pausa fra due prove del Telaio, nessun avanzamento e ritorno al comando iniziale. | Verificare l’audio con periferiche fisiche. |
| T7 | Il server di prova è stato spento prima della seconda navigazione. Restano record, fonema disponibile e cache di un’altra app. Una risorsa audio assente non restituisce una pagina HTML. | Non equivale a un aggiornamento di una PWA di produzione già installata. |

## B · Percorsi e risultati

| Caso | Esito osservato |
|---|---|
| T8 | Apertura delle sei schede, ripresa dal Nido alla tappa 7 e conclusione del percorso con scelta libera. |
| T9 | Controllo CAA su 21 scene e 41 modelli con 49.723 misure e nessun errore. Verificata la figura nella fase di risposta del Proiettore. L’opzione senza figura è distinta. Restano da ascoltare gli annunci con lettori di schermo. |
| T10 | 225 combinazioni concluse a 390 × 760. Tre scadenze reali, aiuto, correzione, ritmo manuale, proposta di variante e ripasso con dati sintetici. Ricontrollate le 15 tappe dopo ricarica. |
| T11 | Quattro modalità con esposizione manuale e a 300 ms, pausa, nuova esposizione, salto e uscita. Il tempo parte dopo la preparazione delle immagini. La prova automatica non misura il singolo fotogramma sul display fisico. |
| T12 | Cinque esiti nel registro del profilo e cinque nell’anteprima di stampa. La stampa di sistema è stata simulata. Da confrontare il file CSV in un foglio di calcolo e la resa su carta. |

Il consiglio di avanzamento usa due gruppi da dieci risposte, con almeno otto senza indizio in ciascuno, e almeno una risposta autonoma per ogni nuovo tasto. La scelta delle tappe è libera. Serve osservazione didattica per calibrare questa soglia.

## C · Giochi e compatibilità

| Caso | Esito osservato |
|---|---|
| T13 | Corsa completata per tre turni con clic e digitazione a movimento ridotto. Per le 28 varianti il test invia la serie di successi al contatore della scena, verifica l’interruzione della serie, rifiuta, accetta e gioca la variante con recupero. Esclusa la verifica standard. Controllati anche anteprima del Ponte, annullamento di un colpo, cambio di regola e comando di decollo. |
| T14 | Dalla schermata finale del Mercato del Viaggio, riaperto due volte lo stesso esercizio nella Valle. Il modello e l’identificatore coincidono. Una sola registrazione per risposta. Corretto anche l’avanzamento del Trenino quando la lettura viene interrotta. |
| T15 | Frecce nel gruppo di scelte, Esc, Tab e Maiusc+Tab nella pausa, ripresa e ritorno. Resta aperto il percorso completo con sola tastiera e tecnologie assistive reali. |

**Situazione alla cache 6.** Le sfide extra usano un pannello comune senza scadenza. Alcune impiegano esempi fissi come PATATA o MELA. Non tutte generano automaticamente esempi dal lessico dell’unità. La prova di catalogo non sostituisce una partita completa per ciascun gioco e ogni ingresso. Il confronto end-to-end fra i due ingressi riguarda il Mercato. Le varianti non assegnano un secondo premio.

### Piattaforme

| Ambiente | Verifica | Decisione |
|---|---|---|
| Web/PWA | ZIP integro, sorgenti confrontati, prova offline ripetuta su dist/web | Collaudo locale superato. Installazione reale aperta. |
| ChromeOS | ZIP integro e sorgenti confrontati | Da caricare su Chromebook. |
| macOS arm64 | ZIP integro, 80 file HTML, JS e CSS dell’archivio confrontati con i sorgenti. Percorso delle dita eseguito dal contenuto di app.asar con rete web bloccata. | Archivio non firmato per distribuzione. Avvio tramite Finder e VoiceOver da verificare. |
| Android | Compilazione Gradle offline assembleDebug e firma di debug v2 verificata con apksigner | La TWA apre il sito configurato. La nuova PWA non è stata pubblicata. Nessun test su telefono o TalkBack. |
| Windows e altri desktop | Nessun pacchetto prodotto | Da collaudare, compreso NVDA su Windows. |

Nel Volo, a 390 × 760, 768 × 1024, 1024 × 760 e 1366 × 768 non è stato rilevato scorrimento orizzontale. A 1366 × 768 con zoom 200% il contenuto è alto 627 px nella finestra di dialogo di 363 px. Verificare la comodità dello scorrimento verticale durante la digitazione.

### Riproduzione

Dalla radice del progetto con Electron installato, i comandi dedicati sono i seguenti.

```sh
npm run test:rilasci
npm run test:varianti
npm run test:volo
npm run test:offline:rilasci
npm run test:offline:rilasci -- --dist
```

Per l’ultimo comando occorre aver generato dist/web. La variabile SIG_TEST_ROOT permette di ripetere il test del Volo sul contenuto del pacchetto desktop.

Sono passati anche i controlli di validazione, menu, Viaggio, unità, clip, illustrazioni, voce, fonemi, pronuncia, audio, contratto e budget di Avventura, 119 controlli delle scene, 40 livelli, scrittura, interfaccia, layout, 19 verifiche visive, finestra desktop e aggiornamento con server simulato. I log Electron includono avvisi del sistema grafico e, in alcune finestre di prova prive del processo principale completo, un avviso sul gestore updater:prefs. Le verifiche dedicate all’aggiornamento sono state eseguite separatamente.

### Prova in classe da svolgere

Seguire il protocollo del §10 del piano. Usare un codice temporaneo. Annotare dispositivo, modalità di ingresso, risposte senza aiuto, aiuti, correzioni e richieste di pausa. Provare la rotazione, il ritorno dalla sospensione, la tastiera Bluetooth, il passaggio al tocco e la lettura ad alta voce. Verificare la posizione delle mani solo mediante osservazione diretta. Non dedurla dai punteggi. Sospendere la distribuzione se una risposta valida non entra, si perde un dato o una prova manuale scade.

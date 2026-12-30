# Il libro disperso · Piano di miglioramento e verifica

Versione locale 2.17.2, cache 8. Questo documento aggiorna il [collaudo A, B e C](COLLAUDO_RILASCI_ABC.md). Le verifiche descritte usano profili sintetici.

## Stato di attuazione · cache 8

**31 giochi verificati in ordine.** Ogni gioco ha una guida dedicata, scritta e registrata. Le 28 varianti hanno un ingresso di allenamento e un segnalino che avanza con le risposte corrette. Le sequenze hanno pausa e ripresa. Nei tre giochi del Volo la guida cambia in base alla modalità scelta. I testi sono in `js/avventura/missioni.js`. Per aggiornare le 67 registrazioni usare `npm run voce:missioni`. Il conteggio comprende 31 guide e 36 letture per i numeri e le parole con apostrofo. Conservare l’ordine delle letture o rigenerare insieme indice, file e cache.

**Correzioni emerse dai controlli.** Nell’unità delle vocali le parole previste cominciavano tutte per A. Lanterna e gli altri allenamenti sulle iniziali ora attingono anche alle figure delle altre vocali. Robot e Trenino alternano la parola con sillabe ripetute alle altre parole dell’unità. Lanterna può proporre la figura senza il nome. Labirinto avvicina le lunghezze delle opzioni. Ricordo include sillabe interne e Bosco propone anche estremi uguali.

**Rientro dal Viaggio.** Le sette partite vengono riprese in Valle dal pulsante nel riepilogo per l’ultima unità. La risposta di Mercato è collegata al testo della parola scelta. Detective conserva la selezione multipla e produce una sola registrazione di esito al completamento. Famiglie presenta la serie con il pezzo mancante. Il collaudo confronta gli identificativi delle prove dopo il rientro.

**Limiti della verifica.** Il controllo delle 31 partite usa eventi simulati e si interrompe al primo errore. Per ogni guida controlla il caricamento e la durata nel browser. Il controllo della pronuncia da parte di una persona, i dispositivi fisici e le osservazioni in classe restano nella lista di verifica. I casi nella tabella descrivono anche come ripetere sul campo le prove automatiche.

## A · Rendere affidabile ogni partita

**Problema osservato.** Un esercizio valido può comunque portare a una partita impossibile da concludere. In Fotogramma, U18 forniva quattro parole per cinque turni. La partita ora ripercorre il gruppo mescolato fino al quinto turno. «Rivedi» permette di recuperare la consegna. Nel percorso resta disponibile anche «Salta».

**Verifica ripetibile.** Eseguire `npm run test:partite`. Il controllo apre i giochi, aziona le risposte e attende il riepilogo. Conta le prove delle scene e degli arcade. Usa un orologio accelerato, alcune prove predisposte e salta l’attesa della lettura nel Viaggio. Il caso con quattro parole rimane nel test. Ripetere dopo ogni modifica ai turni o al lessico. Trattare come bloccanti una risposta impossibile, un doppio accredito e la perdita di una partita salvata.

## B · Scegliere contenuti adatti

**Prima.** Esempi e alternative identici potevano anticipare la risposta o introdurre materiale scollegato. Ora l’esempio di sillabazione usa parole dell’unità. Le storie rispettano la selezione del curricolo e le alternative cambiano. Le sfide facoltative attingono a sillabe, parole, frasi e schede sonore locali. Se il gruppo è piccolo, cercano termini collegati nel dizionario. Se manca una frase pertinente, possono proporre la composizione di una parola.

**Progressione.** Nelle ultime dieci prove pertinenti si contano le risposte corrette senza aiuto, escludendo i salti. Da zero a tre successi si parte da due opzioni, da quattro a sette da tre e da otto da quattro. È un criterio per i giochi a scelta. Sequenze, tessere ripetute e conteggi richiedono quantità diverse. Gli elementi da ripassare hanno priorità quando compatibili. Completare la sfida fa avanzare la rotazione locale per gioco e unità, senza un secondo premio. Una parola può tornare se rimane fragile o il repertorio è piccolo.

**Controlli.** `npm run test:varianti` verifica la composizione di 28 × 20 × 3 proposte e il funzionamento dei pannelli. Sono 1.680 combinazioni di dati. Le partite intere vengono controllate separatamente. Il comando `npm run test:catalogo` controlla inoltre 5.600 proposte su dieci turni consecutivi per gioco e unità. Sfida mostra sempre il menu e fa ruotare l’attività scelta.

## C · Una storia tra le schermate

Una folata disperde il Libro della Valle. Lino e gli amici seguono gli indizi sonori, riparano il ponte, rimettono in ordine le frasi e ricuciono il libro con i tasti. L’ultima pagina invita a inventare il seguito. Le venti pagine seguono le unità. Si può entrare direttamente in un gioco.

| Schermata | Intervento disponibile | Prossima verifica osservabile |
|---|---|---|
| Nido | Pagina corrente, obiettivo, pulsante di ascolto | Trovare il gioco e riascoltare senza leggere le istruzioni |
| Percorsi e Viaggio | Storie legate al curricolo e pratica extra | Controllare il rientro dai sette giochi anche con il tocco |
| Scena e pausa | Progressione visiva, possibilità di riprovare, comandi da tastiera | Uscire e riprendere senza perdere il punto né duplicare l’audio |
| Risultati | Richiamo alla storia e progressi visibili | Distinguere il risultato della partita dalla pratica facoltativa |
| Diario | Rilettura e ascolto delle pagine disponibili | Cambiare profilo e controllare che le pagine restino separate |
| Impostazioni e tastiera | Velocità regolabile, modalità calma, riduzione dei movimenti | Provare con schermo tattile e tastiera Bluetooth, anche dopo sospensione |

### Controlli per gioco

La seconda colonna indica la meccanica o la variante disponibile. L’ultima è una prova mirata da ripetere su dispositivo prima della distribuzione.

| Gioco | Attività | Prova mirata |
|---|---|---|
| Corsa | Scegliere la corsia dal suono | Cambiare corsia senza animazioni |
| Pesca | Individuare la sillaba iniziale | Riascoltare prima della scelta |
| Giardino | Far sbocciare due suoni in ordine | Invertire i suoni e recuperare |
| Bolle | Completare il gruppo mancante | Distinguere C e G nei gruppi simili |
| Mercato | Consegnare prodotti in sequenza | Interrompere dopo il primo e riprendere |
| Labirinto | Aprire la porta della parola ascoltata | Provare due parole di lunghezza simile |
| Robot | Montare i pezzi della parola | Usare due sillabe uguali |
| Astronave | Riordinare e decollare | Tentare il decollo con frase incompleta |
| Officina | Inserire il suono corretto | Alternare digrammi e gruppi consonantici |
| Fotogramma | Osservare e riconoscere | Rivedere il quinto turno di U18 |
| Eco | Riprodurre il suono | Ripetere lentamente senza penalità di tempo |
| Ricordo | Ritrovare una sillaba nella parola | Provare una sillaba interna |
| Lanterna | Illuminare l’inizio della parola | Provare una figura senza suggerimento scritto |
| Treno | Agganciare le sillabe | Correggere il secondo vagone |
| Ponte | Posare il pezzo mancante | Cambiare scelta prima della posa |
| Tamburo | Battere e contare le sillabe | Confrontare due lunghezze e doppio tocco |
| Memory | Accoppiare parola e figura | Ricoprire dopo un errore |
| Telaio | Riscrivere il bersaglio | Alternare tasti fisici e virtuali |
| Teatro | Completare o ordinare una battuta | Riascoltare e correggere l’ultima parola |
| Sfida | Scegliere cosa ripetere | Rifiutare l’extra e proseguire |
| Proiettore | Osservare, nascondere e rispondere | Rivedere, poi saltare una prova |
| Viaggio · Mercato | Trovare la parola del banco | Escludere risposte con lo stesso inizio |
| Viaggio · Bosco | Distinguere inizio e fine | Provare una parola con estremi identici |
| Viaggio · Trenino | Comporre la parola | Ripetere una tessera uguale |
| Viaggio · Pesca | Riconoscere il suono | Ripetere con la voce rallentata |
| Viaggio · Ponte | Completare la frase | Controllare che la lacuna cambi posizione |
| Viaggio · Detective | Cercare finali uguali | Verificare anche la consegna senza coppia |
| Viaggio · Famiglie | Riparare la serie | Cambiare famiglia e completare la vocale |
| Pioggia di stelle | Individuare il tasto | Controllare mano e dito evidenziati |
| Razzo in gara | Mantenere il ritmo | Passare dalla modalità calma a una rapida |
| Eco delle lucciole | Ricordare una sequenza | Richiamare l’indizio dopo un errore |

### Voce, immagini e linguaggio

Per i livelli 2, 5, 12, 13 e 35 sono stati aggiornati frase, sillabe, voce e illustrazione. Le attività di cura, lettura, guida e creatività sono distribuite tra persone diverse. Per ogni nuova serie leggere insieme le frasi, verificare chi agisce, chi aiuta e chi prende decisioni. Controllare anche le figure. Evitare di legare un ruolo al genere o di assegnare sistematicamente il ruolo opposto.

Per creare una registrazione usare `npm run voce -- "Una luce attraversa il ponte."`. Per riscrivere la storia modificare `js/avventura/libro.js`, eseguire `npm run voce:libro`, ascoltare i passaggi modificati e aggiornare la cache prima di distribuire. I venti MP3 durano complessivamente circa 106 secondi. Il test offline li recupera dopo lo spegnimento del server.

## Decisioni prima del rilascio pubblico

1. **Priorità alta, funzionalità.** Eseguire i casi della tabella su tablet e computer reali. Registrare gioco, unità, modalità di ingresso, passaggio che fallisce e risultato atteso. Correggere i blocchi e ripetere la partita.
2. **Priorità alta, accessibilità.** Provare con lettore di schermo, zoom al 200%, movimento ridotto e audio spento. Controllare ordine del focus, comandi raggiungibili e assenza di sovrapposizioni. Verificare a orecchio pronuncia e pause.
3. **Priorità didattica.** In una prova guidata osservare se si comprende la consegna, si recupera da un errore e si riconosce il filo della storia. Annotare conteggi anonimi. Rivedere le soglie se l’aumento delle opzioni richiede sistematicamente aiuto.
4. **Distribuzione.** Verificare l’aggiornamento da un’installazione precedente con archivio di prova, poi allineare versione e firme dei pacchetti. La pubblicazione resta separata dal collaudo locale.

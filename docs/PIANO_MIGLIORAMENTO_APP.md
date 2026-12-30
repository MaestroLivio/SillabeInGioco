# Sillabe in Gioco · Piano di miglioramento

## 1. Cinque decisioni da prendere subito

1. **Proteggere il lavoro del bambino.** Separare i progressi delle dita dalle ricompense della Valle. Nel collaudo, azzerare l’Avventura ha cancellato anche il record di scrittura. Correggere questo comportamento prima di introdurre nuovi premi.
2. **Far rispettare la scelta del ritmo.** Il Profilo calmo deve sospendere le scadenze anche se l’ultima partita era in Turbo. Mantenere separati ritmo, movimento, suoni e difficoltà. Offrire sempre una prova manuale.
3. **Rendere prevedibile la scrittura.** Un solo insieme di regole per tastiera fisica, virtuale e combinata. Far vedere se si sta scrivendo una sillaba, una parola o una frase intera. Aggiungere una tastiera ingrandita per chi fatica a selezionare i tasti stretti.
4. **Dare un significato preciso a Continua.** Nel Nido mostrare la prossima missione e, se presente, una seconda azione esplicita per riprendere la pratica interrotta. Nel menu conservare modalità, posizione e focus.
5. **Far dipendere la varietà dal compito.** In ogni gioco il gesto corretto trasforma la scena. Dopo tre successi offrire una sola variazione facoltativa. Punteggio, rapidità e raccolta dei semi rimangono separati dalla padronanza didattica.

**Base esaminata** · Versione dichiarata 2.17.2, con le modifiche locali al Volo delle dita e alle tastiere. Documento di progetto per i prossimi tre rilasci. Nessuna delle nuove proposte va considerata già distribuita.

**Come leggere il piano** · Il §2 raccoglie i riscontri. I §§3–8 descrivono il progetto e le verifiche di ogni componente. Le sigle A–C rinviano ai pacchetti di lavoro del §9, dove si trovano impegno, responsabili, dipendenze e rischi. Il §10 definisce le prove di rilascio. Il §11 serve per la prova in classe.

## 2. Che cosa sappiamo oggi

### 2.1 Prove eseguite

Ho aperto index.html in Electron 32.2.0 su macOS con un profilo temporaneo, audio di sistema dell’app di prova silenziato e richieste HTTP e HTTPS bloccate. Ho generato eventi da tastiera e attivazioni dei pulsanti nel DOM. Le misure sono in pixel CSS. Le prove descrivono il funzionamento del software, senza valutare la capacità di un bambino di usarlo.

| Riscontro diretto | Conseguenza progettuale | Lavoro |
|---|---|---|
| Con il profilo nuovo il Nido offriva «Continua · Ascolto · L’Eco del Gufo». Dopo la prima parola e le 15 tappe, alla riapertura della finestra con lo stesso archivio, l’invito era ancora Ascolto. La parola e i 15 record erano presenti. | La missione curricolare e la pratica libera hanno progressi distinti. Esporre entrambi senza far avanzare una missione per errore. | B1 |
| Dopo aver completato tutte le tappe, la mappa riaperta proponeva «Riparti dalla tappa 1». | Distinguere prima visita, percorso in corso e percorso concluso. Al termine proporre «Scegli cosa ripassare». | B3 |
| Dopo la memorizzazione di Turbo, attivando Profilo calmo, il selettore rimaneva su Turbo e la barra continuava a scendere. | Conservare la preferenza personale, applicare una modalità effettiva senza scadenza e mostrarla. | A2 |
| In un profilo sintetico con un record, chiamare la funzione di azzeramento dell’Avventura rimuoveva anche i dati delle dita. La conferma menziona soltanto le ricompense e il diario. | Definire esattamente il perimetro di ogni comando distruttivo e verificarlo prima e dopo la riapertura. | A1 |
| Nel laboratorio parole, con bersaglio sintetico accentato, È non entrava. Una R seguita da un evento di ripetizione produceva due R. Cancella ne toglieva una. | Uniformare la gestione degli accenti e della ripetizione. Confermare i casi con contenuti didattici reali prima di estendere il lessico. | A3 |
| Nel Telaio, sulla parola APE, il tasto ripetuto è stato ignorato. Cancella ha svuotato la casella. A e E da tastiera con P virtuale hanno attivato il bonus. | Conservare la possibilità di cambiare dispositivo a metà parola. | A3 |
| La risposta libera del Proiettore riceveva il focus. Partendo da una L predisposta nel campo, apostrofo ed È virtuali hanno prodotto L’È. Cancella ha tolto È. | Verificare anche la selezione interna, la tastiera di sistema e l’invio senza duplicazioni su Android. | A3, B4 |
| I due accessi «Tessere e poi tastiera» hanno aperto le sezioni sillabe e parole. Scrivi in Frasi ha aperto il livello con le prime caselle già compilate. | Nei livelli guidati il test deve partire dalla prima casella effettivamente vuota. Una casella già piena non dimostra l’inserimento. | A3 |

### 2.2 Dimensioni e copertura del Volo delle dita

Per ciascuna configurazione ho completato 15 tappe × 3 giochi × 5 ritmi alternando eventi di tastiera e clic virtuali. Dopo la riduzione degli aiuti ho richiesto l’indizio per identificare il bersaglio. Il test esegue rapidamente le sequenze e misura il contenitore di gioco. Non genera una sessione realistica di memorizzazione o di gara.

| Finestra e zoom | Esiti raggiunti | Eccesso orizzontale massimo | Eccesso verticale massimo | Larghezza del tasto campione |
|---|---:|---:|---:|---:|
| 390 × 760 al 100% | 225/225 | 0 | 0 | 29 |
| 768 × 1024 al 100% | 225/225 | 0 | 0 | 58 |
| 1366 × 768 al 100% | 225/225 | 0 | 0 | 66 |
| 1366 × 768 al 200%, area utile 683 × 384 | 225/225 | 0 | 232 | 51 |

**Interpretazione.** A 390 px tutta la tastiera entra, ma 29 px di larghezza sono pochi per chi ha bisogno di bersagli ampi. Al 200% occorre scorrere in verticale. La prova successiva deve verificare se si perde di vista la consegna durante lo scorrimento. Il test campiona il primo tasto alfabetico e non misura ogni tasto né ogni riquadro dell’app.

**Limiti.** Il collaudo ha ricreato la finestra nella stessa sessione Electron. Restano da provare il riavvio completo del processo, l’aggiornamento della PWA, la cache dei file audio, il tocco reale, i lettori di schermo e l’uso in classe. I 900 completamenti automatici misurano la raggiungibilità del risultato. Le decisioni sulla difficoltà richiedono osservazione umana.

### 2.3 Lettura del codice e incongruenze da risolvere

- **Archivi.** In js/app/02-stato.js i progressi storici usano una chiave comune. Unità e Avventura risolvono un profilo. Prima di mostrare un report individuale verificare quali dati sono davvero attribuibili al profilo selezionato.
- **Ritmo.** Il Volo conserva un indice di velocità. La preferenza per il movimento ridotto modifica la scena, mentre il tempo dei bersagli continua a essere calcolato. Il bonus della Valle dispone di un secondo ritmo.
- **Esposizione.** Il Tachitoscopio classico legge la durata configurata. Il passaggio al Proiettore in js/avventura/attivita.js trasferisce tipo, attività, audio e preset. Non trasferisce tutte le impostazioni di esposizione. La guida va precisata.
- **Ritorno.** Il menu ricostruisce le schede. Le caselle Scrivi sono create prive di selezione. Le due pause usano finestre diverse. Riprodurre il ritorno dopo chiusura, rigioco e cambio di profilo.
- **Accessi.** Le schede Storie ed Esercizi aprono normalmente scene della Valle. Le viste storiche sono percorsi alternativi o di riserva. Evitare di progettare un secondo menu completo per raggiungerle.
- **Rete.** sw.js precarica il nucleo dell’app e parte dei media. Le registrazioni caricate su richiesta possono mancare a una prima sessione offline. L’attivazione elimina le cache con nome diverso da quello corrente. Restringere la pulizia alle cache dell’app.

## 3. Progetto dell’esperienza comune

### 3.1 Tre percorsi di riferimento

**Prima esperienza di lettura.** Nido → «Ascolta con Lino» → una consegna «Ascolta MA. Trova MA» → scelta → parola illustrata → «Ancora» o «Torna al Nido». Prima dell’avvio offrire la ripetizione della consegna. Per una prova esclusivamente uditiva il testo del bersaglio compare dopo la risposta. Se manca la voce, offrire una variante visiva dichiarata e registrare l’abilità effettivamente esercitata.

**Pratica di scrittura.** Nido → Percorsi → Parole → «Scrivi» → APE → A fisica, P virtuale, E fisica → lettura della parola → «Prossima parola». Se il bambino esce dopo P, salvare solo il riferimento all’esercizio. Al ritorno dire «Ripartiamo da APE». Durante la sola pausa, conservare anche la risposta parziale in memoria.

**Lezione preparata dall’adulto.** Seleziona profilo → scegli unità e obiettivo → controlla anteprima, audio e ritmo → avvia una prova dimostrativa esclusa dai risultati → consegna il dispositivo → leggi il riepilogo → scegli al massimo tre stimoli per il ripasso. Se cambia profilo, annullare eventuali timer e richieste vocali prima di caricare il nuovo contesto.

### 3.2 Gerarchia visiva e comandi

| Zona | Progetto su schermo ampio | Adattamento su telefono e con zoom |
|---|---|---|
| Testata | Titolo breve, progresso «2 di 5», Pausa, Esci. Il bonus resta secondario. | Conservare Pausa ed Esci sulla prima riga. Spostare i dettagli dei premi nel riepilogo quando manca spazio. |
| Consegna | Un verbo, una figura necessaria al compito, Riascolta nello stesso punto. | Mantenere una riga di contesto vicino alla risposta. A testo ingrandito consentire più righe e scorrimento verso il comando attivo. |
| Gioco | Lino ai margini, sfondo illustrato a basso contrasto, tessere su superfici uniformi. | Ridurre prima il paesaggio. Conservare grandezza della risposta e spazio per il dito. |
| Azione | Lettere, scelte o campo nella zona inferiore. Una sola azione primaria per fase. | Su tastiera ingrandita mostrare per gruppi i tasti e una miniatura della posizione completa. Nessun trascinamento obbligatorio. |
| Esito | Una frase su ciò che è riuscito, esempio audio, Continua, Ripeti. | Evitare finestre sovrapposte. Portare il focus al titolo e mantenere le azioni successive vicine. |

Adottare i riferimenti già descritti in DIREZIONE_ARTISTICA.md. Nel piano si propongono bersagli di almeno 44 × 44 px per i comandi e per la tastiera ingrandita, contorno di focus di 3 px, testo con contrasto almeno 4,5 a 1 e controllo al 200%. Nella scena a 960 px riservare al bersaglio principale almeno 32 px di corpo. Sono criteri di progetto da misurare anche nei temi notte, prato e mare. Evidenziare la selezione con bordo e simbolo oltre al colore.

**Riduzione del carico.** All’inizio di ogni fase mostrare una sola consegna. Muovere soltanto l’oggetto coinvolto. Lasciare fermi testo, comandi e figure CAA durante la lettura. Con movimento ridotto sostituire tragitti e particelle con due stati statici. Un segnale sonoro breve deve lasciare spazio alla voce. Riascolta interrompe la riproduzione precedente e riparte una sola volta.

### 3.3 Stati obbligatori per ogni scheda, scena e finestra

| Stato | Comportamento | Prova di accettazione |
|---|---|---|
| Primo ingresso o vuoto | Una proposta accessibile. Per il ripasso vuoto «Hai finito. Scegli un gioco». | Nessun pulsante senza azione. Non inventare errori da ripassare. |
| Pronto | Mostrare un esempio facoltativo e il comando di avvio. | La dimostrazione non crea evidenze, premi o tempi personali. |
| Risposta | Una fonte di input attiva per evento. Selezione e cancellazione disponibili. | Un gesto produce una sola modifica anche dopo tre riaperture. |
| Errore | Conservare la parte corretta, dire dove riprovare, fare una proposta dopo il secondo tentativo. | Sbagliare due volte non cambia bersaglio e non sottrae punti già raccolti. |
| Aiuto | Prima ripetere la consegna, poi evidenziare la zona, infine mostrare un esempio. | Il report distingue il riascolto ordinario dall’indizio che rivela la risposta. |
| Pausa | Bloccare input, suono, animazioni, timer di avanzamento e conteggio. Oscurare gli stimoli di memoria. | Attendere più della durata della prova. Indice, risposta e premio restano invariati. |
| Ripresa | Ripristinare il focus utile. Per la memoria offrire «Rivedi» o «Rispondi». | Nessuna lettura della soluzione prima della scelta. Nessun salto automatico. |
| Fine | Salvare una sola volta, comunicare l’esito e dare una prossima azione. | Doppio Invio o doppio tocco non duplica progressi né premi. |
| Interruzione tecnica | Se manca un file, mostrare la variante disponibile. Se il salvataggio fallisce, avvisare l’adulto e consentire la sessione corrente. | Il contenuto mancante non diventa errore del bambino. Al rientro si può riprovare. |

## 4. Progettazione schermata per schermata

Le righe seguenti sono specifiche proposte a partire dal codice e dalla revisione. La prima colonna identifica la vista e il pacchetto del §9. Il punto focale è quello desiderato. Gli ostacoli visivi sono ipotesi da confrontare con l’uso reale. I criteri della tabella degli stati si applicano a tutte le righe.

### 4.1 Dal Nido all’attività

| Vista e pacchetto | Compito e punto focale | Ostacolo e intervento | Verifica specifica |
|---|---|---|---|
| Home · B1 | Orientarsi. Carta grande della prossima missione. | Eventi e collezioni dividono l’attenzione. Tenere sotto la carta «Riprendi la pratica», poi Percorsi e Diario. Spostare i dettagli nella parte espandibile. | Profilo nuovo con una proposta. Dopo una pratica interrotta due inviti con destinazioni distinte. |
| Percorsi · A4 | Scegliere fra sei aree. Scheda attiva e titolo. | Schede lontane e ricostruzione del contenuto. Aggiungere sottolineatura, scorrimento in vista e salvataggio del comando di origine. | Frecce, Home e Fine attraversano le sei schede. Dopo Esci il focus ritorna sulla carta usata. |
| Frasi · B1 | Scegliere la frase e il metodo. Prima riga del gruppo. | I quattro gruppi nascondono dieci livelli ciascuno. Aggiungere «Scegli frase», anteprima audio e indicatore del metodo attivo. | Si può riscrivere il livello 3 e riprendere il 9 senza perdere stelle. |
| Parole · B1 | Trovare una tappa o una parola. Selettore «Suoni e sillabe / Parole». | Elenco lungo e due azioni simili. Usare un selettore unico «Gioca / Scrivi / Tessere e poi tastiera» sopra la raccolta. | APE è apribile in tre modalità. Il passaggio tra raccolte conserva la scelta e torna all’elemento corretto. |
| Unità in Percorsi · B1 | Trovare il proprio capitolo. Nome e suono. | Codici, percentuali e prerequisiti affollano le carte. Tenere il codice in piccolo e mostrare il prossimo verbo. | Una tappa bloccata spiega il requisito e porta al passo utile. Il docente conserva la possibilità di rivedere quelle concluse. |
| Viaggio in Percorsi · B1 | Scegliere una famiglia. Un esempio di sillaba per livello. | Gli accessi a mappa, sfida e ripasso hanno destinazioni diverse. Usare «Esplora la mappa», «Gioca con MA», «Ripassa». | Ciascun invito apre il contesto dichiarato. Il ripasso vuoto non avvia una prova casuale. |
| Giochi · B1 | Scegliere un gesto. Icona più verbo, come «Pesca» o «Monta». | Titoli simili fra Viaggio e Valle. Mostrare una riga di esempio e l’unità. Lasciare in vista il filtro. | Distinguere le due Pesche e ritornare allo stesso filtro dopo una partita. |
| Allenamento · B1 | Scegliere un obiettivo. «Impara i tasti», «Scrivi», «Guarda e ricorda». | Strumenti didattici e comandi di gestione hanno peso simile. Separare le attività dai collegamenti per adulti. | Dal menu raggiungere il Volo e il Telaio con una sola attivazione ciascuno. |
| Mappa Avventura · B2 | Esplorare sei mondi. Sagoma del mondo attivo e percorso. | Troppi indicatori sovrapposti. Offrire un elenco parallelo e una legenda breve. | Mappa ed elenco aprono la stessa unità. Ogni mondo ha un nome accessibile anche senza colore. |
| Unità, mappa interna · B2 | Riprendere il percorso. Carta dell’unità corrente. | Due mappe possono confondersi. Titoli «Le mie unità» e «I mondi di Lino», con ritorno esplicito. | Da una scheda unità si torna alla sua posizione nella mappa e da lì alla scheda di Percorsi. |
| Unità, capitolo · B2 | Scegliere una missione. Primo momento da svolgere. | Descrizioni e sigilli possono oscurare la prossima azione. Mostrare una riga per momento e dettagli su richiesta. | Ripetere una missione conclusa non completa un’altra missione. |
| Unità, sessione · B2 | Passare dalla consegna al gioco. Oggetto dell’esercizio. | Uscita e completamento possono sembrare equivalenti. Distinguere «Fermati» da «Finito». | Entrare e uscire senza risposta non genera evidenza di padronanza. |

### 4.2 Laboratori, lettura e risultati

| Vista e pacchetto | Compito e punto focale | Ostacolo e intervento | Verifica specifica |
|---|---|---|---|
| Livello, frase · A3 | Comporre la sillaba mancante. Casella attiva. | Il modello guidato contiene già sillabe. Evidenziare il primo vuoto, dire «Scrivi GAT» soltanto in copia e rendere espliciti gli spazi automatici. | Digitare e cancellare nella prima casella libera senza toccare quelle predisposte. Cambiare metodo mantiene i pezzi validi. |
| Formazione di parole · A3 | Comporre, ascoltare, riscrivere. Modello accanto alla risposta. | La tastiera flottante può coprire il contenuto. Riservare un’area, offrire ancoraggio e «Rimetti al centro». | Dopo l’ultima tessera attendere la fine della lettura. Provare Scrivi, tastiera a schermo e «No, grazie». |
| Prima parola · A3 | Passare da vocale a sillaba. Unità sonora e posizione nella tappa. | Suono, nome della lettera e parola richiedono voci diverse. Separare le consegne «Ascolta», «Trova», «Scrivi». | Provare A, MA, CHI e una parola. Il riascolto conserva la risposta e usa il gruppo audio corretto. |
| Esercizi e suoni difficili · B2 | Capire la regola del turno. Esempio sopra le opzioni. | La regola può cambiare senza preavviso. Annunciare «Ora cerca il suono finale» e offrire una prova guidata. | Il giro conserva il totale previsto. Una dimostrazione non entra nel denominatore. |
| Storie illustrate · B2 | Leggere, completare e ordinare. Illustrazione numerata corrente. | Tre scene e due consegne insieme allungano la pagina. Separare lettura e pratica con un ritorno alla vignetta. | Riascoltare il secondo quadro conserva la parola scelta e l’ordine parziale. |
| Tachitoscopio, preparazione · B4 | Preparare l’esposizione. Anteprima con durata effettiva. | Opzioni avanzate visibili insieme e differenze col Proiettore. Mostrare tre configurazioni iniziali e una scheda con le opzioni compatibili. | Modificare durata e stimolo, verificare anteprima, riapertura e ripristino. Nessun parametro ignorato in silenzio. |
| Tachitoscopio, sessione · B4 | Osservare, poi rispondere. Fotogramma isolato. | La soluzione può emergere da testo alternativo, audio o figura. Verificare fase per fase cosa viene esposto e stabilizzare Mostra e Nascondi. | Rivedi usa lo stesso stimolo. Salta non conta come errore. Verificare i quattro tipi di attività. |
| Tachitoscopio, riepilogo · B4 | Scegliere cosa ripetere. Elenco per esito. | Il totale nasconde i tipi di aiuto. Raggruppare autonome, assistite, saltate e da riprovare. | Ripetere solo quelle selezionate conserva il riepilogo originario e genera una nuova sessione. |
| Risultato classico · B5 | Riconoscere il progresso. «Hai scritto MELA». | Stelle e tempo possono dominare la parola. Mostrare prima l’esempio da riascoltare, poi le azioni. | Ripeti, Continua, Home portano a tre destinazioni coerenti senza raddoppiare il punteggio. |
| Medagliere · B5 | Rivedere i traguardi. Ultimo apprendimento riconoscibile. | Trofei storici e Sala della Valle mescolano ambiti diversi. Separare i progressi delle attività dai premi. | Il riepilogo dichiara a quale profilo o dispositivo appartengono i dati. |
| Diario, fiori e adesivi · B5 | Riconoscere un suono. Nome sotto ogni figura. | Le miniature senza testo sono ambigue. Aggiungere comando di ascolto e nome del luogo. | Se la collezione è vuota, offrire un’attività che produce il primo elemento. |
| Diario, album e imprese · B5 | Scegliere una piccola sfida. Condizione accanto alla figurina. | Il legame premio–attività può essere poco chiaro. Mostrare «Gioca una volta al Ponte». | La scheda apre il gioco corrispondente e l’impresa viene registrata una sola volta. |
| Diario, ultimi giochi · B5 | Ripetere una partita. Nome e data. | Righe simili e tecniche. Mostrare prima il gioco e un esempio, con unità e aiuti nei dettagli. | Filtrare, rigiocare e tornare allo stesso punto. |

### 4.3 Viaggio e strumenti per adulti

| Vista e pacchetto | Compito e punto focale | Ostacolo e intervento | Verifica specifica |
|---|---|---|---|
| Profilo e mappa · A1 | Riconoscere il proprio percorso. Avatar e nome. | Il profilo è meno evidente fuori dal Viaggio. Ripetere l’identità attiva su Nido, pratica e riepilogo senza occupare il centro della scena. | Cambiare da A a B e tornare ad A. Nessun record delle dita o ripasso di A compare in B. |
| Unità e ripasso · B2 | Scegliere una famiglia o recuperare un errore. Una carta per stimolo. | Molti esercizi simili. Mostrare il motivo del ripasso e una scelta breve. | Un ripasso vuoto torna alla mappa. Un errore reale ripropone uno stimolo pertinente. |
| Prova e ordinamento · B2 | Collocare una parte. Prossimo spazio libero. | Le parti usate possono confondersi con quelle disponibili. Usare contorno, testo e posizione fissa. | Completare con selezione e posa, annullare l’ultima parte e completare da tastiera. |
| Memory e invenzione · B2 | Ritrovare una coppia o creare una frase. Griglia numerata o frase in costruzione. | La memoria visiva e la produzione libera richiedono regole diverse. Separare i comandi e ammettere più frasi valide. | In Memory le carte coperte restano segrete anche al lettore di schermo. In Inventa si può riascoltare e correggere senza voto automatico. |
| Riepilogo · B5 | Capire il prossimo passo. Un esempio riuscito e uno da ripetere. | Un’unica percentuale confonde esercizi eterogenei. Mostrare conteggi per obiettivo e aiuto. | Se tutte le prove sono saltate mostrare «Nessuna risposta registrata». |
| Cataloghi giochi e frasi · B1 | Ritrovare una proposta. Esempio della regola o della frase. | Doppioni rispetto a Percorsi. Condividere descrizioni e identificatori mantenendo la provenienza. | Una frase aperta dal Viaggio ritorna al Viaggio. La stessa aperta da Frasi ritorna a Frasi. |
| Docente, Unità · B5 | Leggere la progressione. Unità corrente e abilità osservata. | Percentuali senza numerosità. Mostrare tentativi e data dell’ultima osservazione. | Distinguere assenza di dati, attività iniziata e consolidata. |
| Docente, Unità del Viaggio · B5 | Personalizzare le famiglie. Esempio di stimolo. | I due tipi di unità hanno nomi simili. Mostrare il collegamento al capitolo e il profilo destinatario. | La modifica di una famiglia non altera il percorso degli altri profili. |
| Docente, Percorso e attività · B5 | Riordinare o escludere. Anteprima prima e dopo. | Un ordine lungo rende difficile vedere l’effetto. Aggiungere Sposta su, Sposta giù e annullamento. | Salvare, ricaricare e ripristinare senza perdere le risposte storiche. |
| Docente, Parole e immagini · B5 | Preparare una carta. Immagine, parola e sillabe affiancate. | Errori di segmentazione difficili da notare. Ricomporre la parola in anteprima e segnalare la prima divergenza. | MELA con ME + LA passa. ME + LO richiama la correzione prima del salvataggio. |
| Docente, Frasi · B5 | Preparare una lettura. Frase completa sopra i pezzi. | Apostrofi e ordine ripetuto rendono ambigue le tessere. Mostrare punteggiatura e verificare occorrenze duplicate. | «La mamma lava la mela» mantiene le due occorrenze di LA distinte durante il riordino. |
| Docente, Risultati e report · B5 | Condividere solo ciò che serve. Profilo e intervallo temporale. | Indicatori e premi hanno significati differenti. Separare dati didattici, pratica e collezioni. | Il totale a video coincide con CSV e PDF per lo stesso filtro. Un profilo vuoto non eredita dati del dispositivo. |

### 4.4 Finestre e componenti trasversali

| Finestra e pacchetto | Progetto e punto focale | Verifica specifica |
|---|---|---|
| Strumenti e Come funziona · A4 | Dividere aiuto per il bambino e strumenti per l’adulto. Aprire sul titolo della funzione corrente. | Raggiungere l’aiuto da una scheda e ritrovare il pulsante Strumenti alla chiusura. |
| Impostazioni · A2 | Mostrare una piccola anteprima con carattere, tema, animazione e ritmo effettivo. Raggruppare i comandi distruttivi in fondo. | Il Profilo calmo mostra immediatamente le impostazioni risultanti. Uscendo si ritrova il punto di partenza. |
| Le tappe del percorso e tastiera flottante · A3 | Evidenziare tappa corrente, Riduci, Espandi e Riposiziona. Distinguere la tastiera chiusa dalla modalità conclusa. | Recuperare una tastiera spostata dopo rotazione e riduzione della finestra, anche senza trascinare. |
| Abilità, Per l’insegnante e Indicatori locali · B5 | Titolo con soggetto e periodo, intestazioni stabili, dettaglio apribile di una singola abilità. | Dopo l’esportazione il focus ritorna sul comando. I conteggi tornano con il diario delle prove. |
| PIN, creazione e modifica profilo · A1 | Una richiesta per volta, nome del profilo attivo e annullamento. Spiegare che il PIN evita modifiche accidentali. | Annullare la creazione, inserire un nome vuoto e rinominare senza cambiare l’identificatore. |
| Conferme di azzeramento · A1 | Elencare cosa cambia e cosa resta. Evidenziare il profilo e offrire Annulla come prima scelta. | Provare distintamente Avventura, laboratorio, singola unità e profilo. Confrontare gli archivi prima e dopo. |
| Pausa dei due motori e risultato di scena · A4 | Una sola convenzione per Riprendi, Ascolta ed Esci. Titolo dell’attività e prossimo passo. | Esc, pulsante e chiusura di sistema producono stati equivalenti. Nessuna finestra invisibile intercetta i tasti. |
| Stampa · B5 | Anteprima A4 con titolo, consegna, figura e spazi per rispondere. Escludere pulsanti e dati personali facoltativi. | Verificare prima e ultima riga, stampa in scala di grigi e annullamento senza cambio di esercizio. |

## 5. Tastiere e percorso motorio

### 5.1 Regole di scrittura condivise · A3

- **Proprietà dell’input.** Assegnare ogni evento alla finestra attiva e poi al controllo con focus. Un campo di testo conserva modifica, selezione, composizione e scorciatoie di sistema. In gioco chiuso nessun gestore della scena resta attivo. Un tasto mantenuto premuto produce una sola lettera. Due pressioni distinte possono scrivere una doppia.
- **Testo italiano.** Normalizzare Unicode in NFC e trattare apostrofo diritto e tipografico come equivalenti. Conservare il testo originale per lettura e correzione. Nella copia guidata permettere un suggerimento sull’accento. Nella verifica ortografica distinguere E, È ed É. Rendere esplicito il criterio prima della prova.
- **Spazi.** Nella composizione sillabica l’app passa alla parola successiva. Nella frase libera e nel Volo il bambino inserisce lo spazio, rappresentato da ␣. Se il focus è su un comando, Spazio deve attivarlo. Dopo un tocco sul tasto virtuale restituire la digitazione al campo o alla scena.
- **Scelte con prefisso.** Con MA e MARE, M evidenzia entrambe. MA mostra «Invio per MA, oppure continua». R ed E completano MARE. Cancella da MAR ritorna a MA. Usare il comando Riascolta quando R può essere una risposta.
- **Supporto motorio.** Mappa completa nella vista ordinaria. In modalità «Tasti grandi» mantenere in alto una miniatura con la zona attiva e sotto un gruppo di massimo sei tasti per riga. Comandi «Sinistra», «Destra», «Accenti» e Spazio sempre identificabili. Offrire «Una mano» con la stessa sequenza e senza vincolo di alternanza.
- **Correzione.** Cancella agisce sul carattere o sulla selezione. «Ricomincia la parola» è separato e conserva la prova corrente. Un tentativo di correzione non sottrae altri punti e non genera una seconda registrazione della stessa risposta.

**Prova di riferimento.** Scrivere «L’APE È GIÀ QUI» con apostrofo da tastiera fisica, P su schermo e spazio fisico, correggere una vocale, aprire Pausa e riprendere. Ripetere con tastiera sola, tasti virtuali e comandi di accessibilità. Verificare il testo, il numero di risposte e l’assenza di doppie attivazioni. Per il laboratorio parole usare unità singole, per esempio «CITTÀ». Sono casi di collaudo proposti.

### 5.2 Quattro viste del Volo · B3

| Vista | Focus, disposizione e azione | Caso da collaudare |
|---|---|---|
| Mappa | Raggruppare in «Posa le mani», «Esplora le file», «Scrivi». Mostrare prima «Continua dalla tappa 6», quindi traguardi e ripasso. | Senza record si parte dagli indici. Con tutte le tappe svolte compare un riepilogo, con rigioco libero. |
| Preparazione | Mostrare tastiera italiana, mano sinistra e destra viste dall’alto, lettere sotto ciascun dito, prova libera di quattro battute. Selezionare gioco e ritmo con anteprima. | Toccare F illumina indice sinistro e tasto di ritorno. Il primo esempio non assegna punti. |
| Partita e pausa | Posizione costante di consegna, mani, bersaglio e tastiera. In pausa mostrare il nome della tappa e il comando Riprendi. | Cambiare ritmo durante un gruppo conserva i caratteri completati. La pausa non permette di leggere la soluzione di memoria. |
| Esito | Mostrare «Hai trovato F e J», una lettera da riprovare, Ripeti e Prossima. Separare il miglior punteggio per gioco, aiuto e ritmo. | Un record storico senza modalità resta visibile come «Record precedente». Una sessione assistita non sovrascrive quella autonoma. |

### 5.3 Progressione delle 15 tappe · B3

Le sequenze sono esempi per la nuova pratica guidata. I gruppi meccanici di lettere non vanno pronunciati come parole. Dopo ogni spostamento la guida mostra il ritorno alla fila di base. La disposizione segue la tastiera italiana usata nel progetto. Per altri layout prevedere una scelta esplicita. Il programma può sapere quale tasto è stato attivato. La postura e il dito reale richiedono osservazione.

| Tappa | Gesto e consegna | Prova breve | Difficoltà da isolare e ripasso |
|---|---|---|---|
| 1 · F J | «Trova i due rilievi. Appoggia gli indici.» | F J F J, poi J F | Se confonde i lati, provare un solo indice e poi alternare. |
| 2 · D K | «Posa i medi accanto agli indici.» | D F, J K, D K | Ripetere la coppia vicina senza spostare la mano intera. |
| 3 · S L | «Apri gli anulari.» | S D F, J K L | Accorciare a due tasti sul lato meno familiare. |
| 4 · A Ò | «Appoggia i mignoli alle estremità.» | A S D F, J K L Ò | Evidenziare la fila di riposo e distinguere Ò dalla O superiore. |
| 5 · G H | «Vai al centro e torna.» | F G F, J H J | Se supera il centro, mostrare la linea tra G e H. |
| 6 · Spazio | «Lascia un piccolo spazio con il pollice.» | FA LA, DA SA | Riproporre due gruppi separati da un solo spazio. |
| 7 · R T Y U | «Sali con un indice e torna alla base.» | F R F, F T F, J U J, J Y J | Separare i due tragitti dello stesso dito. |
| 8 · E I O | «Cerca le vocali nella fila in alto.» | D E D, K I K, L O L | Alternare I e O con il riferimento di ritorno. |
| 9 · Q W P | «Raggiungi gli angoli in alto.» | A Q A, S W S, Ò P Ò | Allenare prima una sola estremità. |
| 10 · V B N M | «Scendi con gli indici.» | F V F, F B F, J N J, J M J | Separare B e N con la linea centrale. |
| 11 · Z X C | «Scendi con tre dita della sinistra.» | A Z A, S X S, D C D | Presentare un dito alla volta e poi la sequenza. |
| 12 · Sillabe | «Scrivi MA. Poi prova LE.» | MA LE SO PI TU | Ritirare un aiuto per volta. Se necessario ripristinare il dito guida. |
| 13 · Parole | «Leggi e scrivi la parola intera.» | SOLE, LUNA, MARE | Ricostruire una sillaba, poi riprovare la parola senza evidenziazione. |
| 14 · Frase | «Separa le parole e cerca la doppia.» | LA MELA ROSSA | Isolare SS con due pressioni e uno spazio fra parole. |
| 15 · Accenti | «Trova È e À. Torna alla base.» | È GIÀ SERA | Prima È ed À isolate, poi la frase. Estensione facoltativa con È, É, Ì, Ù e apostrofo. |

**Regola proposta di avanzamento.** Consentire sempre la scelta libera. Per il suggerimento automatico partire da due brevi serie con almeno 8 risposte autonome su 10 e almeno una risposta autonoma per ciascun nuovo tasto. Se una parola ha meno di dieci battute, completare il campione con la serie seguente. Esporre «Hai finito la tappa» e «Ti consiglio un’altra prova» come informazioni distinte. La soglia è un’ipotesi da calibrare con i docenti, senza promozioni o blocchi basati sulla velocità.

**Ripasso mirato.** Per ciascun tasto del repertorio didattico contare occasioni, prime risposte corrette, correzioni e aiuti nelle ultime due sessioni aggregate. Fra i tasti presentati almeno tre volte, proporre fino a tre con più errori iniziali in proporzione alle occasioni. A pari frequenza preferire il meno praticato. Alternare un tasto familiare, uno fragile e il ritorno alla base. Se mancano dati, offrire una serie a scelta. Non memorizzare testo libero, sequenza cronologica delle pressioni, audio o immagini delle mani.

### 5.4 Ritmo e tre giochi · A2 e B3

I valori iniziali derivano dal codice. L’unità è il secondo per battuta. Per il Razzo il tempo totale è il valore moltiplicato per la lunghezza della sequenza. Per Eco si moltiplica per la lunghezza del gruppo. Oggi la sequenza si nasconde al 35% di quel tempo. Provare separatamente il tempo necessario per osservare e quello per rispondere.

| Ritmo | Senza tempo | Lenta | Media | Veloce | Turbo |
|---|---:|---:|---:|---:|---:|
| Secondi per battuta | Manuale | 4 | 2,4 | 1,4 | 0,8 |
| Esempio Razzo, 10 battute | Manuale | 40 | 24 | 14 | 8 |
| Esempio Eco, 2 battute, visibilità attuale | Continuativa | 2,8 | 1,68 | 0,98 | 0,56 |

**Regole comuni.** Prima visita con prova libera senza tempo. Memorizzare la scelta successiva per profilo. Il comando calmo prevale sulla preferenza memorizzata. Con «Riduci movimento» mostrare una barra statica a segmenti e consentire la scelta indipendente del ritmo. Un cambio di velocità si applica al bersaglio seguente, con annuncio «Dal prossimo tasto». Allo scadere si può ancora rispondere e avanzare.

| Gioco | Gesto e risposta audiovisiva | Dopo tre successi autonomi | Errore e versione manuale | Prova specifica |
|---|---|---|---|---|
| Pioggia di stelle | Premere la lettera della stella. La stella si posa sulla fila corretta, con un suono breve. | Offrire un’anteprima della prossima lettera. | La stella si ferma e indica la fila. Senza tempo resta sul posto fino alla risposta. | La lettera da leggere non viene coperta dalla successiva. |
| Razzo in gara | Ogni battuta copre una frazione uguale del percorso. Un impulso breve accompagna il sorpasso. | Proporre la stessa distanza con una parola nuova già conosciuta. | Il razzo aspetta. Nascondere la cometa quando si gioca senza tempo. | L’ultima battuta porta visibilmente al traguardo anche se la cometa è arrivata prima. |
| Eco delle lucciole | Osservare, nascondere e riprodurre da due a tre tasti. Le luci si riaccendono nell’ordine scritto con un breve richiamo. | Proporre di aggiungere un tasto, a ritmo invariato. | Rivedi ripresenta lo stesso gruppo. Senza tempo aggiungere «Ho guardato» per nascondere su richiesta. | Prima della risposta né dito, né etichetta, né lettore di schermo anticipano il gruppo nascosto. |

## 6. Progetto dei giochi della Valle

### 6.1 Regola comune del turno · C1–C3

1. **Presenta.** Mostrare l’obiettivo e far partire il suono solo quando il comando e la figura sono pronti. In un riconoscimento uditivo evitare qualsiasi indizio scritto involontario.
2. **Lascia agire.** Clic, tocco, tasti o selezione e conferma devono produrre lo stesso evento. Una scelta reversibile può essere esplorata senza registrare un errore.
3. **Rispondi.** Rendere evidente la conseguenza sulla scena. In caso di difficoltà mantenere le posizioni e indicare un solo passo successivo. Una correzione assistita completa la prova.
4. **Varia.** Tre successi autonomi consecutivi rendono disponibile una variante. Il bambino può scegliere «Ancora così». Una correzione interrompe il conteggio della variante, conserva i premi e non rallenta il percorso. Per i giochi con una sola prova contare le azioni significative corrette, come coppie o parti ordinate. Nessuna variante durante una verifica standardizzata.
5. **Concludi.** Riascoltare il risultato, poi scegliere Ripeti o Continua. I semi possono essere raccolti in un secondo momento. In modalità senza tempo omettere il moltiplicatore di velocità e mantenere il premio base.

### 6.2 Dieci arcade · C1 e C2

Le scene condividono la regola del turno. Ogni ultima colonna è una prova di regressione da trasformare in uno scenario eseguibile. Provare anche un errore alla prima azione e l’uso senza suono.

| Gioco | Azione e risposta visiva e sonora | Variazione dopo tre successi | Errore e pratica senza timer | Criterio di completamento |
|---|---|---|---|---|
| Corsa delle sillabe · C1 | Ascoltare e scegliere la corsia. Lino attraversa il cartello e si risente la sillaba. | Offrire due sillabe con la stessa consonante e vocali diverse. | Lino attende al bivio. Riascolta mantiene le corsie ferme. | Frecce e conferma, numero e digitazione portano alla stessa corsia. |
| Pesca delle sillabe · C1 | Selezionare il pesce e lanciare l’amo. La sillaba sale sulla riva con un suono d’acqua. | Cercare la sillaba iniziale di una parola conosciuta. | Il pesce resta selezionabile. In manuale i pesci si fermano davanti al molo. | Spostare il focus non conta come lancio. Nessun pesce si sottrae al tocco. |
| Prato dei quattro semi · C1 | Toccare il seme associato al suono. Sboccia il fiore e si ascolta una parola guida. | Proporre due fiori da ascoltare in successione. | Un seme errato resta nel vaso. Confronto manuale tra due suoni. | Il fiore conserva il suono associato quando lo si riascolta. |
| Radura delle bolle · C1 | Individuare la grafia corretta. La bolla si apre e la grafia entra nella parola. | Confrontare due grafie vicine dentro parole già note. | Mostrare il punto di differenza dopo il tentativo. Bolle ferme e senza scadenza. | L’etichetta resta leggibile a zoom alto. Non proporre due soluzioni equivalenti. |
| Mercato delle ceste · C1 | Ascoltare l’ordine e consegnare la parola al cliente. La cesta mostra figura e parola letta. | Aggiungere un secondo prodotto, con ordine riascoltabile. | Conservare il primo prodotto corretto. Il cliente aspetta la conferma. | Ripetere l’ordine non svuota la cesta e non assegna due premi. |
| Rifugio di Pungo · C2 | Aprire la porta con la parola o frase richiesta. Appare una traccia con un passo sonoro. | Scegliere la porta a partire da una breve frase descrittiva. | Tornare all’ultimo bivio con traccia intatta. Nessuna porta si chiude da sola. | Tornare indietro non altera le risposte già registrate. |
| Laboratorio di Robotto · C2 | Agganciare le sillabe al telaio. Ogni pezzo si anima e pronuncia la propria parte. | Offrire una parola con una sillaba ripetuta. | Evidenziare il prossimo incastro. In manuale si può ascoltare prima di montare. | Due pezzi uguali restano selezionabili singolarmente. La parola finale si legge una volta. |
| Astronave delle frasi · C2 | Disporre le parole sui moduli. Il razzo si accende mentre si rilegge la frase. | Aggiungere una parola descrittiva compatibile con la frase. | Rimuovere solo l’ultimo modulo. Decollo su conferma. | Verificare frasi con articoli ripetuti e apostrofo. Le varianti ammesse sono definite dall’autore. |
| Macchina dei suoni · C2 | Inserire il gruppo ortografico. Gli ingranaggi evidenziano il gruppo e si sente la parola completa. | Confrontare due contesti, per esempio CHE in OCHE e CE in CENA. | Riascoltare i due esempi separatamente. La macchina si avvia solo alla scelta. | Un esempio nuovo usa un gruppo già presentato. Il confronto non assegna un secondo tentativo. |
| Fotogramma arcade · C2 | Mostrare, nascondere e riconoscere. La cornice si riapre e la parola viene letta dopo la scelta. | Proporre un distrattore di lunghezza simile, a esposizione invariata. | Rivedi mostra la stessa carta. Manuale con due comandi espliciti. | Nessun suggerimento vocale anticipa la scelta. L’ultima prova conduce al riepilogo. |

### 6.3 Altre scene, attività e ripasso · C3

| Scena | Gesto e risposta audiovisiva | Dopo tre successi | Errore e modalità manuale | Verifica |
|---|---|---|---|---|
| Eco del Gufo | Ascoltare, selezionare l’eco. La lanterna si accende e ripete il suono. | Affiancare un suono vicino, già studiato. | Riascolto a richiesta con luci statiche. | La risposta corretta non è evidenziata prima della scelta. |
| Lanterna del Ricordo | Riconoscere un elemento della capsula. Una tacca si illumina e il suono viene ripetuto. | Riprovare il primo elemento in una nuova parola. | Lasciare lo stimolo fra quelli da rivedere. Passo successivo manuale. | Una capsula di A non appare in B. La sessione di ripasso non chiude un capitolo. |
| Lanterne del Bosco | Scegliere il segno corrispondente. Una luce evidenzia il contorno e ripete la lettura. | Passare dalla sillaba isolata a una parola illustrata. | Indicare il gruppo da confrontare. Luci ferme fino alla scelta. | La figura non contiene la soluzione scritta prima del tempo. |
| Treno dei Vagoni | Agganciare i pezzi nell’ordine. Il vagone si avvicina e si sente la sillaba. | Offrire una parola con un pezzo in più. | Lasciare il convoglio intatto. Riprodurre la sequenza parziale su richiesta. | Una parola lunga conserva il vagone attivo in vista. |
| Ponte Rotto | Inserire la parte mancante. L’asse si posa e la parola viene riletta. | Spostare la lacuna da iniziale a interna. | Anteprima dell’incastro, poi conferma. Il ponte aspetta. | Una sola parte completa la parola prevista nel contesto. |
| Tamburo delle Sillabe | Battere una volta per sillaba. Ogni colpo aggiunge un segno e un suono. | Alternare parole di due e tre sillabe. | Togliere l’ultimo colpo. Chiudere con «Ho finito», senza intervallo massimo. | La barra spaziatrice mantenuta premuta genera un colpo solo. |
| Memory del Prato | Scoprire una coppia. Le carte si uniscono e la parola viene letta. | Offrire una coppia immagine–parola. | In manuale «Ricopri» solo dopo aver osservato. | Nessuna etichetta rivela una carta coperta. Il focus torna alla griglia. |
| Telaio delle Lettere | Scrivere ogni lettera. Un filo collega la casella e si sente la parte composta. | Proporre copia differita con modello rivedibile. | Preservare il prefisso. Senza tempo si può riascoltare ogni parte. | Spazio, apostrofo, accento e cancellazione funzionano anche alternando dispositivi. |
| Teatro delle Storie | Scegliere o ordinare una battuta. Il personaggio reagisce e pronuncia la frase. | Chiedere di scegliere quale evento viene dopo. | Tornare alla vignetta senza azzerare le parole. Passaggio di scena manuale. | La battuta corrisponde al quadro e l’ordine corretto è recuperabile. |
| Sfida dei quattro giochi | Completare una prova per regola. Un simbolo mostra il giro concluso con un breve segnale. | Lasciare scegliere quale abilità ripetere nel quarto giro. | Prima del cambio di regola offrire un esempio e «Pronto». | Ogni esito conserva abilità e modalità di aiuto originarie. |
| Proiettore del Castello | Guardare lo stimolo, poi riconoscere, scrivere, comporre o associare. Rivelazione e lettura finale. | Suggerire una seconda modalità sullo stesso insieme di parole. | Ripetizione dichiarata, esposizione manuale e risposta sempre libera. | Le quattro modalità rispettano il contratto di esposizione del §7. |

### 6.4 Sette giochi del Viaggio · C3

Il catalogo in js/viaggio.js definisce sette famiglie di esercizi. Riutilizzare le scene compatibili tramite js/avventura/attivita.js. Preservare modello, identificatore dell’esercizio e obiettivo originale anche quando cambia la veste grafica.

| Famiglia | Azione e risposta audiovisiva | Dopo tre successi | Errore e manuale | Prova |
|---|---|---|---|---|
| Mercato delle sillabe | Portare la figura al banco iniziale. Il banco evidenzia MA e ripete MANO. | Aggiungere una parola della stessa famiglia. | Confrontare due inizi, senza limite. | MANO si classifica con MA e non con NO. |
| Bosco delle immagini | Scoprire una figura e scegliere la sillaba richiesta. La figura mostra il segmento letto. | Alternare inizio e fine con una consegna esplicita. | Riascoltare la parola prima di riprovare. | In MELA la richiesta di finale accetta LA. |
| Trenino delle parole | Ordinare i vagoni e confermare. Si ascolta la parola ricomposta. | Aggiungere un vagone ripetuto. | Staccare l’ultimo vagone. Partenza manuale. | PA + PA mantiene due pezzi distinti. |
| Pesca delle sillabe | Pescare solo il suono ascoltato. Il secchio ripete il bersaglio. | Proporre una coppia di suoni simili. | Riascoltare senza movimento obbligatorio. | La prova uditiva resta distinta da una scelta visiva assistita. |
| Ponte delle frasi | Ordinare parole o colmare la lacuna. Lino attraversa e legge la frase. | Spostare la lacuna in una frase familiare. | Ricontrollare la frase, poi confermare. | L’autore può riconoscere più soluzioni quando il testo lo consente. |
| Detective delle finali | Accostare parole con la stessa finale. La lente isola e legge le due finali. | Passare dalla figura alla parola. | Evidenziare l’ultima parte solo su richiesta. | MELA e VELA condividono LA. Il confronto non usa la sola ultima lettera. |
| Famiglie delle sillabe | Completare la famiglia. Ogni tessera entra nella fila con lettura del suono. | Nascondere una diversa posizione della stessa famiglia. | Riascoltare la fila e riempire un vuoto alla volta. | La vocale mancante viene riconosciuta anche con le opzioni rimescolate. |

## 7. Contenuti, CAA, voce e strumenti didattici

**Scheda contenuto · B2.** Ogni stimolo deve avere un identificatore stabile, testo da mostrare, pronuncia, suddivisione, figura eventuale con descrizione, obiettivo, risposte ammesse, distrattori motivati e variante accessibile. Per MELA l’obiettivo «iniziale» richiede ME, «finale» richiede LA, «composizione» richiede ME + LA. Non riusare lo stesso esito per abilità diverse. Prima di proporre distrattori verificare che la risposta corretta sia presente una volta e che nessun’altra sia corretta per il medesimo contesto.

**CAA e canali sensoriali · B2.** Nella fase di comprensione associare immagine, parola e voce quando aiutano. Nella verifica immagine–parola l’alternativa testuale deve comunicare lo stimolo a chi non vede. Se tale descrizione rivela la risposta, offrire una prova equivalente di ascolto dichiarandone la modalità. Per una prova puramente uditiva con audio disattivato offrire Riattiva voce o Variante visiva. Conservare il silenzio scelto fino a un’azione esplicita. Ogni tasto con icona ha un nome e una funzione verificabili.

**Contratto di esposizione · B4.** Prima di avviare Proiettore o Tachitoscopio mostrare tipo di contenuto, consegna, figura, audio, durata e numero di prove effettive. In manuale Mostra espone e Nascondi apre la risposta. Con durata numerica avviare il conteggio solo dopo il caricamento dello stimolo. Interrompere il conteggio su pausa o finestra nascosta. In riconoscimento usare scelte bilanciate, in richiamo il campo libero, in composizione parti ordinate, in associazione la figura. Rinviare la lettura della soluzione all’esito. Se un’opzione manca nella scena proporre «Apri nel Tachitoscopio» prima dell’avvio.

**Pannello docente · B5.** Progettare la sequenza «Scegli profilo → Scegli abilità → Anteprima → Avvia → Riepilogo». Nel riepilogo visualizzare per esempio «5 presentate, 2 autonome, 1 con aiuto, 1 da riprovare, 1 saltata». È un esempio di formato. Le quattro categorie finali devono sommare il numero delle prove presentate e concluse. Tenere separati abbandoni, eventi tecnici e dimostrazioni. In esportazione aggiungere la definizione delle colonne, includere solo il profilo e il periodo scelti, verificare apostrofi, virgole e accenti.

## 8. Architettura, continuità e distribuzione

### 8.1 Chi gestisce ogni stato

| Stato | Responsabilità proposta | Durata e recupero |
|---|---|---|
| Percorso e punto di ritorno | js/app/06-schermate.js e 19-percorsi.js conservano sezione, scheda, filtro, ID dell’elemento, scorrimento e modalità. | Ripristinare dopo il rendering. Se la carta è sparita, usare il titolo della sezione e annunciare l’aggiornamento. |
| Risposta attiva | Il motore attivo gestisce una sola sessione con fasi pronto, esposto, risposta, esito, pausa e chiuso. | In memoria fino alla chiusura. Annullare callback, timer, voce e osservatori quando cambia sessione. |
| Evidenze | js/avventura/evidenze.js e gli adattatori registrano un solo esito didattico per prova identificata. | Conservare origine, obiettivo, esito e livello di aiuto. Nessuna chiave di premio può aggiornare da sola la padronanza. |
| Pratica delle dita | Separare il sottoinsieme didattico per profilo dalle collezioni. Leggere i record precedenti con una migrazione ripetibile. | Conservare tappe, modalità, velocità scelta e conteggi aggregati. Se un vecchio record manca di dettagli preservarlo come storico. |
| Premi e diario | js/avventura/store.js gestisce semi, fiori, adesivi, album e cronologia ludica. | L’azzeramento dei premi non modifica la pratica. Anteprima chiara prima di qualsiasi cancellazione. |
| Supporti | Preferenze sensoriali e modalità effettiva lette all’ingresso e dopo ogni variazione. | Separare preferenze del dispositivo da quelle del profilo. Un override temporaneo non sovrascrive le scelte precedenti. |

**Migrazione e recupero · A1.** Inventariare le chiavi, creare una copia di lavoro in memoria, validare tipo e intervalli, scrivere il nuovo archivio in una chiave distinta e rileggerlo. Solo dopo un confronto riuscito rendere attiva la nuova struttura. Se la scrittura fallisce mantenere leggibili i dati precedenti e mostrare un avviso. Ripetendo la migrazione si devono ottenere gli stessi conteggi. Un archivio storico condiviso rimane etichettato «Su questo dispositivo» finché l’adulto non ne sceglie l’attribuzione. Il reset esplicito deve evitare che una successiva migrazione reintroduca dati cancellati.

**Ordine degli eventi · A3 e A4.** Prima dialogo o campo con focus, poi risposta del gioco, infine scorciatoie della schermata. Centralizzare il controllo di modificatori, composizione, ripetizioni e tasti di attivazione. Un identificatore di sessione invalida i callback precedenti. Per evitare il doppio premio marcare l’esito come acquisito prima di riprodurre animazioni o salvare i progressi. Un’interruzione del salvataggio va segnalata e resa recuperabile.

### 8.2 Offline e piattaforme · A5 e C4

| Canale | Progetto | Prova prima del rilascio |
|---|---|---|
| Browser locale | Conservare l’apertura da index.html e le risorse relative. | Aprire da file senza rete, provare una parola, una scena e il Volo. Verificare il comportamento quando lo storage è indisponibile. |
| PWA e Chromebook | Versionare il nucleo, distinguere «Pronto offline» da «Audio ancora da preparare», pulire solo le cache di Sillabe in Gioco. | Installare la versione precedente, completare una tappa, aggiornare, chiudere tutte le finestre e riaprire offline. Verificare anche la permanenza di una cache di prova estranea all’app. |
| Electron macOS e Windows | Mantenere i salvataggi del profilo durante aggiornamento e riavvio. Tenere separato il controllo aggiornamenti dalla lezione. | Avviare il pacchetto installato, disconnettere, riaprire il processo, controllare tastiera italiana, zoom, stampa e audio. |
| Android | Coordinare tastiera di sistema, pannello interno, tasto Indietro e rotazione. | Con e senza tastiera Bluetooth, passare da verticale a orizzontale durante una parola. Il primo Indietro chiude il pannello attivo, il successivo propone l’uscita. |
| Tutti i canali | Condividere gli stessi identificatori didattici e una lista di contenuti di riferimento. | Eseguire la medesima prova e confrontare esiti e contatori. Nessuna sincronizzazione fra dispositivi è presupposta. |

## 9. Piano di consegna in tre rilasci

Le stime sono relative e riferite a una persona che conosce il progetto. **P** indica una modifica locale con test mirato, **M** un flusso che attraversa più componenti, **G** un intervento su più flussi o archivi. Non rappresentano un calendario. Per ogni riga valgono anche i criteri delle viste e dei giochi con la stessa sigla. Il referente indicato è un ruolo proposto.

### Rilascio A · Proteggere dati e accesso

| Ordine e referente | File principali | Impegno e dipendenze | Rischio da contenere | Verifica per chiudere |
|---|---|---|---|---|
| A1 · Dati e profili, sviluppo | js/avventura/store.js, tasti.js, js/app/02-stato.js, 15-impostazioni.js, 16-eventi.js, 18-unita.js, js/viaggio.js | G · primo intervento | Perdita o duplicazione di progressi preesistenti | T1, T2. Due migrazioni danno gli stessi totali. Tutti gli azzeramenti rispettano l’ambito dichiarato. |
| A2 · Ritmo e calma, sviluppo e accessibilità | js/avventura/tasti.js, motore/scena.js, js/app/15-impostazioni.js | M · A1 per persistenza | Timer nascosto ma ancora attivo | T3. Profilo calmo da Turbo in tre giochi senza scadenza né perdita del ritmo scelto. |
| A3 · Input italiano, interfaccia | js/app/08-livello.js, 16-eventi.js, js/avventura/tasti.js, scene/archetipi.js, scene/proiettore.js, css/tasti.css | G · casi di prova T4 prima del refactoring | Scorciatoie intercettate, doppie lettere, tasti piccoli | T4, T5. Stesso testo su tre modalità. Tasti grandi raggiungibili a 390 px. |
| A4 · Pausa e ritorno, interfaccia | js/app/06-schermate.js, 19-percorsi.js, js/avventura/arcade-core.js, scene/registro.js, motore/a11y.js | G · A3 per precedenza degli eventi | Doppio gestore o focus perso dopo la chiusura | T6. Tre aperture consecutive per motore, nessun salto, comando di origine raggiunto. |
| A5 · Cache e recupero, distribuzione | sw.js, scripts/package-web.js, js/app/03-voce.js | M · A1 per i dati storici | Aggiornamento incompleto o pulizia di risorse estranee | T7. Riavvio offline controllato, messaggio chiaro sui media mancanti, cache estranea conservata. |

**Condizione di uscita.** Bloccare la distribuzione se si perde un dato, se una risposta valida non può essere inserita o se la prova richiede velocità dopo la scelta senza tempo. In caso di regressione mantenere leggibile il formato precedente e disattivare il nuovo componente interessato.

### Rilascio B · Rendere leggibile l’apprendimento

| Ordine e referente | File principali | Impegno e dipendenze | Rischio da contenere | Verifica per chiudere |
|---|---|---|---|---|
| B1 · Nido e sei schede, progettazione e interfaccia | js/avventura/ui.js, js/app/07-home.js, 19-percorsi.js, css/percorsi.css | M · A1, A4 | Inviti duplicati o ripresa errata | T8. Provare profilo nuovo, interrotto e concluso. Il bambino sceglie tra missione e pratica. |
| B2 · Capitoli, storie e contenuti, didattica | js/app/01-dati.js, 05-illustrazioni.js, 07-home.js, 12-esercizi.js, 18-unita.js, js/avventura/percorso.js, attivita.js, js/viaggio.js | G · A3, A4, B1 | Figura o voce rivelano la risposta | T9. Una prova per ogni tipo di stimolo e verifica dell’abilità effettivamente esercitata. |
| B3 · Percorso delle dita, didattica e sviluppo | js/avventura/tasti.js, css/tasti.css, scripts/volo-audit.js | G · A1–A4 | Guida ritirata troppo presto o risultati incomparabili | T10. Tutte le combinazioni, tre prove a tempo reale, ripasso con dati sintetici e completamento senza timer. |
| B4 · Esposizione e richiamo, sviluppo e didattica | js/app/17-tachitoscopio.js, js/avventura/attivita.js, scene/proiettore.js | M · A2–A4 | Impostazioni applicate solo in un ingresso | T11. Quattro attività, due tipi di esposizione, confronto fra laboratorio e scena. |
| B5 · Riepiloghi e docente, interfaccia e dati | js/app/11-risultati.js, 13-stampa.js, 14-trofei.js, 18-unita.js, js/viaggio.js, js/avventura/ui.js, evidenze.js | G · A1, B2–B4 | Somma di risultati non omogenei o report di altro profilo | T12. Confrontare schermata, esportazioni, scheda stampata e archivi del profilo scelto. |

**Condizione di uscita.** Una persona che prepara la lezione deve poter indicare, per ogni voce del riepilogo, quale compito è stato svolto, con quale supporto e da quale profilo. Se manca questo collegamento, mostrare il dato come pratica senza attribuzione didattica.

### Rilascio C · Variare i giochi e validare in classe

| Ordine e referente | File principali | Impegno e dipendenze | Rischio da contenere | Verifica per chiudere |
|---|---|---|---|---|
| C1 · Cinque giochi di riconoscimento, progettazione giochi | js/avventura/scene/ con corsa.js, pesca.js, giardino.js, bolle.js, mercato.js e corrispondenti giochi/ | G · A2–A4, B2 | Movimento distraente o bersagli mobili irraggiungibili | T13. Iniziare dalla Corsa. Estendere agli altri quattro dopo la prova con movimento ridotto. |
| C2 · Costruzione, linguaggio e memoria, progettazione giochi | js/avventura/scene/ con labirinto.js, robot.js, astronave.js, officina.js, proiettore.js | G · B2, B4, C1 per le regole comuni | Ordine ambiguo, pezzi ripetuti persi o aiuto anticipato | T13. Iniziare da Robotto e Fotogramma. Verificare un caso con doppioni e uno con richiamo assistito. |
| C3 · Altre scene e Viaggio, sviluppo e didattica | js/avventura/scene/archetipi.js, eco.js, registro.js, proiettore.js, js/avventura/attivita.js, js/viaggio.js | G · B2, B5, C1 | Una variante altera il modello o assegna premi doppi | T13, T14. Confrontare esito della stessa attività dai due ingressi. Ripetere il ciclo per tutte le famiglie del §6. |
| C4 · Controllo finale, collaudo e scuola | scripts/, Istruzioni.md, README.md, PRIVACY.md, distribuzioni web, desktop e Android | M · A5, B5, C1–C3 | Successo solo in simulazione | T7, T15 e prova in classe. Registrare per ogni piattaforma esito, limite e decisione. |

**Condizione di uscita.** Accettare una variante quando conserva la stessa abilità verificata, ha una versione senza tempo e può essere completata con i metodi di input previsti. Se una variante ostacola la lettura, mantenere il gioco base e riprovare la variante separatamente.

## 10. Piano di verifica

### 10.1 Casi riproducibili

| ID | Preparazione e azione | Risultato atteso |
|---|---|---|
| T1 | Preparare A con risultati storici, B vuoto e un archivio condiviso. Migrare due volte, cambiare profilo e riavviare. | Valori identici fra le migrazioni. Nessuna assegnazione implicita dei dati comuni. |
| T2 | Su copie temporanee, azzerare separatamente premi, unità e progressi. Ripetere con Annulla e salvataggio indisponibile. | Cambiano solo gli ambiti confermati. Il record delle dita sopravvive al reset dei premi. |
| T3 | Selezionare Turbo e poi Profilo calmo. Attendere oltre la durata ordinaria, cambiare finestra e riprendere. | Nessun guadagno o perdita legato al tempo. Uscendo dalla modalità calma si recupera la scelta iniziale. |
| T4 | Scrivere accenti, apostrofi, doppie e spazio. Inviare una ripetizione automatica e due pressioni volontarie. Cancellare una selezione. | Un carattere per pressione fisica, due per la doppia volontaria. La selezione è rispettata. |
| T5 | Percorrere Scrivi in Frasi e Parole, due laboratori con tessere, Telaio, risposta libera e MA/MARE. Cambiare metodo a metà. | Il prefisso resta, la risposta si registra una volta, il comando selezionato resta visibile o raggiungibile. |
| T6 | Aprire, mettere in pausa e chiudere ciascun motore durante una risposta, una transizione e un audio. Ripetere tre volte. | Nessun movimento o passaggio di turno sotto la pausa. Focus coerente e voce interrotta alla chiusura. |
| T7 | Partire da versione installata con dati. Aggiornare, riavviare senza rete, provare un media già usato e uno assente. | Le attività disponibili si aprono, quelle prive di media offrono una scelta utile. Nessun dato perso. |
| T8 | Dal Nido entrare in ciascuna scheda, applicare un filtro, giocare, interrompere e tornare. | Destinazione, filtro, focus, modalità e posizione coerenti. Nessuna falsa missione completata. |
| T9 | Provare figura, parola, suono, sillaba e frase con e senza audio, con CAA e lettore di schermo. | Il bersaglio è comprensibile. Eventuali aiuti o cambi di abilità sono espliciti. |
| T10 | Eseguire 15 × 3 × 5 combinazioni. Poi attendere realmente una scadenza per gioco, fare un errore, chiedere aiuto e finire. | Passaggio all’esito in ogni combinazione. Il ritardo non impedisce di terminare. Il ripasso seleziona i tasti previsti. |
| T11 | Per ciascuna modalità del Proiettore, provare esposizione manuale e numerica, Rivedi, pausa, Salta e uscita. | Durata effettiva conforme all’anteprima oppure rinvio esplicito al laboratorio compatibile. |
| T12 | Preparare cinque prove con risultati noti. Filtrare, esportare, stampare e annullare la stampa. | Totali riconciliati, appartenenza corretta al profilo, nessun testo libero imprevisto. |
| T13 | Per ogni riga del §6 riprodurre tre successi, rifiutare la variante, accettarla al giro seguente e sbagliare. | La variante è facoltativa. Il gesto di recupero è pertinente e la modalità manuale conserva l’obiettivo. |
| T14 | Aprire lo stesso contenuto da Percorsi e dal Viaggio, completarlo e rigiocarlo. | Un esito per prova, modello e contenuto originali riconoscibili, nessuna duplicazione alla chiusura. |
| T15 | Navigare con Tab, Maiusc+Tab, frecce, Invio, Spazio ed Esc. Ripetere con lettore di schermo e tocco. | Tutti i comandi necessari sono identificabili, raggiungibili e attivabili. Il focus esce dal dialogo solo alla chiusura. |

### 10.2 Matrice di collaudo

| Ambiente | Modalità da provare | Priorità | Copertura effettiva attuale |
|---|---|---|---|
| 390 × 760 | Touch a una mano, accenti, rotazione, tastiera ingrandita e audio spento | T3–T6, T10, T15 | Misure automatiche e clic simulati nel Volo. Touch reale aperto. |
| 768 × 1024 | Tablet verticale, tastiera Bluetooth, passaggio al touch, movimento ridotto | T4–T6, T9–T11 | Flussi rapidi del Volo simulati. Tablet e Bluetooth aperti. |
| 1366 × 768 | Solo tastiera, mouse, zoom 100%, profilo nuovo e con progressi | T1–T15 | Volo e controlli mirati del §2 in Electron. Percorso completo da tastiera sola aperto. |
| 1366 × 768 al 200% | Scorrimento, focus, controlli raggiungibili e stato di pausa | T5, T6, T10, T15 | Volo simulato, scorrimento verticale rilevato. Usabilità da osservare. |
| Lettore di schermo | VoiceOver su macOS o iOS, TalkBack su Android, NVDA su Windows | T6, T9, T11, T15 | Da eseguire con tecnologie reali. |
| Sessione senza rete | File locale, PWA installata, desktop impacchettato, Android | T1, T2, T7 | Finestra Electron ricreata con rete web bloccata. Prove degli altri canali aperte. |

**Automazione esistente da conservare.** Eseguire i comandi seguenti con Electron installato correttamente e profili di prova dedicati. Il test volo attuale attraversa le 15 tappe. La matrice incrociata del §2 è una prova separata da incorporare in T10. Aggiungere i test sui dati prima di cambiare gli archivi.

```sh
npm run validate
npm run test:menu
npm run test:avventura
npm run test:avventura:contratto
npm run test:avventura:offline
npm run test:avventura:scene
npm run test:typing
npm run test:volo
npm run test:viaggio:ui
npm run test:layout
npm run test:visual
npm run test:caa
npm run test:smoke
```

Per ogni difetto registrare versione, dispositivo, profilo sintetico, percorso, gesto, esito atteso, osservazione e prova che dovrà impedirne il ritorno. Distinguere gli errori che impediscono il completamento, gli ostacoli risolvibili con aiuto e i problemi di sola presentazione.

## 11. Prova in classe

**Scopo.** Capire se il bambino trova il prossimo passo, riesce a cambiare tipo di tastiera e riconosce le lettere anche quando diminuiscono gli aiuti. Le durate servono all’organizzazione dell’adulto. La sessione può terminare prima, senza penalità.

| Tempo indicativo | Consegna al bambino | Che cosa osservare |
|---|---|---|
| 2 minuti | «Scegli un gioco per imparare i tasti.» | Primo comando scelto, richieste di spiegazione, eventuali passaggi a vuoto. |
| 3 minuti | «Trova F e J. Ora prova con l’altra mano, se vuoi.» | Localizzazione dei tasti e ritorno alla base. Annotare la mano solo se osservata direttamente. |
| 3 minuti | «Scrivi APE. Per la P puoi toccare lo schermo.» | Cambio di input, tasti adiacenti attivati, capacità di correggersi. |
| 2 minuti | «Scegli il ritmo. Puoi fermarti e ripartire.» | Scelta consapevole, comprensione di Pausa e ripresa, eventuale distrazione causata dal bonus. |
| 2 minuti | «Quale lettera vorresti riprovare? Fammi vedere come torni lì.» | Comprensione del risultato e facilità di ritorno. |

**Scheda di osservazione.** Usare un codice temporaneo, dispositivo, modalità, numero di compiti proposti e conclusi, prime risposte autonome, risposte con aiuto, correzioni riuscite, errori di tocco vicino, richieste di pausa, ostacolo descritto e una modifica da provare. Non raccogliere nomi, registrazioni o testo libero del bambino per questo collaudo.

**Lettura dei risultati.** Calcolare i compiti conclusi sui proposti, le prime risposte autonome sulle prove risposte e le correzioni riuscite sui tentativi che richiedevano una correzione. Riportare sempre numeratore e denominatore. Segnare «dato assente» se il denominatore è zero. Confrontare le modalità a parità di compito e aiuto. Se lo stesso ostacolo impedisce di proseguire, correggerlo prima di aumentare la difficoltà. Alla sessione successiva ripetere una prova nota e una nuova con gli stessi tasti.

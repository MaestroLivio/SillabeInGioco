# Sillabe in Gioco · Revisione delle schermate

La revisione segue le 13 sezioni di index.html e le viste generate dagli script. Le tabelle contengono proposte ricavate dall'interfaccia e dal codice. Le prove automatiche e le modifiche già realizzate sono indicate separatamente. Le osservazioni sui bambini sono ipotesi di progetto da verificare in classe.

## Verifica dello spazio negli esercizi · cache 9

Il controllo `npm run test:schermi` misura gli ingombri delle scene, delle scelte, dei comandi e della tastiera. Confronta la posizione delle ultime caselle con la barra dei comandi e il bordo superiore della tastiera nelle frasi. Prova il trascinamento, il ritorno al centro e la riduzione a icona in Corsa, Telaio e Volo delle dita.

Le finestre di prova sono 320×568, 375×667, 390×760, 768×1024, 844×390, 1024×710, 1440×900, 1280×720 con zoom 150% e 1366×768 con zoom 200%. Il test usa Electron con profili temporanei. Nelle finestre più basse la scena si riduce e alcuni elementi decorativi si nascondono. I menu e le liste restano scorrevoli. Sui dispositivi reali controllare la comodità del tocco sui tasti più piccoli.

## Interventi realizzati

- In Percorsi → Frasi e Parole si può attivare **Scrivi** prima di scegliere il contenuto. In Parole, **Tessere e poi tastiera** riapre anche i due laboratori con la tastiera flottante.
- Le scelte testuali della Valle accettano la digitazione e mostrano le corrispondenze. Il Telaio ha una tastiera QWERTY espandibile. Il Proiettore offre i tasti virtuali anche nella risposta libera.
- I due motori di gioco condividono la raccolta dei semi e un bonus di tempismo facoltativo. I risultati didattici usano ancora gli esiti delle prove.
- **Il volo delle dita** compare in Giochi e Allenamento. Le tappe guidano le dita con un disegno, il nome del dito e la lettera. Dalla tappa 12 l'indizio si può richiedere. Il gioco rileva il tasto premuto. La posizione effettiva delle mani va osservata insieme a un adulto.

## Schermate e percorsi

| Schermata | Osservazione estetica e proposta | Funzione da migliorare e prova |
|---|---|---|
| Home · Nido | Missione, eventi e collezioni competono con Continua. Lasciare in alto un solo invito grande e una breve anteprima. | Dopo un'interruzione mostrare la tappa lasciata. Verificare che un tocco riprenda il contenuto giusto. |
| Percorsi | Le sei schede occupano molto spazio in verticale. Rendere distinguibile la scheda attiva anche con una sottolineatura. | Riaprire alla posizione e al pulsante scelti dopo una scena, anche con Tab. |
| Frasi | Le carte raggruppano dieci livelli. Esporre il numero del prossimo livello insieme alle stelle. | Permettere di scegliere una frase già completata e di riscriverla senza azzerare il gruppo. |
| Parole | Le 12 tappe e le 20 parole allungano la pagina. Separare le due raccolte con un indice breve. | Mostrare vicino alla parola se si useranno lettere, sillabe o tastiera. Verificare su una parola in fondo all'elenco. |
| Unità · scheda Percorsi | Le sigle U01–U20 sono utili all'adulto. Dare più spazio al nome e al suono. | Evidenziare il prossimo momento incompleto e consentire la ripetizione del precedente. |
| Viaggio · scheda Percorsi | Indice adulto e sfide condividono la pagina. Raggruppare gli strumenti in una zona secondaria. | Dopo il ripasso tornare all'unità di provenienza con lo stesso profilo. |
| Giochi | Le molte carte hanno pari peso. Mostrare una sola riga di istruzioni e un simbolo per l'azione richiesta. | Mantenere il filtro e il focus al ritorno. Provare Arcade, Viaggio e Suoni ed esercizi. |
| Allenamento | Percorso motorio, ripasso e strumenti occupano la stessa vista. Accostare i due accessi alla scrittura. | Esporre la prossima tappa delle dita e distinguere la pratica libera del Telaio. |
| Avventura · mappa | I mondi contengono più indicatori. Aggiungere una sagoma riconoscibile al luogo corrente. | Offrire un elenco equivalente alla mappa e verificare lo stesso ordine da tastiera. |
| Unità · mappa, scheda e sessione | Le missioni hanno descrizioni estese. Mostrare un'azione per riga e il progresso del capitolo. | Al ritorno da una missione portare il focus sul prossimo passo. Verificare che un ripasso non completi altri momenti. |
| Tachitoscopio · configurazione | Molte opzioni precedono la prima prova. Mostrare un'anteprima e raccogliere i parametri avanzati. | Salvare un preset per profilo e offrire il ripristino dei valori iniziali. |
| Tachitoscopio · sessione | Il fotogramma deve dominare la scena. Stabilizzare la posizione di Mostra e Nascondi. | Durante una pausa oscurare il bersaglio. Verificare la ripresa da esposizione e risposta. |
| Tachitoscopio · riepilogo | Raggruppare gli stimoli per tipo di aiuto con testo e icona. | Ripetere solo quelli da consolidare, mantenendo il riepilogo originario. |
| Livello · frase | Tastiera e caselle si contendono lo spazio. Mantenere visibile la sillaba attiva con zoom alto. | Passare da Scrivi alle tessere e ritorno conservando i pezzi già corretti. |
| Formazione di parole | Separare visivamente il modello dalla risposta del bambino. | Rendere riconoscibili le tre opzioni dopo la composizione e provare anche il rifiuto della digitazione. |
| La prima parola | Usare una linea di progresso distinta per tappa ed esercizio. | Far riascoltare il suono attivo senza cancellare la risposta. Controllare vocali e digrammi. |
| Esercizi | Conservare nella stessa zona consegna, figura e scelte durante i cambi di domanda. | Aggiungere un esempio facoltativo prima di un nuovo tipo di compito senza conteggiarlo. |
| Risultato | Stelle, messaggio e pulsanti hanno più livelli di enfasi. Dare priorità alla parola imparata. | Riascoltare, ripetere o continuare con azioni distinte. Controllare che il premio venga assegnato una volta. |
| Trofei · Medagliere | Distinguere le collezioni dai progressi con titoli e conteggi. | Consentire di tornare dal traguardo all'attività che lo ha generato. |
| Storie illustrate | Le tre scene e i due esercizi allungano la lettura. Numerare le scene e isolare la consegna attiva. | Riascoltare una sola scena mantenendo l'ordine delle parole già posate. |
| Viaggio · profilo, mappa e unità | Tenere il nome del profilo vicino al titolo del percorso. | Cambiare profilo e controllare che mappa, ripassi e record siano separati. |
| Viaggio · ripasso e riepilogo | Rappresentare gli elementi da ripassare con una figura e una parola. | Nel caso vuoto proporre il ritorno alla mappa. Dopo un errore riproporre il singolo stimolo. |
| Viaggio · gioco, ordine, memory e invenzione | Distinguere spazi disponibili e già occupati anche tramite contorno. | Consentire annullamento dell'ultima scelta, navigazione per tasti e ripetizione della consegna. |
| Viaggio · cataloghi giochi e frasi | Uniformare le anteprime al menu Percorsi. | Conservare la selezione durante il passaggio dal catalogo alla prova e ritorno. |
| Docente · apprendimento, unità e ordine | Rendere fisse le intestazioni nelle liste lunghe. | Mostrare l'effetto di un riordino prima di salvarlo. Provare l'annullamento. |
| Docente · parole, frasi e risultati | Differenziare contenuti modificabili e resoconti tramite intestazioni esplicite. | Validare i campi vicino al testo e verificare che l'esportazione sia riferita al profilo selezionato. |

## Scene della Valle

Ogni riga descrive un ulteriore intervento specifico da provare. La raccolta dei semi e la digitazione delle scelte sono già condivise.

| Scena | Estetica | Interazione proposta |
|---|---|---|
| Corsa delle sillabe | Allineare simboli di corsie e pulsanti. | Mostrare l'anteprima della corsia quando si seleziona con le frecce. |
| Pesca | Tenere la sillaba stabile mentre il pesce si muove. | Lanciare l'amo con Invio sulla scelta evidenziata. |
| Prato dei quattro semi | Lasciare visibili i fiori già raccolti. | Riascoltare il suono di un fiore toccandolo a fine giro. |
| Robotto | Mostrare il contorno del pezzo mancante. | Far muovere la parte appena montata e consentire il riascolto del pezzo. |
| Bolle | Evitare sovrapposizioni fra etichette e riflessi. | Accostare le due grafie dopo un errore e riprovare al proprio ritmo. |
| Mercato | Collegare cliente e cesta con lo stesso pittogramma. | Toccare il cliente per ripetere l'ordine senza svuotare la cesta. |
| Rifugio | Dare alle porte forme distinguibili senza colore. | Lasciare una traccia del percorso e consentire un passo indietro. |
| Astronave | Separare chiaramente le parole agganciate al razzo. | Riascoltare la frase parziale prima del decollo. |
| Macchina dei suoni | Evidenziare il gruppo ortografico dentro la parola completa. | Confrontare due suoni con comandi affiancati e poi scegliere. |
| Fotogramma e Proiettore | Stabilizzare le dimensioni tra esposizione e risposta. | Offrire una seconda esposizione richiesta dal bambino e registrarla come aiuto. |
| Eco del Gufo | Visualizzare l'origine del richiamo senza svelare la soluzione. | Ripetere l'eco con una pausa regolabile. |
| Lanterna del Ricordo | Mostrare il numero di stimoli rimasti. | Lasciare scegliere il prossimo elemento del ripasso. |
| Lanterne del Bosco | Evidenziare una sola lanterna sotto il focus. | Ripetere la consegna dopo un tentativo senza cambiare ordine. |
| Treno | Mantenere visibile il vagone da riempire nelle frasi lunghe. | Riascoltare i vagoni in sequenza prima della partenza. |
| Ponte | Differenziare con la trama l'asse mancante. | Provare l'incastro prima di confermare. |
| Tamburo | Sincronizzare i segni con i colpi. | Riprodurre il ritmo battuto e confrontarlo con la sillabazione. |
| Memory | Delineare le coppie già trovate e numerare le posizioni. | Offrire tempo di osservazione regolabile e frecce fra le carte. |
| Telaio | Mantenere il filo e il cursore visibili quando compaiono i tasti. | Riascoltare la parte scritta senza suggerire la successiva. |
| Teatro | Dare maggiore spazio all'illustrazione della scena corrente. | Ripetere una battuta senza ripartire dal primo quadro. |
| Sfida dei quattro giochi | Mostrare quattro simboli con quello attivo in evidenza. | Inserire una pausa facoltativa al cambio di regola. |

## Nuovo percorso e pannelli

| Vista | Estetica | Funzione da verificare o aggiungere |
|---|---|---|
| Dita · mappa | Distinguere le righe della tastiera nei gruppi di tappe. | Aggiungere un ripasso basato sulle lettere più difficili per il profilo. |
| Dita · preparazione | Affiancare la fila di riposo alle mani. | Offrire una prova senza punti prima di Gioca. |
| Pioggia di stelle | Dare più spazio alla traiettoria in orizzontale. | Provare una seconda stella in anteprima nelle ultime tappe. |
| Razzo in gara | Segnalare il traguardo con una bandiera. | Permettere di gareggiare contro il proprio giro precedente. |
| Eco delle lucciole | Separare le sequenze con piccoli gruppi di luce. | Far scegliere la lunghezza della sequenza indipendentemente dal tempo. |
| Dita · pausa e risultato | Indicare il dito allenato insieme al punteggio. | Distinguere il miglior risultato per gioco e ritmo. Oggi il record è per tappa. |
| Diario · fiori e adesivi | Mostrare il nome sotto ogni simbolo. | Riprodurre il suono associato al fiore selezionato. |
| Diario · album e imprese | Affiancare la condizione alla figurina da ottenere. | Aprire il gioco relativo con un solo comando. |
| Diario · ultimi giochi | Separare data, attività e aiuti. | Filtrare per unità e offrire il ritorno al gioco. |
| Pausa e fine della scena | Allineare Riprendi ed Esci fra i due motori. | Verificare il focus al ritorno e il blocco degli input sotto la finestra. |
| Strumenti, aiuto e impostazioni | Separare i comandi del bambino dalle opzioni dell'adulto. | Aggiungere anteprima di zoom, contrasto e voce prima del salvataggio. |
| Stampa | Mostrare un'anteprima con margini e numero di pagine. | Verificare che l'esercizio resti aperto dopo l'annullamento della stampa. |

## Ordine di lavoro suggerito

1. **Accesso alla prova.** Testare con tastiera sola e su tablet reale gli ingressi, la pausa e il ritorno. Prima priorità a eventuali comandi coperti o irraggiungibili.
2. **Apprendimento.** Osservare una prova su F e J, una sulle sillabe e una frase. Annotare richieste di aiuto e correzioni, senza registrare la digitazione libera.
3. **Varietà.** Provare una variazione per gioco. Mantenere quelle che aiutano a riconoscere, comporre o richiamare una parola anche in assenza del bonus.

Il collaudo automatico in Electron copre 10 ingressi arcade e le 15 tappe con input misto. Le misure a 390 e 1024 px riguardano il nuovo gioco. Restano da verificare dispositivi touch reali, lettori di schermo e l'efficacia delle consegne in classe.

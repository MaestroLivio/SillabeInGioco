# Unità di apprendimento

Il percorso unico di Sillabe in Gioco: **6 fasi, 20 unità (U01–U20), 9 abilità,
7 momenti**. Riunisce i percorsi esistenti (Viaggio delle sillabe, La prima
parola, laboratorio parole, 40 livelli delle frasi, storie, Suoni difficili,
Tachitoscopio) in un curricolo organico.

> Le soglie e gli sblocchi sono regole di gioco, non una valutazione clinica.
> Tutto è locale: nessun account, nessun dato inviato.

## Come funziona

- La home mostra in cima **Il mio percorso** con la fase, l'unità corrente e il
  momento successivo. Sotto, la sezione **Strumenti e allenamento libero**
  raccoglie gli accessi liberi già esistenti.
- **Continua** riapre l'unità e il momento in cui il bambino si è fermato.
- La **mappa** mostra le 6 fasi e le 20 unità. Ogni unità si apre quando la
  precedente è solida; l'insegnante può aprirle prima dal pannello
  «Per l'insegnante» nella mappa.
- La **scheda dell'unità** dice sempre: che cosa si impara, che cosa serve
  prima, quali contenuti usa, quali momenti contiene, quali abilità sviluppa,
  come si raggiunge la padronanza e qual è l'unità successiva.
- La **sessione** segue i momenti dell'unità: Ascolto, Riconosco, Costruisco,
  Leggo, Occhio veloce, Scrivo, Verifica. Ogni momento si può riaprire.

## Scene del motore e Prova del Capitolo (Fase 3)

Ogni momento di ogni unità ha almeno una scena compatibile nel registro
`AvventuraScene` (Eco, Lanterna, Treno, Ponte, Tamburo, Memory, Telaio,
Proiettore, Teatro, Sfida, Lanterna del Ricordo). La scheda unità apre una
scena per ogni missione; il momento **Verifica** apre la **Prova del Capitolo**:
una Sfida di 8 prove che attraversa i momenti obbligatori e registra le
evidenze tramite `AvventuraEvidenze`. Le attività storiche restano come indice
per l'adulto con il pulsante «Gioca nella Valle».

## Le sei fasi

| Fase | Nome | Unità |
| --- | --- | --- |
| A | Ascoltare | U01–U02 |
| B | Sillabe aperte | U03–U05 |
| C | Suoni che cambiano | U06–U10 |
| D | Forma della parola | U11–U13 |
| E | La frase | U14–U17 |
| F | Padronanza | U18–U20 |

## Le nove abilità

**AS** Ascolto e discriminazione fonologica · **ME** Memoria fonologica e
posizione · **GR** Grafema e suono · **SI** Sillaba · **PA** Parola · **FR**
Frase · **VE** Riconoscimento visivo rapido · **SC** Scrittura · **PR**
Produzione e comprensione.

Il cruscotto **Le mie abilità** (dalla home o dalla mappa) somma l'evidenza di
tutte le unità, mostra da quali unità arriva e si può stampare o esportare in
CSV.

## Tachistoscopio e Suoni difficili

- **Occhio veloce** è il momento 5 di ogni unità: usa lo stesso Tachitoscopio,
  con le stesse regole di sicurezza (nessun lampeggio, esposizione manuale
  iniziale, risposta senza scadenza, nessun punteggio di velocità), ma con il
  preset e le parole dell'unità. Le prove alimentano l'abilità **VE**.
- La modalità libera del Tachitoscopio resta invariata e ora usa anche le
  parole del Viaggio (con sillabazione e immagine) oltre alle 20 parole del
  laboratorio.
- Le **20 schede dei suoni difficili** sono distribuite in U06–U10. Ognuna ha
  la sua **frase bersaglio** con la parola difficile, dentro il momento
  «Scrivo» e «Leggo». Il quiz libero resta negli strumenti.

## Padronanza e ripasso

Un'unità è **solida** quando, nei momenti obbligatori (★):

- ci sono almeno 8 risposte corrette e almeno 2 tentativi per ogni abilità;
- il punteggio complessivo è ≥ soglia (80%, regolabile 50–100%);
- gli aiuti sono ≤ 35% dei tentativi;
- le sessioni sono almeno 2 in giorni diversi;
- ogni abilità ha almeno una risposta corretta senza aiuto;
- il momento «Leggo» ha almeno una frase letta correttamente (dove previsto).

Un'unità solida torna «da rivedere» dopo 7 giorni, poi 14 e 30.

## Dati locali e migrazione

I progressi vivono in `sillabe.units.v1`, per profilo. Al primo avvio i dati
esistenti vengono copiati (mai cancellati) verso le unità:

- `progress.levels` → U14–U17;
- `progress.words` → U19 e unità collegate;
- `progress.syll` → U01–U11;
- store del Viaggio → mappa famiglia → unità;
- `sillabe.tachitoscopio.v1` → U20 (abilità VE).

## Controlli

- `node scripts/validate-unita.js` controlla mappa, copertura completa
  (136 unità Viaggio, 40 livelli, 4 storie, 20 schede suono, 20 parole
  laboratorio), prerequisiti, preset e frasi bersaglio.
- Il file dati è `js/unita-apprendimento.js`; la logica è in
  `js/app/18-unita.js`.

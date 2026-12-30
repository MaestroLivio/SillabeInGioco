# Informativa sulla privacy · Sillabe in Gioco

**Ultimo aggiornamento:** 30 dicembre 2026
**Versione applicazione:** 2.18.0
**Titolare:** Livio Luppino

## In sintesi

L’app conserva sul dispositivo profili, preferenze, materiali personalizzati e progressi. Per variare gli esercizi facoltativi usa le prove recenti e salva un contatore locale per gioco e unità. Le pagine della storia sono preregistrate e il loro ascolto non richiede il microfono. Non richiede un account online. Chi usa lo stesso dispositivo e lo stesso archivio può accedere ai dati dei profili.

La versione web e l’app Android scaricano l’interfaccia e le risorse dal sito che le ospita. Il browser può conservarle per l’uso offline. L’app desktop può contattare GitHub per verificare gli aggiornamenti. I risultati didattici non fanno parte di queste richieste.

## Controllo aggiornamenti

La versione desktop (macOS, Windows, Linux) può avvisare quando esce una versione nuova.
Per farlo scarica un piccolo file di testo — `aggiornamento.json` — dall'indirizzo
pubblico del progetto su GitHub, poi chiede all'utente se vuole aggiornare.

| Aspetto | Comportamento |
|---|---|
| Cosa viene inviato | Solo la richiesta del file. Nessun identificativo, nessun dato di gioco, nessun dato del bambino |
| Quando | All'avvio, una volta sola, dopo 2,5 secondi; oppure quando l'utente preme «Controlla adesso» |
| Dove va | `github.com` e i server degli allegati di GitHub (`release-assets.githubusercontent.com`) |
| Si può disattivare | Sì, dalle impostazioni: «Avvisami delle nuove versioni» |
| Se non c'è rete | Il controllo fallisce in silenzio, senza messaggi. L'app funziona normalmente |
| Chi lo riceve | GitHub, che come qualsiasi sito registra l'indirizzo IP della richiesta nei propri log |
| Se si accetta il download | Si scarica il pacchetto solo dopo un click esplicito; il file viene verificato con l'impronta SHA-256 pubblicata prima di essere aperto |

Nella versione **web e ChromeOS** il controllo non esiste: gli aggiornamenti li gestisce il
browser o il sistema che ospita l'app.

## Immagini e asset

Le illustrazioni sono incluse nel pacchetto desktop. Nella versione web le risorse vengono richieste al sito dell’app e possono essere salvate nella cache locale.

## Quali dati vengono trattati

L'app salva **solo sul dispositivo** i dati indicati nella tabella.

| Dato | Dove | Perché | Chi può vederlo |
|---|---|---|---|
| Progressi di gioco (livelli completati, stelle, errori, tempi, trofei) | `localStorage` del browser o cartella dati dell'app | Mostrare avanzamento, statistiche e trofei | Solo chi usa quel dispositivo |
| Impostazioni (dimensione testo, velocità e volume voce, tema, suoni, maiuscolo, lettura parole, esercizio scelto, configurazione del Tachitoscopio) | `localStorage` del browser o cartella dati dell'app | Ricordare le preferenze di accessibilità | Solo chi usa quel dispositivo |
| Progressi del Tachitoscopio (sessioni, prove, risposte autonome, miglior risultato descrittivo) | `localStorage` del browser o cartella dati dell'app | Mostrare un riepilogo non diagnostico e conservare le impostazioni scelte | Solo chi usa quel dispositivo |
| Profili del «Viaggio delle sillabe», progressi per competenza, percorsi personalizzati, immagini/audio aggiunti dal docente | `localStorage` del browser o cartella dati dell'app | Conservare il percorso individuale e i materiali caricati | Solo chi usa quel dispositivo |
| Posizione, dimensione e stato della finestra desktop | File `window-state.json` nella cartella dati dell'app | Riaprire la finestra come l'utente l'aveva lasciata | Solo chi usa quel dispositivo |
| Volo delle dita | Archivio locale distinto per profilo | Ripresa, ritmo, record, campioni di dieci risposte e conteggi per tasto delle ultime due sessioni | Chi usa questo archivio |
| Registro delle prove | Ultimi 400 esiti per profilo | Data, attività, unità, abilità, aiuto, tentativi e, quando disponibili, modello e identificatore dell’esercizio | Chi usa questo archivio |

Il nome scelto per il profilo resta sul dispositivo. Il percorso di dattilografia conserva conteggi aggregati e non registra il testo libero, una cronologia delle pressioni o immagini delle mani. La stampa e il CSV possono contenere il nome del profilo. Le copie esportate restano dove l’utente decide di salvarle.

## Cosa NON viene fatto

- Nessuna trasmissione automatica dei progressi didattici.

- Nessun servizio di analytics (Google Analytics, Firebase, Sentry, ecc.).
- Nessuna pubblicità, nessun SDK pubblicitario, nessun profilo pubblicitario.
- Nessun cookie di tracciamento (l'app non usa cookie).
- Nessuna geolocalizzazione, nessun accesso a microfono o camera.
- Nessuna sincronizzazione cloud e nessun backup remoto.

## Voce e audio

La lettura ad alta voce usa **file audio preregistrati**, inclusi nel pacchetto
dell'applicazione: 380 sillabe (con le varianti di sillaba), 40 frasi, 677 parole,
313 frasi del viaggio e 44 battute dell'interfaccia (1.454 clip nel manifest audio,
più 152 clip del viaggio e 30 fonemi).
Sono file statici, letti da disco o dal service worker: nessun testo viene inviato a
un motore di sintesi e nessun dato esce dal dispositivo.

L'app **non usa la Web Speech API** (`speechSynthesis`) né altre voci di sistema. Se un
file audio non è disponibile, mostra un avviso e resta in silenzio: nessun testo viene
passato a un servizio di sintesi locale o cloud.

I file audio sono generati in fase di sviluppo con una voce neurale italiana e non
contengono dati dell'utente.

## Minori

Per l’uso condiviso si consiglia un soprannome per ciascun profilo. Prima di stampare o esportare, verificare il profilo selezionato e il periodo. Custodire separatamente le copie prodotte.

## Dati salvati localmente: come cancellarli

- **Web / PWA:** impostazioni del browser → dati dei siti → elimina i dati del sito.
- **App desktop:** menu *Aiuto → Apri la cartella dei dati*, poi elimina la cartella.
- **Nell’app** il comando dei Trofei riguarda il laboratorio condiviso. L’azzeramento dei premi della Valle riguarda semi, fiori, adesivi e diario del profilo attivo. Entrambi conservano i record delle dita.
- La cancellazione completa dei dati del sito o della cartella dati dell’app coinvolge tutti i profili locali. I file esportati si eliminano separatamente.

## Permessi richiesti

| Piattaforma | Permessi | Motivo |
|---|---|---|
| Web / PWA | Nessuno (solo storage locale) | Salvare i progressi |
| Estensione ChromeOS | `storage` | Salvare i progressi |
| App desktop | Accesso alla rete per gli aggiornamenti facoltativi | Controllare le nuove versioni |

## Sicurezza

L'app desktop usa un contesto isolato (`contextIsolation`), sandbox del renderer,
`nodeIntegration` disattivato, blocco della navigazione verso siti esterni e una
Content Security Policy restrittiva. Non esegue codice remoto.

## Modifiche

Eventuali modifiche a questa informativa saranno pubblicate in questo file e riportate
nel `CHANGELOG.md`. Poiché l'app non raccoglie dati, non sono previste modifiche
sostanziali al trattamento.

## Contatti

Per domande sulla privacy: aprire una issue sul repository GitHub del progetto
(`MaestroLivio/SillabeInGioco`).

---

*Sillabe in Gioco è distribuita con licenza CC BY 4.0. È uno strumento didattico di supporto:
non sostituisce la valutazione di un logopedista, di un neuropsichiatra infantile o di un
insegnante specializzato.*

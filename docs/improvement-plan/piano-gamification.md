# Piano di miglioramento — Sillabe in Gioco · Avventura
## Gamification, giochi arcade contestuali e ristrutturazione dell’esperienza per l’infanzia

**Prodotto:** Sillabe in Gioco · **baseline:** `v2.15.0` (24 dicembre 2026)  
**Stato:** proposta di pianificazione; nessuna modifica applicativa autorizzata.  
**Documento di origine:** [prompt-piano-gamification.md](prompt-piano-gamification.md)  
**Obiettivo:** trasformare l’app in un mondo giocoso e animato — *Lino e la Valle delle Sillabe* — mantenendo intatti voce unica, contenuti didattici verificati, offline, privacy e accessibilità. I giochi arcade sono **palestre contestuali** costruite sui contenuti dell’unità che il bambino sta apprendendo in quel momento, non un’appendice.

> Questo documento è un piano di prodotto, design e tecnica. Non è una validazione pedagogica o clinica. Le regole di gioco, i badge e la difficoltà adattiva sono strumenti di motivazione e regolazione, non valutazioni diagnostiche. Tutto ciò che è già presente nella baseline `v2.15.0` è indicato come **Esistente**; le proposte sono marcate **Proposta**.

---

## Indice

1. [Ricognizione e diagnosi dell’esperienza attuale](#1-ricognizione-e-diagnosi-dellesperienza-attuale)
2. [Visione, narrativa e mondi](#2-visione-narrativa-e-mondi)
3. [Architettura di gamification etica](#3-architettura-di-gamification-etica)
4. [Ristrutturazione delle interfacce](#4-ristrutturazione-delle-interfacce)
5. [Giochi arcade contestuali](#5-giochi-arcade-contestuali)
6. [Sprite, animazioni e grafiche dinamiche](#6-sprite-animazioni-e-grafiche-dinamiche)
7. [Suoni, musica e feedback](#7-suoni-musica-e-feedback)
8. [Accessibilità, inclusività e sicurezza](#8-accessibilità-inclusività-e-sicurezza)
9. [Architettura tecnica e piano dei file](#9-architettura-tecnica-e-piano-dei-file)
10. [Roadmap, priorità e criteri di accettazione](#10-roadmap-priorità-e-criteri-di-accettazione)
11. [Materiali pronti per lo sviluppo](#11-materiali-pronti-per-lo-sviluppo)
12. [Checklist finale](#12-checklist-finale)

---

## 1. Ricognizione e diagnosi dell’esperienza attuale

### 1.1 Architettura e mappa dei file (Esistente)

| Area | File | Ruolo |
| --- | --- | --- |
| Shell | `index.html` (696 righe) | Un’unica pagina con 11 `<section id="screen-*">`, CSP stretta, CSS `app.css` + `viaggio.css`, nessun framework |
| Stile | `css/app.css` (1.660 righe), `css/viaggio.css` (565 righe) | Token CSS, temi giorno/notte/prato/mare, animazioni, layout, HUD, tastiera flottante |
| Stato | `js/app/02-stato.js` | `STORE_KEY = "sillabe.progress.v2"`; `progress` (`levels`, `exercises{sessions,best}`, `listens`, `lastLevel`, `lastStep`), `toast()`, `announce()` |
| Voce | `js/app/03-voce.js`, `js/fonemi.js`, `js/viaggio-clips.js` | `speak()`, `speakSyllables()`, `speakSequence()`, `speakSentence()`; varianti SA/SO/SI/ZIO; fonemi; clip del viaggio |
| Suoni UI | `js/app/04-suoni.js` | `fx(name)` con Web Audio: `place`, `wrong`, `hint`, `win`, `click`, `sparkle`, `whoosh`, `whoosh-back` |
| Grafica | `js/app/05-illustrazioni.js`, `illustrations/` | `illustrationFile(level)` → `illustrations/NN.png`, fallback SVG; 40 scene frase, parole illustrate, 1280×720 |
| Navigazione | `js/app/06-schermate.js` | `SCREENS = ["home","words","syll","level","exercises","results","trophies","viaggio","stories","tachy","unita"]`; `showScreen()` con direzione avanti/indietro |
| Home | `js/app/07-home.js` | `renderHome()`, `continueLastStep()`, `setLastStep()`, `renderSyllPathCard()`, `STORYBOOKS` |
| Livello | `js/app/08-livello.js` | Drag & drop, tap-tap, tastiera, scrittura, slider dimensione, `startDrag`, `setMascot` |
| Aiuti | `js/app/10-aiuti.js` | `giveHint()`, `resetLevel()`, `finishLevel()`, `mascotSVG(pose)`, `paintMascots()`, `confetti(stars)`, `flyTile()`, `microBurst()` |
| Esercizi | `js/app/12-esercizi.js` | `QUIZ_LEN = 8`, `buildQuiz()`, `buildSoundQuiz()`, `renderQuestion()`, `answerQuiz()`, `finishQuiz()` |
| Trofei | `js/app/14-trofei.js` | 8 trofei (`TROPHIES`) basati su `progress` |
| Impostazioni | `js/app/15-impostazioni.js` | `settings`: `fontScale`, `rate`, `volume`, `fonemeGap`, `allCaps`, `readWords`, `theme` (`day/night/prato/mare`), `soundOn`, `autoRead`, `reduceMotion`, `focusMode`, `exercise`; `openSheet()` |
| Tachitoscopio | `js/app/17-tachitoscopio.js` | 4 attività, 3 preset, esposizione manuale, nessun countdown |
| Unità | `js/app/18-unita.js`, `js/unita-apprendimento.js` | `renderUnita()`, `unitaSillabe()`, `unitaParole()`, `tutteLeSillabe()`, `giochiDiUnita()`, `apriGiocoUnita()`, `onGiocoFine()`; mappa `FASI`, `MOMENTI`, `ABILITA`, `SCHEDE_SUONO`, `MAPPA_FAMIGLIE` |
| Viaggio | `js/viaggio.js` (2.628 righe), `js/viaggio-dati.js` (2.608 righe) | Store `sillabe.viaggio.v1` (profili, progressi, config con `pin`, `alternative`, `soglia`, `riduciStimoli`, `semplificato`, `audioLento`, `percorso`), `GIOCHI` (7), `startGame(gameId, opts)`, `startExercise()`, `renderGiochi()` |
| Offline | `sw.js` | `CACHE = "sillabe-v2.15.0-3"`, precache asset e 30 fonemi, cache-first solo per `/audio/*.mp3` |

### 1.2 Cosa c’è già di giocoso (Esistente da conservare)

- **Orsetto Lino** disegnato in SVG (`mascotSVG`), due pose (saluto e festa), `bob` in home; è un personaggio originale, non un’emoji di sistema.
- **Feedback fisici**: tessera che vola nella casella (`flyTile`), scintille (`microBurst`), coriandoli (`confetti`), shake su errore, pop su completamento, transizione direzionale tra schermate.
- **Suoni Web Audio** già presenti e spenti con un interruttore (`settings.soundOn`).
- **Ambienti visivi**: cielo con sole, nuvole, mongolfiera e lettere (`skydecor`), temi giorno/notte/prato/mare, `focusMode`, `reduceMotion`.
- **Sette giochi del Viaggio** già collegati ai modelli di esercizio (`mercato`, `bosco`, `trenino`, `pesca`, `ponte`, `detective`, `famiglie`) e agganciati alle unità con `giochiDiUnita()`.
- **Accessibilità di base**: focus visibile, target generosi, supporto tastiera, slider dimensione, `prefers-reduced-motion`, font scale, tutto maiuscolo, pannello docente con PIN.
- **Contenuti ricchi**: 136 unità del Viaggio, 469 parole illustrate, 313 frasi, 20 schede suoni difficili, 40 livelli frase, 20 parole laboratorio, 4 storie, 30 fonemi, 1.454 clip vocali.

### 1.3 Problemi di esperienza (diagnosi)

| # | Problema | Evidenza nella baseline | Conseguenza per il bambino |
| --- | --- | --- | --- |
| P1 | **Troppe porte d’ingresso** | Home con menu a fisarmonica (Frasi, La prima parola, Formazione parole, Viaggio, Giochi, Strumenti, Tachitoscopio) + scheda Percorso in cima | Non sa dove andare; l’adulto deve spiegare ogni volta |
| P2 | **Mondo solo accennato** | `skydecor` sta dietro tutte le schermate; ogni schermata è una card su sfondo cielo | Nessun senso di luogo, di viaggio o di arrivo |
| P3 | **Giochi = esercizi travestiti** | `startGame()` monta `V.exercises` generati e mostra la stessa UI dei quiz; 7 giochi con etichette diverse ma loop simili | La novità si esaurisce in un round; poco movimento, poca sorpresa |
| P4 | **Arcade assente** | Nessuna meccanica a scorrimento, fisica, mira, ritmo, labirinto, accoppiamento immagine-parola in tempo reale | Manca il coinvolgimento sensomotorio tipico 5–9 anni |
| P5 | **Ripetitività visiva** | Quasi tutte le schermate usano la stessa card bianca, lo stesso bottone, gli stessi colori pastello | Le schermate si assomigliano; i momenti della giornata non si distinguono |
| P6 | **Sprite statici** | Solo Lino (2 pose) e qualche emoji; nessun compagno, nessun nemico gentile, nessun oggetto animato | Poca relazione affettiva, poco «vorrei vedere cosa succede» |
| P7 | **Animazioni concentrate sul feedback** | `fadeIn`, `fadeUp`, `bob`, confetti, shake; niente idle, camminata, sguardo, attesa, ambientazioni | Il movimento è premio raro, non linguaggio |
| P8 | **HUD e sessione dei 7 momenti poco leggibili** | `renderUnita()` mostra elenco momenti e giochi; il momento in corso non ha una cornice spaziale | Il bambino non percepisce «dove sono» nel percorso |
| P9 | **Competenze e progressi sparsi** | 4 store (`sillabe.progress.v2`, `sillabe.viaggio.v1`, `sillabe.units.v1`, Tachitoscopio) | Difficile capire cosa è stato fatto; difficile riprendere |
| P10 | **Motivazione estrinseca limitata** | 8 trofei solo sulla home/40 livelli; nessun traguardo intermedio, nessuna collezione | Dopo le prime stelle l’interesse cala |
| P11 | **Accessibilità forte ma non «giocosa»** | `reduceMotion`, `focusMode`, temi, font scale sono opzioni nascoste nelle impostazioni | Chi ne ha bisogno non le trova; i giochi non nascono già accessibili |
| P12 | **Puntatori e feedback touch generici** | `grab`/`grabbing` solo sulle tessere; nessun cursore contestuale, nessuna scia, nessun feedback di «presa» | Il mouse/dito non «parla» |

### 1.4 Tabella momento didattico → attività attuale → potenziale arcade

| Momento (`js/unita-apprendimento.js`) | Abilità | Attività attuale (Esistente) | Giochi del Viaggio collegati | Potenziale arcade (Proposta) |
| --- | --- | --- | --- | --- |
| **1 · Ascolto** | AS, GR | `speak()` della sillaba/parola, scelta multipla in alcuni esercizi | `pesca`, `bosco` | *Pesca delle sillabe*, *Bolle d’ascolto* |
| **2 · Riconosco** | AS, ME, GR | Quiz 4 alternative, `buildQuiz()`, `mod-ascolta`, `mod-prima-sillaba` | `mercato`, `bosco`, `famiglie` | *Corsa delle sillabe*, *Giardino dei suoni* |
| **3 · Costruisco** | SI, PA, ME | Trascinamento tessere in caselle, scrittura | `trenino`, `famiglie` | *Robot componi-parola*, *Trenino arcade a catena* |
| **4 · Leggo** | PA, FR, PR | Lettura frase scandita, completamento | `ponte`, `detective` | *Astronave delle frasi*, *Labirinto di Lino* |
| **5 · Occhio veloce** | VE, PA, SI | Tachitoscopio (esposizione manuale) | — | *Fotogramma arcade* (memory-lampo gentile, senza cronometro) |
| **6 · Scrivo** | SC, GR | Tastiera flottante `08-livello.js`, dettato | — | *Lavagna magica* (scrittura con scie e timbri) |
| **7 · Verifica** | tutte | Quiz, riepilogo, padronanza | tutti | *Sfida del mondo* (round misto, senza penalità) |

---

## 2. Visione, narrativa e mondi

### 2.1 La metafora: Lino e la Valle delle Sillabe

**Proposta.** L’app diventa la **Valle delle Sillabe**, un luogo in cui le parole crescono come fiori e gli oggetti prendono forma quando qualcuno li legge bene. Lino, l’orsetto già protagonista della home, accompagna il bambino lungo un cammino di **6 mondi**, esattamente sovrapposti alle **6 fasi** di `js/unita-apprendimento.js`:

| Fase | Mondo | Unità | Tema visivo | Clima | Colore guida |
| --- | --- | --- | --- | --- | --- |
| A | **La Radura dei Suoni** | U01–U02 | Prato all’alba, api che portano lettere, bolle di voce | Ascoltare, meraviglia | Giallo miele `#FFC83D` |
| B | **Il Prato delle Sillabe** | U03–U05 | Colline verdi, fiori-sillaba che sbocciano a gruppi, farfalle | Costruire, prima esplorazione | Verde prato `#58B368` |
| C | **Il Bosco dei Suoni che Cambiano** | U06–U10 | Bosco autunnale con sentieri biforcuti, lucciole C/G, frutti CQU | Sorpresa, trasformazione | Arancio foglia `#F28C28` |
| D | **L’Officina delle Forme** | U11–U13 | Bottega di ingranaggi e zattere, ponti di corda, trappole buffe | Precisione, ingegno | Blu ottanio `#2E8B94` |
| E | **Il Villaggio delle Frasi** | U14–U17 | Villaggio di case-parola, piazze, vagoni, corde di parole | Raccontare, unire | Viola lavanda `#8E6FD8` |
| F | **Il Castello della Padronanza** | U18–U20 | Castello-biblioteca con stendardi, giardini di storie, fuochi d’artificio gentili | Festa, autonomia | Rosa corallo `#E86A7A` |

**Regole narrative** (Proposta):

1. **La storia non introduce contenuti didattici nuovi**: nomi, luoghi e frasi di cornice usano solo parole presenti negli archivi (`js/viaggio-dati.js`, `01-dati.js`) o parole funzionali neutre (Lino, Val di Sillabe, ecc.).
2. **Lino non è un insegnante**: è un compagno. Non dice «hai sbagliato»; dice «riprovo con te» e indica la tessera o fa riascoltare la voce.
3. **I mondi si aprono camminando**: ogni unità completata aggiunge un pezzo di sentiero, un fiore, una luce o un abitante; il mondo cresce visivamente con i progressi reali.
4. **Nessun cattivo**: gli ostacoli sono buffi (nebbia che confonde, procione che mescola le tessere) e non puniscono mai in modo definitivo.
5. **Ritorno alla didattica**: ogni gioco arcade ha un bottone «Torna all’unità» e al termine propone il momento successivo.

### 2.2 Personaggi e sprite compagni (Proposta)

| Personaggio | Ruolo | Dove | Carattere |
| --- | --- | --- | --- |
| **Lino** (orso) | Protagonista e guida | Ogni schermata | Curioso, calmo, incoraggia; mai severo |
| **Gufo Maestro** | Compagno dell’ascolto | Radura dei Suoni, Bosco | Gira la testa, chiude gli occhi per ascoltare, porta occhiali tondi |
| **Coniglietta Pippo** | Compagna del movimento | Prato, Corsa delle sillabe | Salta, nasconde le orecchie quando c’è rumore |
| **Volpe Fiamma** | Compagna dell’ingegno | Officina, Robot componi-parola | Coda a pennello, costruisce ingranaggi |
| **Ranocchia Rina** | Compagna delle frasi | Villaggio, Astronave | Salta sui vagoni, gracida quando la frase è completa |
| **Riccio Pungo** | Guardiano gentile del ripasso | Capsula del ripasso | Si appallottola, rotola, porta semi di ripasso |
| **Nebbia Blu** | Ostacolo buffo | Bosco, Officina | Nuvola che copre una tessera, si dirada con un aiuto |

### 2.3 Storyboard descrittivo (Proposta)

| # | Momento | Cosa vede il bambino | Cosa impara a fare |
| --- | --- | --- | --- |
| S1 | **Primo avvio** | Lino si sveglia in una radura; tre bolle con suoni; un fiore sboccia quando tocca «Inizia» | Capire che toccare/trascinare fa succedere qualcosa |
| S2 | **Home/Nido** | Lino al centro del prato, mongolfiera ferma, panorama del mondo corrente, un solo grande «Continua» | Riprendere da dove era |
| S3 | **Apertura unità** | La radura si avvicina, il sentiero si illumina, il momento corrente è una pietra colorata; bussola con i 7 momenti | Orientarsi dentro l’unità |
| S4 | **Gioco arcade** | Cornice del mondo, personaggio compagno che introduce il gioco, HUD minimo (round, semi), nessun timer visibile se non scelto | Giocare con i contenuti appena visti |
| S5 | **Verifica / festa** | Lino danza, firefly a forma di sillaba, stelle che si posano su un fiore; nuova tessera nel diario | Festeggiare e vedere cosa ha imparato |
| S6 | **Ripasso** | Riccio Pungo rotola con una «capsula» che contiene le parole più fragili; un gioco breve di 3 round | Riprendere senza ansia |

---

## 3. Architettura di gamification etica

### 3.1 Loop di gioco

**Curiosità → Sfida breve → Feedback immediato → Ricompensa → Progressione → Ritorno alla didattica**

1. **Curiosità**: Lino/compagno propone un’attività in una frase breve; il mondo mostra qualcosa di nuovo (un fiore chiuso, una luce).
2. **Sfida breve**: 45–90 secondi o 5–8 round; sempre interrompibile; nessun timer obbligatorio.
3. **Feedback immediato**: effetto sonoro + sprite che reagisce + frase vocale esistente o cue; mai solo colore.
4. **Ricompensa**: stella di gioco (diversa dalla stella del livello), seme/collezionabile, nuovo pezzo di scenario; le stelle didattiche restano quelle di `progress.levels`.
5. **Progressione**: sentiero del mondo, diario, badge gentili; i dati confluiscono nella padronanza dell’unità (`sillabe.units.v1`).
6. **Ritorno**: dopo ogni gioco compare «Cosa hai allenato» (abilità + sillabe/parole) e il pulsante per il momento successivo o per ripetere.

### 3.2 Ricompense e collezionabili (Proposta)

| Elemento | Cosa è | Come si ottiene | Dove si vede | Note etiche |
| --- | --- | --- | --- | --- |
| **Stelle** (Esistente) | 1–3 per livello frase | `progress.levels[id].stars` | 40 livelli, trofei | Restano invariate |
| **Semi di Lino** | Valuta morbida | Ogni gioco/sessione completata, anche con errori | Borsa nella home, banca dei semi | Nessun acquisto, nessun uso obbligatorio |
| **Fiori-sillaba** | Collezionabili | Prima volta che una sillaba dell’unità è riconosciuta/letta correttamente | Giardino del mondo, diario | 1 per sillaba; cresce in 3 stadi |
| **Adesivi del diario** | Badge illustrati | Traguardi gentili (primo gioco, 5 giochi, mondo completato, nessun aiuto, ascolto attento) | Diario di viaggio | Nessuna serie da non interrompere |
| **Compagni** | Sblocco sprite | Completamento di un mondo o di un momento | Accompagnano Lino in home | Solo visivo, nessun vantaggio |
| **Capsula del ripasso** | Missione di 3 round | Contiene 2–3 contenuti fragili (errori/aiuti recenti), generata da `unitaRec()` e `progressi` | Proposta in home | Mai obbligatoria, scade e si rigenera |
| **Missione del giorno** | 1 micro-obiettivo | «Ascolta 3 sillabe», «Gioca 1 round» | Home | Solo 1 al giorno, senza streak punitiva |

**Non ci sono**: vite perse, game over definitivo, timer obbligatori, classifiche tra bambini, streak con penalità, loot box, acquisti, pubblicità, notifiche push.

### 3.3 Difficoltà adattiva (Proposta)

Parametri: `round` (5–8), `alternative` (2–4 distrattori), `velocita` (solo se il bambino sceglie la modalità a tempo), `aiuti` (nessuno / evidenzia / mostra soluzione), `ripasso` (quota di contenuti già padroneggiati).

Regola di aggiustamento (per singola sessione, non per bambino in modo permanente):

| Segnale nella sessione | Aggiustamento |
| --- | --- |
| Precisione ≥ 80% e aiuti = 0 nei primi 3 round | +1 alternativa o +1 round, oppure introduci il «livello 2» del gioco |
| 1–2 errori/aiuti | Nessun cambio, Lino dà un suggerimento visivo |
| Precisione < 50% o ≥ 3 aiuti | −1 alternativa, più tempo (o modalità senza tempo), un round di esempio guidato |
| Sessione interrotta | Si riprende dal round salvato; nessuna penalità |
| `reduceMotion` o `focusMode` attivi | Velocità e particelle ridotte automaticamente; nessun cambio chiesto al bambino |

La difficoltà adattiva **non modifica** i dati di padronanza né le stelle: cambia solo il modo di giocare. Massimo 2 passi su/giù per sessione.

### 3.4 Stato «Avventura» e integrazione con i dati esistenti

Nuovo store locale **`sillabe.avventura.v1`**, per profilo (stesso id di `sillabe.viaggio.v1`, default `p1`):

```json
{
  "v": 1,
  "profili": {
    "p1": {
      "mondo": "A",
      "unitaCorrente": "U03",
      "semi": 12,
      "fiori": { "MA": 2, "ME": 1, "MI": 2 },
      "adesivi": ["primo-gioco", "radura-completa"],
      "compagni": ["gufo"],
      "diario": [
        { "t": 1766580000000, "tipo": "gioco", "id": "corsa", "unita": "U03", "round": 6, "corretti": 5, "aiuti": 1 }
      ],
      "capsula": { "generata": 1766580000000, "contenuti": ["MA", "SO"], "fatta": false },
      "missione": { "giorno": "2026-12-24", "testo": "Ascolta 3 sillabe", "fatta": false },
      "impostazioniArcade": { "senzaTempo": true, "suoni": true, "musica": false, "sprite": "normale" }
    }
  }
}
```

- **Lettura**: gli store esistenti restano la fonte di verità per livelli, unità, abilità, Viaggio e Tachitoscopio. Lo store Avventura contiene solo lo strato di gioco.
- **Scrittura**: `onGiocoFine()` in `js/app/18-unita.js` già registra l’esito del gioco nell’unità; la nuova API `Avventura.registraGioco()` richiama lo stesso percorso e aggiorna fiore/semi/adesivi.
- **Migrazione**: al primo avvio, se esiste `sillabe.units.v1` o `sillabe.viaggio.v1`, `mondo` e `unitaCorrente` vengono ricavati dall’ultima unità/profilo; nessun dato esistente viene modificato o cancellato. Pulsante «Azzera solo l’Avventura» nelle impostazioni.

### 3.5 Cosa vede l’insegnante/genitore (Proposta)

Nel pannello docente esistente (PIN in `config.pin`) si aggiungono:

- **Diario di gioco**: giochi svolti per unità/momento, round, correttezza, aiuti, durata (solo tempo attivo, senza medie di velocità).
- **Abilità**: le stesse 9 abilità e la padronanza di `unitaRec(uid).abilita`.
- **Suggerimenti gentili**: «Riprendi con la capsula del ripasso: MA, SO», «Prova *Ascolta e trova* per 3 round», senza voti né classifiche.
- **Interruttori**: senza tempo, riduci movimento, bassa stimolazione, disattiva musica/SFX; tutto già in `settings` + nuovo `impostazioniArcade`.

---

## 4. Ristrutturazione delle interfacce

### 4.1 Principi di design

1. **Un solo posto per giocare**: la Home diventa il **Nido** con un’unica azione primaria «Continua» e la mappa del mondo.
2. **Il mondo cambia con il bambino**: sfondo e cornice seguono il mondo corrente (fase A–F); la card bianca generica resta solo per i contenuti didattici.
3. **Sette momenti, sette porte**: la sessione dell’unità mostra i 7 momenti come pietre di un sentiero; il gioco arcade è la porta «extra» del momento.
4. **Meno testo, più voce**: le istruzioni lunghe diventano una frase breve + icona + voce; i dettagli stanno in un «?» opzionale.
5. **Continuità spaziale**: entrare in un’unità è «camminare verso» il sentiero; tornare è «tornare indietro», con transizione coerente.
6. **Nessuno scorrimento nelle schermate di lavoro**: si mantengono `scheduleFit()` e lo slider dimensione; nelle schermate panoramiche (home, mappa, diario) lo scorrimento è ammesso e morbido.
7. **Un solo linguaggio di bottoni**: primario (verde/giallo del mondo), secondario (carta), icona tonda, pericolo (rosso) solo per uscire/pulire.

### 4.2 Sistema di design (Proposta)

Token CSS proposti da aggiungere in `css/app.css` (prefisso `--av-` per non rompere i token esistenti):

```css
:root{
  --av-mondo-a:#FFC83D; --av-mondo-a-d:#C98F12; --av-mondo-a-bg:#FFF4CC;
  --av-mondo-b:#58B368; --av-mondo-b-d:#2E7D46; --av-mondo-b-bg:#E6F7E9;
  --av-mondo-c:#F28C28; --av-mondo-c-d:#B85E10; --av-mondo-c-bg:#FFF0E0;
  --av-mondo-d:#2E8B94; --av-mondo-d-d:#1A5B63; --av-mondo-d-bg:#E2F4F5;
  --av-mondo-e:#8E6FD8; --av-mondo-e-d:#5C43A0; --av-mondo-e-bg:#EEE8FC;
  --av-mondo-f:#E86A7A; --av-mondo-f-d:#A83E52; --av-mondo-f-bg:#FDE8EC;
  --av-focus:#FF8A00;
  --av-radius:22px; --av-radius-sm:14px;
  --av-shadow-1:0 4px 0 rgba(37,56,77,.18);
  --av-shadow-2:0 12px 30px rgba(37,56,77,.18);
  --av-ease-out:cubic-bezier(.22,1,.36,1);
  --av-ease-bounce:cubic-bezier(.34,1.56,.64,1);
  --av-dur-fast:140ms; --av-dur:240ms; --av-dur-slow:420ms;
}
@media (prefers-reduced-motion: reduce){
  :root{ --av-dur-fast:1ms; --av-dur:1ms; --av-dur-slow:1ms; }
}
```

**Tipografia**: si continua con `"Trebuchet MS" / "Verdana" / system-ui`; per i titoli dei mondi si può usare lo stesso font con `letter-spacing` e peso 800, senza font esterni (CSP e offline).

**Componenti nuovi** (tutti in CSS + JS vanilla, nessuna libreria):

| Componente | Uso | Accessibilità |
| --- | --- | --- |
| `.av-world` | Cornice del mondo con sfondo parallasse | `aria-hidden` sugli strati decorativi |
| `.av-lino` | Sprite SVG di Lino con `data-posa` | Alt testuale nel testo vicino; non unico veicolo |
| `.av-mission` | Bolla di compagno con testo breve + voce | `role="status"`, `aria-live="polite"` |
| `.av-hud` | Barra di gioco: round, semi, pausa, esci | Massimo 3 info; testi ≥ 0.85rem |
| `.av-tappa` | Nodo unità/mondo sulla mappa | `aria-current="step"`, etichette leggibili |
| `.av-sentiero` | Percorso SVG tra tappe | Decorativo, non cliccabile |
| `.av-badge` | Adesivo/medaglia | Testo + icona, mai solo colore |
| `.av-sheet` | Pannello basso per pause e impostazioni rapide | Riutilizza `openSheet()` |
| `.av-particle` | Contenitore particelle Canvas | Si disattiva con `reduceMotion` |

### 4.3 Wireframe testuali delle schermate principali

#### A. Home / Nido (desktop ≥ 900px)

```
┌──────────────────────────────────────────────────────────────────────┐
│  [☀ meteo del mondo]        Lino (sprite grande)       [🔊][⚙][✕]   │
│                                                                      │
│   Ciao, piccolo esploratore!          ┌───────────────────────────┐  │
│   Oggi giochiamo con: MA · ME · MI    │  IL MIO MONDO             │  │
│                                       │  🏕 Radura delle Sillabe  │  │
│   [ ▶ CONTINUA  (unico grande) ]      │  tappa 4 di 7            │  │
│   [ 🎮 Giochi di oggi ]               │  ▓▓▓▓▓░░░ 62%             │  │
│                                       │  [Apri la mappa]          │  │
│   ┌─────────┐ ┌─────────┐ ┌────────┐  └───────────────────────────┘  │
│   │ 🔤 Impara│ │ 🎮 Giochi│ │🧰 Str. │  semi: 12  | fiori: 5        │
│   └─────────┘ └─────────┘ └────────┘                                 │
│   [Capsula del ripasso: MA · SO]  [Diario]                           │
└──────────────────────────────────────────────────────────────────────┘
```

- Al posto di 4 card e 5 menu a fisarmonica: **una** azione primaria, **un** riquadro mondo, **tre** pulsanti di sezione.
- «Impara» apre la mappa dei 6 mondi; «Giochi» apre la libreria arcade filtrata sul mondo corrente; «Strumenti» contiene Tachitoscopio, Tesi/Trofei, Stampa, Impostazioni, Aiuto.
- Telefono: colonna singola; Lino in alto a destra, «Continua» a tutta larghezza, il resto scorre.

#### B. Mappa dei mondi / Unità

```
┌──────────────────────────────────────────────────────────────────────┐
│ ← Nido        LA RADURA DEI SUONI          ⭐ 18   🌱 7   [⚙]        │
├──────────────────────────────────────────────────────────────────────┤
│   [A Radura ●]──[B Prato ○]──[C Bosco 🔒]──[D Officina 🔒]…          │
│                                                                      │
│        🌼 U01 ●●●        🌼 U02 ●●○        🌼 U03 ○○○ (qui)          │
│       Le vocali        Sillaba come       Prime famiglie            │
│       [Apri]           pezzo di parola    M P L T                   │
│                                                                      │
│   Compagni: 🦉 Gufo Maestro   Riccio Pungo (in arrivo)              │
│   [ Capsula del ripasso (2) ]      [ Diario di Lino ]               │
└──────────────────────────────────────────────────────────────────────┘
```

- I mondi futuri sono visibili ma **non bloccanti**: un mondo chiuso mostra «In arrivo» e propone un gioco del mondo precedente.
- Ogni nodo unità: stato (bloccata / in corso / completata / solida) con forma + icona + etichetta, non solo colore.

#### C. Scheda Unità e sessione dei 7 momenti

```
┌──────────────────────────────────────────────────────────────────────┐
│ ← Mappa      U03 · Prime famiglie: M, P, L, T       [🔊][⚙]         │
├──────────────────────────────────────────────────────────────────────┤
│  Sentiero dei 7 momenti:                                             │
│   ①Ascolto ●──②Riconosco ●──③Costruisco ○──④Leggo ○──⑤Occhio ○──⑥Scrivo ○──⑦Verifica ○
│                                                                      │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │  Momento 3 · COSTRUISCO                 [▶ Inizia] [🔄]        │  │
│  │  Lino: «Metti MA al posto giusto.»                            │  │
│  │  Contenuti: MA · ME · MI · MO · MU · mela · mano · muto       │  │
│  │  Giochi del momento: [🍬 Robot componi-parola] [🌳 Trenino]   │  │
│  └────────────────────────────────────────────────────────────────┘  │
│  [ Torna alla mappa ]                   [ Vai alla verifica → ]      │
└──────────────────────────────────────────────────────────────────────┘
```

- La sessione non mostra più elenchi lunghissimi: 7 pietre in alto, una card per il momento corrente, i giochi suggeriti sotto.
- I momenti opzionali (costruisco, scrivo) restano segnati come «facoltativo» solo per l’insegnante, non per il bambino.

#### D. Gioco arcade (schermata piena del mondo)

```
┌──────────────────────────────────────────────────────────────────────┐
│  [⏸ Pausa]   Round 3/6    🌱 4      [🔊] [🏠 Torna all'unità]        │
│                                                                      │
│    ═══════════════════════════════════════════════════════════════   │
│          🐻 Lino corre ──▶         🎈         [ MA ]  ← bolla        │
│                                                                      │
│      🔵 [ SO ]          🟠 [ LA ]          🌼 [ TA ]                 │
│                                                                      │
│   Compagno: Gufo Maestro «Ascolta: MA»     [🔁 Ripeti voce]          │
└──────────────────────────────────────────────────────────────────────┘
```

- HUD ridotto al minimo (round, semi, pausa, esci). Niente punteggi in tempo reale se non richiesto.
- Il gioco vive dentro una cornice `.av-world` del mondo corrente; la barra in alto è integrata nel mondo, non un overlay estraneo.
- Pausa apre `openSheet()` con: riprendi, ripeti voce, suggerimento, togli animazioni per questa sessione, esci (con conferma gentile).

#### E. Risultati / Festa

```
┌──────────────────────────────────────────────────────────────────────┐
│                    🎉  ROUND FINITO!                                   │
│              Lino danza, il fiore-sillaba sboccia                     │
│                                                                      │
│   ⭐⭐⭐   Semi +4     Fiore: MA       Adesivo: «Primo gioco»         │
│   Hai allenato: riconoscere MA · ME · MI · MO · MU                   │
│   [ 🔁 Rigioca ]   [ ▶ Momento successivo ]   [ 🏠 Torna all'unità ]  │
└──────────────────────────────────────────────────────────────────────┘
```

- Le stelle di gioco sono separate da quelle dei livelli frase; non toccano `progress.levels`.
- Se il bambino ha usato aiuti, il messaggio è «Abbiamo giocato insieme», non «hai sbagliato».

#### F. Diario/Borsa (accessibile dalla home e dal docente)

```
┌──────────────────────────────────────────────────────────────────────┐
│ Diario di Lino                Semi 12   Fiori 5   Adesivi 4          │
│ [Fiori] [Adesivi] [Compagni] [Capsule]                               │
│  MA 🌼  ME 🌼  MI 🌼  SO 🌱  …                                        │
│  Ultimi giochi: Corsa delle sillabe · 5/6 · MA ME …                  │
│  [ Azzera solo l'Avventura (PIN) ]                                    │
└──────────────────────────────────────────────────────────────────────┘
```

### 4.4 Restyling per schermata esistente

| Schermata | Intervento | File toccati |
| --- | --- | --- |
| `home` | Diventa il Nido (§4.3-A); menu a fisarmonica sostituito da 3 pulsanti; `renderHome()` resta per statistiche e «Continua» | `index.html`, `07-home.js`, `css/app.css` |
| `unita` | Sfondo del mondo, sentiero dei 7 momenti, card momento con giochi del momento | `18-unita.js`, `css/avventura.css` |
| `viaggio` | Tab Giochi mostra la nuova libreria arcade contestuale; i 7 giochi storici restano come «Giochi del Viaggio» | `viaggio.js`, `css/viaggio.css` |
| `level` | Cornice del mondo, sprite compagno, HUD sobrio; logica drag & drop invariata | `08-livello.js`, `css/app.css` |
| `words`, `syll` | Cornice del mondo B, Lino che accompagna; nessun cambio di logica | `css/app.css` |
| `exercises` | Cornice .av-world, feedback con sprite, pulsante «Apri gioco arcade» | `12-esercizi.js` |
| `results` | Festa nel mondo, stelle animate, «cosa hai allenato» | `11-risultati.js` |
| `trophies` | Diventa «Diario di Lino» con adesivi e trofei esistenti | `14-trofei.js` |
| `tachy` | Cornice del mondo A (o quello corrente), badge «Occhio veloce» | `17-tachitoscopio.js` |
| `stories` | Cornice del Villaggio delle frasi, transizioni pagina | `07-home.js` |
| `overlay` (impostazioni/aiuto) | Aggiunge sezione «Giochi e movimento» (senza tempo, musica, sprite, riduci particelle) | `15-impostazioni.js` |

---

## 5. Giochi arcade contestuali

### 5.1 Regole comuni a tutti i giochi (Proposta)

- **Contenuto dinamico**: ogni gioco riceve `{ unita, momento, abilita, contenuti }` e costruisce il pool con le funzioni esistenti:
  - `unitaSillabe(uid)` e `tutteLeSillabe()` (`18-unita.js`),
  - `unitaParole(uid)` (`18-unita.js`) e `D.parola(w)` (`viaggio-dati.js`),
  - `D.frasiPerUnita(sillaba)` e `D.frasiPerUnita(testo)`,
  - `D.generaEsercizi(u.id, { alternative })` per i modelli già verificati,
  - `SCHEDE_SUONO` / `SOUNDS` (`unita-apprendimento.js`, `01-dati.js`) per C/G/H/digrammi,
  - parole/frasi del Viaggio per il ripasso (`store.progressi[profilo]`).
- **Audio**: solo clip esistenti tramite `speak()`, `speakSyllables()`, `speakSequence()`, `speakSentence()` e `js/fonemi.js`; il gioco non genera voce.
- **Round**: 5–8; fine naturale; nessun game over; massimo 2 errori «gentili» per round, poi Lino mostra la risposta e si passa al successivo.
- **Controlli**: mouse, dito, penna, tastiera (`Tab`/frecce + `Invio`/`Spazio`), alternativa «solo tap» e «solo tastiera»; nessun gesto obbligatorio complesso.
- **Pausa**: sempre disponibile; pausa ferma animazioni, suoni e voce; `Esc`/`P`.
- **Ripresa**: se si esce, il round e i contenuti restano in `sessionStorage` per la sessione; nessuna perdita di stelle già guadagnate.

### 5.2 Le schede dei giochi

#### G1 · **Corsa delle sillabe** (runner gentile)

| Campo | Proposta |
| --- | --- |
| Icona / mondo | 🏃 / Prato delle Sillabe, Bosco, Villaggio (sfondo variabile) |
| Momenti / abilità | Riconosco, Leggo · AS, ME, SI, PA, VE |
| Durata / round | 45–60 s oppure 6 round; modalità «a passi» senza scorrimento |
| Contenuto dinamico | Sillabe dell’unità (`unitaSillabe`) e parole (`unitaParole`); audio con varianti corrette; distrattori dalla stessa famiglia o da `DISTRACTOR_POOL` |
| Core loop | Lino attraversa il prato; 3 corsie con sillabe/immagini; la voce dice il bersaglio; Lino cambia corsia o tocca la bolla giusta; ogni presa fa sbocciare un fiore; a fine corsa il portale del round successivo |
| Controlli | Tocco/mouse sulla corsia; frecce sinistra/destra + Invio; tap diretto sulla bolla; nessun salto obbligatorio |
| Difficoltà | 3 → 4 corsie, distrattori più simili, velocità su richiesta (default lenta), più parole-immagine |
| Grafica | Sfondo parallasse a 3 strati, Lino corsa (4 pose), farfalle, fiori-sillaba, scia di petali |
| Suoni | `fx("click")`, nuovo `av-pick`, `av-bloom`, cue vocale; musica assente di default |
| Accessibilità | Modalità «senza scorrimento»: le 3 corsie sono ferme e si sceglie la tessera; `reduceMotion` toglie scorrimento e particelle |
| Aggancio | Registra in `onGiocoFine` come gioco `corsa`; fiore-sillaba alla prima presa corretta; capsula se sbaglia 2 volte la stessa sillaba |

#### G2 · **Pesca delle sillabe** (potenziamento dell’esistente `pesca`)

| Campo | Proposta |
| --- | --- |
| Icona / mondo | 🎣 / Bosco o Radura |
| Momenti / abilità | Ascolto, Riconosco · AS, GR, ME |
| Durata / round | 6 pescate, 45–60 s |
| Contenuto | Sillabe dell’unità + suoni difficili (`SCHEDE_SUONO`), parole come pesci speciali |
| Core loop | Lo stagno è animato; la voce pronuncia il bersaglio; il bambino muove l’amo (trascina/trascinamento o quattro frecce) fra 3–4 pesci-sillaba; cattura quello giusto; ogni cattura riempie il secchio; i pesci sbagliati «fanno splash» e tornano a nuotare |
| Controlli | Drag dell’amo, tap sul pesce, tastiera: frecce + Spazio; cursore ad amo contestuale |
| Difficoltà | Pescatori più veloci/più simili (MA/ME/MI), più alternative, suoni con C/G dolce |
| Grafica | Stagno con 2 strati di onde, pesci-sillaba con pinne animate, corda, bolle, Lino in riva |
| Suoni | `av-pick`, `av-splash` (tenue), `fx("win")`, voce |
| Accessibilità | Nessun tempo; pesci fermi se `reduceMotion`; etichette grandi; feedback vocale oltre che sonoro |
| Aggancio didattico | Registra precisione per sillaba; alimenta `capsula` |

#### G3 · **Giardino dei suoni** (nuovo)

| Campo | Proposta |
| --- | --- |
| Icona / mondo | 🌼 / Radura dei Suoni (A) e Bosco (C) |
| Momenti / abilità | Ascolto, Riconosco, Verifica · AS, GR, SI |
| Durata / round | 6 semi; 45–60 s |
| Contenuto | Vocali e sillabe della Radura; suoni difficili CHE/CHI/CE/CI/GHE/GHI/GLI/GN/SCI/SCE dell’unità corrente |
| Core loop | Il bambino tocca il fiore/bocciolo con il suono ascoltato (o con la grafia giusta, se letto); il fiore sboccia con un’animazione di petali; la farfalla porta il polline al fiore successivo; a fine giro il giardino fiorisce tutto |
| Controlli | Tap/tocco, tastiera con Tab + Invio, drag opzionale (trascina la farfalla) |
| Difficoltà | 3→4 fiori, fiori più simili (CE/CIE, GHE/GHI), giro finale con suono dentro parola |
| Grafica | Prato con fiori-sprite disegnati in SVG, farfalla, petali particellari, crescita in 3 stadi |
| Suoni | `av-bloom`, `av-pick`, voce; pioggia leggera di sottofondo opzionale |
| Accessibilità | Fiori con etichetta testuale e forma diversa; nessun colore come unico codice; petali off con `reduceMotion` |
| Aggancio | Fiore-sillaba nel diario; se il suono è difficile, contribuisce a U06–U10 |

#### G4 · **Robot componi-parola** (nuovo, a partire da `trenino`/`famiglie`)

| Campo | Proposta |
| --- | --- |
| Icona / mondo | 🤖 / Officina delle Forme (D) e Prato (B) |
| Momenti / abilità | Costruisco, Scrivo · SI, PA, ME, SC |
| Durata / round | 5 parole, 60–90 s |
| Contenuto | `unitaParole(uid)` e `unitaSillabe(uid)`; parole con immagine (`D.parola(w)`), sillabazione ufficiale; lettere per la tappa «lettere» del laboratorio |
| Core loop | Un robot burattino ha caselle vuote nel corpo; il bambino trascina (o tocca) le sillabe/lettere giuste; ogni pezzo giusto fa muovere un ingranaggio e suonare una nota; il robot si accende e legge la parola intera |
| Controlli | Drag & drop con `flyTile`; tap-tap; tastiera: frecce tra i pezzi, Invio per inserire, Backspace per togliere |
| Difficoltà | 3→4 pezzi, 2→3 sillabe, distrattori simili, modalità «detta» (la voce dice la parola, niente immagine) |
| Grafica | Robot SVG componibile (testa, busto, braccia, ingranaggi), scintille, cintura di montaggio, luci soft |
| Suoni | `fx("place")`, nuove note `av-gear`, `fx("win")`, voce della parola |
| Accessibilità | Pezzi ≥ 56 px; ordine annunciato; nessun tempo; aiuto «mostra il primo pezzo» |
| Aggancio | Riempie diario, fiore-sillaba, padronanza PA/SI |

#### G5 · **Bolle e mongolfiere** (nuovo, lettura/grafia)

| Campo | Proposta |
| --- | --- |
| Icona / mondo | 🎈 / Bosco dei Suoni che Cambiano (C) |
| Momenti / abilità | Riconosco, Leggo · GR, VE, PA |
| Durata / round | 6 bolle, 45–60 s |
| Contenuto | Coppie minime dell’unità (CHE/CHI, CE/CI, GHE/GHI, GLI/GN, SCI/SCE, CQU/QU) da `SCHEDE_SUONO` e `SOUND_ITEMS`; parole del Viaggio per il livello 2 |
| Core loop | Bolle/mongolfiere salgono dal bosco con grafie o parole; la voce dice la parola; si tocca la bolla giusta; la bolla si apre con coriandoli di luci e porta un seme; le bolle sbagliate si afflosciano con un suono buffo |
| Controlli | Tap/tocco, mouse, tastiera: Tab tra le bolle, Invio; nessun movimento richiesto per puntare |
| Difficoltà | 3→4 bolle, velocità lenta → normale, distrattori più simili, parole intere |
| Grafica | Bosco in parallasse, bolle traslucide con riflesso, corde, vento, foglie |
| Suoni | `av-pop`, `av-softno`, `fx("win")`, voce |
| Accessibilità | Bolle ferme in modalità calma; contrasto del testo ≥ 4.5:1; bolla giusta anche con forma/icona |
| Aggancio | Fa salire il fiore della grafia; alimenta U06–U10 |

#### G6 · **Il mercato delle parole** (potenziamento di `mercato`)

| Campo | Proposta |
| --- | --- |
| Icona / mondo | 🏪 / Villaggio delle Frasi (E) e Prato (B) |
| Momenti / abilità | Riconosco, Leggo · PA, SI, PR |
| Durata / round | 5 clienti, 60–90 s |
| Contenuto | `unitaParole(uid)`, `unitaSillabe(uid)`, immagini `D.parola(w).immagine`, frasi brevi per il livello 2 |
| Core loop | I clienti (sprite) chiedono una parola/sillaba al banco; il bambino prende l’oggetto giusto dallo scaffale e lo serve; il cliente ringrazia con un gesto; ogni servizio riempie il cesto |
| Controlli | Drag dal banco al cliente, tap-tap, tastiera: frecce sullo scaffale + Invio, Tab per il cliente |
| Difficoltà | 3→4 oggetti, richieste per sillaba iniziale/finale, richieste con immagine, richieste con frase |
| Grafica | Banco di legno, scaffali con barattoli-etichetta, clienti sprite (Gufo, Volpe, Rina), campanella, cassa |
| Suoni | `av-bell`, `fx("place")`, voce del cliente, `fx("win")` |
| Accessibilità | Clienti con etichetta testuale; nessun tempo; richieste sempre anche visive e vocali |
| Aggancio | Diario, fiori, abilità PA/PR |

#### G7 · **Labirinto di Lino**

| Campo | Proposta |
| --- | --- |
| Icona / mondo | 🌀 / Officina delle Forme, Bosco, Castello |
| Momenti / abilità | Leggo, Verifica · PA, FR, ME, VE |
| Durata / round | 5 bivi, 60 s |
| Contenuto | Parole e frasi del Viaggio (`D.frasiPerUnita`, `D.parola`), suoni difficili, parole con doppie/dittonghi/accento |
| Core loop | Lino in un labirinto a bivi; a ogni bivio due porte con parole/sillabe/frasi; la voce dice cosa serve (es. «la parola con GLI», «la frase giusta»); la porta giusta si apre, quella sbagliata è una porta dipinta che si apre su un muro buffo (nessuna perdita) |
| Controlli | Tap sulla porta, frecce + Invio, drag di Lino; mappa sempre visibile in alto |
| Difficoltà | 2→3 bivi, frasi più lunghe, distrattori ortografici simili, modalità «ascolta la frase» |
| Grafica | Pianta del labirinto in SVG, lanterne, nebbia di Nebbia Blu, mattoni, muschio |
| Suoni | `av-door`, `av-oops`, voce, `fx("win")` |
| Accessibilità | Mappa con numeri/etichette, non solo labirinto; nessun tempo; percorso alternativo «elenco porte» |
| Aggancio | Passi nel diario, frasi lette, abilità FR |

#### G8 · **Astronave delle frasi** (nuovo)

| Campo | Proposta |
| --- | --- |
| Icona / mondo | 🚀 / Villaggio delle Frasi (E) e Castello (F) |
| Momenti / abilità | Leggo, Verifica · FR, PA, PR, ME |
| Durata / round | 4 frasi, 60–90 s |
| Contenuto | Frasi del Viaggio (`D.frasiPerUnita`) e frasi dei 40 livelli (`LEVELS`), costruite con parole tutte con clip (`audio/parole`), parole di `unitaParole` |
| Core loop | L’astronave attraversa lo spazio con i vagoni-parola; il bambino riordina le parole trascinandole o toccandole; quando la frase è giusta, l’astronave parte, lascia una scia di stelle e legge la frase; le parole sbagliate si spostano senza punizione |
| Controlli | Drag & drop con snap, tap-parola + tap-slot, tastiera: frecce per selezionare, Invio per posare, Backspace per riprendere |
| Difficoltà | 3→6 parole, una parola distrattrice, frasi coordinate, lettura prima/dopo |
| Grafica | Spazio profondo, pianeti-sillaba, astronauta Lino, scia, stelle, carburante a barra che si riempie |
| Suoni | `av-thrust`, `fx("whoosh")`, voce della frase, `fx("win")` |
| Accessibilità | Slot etichettati, lettura parola per parola con `speakSequence`, nessun tempo, pausa |
| Aggancio | `progress.listens`, frasi lette, abilità FR/PR |

#### G9 · **Officina dei suoni difficili** (nuovo)

| Campo | Proposta |
| --- | --- |
| Icona / mondo | ⚙️ / Bosco (C) e Officina (D) |
| Momenti / abilità | Riconosco, Verifica · GR, PA, VE |
| Durata / round | 6 pezzi, 60 s |
| Contenuto | `SOUND_ITEMS` (20 suoni), `SCHEDE_SUONO` (CHE, CHI, CE, CI, CIA, CIO, CIU, GE, GI, GHE, GHI, GLI, GN, GNO, SCI, SCE, SPR, STR, SQU, QUA) e parole corrispondenti |
| Core loop | Un macchinario buffo ha un pezzo mancante; l’operaio (Volpe Fiamma) pronuncia la parola; il bambino sceglie il pezzo con la grafia giusta e lo inserisce; il macchinario fa un giro di ingranaggi e produce un fiore/suono |
| Controlli | Tap sul pezzo, drag, tastiera |
| Difficoltà | 3→4 pezzi, coppie simili, parola dentro frase |
| Grafica | Ingranaggi, leve, scintille soft, nastro trasportatore, l’officina del mondo D |
| Suoni | `av-gear`, `av-bell`, voce della parola, `fx("win")` |
| Accessibilità | Grafie ad alta leggibilità, contrasto, nessun flash, feedback anche vocale |
| Aggancio | Statistiche per suono difficile nel diario |

#### G10 · **Fotogramma arcade** (occhio veloce, rispettando il Tachitoscopio)

| Campo | Proposta |
| --- | --- |
| Icona / mondo | 📸 / ogni mondo, per il momento «Occhio veloce» |
| Momenti / abilità | Occhio veloce · VE, PA, SI |
| Durata / round | 5 fotogrammi, 45 s, esposizione manuale |
| Contenuto | Parole e sillabe dell’unità (`unitaParole`, `unitaSillabe`), stimoli del Tachitoscopio |
| Core loop | Una macchina fotografica magica mostra per il tempo scelto (manuale di default) una parola/sillaba; poi la scena si copre di nebbia e il bambino sceglie tra 3–4 tessere la stessa; se giusto, la foto si sviluppa in un quadro del mondo |
| Controlli | Tap, tastiera, nessun tempo di risposta |
| Difficoltà | Tempo manuale → 500 → 300 ms (solo se scelto), 3→4 alternative, parole più lunghe |
| Grafica | Polaroid, nebbia che si dirada, Lino fotografo, album |
| Suoni | `av-camera`, `fx("click")`, voce, `fx("win")` |
| Accessibilità | Nessun flash; il fotogramma non scompare finché il bambino non dice «pronto» in modalità manuale; foto con contorno |
| Aggancio | Riutilizza le regole del Tachitoscopio (`17-tachitoscopio.js`) senza cambiarlo |

### 5.3 Matrice di copertura: giochi × abilità

| Gioco | AS | ME | GR | SI | PA | FR | VE | SC | PR |
| --- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| G1 Corsa delle sillabe | ● | ● | ○ | ● | ● |  | ● |  |  |
| G2 Pesca delle sillabe | ● | ● | ● | ● | ○ |  |  |  |  |
| G3 Giardino dei suoni | ● | ○ | ● | ● |  |  | ○ |  |  |
| G4 Robot componi-parola |  | ● | ● | ● | ● |  |  | ● |  |
| G5 Bolle e mongolfiere | ○ |  | ● | ○ | ● |  | ● |  |  |
| G6 Mercato delle parole | ○ |  | ○ | ● | ● | ○ | ○ |  | ● |
| G7 Labirinto di Lino | ○ | ● | ○ | ○ | ● | ● | ● |  | ● |
| G8 Astronave delle frasi | ○ | ● |  | ○ | ● | ● |  | ○ | ● |
| G9 Officina dei suoni difficili | ○ |  | ● | ○ | ● |  | ● | ○ |  |
| G10 Fotogramma arcade | ○ | ● | ○ | ● | ● |  | ● |  |  |

● = allenamento primario · ○ = secondario. Tutte le 9 abilità hanno almeno un gioco primario; tutti i 7 momenti sono coperti (Ascolto G2/G3, Riconosco G1/G5/G9, Costruisco G4, Leggo G7/G8, Occhio G10, Scrivo G4/G8, Verifica trasversale).

### 5.4 Matrice di copertura: momenti × giochi consigliati

| Momento | Giochi primari | Giochi di rinforzo |
| --- | --- | --- |
| Ascolto | G2, G3 | G1, G5 |
| Riconosco | G1, G5, G9 | G2, G3, G6 |
| Costruisco | G4, G6 | G8 |
| Leggo | G7, G8 | G1, G6 |
| Occhio veloce | G10 | G1, G5 |
| Scrivo | G4, G8 | G9 |
| Verifica | Sfida del mondo (round misto: G1+G4+G8+G9, 8 prove) | tutti |

### 5.5 Matrice di riuso dei contenuti

| Gioco | Fonte contenuti | Clip audio usate | Nuovi contenuti necessari |
| --- | --- | --- | --- |
| G1 | `unitaSillabe`, `unitaParole`, `DISTRACTOR_POOL` | `audio/syl`, `audio/parole` | Nessuno (solo sprite/SFX) |
| G2 | `unitaSillabe`, `SCHEDE_SUONO`, `SOUND_ITEMS` | `audio/syl`, `audio/parole` | Nessuno |
| G3 | `unitaSillabe`, `SCHEDE_SUONO`, vocali | `audio/syl`, `audio/parole` | Nessuno |
| G4 | `unitaParole`, `D.parola`, lettere laboratorio | `audio/parole` | Nessuno |
| G5 | `SCHEDE_SUONO`, `SOUND_ITEMS`, parole Viaggio | `audio/parole`, `audio/syl` | Nessuno |
| G6 | `unitaParole`, `unitaSillabe`, frasi | `audio/parole`, `audio/syl`, `audio/frasi` | Nessuno |
| G7 | `D.frasiPerUnita`, `unitaParole`, `unitaSillabe` | `audio/frasi`, `audio/parole`, `audio/syl` | Nessuno |
| G8 | `D.frasiPerUnita`, `LEVELS`, `unitaParole` | `audio/frasi`, `audio/parole` | Nessuno |
| G9 | `SOUND_ITEMS`, `SCHEDE_SUONO` | `audio/parole` | Nessuno |
| G10 | `unitaParole`, `unitaSillabe`, `TACHI` | `audio/parole`, `audio/syl` | Nessuno |

Se in futuro si vorranno nuove clip vocali per cornici narrate, andranno aggiunte al manifest con la stessa voce Piper e gli stessi test; **non sono richieste** per questa fase: le cornici usano le clip esistenti + SFX Web Audio.

---

## 6. Sprite, animazioni e grafiche dinamiche

### 6.1 Sistema di sprite (Proposta)

- **Tecnica consigliata**: sprite SVG inline (riusano `mascotSVG`-style) per Lino, compagni e oggetti; **Canvas 2D** solo per particelle e giochi con molti elementi (G1, G2, G5); sprite sheet PNG locali solo se un’animazione non è esprimibile in SVG/CSS (es. corsa di Lino a 6 frame). Niente immagini remote.
- **Formato**: SVG con `viewBox`, gruppi nominati (`#testa`, `#orecchie`, `#coda`, `#occhi`), fill da variabili CSS del mondo; PNG solo se necessario, con budget ≤ 120 KB per sprite sheet.
- **Pose di Lino** (8): `idle` (respiro), `saluto` (zampa), `ascolta` (orecchie dritte, occhi chiusi), `pensa` (zampa al mento), `corre` (4 frame), `salta` (1 frame + ombra), `festa` (due zampe in alto, salto), `triste-gentile` (orecchie basse, mai pianto). Riusa i colori attuali `#c98a4b`, `#3a2a1c`, pancia chiara.
- **Compagni**: Gufo Maestro (gira la testa 180° soft), Coniglietta Pippo (salto a molla), Volpe Fiamma (coda a scodinzolio), Ranocchia Rina (gra-croak), Riccio Pungo (rotola). Ogni compagno: `idle` + 1 reazione.
- **Stati di gioco**: `entra`, `idle`, `azione`, `successo`, `errore-gentile`, `uscita`. Le transizioni tra stati non superano 200 ms e non usano flash.

### 6.2 Ambientazioni dinamiche

| Mondo | Strati (dal fondo) | Elementi animati | Intensità |
| --- | --- | --- | --- |
| A Radura | cielo → colline → prato → fiori | api, polline, lucciole all’alba, bolle di voce | bassa |
| B Prato | cielo → colline → prato → fili d’erba | farfalle, semi che volano, fiori-sillaba che ondeggiano | media |
| C Bosco | cielo → montagne → alberi lontani → alberi vicini → foglie | lucciole C/G, foglie che cadono, nebbia leggera | media |
| D Officina | parete → ingranaggi → bancone → lampade | ingranaggi, vapore soft, scintille occasionali | media |
| E Villaggio | cielo → case → piazza → vicoli | vagoni, aquiloni, corde di parole, lanterne | media |
| F Castello | cielo notturno → torri → biblioteca → giardino | stelle, fuochi d’artificio **gentili** (solo a fine festa), stendardi | alta solo alla festa |

- **Parallasse**: movimento legato al puntatore/scroll solo se `reduceMotion` è off e `focusMode` è off; ampiezza max 8–12 px; velocità 0,1–0,4×. In `focusMode` gli strati sono statici.
- **Riduzione stimoli**: in `reduceMotion`, `focusMode` o impostazione «bassa stimolazione» ogni ambiente mostra una sola immagine statica, senza particelle, onde o luci intermittenti.

### 6.3 Animazioni e transizioni (catalogo)

| Animazione | Dove | Durata | Easing | Reduced motion |
| --- | --- | --- | --- | --- |
| `av-enter-world` | Passaggio mondo/unità | 420 ms | `--av-ease-out` | Dissolvenza 1 ms |
| `av-step` | Lino avanza sulla mappa | 300 ms | `--av-ease-out` | Nessun movimento |
| `av-pick` | Tessera/bolla presa | 140 ms | `--av-ease-bounce` | Scala fissa |
| `av-bloom` | Fiore-sillaba | 520 ms | `--av-ease-out` | Comparsa |
| `av-gear` | Ingranaggio | 600 ms | `linear` | Statico |
| `av-pop` | Bolla che scoppia | 180 ms | `--av-ease-out` | Scompare |
| `av-splash` | Pesce sbagliato | 260 ms | `--av-ease-out` | Nessuno |
| `av-door` | Porta labirinto | 280 ms | `--av-ease-out` | Nessuno |
| `av-thrust` | Astronave | 500 ms | `--av-ease-out` | Statico |
| `av-camera` | Fotogramma | 250 ms | `--av-ease-out` | Nessuno |
| `av-festa` | Fine unit/gioco | 900 ms | sequenza | Solo stelle statiche |
| `av-capsula` | Riccio che rotola | 700 ms | `--av-ease-out` | Dissolvenza |
| `av-shake-soft` | Errore | 220 ms | `ease` | Nessuno |
| Transizione schermata | `showScreen` esistente | 260 ms | `ease` | 1 ms |

Le animazioni esistenti (`fadeIn`, `fadeUp`, `bob`, `confetti`, `shake`) restano; le nuove si aggiungono come classi `av-*` e rispettano `body.reduce-motion`, `body.focus-mode` e la media query `prefers-reduced-motion`.

### 6.4 Puntatori e feedback del tocco

- **Cursori contestuali** (Proposta): default `pointer`; sopra tessera/sprite trascinabile `grab`; durante il drag `grabbing`; sopra bolla `pointer`; sopra Lino `help`; durante l’attesa di un secondo tocco `copy` o `crosshair` leggero; sopra porta del labirinto `pointer`; mai cursori nascosti o sostituiti da immagini remote. Cursore personalizzato SVG solo su desktop con `prefers-reduced-motion: no-preference`, sempre affiancato da stato visivo.
- **Feedback del tocco**: anello morbido che segue il dito per 250 ms (disattivo con `reduceMotion`); pressione: scala 0.96 + ombra ridotta; rilascio: rimbalzo leggero; errore gentile: vibrazione? **No** vibrazione di default (può dare fastidio), opzionale nelle impostazioni; nessun suono assordante.
- **Percorso del trascinamento**: scia di 4–6 punti solo se `reduceMotion` off; in caso contrario solo la tessera fantasma esistente (`flyTile`).

### 6.5 Prestazioni

- Un solo `requestAnimationFrame` condiviso per le animazioni Canvas; pausa quando la scheda non è visibile.
- Particelle: massimo 24 in contemporanea su tablet, 48 su desktop; pool riutilizzato; nessuna allocazione per frame.
- Sprite SVG inline una sola volta (defs con `<symbol>`), riuso con `<use>`; niente librerie di animazione.
- Immagini: lazy loading per le scene `illustrations/`; sfondi in CSS gradient + SVG, non PNG pesanti.
- Budget: +150 KB di JS/CSS e ≤ 250 KB di asset grafici locali per la prima release; nessun impatto sul tempo di avvio (script in `defer` o caricati solo quando serve un gioco).

---

## 7. Suoni, musica e feedback

### 7.1 Tre livelli sonori

1. **Voce didattica** (Esistente): solo clip Piper «Serena»; priorità massima; la voce non viene mai abbassata sotto −6 dB durante i cue.
2. **SFX** (Esistente + Proposta): Web Audio in `js/app/04-suoni.js` o nuovo `js/avventura/audio.js`; nessun file esterno obbligatorio.
3. **Ambiente/musica** (Proposta, opzionale, spenta di default): loop generativi in Web Audio, 20–30 s, 2–4 note, per mondo; attivabili nelle impostazioni; si fermano in pausa e con `prefers-reduced-motion`? No, la musica non è movimento: si ferma con «musica off».

### 7.2 Catalogo SFX (Proposta, da aggiungere a `fx(name)`)

| Nome | Evento | Ricetta Web Audio | Durata | Note |
| --- | --- | --- | --- | --- |
| `av-pick` | Presa tessera/bolla | Sine 880→1320, gain 0.07 | 110 ms | Morbido |
| `av-bloom` | Fiore che sboccia | Triangolo 523, 659, 784 in arpeggio, gain 0.07 | 300 ms | Solo in successo |
| `av-gear` | Ingranaggio robot | Square 180→140 con filtro low-pass, gain 0.04 | 160 ms | Basso e discreto |
| `av-bell` | Campanella mercato | Sine 1568 + 2093, gain 0.06 | 220 ms | Uguale a `sparkle` ma più breve |
| `av-pop` | Bolla scoppiata | Sine 440→880, gain 0.06 | 120 ms | Nessun rumore bianco forte |
| `av-softno` | Errore gentile | Triangolo 300→260, gain 0.05 | 140 ms | Sostituisce `wrong` nei giochi arcade |
| `av-splash` | Pesce sbagliato | Sine 500→300 con lieve vibrato, gain 0.05 | 180 ms | Leggero |
| `av-door` | Porta labirinto | Legno: triangolo 240→180, gain 0.05 | 150 ms | Secca |
| `av-thrust` | Partenza astronave | Rumore filtrato + sine 120→240, gain 0.05 | 350 ms | Solo se `soundOn` |
| `av-camera` | Fotogramma | Click 1200 Hz + 800 Hz, gain 0.05 | 80 ms | Breve |
| `av-capsula` | Capsula del ripasso | Triangolo 392→523, gain 0.06 | 260 ms | Rassicurante |
| `av-festa` | Fine unità | Arpeggio 523, 659, 784, 1046, 1318 | 700 ms | Una volta per festa |

Regole: mai più di 2 SFX in sovrapposizione; mai SFX sopra la voce; `fx("wrong")` resta per gli esercizi esistenti, i giochi arcade usano `av-softno`; ogni evento ha comunque feedback visivo e testuale.

### 7.3 Musica generativa leggera (Proposta)

- Un `AvventuraAudio.loop(theme)` che genera, per mondo, una sequenza di 4 note (pentatonica) + pad soft; `tempo` 70–90 BPM, volume max −22 dB; si avvia solo su interazione utente e solo se `settings.soundOn` e `impostazioniArcade.musica`.
- Nessun autoplay: la prima attivazione avviene con il primo tocco (sblocco `AudioContext` già gestito da `ac()`).
- In pausa, cambio schermata o uscita, il loop si ferma; in `focusMode` o «bassa stimolazione» la musica è disattivata.

---

## 8. Accessibilità, inclusività e sicurezza

### 8.1 Requisiti e verifica

| Criterio | Requisito | Come si verifica |
| --- | --- | --- |
| Percezione visiva | Contrasto ≥ 4.5:1 testo, ≥ 3:1 componenti; font ≥ 16 px base, HUD ≥ 0.85 rem; focus 3 px `--av-focus` | `test:visual`, controllo manuale con contrast checker |
| Colore | Mai unico veicolo: stato con icona + forma + testo + voce | Test con simulazione daltonismo |
| Movimento | `prefers-reduced-motion` e `settings.reduceMotion` disattivano parallasse, scie, petali, scorrimenti; `focusMode` ferma anche idle ambientali | Test con OS ridotto + flag |
| Fotosensibilità | Nessun flash > 3 Hz, nessun lampo; transizioni ≤ 420 ms | Revisione visuale + `test:visual` |
| Motorio | Target ≥ 48 px (consigliato 56 px nei giochi); modalità «solo tap» e «solo tastiera»; nessun drag obbligatorio; nessun timer | Test manuale touch + tastiera |
| Uditivo | Tutto il feedback essenziale anche visivo/testuale; sottotitoli brevi per le consegne; nessun audio come unico segnale | Test con audio spento |
| Cognitivo | Una consegna per schermata; max 3 info HUD; nessuna memoria oltre il round; pausa sempre disponibile; nessun multitasking forzato | Test con 3 bambini e 2 insegnanti |
| Linguaggio | Frasi brevi, verbi concreti, nessun termine tecnico («abilità», «padronanza» solo nel pannello docente) | Revisione con `plain-language` |
| Tachitoscopio | Nessun flash, esposizione manuale di default, risposta senza tempo | `test:layout`, manuale |
| Zoom/riflusso | 200% zoom e 320 px senza perdita di comandi | `test:typing`, `test:layout`, manuale |
| Lettura schermo | HUD e feedback `aria-live="polite"`; sprite decorativi `aria-hidden`; dialog con focus trap esistente | Manuale VoiceOver/TalkBack |

### 8.2 Profili di adattamento (Proposta)

Nelle impostazioni, sezione «Gioca come preferisci»:

- **Calmo**: `reduceMotion` on, `focusMode` on, giochi senza tempo, particelle off, musica off.
- **Basso sforzo**: alternative 2, aiuti visivi sempre, nessuna scrittura, più tempo.
- **Basso impatto visivo**: temi mute, contrasto alto, font 125%, tutto maiuscolo.
- **Veloce (opzionale)**: tempo scelto dal bambino, più round, sfide bonus.
- Questi profili non sostituiscono le opzioni esistenti: le impostano e restano modificabili.

### 8.3 Sicurezza e privacy

- Nessun dato personale, nessun account, nessuna rete oltre il controllo aggiornamenti desktop già esistente. I giochi girano interamente offline.
- Nessuna chat, nessun contenuto generato a runtime, nessun link esterno, nessuna pubblicità, nessun acquisto in-app.
- Il pannello docente resta protetto da PIN (`store.config.pin`, default `1234`); il diario di gioco è locale e cancellabile per profilo.
- Le CSP esistenti (`default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; media-src 'self' data: blob:; connect-src 'self'`) restano invariate; tutti i nuovi asset sono `'self'`.

---

## 9. Architettura tecnica e piano dei file

### 9.1 Moduli proposti

Nuova cartella `js/avventura/` con moduli caricati con `<script defer>` in `index.html` dopo `18-unita.js` (o importati come `window.Avventura`):

| File | Responsabilità |
| --- | --- |
| `js/avventura/store.js` | Store `sillabe.avventura.v1`: load/save, migrazione, profilo, `semi`, `fiori`, `diario`, `capsula`, `missione` |
| `js/avventura/mondi.js` | Dati dei 6 mondi (palette, sfondi, compagni, nomi, frasi di cornice), mapping fase→mondo |
| `js/avventura/sprite.js` | SVG di Lino (8 pose), compagni, oggetti; helper `mountain`, `posa`, `create()`; usa `mascotSVG` per retrocompatibilità |
| `js/avventura/ambient.js` | Sfondo parallasse, strati, particelle; rispetta `reduceMotion`/`focusMode`; `mountWorld(el, mondo)` |
| `js/avventura/audio.js` | Estende `fx()` con i nuovi SFX; musica generativa opzionale; ducking voce |
| `js/avventura/feedback.js` | Coriandoli, fiori, semi, adesivi, `celebra()`, `erroreGentile()`, `annuncia()` |
| `js/avventura/arcade-core.js` | Ciclo di gioco: round, pool, difficoltà adattiva, pausa, ripresa, tastiera/touch unificati, registrazione esiti |
| `js/avventura/giochi/corsa.js` | G1 Corsa delle sillabe |
| `js/avventura/giochi/pesca.js` | G2 Pesca delle sillabe |
| `js/avventura/giochi/giardino.js` | G3 Giardino dei suoni |
| `js/avventura/giochi/robot.js` | G4 Robot componi-parola |
| `js/avventura/giochi/bolle.js` | G5 Bolle e mongolfiere |
| `js/avventura/giochi/mercato.js` | G6 Mercato delle parole |
| `js/avventura/giochi/labirinto.js` | G7 Labirinto di Lino |
| `js/avventura/giochi/astronave.js` | G8 Astronave delle frasi |
| `js/avventura/giochi/officina.js` | G9 Officina dei suoni difficili |
| `js/avventura/giochi/fotogramma.js` | G10 Fotogramma arcade |
| `js/avventura/ui.js` | Rendering del Nido, della mappa, della scheda unità, del diario, del selettore giochi |
| `js/avventura/avventura.js` | Bootstrap: carica store, monta la home, registra i giochi, espone `window.Avventura` |
| `css/avventura.css` | Token `--av-*`, componenti, sprite CSS, animazioni, temi dei mondi, utility accessibilità |

### 9.2 API pubblica proposta

```js
window.Avventura = {
  init(),                                  // legge store, monta Nido, registra i giochi
  mondoCorrente(),                         // { id, nome, fase, unita }
  unitaCorrente(),                         // uid
  giochiPer(uid, momento),                 // elenco schede gioco compatibili
  apriGioco(gameId, { unit, momento }),    // avvia un gioco contestuale
  registraEsito(gameId, esito),            // { unita, momento, round, corretti, aiuti, durata, dettagli }
  aggiornaDiario(),                        // aggiorna UI
  montaAmbiente(el, mondoId),              // sfondo parallasse
  creaSprite(el, spriteId, posa)           // SVG + stato
};
```

`registraEsito()` chiama `onGiocoFine()` / `recordDaGioco()` già presenti in `18-unita.js` e scrive lo store Avventura; non modifica `progress.levels`.

### 9.3 Punti di integrazione con l’esistente

| File / funzione | Modifica |
| --- | --- |
| `index.html` | Aggiunge `<link rel="stylesheet" href="css/avventura.css">` e gli script `js/avventura/*.js` con `defer`; nuovo contenitore `#av-nido` nella home; resta la struttura delle schermate esistenti |
| `js/app/06-schermate.js` | `showScreen()` chiama `Avventura.onScreenChange(name)` per montare/smontare l’ambiente; `SCREENS` immutato salvo eventuale `arcade` |
| `js/app/07-home.js` | `renderHome()` continua a calcolare statistiche e «Continua»; l’HTML della home viene sostituito dal Nido di `Avventura.ui`; `continueLastStep()` invariato |
| `js/app/18-unita.js` | `renderUnita()` mostra il sentiero dei 7 momenti e i giochi del momento tramite `Avventura.giochiPer(uid, momento)`; `apriGiocoUnita()` apre il gioco arcade selezionato; `onGiocoFine()` resta il punto di registrazione |
| `js/viaggio.js` | `renderGiochi()` aggiunge la sezione «Arcade» accanto ai 7 giochi storici; `startGame()` invariato per i giochi esistenti |
| `js/app/04-suoni.js` | `fx(name)` estende i nomi `av-*`; nessuna rottura dei nomi esistenti |
| `js/app/10-aiuti.js` | `mascotSVG()` diventa un caso di `Avventura.sprite` o resta come fallback; `confetti()` resta |
| `js/app/11-risultati.js` | Aggiunge riga «Cosa hai allenato» e, se applicabile, bottone «Gioca ancora» |
| `js/app/15-impostazioni.js` | Nuova sezione «Giochi e movimento»: senza tempo, musica, sprite, particelle, `bassa stimolazione`; usa `Avventura.saveArcadeSettings()` |
| `js/app/16-eventi.js` | Deleghe per i nuovi bottoni del Nido/mappa; attenzione all’ordine con i listener esistenti |
| `js/viaggio-dati.js`, `js/unita-apprendimento.js` | **Nessuna modifica** salvo eventuale export di utility già esistenti; sono fonte di verità |
| `sw.js` | Nuovo `CACHE = "sillabe-v2.16.0-1"` al rilascio; aggiunta di `css/avventura.css`, `js/avventura/*.js` e di eventuali sprite locali ad `ASSETS`; niente precache dei giochi opzionali pesanti |
| `package.json` | Nessuna nuova dipendenza obbligatoria; script `test:avventura` opzionale |
| `docs/improvement-plan/README.md`, `CHANGELOG.md` | Voce di rilascio e riferimento al piano |

### 9.4 Prestazioni, compatibilità, CSP

- **PWA/Electron/Android**: stessi percorsi relativi; nessun `fetch` esterno; `manifest.webmanifest` invariato.
- **Touch/penna/mouse/tastiera**: l’arcade-core astrae i pointer event come `startDrag()`/`startViaggioDrag()` esistenti; supporto `pointercancel`, `lostpointercapture`.
- **DPR e ridimensionamento**: Canvas con `devicePixelRatio` limitato a 2; resize con `ResizeObserver` debounced; nessun layout shift.
- **CSP**: `script-src 'self'` — i nuovi JS sono file locali; `style-src 'self' 'unsafe-inline'` consente style inline già usati; `img-src 'self' data:` consente SVG data URI; Web Audio non richiede permessi.
- **Service worker**: cache-first per audio invariato; per i giochi si può usare la cache standard; nessun asset di gioco > 200 KB precaricato.

---

## 10. Roadmap, priorità e criteri di accettazione

### 10.1 Fasi di rilascio

| Fase | Versione | Priorità | Contenuto | Dipendenze |
| --- | --- | --- | --- | --- |
| **Fondamenta visive** | 2.16.0 | P0 | `css/avventura.css`, `store.js`, `mondi.js`, `sprite.js` (Lino 8 pose + 5 compagni), `ambient.js`, Nido (home), sentiero dei 7 momenti, nuovo `fx` | — |
| **Arcade dei 7 momenti** | 2.17.0 | P0 | `arcade-core.js`, G1 Corsa, G2 Pesca, G3 Giardino, G4 Robot, G9 Officina, G10 Fotogramma; `giochiPer(uid, momento)`; diario e semi | 2.16 |
| **Mondi e percorso** | 2.18.0 | P1 | Mappa dei 6 mondi, `unita` ridisegnata, G5 Bolle, G6 Mercato, G7 Labirinto, G8 Astronave, capsula del ripasso, missione del giorno | 2.17 |
| **Rifinitura e collaudo** | 2.19.0 | P1 | Profili «Gioca come preferisci», musica generativa, adesivi/compagni, pannello docente, collaudo con bambini e insegnanti, rifiniture | 2.18 |
| **Estensioni** | 2.20+ | P2 | Altri mondi/lingue? No: solo perfezionamento dei giochi esistenti, nuove modalità per G1/G8, eventuali clip vocale di cornice | 2.19 |

### 10.2 Priorità P0/P1/P2

- **P0**: Nido, sentiero momenti, Lino con più pose, G1–G4, G9, feedback accessibile, store con migrazione, test verdi.
- **P1**: mappa dei mondi, G5–G8, G10, compagni, diario, musica, profili di adattamento.
- **P2**: estensioni, adesivi speciali, sfondi stagionali, ottimizzazioni fini.

### 10.3 Criteri di accettazione (testabili)

| ID | Criterio | Verifica |
| --- | --- | --- |
| AV-01 | Dalla home c’è una sola azione primaria «Continua» e un solo pulsante «Giochi»; nessun menu a fisarmonica necessario per iniziare | `test:visual` + revisione manuale |
| AV-02 | La mappa mostra 6 mondi e 20 unità con stato leggibile senza colore | Screenshot + test manuale |
| AV-03 | Ogni unità propone almeno 2 giochi arcade compatibili con il momento e l’abilità, filtrati sull’unità corrente | Test automatico su `Avventura.giochiPer(uid, momento)` per tutte le 20 unità |
| AV-04 | Un gioco arcade usa solo sillabe/parole/frasi già presenti negli archivi e clip audio esistenti | Test di integrità: ogni contenuto ha clip in `audio/` |
| AV-05 | Nessun gioco richiede tempo, drag, o più di un dito; tutto è giocabile con tap e con tastiera | Test manuale + `test:typing` |
| AV-06 | Con `reduceMotion`, `focusMode` o `prefers-reduced-motion` non ci sono parallasse, scie, petali, scorrimenti | Test con flag + ispezione |
| AV-07 | Con audio spento ogni feedback essenziale è ancora visibile e leggibile | Test manuale |
| AV-08 | Al 200% di zoom e a 320 px nessun comando è coperto o irraggiungibile | `test:layout`, `test:typing` manuale |
| AV-09 | I dati esistenti (`sillabe.progress.v2`, `sillabe.viaggio.v1`, `sillabe.units.v1`) non cambiano formato; lo store Avventura nasce e migra senza perdite | Test di migrazione con fixture |
| AV-10 | Le stelle dei livelli frase e i trofei esistenti non cambiano significato | `npm run test:audio`, `test:voce` + test dedicato |
| AV-11 | Nessuna richiesta di rete, nessuna violazione CSP, precache offline completa dopo il primo avvio | Test offline + console |
| AV-12 | Le animazioni rispettano i budget: 60 fps su tablet modesti, nessun frame > 32 ms durante i giochi | Profilazione manuale |
| AV-13 | I bambini completano un gioco senza aiuti adulti in 60–90 s e sanno dire cosa hanno allenato | Collaudo con 6–8 bambini |
| AV-14 | Un insegnante legge nel pannello: unità, momenti, giochi, aiuti, suggerimenti di ripasso | Revisione manuale |
| AV-15 | `npm test` completo verde, `validate`, `test:visual`, `test:layout`, `test:smoke` inclusi | CI locale |

### 10.4 Test automatici da aggiornare o aggiungere

- Estendere `scripts/validate.js` / `scripts/audio/verify.js` se necessario per i nuovi asset.
- Nuovo `scripts/avventura/verify.js` (o `npm run test:avventura`):
  - tutte le 20 unità hanno ≥ 2 giochi compatibili;
  - ogni gioco referenzia schede e contenuti esistenti (nessun contenuto orfano);
  - lo store Avventura migra da store vuoto/pieno senza errori;
  - i 10 giochi sono registrati e i loro metadata (abilità, momenti) completi.
- `test:visual`/`test:layout`/`test:smoke` aggiornati per il nuovo Nido; mantenere i selettori esistenti usati dagli smoke test o aggiornarli insieme.
- `test:typing` per i timer? No: verificare che la tastiera fisica funzioni nei giochi.

### 10.5 Collaudo con bambini e insegnanti

- **Sessione osservata** (6–8 bambini, 5–8 anni, 20–30 min): tempo di primo contatto con «Continua», capacità di avviare un gioco dell’unità, reazioni a errori e feste, uso del solo tocco.
- **Domande**: «Cosa hai fatto oggi?», «Cosa hai imparato?», «Quale gioco vuoi rifare?», «C’è qualcosa che ti ha confuso?».
- **Indicatori**: completamento autonomo ≥ 80%, richieste di aiuto < 2 per sessione, nessun segno di sovraccarico; commenti qualitativi su sprite e musica.
- **Insegnanti**: leggibilità del pannello, utilità della capsula del ripasso, rispetto dei tempi di classe.

### 10.6 Rischi e mitigazioni

| Rischio | Prob. | Impatto | Mitigazione |
| --- | --- | --- | --- |
| Sovraccarico visivo e distrazione | Alta | Alto | Palette controllate, max 1–2 sprite animati in scena, `focusMode`/`reduceMotion`, bassa stimolazione, niente autoplay |
| Accessibilità motoria (drag, mira, velocità) | Alta | Alto | Tutto giocabile con tap/tastiera; nessun timer obbligatorio; target ≥ 48 px; aria-label |
| Regressione didattica (il gioco oscura l’apprendimento) | Media | Alto | Giochi sempre legati al momento/abilità; ritorno all’unità a fine round; nessun contenuto fuori archivio; matrice di copertura |
| Frustrazione/ansia da prestazione | Media | Alto | Nessun game over; errori gentili; suggerimenti; difficoltà adattiva solo in su; nessuna classifica |
| Peso asset e prestazioni tablet vecchi | Media | Medio | SVG + Web Audio, PNG solo se necessario, budget indicato, lazy load, pool di particelle |
| Frammentazione con i 7 giochi esistenti | Media | Medio | I giochi del Viaggio restano accessibili; la libreria arcade si aggiunge come sezione «Arcade» e `giochiPer()` li include come fallback |
| Rottura test esistenti | Media | Medio | Selettori esistenti preservati, test aggiornati nella stessa PR, rollout per fasi |
| Accessibilità schermo/voce | Bassa | Medio | `aria-live`, ruoli, focus trap già presente in `openSheet()`; test manuale VoiceOver |

---

## 11. Materiali pronti per lo sviluppo

### 11.1 Palette dei 6 mondi

| Mondo | Primario | Scuro | Sfondo | Secondario | Testo su primario |
| --- | --- | --- | --- | --- | --- |
| A Radura dei Suoni | `#FFC83D` | `#C98F12` | `#FFF4CC` | `#FFE9A0` | `#4A2C00` |
| B Prato delle Sillabe | `#58B368` | `#2E7D46` | `#E6F7E9` | `#A8E06B` | `#0B3D1E` |
| C Bosco dei Suoni che Cambiano | `#F28C28` | `#B85E10` | `#FFF0E0` | `#FFC078` | `#4A2200` |
| D Officina delle Forme | `#2E8B94` | `#1A5B63` | `#E2F4F5` | `#7FD1D8` | `#062F33` |
| E Villaggio delle Frasi | `#8E6FD8` | `#5C43A0` | `#EEE8FC` | `#C7B6F0` | `#2A1A5C` |
| F Castello della Padronanza | `#E86A7A` | `#A83E52` | `#FDE8EC` | `#FFB3BE` | `#5C1424` |

Neutri: `--ink:#25384d`, `--ink-soft:#5a7189`, `--paper:#ffffff`, `--cream:#fff7e8`, `--line:#d8e6f2` (già in `css/app.css`). Focus: `#FF8A00`.

### 11.2 Tabella token CSS

| Token | Valore | Uso |
| --- | --- | --- |
| `--av-mondo-*` | palette §11.1 | Cornice, bottoni, focus del mondo |
| `--av-radius` / `--av-radius-sm` | 22 px / 14 px | Card, bottoni, HUD |
| `--av-shadow-1` / `--av-shadow-2` | 0 4px 0 rgba… / 0 12px 30px rgba… | Bottoni / card |
| `--av-ease-out` | `cubic-bezier(.22,1,.36,1)` | Transizioni |
| `--av-ease-bounce` | `cubic-bezier(.34,1.56,.64,1)` | Presa, pop |
| `--av-dur-fast` / `--av-dur` / `--av-dur-slow` | 140 / 240 / 420 ms | Micro-interazioni / transizioni / mondo |
| `--av-hud-h` | 56 px | Altezza HUD |
| `--av-touch` | 56 px | Target minimo consigliato nei giochi |
| `--av-sprite-scale` | 1 | Scala sprite, modificabile |

### 11.3 Catalogo animazioni (estratto operativo)

```css
@keyframes avBreathe { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-2px) scale(1.02)} }
@keyframes avBloom { 0%{transform:scale(.2) rotate(-12deg);opacity:0} 70%{transform:scale(1.12) rotate(2deg);opacity:1} 100%{transform:scale(1) rotate(0)} }
@keyframes avPick { 0%{transform:scale(1)} 50%{transform:scale(1.08)} 100%{transform:scale(1)} }
@keyframes avBob { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
@keyframes avPop { 0%{transform:scale(1);opacity:1} 100%{transform:scale(1.6);opacity:0} }
@keyframes avShakeSoft { 0%,100%{transform:translateX(0)} 30%{transform:translateX(-4px)} 60%{transform:translateX(4px)} }
@keyframes avFall { 0%{transform:translateY(-10vh) rotate(0);opacity:0} 10%{opacity:1} 100%{transform:translateY(88vh) rotate(360deg);opacity:0} }
```

Tutte le classi `.av-anim-*` sono annullate da:
```css
@media (prefers-reduced-motion: reduce){ .av-anim-*{animation:none!important} }
body.reduce-motion .av-anim-*{animation:none!important}
body.focus-mode .av-anim-ambient{animation:none!important}
```

### 11.4 Schema JSON: configurazione di un gioco

```json
{
  "id": "corsa",
  "nome": "Corsa delle sillabe",
  "icona": "🏃",
  "mondi": ["B", "C", "E"],
  "momenti": ["riconosco", "leggo"],
  "abilita": ["AS", "ME", "SI", "PA", "VE"],
  "round": { "min": 5, "default": 6, "max": 8 },
  "durataSec": { "default": 60, "senzaTempo": null },
  "contenuti": { "fonti": ["unitaSillabe", "unitaParole"], "filtro": "unitaCorrente", "ripasso": 0.25 },
  "controlli": ["tap", "drag", "keyboard"],
  "accessibilita": { "senzaTempo": true, "soloTap": true, "reducedMotion": "statico" },
  "difficolta": { "alternative": [2, 3, 4], "velocita": ["lenta", "normale"] },
  "premi": { "semi": 1, "fiore": "sillaba-corretta" }
}
```

### 11.5 Matrice di assegnazione giochi per unità (estratto)

| Unità | Giochi consigliati |
| --- | --- |
| U01 Le vocali | G3 Giardino, G10 Fotogramma, G2 Pesca (vocali) |
| U02 Sillaba come pezzo | G2, G4 Robot (lettere), G10 |
| U03–U05 Famiglie | G1 Corsa, G4 Robot, G6 Mercato, G2 |
| U06–U07 C e G | G5 Bolle, G9 Officina, G3 Giardino |
| U08–U10 Gruppi | G9, G5, G1, G3 |
| U11–U13 Forma difficile | G4, G7 Labirinto, G1, G10 |
| U14–U17 Frasi | G8 Astronave, G7, G6 |
| U18–U20 Padronanza | Tutti + Sfida del mondo (round misto) |

Regola: `Avventura.giochiPer(uid, momento)` parte da questa matrice, la incrocia con `giochiDiUnita(uid)` (per i giochi del Viaggio) e con `unitaSillabe(uid)` / `unitaParole(uid)` per verificare che ci siano contenuti; se un gioco non ha contenuti sufficienti, non viene mostrato.

### 11.6 Checklist di accessibilità per ogni gioco

- [ ] Giocabile interamente con tap (senza drag), con drag, con tastiera.
- [ ] Istruzione: testo breve + voce + icona; ripetibile con un pulsante.
- [ ] Nessun tempo obbligatorio; timer solo se attivato.
- [ ] Target ≥ 48 px (56 nei giochi); spaziatura ≥ 8 px.
- [ ] Contrasto ≥ 4.5:1; stato mai solo con colore.
- [ ] `reduceMotion`, `focusMode`, `bassa stimolazione` rispettati.
- [ ] Nessun flash; animazioni ≤ 3 Hz.
- [ ] Pausa sempre raggiungibile; uscita senza perdere i progressi già fatti.
- [ ] Feedback di successo/errore anche visivo e testuale, oltre che sonoro.
- [ ] `aria-live` per round, esito, suggerimenti.
- [ ] Testo ingrandito al 150% senza sovrapposizioni.
- [ ] Funziona con audio spento.

### 11.7 Checklist di implementazione per file

- [ ] `index.html`: link CSS, script defer, contenitore Nido, CSP invariata.
- [ ] `css/avventura.css`: token, mondi, sprite, animazioni, utility, media query.
- [ ] `js/avventura/store.js`: schema, migrazione, save debounced.
- [ ] `js/avventura/mondi.js`: 6 mondi, palette, compagni, mappature.
- [ ] `js/avventura/sprite.js`: Lino 8 pose, 5 compagni, oggetti.
- [ ] `js/avventura/ambient.js`: 6 sfondi, particelle, rispetto riduzioni.
- [ ] `js/avventura/audio.js`: SFX `av-*`, musica generativa opzionale.
- [ ] `js/avventura/feedback.js`: celebrazioni, errori gentili, adesivi.
- [ ] `js/avventura/arcade-core.js`: round, pool, adattività, pausa, input.
- [ ] `js/avventura/giochi/*.js`: 10 giochi.
- [ ] `js/avventura/ui.js`: Nido, mappa, sentiero, diario.
- [ ] `18-unita.js`: sentiero 7 momenti, giochi per momento.
- [ ] `07-home.js`: Nido.
- [ ] `06-schermate.js`: montaggio/smontaggio ambiente.
- [ ] `viaggio.js`: sezione Arcade.
- [ ] `15-impostazioni.js`: sezione Giochi e movimento.
- [ ] `sw.js`: nuova CACHE e asset.
- [ ] `README.md`, `CHANGELOG.md`, `docs/improvement-plan/README.md`.

---

## 12. Checklist finale

### Per un insegnante
- [ ] Il bambino capisce da solo dove cliccare per continuare?
- [ ] I giochi usano solo suoni/parole già studiati nell’unità?
- [ ] Posso vedere cosa ha fatto e cosa gli serve ripassare, senza voti né classifiche?
- [ ] Posso fermare tutto con un pulsante e scegliere attività senza tempo?
- [ ] Il gioco non sostituisce lettura, ascolto e scrittura, ma li allena?

### Per un genitore
- [ ] L’app non chiede dati, non ha pubblicità, non ha acquisti e funziona offline?
- [ ] Posso spegnere suoni, musica, animazioni e movimenti?
- [ ] Mio figlio gioca senza sentirsi in colpa per un errore?
- [ ] Le ricompense non spingono a giocare senza fine (niente streak, niente «devi tornare»)?

### Per un bambino
- [ ] «C’è Lino che mi aiuta, e quando sbaglio non si arrabbia.»
- [ ] «Il fiore cresce quando imparo una sillaba.»
- [ ] «Posso giocare a pesca, corsa, robot, bolle e astronave con le cose che sto imparando.»
- [ ] «Se voglio, posso toccare solo, senza trascinare.»

### Per uno sviluppatore
- [ ] Nessuna dipendenza nuova obbligatoria; build e test esistenti verdi.
- [ ] Contenuti solo dagli archivi esistenti; nessuna clip nuova non dichiarata.
- [ ] Store esistenti intatti; `sillabe.avventura.v1` con migrazione testata.
- [ ] CSP, offline e service worker aggiornati e verificati.
- [ ] Le 15 accettazioni AV-01…AV-15 hanno evidenza.
- [ ] I 10 giochi hanno almeno uno smoke test e una prova con tastiera e touch.
- [ ] Documentazione e CHANGELOG aggiornati; audit utente non toccato.

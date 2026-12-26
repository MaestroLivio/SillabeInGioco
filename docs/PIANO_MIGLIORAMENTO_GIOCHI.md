# Sillabe in Gioco — Piano di miglioramento dei giochi

**Documento di piano** · base `v2.17.0` · obiettivo: portare i giochi dell'app da 10 quiz travestiti a un'avventura unica in cui **tutto è gioco e il gioco è il percorso**.

> **Nota di metodo.** Questo piano è stato prodotto seguendo `docs/PROMPT_MIGLIORAMENTO_GIOCHI.md`. Le affermazioni sullo stato attuale sono state verificate sui file del repository; le stime di sforzo sono indicative (giorni-uomo di una persona che conosce il codice) e vanno ricalibrate dopo la fase 0.

> **Stato di attuazione — Fase 0 completata.** Realizzati: motore di scena (`js/avventura/motore/anim.js`, `scena.js`, `feedback.js`, `a11y.js`, `disegno.js`), contratto di evidenze (`js/avventura/evidenze.js`), registro scene (`js/avventura/scene/registro.js`), i due vertical slice richiesti dal ticket T0.1 — **Corsa delle sillabe → La Corsa dei Semi di Luce** (`scene/corsa.js`) e **Tachitoscopio → Il Proiettore del Castello** (`scene/proiettore.js`, riusato da Fotogramma arcade) — più l'archetipo **L'Eco del Gufo** (`scene/eco.js`). Integrazione: le scene compaiono nel Nido, nella scheda unità e nella mappa; i giochi `corsa` e `fotogramma` usano il motore tramite `montaScena`; le evidenze alimentano `unitaRecord`. Test: `npm run test:avventura` esteso e nuovo `npm run test:avventura:contratto`; collaudo headless Chrome delle scene (partita completa, pausa, riduci-animazioni, evidenze). Dettagli in `docs/DIREZIONE_ARTISTICA.md`. Prossimo passo: Fase 1 (§11).

---

## Indice

0. [Sintesi esecutiva](#0-sintesi-esecutiva)
1. [Diagnosi basata sul codice](#1-diagnosi-basata-sul-codice)
2. [Visione e direzione artistica](#2-visione-e-direzione-artistica)
3. [Personaggi e narrativa](#3-personaggi-e-narrativa)
4. [Gamificazione dell'intero percorso: da esercizi a giochi](#4-gamificazione-dellintero-percorso-da-esercizi-a-giochi)
5. [Integrazione nel percorso](#5-integrazione-nel-percorso)
6. [Riprogettazione dei 10 giochi](#6-riprogettazione-dei-10-giochi)
7. [Motore e architettura](#7-motore-e-architettura)
8. [Asset grafici e audio](#8-asset-grafici-e-audio)
9. [Gamification e motivazione](#9-gamification-e-motivazione)
10. [Accessibilità e inclusione](#10-accessibilità-e-inclusione)
11. [Roadmap per fasi](#11-roadmap-per-fasi)
12. [Verifica e misure](#12-verifica-e-misure)
13. [Prossimo passo operativo](#13-prossimo-passo-operativo)

---

## 0. Sintesi esecutiva

### La visione in una pagina

Oggi **Sillabe in Gioco** è, per il bambino, due app sovrapposte: un percorso didattico fatto di schermate-esercizio (Viaggio, Prima parola, Parole, Frasi, Esercizi, Suoni difficili, Tachitoscopio, Storie) e un'isola arcade di 10 giochi che si aprono in un overlay separato. I 10 giochi promettono azioni (correre, pescare, scoppiare bolle, attraversare un labirinto, riparare un macchinario) che nella realtà sono tutte la stessa cosa: **toccare una delle 3–4 opzioni**.

Il piano trasforma l'app in **un'unica avventura**: *Lino e la Valle delle Sillabe*. Il curricolo (6 fasi, 20 unità, 7 momenti, 9 abilità, soglie di padronanza) resta identico e verificabile; cambia la sua pelle: **ogni schermata del bambino è una scena o un gioco**, con luogo, personaggi, obiettivo, meccanica vissuta, grafica, suono e ricompensa. I 10 giochi diventano le **tappe giocabili del percorso**; le attività oggi chiamate «esercizi» diventano **scena del mondo** con la stessa qualità. I menu restano sobri: la ricchezza vive dentro il gioco.

### I 5 interventi che fanno il salto

| # | Intervento | Perché è decisivo | Priorità |
|---|---|---|---|
| 1 | **Motore di scena unico** (`js/avventura/motore/`) per giochi e attività | Oggi `arcade-core.js` sa solo mostrare HTML e attendere un click: senza loop, entità, animazione e input adapter non può esistere un vero gioco. Il motore abilita tutto il resto ed espone un **contratto di evidenze** unico verso il curricolo. | P0 |
| 2 | **Un solo percorso-ludoteca**: mappa, unità e 7 momenti diventano capitoli e missioni; i giochi si aprono da lì e restituiscono evidenze | Elimina la frattura «esercizi vs giochi»; il bambino gioca *per* avanzare, non gioca *a parte*. | P0 |
| 3 | **Vertical slice di qualità** su *Corsa delle sillabe* e su un'attività del percorso (*Tachitoscopio → Il proiettore del castello*) | Fissa lo standard visivo, sonoro e di feedback, e dimostra che anche un esercizio può diventare gioco senza perdere rigore didattico. | P0 |
| 4 | **10 giochi completi** con verbi distinti, trama, ambientazione, personaggi, grafica animata, audio e progressione | È il cuore percepibile del salto: 10 esperienze memorabili, non 10 varianti dello stesso quiz. | P1 |
| 5 | **Conversione di tutte le attività del percorso in scene di gioco** + gamification estesa (Album delle avventure, Imprese, Lanterna del ricordo, reazioni dei compagni) | Rende vera la promessa «niente esercizi e poi giochi»: ogni minuto nell'app è gioco guidato, con motivazione intrinseca. | P1–P2 |

### Sforzo, tempi, rischi

| Voce | Stima indicativa |
|---|---|
| Fase 0 — motore, design system, 2 vertical slice | 4 settimane |
| Fase 1 — percorso integrato (mappa, unità, momenti, contratto evidenze) | 4 settimane |
| Fase 2 — 10 giochi completi (3 ondate) | 8 settimane |
| Fase 3 — conversione attività del percorso (Viaggio, Prima parola, Parole, Frasi, Esercizi, Suoni difficili, Tachitoscopio, Storie, Scrittura) | 8–10 settimane |
| Fase 4 — gamification estesa, rifinitura, collaudo accessibilità e prestazioni | 4 settimane |
| **Totale** | **~28–30 settimane** (una persona; parallelizzabile su grafica/audio) |

**Budget indicativi**: +6–10 MB di asset locali complessivi (di cui ~1,5 MB per mondo), nessuna richiesta di rete, +1 modulo JS del motore (~35–45 KB minificato). Peso massimo per singola scena: 600 KB.

**Rischi principali e mitigazioni**

| Rischio | Mitigazione |
|---|---|
| La ricchezza grafica rallenta tablet/Chromebook modesti | Motore con Canvas/WebGL solo dove serve, tile e atlanti, cap particelle, modalità «riduci animazioni» e «concentrazione» con varianti statiche, budget fps misurato in fase 0. |
| Il gioco «copre» l'obiettivo didattico | Contratto di evidenze unico, test automatici di copertura attività→abilità, revisione didattica delle scene prima del rilascio. |
| Le meccaniche richiedono riflessi o lettura | Regola del «turno calmo»: nessuna scena scorre mentre il bambino deve decidere; input multipli; durata decisione illimitata. |
| Scope creep | Vertical slice come contratto di qualità; ogni gioco ha criteri di «finito»; tagli espliciti in fondo alla roadmap. |
| Migrazione dati | Store `sillabe.avventura.v1` retrocompatibile; i progressi didattici restano negli store attuali; nessuna cancellazione. |

---

## 1. Diagnosi basata sul codice

### 1.1 I 10 giochi arcade

Tutti i file stanno in `js/avventura/giochi/` e misurano 44–69 righe. Il motore è `js/avventura/arcade-core.js` (494 righe). Ogni gioco registra una definizione con `renderRound(api)` che scrive HTML nel `#avGameHost` e attende `api.answer(ok)`.

| Gioco (file) | Verbo promesso | Cosa fa davvero oggi | Gap principale | Rischio |
|---|---|---|---|---|
| Corsa delle sillabe (`corsa.js`, 52 righe) | Correre | Mostra 3 pulsanti-sillaba e un puntino che si sposta a destra se rispondi | Nessuna corsa, nessun movimento, nessun percorso | Altissimo: il nome è una promessa non mantenuta |
| Pesca delle sillabe (`pesca.js`, 57 righe) | Pescare | Cattura la sillaba sentita tra opzioni | Nessuna canna, nessuno stagno, nessun pesce | Alto |
| Giardino dei suoni (`giardino.js`, 55 righe) | Far sbocciare | Fiaba-sfondo con scelta del suono | Nessuna crescita, nessuna cura | Alto |
| Robot componi-parola (`robot.js`, 69 righe) | Montare | Ordina i pezzi della parola | Nessun robot, nessun assemblaggio animato | Medio |
| Bolle e mongolfiere (`bolle.js`, 45 righe) | Scoppiare bolle | Sceglie la grafia giusta | Nessuna bolla che sale/scoppia | Alto |
| Il mercato delle parole (`mercato.js`, 54 righe) | Servire un cliente | Sceglie la parola | Nessun banco, nessun cliente | Medio |
| Il labirinto di Lino (`labirinto.js`, 69 righe) | Attraversare | Sceglie la porta giusta | Nessun labirinto, nessun movimento | Alto |
| Astronave delle frasi (`astronave.js`, 54 righe) | Pilotare | Riordina parole | Nessuna astronave, nessuna partenza | Medio |
| Officina dei suoni difficili (`officina.js`, 44 righe) | Riparare | Sceglie la grafia | Nessun macchinario, nessuna riparazione | Alto |
| Fotogramma arcade (`fotogramma.js`, 61 righe) | Ricordare | Guarda e ritrova la parola | Nessun proiettore, nessuna esposizione scenica | Medio |

**Difetti strutturali del motore attuale** (`arcade-core.js`):

- `renderRound()` azzera `host.innerHTML` e invoca `def.renderRound(api)`: non esiste un loop di gioco, né stato di scena, né `requestAnimationFrame`.
- `answer(ok, opts)` gestisce solo esito e ritardo fisso (700 ms se corretto, 950 ms dopo un errore) prima del round successivo: il feedback è un lampeggio, non un evento di gioco.
- Nessun supporto per entità, collisioni, camera, timeline, animazioni di sprite, audio posizionale, pausa del loop.
- `fine()` assegna stelle (soglie 0,9 / 0,6), semi (1–3), adesivi `primo-gioco` e `gioco-<id>`, compagno del mondo a 2+ stelle, capsula del ripasso se ci sono aiuti; il tutto è **slegato** dal curricolo: `onGiocoFine` è l'unico aggancio e non passa da un contratto di evidenze per abilità.
- `giochiPer()` filtra per `mondi` e `momenti` dichiarati nei file gioco, non per contenuti reali dell'unità; alcune unità (es. U19 «Scrivere e dettare») hanno `giochi: []` nel dato curricolare.
- Non esiste un registro delle attività del percorso: `js/app/19-percorsi.js` ha sei tab (Frasi, Parole, Unità, Viaggio, Giochi, Allenamento) e ogni tab apre moduli diversi.

### 1.2 La frattura esercizio/gioco

| Area | File chiave | Stato attuale | Punti d'ingresso |
|---|---|---|---|
| Unità di apprendimento | `js/unita-apprendimento.js` (361 righe), `js/app/18-unita.js` (1.791 righe) | 6 fasi, 20 unità, 7 momenti, 9 abilità, padronanza e «da rivedere» (7/14/30 gg) | `#screen-unita`, scheda unità, sentiero momenti |
| Viaggio delle sillabe | `js/viaggio-dati.js` (2.608 righe), `js/viaggio.js` (2.645 righe) | 136 unità, 469 parole, 313 frasi, ~1.971 esercizi generati su 40 modelli, 4 modalità frase, 130 lezioni, 22 clip, 7 giochi (mercato, bosco, trenino, pesca, ponte, detective, famiglie), pannello docente | `#screen-viaggio` |
| Prima parola | `js/app/08-livello.js`, dati in `01-dati.js` | 12 tappe, 120 esercizi (vocali, consonanti, digrammi, gruppi, prima parola) | `#screen-syll` |
| Formazione di parole | `js/app/08-livello.js`, `#screen-words` | 20 parole da comporre (lettere o sillabe), poi scrittura con tastiera flottante | `#screen-words` |
| Le frasi | `js/app/08-livello.js`, `#screen-level` | 40 livelli in 4 percorsi, trascinamento tessere, ⌨️ Scrivi, suggerimento, stampa | `#screen-level` |
| Esercizi | `js/app/12-esercizi.js` | Sessione di 8 domande, 4 tipi (ascolto, sillaba iniziale, conteggio, lacuna), quiz misto o suoni difficili | `#screen-exercises` |
| Suoni difficili | `js/app/01-dati.js` (`SOUND_ITEMS`), `12-esercizi.js` | 20 schede: ascolta la parola, scegli la grafia tra 4 | dentro `#screen-exercises` |
| Tachitoscopio | `js/app/17-tachitoscopio.js` (600 righe) | 4 tipi (riconoscimento, richiamo scritto, associazione immagine-parola, ricostruzione), 3 configurazioni, esposizione manuale, nessun timer di risposta | `#screen-tachy` |
| Storie illustrate | `js/app/07-home.js`, `#screen-stories` | 4 storie, 3 scene, completa la frase e riordina le parole | `#screen-stories` |
| Avventura (Lino) | `js/avventura/ui.js`, `mondi.js`, `store.js`, `ambient.js`, `sprite.js`, `audio.js`, `feedback.js` | Nido, mappa 6 mondi/20 unità, Diario, missione del giorno, semi, fiori, adesivi, capsula; hub «Giochi arcade»; 10 giochi in overlay | `#screen-avventura`, `#av-nido`, `#uArcadeGames`, `#avUnitGames`, `#av-arcade` |
| Giochi del Viaggio | `js/viaggio.js` (`GIOCHI` a riga 68) | 7 giochi che riusano modelli di esercizi (mercato, bosco, trenino, pesca, ponte, detective, famiglie) | tab Giochi del Viaggio, `#vGiochi` |
| Trofei e stampa | `js/app/14-trofei.js`, `13-stampa.js` | Trofei cumulativi; scheda A4 del livello | `#screen-trophies`, stampa |
| Impostazioni | `js/app/15-impostazioni.js` (310 righe) | Testo 90–150%, voce, maiuscolo, lettura, ambiente, SFX, lettura automatica, riga suggerimento, riduci animazioni, concentrazione, esercizio docente | pannello impostazioni |

**Conseguenze per il bambino**: la stessa sillaba può essere affrontata in 5–6 modi visivamente diversi (Viaggio, Prima parola, Esercizi, Tachitoscopio, gioco arcade, gioco del Viaggio) senza che l'esperienza sia unitaria; i 10 giochi arcade non usano i giochi del Viaggio né le unità in modo coerente; il pulsante «Giochi» nel menu Percorsi convive con «Apri i giochi arcade» dentro il Viaggio.

### 1.3 Feedback, audio, grafica, accessibilità: stato e gap

| Ambito | Cosa esiste | Gap |
|---|---|---|
| Grafica | `sprite.js`: Lino in 8 pose (SVG 100×100), 6 compagni (5 di mondo + Nebbia Blu); `ambient.js`: 4 strati CSS + particelle emoji; 67 illustrazioni originali per frasi/parole; `css/avventura.css` 256 righe | Nessun ciclo di animazione; nessuna scena disegnata per i giochi; i personaggi sono icone, non abitanti del luogo; nessuna luce/atmosfera dedicata |
| Audio | `avventura/audio.js`: 12 SFX sintetici `av-*`, musica generativa a 4 note spenta di default; voce Piper «Serena» registrata; 30 fonemi; 22 clip del Viaggio | Nessun tema musicale per mondo, nessun ambiente sonoro, nessun audio legato all'azione di gioco |
| Feedback | `avventura/feedback.js`: pioggia di ✨, `confetti()` a 2+ stelle, classe `av-wrong`, `av-pop`; CSS shake/pop | Tutto il feedback è per round, non per evento di gioco; niente fasce piccolo/medio/grande; niente hit-stop, squash, flash, number pop contestuali |
| Accessibilità | Riduci animazioni, concentrazione, testo 90–150%, tutto maiuscolo, lettura automatica, tastiera (frecce + Invio, R, Esc) in `arcade-core.js`; focus sul primo `[data-av-choice]` | I nuovi giochi non hanno ancora uno standard; alcune scelte sono solo colore (`av-correct`/`av-wrong`); manca una checklist per gioco |
| Test | `scripts/avventura/verify.js`: 10 giochi registrati, metadati, `renderRound`, compatibilità primo momento, mappa 6 fasi; `npm test` con 20+ script | Nessun test su loop, input, evidenze didattiche, accessibilità, prestazioni, offline degli asset |

### 1.4 Cosa funziona e va conservato

- **Il curricolo**: dati, prerequisiti, momenti, abilità, padronanza, «da rivedere» (`js/unita-apprendimento.js`, `js/app/18-unita.js`).
- **Il sistema voce e fonemi**: Piper «Serena», varianti sillabiche (`js/fonemi.js`), 30 fonemi, clip del Viaggio; nessuna regressione consentita.
- **Le illustrazioni esistenti** (67 scene + schede parole): riusabili come punto di partenza e riferimento di stile.
- **L'impianto dell'Avventura**: mondi, compagni, semi, fiori, adesivi, Diario, capsula del ripasso, missione del giorno (`store.js`, `ui.js`).
- **Il rispetto dei vincoli**: nessun tempo obbligatorio, nessun game over, errore gentile, offline, nessun dato remoto.
- **L'architettura leggera**: IIFE, nessun framework, `sw.js` con precache; i test esistenti.

---

## 2. Visione e direzione artistica

### 2.1 Identità: «libro illustrato che prende vita»

**Nome della direzione**: *Valle Illustrata Animata*. Ogni gioco deve sembrare una doppia pagina di un albo illustrato che si anima quando Lino entra: **forme morbide e arrotondate, contorni caldi e sicuri, colori pastello ad alta luminosità con 2–3 accenti saturi per scena, luce direzionale morbida con ombre lunghe e calde, texture carta/acquerello appena percepibile, nessun realismo, nessun nero puro, nessun dettaglio che disturbi la lettura della sillaba**.

- **Lettura a colpo d'occhio**: in ogni scena si distinguono subito (1) l'oggetto da leggere (sillaba/parola/frase), (2) Lino o il compagno, (3) l'obiettivo. Il resto è atmosfera.
- **Tipografia in-game**: stampato maiuscolo, font ad alta leggibilità (già in app: tondo con `a` a pancia singola dove possibile), corpo ≥ 28 px a 1280×720, spaziatura ampia; le lettere sono **oggetti di scena** (tessere di legno, foglie, lanterne, vagoni, tasti di metallo), non etichette HTML appoggiate sopra.
- **Colore + forma**: ogni sillaba/parola ha sempre un contorno, una forma e un'icona oltre al colore; il feedback corretto/errato non è mai affidato al solo verde/rosso (✓/↻ + suono + movimento).
- **Animazione**: 12 fps per i personaggi (stile illustrato), 60 fps per camera/particelle; easing `out-back` per le comparse, `out` per gli atterraggi, `in` solo per le anticipazioni. Ogni scena ha un **respiro** (foglie, acqua, lucciole, vapore, stelle) anche quando il bambino non fa nulla, disattivabile con «riduci animazioni».
- **Menu sobri**: home, elenchi, impostazioni e pannello docente restano come sono (struttura e stile attuali). Gli unici cambiamenti di menu sono i punti d'ingresso verso il gioco unificato.

### 2.2 Palette e scena tipo per i 6 mondi

| Mondo | Fase / unità | Palette (ruoli) | Luce e atmosfera | Scena tipo | Compagno |
|---|---|---|---|---|---|
| **A · La Radura dei Suoni** | A, U01–U02 | Verde tenero, giallo sole, azzurro cielo, accento arancio-fiore | Mattina, raggi tra le foglie, polline luminoso | Radura con tronchi cavi, api che trasportano lettere, stagno dei riflessi | Gufo Maestro (guida dall'alto) |
| **B · Il Prato delle Sillabe** | B, U03–U05 | Verde prato, rosa pesca, lilla, azzurro acqua | Mezzogiorno luminoso, brezza, ombre corte | Prato a terrazze di fiori-sillaba, farfalle-portaseme, ruscello | Coniglietta Pippo |
| **C · Il Bosco dei Suoni che Cambiano** | C, U06–U10 | Verde bosco profondo, ambra, viola muschio, bagliore lucciola | Crepuscolo con luci calde, nebbia bassa, lucciole C/G | Sentieri biforcuti, alberi cavi con due bocche sonore, radure-lanterna | Riccio Pungo |
| **D · L'Officina delle Forme** | D, U11–U13 | Ruggine calda, ottone, blu petrolio, lampi arancio | Interno caldo, luce di fornace e lampade a olio, vapore | Capannone con ingranaggi, nastri, zattere, cannoni di vapore | Volpe Fiamma |
| **E · Il Villaggio delle Frasi** | E, U14–U17 | Terracotta, ocra, verde oliva, cielo serale | Tardo pomeriggio, lanterne accese, ombre lunghe | Piazzetta con case-parola, ponte di corda, banchi del mercato, vagoni | Ranocchia Rina |
| **F · Il Castello della Padronanza** | F, U18–U20 | Pietra calda, blu notte, oro, pergamena | Notte stellata e alba, torce, polvere luminosa nella biblioteca | Biblioteca con proiettore magico, teatro delle storie, sala dei trofei | Gufo Maestro |

### 2.3 Regole di coerenza (valide per tutti i giochi)

1. **Una scena = un luogo del mondo + un obiettivo leggibile in 3 secondi + un personaggio che accompagna.**
2. **L'oggetto da leggere domina la composizione**: contrasto di luminanza ≥ 4,5:1 sullo sfondo, dimensione ≥ 32 px, mai coperto da particelle o decorazioni.
3. **Massimo 3 livelli di profondità attivi** (sfondo, piano di gioco, primo piano) + particelle; il primo piano non copre mai l'area di lettura.
4. **Un solo accento di colore per scena** dedicato all'obiettivo (es. la sillaba bersaglio è sempre illuminata da una luce calda).
5. **Nessun testo nell'illustrazione**: le parole si scrivono solo come elementi di gioco (tessere, lanterne, cartelli) e con il font ad alta leggibilità.
6. **Stesso Lino, stessi compagni, stessa linea**: i nuovi sprite derivano dai SVG esistenti (`sprite.js`) come riferimento di proporzioni e volto; ogni estensione è registrata nel manifest.

---

## 3. Personaggi e narrativa

### 3.1 I personaggi

| Personaggio | Ruolo | Carattere | Come parla | Funzione di gioco |
|---|---|---|---|---|
| **Lino** (orsetto) | Protagonista e «giocatore» | Curioso, coraggioso, impaziente ma gentile; sbaglia e riprova | Frasi brevissime, esclamazioni, «Ce la faccio!», «Ancora una volta»; voce Piper registrata | È il corpo del bambino nelle scene: corre, pesca, costruisce, vola |
| **Gufo Maestro** | Guida dei mondi A e F | Sapiente, calmo, un po' burbero | Poche parole, loanword di saggezza, indizi | Dà la consegna, suggerisce, celebra con sapienza |
| **Coniglietta Pippo** | Compagna del Prato (B) | Entusiasta, velocissima, golosa di carote | Frasi allegre, domande | Ospita i giochi del Prato, ricompense golose |
| **Riccio Pungo** | Compagno del Bosco (C) | Timido, notturno, esperto di suoni | Sussurra, fa indovinelli | Spiega i suoni che cambiano (C/G, digrammi) |
| **Volpe Fiamma** | Compagna dell'Officina (D) | Ingegnosa, pratica, ironica | Istruzioni brevi, «Prova così» | Ripara i macchinari con il bambino |
| **Ranocchia Rina** | Compagna del Villaggio (E) | Chiacchierona, teatrale, ospitale | Frasi intere, racconta | Gestisce mercato, ponte, vagoni, storie |
| **Nebbia Blu** (già in `sprite.js`) | Antagonista gentile / aiutante | Misteriosa, dispettosa ma non cattiva | Poche parole, echi | Crea i piccoli ostacoli/indovinelli che il bambino scioglie; non va mai «sconfitta», va **aiutata** |

**Regola narrativa**: nessun antagonista cattivo. Gli ostacoli sono *problemi da risolvere insieme* (un sentiero sparito, una macchina inceppata, un fiore chiuso, un suono confuso). Coerente con il patto didattico: nessuna paura, nessuna sconfitta.

### 3.2 L'arco narrativo per mondo

| Mondo | Missione del capitolo | Conflitto gentile | Cosa si «ripara» nel mondo |
|---|---|---|---|
| A · Radura dei Suoni | Lino trova le voci della Radura | I semi di luce sono sparsi e non sanno più che voce hanno | Il grande Albero delle Voci torna a risuonare |
| B · Prato delle Sillabe | I fiori-sillaba non sbocciano | Pippo ha perso i semi giusti tra i prati | La festa del Prato con tutte le famiglie di sillabe |
| C · Bosco dei Suoni che Cambiano | Il bosco di notte cambia sentieri | Pungo ha paura che i suoni si confondano | Le lanterne del Bosco tornano a distinguere C/G, SCI/SCE, GN/GLI |
| D · Officina delle Forme | La macchina delle parole è ferma | I pezzi sono spariti tra ingranaggi e zattere | L'Officina rimette in moto la catena delle forme |
| E · Villaggio delle Frasi | Le case-parola non si parlano più | I vagoni e il ponte sono smontati | Il Villaggio canta di nuovo frasi che si uniscono |
| F · Castello della Padronanza | La biblioteca delle storie è buia | Il proiettore magico ha perso i fotogrammi | La festa delle storie e delle imprese |

### 3.3 Arco per unità e accessibilità narrativa

- Ogni **unità U01–U20** diventa un **capitolo** con titolo, luogo-icona (un landmark nel mondo), obiettivo detto da un compagno in una battuta di 12–18 parole e un «oggetto del capitolo» da collezionare (es. *Piuma del Gufo*, *Carota di Pippo*…).
- Le **battute** sono brevi, sempre doppiate (voce Piper), sempre accompagnate da un'animazione del personaggio e da un'icona; esiste un pulsante 🔁 e il testo compare solo se l'impostazione lo consente (≥ 150% testo).
- La storia si intreccia con la fonetica: ogni capitolo gioca sul tema del mondo e sul contenuto dell'unità (es. U06 «C dura e C dolce» nel Bosco: le lanterne C e G cambiano colore al buio; U12 «Doppie, dittonghi» all'Officina: i pezzi gemelli e i ponti di vocali).
- **Modalità racconto** (accessibile a chi non legge): ogni scena può essere narrata da una sequenza di 3–4 vignette animate con voce; il bambino può toccare per avanzare; nessun testo obbligatorio.

---

## 4. Gamificazione dell'intero percorso: da esercizi a giochi

### 4.1 Il principio operativo

> **Non esiste più una schermata-esercizio «nuda».** Ogni schermata del bambino è una **scena di gioco**: un luogo del mondo, almeno un personaggio, un obiettivo dichiarato, una meccanica giocata, un feedback per evento, una ricompensa narrativa. Il curricolo continua a contare le risposte, le abilità, i tentativi e la padronanza esattamente come oggi, ma lo fa **sotto il cofano**, attraverso un contratto unico.

**Le tre regole di design**:

1. **Una scena, un verbo**: ogni attività si gioca con un'azione visibile (ascoltare/ripetere, raccogliere, costruire, seguire un sentiero, servire, scrivere su un telaio, mettere a fuoco).
2. **Il contenuto è la scena**: la sillaba/parola/frase è l'oggetto con cui si agisce (foglia, pesce, lanterna, vagone, pezzo di macchina, tessera del telaio), non un'etichetta su un pulsante.
3. **Nessun vicolo cieco ludico**: l'errore è sempre una piccola caduta con recupero immediato; nessuna vita persa, nessun tempo che scade, nessuna schermata «Hai sbagliato».

### 4.2 Censimento completo: ogni attività → gioco/scena → tappa del percorso

La tabella mappa **tutte** le attività del bambino presenti nell'app. La colonna «Scena/gioco» indica l'archetipo di scena del motore (vedi §7.4), riusabile in più luoghi.

| # | Attività oggi | Dove vive | Com'è oggi | Diventa (scena/gioco) | Verbo di gioco | Abilità | Tappa nel percorso | Priorità |
|---|---|---|---|---|---|---|---|---|
| 1 | Ascolto guidato (ascolta e osserva) | Viaggio, U01–U20, momento `ascolto` | Voce + scelta tra opzioni | **L'Eco del Gufo**: il compagno lancia un suono, la radura risponde; il bambino tocca un'eco tra 3 lanterne-foglia; giusto = l'eco si propaga e illumina la radura; sbagliato = l'eco torna indietro gentile | Ascoltare e «prendere l'eco» | AS, GR | Momento 1 · Ascolto · ogni unità | P0 |
| 2 | Riconosco: ascolta e sceglie la sillaba/parola (tipi `scelta`, `discrimina`, `ascolta-*`) | Viaggio, Prima parola, Esercizi | Pulsanti con testo | **Le Lanterne del Bosco** (C) / **Il Prato che risponde** (B): scegli la lanterna/foglia con la sillaba che senti; la scelta accende la luce e apre un passaggio | Scegliere e accendere | AS, ME, GR | Momento 2 · Riconosco | P0 |
| 3 | Sillaba iniziale, finale, interna, posizione | Viaggio, Esercizi | Quiz a opzioni | **La Caccia alla Sillaba**: Pungo fiuta l'inizio/la fine/il mezzo della parola; il bambino tocca la parte giusta su una parola-oggetto grande e illustrata (tessere evidenziate, non testo piccolo) | Cacciare/toccare la parte | ME, SI | Momento 2 · Riconosco · Viaggio | P1 |
| 4 | Conteggio sillabe | Viaggio, Esercizi | Quiz numerico | **Il Tamburo delle Sillabe**: ogni sillaba è un colpo di tamburo; il bambino batte col dito/tap quante sillabe sente; il tamburo «parla» con la voce | Battere il tempo | ME, SI | Momento 2 · Riconosco | P1 |
| 5 | Lacuna / parola incompleta | Viaggio, Esercizi | Scelta multipla | **Il Ponte Rotto**: la parola è un ponte di assi; manca un'asse (sillaba); il bambino sceglie il pezzo giusto e il ponte si ricompone, Lino attraversa | Ricomporre il ponte | GR, PA | Momento 3 · Costruisco | P1 |
| 6 | Treno delle sillabe / composizione parola | Viaggio (`treno`), Formazione di parole, Prima parola | Tessere da ordinare/trascinare | **Il Treno dei Vagoni** (B/E) e **Robot componi-parola** (D): vagoni/pezzi da agganciare in ordine; il convoglio/robot prende vita e «dice» la parola | Agganciare e far partire | SI, PA, SC | Momento 3 · Costruisco | P0 |
| 7 | Memory immagine/sillaba | Viaggio | Carte da abbinare | **Il Memory del Prato**: carte illustrate a doppia faccia nel prato; abbinare immagine e sillaba fa sbocciare una farfalla | Abbinare | ME, VE | Momento 2–3 | P1 |
| 8 | Immagine → parola/sillaba | Viaggio, Formazione di parole, Tachitoscopio | Scelta | **Lo Stagno degli Specchi** (Pesca): l'immagine si riflette nell'acqua; pesca la sillaba/parola riflessa giusta | Pescare | PA, VE | Momento 2–4 | P1 |
| 9 | Riordino frase | Viaggio, Storie, Astronave arcade | Parole da ordinare | **Astronave delle frasi** (E/F) + **Ponte delle frasi** (E): parole-vagone/parole-stella da agganciare; la frase completa fa attraversare il ponte o decollare | Ordinare e lanciare | FR, PR | Momento 4 · Leggo · U14–U18 | P1 |
| 10 | Frase mancante | Viaggio, Storie | Scelta parola | **Il Teatro delle storie**: la scena si ferma su una battuta mancante; il bambino sceglie la parola-battuta e gli attori la recitano | Recitare | FR, PR | Momento 4 · Leggo · U18 | P1 |
| 11 | Inventa frase (soluzioni approvate) | Viaggio | Composizione | **La Bottega delle Storie**: il bambino compone una frase-ordinazione con le parole-mattone; il libraio (Gufo) la legge e la trasforma in una miniatura illustrata | Comporre e raccontare | FR, PR | Momento 4 · Leggo · U20 | P2 |
| 12 | Caccia alle occorrenze nella frase | Viaggio, Storie | Evidenzia | **Il Bosco Illuminato**: le sillabe bersaglio sono lucciole nella frase-fronda; toccale per accenderle | Trovare e accendere | VE, FR | Momento 4–5 | P2 |
| 13 | Frase da leggere / lettura animata | Viaggio, Le frasi (40 livelli) | Caselle da riempire, lettura a pezzi | **Il Sentiero delle Frasi** (E): 40 livelli = 40 tappe del sentiero; le caselle sono pietre del sentiero, le tessere sono pietre-sillaba; la lettura animata accende le pietre mentre Lino cammina | Costruire il sentiero e camminare | PA, FR, PR | Unità U14–U17 · momenti `leggo`/`costruisco` | P0 |
| 14 | Scrittura parola/frase (tastiera flottante, ⌨️ Scrivi) | Formazione parole, Prima parola, Le frasi, U19 | Tastiera e caselle | **Il Telaio delle Lettere** (Officina, Volpe Fiamma): le lettere sono tasti di legno; ogni lettera giusta cuce un filo luminoso nel tessuto; lettera sbagliata = filo che si arrotola e si riprova | Tessere/scrivere | SC, GR | Momento 6 · Scrivo · U03–U20 | P1 |
| 15 | Tachitoscopio (4 tipi, 3 configurazioni) | `17-tachitoscopio.js` | Schermata-esercizio con esposizione manuale | **Il Proiettore del Castello** (F, Gufo): un proiettore magico mostra un fotogramma (lettera/sillaba/parola) per il tempo scelto; poi il fascio si sposta e il bambino ritrova/scrive/abbina/ricostruisce nella luce della lanterna. Il tempo resta manuale e senza scadenza | Mettere a fuoco | VE, PA, SC | Momento 5 · Occhio veloce · ogni unità | P0 |
| 16 | Esercizi (8 domande, 4 tipi) | `12-esercizi.js` | Quiz con punteggio/record | **La Sfida dei 4 Giochi**: un percorso di 8 prove in un unico luogo (Radura/Prato) che alterna Eco, Lanterna, Tamburo, Ponte; alla fine un forziere di semi e il record personale come «impresa» | Giocare una serie | tutte | Allenamento libero | P1 |
| 17 | Suoni difficili (20 schede) | `12-esercizi.js` + `SOUND_ITEMS` | Ascolta e scegli grafia | **Officina dei suoni difficili**: la macchina è inceppata; scegli il pezzo con la grafia giusta e inseriscilo; la macchina riparte, il bambino sente la parola intera | Riparare | GR | Unità U06–U10 · momento `scrivo`/`leggo`; libero | P1 |
| 18 | Storie illustrate (4 storie) | `#screen-stories` | 3 scene, completa e riordina | **Il Teatro delle Storie** (Castello/Villaggio): Lino e i compagni mettono in scena la storia; il bambino dirige (sceglie la battuta, riordina le battute); sipario, luci, applausi | Dirigere | FR, PR | Unità U18 · momento `leggo` | P1 |
| 19 | Prima parola (12 tappe, 120 esercizi) | `#screen-syll` | Schermata dedicata | **Il Sentiero dei Primi Suoni**: 12 radure lungo un sentiero nel mondo A/B; ogni radura è una scena (Eco, Lanterna, Treno, Tamburo, Ponte); le tappe diventano pietre miliari visibili sulla mappa | Camminare e costruire | AS, GR, SI, PA | Mappa · Fase A–B · U01–U05 | P1 |
| 20 | Formazione di parole (20 parole) | `#screen-words` | Caselle + figura + tastiera | **Il Treno dei Vagoni / Robot componi-parola / Telaio**: le 20 parole sono 20 «ordini» da montare in un unico spazio-laboratorio del mondo D (o B per le parole semplici); scrittura finale sul Telaio | Montare e scrivere | SI, PA, SC | Unità U19 + unità collegate (`MAPPA_LAB`) | P1 |
| 21 | Lezioni 🎓 e clip 🎬 (130 + 22) | `viaggio-clips.js` | Clip e lezioni statiche | **Il Teatro delle Lezioni**: il compagno di mondo «mette in scena» la lezione come animazione breve (M+A→MA diventa due foglie che si uniscono in un fiore); le clip diventano «come si gioca» recitate da Lino | Assistere/imparare | tutte | Scheda unità, in-game 🎓 / 🎬 | P2 |
| 22 | Ripasso / capsula del ripasso | `arcade-core.js`, `store.js` | Capsula generata | **La Lanterna del Ricordo**: una piccola missione di 3–5 minuti che riprende esattamente i contenuti sbagliati; Pungo consegna la lanterna e il bambino riaccende i suoni spenti | Riparare i ricordi | da deficit | Nido e mappa, quando serve | P1 |
| 23 | Missione del giorno | `store.js` | Testo e flag | **La Piccola Impresa di Oggi**: un compagno propone un'impresa (es. «Gioca 6 round nel Bosco», «Accendi 5 lanterne»); completarla fa crescere un fiore nel Nido | Accettare un invito | tutte | Nido | P2 |
| 24 | Verifica / padronanza / «da rivedere» | `18-unita.js` | Soglie, sessione momenti | **La Prova del Capitolo**: un'unica scena-adventure di 5–8 minuti che attraversa i momenti obbligatori dell'unità; il superamento fa comparire il **Sigillo del Capitolo** nel libro di Lino; «da rivedere» = il sentiero si è coperto di foglie → missione di ripasso | Concludere il capitolo | tutte | Momento 7 · Verifica | P0 |
| 25 | Trofei e adesivi | `14-trofei.js`, `arcade-core.js` | Badge cumulativi | **La Sala dei Trofei del Castello** + **Album delle Avventure**: adesivi = figurine illustrate, trofei = statue/oggetti nella sala; ogni trofeo racconta cosa ha fatto Lino | Ammirare | — | Castello / Nido | P2 |
| 26 | Scrivi (tastiera fisica) | 08-livello.js | Caselle | Stessa scena del Telaio con tastiera fisica evidenziata; tasti premuti = martelletti che battono | Scrivere | SC | Momento 6 | P1 |
| 27 | Stampa scheda A4 | `13-stampa.js` | Strumento adulto | Resta strumento insegnante (nessuna conversione). Opzionale: a capitolo concluso, il bambino sblocca la **Pergamena del Capitolo** (scheda illustrata) stampabile | — | — | Strumenti | — |
| 28 | Impostazioni, pannello insegnante, profili, diagnostica | 15, 18, … | Strumenti adulti | Restano sobri e invariati (eccezione dichiarata) | — | — | — | — |

**Copertura**: tutte le 22 famiglie di attività del bambino sono mappate; 0 restano «esercizio nudo». Le 7 voci P0 sono quelle della Fase 0–2 (motore, vertical slice, percorso); le P1 completano la conversione; le P2 sono rifiniture.

### 4.3 Regole anti-«quiz travestito»

Un'attività non è un gioco se manca anche solo una di queste condizioni:

1. **Azione visibile**: il bambino compie un gesto/azione che cambia lo stato della scena (non solo seleziona un pulsante).
2. **Conseguenza nel mondo**: l'azione produce un effetto ambientale (luce, acqua, suono, movimento, crescita).
3. **Obiettivo dichiarato e comprensibile**: il compagno dice cosa fare in ≤ 15 parole, sempre doppiato.
4. **Progressione interna**: la scena ha un inizio, uno sviluppo e un momento di arrivo in 2–5 minuti.
5. **Rigiocata diversa**: contenuti scelti dall'unità, ordine e distrattori variano; la seconda volta c'è una piccola novità (un segreto, un personaggio, un obiettivo secondario).

### 4.4 Tachitoscopio → «Il Proiettore del Castello» (vertical slice di conversione)

Il Tachitoscopio è il banco di prova perfetto perché ha vincoli rigidi: nessun lampeggio, esposizione manuale, risposta senza scadenza, nessun punteggio di velocità. Conversione:

- **Scena**: la biblioteca del Castello (F) con il proiettore del Gufo. Un fascio di luce calda mostra un fotogramma (lettera, sillaba o parola) su uno schermo di pergamena per il tempo scelto (o finché il bambino non dice «fatto»).
- **I 4 tipi restano 4 azioni di scena**: *Riconosci* → il fascio si sposta su 4 lanterne e il bambino accende quella giusta; *Richiamo scritto* → il bambino scrive sui tasti del proiettore; *Immagine-parola* → abbina il fotogramma alla pagina illustrata; *Ricostruzione* → ricompone la parola con le lettere cadute dal fascio.
- **Vincoli invariati**: nessun timer di risposta, nessun lampeggio (transizioni a dissolvenza ≥ 250 ms), esposizione iniziale manuale, riduci-animazioni = fotogramma statico con comparsa immediata.
- **Evidenze**: identiche a oggi (abilità VE, PA, SC), registrate con lo stesso store del Tachitoscopio (`sillabe.tachitoscopio.v1`) tramite l'adapter del contratto unico.
- **Criterio di done**: una sessione completa dei 4 tipi con tastiera e touch; confronto delle evidenze con la versione attuale; test di regressione `npm run test:avventura` esteso.

---

## 5. Integrazione nel percorso

### 5.1 Un solo modello: la Valle è il curricolo

```
Mappa della Valle (6 mondi / 20 capitoli-unità)
  └─ Capitolo (Unità U01–U20) — landmark nel mondo, obiettivo, oggetto del capitolo
       ├─ Le 7 Missioni (momenti): ascolto · riconosco · costruisco · leggo · occhio veloce · scrivo · verifica
       │    └─ Scena/gioco (archetipo + luogo + contenuto dell'unità)
       │         ├─ evidenze per abilità → UnitàApprendimento (stesso formato di oggi)
       │         └─ ricompense narrative (semi, fiori, figurina, reazione del compagno)
       ├─ Libro del Capitolo (padronanza): 5 sigilli (uno per momento obbligatorio) + Sigillo d'Oro
       └─ Sentiero del Ripasso: quando l'unità «si copre di foglie» (7/14/30 gg) → Lanterna del Ricordo
```

- **Unità**: `UnitaApprendimento.UNITA_APP` resta la fonte di verità per prerequisiti, contenuti, momenti, abilità. Si aggiungono solo campi descrittivi opzionali (`capitolo: {titolo, luogo, oggetto, battuta}`) e si popola `giochi` con gli id delle scene compatibili.
- **Momenti**: ogni momento ha un **archetipo di scena preferito** e 1–3 alternative; il bambino può scegliere (autonomia) senza uscire dalla consegna.
- **Padronanza**: la logica di `18-unita.js` (8 corrette, 2 tentativi per abilità, soglia 80%, aiuti ≤ 35%, 2 giorni diversi, ecc.) non cambia; cambia solo il modo in cui le risposte arrivano: **tutte** le scene chiamano `Avventura.rispondi(contesto, esito)` → adapter → store unità.
- **Ripasso**: la capsula del ripasso attuale diventa la Lanterna del Ricordo (§9.4), generata dagli stessi dati di errore.
- **«Continua»**: resta un unico pulsante che riprende l'ultima scena lasciata, sia essa un gioco o una missione.

### 5.2 Cosa cambia nei punti d'ingresso

| Punto attuale | Oggi | Domani |
|---|---|---|
| Nido (`#av-nido`) | Card mondo, Continua, sopralluogo, semi | Nido vivo: mostra il mondo, la missione di oggi, la Lanterna del Ricordo se c'è, l'ultimo compagno incontrato; «Continua» porta all'ultima scena |
| Mappa (`#screen-avventura`) | 20 unità con prossimo momento | Mappa illustrata della Valle: ogni unità è un landmark; sopra ci sono i 5–7 sigilli della padronanza; si tocca il landmark per aprire il **Capitolo** |
| Scheda unità (`#screen-unita`) | Momenti, pulsanti sessione, contenuti | **Pagina del Capitolo**: missioni come scene da giocare, con anteprima illustrata, stato, ricompensa; nessun «esercizio» |
| Sentiero momenti (`#avUnitGames`) | Card giochi arcade | Scompare come lista a parte: i giochi sono le missioni stesse |
| Hub «Giochi arcade» (`apriHub`) | Overlay con 10 giochi | Scompare come menu separato; eventuale **Bacheca delle Imprese** (giochi liberi) dentro il Nido, con gli stessi giochi ma presentati come «imprese del Nido» |
| Tab «Giochi» (Percorsi) | 7 giochi Viaggio | Diventa **un'unica voce «Gioca»** che apre mappa/Nido; nessun doppione |
| Tab «Allenamento» | Esercizi, Tachitoscopio, Suoni difficili | **La Palestra del Nido**: Sfida dei 4 Giochi, Proiettore, Officina, Lanterna; sono le stesse scene |
| Tab «Unità», «Viaggio», «Frasi», «Parole» | Accessi separati | Restano come **indici per l'adulto** (e per chi vuole saltare), ma da qui si entra sempre in una scena di gioco; nel Percorso bambino esiste una sola porta: la Valle |
| `#screen-syll`, `#screen-words`, `#screen-level`, `#screen-exercises`, `#screen-tachy`, `#screen-stories` | Schermate dedicate | Sono sostituite progressivamente dalle scene; durante la transizione restano raggiungibili ma **vestono** lo stesso tema (intestazione del mondo, Lino, compagno) e rimandano alla scena equivalente |

**Transizione senza rotture**: ogni schermata storica riceve un flag `legacy` e un link «Gioca nella Valle»; i test che la verificano restano verdi fino alla rimozione pianificata. Nessun progresso viene migrato via o cancellato: le scene scrivono negli stessi store.

### 5.3 Contratto di evidenze (una sola porta per il curricolo)

Tutte le scene — giochi e attività convertite — chiamano la stessa API:

```js
// js/avventura/evidenze.js
AvventuraEvidenze.registra({
  unita: "U06",              // da contesto
  momento: "riconosco",      // da contesto
  scenaId: "lanterne",       // archetipo + istanza
  abilita: ["AS", "GR"],     // dichiarate dalla scena
  esito: "corretto" | "corretto-con-aiuto" | "errore" | "saltato",
  tentativi: 1,              // tentativi nel round
  aiuto: false,              // hint o seconda possibilità usata
  durataMs: 4200,            // solo per il diario, mai per valutare
  contenuto: { testo: "CHE", parola: "FORMICHE" } // per la capsula del ripasso
});
```

L'adapter chiama le funzioni esistenti (`onGiocoFine`, `unitaRegistraRisposta`/store di `18-unita.js`, `viaggio.js` per il Viaggio, `sillabe.tachitoscopio.v1` per il Proiettore) e aggiorna Diario, capsula, semi. **Nessuna scena scrive direttamente negli store didattici**: solo tramite questo modulo.

---

## 6. Riprogettazione dei 10 giochi

> Ogni scheda è un contratto di produzione. «Done» elenca i criteri minimi di accettazione.

### 6.1 Corsa delle sillabe — *La Corsa dei Semi di Luce*

| Voce | Dettaglio |
|---|---|
| Mondo · momento · abilità | A (adattabile a tutti i mondi) · `riconosco`, `leggo` · AS, ME, GR |
| Pitch | All'alba la Radura ha perso i suoi semi di luce: sono sparsi in fondo al sentiero. Lino corre tra le felci per riportarli al Nido; il Gufo Maestro dall'alto gli indica la corsia giusta. |
| Core loop | Corsa calma a 3 corsie. Lino avanza lungo un sentiero illustrato; prima di ogni bivio 3 corsie-foglia mostrano una sillaba. Il bambino tocca la corsia giusta (o ← → + Spazio). Lino salta sul trampolino e raccoglie il fiore-sillaba. La corsia sbagliata fa inciampare Lino in una nuvola morbida: si rialza e riprova. **Il mondo scorre solo dopo la scelta** (nessun tempo). |
| Didattica | Bersaglio = sillaba/parola dell'unità pronunciata dal Gufo; distrattori simili per suono/grafia. Evidenza: `riconosco`/`leggo`. |
| Progressione | 7 tratti (6 sfide + arrivo); difficoltà = distrattori più simili (non velocità); 3 varianti di percorso per mondo. |
| Feedback / juice | Corsa: passi + sbuffi di polvere (piccolo); salto: whoosh + squash/stretch di Lino (piccolo); raccolta: coro di 3 note + scintille + fiore che vola nello zaino (medio); inciampo: rimbalzo morbido + nube + «Quasi!» (piccolo gentile); arrivo: porta della Radura che si apre, luce calda, danza dei compagni (grande). |
| Grafica e animazioni | Lino corsa 8 frame, salto 4, inciampo 3, festa 4; 3 corsie-foglia; 4 strati di parallasse della Radura; 6 ostacoli-decorativi; trampolino; fiore-sillaba; porta-luce. |
| Audio | Tema Radura (8 battute, archi di flauto e legni, loop 40 s); passi, salto, raccolta, inciampo, arrivo; voce del Gufo. |
| Durata · rigiocata | 2–3 min · percorsi e distrattori diversi; obiettivo secondario «raccogli 2 semi d'oro» (nascosti, facoltativi). |
| Parte da giocare due volte | La corsa è soddisfacente da guardare e da fare; il salto «giusto» al momento giusto è il momento da mostrare a un amico. |
| Accessibilità | Tap diretto sulla corsia (bersaglio ≥ 64 px) + frecce + Spazio; variante «senza scorrimento» (stessa scena, Lino fermo, le corsie si accendono); riduci-animazioni: niente scorrimento, dissolvenze; niente colore da solo (✓/↻). |
| Done | 3 corsie, 7 tratti, 4 strati, input multipli, variante statica, evidenze registrate, nessun tempo, test `verify` esteso, 60 fps desktop / ≥ 30 fps device modesto. |

### 6.2 Pesca delle sillabe — *Lo Stagno degli Specchi*

| Voce | Dettaglio |
|---|---|
| Mondo · momento · abilità | A/B · `riconosco`, `leggo` · AS, PA, GR |
| Pitch | Nello stagno dei riflessi nuotano pesci-sillaba che parlano solo quando li peschi. Pippo ha perso il cesto: Lino cala l'amo e riporta a riva il pesce che canta il suono giusto. |
| Core loop | Stagno con 3–4 pesci-sillaba che nuotano in cerchi lenti. Il bambino trascina l'amo (o tocca il pesce) su quello che corrisponde al suono. Il pesce giusto abbocca, la canna si tende, Lino lo tira su: il pesce si trasforma in una bolla di luce con la sillaba. Il pesce sbagliato fa un cerchio e se ne va gentile. |
| Didattica | Suono bersaglio dell'unità; distrattori con stessa vocale/consonante simile. |
| Progressione | 6 pescate; più pesci e distrattori più simili; ninfee che si aprono a ogni pescata. |
| Feedback / juice | Lancio: «plop» + increspature (piccolo); abboccata: canna che flette, schizzo, nota (medio); cattura: pesce-luce che salta nel cesto, gocce, Pippo esulta (medio); errore: cerchio nell'acqua + «Riprova» (piccolo). |
| Grafica e animazioni | Stagno con caustiche animate, ninfee, libellule, canneto in primo piano; 4 pesci con pinne animate e sillaba sul dorso; Lino pescatore (posa nuova, 4 frame); canna con 3 pose di flessione; cesto. |
| Audio | Ambiente acqua e uccelli; plop, canna, sciabordo; tema Prato. |
| Durata · rigiocata | 2–3 min · pesci e posizioni cambiano; «pesce d'oro» facoltativo. |
| Parte da giocare due volte | Trascinare l'amo e vedere il pesce-luce saltare. |
| Accessibilità | Trascina o tocca il pesce (nessun gesto obbligato); pesci lenti; pausa; variante «pesce fermo» per riduci-animazioni; testi ≥ 32 px. |
| Done | 6 pescate, stagno animato, pesci con sillaba, evidenze, 60/30 fps, nessun tempo. |

### 6.3 Giardino dei suoni — *Il Giardino che Si Apre*

| Voce | Dettaglio |
|---|---|
| Mondo · momento · abilità | B · `riconosco`, `costruisco` · GR, SI |
| Pitch | I fiori-sillaba del Prato sono chiusi in boccioli. Pippo sa che si aprono solo con il seme giusto: Lino prepara la terra, il bambino sceglie il seme e lo pianta. |
| Core loop | 3–4 vasi/aiuole; in ognuna un bocciolo vibra e «canta» (o mostra) il suo suono; il bambino prende il seme-sillaba giusto dal cesto e lo trascina nella terra (o tocca seme poi vaso). Il fiore cresce in 4 fasi: seme → germoglio → bocciolo → fiore con petali-sillaba. Seme sbagliato: appassisce gentile e torna nel cesto. |
| Didattica | Associazione suono/immagine/grafia; famiglie di sillabe. |
| Progressione | 5 fioriere; da una famiglia a più famiglie; il giardino si riempie e a fine partita fiorisce in una festa di farfalle. |
| Feedback / juice | Piantata: terra che si muove (piccolo); germoglio: «pop» + foglioline (piccolo); fioritura: petali che si aprono con coro e polline dorato (medio); giardino pieno: farfalle e raggio di sole (grande). |
| Grafica e animazioni | Aiuole con terra, attrezzi, annaffiatoio, cesto di semi; 5 fiori diversi con petali-sillaba; 4 fasi di crescita × 5 fiori; farfalle; Pippo giardiniere. |
| Audio | Tema Prato; terra, annaffiatoio, germoglio, fioritura (arpa), farfalle. |
| Durata · rigiocata | 2–3 min · fiori e semi diversi; il giardino resta come diorama in miniatura nella schermata del capitolo. |
| Parte da giocare due volte | Il piacere della fioritura sequenza-per-sequenza. |
| Accessibilità | Trascina o tap-tap; nessun tempo; variante statica = fiore già cresciuto con comparsa; dimensione semi ≥ 56 px. |
| Done | 5 fioriere, 4 fasi di crescita, 5 fiori, evidenze, 60/30 fps. |

### 6.4 Robot componi-parola — *Robi e i Pezzi Perduti*

| Voce | Dettaglio |
|---|---|
| Mondo · momento · abilità | D · `costruisco`, `scrivo` · SI, PA, SC |
| Pitch | Robi, il robot assembl Parole dell'Officina, ha perso i pezzi delle parole dentro il capannone. Volpe Fiamma accende il nastro: il bambino rimette i pezzi nella macchina e Robi torna a camminare. |
| Core loop | Il nastro porta pezzi-sillaba (o lettere); Robi ha 2–4 fessure sul petto. Il bambino trascina/tocca i pezzi nell'ordine giusto; ogni pezzo giusto si incastra con lampo e Robi dice la sillaba; pezzo sbagliato: rimbalza e torna sul nastro. A parola completa Robi si accende, cammina e “stampa” la parola su una targhetta (passaggio alla scrittura sul Telaio). |
| Didattica | Composizione di parole bisillabe e polisillabe; fonemi reali; ordine delle sillabe. |
| Progressione | 5 parole; da 2 a 4 pezzi; distrattori simili; alla fine Robi conquista un accessorio nuovo (cosmetico). |
| Feedback / juice | Incastro: clip + lampo LED + squash del pezzo (piccolo-medio); sillaba detta; parola completa: Robi si alza, sbuffo di vapore, targhetta che si illumina (grande); errore: «bonk» morbido + molleggio (piccolo). |
| Grafica e animazioni | Capannone con ingranaggi, tubi, nastro; Robi 8 frame (dormiente, attesa, incastro, marcia, festa, stampa); pezzi-sillaba metallici/legnosi; targhetta; scintille di saldatura. |
| Audio | Tema Officina (ritmico, martelli lontani); clip, bonk, vapore, marcia, stampa. |
| Durata · rigiocata | 2–4 min · parole diverse; accessorio cosmetico diverso. |
| Parte da giocare due volte | Vedere Robi rianimarsi partendo dai pezzi. |
| Accessibilità | Drag o tap-tap o tastiera (frecce + Invio); nessun tempo; scrittura sempre facoltativa come oggi; variante statica. |
| Done | 5 parole, 2–4 pezzi, Robi animato 8 frame, passaggio scrittura, evidenze. |

### 6.5 Bolle e mongolfiere — *Il Cielo delle Bolle*

| Voce | Dettaglio |
|---|---|
| Mondo · momento · abilità | C · `riconosco`, `leggo` · GR |
| Pitch | Sopra il Bosco, le bolle di sapone di Pungo portano grafie sbagliate che confondono i suoni; solo la bolla con la grafia giusta può diventare mongolfiera e portare Lino al di là della radura. |
| Core loop | Bolle con grafie (che/ce/cie/ge…) salgono lentamente con traiettorie morbide e **restano in scena** finché il bambino non agisce. Il bambino tocca la bolla giusta: si gonfia, si trasforma in mongolfiera con cesto e Lino sale. La bolla sbagliata scoppietta in scintille gentili e se ne va. |
| Didattica | Suoni difficili e digrammi; discriminazione grafemica. |
| Progressione | 6 voli; più bolle e grafie simili; quota sempre più alta (cambia solo lo sfondo). |
| Feedback / juice | Tocco: «bloop» + increspatura (piccolo); trasformazione: espansione, corde, cesto, salita (medio); volo: stelle e vento (medio); arrivo: atterraggio sul prato, Pungo che applaude (grande); errore: scoppietto gentile (piccolo). |
| Grafica e animazioni | Cielo del Bosco con nubi a strati, raggi; 6 bolle con riflessi; mongolfiera con Lino; uccelli; lanterne a terra; Pungo con cannolo di bolle. |
| Audio | Tema Bosco; bloop, scoppietto, vento, corde, campanella d'arrivo. |
| Durata · rigiocata | 2–3 min · grafie e posizioni diverse; «bolla arcobaleno» facoltativa. |
| Accessibilità | Tocca la bolla (bersaglio ≥ 72 px, bolle lente e persistenti); variante statica: bolle ferme in 3 colonne. |
| Done | 6 voli, bolle persistenti, mongolfiera animata, evidenze. |

### 6.6 Il mercato delle parole — *Il Banco di Rina*

| Voce | Dettaglio |
|---|---|
| Mondo · momento · abilità | B/E · `leggo`, `riconosco` · PA, FR |
| Pitch | Al mercato del Villaggio i clienti (animali del bosco) arrivano con la voce e il cesto vuoto: vogliono la parola giusta. Rina chiama gli ordini, Lino serve ai banchi. |
| Core loop | Banco con 3–4 casse di parole illustrate (etichette leggibili). Un cliente arriva, saluta e pronuncia la parola (o la frase). Il bambino prende la parola-cassa giusta e la mette nel cesto del cliente (drag o tap). Il cliente la annusa, la assaggia con un'animazione comica e se ne va felice. Parola sbagliata: il cliente inclina la testa e restituisce gentile. |
| Didattica | Ascolto → parola scritta; comprensione; frasi semplici (i clienti possono chiedere una frase-parola). |
| Progressione | 5 clienti; parole più simili; un cliente speciale chiede una frase intera. |
| Feedback / juice | Consegna: «grazie!» + salto del cliente (medio); cliente sbagliato: testa inclinata + «mmh?» (piccolo); banco pieno: Rina batte le mani e suona la campanella (grande). |
| Grafica e animazioni | Banco con tenda a righe, casse, lanterne, clienti animali (5) con 3 animazioni ciascuno (arrivo, assaggio, gioia), Rina bottegaia, Lino commesso. |
| Audio | Tema Villaggio; campanella, passi, versi gentili, Rina che chiama gli ordini. |
| Durata · rigiocata | 2–3 min · clienti e ordini diversi; cliente segreto. |
| Accessibilità | Drag o tap-tap; etichette grandi; nessun tempo; i clienti aspettano. |
| Done | 5 clienti animati, 3 animazioni ciascuno, evidenze, nessun tempo. |

### 6.7 Il labirinto di Lino — *Le Sette Radure del Bosco*

| Voce | Dettaglio |
|---|---|
| Mondo · momento · abilità | C · `leggo`, `riconosco` · AS, GR, PA |
| Pitch | Ogni notte il Bosco cambia sentieri e Pungo non trova più la strada per il suo rifugio. Lino entra nel labirinto di radure: a ogni bivio tre porte-sillaba, una sola si apre. |
| Core loop | Piccolo labirinto a radure (top-down). Il bambino indica dove andare (tocca la porta/radure, o frecce, o tap-to-move). Lino cammina davvero lungo il sentiero, con camera che lo segue. Alla radura, il suono bersaglio dice quale porta aprire. Porta giusta: si apre con luce e suono, il sentiero prosegue. Porta sbagliata: si chiude gentile con un fruscio e Pungo indica l'altra. |
| Didattica | Lettura di sillabe/parole; orientamento; distrattori. |
| Progressione | 5 radure; percorsi più lunghi; lucciole che indicano la strada in caso di aiuto (suggerimento). |
| Feedback / juice | Passi di Lino sul muschio (piccolo); porta che si apre: luce calda + note (medio); radura superata: lucciole che salgono (piccolo); arrivo al rifugio: Pungo che abbraccia Lino, brodo caldo, festa (grande); errore: fruscio + porta che si richiude (piccolo). |
| Grafica e animazioni | 5 radure illustrate del Bosco, alberi-porta con volto sonoro, sentiero che si illumina, lanterne, lucciole, Lino cammino 8 frame, Pungo che guida. |
| Audio | Tema Bosco; passi, fruscio, porta, lucciole, rifugio. |
| Durata · rigiocata | 3–4 min · labirinto e porte diversi (generati dai contenuti dell'unità). |
| Parte da giocare due volte | Orientarsi davvero e vedere il sentiero che prende vita. |
| Accessibilità | Tap sulla porta (≥ 64 px), frecce, tap-to-move; percorso lento; nessun tempo; variante statica: scelta della porta senza cammino; segnaletica non solo colore. |
| Done | 5 radure, cammino reale di Lino, camera, porte sonore, evidenze. |

### 6.8 Astronave delle frasi — *La Nave delle Parole*

| Voce | Dettaglio |
|---|---|
| Mondo · momento · abilità | E/F · `leggo`, `verifica` · FR, PR |
| Pitch | Nel cielo notturno del Villaggio passa la Nave delle Parole: le sue parole si sono sganciate e vagano come stelle. Lino pilota e Ranocchia Rina legge la rotta: per decollare, la frase va rimessa in ordine. |
| Core loop | Cabina di pilotaggio con 4–6 slot-frase in basso e parole-stella che fluttuano lentamente. Il bambino trascina/tocca le parole negli slot nell'ordine giusto. Ogni parola agganciata accende un motore con suono crescente. Frase completa: lettura animata, motori al massimo, decollo con scia di stelle. Parola nell'ordine sbagliato: torna a fluttuare con un rimbalzo morbido e un indizio. |
| Didattica | Sintassi della frase; lettura; comprensione; connettivi (e, ma, poi, perché…). |
| Progressione | 4 frasi; da 4 a 7 parole; connettivi come stelle speciali; destinazioni diverse. |
| Feedback / juice | Aggancio: clack + motore che si accende (piccolo); frase completa: tutte le luci, lettura, decollo con rombo e stelle (grande); errore: rimbalzo elastico (piccolo). |
| Grafica e animazioni | Cielo notturno con costellazioni, cabina con oblò e strumenti, 4 destinazioni sullo sfondo, Lino pilota, Rina copilota, parole-stella con scia, nave con motori a 3 stadi. |
| Audio | Tema Villaggio/Castello; clack, motori, decollo, voce della frase. |
| Durata · rigiocata | 2–4 min · frasi diverse; destinazione segreta. |
| Accessibilità | Drag o tap-tap o tastiera; parole grandi; nessun tempo; variante statica; lettura animata sincronizzata con l'audio esistente. |
| Done | 4 frasi, 3 stadi motore, decollo, lettura animata, evidenze. |

### 6.9 Officina dei suoni difficili — *La Macchina dei Suoni*

| Voce | Dettaglio |
|---|---|
| Mondo · momento · abilità | C/D · `scrivo`, `leggo` · GR |
| Pitch | La Grande Macchina dei Suoni Difficili (che/chi/ghe/gli/sci…) si è inceppata: i suoi ingranaggi hanno perso le targhette giuste. Volpe Fiamma consegna il cacciavite, Lino apre lo sportello. |
| Core loop | Macchina illustrata con uno sportello e un pezzo mancante. 4 targhette-ingranaggio con grafie diverse; il bambino sente la parola e sceglie la targhetta giusta, trascinandola sull'ingranaggio. Giusto: ingranaggi che girano, pistoni, vapore, lampade, la parola si compone in lamiera. Sbagliato: la targhetta non entra, molle e «clunk» gentile. |
| Didattica | Grafia dei suoni difficili (stesse 20 schede `SOUND_ITEMS`); ascolto della parola intera. |
| Progressione | 6 riparazioni; poi la macchina «canta» la parola intera; a fine partita la macchina produce un fiore di vapore (o un fischio) e Volpe Fiamma fa il pollice in su. |
| Feedback / juice | Targhetta inserita: clack + ingranaggi che partono (medio); macchina che gira: vapore, lampade, vibrazione lieve (medio); sbaglio: clunk + molla (piccolo); macchina riparata: fischio, luci, Volpe che festeggia (grande). |
| Grafica e animazioni | Macchina a vapore con sportello, 4 ingranaggi grandi con targhetta, manometro, lampade, tubi, vapore animato; Volpe Fiamma meccanico (6 frame); Lino apprendista. |
| Audio | Tema Officina; clack, vapore, ingranaggi, fischio, voce della parola. |
| Durata · rigiocata | 2–3 min · parole e targhette diverse; riparazione speciale. |
| Accessibilità | Drag o tap-tap; targhette ≥ 64 px; nessun tempo; variante statica con ingranaggi fermi. |
| Done | 6 riparazioni, macchina animata, 20 schede coperte, evidenze. |

### 6.10 Fotogramma arcade — *Il Proiettore del Castello*

| Voce | Dettaglio |
|---|---|
| Mondo · momento · abilità | F (e tutte le unità per l'Occhio veloce) · `occhio` · VE, PA, SC |
| Pitch | Nella biblioteca del Castello il proiettore magico del Gufo mostra fotogrammi di parole e sillabe. Ma il fascio di luce si sposta: chi ricorda il fotogramma può riaccenderlo. |
| Core loop | Il proiettore illumina un fotogramma (lettera/sillaba/parola/immagine) per il tempo scelto dal bambino (o «quando vuoi tu»). Poi il fascio si sposta e compaiono 4 lanterne/pagine. Il bambino tocca quella giusta (oppure scrive, abbina, ricostruisce secondo il tipo di prova del Tachitoscopio). Giusto: il fascio torna sul fotogramma, cornice dorata, il Gufo annuisce. |
| Didattica | Identica al Tachitoscopio: 4 tipi, 3 configurazioni, preset per unità (`UnitaApprendimento.tachistoPresetDaUnita`), abilità VE/PA/SC. |
| Progressione | 5–10 fotogrammi (da preset); nessuna velocità; solo esposizione manuale. |
| Feedback / juice | Fascio: luce calda e pulviscolo (piccolo); risposta giusta: campanella + cornice + applauso del Gufo (medio); errore: luce che si attenua, «riguarda con calma» (piccolo); serie completa: il proiettore gira e proietta una costellazione (grande). |
| Grafica e animazioni | Biblioteca con scaffali, scala, proiettore a lanterna magica, schermo-pergamena, 4 lanterne, tende, polvere luminosa; Gufo proiezionista; Lino spettatore. |
| Audio | Tema Castello; proiettore, campanella, fruscio di pagina, voci degli esercizi. |
| Durata · rigiocata | 2–4 min · fotogrammi dal preset dell'unità; modalità libera (Tachitoscopio) come «Album dei fotogrammi». |
| Accessibilità | Esattamente le garanzie del Tachitoscopio attuale: nessun lampeggio (dissolvenze ≥ 250 ms), esposizione manuale, risposta senza scadenza, riduci-animazioni = comparsa statica; tastiera completa. |
| Done | 4 tipi di prova, 3 configurazioni, stesse evidenze del Tachitoscopio, test di non regressione; viene usato come vertical slice di conversione (Fase 0). |

---

## 7. Motore e architettura

### 7.1 Obiettivo

Un **motore di scena leggero** (`js/avventura/motore/`) che sappia ospitare sia i 10 giochi sia le scene-attività del percorso, con lo stesso contratto di input, evidenze, pausa, accessibilità e salvataggio. Nessun framework nuovo: JavaScript ES2015+ in IIFE, Canvas 2D dove serve (giochi d'azione/particelle) e DOM per le scene a forte contenuto testuale e per l'accessibilità.

### 7.2 Moduli proposti

| Modulo | Responsabilità | Note |
|---|---|---|
| `motore/scena.js` | Ciclo di vita della scena: `monta(ctx)`, `avvia()`, `pausa()`, `riprendi()`, `smonta()`, `dimensiona(w,h)`; `requestAnimationFrame` con `dt` clampato; orologio a tempo reale per le animazioni UI | Un solo `rAF` attivo; cleanup su cambio schermata |
| `motore/stato.js` | Macchina a stati della scena (`intro`, `gioco`, `attesa`, `esito`, `fine`), turni calmi, salvataggio run (`sillabe.avventura.run.v1`) | Ripresa dopo uscita accidentale |
| `motore/entita.js` | Entità leggere (posizione, velocità, sprite, area, tag); pool di particelle; gruppi | Nessuna fisica complessa: AABB e tween |
| `motore/anim.js` | Tween/easing (`out`, `in`, `out-back`), timeline, sequenze, sprite a frame, squash/stretch | Rispetta `reduceMotion` |
| `motore/input.js` | Adapter: puntatore (mouse/touch/penna), tastiera, focus DOM, «tap-tap»; mappa azioni → comandi di scena | Ogni scena dichiara le azioni; i bottoni DOM restano la superficie accessibile |
| `motore/audio.js` | Estensione di `avventura/audio.js`: SFX per nome, ambienti, temi musicali per mondo, ducking della voce | Rispetta `settings.soundOn`, `anni` |
| `motore/feedback.js` | Unico punto `feedback(fascia, pos, tipo)` (piccolo/medio/grande); particelle, flash, shake, hit-stop, pop numeri; mai blocca l'input | Sostituisce l'uso sparso di `AvventuraFeedback` |
| `motore/asset.js` | Manifest (`js/avventura/asset-manifest.js`), caricamento locale (SVG/PNG/WebAudio), atlanti, fallback procedurale | Nessuna URL remota; test che lo verifica |
| `motore/a11y.js` | Specchio DOM accessibile della scena: elenco azioni con `role="button"`, `aria-live` per esiti e consegne, focus iniziale e restituzione, annuncio stato | Necessario perché Canvas non è accessibile da solo |
| `motore/scene/index.js` | Registro degli **archetipi di scena** riutilizzabili (Eco, Lanterna, Treno, Tamburo, Ponte, Memory, Telaio, Proiettore, Teatro, Sfida, Lanterna del Ricordo) | Ogni archetipo riceve `contenuto` standard (sillaba/parola/frase/immagine) |
| `evidenze.js` | Contratto unico di risposta → adapter ai store esistenti; generazione capsula/Lanterna; diario | Vedi §5.3 |
| `percorso.js` | Ponte tra `UnitaApprendimento` e il registro scene: dato un capitolo/momento restituisce le scene disponibili, i contenuti, lo stato | Sostituisce `arcade-core.giochiPer` e riunisce i 7 giochi del Viaggio |

### 7.3 Cosa diventa `arcade-core.js`

Non sparisce subito: viene dichiarato **legacy** e resta funzionante durante la migrazione. I 10 file in `js/avventura/giochi/` migrano uno alla volta al nuovo registro (`AvventuraScene.registra`). `AvventuraArcade.avvia(id, opts)` continua a funzionare e internamente monta la nuova scena quando disponibile, così i test esistenti restano verdi e i punti d'ingresso non si rompono. A fine Fase 2 `arcade-core.js` resta solo come shim di compatibilità e `apriHub` viene ritirato.

### 7.4 Archetipi di scena (riuso massimo, sforzo minimo)

| Archetipo | Meccanica base | Usato da |
|---|---|---|
| **Eco** | Suono/voce → scegli tra 3–4 oggetti-lanterna | Ascolto, Riconosco, Esercizi, Viaggio |
| **Lanterna** | Come Eco ma con luce/energia che si propaga nella scena | Riconosco, Tachitoscopio (riconosci) |
| **Treno/Vagoni** | Aggancia pezzi in ordine (sillabe/lettere/parole) | Treno, Robot, Astronave, Frasi |
| **Tamburo** | Conta/batti il ritmo delle sillabe | Conteggio, Esercizi |
| **Ponte** | Completa la parola/frase mancante per attraversare | Lacuna, Ponte delle frasi |
| **Memory** | Abbina coppie immagine/sillaba | Viaggio, Giardino (variante) |
| **Telaio** | Scrivi con tastiera fisica o a schermo | Scrittura, Robot, U19 |
| **Proiettore** | Esposizione manuale + 4 prove del Tachitoscopio | Occhio veloce, Fotogramma |
| **Teatro** | Metti in scena: scegli la battuta, ordina, recita | Storie, Inventa frase |
| **Sfida** | Serie di 8 prove in un luogo (multi-archetipo) | Esercizi, Verifica del capitolo |
| **Lanterna del Ricordo** | Ripasso mirato dei contenuti errati | Capsula del ripasso |
| **Gioco-azione** | Scene dedicate: Corsa, Pesca, Giardino, Bolle, Labirinto, Mercato, Officina | I 10 giochi |

**Conseguenza**: gli archetipi 1–11 sono scene «a turno calmo» con lo stesso scheletro di accessibilità (DOM + Canvas ibrido); i 7 giochi dedicati riusano entità, animazione, audio, feedback e asset. Lo sforzo si concentra sugli asset e sulle regole, non su 17 motori diversi.

### 7.5 Prestazioni e qualità tecnica

- **Target**: 60 fps su desktop/tablet recenti; ≥ 30 fps su Chromebook/tablet modesti (misurato con `PerformanceObserver`/contatore frame in fase 0); Canvas con risoluzione limitata a `min(devicePixelRatio, 2)`; cap particelle (≤ 120 attive, 0 in riduci-animazioni); nessuna allocazione per frame nei loop critici.
- **Peso**: motore ≤ 45 KB min; per scena ≤ 600 KB di asset; per mondo ≤ 1,5 MB; precache `sw.js` aggiornato per file e testato.
- **Offline**: tutti gli asset locali, nessuna richiesta di rete dalle scene; test automatico che fallisce se compare `http(s)://` in un file di scena/asset.
- **Compatibilità**: nessuna nuova dipendenza runtime; Electron 32, Safari/Chrome/Edge recenti, ChromeOS; `prefers-reduced-motion` e impostazioni app come sorgente unica.
- **Pausa e uscita**: `Esc` apre la pausa; uscire salva la run corrente e il Nido propone «Riprendi».

### 7.6 Salvataggi

- `sillabe.avventura.v1`: nessuna rottura; aggiunta opzionale di `album`, `imprese`, `reazioniViste`, `capitoli` (migrazione additiva, `v: 1`).
- `sillabe.avventura.run.v1`: nuova chiave per la run in corso (per profilo).
- Store didattici invariati (`sillabe.units.v1`, progressi Viaggio, `sillabe.tachitoscopio.v1`, `sillabe.menu.v1`).

---

## 8. Asset grafici e audio

### 8.1 Sistema visivo e stile

- **Stile**: illustrazione digitale morbida (brush + texture carta), contorni caldi, no gradienti metallici, no ombre nere. Riferimento interno: le 67 illustrazioni esistenti e gli SVG di `sprite.js` (proporzioni e volti da conservare).
- **Personaggi**: Lino (≥ 12 pose nuove: corsa 8, salto 4, inciampo 3, pesca 4, giardinaggio 4, pilota 4, spettatore 4, festa 4…), compagni (6–8 frame ciascuno), clienti/animali (5 con 3 animazioni), Robi (8 frame), macchina a vapore, proiettore, nave. Tutto in SVG animato (SMIL/CSS) o sprite sheet PNG con trasparenza reale.
- **Sfondi**: 1 scena madre per mondo + 1 variante per gioco (es. Radura-corsa, Prato-stagno, Prato-giardino, Bosco-cielo, Bosco-radure, Officina-robot, Officina-macchina, Villaggio-mercato, Villaggio-ponte, Castello-biblioteca, Castello-teatro) = ~12 fondi a strati (4 strati PNG/SVG a 1280×720, con versione ridotta per mobile).
- **UI in-game**: HUD sobria ma viva: barra dei progressi come sentiero, zaino dei semi, nome del compagno; pulsanti grandi con icona + testo (label sempre visibile, non solo icona).
- **Effetti**: pozze di particelle (scintille, foglie, gocce, lucciole, vapore, stelle), flash di cornice, pop numeri.

### 8.2 Pipeline e formati

| Categoria | Formato | Note |
|---|---|---|
| Sfondi | PNG ottimizzati (WebP dove supportato) / SVG per elementi vettoriali | 2 risoluzioni: 1280×720 e 960×540; peso ≤ 180 KB per layer |
| Sprite animati | Sprite sheet PNG con anchor bottom-center + JSON; oppure SVG con classi CSS | Verifica alpha e ancore con `create-game-assets/scripts/asset_report.py` |
| Oggetti-parola | SVG generato da template (tessera, foglia, lanterna, vagone, targhetta) con testo del font dell'app | Testo sempre renderizzato dal codice/font, non baked nell'immagine |
| Icone HUD | SVG inline | Riuso del set esistente |
| Audio SFX | Web Audio sintetico laddove basta (già in `avventura/audio.js`), file MP3/OGG locali per suoni ricchi | Mono 96 kbps come gli asset esistenti |
| Musica | 6 temi di mondo, loop 30–45 s, MP3 96 kbps | Mixato basso, disattivabile; ducking sotto la voce |
| Ambienti | Loop 15–25 s per mondo (acqua, bosco, officina, villaggio, biblioteca) | Opzionali, spenti in «concentrazione» |

### 8.3 Manifest, provenienza, budget

- Nuovo `js/avventura/asset-manifest.js`: per ogni file `id`, `tipo`, `mondo`, `scena`, `dimensioni`, `peso`, `licenza`, `origine` (disegnato in progetto / generato / derivato). Nessun asset senza voce.
- **Provenienza**: tutto ciò che è generato con strumenti di IA va dichiarato (coerente con la disciplina Steam/AI già considerata in `create-game-assets`), con revisione umana prima del rilascio; le licenze dei suoni/musiche vanno registrate come per `audio/fonemi/ATTRIBUZIONI.md`.
- **Budget**: Fase 0 definisce il budget definitivo; indicativamente ≤ 10 MB di nuovi asset totali, ≤ 1,5 MB/mondo, ≤ 600 KB/scena. Script `scripts/avventura/asset-budget.js` fallisce se il budget viene superato.
- **Fallback**: ogni scena funziona anche se un asset opzionale manca (gradiente + forma), come già avviene per le illustrazioni.

### 8.4 Vertical slice come standard

1. **Gioco campione**: *Corsa delle sillabe* completa (scena, Lino animato, Radura a strati, tema musicale, feedback per evento, motore, evidenze).
2. **Attività campione**: *Il Proiettore del Castello* (Tachitoscopio convertito) completa e confrontata con l'attuale.
Solo dopo l'approvazione di entrambi si producono gli altri asset «in famiglia», usando i vertical slice come riferimento di stile (seed/reference per generazione o disegno).

---

## 9. Gamification e motivazione

### 9.1 Principi (etica prima dei numeri)

- **Autonomia**: il bambino sceglie il mondo/capitolo quando i prerequisiti lo permettono, sceglie l'impresa del giorno, può saltare le scene narrative, può rigiocare qualsiasi scena sbloccata.
- **Competenza (mastery)**: il progresso è visibile e legato alla padronanza reale (sigilli, sentiero che si completa); difficoltà calibrata sui contenuti (distrattori più simili, scene più lunghe), mai sulla velocità.
- **Scopo**: ogni scena ripara qualcosa nel mondo e aiuta un personaggio; il bambino vede l'effetto del proprio apprendimento nella Valle.
- **Nessuna pressione**: niente vite, niente energia, niente streak che si spezza, niente timer, niente classifiche, niente ricompense a pagamento, niente «loot box». Le ricompense variabili sono **narrative e cosmetiche** (quale battuta del compagno, quale figurina dell'album, quale evento del Nido), mai legate al caso per sbloccare contenuti didattici.

### 9.2 Il sistema esistente, evoluto

| Elemento attuale | Dove è oggi | Evoluzione |
|---|---|---|
| Semi 🌱 | `store.js`, `arcade-core.fine` | **Semi di Luce**: valuta gentile che cresce nel Nido; si guadagnano giocando (non solo vincendo) e si vedono germogliare nel Nido in tempo reale |
| Fiori 🌼 | `aggiungiFiore`, `p.fiori` | **Album dei Fiori**: ogni sillaba/parola riuscita fa sbocciare un fiore nel diorama del mondo; l'album li colleziona con didascalia illustrata |
| Adesivi 🏅 | `aggiungiAdesivo("primo-gioco")`, `gioco-<id>` | **Figurine dell'Avventura**: adesivi illustrati (non emoji) per giochi, capitoli, imprese; collezionabili in un album sfogliabile |
| Diario 📔 | `p.diario` | **Diario illustrato di Lino**: ogni sessione diventa una vignetta con luogo, compagno e cosa ha imparato |
| Missione del giorno | `p.missione` | **La Piccola Impresa di Oggi**: un compagno propone un'impresa breve (es. «Accendi 5 lanterne nel Bosco»); nessuna scadenza punitiva, si può riprendere domani |
| Capsula del ripasso | `p.capsula` | **La Lanterna del Ricordo**: missione di ripasso mirata, con Pungo; quando un'unità «si copre di foglie» (7/14/30 gg) la lanterna si accende da sola |
| Compagni | `p.compagni` | Compagni che **reagiscono** alla scena (esultano, si commuovono, indicano) e sbloccano una battuta nuova a ogni capitolo |
| Trofei | `14-trofei.js` | **Sala dei Trofei del Castello**: trofei come oggetti di scena illustrati, con la storia di come sono stati conquistati |
| Padronanza | `18-unita.js` | **Sigilli del Capitolo** (uno per momento obbligatorio + Sigillo d'Oro a unità solida), visibili sulla mappa |

### 9.3 Nuovi elementi (con misura)

| Elemento | Descrizione | Perché funziona | Rischio etico / mitigazione |
|---|---|---|---|
| **Album delle Avventure** | Collezione di figurine illustrate (personaggi, luoghi, momenti) sbloccate giocando; niente doppioni casuali, ogni figurina ha una condizione chiara | Investimento affettivo, memoria del percorso, conversazione con genitori/insegnanti | Nessuna rarità casuale; nessun acquisto |
| **Imprese** | Piccoli obiettivi facoltativi e dichiarati («Rigioca Corsa senza inciampi», «Scopri il pesce d'oro») | Beat-your-own-best, mastery | Solo facoltative, mai prerequisite |
| **Reazioni dei compagni** | Il compagno del mondo commenta con una battuta animata l'esito della scena (5–8 varianti per compagno) | Character come canale emotivo | Battute sempre positive/incoraggianti, mai deludenti |
| **Eventi del Nido** | Piccoli cambiamenti visivi del Nido col progredire dei capitoli (un albero cresce, una lanterna si accende) | Investimento visibile | Solo cosmetico, nessuna perdita per assenza |
| **Racconto del capitolo** | Alla fine di ogni capitolo, una vignetta illustrata riassume cosa Lino ha imparato | Scopo e narrazione | Sempre saltabile |

**Cosa non faremo** (anti-pattern espliciti): cuori/energia, tempi di attesa, streak punitiva, notifiche di richiamo, classifiche, ricompense «if-then» («Se finisci 3 esercizi ti do X»), ricompense casuali per il contenuto didattico, badge per attività banali, pressione sulla velocità.

### 9.4 Mappa di applicazione dei framework

**Hook (hooked-ux) — un ciclo al giorno, non una slot machine**

| Fase | Applicazione | Verifica etica |
|---|---|---|
| Trigger | Interno: «voglio aiutare Lino/vedere il fiore cresciuto». Esterno: il Nido che mostra l'Impresa di oggi, una lanterna accesa, il compagno che saluta. Eventi reali (unità da rivedere), mai «Ci manchi!» | Prompt utili, facili da ignorare |
| Azione | Aprire il Nido → «Continua» / scena di 2–3 minuti; un solo tocco per iniziare | Sotto i 60 secondi alla prima azione |
| Ricompensa variabile | Battuta del compagno, figurina, fiore, animazione di arrivo, evento del Nido: varia qualitativamente con la scena | Legata a ciò che il bambino fa, non al caso; nessun contenuto didattico in palio |
| Investimento | Il bambino costruisce la Valle: fiori, sentiero, album, capitoli; le scelte (imprese) restano | L'investimento migliora la visita successiva e non intrappola |

**AMP (drive-motivation)**

| Pilastro | Dove si vede | Regola |
|---|---|---|
| Autonomia | Scelta di mondo/capitolo, impresa, sceneggiatura saltabile, ritmo (tempo di lettura/esposizione), input a scelta | Mai tutorial obbligatori: si impara facendo, con il compagno che suggerisce |
| Mastery | Sigilli, sentiero che si completa, difficoltà = contenuti più fini (non più veloci), imprese personali, «rigioca e migliora» | Nessun «if-then»: le ricompense sono riconoscimenti dopo il fatto (now-that) |
| Purpose | La Valle che rinasce, il Nido che cresce, il compagno aiutato, il libro di Lino | Il progresso didattico è raccontato come storia |

**B=MAP (improve-retention)**

| Fattore | Intervento |
|---|---|
| Motivation | Scena narrata in 3 secondi, personaggio caro, effetto visibile della propria azione; mai un muro di testo |
| Ability | Un tocco per entrare; prima azione in < 30 s; nessun prerequisito per giocare una scena sbloccata; ripresa automatica |
| Prompt | Ancorati a eventi reali: lanterna del ripasso accesa, fiore pronto nel Nido, unità da rivedere; mostrati nel Nido, senza push invasivi |
| Celebration | Micro-celebrazione a ogni risposta giusta (≥ 400 ms), media a fine scena, grande a fine capitolo; sempre disattivabile/riducibile |

---

## 10. Accessibilità e inclusione

### 10.1 Regole vincolanti per ogni scena

| Area | Regola | Verifica |
|---|---|---|
| Motoria | Ogni azione ha alternativa tap/tap-tap; bersagli ≥ 44 px (≥ 64 px per gli oggetti di gioco principali); nessun trascinamento obbligatorio; nessun gesto a due dita; nessun tempo | Test automatico delle aree; audit manuale touch |
| Tastiera | Tutte le azioni raggiungibili con Tab/Invio/Spazio/frecce; focus visibile; focus restituito all'uscita | Test `typing-audit`, `layout-audit` estesi |
| Visiva | Contrasto ≥ 4,5:1 per testo e oggetti da leggere; testo ≥ 24 px (32 px per il contenuto didattico); zoom fino a 200% senza perdita di funzione; mai solo colore (✓/↻, forma, posizione) | Checklist per scena + test di contrasto sugli asset chiave |
| Uditiva | Ogni consegna ha supporto visivo (icona + animazione del compagno); feedback anche visivo; sottotitoli/didascalie dove c'è voce; nessuna informazione solo sonora | Test con audio disattivato |
| Cognitiva | Istruzione in ≤ 15 parole, doppia voce + icona; una sola richiesta per schermata; nessuna memoria di lavoro oltre il contenuto (le opzioni restano visibili); pause frequenti | Revisione pedagogica |
| Fotocontinenza | Nessun flash > 3/s; transizioni ≥ 250 ms; nessuna luce pulsante | Test e linee guida del Tachitoscopio |
| Preferenze | `reduceMotion`/concentrazione → varianti statiche; «tutto maiuscolo», testo 90–150%, lettura automatica, voce lenta governano anche le scene | Test matrice impostazioni × scene |

### 10.2 Le impostazioni esistenti come «interruttore unico» delle scene

Le scene leggono le stesse fonti di verità di oggi (`settings`, `AvventuraStore.profilo().impostazioniArcade`): `reduceMotion`, `focusMode`, `soundOn`, `musica`, `particelle`, `tuttoMaiuscolo`, `testo`, `letturaAutomatica`, `voce`, `letezzaVoce`. Il modulo `a11y.js` espone `preferenze()` e le scene non leggono mai `localStorage` direttamente.

### 10.3 Accessibilità CAA e DSA

- **Modalità «racconto»**: per ogni scena, 3–4 vignette animate con voce; il bambino tocca per avanzare; nessun testo obbligatorio.
- **Simboli**: riuso delle convenzioni CAA già presenti nel Tachitoscopio (immagini-guida, testo semplice, mai solo colore).
- **DSA**: font ad alta leggibilità, spaziatura, nessun testo piccolo, niente tempi; il tasto «Ascolta» sempre disponibile in ogni scena.
- **Screen reader**: ogni scena espone un DOM specchio con ruoli e stati; `aria-live` per consegna, esito, avanzamento; test con VoiceOver su Safari e con NVDA/Chrome dove possibile.

---

## 11. Roadmap per fasi

> Stime indicative per una persona. Ogni fase termina con `npm test` verde, build offline funzionante e una demo giocabile.

### Fase 0 — Fondamenta e standard (4 settimane) · P0

| Settimana | Lavoro | Criterio di accettazione |
|---|---|---|
| 1 | Audit misurato: fps e peso attuali, baseline di utilizzo locale (se disponibile), design system scritto (`docs/DIREZIONE_ARTISTICA.md`), budget asset; skeleton motore | Documento di budget e design system approvati; motore monta una scena vuota a 60 fps |
| 2 | Motore: `scena`, `stato`, `entita`, `anim`, `input`, `feedback`, `a11y`, `asset`; `evidenze.js`; test unitari | Test del contratto di evidenze verde; input multipli funzionano su una scena demo |
| 3 | Vertical slice 1: *Corsa delle sillabe* completa; vertical slice 2: *Il Proiettore del Castello* (Tachitoscopio) | Entrambi giocabili da capo a fine con tastiera e touch; evidenze equivalenti; nessuna regressione |
| 4 | Asset di riferimento, tema musicale Radura, collaudo accessibilità dei due slice, retrospettiva e ricalibro stime | Report fps/peso/accessibilità; standard di qualità approvato per estenderlo |

### Fase 1 — Il percorso diventa il gioco (4 settimane) · P0

| Settimana | Lavoro | Criterio di accettazione |
|---|---|---|
| 5 | `percorso.js`: capitoli, missioni, registro scene; scheda unità come «Pagina del Capitolo» | Dalla mappa si entra in una scena; nessuna regressione su `unita` |
| 6 | Mappa illustrata della Valle e Nido vivo (stato, Continua, Impresa, Lanterna) | Mappa navigabile con 20 capitoli; Nido mostra lanterna quando serve |
| 7 | «Continua», diario illustrato, sigilli del capitolo; pensionamento progressivo di `apriHub` e `avUnitGames` | Un bambino può giocare un capitolo completo senza mai incontrare la parola «esercizio» |
| 8 | Test end-to-end del percorso; migrazione dei 7 giochi del Viaggio nel registro scene | `npm test` verde; nessun doppione «Giochi» nel menu Percorsi |

### Fase 2 — I 10 giochi completi (8 settimane, 3 ondate) · P1

| Ondata | Settimane | Giochi | Criterio di accettazione |
|---|---|---|---|
| 1 | 9–11 | Corsa (già slice, rifinitura), Pesca, Giardino | 3 giochi con trama, personaggi, scena animata, audio, evidenze, done delle schede §6.1–6.3 |
| 2 | 12–14 | Robot, Bolle, Mercato, Labirinto | 4 giochi «done»; 7/10 completati |
| 3 | 15–16 | Astronave, Officina, Fotogramma | 10/10 giochi «done»; nessun gioco riducibile a «tocca l'opzione»; verifica di varietà |

### Fase 3 — Da esercizi a giochi: tutto il percorso (8–10 settimane) · P1/P2

| Blocco | Settimane | Attività | Criterio di accettazione |
|---|---|---|---|
| 3a | 17–19 | Archetipi Eco, Lanterna, Treno, Ponte, Tamburo, Memory + Telaio | Scene generiche giocabili con i contenuti di qualsiasi unità |
| 3b | 20–22 | Viaggio delle sillabe (tutti i 40 modelli → archetipi), Prima parola, Formazione di parole | Le attività del Viaggio si aprono come scene; evidenze equivalenti ai test attuali |
| 3c | 23–25 | Le frasi (40 livelli come Sentiero), Esercizi (Sfida dei 4 Giochi), Suoni difficili (Officina), Storie (Teatro), Tachitoscopio completo (Proiettore), Scrittura | 100% delle attività del censimento §4.2 coperte; le schermate legacy restano solo come «indice per l'adulto» |
| 3d | 26 | Lanterna del Ricordo, lezioni animate, ripasso, verifica del capitolo | Un'unità completa è giocabile in 5–8 minuti; il ripasso è una scena |

### Fase 4 — Gamification estesa, rifinitura, collaudo (4 settimane) · P2

| Settimana | Lavoro | Criterio di accettazione |
|---|---|---|
| 27 | Album delle Avventure, figurine, Imprese, reazioni dei compagni, Sala dei trofei | Tutti gli elementi hanno condizioni chiare e nessuna casualità sul contenuto didattico |
| 28 | Eventi del Nido, racconto del capitolo, missione del giorno illustrata | Nido vivo; nessuna pressione/notifica |
| 29 | Collaudo accessibilità completo (tastiera, VoiceOver, 200%, 320 CSS px, riduci-animazioni, suoni off), prestazioni, offline | Checklist §10.1 superata per tutte le scene; nessun errore in console; peso entro budget |
| 30 | Buffer, correzioni, aggiornamento documentazione (`Istruzioni.md`, `README.md`, `docs/VIAGGIO.md`, `docs/UNITA_DI_APPRENDIMENTO.md`) e test manuali con bambini/insegnanti | Release candidate; piano di rollback per ogni fase |

### Cosa tagliare se il tempo stringe (in ordine)

1. Gli **eventi del Nido** e il **racconto del capitolo** (P2 cosmetici).
2. Le **imprese** e la **Sala dei trofei** ridisegnata (restano i trofei attuali).
3. Le attività P2 del censimento (Inventa frase scenico, Caccia alle occorrenze, Memory) restano nella veste attuale ma dentro lo skin del mondo.
4. Le ondate 2–3 dei giochi possono fermarsi a 8/10 per rilasciare prima il percorso integrato.
5. Mai tagliare: il motore, il contratto di evidenze, l'accessibilità, i due vertical slice, la conversione delle attività obbligatorie dei momenti.

---

## 12. Verifica e misure

### 12.1 Test automatici (estensione di quelli esistenti)

| Test | Cosa verifica | Quando |
|---|---|---|
| `npm run test:avventura` (esteso) | 10 giochi + 11 archetipi registrati; ogni scena dichiara `mondi`, `momenti`, `abilita`, `contenuti`, `a11y`; ogni unità ha almeno una scena per ogni momento; il contratto di evidenze è chiamato da ogni scena; nessuna scena importa URL remoti | Ogni PR |
| `scripts/avventura/contratto.js` (nuovo) | Per ogni scena, simulazione di risposte corrette/errate/aiuti produce gli stessi effetti su `UnitaApprendimento` della versione legacy | Fase 0–3 |
| `scripts/avventura/asset-budget.js` (nuovo) | Manifest completo (ogni asset ha licenza e origine), peso per scena/mondo entro budget, prezzi reali dei file | Ogni PR che tocca asset |
| `scripts/avventura/offline.js` (nuovo) | Nessuna richiesta di rete dalle scene; tutti gli asset sono in `sw.js`; precache valida | Ogni PR |
| Test esistenti (`validate`, `test:viaggio`, `test:unita`, `test:clips`, `test:audio`, `test:menu`, `test:visual`, `test:layout`, `test:typing`, `test:voce`, `test:fonemi`, `test:pronuncia`, `test:desktop`, `test:smoke`, `test:levels`) | Nessuna regressione su percorsi, voce, layout, desktop | Ogni fase |
| Test di scena (nuovi) | Per ogni archetipo: input touch/tastiera, riduci-animazioni, suoni off, pausa/riprendi, uscita/rientro, stato finale | Per scena |

### 12.2 Indicatori di successo (solo dati locali)

Poiché l'app non invia dati, le misure sono raccolte con un **pannello locale per l'insegnante/famiglia** (esportabile CSV) e con osservazione qualitativa. Baseline: da misurare in Fase 0 nella versione attuale.

| Indicatore | Come si misura | Target indicativo |
|---|---|---|
| Completamento scena | % scene iniziate e concluse (locale) | ≥ 90% (nessun game over, quindi deve essere quasi sempre completabile) |
| Rigiocabilità | % di scene rigiocate nella stessa settimana | ≥ 40% per i 10 giochi |
| Tempo di gioco per sessione | Minuti per sessione | 8–15 min (sessione utile, non infinita) |
| Performance didattica | Precisione su abilità/unità, errori per competenza prima/dopo | Nessun peggioramento; riduzione degli errori sulle attività ripassate con la Lanterna |
| «È un gioco?» | 3 domande a 1–5 a bambini (5–8 anni) dopo una sessione con un adulto | ≥ 80% «sì»; aggettivi «divertente/bello» ≥ 70% |
| Accessibilità | Checklist §10.1 superata per scena; test tastiera/VoiceOver | 100% scene |
| Prestazioni | fps medi e frame lunghi su dispositivo modesto | ≥ 30 fps minimi, nessun blocco > 200 ms |
| Peso | Dimensione build e asset | Entro budget (+10 MB max) |

### 12.3 Rischi e mitigazioni (aggiornamento)

| Rischio | Segnale precoce | Mitigazione |
|---|---|---|
| Un gioco resta un quiz | Test «3 secondi» fallito: non si capisce l'obiettivo senza leggere | Revisione incrociata con la regola anti-quiz §4.3 |
| Troppo lavoro grafico | Le ondate slittano | Asset in famiglia dai vertical slice; priorità a sfondi + 1 personaggio animato per scena |
| Didattica sacrificata | Test di contratto evidenze rosso | Contratto come gate di PR; revisione docente |
| Prestazioni scadono su device modesto | Frame > 200 ms | Cap particelle, sprite sheet, Canvas limitato, varianti statiche |
| Confusione del bambino tra vecchio e nuovo | Uso dei legacy in aumento | Etichetta «indice per l'adulto»; rimozione progressiva concordata |
| Sovraccarico cognitivo per troppe novità | Bambini persi nel Nido | Nido semplice: un solo «Continua» + mappa; progressive disclosure |

---

## 13. Prossimo passo operativo

**Ticket T0.1 — Vertical slice «Corsa delle sillabe» + «Il Proiettore del Castello»** (prima consegna, 3 settimane):

1. Scrivere `docs/DIREZIONE_ARTISTICA.md` (1–2 pagine, dalla §2) e il **budget asset**.
2. Creare `js/avventura/motore/` con `scena.js`, `anim.js`, `input.js`, `feedback.js`, `a11y.js` e test unitari; creare `js/avventura/evidenze.js` con adapter verso `UnitaApprendimento`/`onGiocoFine`.
3. Realizzare *Corsa delle sillabe* come scena d'azione completa (3 corsie, Lino animato, Radura a strati, tema musicale, feedback per evento, variante statica) e *Il Proiettore del Castello* come conversione del Tachitoscopio (4 tipi, 3 configurazioni, stesse evidenze, nessun lampeggio).
4. Estendere `scripts/avventura/verify.js` con registro scene, contratto evidenze e budget; aggiungere `scripts/avventura/offline.js`.
5. Misurare fps, peso, accessibilità (tastiera, touch, riduci-animazioni, suoni off) e confrontare le evidenze del Proiettore con il Tachitoscopio attuale.
6. Presentare i due slice come **contratto di qualità**: solo dopo l'approvazione partire con la produzione in famiglia degli asset e con la Fase 1.

**Definition of Done del ticket**: entrambe le scene giocabili da `index.html` e dalla build desktop, offline, senza errori in console; `npm test` verde; report di misure e checklist accessibilità compilata; nessuna regressione visibile nelle schermate esistenti.

---

*Fine del piano. Documenti collegati: `docs/PROMPT_MIGLIORAMENTO_GIOCHI.md`, `docs/UNITA_DI_APPRENDIMENTO.md`, `docs/VIAGGIO.md`, `docs/PIANO_PROSSIMA_VERSIONE.md`.*

# Prompt per generare il piano di miglioramento «Menu leggibili, tab unici e percorsi riuniti»

> Copia tutto il blocco sotto in un assistente con accesso al repository
> `Maestrolivio/SillabeInGioco`. Il prompt parte dalla baseline **v2.16.0**
> (25 dicembre 2026) e produce un piano, non codice.

---

## PROMPT

Agisci come **information architect + UI/UX designer per bambini e adulti + esperto di accessibilità visiva e cognitiva + frontend architect**. Lavora sul repository **Sillabe in Gioco** (`/Volumes/Livio/Sviluppo/SillabeInGioco`), baseline `v2.16.0`.

Devi produrre un **piano di miglioramento** per rendere **tutti i menu** dell’app leggibili, scorrevoli e facili da orientare. Il punto centrale non è aggiungere funzioni, ma **riordinare, raggruppare, ingrandire e ripulire** l’accesso a ciò che esiste già. **Non implementare codice in questa fase**: scrivi un documento di pianificazione in italiano, `docs/improvement-plan/piano-menu-leggibilita.md`, con wireframe testuali, tabelle, criteri di accettazione e piano file.

---

### 1. Richiesta dell’utente (vincoli non negoziabili)

1. **Meno sezioni**: eliminare la proliferazione di sezioni, card, sottomenu a fisarmonica, riquadri e voci duplicate. Ogni schermata di menu deve avere una gerarchia chiara e poche scelte primarie.
2. **Finestre separate da tab**: i contenuti di menu vanno suddivisi in **tab** (vere schede orizzontali con `role="tablist"`), una finestra per tab, non in un’unica pagina infinita né in sezioni separate e scollegate.
3. **Tutti i percorsi in un unico menu**: le frasi, «La prima parola», «Formazione di parole», il Viaggio delle sillabe, le Unità di apprendimento, i Giochi, il Tachitoscopio e i percorsi dell’Avventura devono essere raggiungibili da **un solo menu «Percorsi»**, organizzato **per tab** (per esempio: *Frasi · Parole · Viaggio · Unità · Giochi*), non da menu o schermate diversi. Le tab possono raggruppare i percorsi, ma l’ingresso è uno.
4. **Testi mai piccoli nei menu**: niente etichette a 10–12 px, niente descrizioni secondarie illeggibili, niente `0.58–0.74rem` per voci cliccabili. I menu devono essere leggibili a colpo d’occhio da un bambino, un insegnante o un genitore, anche su tablet e telefono.
5. **Scrolling**: durante esercizi e giochi **non si scorre** (tutto entra nella finestra e si adatta con `scheduleFit()`/layout); nei menu lo scorrimento è ammesso, ma deve essere **contenuto e prevedibile** (poche schermate, nessuna pagina interminabile, nessuna barra di scorrimento annidata).
6. **Accessibilità e rispetto dell’esistente**: offline, CSP stretta, nessuna libreria esterna, tastiera, touch, screen reader, `prefers-reduced-motion`, font scale 90–150%, tutto maiuscolo, tema notte, target ≥ 48 px, nessun testo troncato o sovrapposto. Non rompere i test e i flussi esistenti (`validate`, `test:audio`, `test:voce`, `test:avventura`, `test:viaggio`, `test:unita`, `test:smoke`, `test:layout`, `test:visual`, `test:typing`, `test:levels`).

---

### 2. Contesto verificato della baseline (`v2.16.0`)

Usa questi fatti come punto di partenza e verifica i file prima di proporre:

- **Stack**: HTML/CSS/JS vanilla, nessun framework; `index.html` (696+ righe) con 12 schermate `<section id="screen-*">`; `css/app.css` (~1.660 righe), `css/viaggio.css` (~565), `css/avventura.css`; script in `js/app/00-*..18-unita.js`, `js/viaggio.js` (2.628 righe), `js/viaggio-dati.js`, `js/unita-apprendimento.js`, `js/avventura/*`, `js/avventura/giochi/*`, `sw.js`.
- **Schermate**: `home`, `avventura`, `unita`, `tachy`, `level`, `words`, `syll`, `exercises`, `results`, `trophies`, `viaggio`, `stories`.
- **Home attuale**: sopra c’è il **Nido** dell’Avventura (`#av-nido`, `js/avventura/ui.js`) con Lino, mondo, «Continua», «Mappa dei mondi», «Giochi di oggi», missione, semi; sotto c’è il **vecchio blocco home** (`.home-grid`, `js/app/07-home.js`) con 3 card (hero con `#continueBtn`, `#percorsoCard` «Il mio percorso» con `#percorsoOpenBtn`, `#skillsBtn`; `#tachyHomeCard` con `#tachyOpenBtn`) e il **menu a fisarmonica** `.home-menu` con 5 voci (`#menuFrasi`, `#menuSillabe`, `#menuParole`, `#menuGiochi`, `#menuStrumenti`), sottomenu `#subFrasi`, `#subSillabe`, `#subParole`, `#subGiochi`, `#subStrumenti`, più `#viaggioHomeCard` e 3 `.home-section-label` («Imparare a leggere», «Andare avanti», «Giochi e strumenti»).
- **Schermata Unità** (`#screen-unita`, `js/app/18-unita.js`): `renderMappa()` con card «Il mio percorso» (`#uContinueBtn`, `#uMapWorldBtn`, `#uMapSkillsBtn`, `#uTeacherBtn`) e 6 sezioni-fase (`UA.FASI`) con griglia di 20 unità; `renderScheda()` con elenco contenuti, abilità, momenti, giochi; `renderSessione()` con sentiero dei 7 momenti (`u-steps`) e corpo del momento.
- **Schermata Viaggio** (`#screen-viaggio`, `js/viaggio.js`): stati interni `map`, `review`, `unit`, `play`, `frasi`, `giochi`, `docente`, `summary`; 5 voci interne (`#vMappa`, `#vFrasi`, `#vGiochi`, `#vReview`, `#vDocente` da verificare), `v-phrase-tabs`/`v-tab`, tab del docente (`data-dtab`), pannello `renderGiochi()` con 7 giochi storici + card Arcade, `renderFrasi()` con 4 modalità, profili e `store.config.pin`.
- **Avventura**: `#screen-avventura` con `avMap`, pillole dei 6 mondi, unità, giochi del mondo, Diario; overlay giochi `#av-arcade` creato da `js/avventura/arcade-core.js` con HUD (`#avPauseBtn`, titolo, `#avHudRound`, `#avHudSemi`, `#avExitBtn`), `#avGameHost`, `#avFeedback`; pausa via `openSheet()`.
- **Tachitoscopio**: `#screen-tachy`, setup (`tachy-setup`), sessione, riepilogo, con `select` e campi compatti.
- **Esercizi e giochi**: `#screen-level`, `#screen-words`, `#screen-syll`, `#screen-exercises`, `#screen-results`, `#screen-trophies`, `#screen-stories`, overlay `#overlay`/`.sheet` (impostazioni, aiuto, pausa, abilità, docente), `.bottombar`, `.typelab`, `.osk`.
- **Font e dimensioni attuali** (esempi da verificare, non esaustivi): base `font-size: calc(16px * var(--font-scale))` con `--font-scale` 0.9–1.5; `.topbar p .75rem`, `.badge .68rem`, `.menu-btn .ms .71rem`, `.group-card .gsub .74rem`, `.tool-btn .tl .74rem`, `.hero .stat-grid.mini .stat span .58rem`, `.trophy .td .63rem`, `.u-unit-state .72rem`, `.u-ab em .68rem`; in `viaggio.css` `.v-level-sub .66rem`, `.v-family-name small .62rem`, `.v-excard .v-desc .68rem`, `.v-tab .74rem`, `.v-table .74rem`, `.v-word small .62rem`; in `avventura.css` `.av-nido-kicker .72rem`, `.av-chip .76rem`, `.av-game-desc .72rem`. Ci sono **decine di testi sotto 0.8rem**.
- **Layout attuale**: `#screen-home` e `#screen-viaggio` scorrono a tutta pagina; `#screen-avventura` scorre; `#screen-unita` (`u-shell`) e le altre schermate di lavoro usano `scheduleFit()`/`fitScreen()`; `.app` ha `max-width:1080px`, padding 16; topbar sticky su home/viaggio.
- **Test da non rompere**: `scripts/smoke-test.js` verifica `#groupList .group-card === 4`, `#wordList .wordchip === 20`, `#screen-home .menu-btn === 5`, `#menuFrasi` apre/chiude `#subFrasi`, `#tachyOpenBtn`, `#syllPathCard .group-card`; `scripts/visual-audit.js` verifica `.home-grid > .card === 3`, `#heroSub`, `#tachyOpenBtn`, `.skydecor`, SVG mascotte; `scripts/layout-audit.js` verifica `.home-grid > .hero`, `#viaggioHomeCard`, `#menuFrasi`, `#menuGiochi`; `scripts/typing-audit.js`, `test:levels`, `test:avventura`.

> Se una scelta di riordino rende inevitabile cambiare un selettore atteso dai test, il piano deve dirlo esplicitamente, indicare quale test aggiornare e perché. Non lasciare che i test guidino l’architettura: l’architettura guida i test.

---

### 3. Cosa deve contenere il piano `docs/improvement-plan/piano-menu-leggibilita.md`

Per ogni proposta indica: **problema, decisione, esperienza bambino/adulto, impatto tecnico, accessibilità, criterio di accettazione**.

#### 3.1 Diagnosi misurata dei menu attuali
- Inventario **di tutti i menu e punti d’ingresso**: Nido, home legacy, 5 fisarmoniche, card percorso, card Tachitoscopio, schermata Unità (mappa, scheda, sessione), Viaggio (tutte le viste e tab), Avventura (mappa, diario, hub giochi, pause), Tachitoscopio, impostazioni, aiuto, pannello docente, risultati/trofei/storie, barra inferiore, tastiera flottante. Per ciascuno: file/funzione, scopo, font minimo, numero di voci, scrolling sì/no, duplicazioni con altri menu.
- **Mappa dei percorsi duplicati**: elencare ogni volta che «Frasi», «La prima parola», «Parole», «Viaggio», «Unità», «Giochi», «Tachitoscopio» compaiono in punti diversi; dire quale diventa l’unico ingresso e dove finiscono gli altri.
- **Audit tipografico misurato**: tabella delle classi CSS sotto 16 px/0.875rem nei menu e nelle card; elenco dei testi sotto 0.75rem; verifica con `font-scale = 0.9` e `1.5`, zoom 200%, finestra 320×568, tablet 768×1024, desktop 1280×800.
- **Audit dello scroll**: per ogni schermata, se scorre, quanto è alta in viewport, se ci sono barre annidate, se durante esercizi/giochi compare scrolling (deve essere zero).
- **5 problemi principali** e **5 cose che già funzionano e vanno conservate** (voce, Nido, tab del Viaggio, `scheduleFit`, target generosi, tema notte).

#### 3.2 Architettura informativa unificata
- **Un solo menu «Percorsi»**: definisci la struttura definitiva. Proposta da valutare: una schermata «Percorsi» con **tab**:
  - **Frasi** (i 40 livelli in 4 percorsi + storie),
  - **Parole** («La prima parola» 12 tappe + «Formazione di parole» 20 parole),
  - **Unità** (le 20 unità di apprendimento e i 7 momenti),
  - **Viaggio** (la mappa del Viaggio delle sillabe e le sue viste),
  - **Giochi** (10 giochi arcade + 7 giochi del Viaggio + quiz/suoni difficili),
  - **Allenamento** (Tachitoscopio, esercizi, trofei/diario) — oppure una tab «Strumenti» separata, motiva la scelta.
  Le tab devono essere **poche (3–6)**, con etichette chiare, una sola finestra visibile per volta, nessuna fisarmonica annidata.
- **Home/Nido**: deve restare il punto di partenza affettivo (Lino, mondo, «Continua»), ma con **una sola azione primaria**, un massimo di 2–3 secondarie e un solo pulsante «Percorsi» che apre il menu unificato. Decidi se il blocco legacy `.home-grid` + fisarmonica va rimosso dalla home, spostato dentro «Percorsi» o reso accessibile come «Altri percorsi» con un solo link: proponi la scelta più pulita e indica l’impatto sui test.
- **Menu separati**: «Percorsi» (tutto l’apprendimento e i giochi), «Il mio viaggio/Diario» (progressi, trofei, compagni), «Strumenti» (Tachitoscopio? stampa, impostazioni, aiuto, area docente), «Profilo» (se necessario). Massimo 3–4 voci di primo livello nella home.
- **Dentro ogni tab**: una sola colonna/elenco o griglia leggibile; nessun doppio livello di tab né accordion; i dettagli si aprono in una scheda o in un pannello, non in un’altra pagina di menu.
- **Regola anti-ripetizione**: ogni percorso ha un solo posto canonico; eventuali scorciatoie («Continua», «Riprendi») portano allo stesso punto, ma non duplicano l’elenco.

#### 3.3 Tipografia e leggibilità dei menu
- Definisci una **scala tipografica per i menu** con valori concreti in px/rem:
  - etichette delle tab: ≥ 1rem (16 px) su desktop, ≥ 1.05rem su touch;
  - voci principali (card/pulsanti): ≥ 1.05rem, peso 700–800;
  - descrizioni secondarie: ≥ 0.9rem (14.4 px) e mai sotto 0.875rem; **vietato** scendere sotto 13 px nei menu;
  - titoli delle schermate: ≥ 1.35rem;
  - badge, contatori e note: ≥ 0.8rem;
  - nessun `font-size` inferiore a 12 px in tutta l’app.
- Stabilisci **interlinea** ≥ 1.35 per i testi su più righe, contrasto ≥ 4.5:1, larghezza massima di lettura 60–75 caratteri, nessun testo in maiuscolo spaziato troppo piccolo, truncamento con ellissi solo se c’è `title`/`aria-label` e versione accessibile completa.
- Definisci come si comporta la scala con **font-scale 0.9–1.5**: i menu non devono mai rimpicciolire per far entrare più roba; se serve spazio, si va a capo o si cambia tab, non si riduce il font. Specifica i token CSS proposti (es. `--menu-fs-1`, `--menu-fs-2`, `--menu-fs-3`) e quali classi esistenti sostituiscono.
- Fornisci **prima/dopo** per almeno 5 schermate: Nido/home, Percorsi, Unità, Viaggio, Giochi.

#### 3.4 Scrolling e “finestre”
- Regola chiara: **menù** → scrolling verticale consentito solo nella finestra della tab, mai dentro card o pannelli annidati; **esercizi e giochi** → nessuno scrolling, `fitScreen()`/`scheduleFit()` devono garantire che tutto entri; se non entra, si riduce il contenuto secondario (non il font) o si divide in passi.
- Definisci per ogni tab un **budget di altezza**: per esempio massimo 1,5–2 viewport su desktop, 2,5 su telefono; se un elenco è più lungo (20 unità, 40 livelli) deve usare una griglia compatta ma leggibile o una paginazione/filtro per fase, non una pagina infinita. Vietate le barre di scorrimento orizzontali.
- Specifica il comportamento della **topbar** e delle tab su desktop/tablet/telefono: tab sticky in alto, una sola riga o due righe con scroll orizzontale? (preferire wrap su due righe piuttosto che scorrimento orizzontale nascosto); indicatore della tab attiva non solo colore.
- Definisci cosa succede quando l’utente apre un esercizio o un gioco dal menu: si entra in una **finestra di lavoro a schermo intero** senza scrolling; il pulsante indietro riporta alla tab di origine; nessuna barra di menu che ruba spazio.

#### 3.5 Wireframe testuali
Disegna wireframe ASCII per:
1. Home/Nido desktop e telefono (con il solo ingresso «Percorsi» e «Continua»);
2. Schermata **Percorsi** con tab in alto e una finestra per tab (desktop e telefono);
3. Tab **Frasi** (4 percorsi + storie), **Parole**, **Unità**, **Viaggio**, **Giochi**: almeno 3 wireframe completi e gli altri in forma sintetica;
4. Schermata di gioco/esercizio **senza scroll** con HUD e pulsanti grandi;
5. Pannello Impostazioni/Aiuto con sezioni leggibili (non un muro di testo);
6. Stato “bambino” vs “adulto/docente”: cosa cambia (semplicità vs densità), senza due app diverse.

#### 3.6 Percorsi in un unico menu: dettaglio
- Elenca ogni percorso con: nome, dove vive oggi, dove vivrà nel menu unificato, tab di appartenenza, stato (aperto/bloccato/completato), azione principale, eventuale azione secondaria (dettagli, riprendi, insegnante).
- Specifica come si evita che «Unità di apprendimento» e «Viaggio delle sillabe» restino due universi separati: possono essere due tab dello stesso menu o una tab con due sottoviste, ma l’ingresso è uno e l’utente non deve capire quale sia “quello giusto”.
- Specifica come i **giochi arcade** e i **7 giochi del Viaggio** convivono nella tab Giochi: filtri per mondo/abilità/età, niente doppioni, un solo pulsante per iniziare.

#### 3.7 Accessibilità e inclusività
- Checklist WCAG 2.2 AA per i menu: focus visibile, ordine di tabulazione, `role="tablist"`/`tab`/`tabpanel` con frecce sinistra/destra, Home/Fine, `aria-selected`, `aria-controls`, `aria-labelledby`, focus al pannello; Escape; nessun focus perduto; screen reader; zoom 200%; testo 150%; contrasto; target ≥ 48 px; `prefers-reduced-motion`; tema notte; tutto maiuscolo; CAA/bassa stimolazione.
- Definisci i **testi alternativi e le etichette** per tab e icone (non solo emoji).
- Definisci come i menu si comportano con `fontScale 1.5` e con `allCaps` (niente overflow, niente tagli, niente font che si riduce per forza).

#### 3.8 Architettura tecnica e piano dei file
- Individua dove costruire il nuovo menu unificato: schermata `#screen-percorsi` o riuso di `#screen-unita`/`#screen-viaggio`? Proponi la soluzione più semplice e spiega pro/contro.
- Elenca i file da creare/modificare con responsabilità: `index.html`, `css/app.css`, `css/viaggio.css`, `css/avventura.css`, nuovo `css/percorsi.css` se serve, `js/app/07-home.js`, `js/app/15-impostazioni.js`, `js/app/18-unita.js`, `js/viaggio.js`, `js/avventura/ui.js`, `js/avventura/avventura.js`, `js/app/06-schermate.js`, `sw.js` (cache), test.
- Definisci le funzioni/API: `renderPercorsi()`, `apriTabPercorsi(tab)`, `ricordaUltimaTab()`, `tornaAllaTab()`, eventi, `data-*`, e come si integra con `showScreen`, `UnitaDebug`, `ViaggioDebug`, `Avventura`.
- Come mantenere i test esistenti: aggiornamenti necessari a `smoke-test.js`, `visual-audit.js`, `layout-audit.js`, `typing-audit.js`, `levels-audit.js`, `test:avventura`; nuovi test automatici proposti (audit font-size minimi, audit scroll nelle schermate di lavoro, test tab accessibili).
- Prestazioni: nessun nuovo asset pesante, nessuna libreria, nessuna chiamata di rete; Service Worker e CSP.

#### 3.9 Roadmap, priorità e criteri di accettazione
- Fasi (per esempio: 2.17.0 «Menu unico Percorsi», 2.17.1 «Tipografia e tab», 2.18.0 «Pulizia home e testi», …), priorità P0/P1/P2, dipendenze, rischi.
- **Criteri di accettazione misurati**:
  - nessun testo di menu < 13 px (o valore scelto) e nessuna voce cliccabile < 16 px;
  - una sola schermata «Percorsi» con 3–6 tab, tutte raggiungibili da tastiera e touch;
  - tutti i percorsi presenti in una tab e nessun percorso duplicato in home o altre sezioni;
  - scrolling assente in esercizi e giochi a 1280×800, 1024×768, 768×1024, 390×844 e con font-scale 1.5;
  - scrolling menu ≤ 2 viewport desktop / ≤ 2,5 mobile, nessuna barra annidata;
  - `test:smoke`, `test:visual`, `test:layout`, `test:typing`, `test:levels`, `test:avventura`, `test:viaggio`, `test:unita` verdi (con gli aggiornamenti dichiarati).
- **Rischi e mitigazioni**: regressione dei flussi esistenti, test che dipendono da selettori legacy, resistenza degli utenti ai menu spostati, sovraccarico di tab, font troppo grandi su schermi piccoli, perdita dello stato «Continua», accessibilità delle tab.
- **Collaudo con bambini/insegnanti**: 5 domande e 3 indicatori osservabili (trovare «Percorsi» in < 5 s, capire dove sono, nessuna richiesta di aiuto per tornare indietro).

#### 3.10 Materiali pronti per lo sviluppo
- Token CSS e scala tipografica; specifica delle tab; elenco delle voci da spostare/eliminare; tabella “vecchio ingresso → nuovo ingresso”; wireframe; checklist di implementazione; checklist di accessibilità; checklist di test.

---

### 4. Regole di stile

- Scrivi in **italiano**, concreto, senza frasi da brochure.
- Cita sempre **file, classi, ID e funzioni reali** del repository.
- Distingui **Esistente** da **Proposta**.
- Non inventare contenuti didattici; il riordino dei menu non deve cambiare parole, frasi, audio o percorsi didattici.
- Non cancellare funzioni senza una collocazione alternativa chiara.
- Concludi con una **checklist finale** per insegnante, genitore, bambino e sviluppatore.

---

### 5. Formato della risposta

Crea `docs/improvement-plan/piano-menu-leggibilita.md` con titolo, indice, capitoli 3.1–3.10, tabelle, wireframe ASCII e checklist. Alla fine della risposta in chat mostrare solo: (1) percorso del file, (2) indice dei capitoli, (3) le 5 decisioni di design più importanti, (4) i 5 rischi principali con mitigazione.

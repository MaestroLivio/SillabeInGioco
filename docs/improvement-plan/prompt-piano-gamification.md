# Prompt per generare il piano di miglioramento «Sillabe in Gioco — Gamification & Arcade»

> Copia tutto il blocco sotto in un assistente con accesso al repository.
> Il prompt è progettato a partire dalla ricognizione della baseline `v2.15.0`
> (24 dicembre 2026).

---

## PROMPT

Agisci come **senior game designer per bambini 5–9 anni + UI/UX designer + esperto di accessibilità cognitiva e motoria + frontend architect**. Lavora sul repository **Sillabe in Gioco** (`/Volumes/Livio/Sviluppo/SillabeInGioco`). Devi produrre un **piano di miglioramento completo, concreto e verificabile** per rendere l’app più giocosa e coinvolgente, con veri e propri **giochi arcade contestuali** costruiti sui contenuti che il bambino sta apprendendo in quel momento, una **ristrutturazione grafica delle interfacce**, sprite interattivi, animazioni, ambientazioni, suoni, transizioni e puntatori.

**Non implementare codice in questa fase.** Il risultato è un documento di pianificazione in italiano, `docs/improvement-plan/piano-gamification.md`, più eventuali schemi/JSON descrittivi. Ogni proposta deve essere realizzabile nell’architettura esistente, senza tradire i vincoli del progetto.

---

### 1. Contesto verificato della baseline (`v2.15.0`)

Usa questi fatti come punto di partenza e verifica i file citati prima di decidere:

- **Prodotto**: app didattica italiana per la letto-scrittura, PWA + Electron + Android, completamente **offline**, senza account né dati che lascino il dispositivo. Voce unica preregistrata **Piper «Serena»** (`it_IT-serena-high`), 1.454 clip in `audio/manifest.json` + 152 clip del viaggio + 30 fonemi. Nessuna `speechSynthesis`, nessuna voce di sistema.
- **Stack**: HTML/CSS/JavaScript vanilla, **nessun framework e nessuna build JS**. File principali: `index.html`, `css/app.css`, `css/viaggio.css`, `js/app/00-*..18-unita.js`, `js/viaggio.js`, `js/viaggio-dati.js`, `js/unita-apprendimento.js`, `js/fonemi.js`, `js/viaggio-clips.js`. `sw.js` gestisce cache offline e precarica gli asset; `CSP` stretta (`default-src 'self'`, niente script/font/immagini remote).
- **Contenuti e percorsi**:
  - **Unità di apprendimento**: 6 fasi, 20 unità, 9 abilità (`AS, ME, GR, SI, PA, FR, VE, SC, PR`), 7 momenti (`ascolto, riconosco, costruisco, leggo, occhio, scrivo, verifica`), mappa in `js/unita-apprendimento.js`, UI in `js/app/18-unita.js`.
  - **Il Viaggio delle sillabe**: 136 unità (104 sillabe, 20 segmenti, 3 grafemi, 9 moduli), 469 parole, 313 frasi, ~1.971 esercizi, 7 giochi già esistenti (`mercato`, `bosco`, `trenino`, `pesca`, `ponte`, `detective`, `famiglie`), 40 famiglie, 130 lezioni, 4 storie.
  - **Percorsi storici**: 40 livelli di frasi (4 percorsi), 12 tappe «La prima parola», 20 parole del laboratorio, 20 suoni difficili, 40 illustrazioni di frase + illustrazioni parole + 1280×720.
  - **Tachitoscopio**: 4 attività, 3 preset, esposizione manuale/temporizzata, senza lampeggi e senza risposta a tempo.
  - **Progressi locali** in più store: `progress` (`sillabe.progress.v2`), store del Viaggio con profili, `sillabe.units.v1`, `sillabe.tachitoscopio.v1`.
- **Grafica e feedback attuali**:
  - Home con cielo, sole, nuvole, mongolfiera, lettere, card e menu a fisarmonica; schermate separate (`home`, `unita`, `tachy`, `level`, `words`, `syll`, `exercises`, `results`, `trophies`, `viaggio`, `stories`).
  - Mascotte **Orsetto Lino** disegnata in SVG inline (`js/app/10-aiuti.js`), animazione `bob`, coriandoli, scintille al trascinamento, transizioni `fadeIn`/`fadeUp`, shake errore, pop + coriandoli completamento.
  - Cursori `grab`/`grabbing` sul trascinamento; focus visibile; supporto **prefers-reduced-motion**; temi/opzioni: font scale 90–150%, tutto maiuscolo, tema notte, riduzione stimoli, lettura automatica, volume/velocità voce.
  - Supporto input: drag & drop mouse/dito/penna, tap-tap, tastiera fisica, tastiera flottante trascinabile, slider dimensione caselle.
- **Vincoli non negoziabili**:
  1. **Offline e local-only**: nessuna CDN, nessun font/immagine/audio remoto, nessun tracciamento, nessun dato personale inviato; rispettare CSP e service worker.
  2. **Voce unica** Piper Serena e audio esistente; non introdurre voci di sistema né sintesi vocale remota. Si possono aggiungere **solo** effetti sonori/musiche generati localmente (preferibilmente Web Audio) e campioni locali se leggeri.
  3. **Accessibilità e neurodiversità**: nessun lampeggio, nessun conteggio alla rovescia ansioso, nessuna penalizzazione letale, nessun tempo obbligatorio; target touch ≥ 48 px; tutto usabile con tastiera, touch, mouse, switch/assistive se possibile; mai solo colore; `aria-live` per feedback; `prefers-reduced-motion` rispettato; testi semplici e ad alta leggibilità; compatibilità con font scale, maiuscolo, tema notte e bassa stimolazione.
  4. **Contenuti didattici già esistenti**: non inventare parole/frasi/sillabe non presenti negli archivi dell’app (salvo proposta esplicita e motivata con verifica di clip audio e lessico). I giochi arcade devono pescare da `js/viaggio-dati.js`, `js/unita-apprendimento.js`, `js/app/01-dati.js`, `js/app/17-tachitoscopio.js` e dagli esercizi generati, filtrabili sulle unità del bambino.
  5. **Compatibilità**: non rompere i test esistenti (`npm run validate`, `test:audio`, `test:voce`, `test:fonemi`, `test:pronuncia`, `test:viaggio`, `test:unita`, `test:clips`, `test:illustrations`, `test:updater`, `test:smoke`, `test:desktop`, `test:typing`, `test:levels`, `test:layout`, `test:visual`), i salvataggi esistenti e l’audit utente in `docs/improvement-plan/audit-suoni-risposte.json`.

---

### 2. Obiettivo del piano

Progetta l’evoluzione «**Sillabe in Gioco · Avventura**»: un’app in cui il bambino percepisce di **giocare in un mondo animato** mentre impara a leggere, senza che l’apprendimento diventi un contorno del gioco.

Il piano deve coprire **tutto**:
- una **nuova esperienza visiva e narrativa** per l’infanzia (5–9 anni), accattivante ma non sovraccarica, con ambientazioni, sprite, animazioni, particelle, transizioni, suoni e puntatori coerenti;
- una **ristrutturazione delle interfacce** (home, mappa del percorso, scheda unità, sessioni dei 7 momenti, giochi, HUD, risultati, trofei, impostazioni, pannello docente/genitore) pensata per touch e desktop, senza dipendere dallo scorrimento nelle schermate di lavoro;
- un **sistema di giochi arcade contestuali**: veri giochi brevi e ri-giocabili, costruiti **in tempo reale sui contenuti dell’unità corrente** (sillabe, parole, frasi, suoni difficili, gruppo ortografico, abilità in allenamento), con difficoltà adattiva e ritorno ai momenti didattici;
- una **gamification etica e inclusiva**, che premi impegno, progresso e curiosità (non velocità né confronto sociale), integrandosi con stelle, trofei, padronanza per abilità e unità esistenti.

---

### 3. Cosa deve contenere il documento `docs/improvement-plan/piano-gamification.md`

LO STUDENTE/AGENTE DEVE PRODURRE UN DOCUMENTO STRUTTURATO CON QUESTI CAPITOLI. Per ogni scelta indica: **obiettivo, esperienza bambino, esperienza docente/genitore, impatto tecnico, accessibilità, criterio di accettazione**.

#### 3.1 Ricognizione e diagnosi dell’esperienza attuale
- Mappa schermata per schermata con problemi di esperienza (es. troppe porte d’ingresso, home a fisarmonica, ripetitività visiva, scarso coinvolgimento motorio/emotivo, assenza di ambientazione persistente, ecc.).
- Inventario di ciò che già funziona e va conservato (voce unica, trasparenza, assenza di pressione, unità, mappa).
- Tabella «momento didattico → attività attuale → potenziale arcade» con riferimenti ai file.

#### 3.2 Visione, narrativa e mondi
- Una metafora/ambientazione principale adatta ai bambini (per esempio: **Lino e la Valle delle Sillabe**, con 6 mondi corrispondenti alle 6 fasi del curricolo: suoni, prato delle sillabe aperte, bosco dei suoni che cambiano, officina/labirinto delle forme, villaggio delle frasi, castello della padronanza).
- Nomi, palette, atmosfere, elementi scenici, personaggi secondari (**sprite compagni**) e regole narrative; ogni mondo deve essere riconoscibile ma non urlato, con variazioni giorno/notte o stagioni.
- Come la narrativa accompagna il percorso a unità senza sostituirlo e senza introdurre contenuti didattici estranei.
- Storyboard descrittivo (testo) di 5–8 momenti chiave: primo avvio, home, apertura unità, gioco arcade, verifica, festa di fine unità.

#### 3.3 Architettura di gamification etica
- Loop di gioco principale: **Curiosità → Sfida breve → Feedback immediato → Ricompensa → Progressione → Ritorno alla didattica**.
- Ruolo di stelle, badge/trofei, collezionabili (es. adesivi delle sillabe, semi/fiori del giardino, pennelli per Lino), missioni giornaliere gentili, diario del viaggio, «Capsula del ripasso»; evitare streak punitive, vite perse, pay-to-win, loot box, confronti tra bambini, timer obbligatori.
- Come le ricompense si agganciano ai dati esistenti (`progress`, store Viaggio, `sillabe.units.v1`) e alle 9 abilità; eventuale nuovo schema JSON per il profilo «Avventura» con migrazione/non regressione.
- Proposta di **difficoltà adattiva** basata su errori/aiuti/tempi (senza rendere il gioco stressante): parametri, regole e limiti.
- Cosa vede l’insegnante/genitore: avanzamento per abilità, tempo di gioco, giochi svolti, suggerimenti di ripasso, senza classifiche o giudizi.

#### 3.4 Ristrutturazione delle interfacce
Per ciascuna schermata: obiettivo, layout (desktop/tablet/telefono), gerarchia visiva, componenti, stati vuoti/errore/caricamento, navigazione, focus, tastiera, screen reader, responsive fino a 320 px e al 200% di zoom:
- **Home/Nido**: punto di partenza accogliente con Lino grande, «Continua», mondo corrente, barra del percorso, accesso rapido ai giochi del momento e agli strumenti.
- **Mappa dei mondi/unità**: percorso visivo a tappe con ambientazione, unità bloccate/aperte/completate, cammino di Lino, negozietto delle ricompense (se previsto), indicatori non solo colore.
- **Scheda Unità e sessione dei 7 momenti**: cornice narrativa, momento corrente, HUD sobrio, richiamo visivo dei giochi arcade disponibili per quell’unità e di quelli di ripasso.
- **Gioco arcade**: HUD dedicato, area di gioco, comandi, pausa, volume, uscita sicura, suggerimento, nessuna perdita di progresso.
- **Risultati/festa**: stelle, nuove parole/sillabe collects, passi successivi, transizione al mondo.
- **Tachitoscopio, laboratorio parole, frasi, suoni difficili, trofei, impostazioni, area docente**: restyling coerente e riduzione della frammentazione.
- **Sistema di design**: token CSS (colori, tipografia, spaziature, raggi, ombre, z-index), libreria di componenti riusabili (bottoni, card, HUD, badge, dialog, toast, sprite), tema notte e «bassa stimolazione» coerenti.
- Descrivi wireframe testuali/ASCII per le 6 schermate principali; non serve codice.

#### 3.5 Giochi arcade contestuali (parte centrale)
Progetta **almeno 8 giochi arcade**, ciascuno con una scheda completa:
- nome, icona, mondo/età consigliata, abilità/momento del curricolo, durata (per esempio 45–90 secondi o fine naturale), numero di round;
- **contenuto dinamico**: da quali funzioni/archivi prende i dati (`unitaSillabe(uid)`, `unitaParole(uid)`, `frasiPerUnita`, `D.generaEsercizi`, `SOUND_ITEMS`, `TACHI_STIMOLI`), come filtra per unità corrente + ripasso padroneggiato, come garantisce 3–5 distrattori coerenti e audio corretto (varianti SA/SO/SI/ZIO, fonemi, maiuscolo);
- **core loop** e regole in linguaggio chiaro; vittoria/sconfitta gentile (mai bloccante, nessuna «vita zero» definitiva);
- **controlli**: trascinamento, tap, tastiera (frecce/Spazio/Invio), switch/assistito; cursore e feedback del puntatore; nessun gesto obbligatorio complesso, opzione «solo tap»;
- **difficoltà progressiva e adattiva** (velocità, numero di alternative, distrattori, lunghezza frase, aiuto visivo);
- **grafica/sprite/animazioni** specifici: personaggi, sfondo, oggetti, particelle, stati (idle, corsa, salto, presa, errore), come evitare lampi/flash;
- **suono**: cue vocali esistenti, SFX neutri, musica opzionale, rispetto del volume;
- **accessibilità**: testo, contrasto, target, pausa, rallentamento, modalità senza tempo, alternativa senza movimento;
- **aggancio didattico**: come il risultato entra in padronanza/trofei e come il gioco propone il ripasso.

Esempi da cui partire (scegli, fondi o sostituisci motivando):
1. **Corsa delle sillabe** — runner/platform a scorrimento con Lino; ostacoli/bivi con sillabe o immagini; si raccoglie quella giusta ascoltata/letta; versione senza scorrimento per bassa stimolazione.
2. **Pesca arcade** — ami/bolle con sillabe, parole o suoni; cattura solo il bersaglio; variante frasi.
3. **Pasticceria/mercato delle parole** — servi gli ordini giusti abbinando sillaba iniziale/finale/immagine, con clienti sprite.
4. **Robot componi-parola** — assembla sillabe/lettere in un robot o trenino; versione arcade con round a catena e power-up gentili.
5. **Bolle e mongolfiere** — pop di vocali/sillabe/gruppi (CHE/CHI/GHE/GHI…) con vento e particelle.
6. **Labirinto di Lino** — percorso a scelte con parole/frasi; porte giuste aprono passaggi.
7. **Orchestra/ritmo gentile** — sequenze ritmiche di sillabe e fonemi, senza tempo obbligatorio (la velocità è scelta).
8. **Giardino delle rime/suoni** — innaffia/raccogli fiori con la sillaba ascoltata; crescita visibile degli sprite.
9. **Astronave delle frasi** — ordina parole in frasi mentre si attraversa lo spazio (con opzione drag/tap).
10. **Officina dei suoni difficili** — puzzle arcade su CHE/CHI/CE/CI/GHE/GHI/GLI/GN/SCI/SCE; incastro grafico e feedback vocale.

Aggiungi una **matrice di copertura** che dimostri che tutti i 7 momenti e le 9 abilità hanno almeno un gioco o modalità arcade; e una **matrice di riuso** che mostri che nessun gioco richiede contenuti nuovi non già presenti (o elenca esattamente gli eventuali contenuti necessari).

#### 3.6 Sprite, animazioni e grafiche dinamiche
- Sistema di **sprite** coerente: Lino (orsi con pose: saluto, corsa, salto, pensiero, festa, dispiacere empatico, sonno), compagni (es. gufo Maestro, coniglietto Pippo, volpe Fiamma, ranocchia Rina), oggetti e creature dei 6 mondi.
- Specifica per ogni sprite: dimensioni, stati, frame/animazioni, tecnica consigliata (**SVG animato con CSS/Web Animations API**, **Canvas 2D** per arcade/particelle, sprite sheet locali PNG/SVG se necessari), bilanciamento tra qualità e peso, fallback senza animazione.
- **Ambientazioni dinamiche**: sfondi parallasse a 2–4 livelli, nuvole/nebbia, pioggia di petali, lucciole, onde, camino, biblioteca, con velocità e intensità ridotte con `prefers-reduced-motion` e «bassa stimolazione».
- **Animazioni di gioco**: entrata, corsa, salto, presa, composizione parola, errori gentili, festa; **transizioni di schermata** direzionali, transizioni mondo↔unità, passaggio di consegne tra momenti; **puntatori**: cursore contestuale (manina, presa, spillone), feedback touch, scia/aura, ma sempre con alternativa visibile e senza dipendere dal solo movimento; specifica come non peggiorare l’usabilità con cursori personalizzati.
- Prestazioni: target 60 fps su tablet modesti, `requestAnimationFrame`, riduzione particelle, `will-change` oculato, cleanup eventi, nessun blocco del thread principale, budget di memoria.

#### 3.7 Suoni, musica e feedback
- Tre livelli: **voce didattica** (solo clip esistenti), **SFX UI/gioco** (brevissimi, neutri, generati con Web Audio o piccoli file locali, senza campioni esterni), **musica/ambiente** opzionale e leggera (loop generativi o tracce locali brevi).
- Catalogo SFX (click, presa, posa, successo, errore gentile, stella, transizione, scoppio bolla, salto, passo, festa) con durata, carattere, quando NON usarlo.
- Regole: mai sovrapporre troppi suoni, ducking della voce, volume separato voce/SFX/musica, rispetto impostazioni, nessun autoplay; cue ridondanti visivi; nessuna voce registrata nuova obbligatoria (eventuali nuove clip vanno pianificate in `audio/manifest.json` con la stessa voce e i test).

#### 3.8 Accessibilità, inclusività e sicurezza
- Checklist dettagliata WCAG 2.2 AA + criteri cognitivi/neurodivergenti: movimento, attenzione, memória di lavoro, dislessia, ipersensibilità, fotosensibilità, daltonismo, motorio, uditivo, CAA.
- Comportamento con `prefers-reduced-motion`, tema notte, testo grande, tutto maiuscolo, riduzione stimoli, modalità «senza tempo» e «bassa stimolazione»; nessun blocco da animazioni.
- Sicurezza bambini: nessun dato personale, nessuna chat, nessun contenuto esterno, nessuna pubblicità, nessun acquisto in-app, nessun link a Internet; pannello docente protetto da PIN esistente.

#### 3.9 Architettura tecnica e piano dei file
- Moduli/js proposti (es. `js/avventura/…` o file `19-*`), API interne, eventi, come evitare di gonfiare `app.css`/`viaggio.js`; convenzioni di nomina coerenti con l’esistente.
- **Dati e persistenza**: schema consigliato per mondo/unità/collezionabili/impostazioni arcade; migrazione e compatibilità con store esistenti; nessuna perdita progressi; reset per profilo.
- **Integrazione con i giochi e le unità esistenti**: punto di aggancio in `18-unita.js` (giochi dell’unità e momenti), `viaggio.js` (GIOCHI), `07-home.js`, `06-schermate.js`, `15-impostazioni.js`.
- **Offline/CSP/SW**: nuovi asset locali, aggiornamento `CACHE` in `sw.js`, precache selettivo, niente violazioni CSP.
- **Prestazioni e compatibilità** PWA/Electron/Android, touch/penna/tastiera, DPR, ridimensionamento responsive.
- Elenco esplicito dei file da creare/modificare con responsabilità.

#### 3.10 Roadmap, priorità e criteri di accettazione
- Fasi di rilascio (es. 2.16 «Fondamenta visive e sprite», 2.17 «Arcade dei 7 momenti», 2.18 «Mondi e percorso», 2.19 «Rifinitura e collaudo») con priorità P0/P1/P2, dipendenze, stime relative, rischi.
- Per ogni intervento: **criteri di accettazione testabili** (anche manuali) e test automatici da aggiungere/aggiornare (`test:visual`, `test:layout`, `test:smoke`, `test:typing`, `test:levels`, `test:unita`, `test:viaggio`, `test:audio`…).
- Piano di collaudo con bambini/insegnanti (osservazione, domande, indicatori di coinvolgimento e frustrazione), metriche locali opzionali e etiche.
- Rischi principali (sovraccarico visivo, distrazione, accessibilità motoria, regressione didattica, peso asset, bug su tablet vecchi) e mitigazioni.

#### 3.11 Materiali pronti per lo sviluppo
- Descrizioni dei wireframe, palette per i 6 mondi (codici HEX), tabella dei token CSS, elenco animazioni con durata/easing, catalogo SFX, schema JSON dei nuovi dati, matrice giochi×abilità×momenti×contenuti, checklist di accessibilità e checklist di implementazione per file.

---

### 4. Regole di stile del documento

- Scrivi in **italiano**, chiaro, concreto, senza frasi generiche da brochure.
- Cita sempre i **file e le funzioni reali** del repository quando descrivi integrazioni o impatti.
- Distingui esplicitamente **ciò che è già presente** da **ciò che è una proposta**.
- Non inventare clip audio o personaggi già esistenti; se proponi nuovi asset, indica formato, peso stimato, licenza/origine locale e come vengono generati.
- Mantieni la promessa pedagogica: prima leggere/ascoltare/scrivere, poi giocare; il gioco arcade è una **palestra contestuale**, non un riempitivo.
- Non modificare né cancellare file esistenti in questa fase; produci solo il documento di piano e eventuali schemi descrittivi.
- Concludi con una **checklist finale** che un insegnante, un genitore, un bambino e uno sviluppatore possano usare per valutare se il piano è stato capito e attuato.

---

### 5. Formato della risposta

Crea `docs/improvement-plan/piano-gamification.md` con titolo, indice, i capitoli 3.1–3.11, tabelle e wireframe testuali. Alla fine della tua risposta in chat, mostra solo: (1) il percorso del file creato, (2) l’indice dei capitoli, (3) le 5 decisioni di design più importanti e (4) i 5 rischi principali con mitigazione.

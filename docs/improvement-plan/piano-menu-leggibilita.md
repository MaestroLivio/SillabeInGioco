# Piano di miglioramento — Menu leggibili, tab unici e percorsi riuniti

**Prodotto:** Sillabe in Gioco · **baseline:** `v2.16.0` (25 dicembre 2026)  
**Stato:** attuato nella versione **2.17.0** (25 dicembre 2026).  
**Documento di origine:** [prompt-piano-menu-leggibilita.md](prompt-piano-menu-leggibilita.md)

**Obiettivo:** rendere tutti i menu leggibili, calmi e facili da orientare. Un solo menu **Percorsi** con tutti i percorsi riuniti e organizzati per **tab**, testi grandi, poche sezioni, niente fisarmoniche annidate e nessuno scorrimento durante esercizi e giochi. Nei menu lo scorrimento resta possibile, ma contenuto e prevedibile.

> **Esistente** = già presente nella baseline `v2.16.0`. **Proposta** = scelta da approvare e implementare. Le scelte riguardano solo menu, accesso ai percorsi e tipografia: nessun contenuto didattico, audio, frase o percorso viene cambiato.

---

## Indice

1. [Diagnosi misurata dei menu attuali](#1-diagnosi-misurata-dei-menu-attuali)
2. [Architettura informativa unificata](#2-architettura-informativa-unificata)
3. [Tipografia e leggibilità dei menu](#3-tipografia-e-leggibilità-dei-menu)
4. [Scrolling e «finestre»](#4-scrolling-e-finestre)
5. [Wireframe testuali](#5-wireframe-testuali)
6. [Percorsi in un unico menu: dettaglio](#6-percorsi-in-un-unico-menu-dettaglio)
7. [Accessibilità e inclusività](#7-accessibilità-e-inclusività)
8. [Architettura tecnica e piano dei file](#8-architettura-tecnica-e-piano-dei-file)
9. [Roadmap, priorità e criteri di accettazione](#9-roadmap-priorità-e-criteri-di-accettazione)
10. [Materiali pronti per lo sviluppo](#10-materiali-pronti-per-lo-sviluppo)
11. [Checklist finale](#11-checklist-finale)

---

## 1. Diagnosi misurata dei menu attuali

### 1.1 Inventario di tutti i menu e punti d’ingresso (Esistente)

| # | Schermata / ingresso | File / funzione | Contenuto | Font minimo | Scorre? | Problema |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **Nido** `#av-nido` | `js/avventura/ui.js` `renderNido()` | Lino, mondo, unità, «Continua», «Mappa dei mondi», «Giochi di oggi», missione, semi, fiori | `.72rem` (11,5 px): `.av-nido-kicker` | no (sta nella home che scorre) | È il punto più chiaro, ma convive con il blocco legacy sotto |
| 2 | **Hero home** `.home-grid > .hero` | `index.html`, `js/app/07-home.js` `renderHome()` | `#heroTitle`, `#heroSub`, `#continueBtn`, `#randomBtn`, cerchio progresso, 4 statistiche | `.58rem` (9,3 px) in `.hero .stat-grid.mini .stat span` | sì (home) | Doppio «Continua» (Nido + hero), statistiche microscopiche |
| 3 | **Card «Il mio percorso»** `#percorsoCard` | `index.html`, `js/app/18-unita.js` `aggiornaHome()` | Unità corrente, momento, barra, `#percorsoOpenBtn`, `#skillsBtn`, 9 chip abilità | `.72rem` (`.u-skill-chip`) | sì | Duplica il concetto di «Percorsi» già nel Nido e nella schermata Unità |
| 4 | **Menu a fisarmonica** `.home-menu` | `index.html`, `js/app/15-impostazioni.js` `initHomeMenu()` | 5 voci: `#menuFrasi`, `#menuSillabe`, `#menuParole`, `#menuGiochi`, `#menuStrumenti`; 5 sottomenu | `.71rem` (`.menu-btn .ms`), `.74rem` (`.tool-btn .tl`) | sì | 3 etichette di sezione + 5 accordion + 1 card esterna: troppe sezioni |
| 5 | **Sottomenu «Le frasi»** `#subFrasi` → `#groupList` | `js/app/07-home.js` `renderHome()` | 4 gruppi da 10 livelli (`GROUP_TITLES`) + 4 link «Storia illustrata» | `.74rem` (`.group-card .gsub`) | solo dopo apertura | Elenco lungo dentro una fisarmonica in fondo alla home |
| 6 | **Sottomenu «La prima parola»** `#subSillabe` → `#syllPathCard` | `js/app/07-home.js` `renderSyllPathCard()` | 12 tappe (`SYLL_STEPS`) | `.74rem` | solo dopo apertura | Percorso separato, non accanto a Frasi/Parole |
| 7 | **Sottomenu «Formazione di parole»** `#subParole` → `#wordList` | `js/app/07-home.js` `renderHome()` | 20 parole (`WORDS`) + `#toolWords` | `.66rem` (`.wordchip .ws`) | solo dopo apertura | Parole in un altro sottomenu, lontano da «La prima parola» |
| 8 | **Card Viaggio** `#viaggioHomeCard` | `js/viaggio.js` `renderHomeCard()` | Stato Viaggio + pulsante apertura | `.72–.78rem` | sì | Il Viaggio ha un ingresso tutto suo, fuori dal menu |
| 9 | **Sottomenu Giochi** `#subGiochi` | `index.html` | `#toolSounds` (suoni difficili), `#toolExercises` (esercizi) | `.74rem` (`.tool-btn .tl`) | sì | I giochi arcade e i 7 giochi del Viaggio non sono qui |
| 10 | **Sottomenu Strumenti** `#subStrumenti` | `index.html` | `#toolPrint`, `#toolTrophies`, `#toolHelp` | `.74rem` | sì | Strumenti e percorsi mescolati nella stessa card |
| 11 | **Card Tachitoscopio** `#tachyHomeCard` | `index.html`, `js/app/17-tachitoscopio.js` | `#tachyOpenBtn` | `.72–.8rem` | sì | Percorso autonomo isolato in fondo alla home |
| 12 | **Schermata Unità** `#screen-unita` | `js/app/18-unita.js` `renderMappa()`, `renderScheda()`, `renderSessione()` | Card «Il mio percorso» con 4 pulsanti; 6 sezioni-fase; 20 unità; scheda; 7 momenti | `.68–.76rem` (`.u-ab em`, `.u-unit-state`, `.u-m-state`) | sì nella mappa; la sessione usa `scheduleFit()` | Una schermata-menu a sé, con un altro linguaggio rispetto alla home |
| 13 | **Schermata Viaggio** `#screen-viaggio` | `js/viaggio.js` `renderViaggio()`, `renderMap()`, `renderFrasi()`, `renderGiochi()`, `renderDocente()` | Vista `map`, `review`, `unit`, `play`, `frasi`, `giochi`, `docente`, `summary`; 4 pulsanti nella mappa; 4 modalità frase; 7 giochi + card Arcade; 6 tab docente | `.62–.74rem` (`.v-level-sub`, `.v-family-name small`, `.v-excard .v-desc`, `.v-tab`, `.v-table`, `.v-word small`) | sì | È un’app dentro l’app: un altro menu con altri nomi e altre tab |
| 14 | **Schermata Avventura** `#screen-avventura` | `js/avventura/ui.js` `renderMap()` | 6 pillole mondo, 20 unità, 8 giochi, Diario | `.72–.76rem` (`.av-game-desc`, `.av-chip`) | sì | Duplica unità e giochi già presenti in Unità/Viaggio |
| 15 | **Tachitoscopio** `#screen-tachy` | `js/app/17-tachitoscopio.js` | Setup con select, sessione, riepilogo | `.78rem` (`.tachy-field`) | no (fit) | Percorso autonomo con ingressi separati |
| 16 | **Giochi arcade** `#av-arcade` | `js/avventura/arcade-core.js` | HUD, prompt, scelte, pausa via `openSheet()` | ≥ 15 px nelle scelte; descrizioni `.72rem` in `.av-game-desc` | no | HUD leggibile; card di scelta del gioco piccole |
| 17 | **Pannello Impostazioni / Aiuto / Pausa** `#overlay .sheet` | `js/app/15-impostazioni.js` `openSheet()`, `openSettings()`, `openHelp()` | Molti campi; testo di aiuto lungo in elenco | `.72rem` (`.field .hint`, `.av-focus-note`) | sì nello sheet | Impostazioni fitte, help lungo, sezioni poco separate |
| 18 | **Pannello insegnante** `#screen-viaggio` vista `docente` | `renderDocente()` | 6 tab (`apprendimento`, `unita`, `ordine`, `parole`, `frasi`, `risultati`) + diario Avventura | `.7rem` nota PIN, `.74rem` tab | sì | Tab mescolate a pulsanti profilo, tabella con scroll interno |
| 19 | **Trofei/Diario** `#screen-trophies` | `js/app/14-trofei.js` `renderTrophies()` | 8 trofei | `.63rem` (`.trophy .td`) | sì | Descrizioni quasi illeggibili |
| 20 | **Risultati, storie, livelli, parole, sillabe, esercizi** | `#screen-results`, `#screen-stories`, `#screen-level`, `#screen-words`, `#screen-syll`, `#screen-exercises` | Schermate di lavoro, non menu | variabile; nelle barre `.58–.76rem` | no (fit) tranne storie | Barre e pulsanti con etichette sotto 12 px |

### 1.2 Percorsi duplicati (Esistente)

| Percorso | Dove si trova oggi | Quante porte d’ingresso | Dove deve vivere nel nuovo menu (Proposta) |
| --- | --- | --- | --- |
| **Le frasi** (40 livelli, 4 storie) | Fisarmonica `#subFrasi` + card `#viaggioHomeCard` indirettamente + `LEVELS` | 2–3 | Tab **Frasi** di «Percorsi» |
| **La prima parola** (12 tappe) | Fisarmonica `#subSillabe` (`#syllPathCard`) | 1 | Tab **Parole** di «Percorsi» |
| **Formazione di parole** (20 parole) | Fisarmonica `#subParole` (`#wordList`) | 1 | Tab **Parole** di «Percorsi» |
| **Unità di apprendimento** (20 unità, 7 momenti) | Card home `#percorsoCard`, schermata `#screen-unita`, Diario Avventura | 3 | Tab **Unità** di «Percorsi»; il Nido e il Diario mostrano solo lo stato, non un secondo elenco |
| **Viaggio delle sillabe** (136 unità, 313 frasi, 7 giochi) | Card home `#viaggioHomeCard`, schermata `#screen-viaggio` | 2 | Tab **Viaggio** di «Percorsi» (con le sue viste interne) |
| **Giochi** (10 arcade + 7 Viaggio + 2 quiz) | Fisarmonica `#subGiochi`, schermata Viaggio → Giochi, scheda Unità, momento Unità, mappa Avventura | 5–6 | Tab **Giochi** di «Percorsi», con filtri |
| **Tachitoscopio** | Card `#tachyHomeCard`, schermata `#screen-tachy` | 1 + schermata | Tab **Allenamento** di «Percorsi» |
| **Suoni difficili / Esercizi** | Fisarmonica `#subGiochi` (`#toolSounds`, `#toolExercises`) | 1 | Tab **Allenamento** di «Percorsi» |
| **Storie illustrate** | `#subFrasi` → `.story-link`, `#screen-stories` | 1 | Tab **Frasi** (in fondo, sezione «Storie») |

**Diagnosi:** la stessa cosa ha nomi e porte diverse. «Giochi» ha cinque ingressi; «Unità» tre; «Frasi» tre. La home ha due «Continua» e il blocco legacy ripete concetti del Nido. Il bambino non può prevedere dove trovare un percorso; l’adulto deve spiegare ogni volta quale porta usare.

### 1.3 Audit tipografico misurato (Esistente)

Conteggio delle dichiarazioni `font-size` sotto `0.8rem` (12,8 px a 16 px base, ma solo 11,5 px con `fontScale 0.9`):

| File | Dichiarazioni < 0.8rem | Esempi più critici |
| --- | :-: | --- |
| `css/app.css` | 51 | `.hero .stat-grid.mini .stat span` `.58rem`; `.tool .tl` `.58rem`; `.trophy .td` `.63rem`; `.steprow .ss` `.72rem`; `.menu-btn .ms` `.71rem`; `.group-card .gsub` `.74rem`; `.tool-btn .tl` `.74rem`; `.topbar p` `.75rem`; `.u-ab em` `.68rem`; `.u-unit-state` `.72rem`; `.field .hint` `.72rem` |
| `css/viaggio.css` | 34 | `.v-family-name small` `.62rem`; `.v-word small` `.62rem`; `.v-level-sub` `.66rem`; `.v-excard .v-desc` `.68rem`; `.v-table th` `.66rem`; `.v-skill b` `.64rem`; `.v-profile` `.72rem`; `.v-tab` `.74rem` |
| `css/avventura.css` | 15 | `.av-game-desc` `.72rem`; `.av-nido-kicker` `.72rem`; `.av-focus-note` `.72rem`; `.av-chip` `.76rem`; `.av-badge-pill` `.78rem` |
| **Totale** | **100** | Su 385 schermate/elementi di menu, decine di etichette cliccabili stanno sotto 12 px |

**Altri fatti misurati:**

- La base è `body { font-size: calc(16px * var(--font-scale)); }` con `--font-scale` tra `0.9` e `1.5`. A `0.9` un `.72rem` diventa **10,4 px** e un `.58rem` **8,3 px**.
- `.badge` è `.68rem` (9,8 px a 0.9): anche i badge di sezione e i sottotitoli della topbar sono piccoli.
- Nei menu le descrizioni sono spesso più piccole delle etichette: l’utente legge prima il contorno e non capisce cosa fa la voce.
- Il Tachitoscopio, le tab del docente e le tab delle frasi usano già un pattern a tab (`.v-tab`, `.v-phrase-tabs`, `data-dtab`), ma con font `.74rem` e senza il pattern ARIA completo.
- Le tab esistono solo dentro Viaggio e Pannello insegnante, non a livello di menu generale.

### 1.4 Audit dello scrolling (Esistente)

| Schermata | Scorre? | Perché | Giudizio | Regola proposta |
| --- | --- | --- | --- | --- |
| `#screen-home` | sì, tutta la pagina | Nido + `.home-grid` + fisarmonica + Tachitoscopio | **Troppo**: due menu e tre concetti | Solo il Nido; il resto va in «Percorsi» |
| `#screen-avventura` | sì | 6 mondi + 20 unità + 8 giochi + Diario | Lungo ma ordinato | Diventerà la tab **Unità/Giochi** o sarà ridotta a mappa mondo + Diario; massimo 2 viewport |
| `#screen-unita` | sì nella mappa; fit nella scheda/sessione | 6 fasi × unità + scheda + 7 momenti | Elenco lungo ma leggibile | Nella tab **Unità**: griglia per fase, max 2 viewport desktop |
| `#screen-viaggio` | sì | Mappa 136 unità, frasi, giochi, docente | **Interminabile** (mappa con 40 famiglie) | Nella tab **Viaggio**: vista mappa con filtri per livello/fase + vista elenco; niente 136 unità in un’unica pagina |
| `#screen-level` / `words` / `syll` / `exercises` | **no** (fit) | Garantito da `scheduleFit()` | corretto | Confermare zero scrolling anche con font 150% |
| `#screen-tachy` | **no** | Fit | corretto | Confermare con setup a 3 campi |
| `#av-arcade` | no | Overlay a schermo intero | corretto; contenuto può eccedere su schermi piccoli? | Garantire fit; `overflow-y:auto` solo come rete di sicurezza, mai attivata di norma |
| `#overlay .sheet` (impostazioni/aiuto) | sì | Molti campi e testo lungo | accettabile ma fitto | Sezioni in tab o gruppi richiudibili; testi ≥ 14 px |
| `#screen-trophies` | sì | 8 trofei | breve | Diario in tab; nessun problema |

### 1.5 Cinque problemi principali

1. **Proliferazione di sezioni e porti**: home con Nido + 3 card + 5 fisarmoniche + card Viaggio + Tachitoscopio; schermate Unità, Viaggio, Avventura come menu paralleli.
2. **Percorsi duplicati**: «Giochi» in 5–6 posti, «Unità» in 3, «Frasi» in 3; nessuna sorgente unica per l’accesso.
3. **Testi sotto dimensione leggibile**: 100 dichiarazioni < 0.8rem; a fontScale 0.9 si arriva a 8,3 px; badge, sottotitoli, descrizioni e tabelle sono i più colpiti.
4. **Fisarmoniche e scrolling lungo**: home che scorre per più schermate, Viaggio con 136 unità, tab annidate dentro schermate che già scorrono; nessun budget di altezza.
5. **Tab esistenti incoerenti**: `.v-tab` e `data-dtab` sono solo bottoni visivi, senza `role="tablist"`, senza navigazione con frecce, senza pannello associato; `v-tab` ha `.74rem`.

### 1.6 Cinque cose che funzionano e vanno conservate

1. **Nido e Lino**: il Nido è il punto emotivo giusto; va semplificato, non eliminato.
2. **Voce unica, offline, privacy** e **avvio rapido**: non si toccano.
3. **`scheduleFit()`/`fitScreen()`**: già garantiscono il “no scroll” nelle schermate di lavoro; vanno estesi e testati a font 150% e 320 px.
4. **Tab interne esistenti** (frasi, docente): il pattern c’è; va reso accessibile, grande e riusato per il menu Percorsi.
5. **Tema notte, font-scale, allCaps, focus-mode**: il menu nuovo deve rispettarli tutti.

---

## 2. Architettura informativa unificata

### 2.1 Struttura proposta

**Proposta:** la home diventa un **Nido** con una sola azione primaria e un solo ingresso ai percorsi. Tutto il resto vive nel menu **Percorsi**, una schermata a tab.

```
HOME / NIDO
├── [▶ CONTINUA]  (una sola azione primaria: riprende l'ultimo passo)
├── [🧭 PERCORSI] (unico ingresso a tutti i percorsi)
├── [📔 DIARIO]   (progressi, trofei, semi, fiori, adesivi, compagni)
└── Topbar: ⚙ Impostazioni   🎓 Insegnante (PIN)   ✕ Chiudi
```

Dentro **Percorsi** (una sola schermata `#screen-percorsi`):

| Tab | Cosa contiene | Vecchi posti che assorbe |
| --- | --- | --- |
| **Frasi** | 40 livelli in 4 percorsi + 4 storie illustrate + «Continua dalle frasi» | `#menuFrasi`, `#subFrasi`, `#groupList`, storie |
| **Parole** | «La prima parola» (12 tappe) + «Formazione di parole» (20 parole) + «Continua» | `#menuSillabe`, `#subSillabe`, `#menuParole`, `#subParole`, `#wordList`, `#syllPathCard` |
| **Unità** | Mappa delle 20 unità di apprendimento in 6 fasi, scheda unità, avvio dei 7 momenti, giochi del momento | `#percorsoCard`, `#screen-unita` (mappa/scheda/sessione) |
| **Viaggio** | Mappa del Viaggio (136 unità) con vista compatta e filtri per fase/livello, frasi delle sillabe, ripasso; scheda unità del Viaggio | `#viaggioHomeCard`, `#screen-viaggio` (vista `map`, `review`, `frasi`, `unit`) |
| **Giochi** | 10 giochi arcade + 7 giochi del Viaggio + «Suoni difficili» + «Esercizi», con filtro per mondo/abilità; un solo pulsante «Gioca» per gioco | `#menuGiochi`, `#subGiochi`, `renderGiochi()`, `apriHub()`, `giochiDiUnita()` |
| **Allenamento** | Tachitoscopio (setup e avvio), esercizio scelto, «Suoni difficili», «Ripasso consigliato» | `#tachyHomeCard`, `#toolSounds`, `#toolExercises`, pulsanti `#vRipasso`, `#vDocente` restano nella tab/strumenti |

**Fuori da Percorsi (Proposta):**

- **Diario** (`#screen-trophies` rinnovata o `#screen-diario`): trofei, Diario di Lino, semi, fiori, adesivi, compagni, abilità, capsule del ripasso. Si apre dal Nido e dalla topbar; non è un percorso.
- **Strumenti** (pulsante/tab nella topbar di Percorsi e del Nido): Stampa, Aiuto, Impostazioni, Profilo/Insegnante (PIN). Massimo 4 voci.
- **Nessun’altra voce di primo livello**: si eliminano le cinque fisarmoniche legacy `.home-menu`, `#viaggioHomeCard`, `#tachyHomeCard` e la scheda `#percorsoCard` dalla home. I concetti restano tutti dentro le tab.

### 2.2 Regole di architettura

1. **Un solo menu Percorsi**, massimo **6 tab**; etichette di una parola, sempre visibili, in ordine stabile: `Frasi · Parole · Unità · Viaggio · Giochi · Allenamento`.
2. **Una finestra per tab**: niente accordion dentro le tab, niente sezioni sovrapposte; se un tab ha più blocchi (es. Parole: «La prima parola» e «Formazione di parole»), sono due card una sotto l’altra, non due sottomenu chiusi.
3. **Dettaglio in scheda**: cliccando un livello, un’unità o un gioco si apre la schermata di lavoro/scheda a schermo intero; il ritorno riporta alla **stessa tab** e alla stessa posizione di scorrimento.
4. **Nessuna voce duplicata nei menu**: un percorso vive in una sola tab. «Continua» e «Riprendi» sono scorciatoie, non elenchi paralleli. Il Nido mostra solo 1 voce «Continua».
5. **La topbar delle schermate di lavoro** non contiene tab di menu: solo indietro, titolo, azioni contestuali (pausa, aiuto, impostazioni); mai un secondo menu.
6. **Apprendimento progressivo**: la tab si ricorda (`sillabe.menu.v1.lastTab`); tornando in Percorsi si riapre l’ultima tab usata. Non è una preferenza didattica, solo comodità.
7. **Nessun “altro” nascosto**: tutto ciò che è nella home attuale deve avere una collocazione esplicita dentro una tab o in Diario/Strumenti. Vedi §6.1 per la mappatura completa.

### 2.3 Confronto pro/contro sulle scelte

| Scelta | Pro | Contro | Decisione |
| --- | --- | --- | --- |
| Nuova schermata `#screen-percorsi` con 6 tab | Una sola porta, tab accessibili, testabile, non tocca `viaggio.js` più del necessario | Un file in più (`19-percorsi.js`) e test da aggiornare | **Sì** |
| Riusare `#screen-unita` come “Percorsi” | Nessun nuovo screen | Il nome e il ritorno di «Unità» non c’entrano con Frasi/Parole/Giochi; mescola significati | No |
| Riusare `#screen-viaggio` come “Percorsi” | Già ha tab frasi/docente | Il Viaggio è un percorso, non il contenitore di tutti; 2.628 righe da rifattorizzare | No |
| Eliminare `.home-menu` legacy | Home corta, un solo «Continua», niente fisarmonica | Aggiornare smoke/visual/layout test | **Sì** |
| Tenere un link «Tutti i percorsi» sotto il Nido | Zero regressioni test | Resta un doppione concettuale e due menu | No (solo `smoke` selector aggiornati) |

---

## 3. Tipografia e leggibilità dei menu

### 3.1 Scala tipografica dei menu (Proposta)

I token vivono in `css/app.css` (o `css/percorsi.css`) e valgono per **menu, card, tab, pannelli e impostazioni**. Le schermate di lavoro usano la stessa scala per i comandi, mentre i grandi caratteri delle tessere restano quelli attuali.

| Token | Valore | Uso | Minimo assoluto |
| --- | --- | --- | --- |
| `--menu-fs-title` | `clamp(1.35rem, 2.4vw, 1.75rem)` | Titolo schermata, titolo tab | 21,6 px |
| `--menu-fs-tab` | `max(16px, 1rem)` | Etichette delle tab | 16 px |
| `--menu-fs-item` | `max(17px, 1.06rem)` | Etichette di card, pulsanti, voci di elenco | 17 px (touch 18 px) |
| `--menu-fs-desc` | `max(14px, 0.9rem)` | Descrizioni, sottotitoli, righe di contesto | 14 px |
| `--menu-fs-meta` | `max(13px, 0.82rem)` | Badge, contatori, note non cliccabili | 13 px |
| `--menu-fs-micro` | `max(12px, 0.78rem)` | Solo note legali o metadati; **mai** su controlli cliccabili | 12 px |
| `--menu-lh` | `1.4` | Testi su più righe | — |
| `--menu-touch` | `52px` desktop/tablet, `56px` touch | Altezza minima di tab, card, pulsanti | 48 px |
| `--menu-gap` | `12px`–`16px` | Distanza tra card e righe | — |
| `--menu-pad` | `16px`–`20px` | Padding card | — |

**Regola del pavimento:** nessun testo in tutta l’app sotto **12 px**; nessun testo cliccabile sotto **16 px**; nessuna descrizione di menu sotto **14 px**; i valori con `max()` impediscono che `fontScale 0.9` li riduca sotto la soglia. La scala sale con `fontScale` fino a `1.5×`, ma **non deve mai scendere sotto i minimi**.

### 3.2 Cosa cambia nelle classi esistenti (prima → dopo)

| Selettore / classe | Ora | Dopo | Dove |
| --- | --- | --- | --- |
| `.topbar p` | `.75rem` | `--menu-fs-desc` (≥ 14 px) | Tutte le topbar |
| `.badge` | `.68rem` | `--menu-fs-meta` (≥ 13 px) | Topbar, card |
| `.menu-btn .ms` | `.71rem` | `--menu-fs-desc` | Sostituito da `.p-card-desc` in Percorsi |
| `.tool-btn .tl` | `.74rem` | `--menu-fs-item` (≥ 17 px) | Card gioco/strumento |
| `.group-card .gsub` | `.74rem` | `--menu-fs-desc` | Card percorso Frasi |
| `.hero .stat-grid.mini .stat span` | `.58rem` | `--menu-fs-meta` | Nido |
| `.trophy .td` | `.63rem` | `--menu-fs-desc` | Diario/Trofei |
| `.u-unit-state`, `.u-m-state` | `.72rem` | `--menu-fs-meta` | Unità |
| `.u-ab em`, `.u-skill-chip` | `.68–.72rem` | `--menu-fs-meta` | Unità |
| `.v-tab` | `.74rem` | `--menu-fs-tab` (≥ 16 px) | Tab Frasi, docente, Percorsi |
| `.v-level-sub`, `.v-family-name small` | `.62–.66rem` | `--menu-fs-desc` | Viaggio |
| `.v-excard .v-desc`, `.v-word small` | `.62–.68rem` | `--menu-fs-desc` | Viaggio |
| `.v-table`, `.v-table th` | `.74/.66rem` | `--menu-fs-desc` / `--menu-fs-meta` | Docente |
| `.av-game-desc` | `.72rem` | `--menu-fs-desc` | Giochi |
| `.av-nido-kicker`, `.av-chip` | `.72–.76rem` | `--menu-fs-meta` | Nido |
| `.field .hint`, `.av-focus-note` | `.72rem` | `--menu-fs-desc` | Impostazioni |
| `.wordchip .ws` | `.66rem` | `--menu-fs-meta` | Parole |

### 3.3 Before / After visivi (descrizione)

| Schermata | Prima | Dopo |
| --- | --- | --- |
| **Nido/home** | Nido + hero + percorso + 5 menu a fisarmonica + Viaggio + Tachitoscopio; testi da 9 a 14 px; 3 «Continua» possibili | Nido con Lino, mondo, 1 «Continua» grande (18 px), 1 «Percorsi», 1 «Diario»; statistiche in chip ≥ 14 px; nessuna fisarmonica |
| **Percorsi · Frasi** | `#groupList` dentro `#subFrasi`, card `.group-card` con `.gsub` 11,8 px e `#stories` sperdute | 6 tab grandi in alto; 4 card livello con titolo 18 px, descrizione 14 px, barra e star; sezione «Storie» sotto, stessa scala |
| **Percorsi · Unità** | 6 sezioni-fase in una schermata che scorre; stato `.72rem`; 20 card | Griglia per fase con card unità: codice 13 px, titolo 17 px, obiettivo 14 px, stato 13 px; fase richiudibile **solo come filtro**; max 2 viewport |
| **Percorsi · Viaggio** | Mappa con 40 famiglie e testi `.62rem`; tab frasi/docente | Vista «a livelli» con 8 card grandi e badge 13 px; tab interne «Mappa · Frasi · Ripasso»; niente muri di testo |
| **Percorsi · Giochi** | 10 card arcade con `.av-game-desc` 11,5 px + 7 giochi Viaggio altrove | Griglia 2 colonne desktop / 1 mobile: icona 40 px, nome 18 px, descrizione 14 px, abilità in chip 13 px, un solo pulsante «Gioca» |
| **Impostazioni** | Sheet con 14 campi consecutivi, hint 11,5 px | 3 gruppi leggibili: «Voce e testo», «Ambiente», «Giochi e movimento», ciascuno con titolo 18 px, hint 14 px, righe con spazio 12 px |

### 3.4 Comportamento con font-scale, zoom, maiuscolo, tema notte

- **fontScale 0.9**: i menu non scendono sotto i minimi della tabella (grazie a `max()`); restano leggibili.
- **fontScale 1.5**: i titoli crescono, le card vanno a capo, le tab possono andare su due righe; **non** si riduce il font e non si taglia il testo; si scorre nella tab.
- **Zoom 200% e 320 px**: nessun overflow orizzontale; una colonna; tab con wrap su 2 righe; testo mai troncato senza accessibilità alternativa.
- **Tutto maiuscolo (`body.all-caps`)**: i menu restano leggibili perché il corpo è ≥ 16 px e l’interlinea 1.4; niente spaziatura forzata che riduca la larghezza.
- **Tema notte**: i token `--ink`/`--ink-soft` esistenti garantiscono contrasto; le card dei menu ereditano i colori del tema (nessun colore fisso bianco).
- **Contrasto**: testo ≥ 4.5:1, bordi/icone ≥ 3:1; lo stato attivo della tab non è affidato solo al colore (peso, bordo, icona, `aria-selected`).

---

## 4. Scrolling e «finestre»

### 4.1 Regole

| Tipo di schermata | Scrolling | Chi lo gestisce | Regola |
| --- | --- | --- | --- |
| **Menu Percorsi (tab)** | consentito, solo nella finestra della tab | `#percorsiView` con `overflow-y:auto`; topbar e tab sticky | max **2 viewport** desktop (≈ 1600 px), **2,5** mobile (≈ 1400 px a 390×844); nessuna barra annidata |
| **Diario / Trofei** | consentito, max 2 viewport | stessa shell | 8 trofei + 12 righe di diario: entra in 1,5 viewport |
| **Impostazioni / Aiuto** | consentito nello sheet | `#overlay .sheet` | sezioni in gruppi, max 2 viewport; il pulsante «Chiudi» sempre visibile |
| **Unità (tab) / scheda unità** | consentito nella tab, max 2 viewport desktop | `#percorsiView` | unità raggruppate per fase (6 gruppi da 2–5 card); nessuna griglia da 20 card tutte aperte insieme senza filtro |
| **Viaggio** | consentito nella tab, max 2,5 viewport | `#percorsiView` | mappa a 8 livelli (uno per fase), ogni livello mostra famiglie in griglia; il dettaglio unità si apre in scheda, non in una pagina infinita |
| **Esercizi e giochi** (`level`, `words`, `syll`, `exercises`, `tachitoscopio` sessione, `av-arcade`) | **nessuno** | `scheduleFit()`/`fitScreen()` | tutto visibile nella finestra; se non entra, si riduce l’elemento secondario (TV, mascotte, barra), **non** il font; se ancora non entra, si divide in passi |
| **Schermata di lavoro con pannello** (pausa, aiuto, impostazioni durante gioco) | solo il pannello (sheet) | `openSheet()` | il gioco resta sotto, lo sheet può scorrere al massimo 1,5 viewport |

### 4.2 Cosa fare quando un contenuto non entra (ordine di priorità)

1. Passare a una tab diversa o a una griglia più compatta (solo nei menu, mantenendo i font minimi).
2. Ridurre gli elementi decorativi (mascotte, cielo, TV) e lo spazio tra le card.
3. Accorciare il testo (copy più breve), non il font.
4. In esercizi/giochi: ridurre i distrattori o il numero di elementi visibili per passo; **mai** abilitare lo scroll nella finestra di gioco.
5. Solo come ultima rete di sicurezza per il gioco: `overflow-y:auto` sul corpo dell’overlay, con test automatico che fallisce se si attiva nei casi standard.

### 4.3 Comportamento tab e topbar

- **Tab**: sticky sotto la topbar, una riga se c’è spazio, altrimenti wrap su due righe; **mai** scroll orizzontale nascosto o tab tagliate.
- **Topbar**: titolo + badge + pulsanti indietro/chiudi; su mobile titolo su due righe se serve, senza ridurre il font sotto 14 px.
- **Ritorno**: da una scheda o da un gioco si torna alla tab di origine; la posizione di scorrimento della tab viene ripristinata (`sessionStorage` o stato in memoria).
- **Focus**: all’apertura della schermata Percorsi il focus va alla tab attiva; al cambio tab va al pannello; all’apertura di una scheda va al titolo.

---

## 5. Wireframe testuali

### 5.1 Home/Nido — desktop (≥ 900 px)

```
┌──────────────────────────────────────────────────────────────────────┐
│ [App didattica]  Laboratorio di Letto-Scrittura          [⚙] [🎓] [✕] │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   🐻 Lino (sprite grande)      🌼 MONDO A · RADURA DEI SUONI         │
│                                Ciao! Oggi giochiamo con le vocali?   │
│                                Ascolto, distinguo e abbino A E I O U.│
│                                                                      │
│                                [ ▶ CONTINUA · ASCOLTO ]  (grande)    │
│                                [ 🧭 PERCORSI ]   [ 📔 DIARIO ]       │
│                                                                      │
│                                🌱 12 semi  ·  🌼 7 fiori  ·  U01 0%   │
└──────────────────────────────────────────────────────────────────────┘
```

Niente card «Il mio percorso», niente fisarmonica, niente card Viaggio o Tachitoscopio in home: tutto è in «Percorsi».

### 5.2 Home/Nido — telefono (390 px)

```
┌──────────────────────────────┐
│ [Laboratorio...]    [⚙] [✕]  │
├──────────────────────────────┤
│         🐻 Lino              │
│  🌼 MONDO A · RADURA DEI...  │
│  Ciao! Oggi giochiamo con    │
│  le vocali?                  │
│  [ ▶ CONTINUA · ASCOLTO ]    │
│  [ 🧭 PERCORSI ]             │
│  [ 📔 DIARIO ]               │
│  🌱 12 semi · 🌼 7 fiori     │
└──────────────────────────────┘
```

### 5.3 Schermata Percorsi — desktop (≥ 900 px)

```
┌──────────────────────────────────────────────────────────────────────┐
│ [Il mio percorso]  Percorsi                              [🏠] [✕]   │
├──────────────────────────────────────────────────────────────────────┤
│ [ Frasi ] [ Parole ] [ Unità ] [ Viaggio ] [ Giochi ] [ Allenamento ]│  ← tab sticky, 18 px
├──────────────────────────────────────────────────────────────────────┤
│  FRASI                                            [ ▶ Continua ]     │
│  ┌────────────────────┐ ┌────────────────────┐ ┌──────────────────┐ │
│  │ 🌱 La prima frase  │ │ 🌿 Frasi semplici  │ │ 🌳 Frasi che...  │ │
│  │ Livelli 1–10       │ │ Livelli 11–20      │ │ Livelli 21–30    │ │
│  │ 3/10 completati    │ │ 0/10 completati    │ │ 0/10 completati  │ │
│  │ ▓▓▓░░░░░░░   3 ★   │ │ ░░░░░░░░░░   0 ★   │ │ ░░░░░░░░░░  0 ★  │ │
│  │ [ Apri ]           │ │ [ Apri ]           │ │ [ Apri ]         │ │
│  └────────────────────┘ └────────────────────┘ └──────────────────┘ │
│  📖 Storie illustrate                                            →   │
│  ┌────────────────────┐ ┌────────────────────┐                      │
│  │ La mattina in casa │ │ Pioggia e fiori    │                      │
│  └────────────────────┘ └────────────────────┘                      │
└──────────────────────────────────────────────────────────────────────┘
```

### 5.4 Schermata Percorsi — telefono (390 px)

```
┌──────────────────────────────┐
│ Percorsi             [🏠] [✕] │
├──────────────────────────────┤
│ [Frasi][Parole][Unità][...]  │ ← wrap su 2 righe
│ [ Giochi ][ Allenamento ]    │
├──────────────────────────────┤
│ FRASI          [▶ Continua]  │
│ ┌──────────────────────────┐ │
│ │ 🌱 La prima frase        │ │
│ │ Livelli 1–10 · 3/10       │ │
│ │ ▓▓▓░░░░░░░       3 ★     │ │
│ │ [ Apri ]                 │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ 🌿 Frasi semplici        │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

### 5.5 Tab Unità e Viaggio (sintesi)

```
TAB UNITÀ
┌──────────────────────────────────────────────────────────────────────┐
│ Unità di apprendimento                         [▶ Continua: Ascolto] │
│ [ Tutte ] [ Fase A ] [ B ] [ C ] [ D ] [ E ] [ F ]   ← filtro, non tab│
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐                   │
│ │ U01 Le vocali│ │ U02 Sillaba  │ │ U03 Prime... │                   │
│ │ 0% · in corso│ │ da fare      │ │ bloccata     │                   │
│ │ [ Apri ]     │ │ [ Apri ]     │ │ [ Apri ]     │                   │
│ └──────────────┘ └──────────────┘ └──────────────┘                   │
└──────────────────────────────────────────────────────────────────────┘

TAB VIAGGIO
┌──────────────────────────────────────────────────────────────────────┐
│ [ Mappa ] [ Frasi delle sillabe ] [ Ripasso ]   ← tab interne 16 px  │
│ Livello 1 · Suoni e prime sillabe            [ Apri il primo ]      │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐                 │
│ │ M · MA…  │ │ P · PA…  │ │ L · LA…  │ │ T · TA…  │                 │
│ │ 3/5 ✓    │ │ 1/5      │ │ 0/5      │ │ 0/5      │                 │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘                 │
└──────────────────────────────────────────────────────────────────────┘
```

### 5.6 Tab Giochi (desktop)

```
┌──────────────────────────────────────────────────────────────────────┐
│ Giochi                                     [ Filtro: Tutti ▾ ]       │
│ ┌───────────────────────────┐ ┌───────────────────────────┐          │
│ │ 🏃 Corsa delle sillabe    │ │ 🎣 Pesca delle sillabe    │          │
│ │ Corri sulla sillaba giusta│ │ Cattura la sillaba sentita│          │
│ │ AS · ME · SI       [ Gioca]│ │ AS · GR · ME      [ Gioca]│          │
│ └───────────────────────────┘ └───────────────────────────┘          │
│ ┌───────────────────────────┐ ┌───────────────────────────┐          │
│ │ 🏪 Il mercato delle parole│ │ 🚂 Trenino delle parole   │          │
│ │ …                         │ │ …                         │          │
│ └───────────────────────────┘ └───────────────────────────┘          │
│ Suoni difficili · Esercizi                                          │
└──────────────────────────────────────────────────────────────────────┘
```

### 5.7 Schermata di lavoro senza scroll (gioco/esercizio)

```
┌──────────────────────────────────────────────────────────────────────┐
│ [⏸]  Corsa delle sillabe      Round 3/6 · 🌱 5     [🔊] [🏠 Esci]    │  ← HUD 58 px
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│                    Ascolta e corri sulla sillaba giusta              │
│                         [ 🔊 Riascolta ]                             │
│                                                                      │
│      🐻 ───────────────────▶                     🌼                  │
│                                                                      │
│        [  MA  ]          [  ME  ]          [  MI  ]                  │
│         18 px             18 px             18 px                     │
│                                                                      │
│                 (tutto dentro la finestra, nessuno scroll)           │
└──────────────────────────────────────────────────────────────────────┘
```

### 5.8 Impostazioni (sheet)

```
┌──────────────────────────────────────────────┐
│ Impostazioni                            [✕]  │
├──────────────────────────────────────────────┤
│ VOCE E TESTO                                 │
│ Dimensione testo        [───●────]  110%     │
│ Velocità voce           [──●─────]  0,9      │
│ Tutto maiuscolo                  [ ○ ]       │
│                                              │
│ AMBIENTE                                     │
│ Ambiente                [ Giorno ▾ ]         │
│ Riduci animazioni                [ ○ ]       │
│                                              │
│ GIOCHI E MOVIMENTO                           │
│ Giochi senza tempo               [ ● ]       │
│ Musica dei mondi                 [ ○ ]       │
│ [ 🌙 Profilo calmo ]                         │
├──────────────────────────────────────────────┤
│                              [ Chiudi ]      │
└──────────────────────────────────────────────┘
```

---

## 6. Percorsi in un unico menu: dettaglio

### 6.1 Mappatura completa vecchio → nuovo

| Vecchio ingresso / selettore | Nuova collocazione | Azione | Note |
| --- | --- | --- | --- |
| `#menuFrasi` / `#subFrasi` / `#groupList` | Tab **Frasi** | 4 card gruppo + storie + «Continua» | `#groupList` può restare ID interno della griglia nella tab |
| `#groupList .story-link` | Tab **Frasi**, sezione «Storie» | 4 card storia | Stesso `openStory()` |
| `#menuSillabe` / `#subSillabe` / `#syllPathCard` | Tab **Parole**, blocco «La prima parola» | Card «Continua» + 12 tappe | `startSyllPath()` invariato |
| `#menuParole` / `#subParole` / `#wordList` | Tab **Parole**, blocco «Formazione di parole» | `#toolWords` + griglia 20 parole | `startWord()` invariato |
| `#menuGiochi` / `#subGiochi` / `#toolSounds` / `#toolExercises` | Tab **Giochi** (giochi) e Tab **Allenamento** (suoni/esercizi) | `buildSoundQuiz()`, `startChosenExercise()` | `#toolSounds` e `#toolExercises` possono restare come ID nella tab Allenamento |
| `#menuStrumenti` / `#subStrumenti` / `#toolPrint` / `#toolTrophies` / `#toolHelp` | Topbar **Strumenti** e **Diario** | Stampa, Aiuto, Impostazioni, Diario | `#toolPrint`, `#toolHelp` restano dove sono (menu a tendina/topbar) |
| `#viaggioHomeCard` | Tab **Viaggio** | Rimosso dalla home | `renderHomeCard()` non usato in home; può restare per compatibilità |
| `#tachyHomeCard` / `#tachyOpenBtn` | Tab **Allenamento** | Card Tachitoscopio + avvio | `#tachyOpenBtn` può vivere nella tab Allenamento |
| `#percorsoCard` / `#percorsoOpenBtn` / `#skillsBtn` / `#skillsStrip` | Tab **Unità** | Card «Continua» + mappa unità + abilità | `aggiornaHome()` non scrive più in home; `UnitaDebug` espone `renderMappaIn(box)` |
| `#screen-avventura` / `avMap` | Tab **Unità** (mappa mondo) e Tab **Giochi** (giochi) | Diario in **Diario** | `Avventura.openMap()` apre `Percorsi` sulla tab Unità; il Diario resta raggiungibile |
| `#screen-viaggio` (mappa, frasi, giochi, docente, summary) | Tab **Viaggio** + **Giochi** + Strumenti/Insegnante | Viste embeddate nella tab; il pannello docente resta una scheda protetta da PIN | `ViaggioDebug.renderIn(box, view)`; `#screen-viaggio` può restare come contenitore quando si apre una vista a schermo intero |
| `#screen-unita` (mappa/scheda/sessione) | Tab **Unità** + schermata sessione | Scheda e sessione si aprono a schermo intero | `UnitaDebug.renderMappaIn(box)` |
| `#screen-tachy` | Tab **Allenamento** → apre Tachitoscopio a schermo intero | — | `showScreen("tachy")` invariato |
| `#screen-trophies` | **Diario** | Trofei + Diario di Lino + abilità | `renderTrophies()` resta, condiviso con Diario |

### 6.2 Perché «Unità» e «Viaggio» non sono due app

- Sono **due tab dello stesso menu**; il bambino entra sempre da «Percorsi» e sceglie il cammino che il docente ha indicato.
- Entrambe mostrano lo **stesso stato** (unità corrente, solide, prossimo momento) e lo stesso pulsante «Continua» in alto; non ci sono due «Continua» in posti diversi.
- La tab **Unità** è il percorso principale consigliato (6 fasi, 20 unità, 7 momenti, giochi del momento); la tab **Viaggio** è il percorso fonico-sillabico completo con la sua mappa e le sue frasi. Il piano non le fonde nei dati: le unifica solo nell’accesso.
- `Il mio percorso` e `Il viaggio` non compaiono più come card separate in home.

### 6.3 Giochi: una sola tab, niente doppioni

- **Giochi arcade** (10): `AvventuraArcade.giochiPer(unit)` ordina per compatibilità con l’unità e il momento; in tab Giochi si mostrano tutti con filtro «Tutti / Arcade / Viaggio / Quiz».
- **Giochi del Viaggio** (7, `ViaggioDebug.GIOCHI`): restano accessibili dalla tab Giochi e dalla sessione dell’unità; nessuna card duplicata in home.
- **Suoni difficili / Esercizi**: nella tab **Allenamento** (sono attività di esercizio, non giochi arcade).
- Ogni card gioco mostra: icona, nome (≥ 17 px), descrizione (≥ 14 px), abilità in chip (≥ 13 px), un solo pulsante «Gioca» (≥ 48 px).

---

## 7. Accessibilità e inclusività

### 7.1 Pattern tab accessibile (Proposta)

```html
<div class="p-tabs" role="tablist" aria-label="Percorsi">
  <button role="tab" id="p-tab-frasi" aria-selected="true" aria-controls="p-panel-frasi" tabindex="0">Frasi</button>
  <button role="tab" id="p-tab-parole" aria-selected="false" aria-controls="p-panel-parole" tabindex="-1">Parole</button>
  …
</div>
<section role="tabpanel" id="p-panel-frasi" aria-labelledby="p-tab-frasi" tabindex="0">…</section>
```

- **Tastiera**: `Tab` entra nella tablist; `←`/`→` cambiano tab (attivazione automatica o manuale, meglio automatica), `Home`/`Fine` prima/ultima, `Tab` passa al pannello; il pannello ha `tabindex="0"` e riceve il focus dopo il cambio.
- **Touch/mouse**: tutta la tab è cliccabile, area ≥ 52×52 px; stato attivo con bordo + grassetto + `aria-selected`, non solo colore.
- **Screen reader**: nome accessibile della tab = etichetta; annuncio «Percorsi, tab Frasi, 4 elementi»; `aria-live="polite"` per il cambio tab.
- **Nessuna tab “fantasma”**: le tab non attive hanno `hidden` sul pannello e `tabindex="-1"`; il contenuto non attivo non è nel flusso di tabulazione.

### 7.2 Checklist WCAG 2.2 AA e criteri cognitivi

- [ ] Contrasto testo ≥ 4.5:1; icone e bordi ≥ 3:1; stato attivo non solo per colore.
- [ ] Target cliccabili ≥ 48×48 px (consigliato 52–56 px), spaziatura ≥ 8 px.
- [ ] Focus visibile (3 px, `--av-focus`/`--orange`) e mai coperto dalla topbar sticky.
- [ ] Ordine di tabulazione = ordine visivo; nessun focus intrappolato; Escape chiude schede/pannelli e torna al trigger.
- [ ] Testo ridimensionabile fino a 200% senza perdita di contenuti o comandi; font-scale 1.5 senza sovrapposizioni.
- [ ] Nessuno scroll orizzontale a 320 px; tab con wrap su 2 righe; nessuna tab tagliata.
- [ ] `prefers-reduced-motion`: nessuna transizione obbligatoria; fondi animati fermi; durate 1 ms.
- [ ] Tema notte: tutti i menu leggibili, nessun testo scuro su fondo scuro; icone con contrasto.
- [ ] Tutto maiuscolo: nessun testo cliccabile sotto 16 px, interlinea 1.4, nessun taglio.
- [ ] Memoria di lavoro: una sola schermata per tab; nessun livello di menu oltre «Percorsi → tab → scheda»; massimo 6 tab.
- [ ] Linguaggio semplice: etichette di una parola nelle tab; nessun termine «tecnico» («dominio», «abilità», «padronanza») nei menu del bambino; i dettagli didattici stanno nelle schede.
- [ ] Voce: nei menu non c’è lettura vocale automatica che sorprenda; ogni voce ha etichetta testuale; i giochi/esercizi mantengono la voce esistente.

### 7.3 Scelte di adattamento (Proposta)

- Le tab non si riducono mai a icone sole.
- I menu non collassano in “hamburger” su desktop; su telefono le tab restano visibili in alto (wrap), non nascoste in un drawer.
- Le abbreviazioni (`AS, ME, GR…`) nelle card gioco sono sempre affiancate dal nome accessibile (tooltip/`aria-label`), oppure sostituite da chip testuali estesi nella tab Giochi.

---

## 8. Architettura tecnica e piano dei file

### 8.1 Nuova schermata e moduli

| File | Intervento |
| --- | --- |
| `index.html` | Rimuovere il blocco `.home-grid` legacy e `.home-menu`; lasciare nel `#screen-home` solo `#av-nido` (Nido) + topbar; aggiungere `<section id="screen-percorsi" class="screen">` con topbar (`#percorsiTitle`, `#percorsiSubtitle`, `#percorsiHomeBtn`, `#percorsiCloseBtn`, `#percorsiToolsBtn`) e `<div id="percorsiView" class="p-shell">`; aggiungere `<link rel="stylesheet" href="css/percorsi.css">` e `<script src="js/app/19-percorsi.js"></script>` prima di `js/avventura/*` (o subito dopo `18-unita.js`) |
| `css/percorsi.css` (nuovo) | Shell `.p-shell`, topbar, `.p-tabs`/`.p-tab`, `.p-panel`, `.p-section`, `.p-grid`, `.p-card`, `.p-card-title/desc/meta`, `.p-story`, `.p-empty`; tutti i valori dai token `--menu-*`; responsive; tema notte; `prefers-reduced-motion`; nessuna regola che riduca il font |
| `css/app.css` | Token `--menu-*` in `:root`; sostituire le dichiarazioni < 0.8rem nei menu (`menu-btn`, `group-card`, `tool-btn`, `u-*`, `v-*`, `trophy`, `field .hint`, `badge`, `topbar p`); regole tab comuni; `#screen-home` non più scrollabile se non per il Nido; preservare layout delle schermate di lavoro e relative misure `--tv-*` |
| `css/viaggio.css` | Portare `.v-tab`, `.v-phrase-tabs`, `.v-view-head`, `.v-sub`, `.v-excard .v-desc`, `.v-level-sub`, `.v-family-name small`, `.v-table` ai token `--menu-*`; adattare `renderDocente()` alle tab accessibili; nessuna modifica ai colori/struttura dei contenuti |
| `css/avventura.css` | `.av-nido-kicker`, `.av-chip`, `.av-game-desc`, `.av-game-name`, `.av-nido` ai token `--menu-*`; Nido compatto in home (senza duplicare «Continua») |
| `js/app/19-percorsi.js` (nuovo) | Stato `P = { tab: "frasi", lastTab, scroll: {} }`; `renderPercorsi()`, `apriPercorsi(tab)`, `setTabPercorsi(tab, opts)`, `buildFrasi()`, `buildParole()`, `buildUnita()`, `buildViaggio()`, `buildGiochi()`, `buildAllenamento()`, `tabAccessibile()` (gestione frecce/Home/Fine/focus); salvataggio `sillabe.menu.v1`; `window.PercorsiDebug` per test |
| `js/app/06-schermate.js` | `SCREENS` include `"percorsi"`; `showScreen("percorsi")` chiama `renderPercorsi()`; `showScreen` continua a chiudere menu/typing; il ritorno da scheda/gioco usa `PercorsiDebug.tornaAllaTab()` |
| `js/app/07-home.js` | `renderHome()` semplificata: aggiorna solo il Nido (o delega a `Avventura.renderNido`); rimuovere la costruzione di `#groupList`, `#wordList`, `#syllPathCard`, `#tachyHomeCard`, `#viaggioHomeCard`; `continueLastStep()` e `setLastStep()` invariati; le funzioni `renderSyllPathCard`/`groupStats` possono essere spostate o esposte a `19-percorsi.js` |
| `js/app/18-unita.js` | Estrarre `renderMappaIn(box, opts)` da `renderMappa()` per l’embed nella tab Unità; `aggiornaHome()` non cerca più `#percorsoCard`/`#skillsStrip` (o lo fa solo se presenti); esporre `UnitaDebug.renderMappaIn`, `UnitaDebug.apriScheda`, `apriMomento`; il `mostraDocenteUnita()` resta nello sheet/ strumenti |
| `js/viaggio.js` | Aggiungere `renderIn(box, view)` / `ViaggioDebug.embed(box, view)` che richiama `renderMap`, `renderFrasi`, `renderReview` sul contenitore passato; mantenere `#screen-viaggio` per le viste a schermo intero (`unit`, `play`, `summary`, `docente`); convertire `v-tab`/`data-dtab` al pattern ARIA; spostare `vDocente`/profilo nella topbar di Percorsi; rimuovere la card Arcade/giochi da qui se duplicata in tab Giochi (o lasciarla come link alla tab Giochi) |
| `js/avventura/ui.js` / `js/avventura/avventura.js` | `openMap()` apre `Percorsi` sulla tab Unità (non una schermata separata); `renderNido()` senza doppioni; `Avventura.onScreenChange` aggiornato per `percorsi`; il Diario si sposta in `#screen-trophies`/Diario |
| `js/app/15-impostazioni.js` | Raggruppare le impostazioni in 3 sezioni leggibili (Voce e testo, Ambiente, Giochi e movimento); hint ≥ 14 px; rimuovere riferimenti alla vecchia fisarmonica; aggiungere `openSettings()` compatto con sheet max 2 viewport; aggiornare testo Aiuto: «Percorsi» al posto dei menu della home |
| `js/app/16-eventi.js` | Rimuovere i listener della fisarmonica legacy (`initHomeMenu`) o lasciarli innocui; aggiungere gestione tasti delle tab in `19-percorsi.js` (non in `16-eventi` se possibile); assicurare che Esc durante gioco non chiuda la tab |
| `sw.js` | Nuova `CACHE = "sillabe-v2.17.0-1"`; aggiungere `css/percorsi.css`, `js/app/19-percorsi.js`, eventuali asset; rimuovere precache non più usati solo se davvero eliminati |
| `js/app/17-tachitoscopio.js` | Nessuna modifica funzionale; il ritorno da Tachitoscopio va a `Percorsi → Allenamento` (non alla home), tramite `PercorsiDebug.tornaAllaTab()` |
| `js/app/14-trofei.js` | `renderTrophies()` in Diario con font ≥ 14 px; nessuna modifica ai dati |
| `js/app/11-risultati.js`, `12-esercizi.js`, `08-livello.js` | Solo adeguamento minimo di ritorno (se «Torna ai percorsi»); nessuna modifica ai font delle tessere o del gioco (restano quelli attuali, già grandi) |
| `package.json` | Aggiungere `test:menu` e includerlo in `test`; versione `2.17.0` |
| `scripts/menu/verify.js` (nuovo) | Verifica: `#screen-percorsi` esiste con 6 tab; tutti i vecchi percorsi hanno una tab; nessun `font-size` di menu sotto i minimi (analisi statica CSS con whitelist per testi non di menu); `SCREENS` include `percorsi`; `sw.js` aggiornato |
| `scripts/smoke-test.js`, `layout-audit.js`, `visual-audit.js`, `typing-audit.js`, `levels-audit.js` | Aggiornare selettori legacy (vedi §8.4) |

### 8.2 API proposta

```js
window.PercorsiDebug = {
  apri(tab),                 // tab di default: ultima usata o "frasi"
  setTab(tab, { focus: true }),
  render(),
  buildTab(tab),             // "frasi" | "parole" | "unita" | "viaggio" | "giochi" | "allenamento"
  tornaAllaTab(),            // usato da schede, giochi, tachitoscopio
  tabCorrente()
};
```

- `apriPercorsi(tab)` chiama `showScreen("percorsi")` e `setTab(tab || lastTab)`.
- `PercorsiDebug.setTab()` aggiorna `aria-selected`, `hidden`, `tabindex`, focus, e `PercorsiStore` (`sillabe.menu.v1`).
- `renderPercorsi()` non ricostruisce tutte le tab ogni volta: riempie solo il pannello attivo con `buildTab(tab)`.
- Le tab **Frasi**, **Parole**, **Giochi**, **Allenamento** sono costruite con dati esistenti (`GROUP_TITLES`/`groupStats`/`LEVELS`/`openStory`, `SYLL_STEPS`/`startSyllPath`/`WORDS`/`startWord`, `AvventuraArcade.giochiPer`/`ViaggioDebug.GIOCHI`, `buildSoundQuiz`/`startChosenExercise`/`showScreen("tachy")`).
- Le tab **Unità** e **Viaggio** delegano ai moduli esistenti con `renderMappaIn`/`embed` e ritornano alla tab con `tornaAllaTab()`.

### 8.3 Dati e persistenza

```json
// sillabe.menu.v1 (nuovo, solo preferenze UI)
{
  "v": 1,
  "ultimaTab": "frasi",
  "scroll": { "frasi": 0, "unita": 0 },
  "filtroGiochi": "tutti",
  "filtroFasi": "tutte"
}
```

- Nessuna modifica a `sillabe.progress.v2`, `sillabe.units.v1`, `sillabe.viaggio.v1`, `sillabe.avventura.v1`, `sillabe.tachitoscopio.*`.
- Se il file non esiste o è corrotto → default `{ ultimaTab: "frasi" }`.
- «Azzera dati» esistente non tocca `sillabe.menu.v1` (o lo azzera se il reset è globale, da decidere; proposta: lo azzera con gli altri).

### 8.4 Test esistenti da aggiornare (obbligatorio dichiararlo)

| Test | Assunzione attuale | Nuova assunzione |
| --- | --- | --- |
| `scripts/smoke-test.js` | `#screen-home .menu-btn === 5`, `#menuFrasi` apre `#subFrasi`, `#groupList .group-card === 4`, `#wordList .wordchip === 20`, `#syllPathCard .group-card`, `#tachyOpenBtn` | `PercorsiDebug.apri("frasi")`; `#p-panel-frasi .p-group-card === 4`; `PercorsiDebug.apri("parole")` → `#p-word-chip === 20` e `#p-syll-card`; `PercorsiDebug.apri("allenamento")` → `#tachyOpenBtn`; rimuovere i test sulla fisarmonica |
| `scripts/visual-audit.js` | `.home-grid > .card === 3`, `#heroSub`, `#tachyOpenBtn`, `.skydecor`, mascotte hero | Home: `#av-nido`, `#avContinueBtn`, `#avPercorsiBtn`, `.skydecor`, Lino SVG; verificare che `.home-grid` non esista più; controllare anche `#screen-percorsi` con screenshot e contrasto |
| `scripts/layout-audit.js` | `.home-grid > .hero`, `#viaggioHomeCard`, `#menuFrasi`, `#menuGiochi` | Home: `#av-nido`, `#avContinueBtn`, `#avPercorsiBtn`; Percorsi: tab e pannello attivo dentro la finestra; nessuno scroll orizzontale; font minimi |
| `scripts/typing-audit.js` | accesso ai percorsi dalla home | adeguare il percorso di navigazione (se cambia) ma non il comportamento della tastiera |
| `scripts/levels-audit.js` | schermate livello/parole/sillabe | verificare che i ritorni portino alla tab di origine; nessuna modifica alle misure di gioco |
| `scripts/audio/test-pronunciation.js`, `verify.js` | invariati | invariati |
| `scripts/avventura/verify.js` | `#av-nido`, `#screen-avventura`, tab Giochi | aggiungere `#screen-percorsi` tra le schermate e verificare che `Avventura.openMap()` apra Percorsi→Unità |
| `scripts/validate.js` | invariato | invariato |

> I test vanno aggiornati nello stesso commit dell’implementazione; nessun test va eliminato senza sostituzione.

### 8.5 Prestazioni, offline, CSP

- Nuovi file: `css/percorsi.css` (~8–12 KB), `js/app/19-percorsi.js` (~15–25 KB), `scripts/menu/verify.js`; aggiornare `sw.js` `ASSETS`.
- Nessun font esterno, nessuna immagine nuova, nessuna libreria.
- `showScreen` esistente + `scheduleFit()` restano; il nuovo menu non deve chiamare `scheduleFit()`: è un menu, scorre per progetto.
- Offline: tutto locale; `CACHE = "sillabe-v2.17.0-1"`; test offline manuale.
- CSP invariata (`default-src 'self'`).

---

## 9. Roadmap, priorità e criteri di accettazione

### 9.1 Fasi

| Fase | Versione | Priorità | Contenuto | Dipendenze |
| --- | --- | --- | --- | --- |
| **Menu unico Percorsi** | 2.17.0 | P0 | `#screen-percorsi`, 6 tab, `css/percorsi.css`, `19-percorsi.js`, rimozione fisarmonica/home legacy, aggiornamento test, `sillabe.menu.v1` | — |
| **Tipografia e tab accessibili** | 2.17.1 | P0 | Token `--menu-*`, sostituzione dei 100 font sotto 0.8rem nei menu, pattern ARIA tab su `v-tab`/`data-dtab`/Percorsi, token nei CSS, `test:menu` | 2.17.0 |
| **Pulizia schermate e home** | 2.18.0 | P1 | Nido finale senza doppioni, Diario/Trofei rinnovati, sheet Impostazioni/Aiuto a sezioni, Viaggio con viste embed, Unità con filtro per fase, ritorno alla tab | 2.17.1 |
| **Collaudo e rifinitura** | 2.18.1 | P1 | Test con bambini/insegnanti, ritocchi a 320 px/200%/fontScale 1.5, screenshot audit, aggiornamento documentazione e CHANGELOG | 2.18.0 |

### 9.2 Priorità

- **P0**: Percorsi con 6 tab, un solo «Continua», rimozione fisarmonica, testi ≥ 16 px cliccabili / ≥ 14 px descrizioni, nessuno scroll in esercizi/giochi, tab accessibili da tastiera.
- **P1**: Diario rinnovato, Impostazioni in sezioni, tab Viaggio embed, tab docente accessibili, filtro Giochi.
- **P2**: animazioni tab, icone illustrative per tab, transizioni di tab, ottimizzazioni fini.

### 9.3 Criteri di accettazione (misurabili)

| ID | Criterio | Verifica |
| --- | --- | --- |
| ML-01 | La home non contiene più `.home-menu`/`.home-grid`; ha 1 sola azione primaria «Continua» e 1 solo ingresso «Percorsi» | `test:visual`, `test:layout`, smoke aggiornati |
| ML-02 | Esiste 1 sola schermata `#screen-percorsi` con 6 tab (`Frasi`, `Parole`, `Unità`, `Viaggio`, `Giochi`, `Allenamento`) | `test:menu` (conteggio tab e pannelli) |
| ML-03 | Ogni vecchio percorso è raggiungibile da una tab e non è duplicato in home o in altre schermate | `test:menu` + matrice §6.1 |
| ML-04 | Nessun testo di menu sotto 12 px; nessun controllo cliccabile sotto 16 px; descrizioni ≥ 14 px | `test:menu` analisi CSS + calcolo con fontScale 0.9 e 1.5 |
| ML-05 | Tutte le tab sono percorribili con tastiera (← → Home Fine Tab) e annunciano `aria-selected`; il pannello riceve il focus | test con browser/Electron + manuale VoiceOver |
| ML-06 | Nessuno scroll in `#screen-level`, `#screen-words`, `#screen-syll`, `#screen-exercises`, `#screen-tachy`, `#av-arcade` a 1280×800, 1024×768, 768×1024, 390×844 e fontScale 1.5 | `test:typing`, `test:layout`, nuovo `test:menu` |
| ML-07 | Tab menu: scrolling ≤ 2 viewport desktop, ≤ 2,5 mobile; nessuna barra annidata | `test:menu` + `test:layout` |
| ML-08 | Zero overflow orizzontale a 320 px e zoom 200% in home, Percorsi, Diario, Impostazioni | `test:layout` + manuale |
| ML-09 | Tema notte, allCaps, fontScale 1.5, reduceMotion: nessun taglio, nessun font ridotto, nessuna sovrapposizione | `test:visual` + manuale |
| ML-10 | Il ritorno da scheda/gioco/Tachitoscopio riporta alla tab di origine e alla posizione di scroll | `test:menu` + smoke |
| ML-11 | I progressi didattici e gli store esistenti restano invariati; `sillabe.menu.v1` è l’unico nuovo store | test di migrazione |
| ML-12 | `validate`, `test:audio`, `test:voce`, `test:fonemi`, `test:pronuncia`, `test:viaggio`, `test:unita`, `test:clips`, `test:avventura`, `test:menu` verdi; test Electron aggiornati e verdi in CI | CI locale + GitHub Actions |
| ML-13 | 5 bambini (5–8 anni) trovano «Percorsi» e la tab giusta in < 5 s senza aiuto; nessuno scorre durante un gioco | Collaudo osservativo |
| ML-14 | L’insegnante trova ogni percorso in 2 clic dalla home e il Diario in 1 | Collaudo con 2 insegnanti |

### 9.4 Rischi e mitigazioni

| Rischio | Prob. | Impatto | Mitigazione |
| --- | --- | --- | --- |
| Regressioni per test legacy (`smoke`, `visual`, `layout`) | Alta | Medio | Aggiornare i test nello stesso commit, con checklist §8.4; CI obbligatoria prima del merge |
| Utenti abituali confusi dai menu spostati | Media | Medio | Nome «Percorsi» chiaro, «Continua» sempre in evidenza, una release con note e percorso guidato; a scuola, scheda di 1 minuto |
| Troppe tab / tab illeggibili su telefono | Media | Medio | Max 6 tab, wrap su 2 righe, test a 320 px e fontScale 1.5, etichette di una parola |
| Font grandi che fanno esplodere i layout | Alta | Medio | Budget di altezza e griglie flessibili; test a fontScale 1.5; non ridurre mai il font, ridurre contenuto secondario |
| Scroll che riappare nei giochi | Media | Alto | `scheduleFit()` + test automatico di `scrollHeight <= clientHeight + 2` nelle schermate di lavoro |
| Perdita di «Continua» / flussi profondi | Media | Alto | `continueLastStep()` invariato; ritorno alla tab; test smoke su livello/parola/sillaba/unità |
| Sovraccarico del nuovo `19-percorsi.js` | Media | Basso | Funzioni piccole per tab; delegare a `UnitaDebug`/`ViaggioDebug`/`Avventura`; niente duplicazione di dati |
| Tab interne del Viaggio/docente fuori standard | Media | Medio | Unificare con una funzione `tabsAccessibili()` riusabile; test tastiera |

### 9.5 Collaudo con bambini e insegnanti

- **Compito 1**: «Trova come giocare con le frasi» → tempo, tocchi, richieste di aiuto.
- **Compito 2**: «Torna indietro e scegli un altro gioco» → verifica ritorno alla tab Giochi.
- **Compito 3**: «Leggi che cosa c’è scritto in questa card» → verifica leggibilità a distanza (tablet sul tavolo, 40–50 cm).
- **Domanda**: «C’è qualcosa che non si legge bene?», «Dove andresti per…?».
- **Indicatori**: ≥ 80% autonomia nei 3 compiti; nessuno scroll durante i giochi; nessuna lamentela su testo piccolo; insegnanti: «trovo tutto in 2 clic».

---

## 10. Materiali pronti per lo sviluppo

### 10.1 Token CSS (estratto)

```css
:root{
  --menu-fs-title: clamp(1.35rem, 2.4vw, 1.75rem);
  --menu-fs-tab: max(16px, 1rem);
  --menu-fs-item: max(17px, 1.06rem);
  --menu-fs-desc: max(14px, 0.9rem);
  --menu-fs-meta: max(13px, 0.82rem);
  --menu-fs-micro: max(12px, 0.78rem);
  --menu-lh: 1.4;
  --menu-touch: 52px;
  --menu-touch-sm: 48px;
  --menu-pad: 16px;
  --menu-gap: 12px;
  --menu-maxw: 1080px;
}
@media (pointer: coarse){
  :root{ --menu-touch: 56px; --menu-fs-item: max(18px, 1.06rem); }
}
```

### 10.2 Struttura tab (estratto)

```html
<section id="screen-percorsi" class="screen" aria-label="Percorsi">
  <header class="topbar">…</header>
  <div class="p-shell" id="percorsiView">
    <div class="p-tabs" role="tablist" aria-label="Percorsi">
      <button class="p-tab" role="tab" id="p-tab-frasi" aria-controls="p-panel-frasi" aria-selected="true">Frasi</button>
      <button class="p-tab" role="tab" id="p-tab-parole" aria-controls="p-panel-parole" aria-selected="false" tabindex="-1">Parole</button>
      <button class="p-tab" role="tab" id="p-tab-unita" aria-controls="p-panel-unita" aria-selected="false" tabindex="-1">Unità</button>
      <button class="p-tab" role="tab" id="p-tab-viaggio" aria-controls="p-panel-viaggio" aria-selected="false" tabindex="-1">Viaggio</button>
      <button class="p-tab" role="tab" id="p-tab-giochi" aria-controls="p-panel-giochi" aria-selected="false" tabindex="-1">Giochi</button>
      <button class="p-tab" role="tab" id="p-tab-allenamento" aria-controls="p-panel-allenamento" aria-selected="false" tabindex="-1">Allenamento</button>
    </div>
    <section class="p-panel" id="p-panel-frasi" role="tabpanel" aria-labelledby="p-tab-frasi" tabindex="0"></section>
    <section class="p-panel" id="p-panel-parole" role="tabpanel" aria-labelledby="p-tab-parole" tabindex="0" hidden></section>
    <section class="p-panel" id="p-panel-unita" role="tabpanel" aria-labelledby="p-tab-unita" tabindex="0" hidden></section>
    <section class="p-panel" id="p-panel-viaggio" role="tabpanel" aria-labelledby="p-tab-viaggio" tabindex="0" hidden></section>
    <section class="p-panel" id="p-panel-giochi" role="tabpanel" aria-labelledby="p-tab-giochi" tabindex="0" hidden></section>
    <section class="p-panel" id="p-panel-allenamento" role="tabpanel" aria-labelledby="p-tab-allenamento" tabindex="0" hidden></section>
  </div>
</section>
```

### 10.3 Sostituzioni CSS consigliate (estratto)

| Regola attuale | Nuova regola |
| --- | --- |
| `.menu-btn .ms{font-size:.71rem}` | `.p-card-desc{font-size:var(--menu-fs-desc)}` |
| `.tool-btn .tl{font-size:.74rem}` | `.p-card-title,.p-tool-title{font-size:var(--menu-fs-item)}` |
| `.v-tab{font-size:.74rem}` | `.p-tab,.v-tab{font-size:var(--menu-fs-tab);min-height:var(--menu-touch)}` |
| `.topbar p{font-size:.75rem}` | `.topbar p{font-size:var(--menu-fs-desc)}` |
| `.badge{font-size:.68rem}` | `.badge{font-size:var(--menu-fs-meta)}` |
| `.trophy .td{font-size:.63rem}` | `.trophy .td{font-size:var(--menu-fs-desc)}` |
| `.field .hint{font-size:.72rem}` | `.field .hint{font-size:var(--menu-fs-desc)}` |
| `.av-game-desc{font-size:.72rem}` | `.av-game-desc{font-size:var(--menu-fs-desc)}` |
| `.u-unit-state,.u-m-state{font-size:.72rem}` | `font-size:var(--menu-fs-meta)` |

### 10.4 Checklist di implementazione per file

- [ ] `index.html`: `#screen-percorsi` + topbar + `#percorsiView`; rimozione `.home-grid`/`.home-menu`; link `css/percorsi.css`, script `js/app/19-percorsi.js`.
- [ ] `css/app.css`: token `--menu-*`; pulizia font `< 0.8rem` nei menu; home senza scroll eccessivo; topbar.
- [ ] `css/percorsi.css`: shell, tab accessibili, pannelli, card, griglie, stato vuoto, tema notte, reduced motion.
- [ ] `css/viaggio.css` e `css/avventura.css`: adeguamento token e `.v-tab`/`.av-game-desc`.
- [ ] `js/app/19-percorsi.js`: 6 builder, stato, persistenza `sillabe.menu.v1`, tastiera tab, focus, ritorno tab.
- [ ] `js/app/07-home.js`: Nido + «Percorsi» + «Diario»; nessuna fisarmonica; `renderHome` semplificata.
- [ ] `js/app/18-unita.js`: `renderMappaIn`, aggiornamento home senza `#percorsoCard`, mantenere `UnitaDebug`.
- [ ] `js/viaggio.js`: `renderIn`/`embed`, `v-tab` accessibili, nessun doppione giochi, ritorno a tab.
- [ ] `js/avventura/ui.js`: `openMap` → Percorsi/Unità; Diario → Diario; Nido senza doppioni.
- [ ] `js/app/15-impostazioni.js`: sezioni leggibili, hint ≥ 14 px, aiuto aggiornato.
- [ ] `js/app/06-schermate.js`, `16-eventi.js`: `percorsi` in `SCREENS`, rimozione listener fisarmonica, focus.
- [ ] `sw.js`: cache `sillabe-v2.17.0-1`, nuovi asset.
- [ ] test: `smoke`, `visual`, `layout`, `typing`, `levels`, `avventura`, nuovo `test:menu`.
- [ ] docs: `README.md`, `CHANGELOG.md`, `docs/improvement-plan/README.md`.

---

## 11. Checklist finale

### Per un insegnante
- [ ] Tutti i percorsi sono in un solo posto: «Percorsi», con tab riconoscibili.
- [ ] I testi si leggono a colpo d’occhio anche sul tablet della classe.
- [ ] Non ci sono più due «Continua» o due menu che portano allo stesso posto.
- [ ] Posso tornare alla tab da cui è partito il bambino.

### Per un genitore
- [ ] La home è semplice: si capisce subito dove si gioca e dove si impara.
- [ ] I nomi sono leggibili e non serve avvicinarsi allo schermo.
- [ ] Durante esercizi e giochi non bisogna scorrere per trovare il pulsante.

### Per un bambino
- [ ] «C’è un solo posto per i percorsi e si chiama Percorsi.»
- [ ] «Le scrittine si leggono bene.»
- [ ] «Quando esco da un gioco torno dove ero.»

### Per uno sviluppatore
- [ ] 1 schermata Percorsi, 6 tab accessibili, nessuna fisarmonica in home.
- [ ] Nessun testo di menu < 12 px; nessun controllo < 16 px; scala `--menu-*` applicata.
- [ ] Zero scroll nelle schermate di lavoro a tutte le risoluzioni testate e a fontScale 1.5.
- [ ] Tutti i test aggiornati e verdi in CI; nuovo `test:menu` copre tab, font e scroll.
- [ ] Offline, CSP, `sw.js`, store esistenti, `test:avventura` invariati.
- [ ] Documentazione e CHANGELOG aggiornati.

# Diagnostica — grafica, scrittura e tastiera flottante

**Data:** 28 novembre 2026
**Progetto:** `/Volumes/Livio/Sviluppo/AppItaliano`
**Versione analizzata:** 2.6.0 e 2.7.0 (`package.json`)
**Branch:** `main`
**Autore della diagnostica:** agente OpenCode (test automatici + browser reali)

---

## 1. Che cosa è cambiato in questa release

| Area | Intervento |
|---|---|
| Menu della home | Icone in gettoni colorati, barretta laterale di accento per voce, sfumature e ombre; tema notte aggiornato |
| Elenco delle 20 parole | Miniatura della stessa illustrazione del laboratorio (con emoji di riserva), bordo e spunta per le parole completate |
| Figure TV | Bordi arrotondati e ombra interna, sia nelle frasi sia nel percorso sillabico |
| Zoom del browser | Viewport bloccato (`user-scalable=no`, scala 1–1) più guardia JavaScript su pizzico, Ctrl/Cmd + rotella e Ctrl/Cmd + `+` `-` `0` |
| Esercizio di scrittura | Dopo la composizione compare «scrivi la parola», con caselle per lettera, verifica, correzione e passaggio al successivo |
| Tastiera flottante | Pannello a–z + ⌫ + Pulisci, trascinabile, riducibile a barretta, posizione memorizzata |
| Tablet | Bersagli più grandi (menu, tasti, caselle), tastiera più alta con puntatore grossolano |

---

## 2. Metodologia

1. **Test automatici del progetto** (Electron, motore Chromium):
   `validate`, `test:viaggio`, `test:smoke`, `test:levels`, `test:layout`,
   `test:typing` (nuovo), più gli audit audio/illustrazioni/fonemi.
2. **Diagnostica su browser reali** con Playwright:
   - **Chromium** (motore di Chrome/Edge);
   - **WebKit** (lo stesso motore di Safari).
   Quattro viewport: 1280×800, 1024×768, 820×1180, 390×844.
   Per ogni viewport: home e sottomenu, laboratorio parole, composizione,
   comparsa della scrittura, digitazione, tastiera ridotta e trascinata,
   percorso sillabico, overflow orizzontale e verticale, errori di console.

> **Nota su Safari.** L'automazione diretta di Safari (`safaridriver --enable`)
> richiede la password di amministratore, non disponibile in questa sessione.
> La verifica è quindi stata fatta su **WebKit**, il motore che Safari usa: è
> la stessa resa di rendering, senza il contenitore dell'app Safari. Resta
> consigliata una prova manuale su un iPad reale prima della distribuzione.

---

## 3. Esito della diagnostica su Chrome e Safari

**Nessun problema rilevato** in tutte le combinazioni motore × viewport.

| Motore | Viewport | Menu | Miniature | Scrittura | Distanza caselle↔tastiera | Zoom app |
|---|---|---:|---:|---|---:|---:|
| Chromium | 1280×800 | 5 | 20/20 | ok | 249 px | 1 |
| Chromium | 1024×768 | 5 | 20/20 | ok | 227 px | 0,99 |
| Chromium | 820×1180 | 5 | 20/20 | ok | 629 px | 1 |
| Chromium | 390×844 | 5 | 20/20 | ok | 322 px | 0,92 |
| WebKit | 1280×800 | 5 | 20/20 | ok | 255 px | 1 |
| WebKit | 1024×768 | 5 | 20/20 | ok | 223 px | 1 |
| WebKit | 820×1180 | 5 | 20/20 | ok | 635 px | 1 |
| WebKit | 390×844 | 5 | 20/20 | ok | 326 px | 0,93 |

Controlli superati in ogni combinazione:

- 5 voci di menu, 20 parole, 20 miniature caricate, sottomenu che si apre;
- viewport con `user-scalable=no` e `touch-action: manipulation`;
- nessun overflow orizzontale (home, menu, scrittura, percorso);
- contenuto dell'app sempre entro la finestra (nessuno scorrimento interno);
- tastiera **dentro lo schermo** e **mai sopra le caselle** da riempire;
- 28 tasti, nessuno sotto 34×38 px (telefono compreso);
- digitazione corretta, lettere verdi, pulsante AVANTI, progresso salvato;
- tastiera che si riduce, si trascina e — trascinata oltre il bordo — resta
  dentro lo schermo;
- percorso sillabico con scrittura e completamento;
- console pulita (nessun errore, nessuna eccezione).

---

## 4. Nuovo test permanente: `npm run test:typing`

`scripts/typing-audit.js` verifica l'esercizio di scrittura e la tastiera a tre
dimensioni (1024×768, 820×1180, 1024×768 tablet orizzontale). Controlla:

1. il pannello compare dopo la composizione e la modalità scrittura è attiva;
2. la tastiera si apre, contiene 28 tasti grandi abbastanza, sta nello schermo
   e non copre le caselle;
3. una lettera sbagliata non chiude l'esercizio, viene contata e colorata;
4. «Pulisci» + parola giusta chiude l'esercizio, tutte le lettere verdi,
   AVANTI visibile, `typed: true` salvato nei progressi;
5. la tastiera si riduce a barretta, si trascina, non esce dallo schermo e
   salva la posizione in `sillabe.osk.v1`;
6. il percorso sillabico fa lo stesso dopo la composizione.

Il test è inserito in `npm test` fra `test:smoke` e `test:levels`.

---

## 5. Risultati dei test di progetto

| Comando | Esito |
|---|---|
| `npm run validate` | ✔ 40 livelli, 443 sillabe, 20 parole, 1.971 esercizi |
| `npm run test:viaggio` | ✔ contenuti e generatore validi |
| `npm run test:smoke` | ✔ 0 controlli falliti |
| `npm run test:levels` | ✔ tutti i 40 livelli composti e leggibili |
| `npm run test:layout` | ✔ nessun overflow, nessuna copertura della barra |
| `npm run test:typing` | ✔ audit scrittura superato |
| Diagnostica Playwright | ✔ nessun problema su Chromium e WebKit |

---

## 6. Note per la prova su dispositivo

- Su iPad la tastiera del sistema non si apre durante l'esercizio (l'app non
  usa campi di testo): si usa la tastiera flottante interna, quindi il
  comportamento è lo stesso del desktop.
- Con la tastiera flottante ridotta a barretta resta visibile il solo titolo:
  basta toccare ▸ per riaprirla.
- La posizione della tastiera è personale e resta sul dispositivo; per
  riportarla al centro basta cancellare `sillabe.osk.v1` dai dati del sito.

---

## 7. Aggiornamento 2.7.0 — telefono, maiuscolo e verifiche dei suoni

### Che cosa è cambiato

| Area | Intervento |
|---|---|
| Verifiche dei suoni | In fondo a 11 tappe compare «Ascolta e scegli»: il suono nuovo si riconosce fra quattro, mescolato con quelli delle tappe precedenti. Nessuna risposta scritta; l'errore fa riascoltare la scelta e il suggerimento illumina quella giusta |
| Parole di raccordo | 8 parole vere (*mimo, mela, sole, naso, vela, tela, dito, cima*) composte solo con sillabe già imparate, con clip e figura; il percorso passa a **120 esercizi** |
| Tutto maiuscolo | La regola ora raggiunge ogni testo visibile: menu, pulsanti, tastiera e lettere digitate, non solo tessere e caselle |
| Pannelli su telefono | Impostazioni, aiuto e tappe non vengono più rimpiccioliti per entrare: restano a caratteri pieni e scorrono, con intestazione e ✕ agganciate |
| Controlli su telefono | Slider con thumb da 28 px e ✕ da 42×42: prima lo zoom dei pannelli li riduceva sotto i 20 px |

### Misure (Playwright, Chromium e WebKit)

Tutte le 19 nuove attività (11 verifiche + 8 parole di raccordo) sono state
aperte a 360×640, 390×844 e 430×932 su **entrambi i motori**:

- nessuno scorrimento della pagina e nessun overflow orizzontale;
- opzioni della verifica alte almeno **56 px** e larghe almeno **154 px**;
- tessere della parola di raccordo alte almeno **49 px** (WebKit 52 px);
- niente sovrapposizione con la barra inferiore, nessun errore di console;
- contatore coerente (`24 / 120` per la verifica della tappa 3, `25 / 120`
  per la parola di raccordo).

Pannelli a 360×640, prima e dopo:

| Misura | Prima (zoom) | Dopo (2.7.0) |
|---|---:|---:|
| Zoom del foglio | 0,63 | 1 |
| Testo delle etichette | ~9 px | 14,08 px |
| ✕ di chiusura | ~21 px | 42×42 px, agganciata in alto |
| Slider | ~12 px | thumb 28 px |
| Scorrimento interno | assente (tutto rimpicciolito) | 1.001 px su 596, col dito |

La modalità «Tutto maiuscolo» è stata verificata con `text-transform`
calcolato su corpo pagina, menu, pulsanti degli strumenti, tessere, caselle
della tastiera e celle digitate: `uppercase` in Chromium e WebKit.

### Test di progetto (2.7.0)

| Comando | Esito |
|---|---|
| `npm run validate` | ✔ 12 tappe, 120 esercizi, verifiche con una sola risposta giusta |
| `npm run test:smoke` | ✔ verifiche, parole di raccordo e maiuscolo compresi |
| `npm run test:typing` | ✔ tastiera e scrittura invariate |
| `npm run test:levels` | ✔ 40/40 livelli |
| `npm run test:layout` | ✔ nessun overflow, nessuna copertura della barra |

> **Nota.** `test:levels` controlla che il clip della frase sia caricabile;
> su una macchina molto carica il primo clip può superare i 3 secondi di
> attesa e il livello 1 viene segnato. Ripetuto a macchina libera il test
> passa: è un limite dell'audit, non dell'app.

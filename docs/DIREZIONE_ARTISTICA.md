# Direzione artistica e standard di scena — «Valle Illustrata Animata»

> Documento operativo della Fase 0 (vedi `docs/PIANO_MIGLIORAMENTO_GIOCHI.md` §2–3, §8).
> Vale per **tutte le scene dentro i giochi**. I menu e il chrome dell'app restano sobri e invariati.

## 1. Identità in una frase

Ogni scena è una doppia pagina di un albo illustrato che prende vita quando Lino entra: **forme morbide, contorni caldi, colori pastello luminosi con 2–3 accenti saturi, luce morbida, texture carta, nessun realismo, nessun nero puro**.

## 2. Regole di scena (vincolanti)

1. Una scena = **un luogo del mondo + un obiettivo leggibile in 3 secondi + un personaggio che accompagna**.
2. L'oggetto da leggere (sillaba, parola, frase) **domina la composizione**: contrasto ≥ 4,5:1, corpo ≥ 32 px a 960 px di larghezza di scena, mai coperto da particelle o decorazioni.
3. Massimo **3 piani di profondità** (cielo/fondo, piano di gioco, primo piano) + particelle; il primo piano non copre mai l'area di lettura.
4. Un solo **accento di colore** per scena dedicato all'obiettivo.
5. **Nessun testo dentro le illustrazioni**: le parole si scrivono solo come oggetti di gioco (tessere, lanterne, vagoni, targhette) con il font di sistema ad alta leggibilità, in stampato maiuscolo.
6. **Colore + forma + suono**: il feedback corretto/errato non è mai affidato al solo colore (✓/↻, movimento, suono).
7. **Rispetto di «riduci animazioni» e «concentrazione»**: variante statica con gli stessi contenuti e gli stessi bersagli; niente particelle, niente scorrimento, dissolvenze al posto dei movimenti.
8. **Nessuna fretta**: il mondo scorre o cambia solo dopo la scelta del bambino; le opzioni restano in scena.

## 3. Palette per mondo (`js/avventura/motore/disegno.js`)

| Mondo | Cielo | Colline/terra | Accento | Atmosfera |
|---|---|---|---|---|
| A · Radura dei Suoni | azzurro → crema | verde tenero | arancio-fiore | mattina, polline |
| B · Prato delle Sillabe | azzurro → verde chiaro | verde prato | rosa pesca | mezzogiorno, farfalle |
| C · Bosco dei Suoni che Cambiano | indaco → ambra | bruno/verde bosco | ambra lucciola | crepuscolo, lucciole |
| D · Officina delle Forme | azzurro acqua → crema | ruggine/ottone | lampo arancio | interno caldo, vapore |
| E · Villaggio delle Frasi | pesca → ocra | terracotta | lilla | tardo pomeriggio, lanterne |
| F · Castello della Padronanza | blu notte → viola | pietra/blu | oro/rosa | notte stellata, biblioteca |

## 4. Personaggi

- **Lino** (orsetto): protagonista; sprite procedurale animato in `disegno.js` (`lino(ctx,x,y,scala,{stato})`) con stati `fermo`, `corsa`, `salto`, `inciampo`, `festa`, `ascolta`. Proporzioni e volto derivano da `js/avventura/sprite.js`.
- **Gufo Maestro** (`gufo`), **lanterne** (`lanterna`), **lucciole** (`lucciola`), **macchie di luce** (`macchiaLuce`): mattoni riusabili.
- I compagni Pippo, Pungo, Fiamma, Rina e Nebbia Blu usano gli SVG di `sprite.js` finché non hanno un sprite animato dedicato.
- **Nessun antagonista cattivo**: gli ostacoli sono problemi da risolvere insieme.

## 5. Feedback per fascia (`js/avventura/motore/feedback.js`)

| Fascia | Esempi | Canali |
|---|---|---|
| piccolo | passo, hover, inizio azione | 1 suono breve, 0–4 particelle |
| medio | raccolta, incastro, lanterna accesa | suono + 8–12 particelle + luce |
| grande | fine round/capitolo, arrivo | suono + 16–20 particelle + luce/annuncio |

Ogni evento importante chiama anche `AvventuraMotoreA11y.annuncia(host, testo)` per lo screen reader.

## 6. Standard tecnico di scena

- Loop unico `AvventuraMotoreScena.creaLoop({aggiorna, disegna})`; `dt` limitato a 50 ms; pausa/riprendi/smonta gestiti.
- Canvas con `dimensiona(canvas, cssW, cssH)` (DPR max 2); la scena si adatta alla larghezza del contenitore.
- Input: **DOM accessibile** (`AvventuraMotoreA11y.creaGruppo`) sempre presente come specchio dei comandi; il canvas è `aria-hidden="true"` o `role="img"` con descrizione.
- Evidenze: ogni scena chiama `AvventuraEvidenze.registra(...)` (o `api.evidenza(...)` nei giochi arcade) — mai gli store didattici direttamente.
- Offline: nessuna URL remota, nessun asset esterno; suoni con `AvventuraAudio.play("av-*")` o Web Audio locale.

## 7. Budget asset (Fase 0)

- Motore di scena: nessuna immagine richiesta (disegno procedurale) → **0 KB** aggiunti finora.
- Nuovi file JS di Fase 0: ~70 KB non minificati totali.
- Tetto per le prossime fasi: ≤ 10 MB di nuovi asset complessivi, ≤ 1,5 MB per mondo, ≤ 600 KB per scena.

## 8. Stato Fase 0 — vertical slice realizzati

| Scena | File | Stato |
|---|---|---|
| Corsa delle sillabe — *La Corsa dei Semi di Luce* | `js/avventura/scene/corsa.js` | ✅ 3 corsie, 6 tratti, Lino animato, parallasse, seme di luce, evidenze, pausa |
| L'Eco del Gufo (archetipo Eco) | `js/avventura/scene/eco.js` | ✅ 5 lanterne, onde sonore, lucciole, evidenze |
| Il Proiettore del Castello (Tachitoscopio) | `js/avventura/scene/proiettore.js` | ✅ 4 attività (riconosci, scrivi, ricostruisci, immagine), esposizione manuale, nessun lampeggio, evidenze VE |
| Fotogramma arcade | `js/avventura/scene/proiettore.js` (`montaFotogramma`) | ✅ usa lo stesso studio del Proiettore |

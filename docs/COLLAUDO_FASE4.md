# Collaudo Fase 4 — esiti e piano di rollback

**Data:** 26 dicembre 2026 · **versione:** 2.17.0 (non rilasciata) ·
**piano di riferimento:** `docs/PIANO_MIGLIORAMENTO_GIOCHI.md` (§11 Fase 4, §12)

## 1. Test automatici

Ambiente: macOS arm64, Node 26.13, npm 11.20, Electron 32.2.0, sharp 0.33.5.

`npm test` eseguito per intero: **exit 0**.

| Area | Test | Esito |
|---|---|---|
| Contenuti e curricolo | `validate`, `test:viaggio`, `test:unita`, `test:clips` | verdi |
| Illustrazioni e audio | `test:illustrations` (67/67), `test:audio`, `test:voce`, `test:fonemi`, `test:pronuncia` | verdi |
| Avventura | `test:avventura` (10 giochi + 11 archetipi, 20 scene, momenti coperti), `test:avventura:contratto`, `test:avventura:offline`, `test:avventura:budget`, `test:avventura:scene` (119 controlli) | verdi |
| Menu e Percorsi | `test:menu` | verde |
| Interfaccia Electron | `test:smoke`, `test:typing`, `test:levels`, `test:layout`, `test:visual`, `test:viaggio:ui` | verdi |
| Desktop e aggiornamenti | `test:desktop`, `test:updater`, `test:updater:integration` | verdi |

Note di manutenzione dei test:
- `scripts/avventura/scene-audit.js` (nuovo, `test:avventura:scene`) carica
  l'app in Electron e verifica i nuovi archetipi: montaggio, canvas disegnato,
  specchio accessibile, `aria-live`, controlli reali, pausa con Esc e ripresa,
  uscita pulita, frecce tastiera, evidenza reale, `reduce-motion`, ponti delle
  attività e banner legacy.
- `scripts/smoke-test.js`: il controllo del focus delle impostazioni ora passa
  prima dalla home (dopo il Tachitoscopio aperto da Percorsi si torna a
  Percorsi, quindi `#homeSettingsBtn` non è visibile).
- `scripts/visual-audit.js`: nessuna modifica; la home espone correttamente
  l'SVG di Lino dentro `#av-nido .av-lino svg`.
- `scripts/smoke-test.js` e `scripts/avventura/scene-audit.js` ignorano gli
  avvisi attesi di voce/Canvas in ambiente headless, senza nascondere errori.

## 2. Collaudo accessibilità e layout

Eseguito con Chrome headless (CDP) e con l'audit Electron:

| Controllo | Esito |
|---|---|
| 8 archetipi a 1280×860 e 320×640 | nessun overflow orizzontale, canvas entro il viewport |
| Bersagli interattivi | ≥ 44 px in tutte le scene verificate |
| Navigazione da tastiera | frecce nello specchio accessibile spostano il focus; Esc apre/chiude la pausa |
| `reduce-motion` | scena statica ma giocabile, nessuna particella/animazione obbligatoria |
| Pausa e uscita | pannello con «Riprendi»/«Esci», uscita pulita senza overlay residui |
| Percorsi a 320 px | nessuno scroll orizzontale nelle schede verificate |
| Nido | eventi del Nido, racconto del capitolo, Piccola Impresa illustrata dal compagno |
| Sala dei Trofei e indicatori | trofei storici + 6 trofei della Valle; pannello «Indicatori locali» con tabella e CSV (solo dati locali) |

## 3. Offline e prestazioni

- `test:avventura:offline`: 40 file locali in `js/avventura`, zero URL remoti,
  precache `sw.js` completa (`sillabe-v2.17.0-5`).
- `test:avventura:budget`: motore 27 KB, scene 332 KB, giochi 33 KB, CSS
  Avventura 45 KB (budget raw dichiarati nello script).
- Nessuna nuova dipendenza runtime; Canvas limitato a `devicePixelRatio ≤ 2`
  dal motore (`dimensiona`), particelle disattivate in `reduceMotion`.
- Prestazioni misurate in Electron headless (software rendering, 1280×860):
  `lanterna` 61 fps / 68 ms al montaggio, `treno` 61 fps / 55 ms, `sfida`
  56 fps / 58 ms, `memory` 61 fps / 92 ms, `telaio` 59 fps / 78 ms — sopra la
  soglia minima del piano (≥ 30 fps su dispositivi modesti).
- Suoni spenti (`soundOn: false`) e modalità concentrazione (`focusMode: true`)
  verificati in `test:avventura:scene`: la scena resta giocabile, le evidenze
  vengono registrate e `AvventuraAudio.play` non lancia errori.

## 4. Criteri §6 / §12

- 10 giochi completi + 11 archetipi registrati con metadati `mondi`, `momenti`,
  `abilita`, `contenuti`, `a11y`.
- Contratto di evidenze chiamato da ogni scena; copertura di ogni momento per
  ogni unità; store storici invariati e aggiornati solo tramite l'adapter.
- 100% delle attività del censimento §4.2 coperte o dichiarate P2 nella veste
  attuale secondo §11.
- Le schermate storiche restano indici per l'adulto con `data-legacy="true"` e
  il pulsante «Gioca nella Valle».

## 5. Piano di rollback per fase

| Fase | File coinvolti | Rollback |
|---|---|---|
| Fase 3a–3c (archetipi e ponti) | `js/avventura/scene/archetipi.js`, `attivita.js`, `registro.js`, `percorso.js`, `css/avventura.css`, `index.html`, `sw.js` | rimuovere i due `<script>` nuovi da `index.html` e le voci corrispondenti da `sw.js`; ripristinare `percorso.js`/`registro.js`; le scene storiche restano funzionanti. |
| Fase 3d (Verifica/ripasso) | `percorso.js`, `attivita.js`, `registro.js` | `PREFERITI.verifica` torna a `["proiettore"]`; `apriMissione` usa il percorso scene standard; la capsula resta compatibile. |
| Fase 4 (album, imprese, reazioni, Nido) | `store.js`, `ui.js`, `registro.js`, `arcade-core.js` | i campi aggiunti sono additivi e ignorati dalle versioni precedenti; rimuovendo le chiamate a `aggiungiAlbum`/`segnaImpresa` l'app torna al comportamento 2.17.0. |
| Salvataggi | `sillabe.avventura.v1` | nessuna migrazione distruttiva: `v` resta 1; i campi nuovi hanno default. Rollback sicuro senza cancellare dati. |
| Cache offline | `sw.js` | in caso di rollback incrementare di nuovo `CACHE` per forzare il refresh dei client; nessun asset remoto. |

## 6. Limiti dichiarati

- Le prove manuali con VoiceOver/NVDA, bambini e insegnanti restano da fare in
  aula: il collaudo automatico copre tastiera, ruoli, `aria-live`, focus e
  riduzione del movimento, non la resa con uno screen reader reale.
- I repertori personalizzati e l'adattamento automatico della velocità restano
  fuori ambito (come da piano).

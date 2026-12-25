# Piano di miglioramento — Fase 1

**Prodotto:** Sillabe in Gioco · **baseline:** `v2.12.0` · **data:** 1 dicembre 2026  
**Stato:** analisi e proposte; nessuna modifica applicativa autorizzata.

## Documenti

- [Audit e limiti](audit.md): evidenze di prodotto, didattica, UX, accessibilità,
  tecnica, sicurezza, prestazioni e distribuzione.
- [Benchmark](benchmark.md): confronto esplorativo con 11 prodotti/strumenti e
  fonti ufficiali consultate.
- [Scorecard](scorecard.json): valutazioni preliminari per area, con confidenza.
- [Backlog](backlog.json): proposte tracciabili con priorità, impatto,
  complessità, dipendenze ed esiti accettabili.
- [Checklist interattiva](checklist.html): selezione delle proposte, filtri per
  area, salvataggio locale e download della selezione in JSON.

Il contesto operativo non destinato al repository è in `Contesto.md` alla radice
ed è escluso da Git.

## Esiti aggiuntivi degli audit ripetuti

- `test:typing`, `test:layout`, `test:visual` e `test:levels`: esito positivo.
- `test:smoke`: riproduce un controllo fallito sullo slider (46 px → 53 px dopo
  il ripristino; il test ammette +2 px).
- Lighthouse home: accessibilità 0,91; segnala landmark `main` mancante e
  viewport che blocca lo zoom. Prova browser conferma inoltre che Escape chiude
  il dialogo ma lascia il focus sul pulsante nascosto.
- `npm audit`: 20 advisory nel grafo installato (2 critical, 14 high,
  4 moderate); triage e piano dipendenze sono proposte, nessun aggiornamento è
  stato applicato.

Le nuove proposte sono marcate “nuovi rilievi” nella checklist e hanno ID
`A11Y-04`, `A11Y-05`, `SMOKE-02` e `SEC-02`.

## Come leggere il dossier

Le evidenze del repository e della prova browser sono osservazioni locali; le
pagine benchmark descrivono ciò che i rispettivi fornitori dichiarano, non
risultati indipendenti né una valutazione comparativa controllata. I punteggi
sono una priorità di approfondimento, non voti assoluti o misure di efficacia.
La conformità WCAG, l'efficacia didattica e la sicurezza non sono certificate
da questo audit.

## Punto di arresto

Selezionare le proposte nella checklist e restituire il JSON scaricato (o
comunicare gli ID). La Fase 1 termina qui: implementazione, aggiornamento di
versione e rilascio richiedono una decisione successiva.

## Fase 2 — voce, sillabe, frasi in progressione

Dossier della baseline `v2.13.2` (19 dicembre 2026):

- [Piano di miglioramento — Fase 2](piano-fase-2.md): una sola voce per tutta
  la sintesi, sillabe coerenti con il suono nella parola, lettere lette come
  suoni, più frasi semplici ordinate per complessità sillabica senza
  dichiararla.
- [Checklist di audit — voce, sillabe e lettere](checklist-audit-voce.html)
  ([versione cartacea](checklist-audit-voce.md)): punti da ascoltare e
  verificare, casi critici (ZIO, SA, SO, SI), con i pulsanti di ascolto.
  La versione HTML salva da sola scelte e note nel file
  `audit-voce-risposte.json` del progetto (server locale
  `scripts/checklist-voce-server.js`). Gli ascolti usano i file rigenerati con
  la voce unica Piper · Serena (`it_IT-serena-high`); audio rigenerati il
  20 dicembre 2026 (fonemi con appoggio attenuato e in dissolvenza, clip 96 kbps).

## Fase 3 — unità di apprendimento

Dossier della baseline `v2.14.1` (20 dicembre 2026):

- [Piano di miglioramento — Fase 3](piano-unita-apprendimento.md): un percorso
  unico di 6 fasi e 20 unità di apprendimento. Riunisce i percorsi esistenti,
  integra Tachistoscopio, Suoni difficili, giochi, laboratorio, storie e
  scrittura dentro le unità, porta i suoni difficili nelle frasi e definisce
  padronanza, ripasso, migrazione dei progressi e rilascio in tre tappe
  (2.15.0, 2.16.0, 2.17.0).

## Audit dei suoni (24 dicembre 2026)

- [Audit dei suoni](audit-suoni.html): ascolto di tutti i 1.641 file audio
  dell'app (sillabe e varianti fonetiche, parole, fonemi, frasi, frasi del
  viaggio, battute e consegne, clip di lezioni e spiegazioni), con esito
  OK/Problema, note e salvataggio automatico in `audit-suoni-risposte.json`.
  Avvio: `npm run audit:suoni` e aprire `http://127.0.0.1:4328/`.
  Le segnalazioni già note (sillabe un, fio, il, chi, mac, gio, cor, vo, lu, po)
  sono precompilate come problemi con la nota di quanto si sente.

### Correzione fonetica (24 dicembre 2026)

Le segnalazioni raccolte in `audit-suoni-risposte.json` dipendono dalla sintesi
Piper delle sillabe IPA isolate: la voce indebolisce la coda (consonanti finali
quasi assenti, vocali che si spengono), davanti a /i/ trasforma /k/ in [tʃ]
(«chi» letto «ci») e /ɡ/ in [dʒ] («ghi» letto «gi»), e rende /u/ come una
vocale avanzata simile a /i/ dopo /v/, /m/ o all’inizio. La correzione in
`scripts/audio/build.js` e `scripts/voce/piper_worker.py` sintetizza ogni
sillaba in un contesto portatore (`ipa + "ta"` per le aperte, `ipa + "ala"`
per le chiuse), usa /ʊ/ per la /u/ e /ɟ/ per la g dura palatale, e taglia con
l’allineamento dei fonemi: dopo le occlusive finali resta un appoggio neutro
brevissimo (30 ms, attenuato e in dissolvenza) che fa sentire lo scoppio di
t/p/k/b/d/g senza diventare una seconda sillaba. La stessa regola copre le
parole isolate con consonante finale (`sport`, `robot`, `con`, …) e la frase
del viaggio «Rosa ama il robot».

Anche le 149 parole con /u/ (o già corrette con consonante finale) sono state
rigenerate in IPA con /ʊ/.

## Avventura · Lino e la Valle delle Sillabe (24 dicembre 2026)

## Percorsi: menu unico, tab e leggibilità (25 dicembre 2026)

Il piano [Menu leggibili, tab unici e percorsi riuniti](piano-menu-leggibilita.md)
è stato attuato nella versione **2.17.0**: la home è il solo Nido di Lino con
«Continua», «Percorsi» e «Diario»; `#screen-percorsi` riunisce tutti i percorsi
in sei tab accessibili (Frasi, Parole, Unità, Viaggio, Giochi, Allenamento); la
scala `--menu-*` porta i controlli dei menu ad almeno 16 px e le descrizioni ad
almeno 14 px; esercizi e giochi restano senza scorrimento. Verifica:
`npm run test:menu`.

Il piano [Gamification e giochi arcade](piano-gamification.md) è stato attuato
nella versione **2.16.0**: Nido nella home, mappa dei 6 mondi, sentiero dei 7
momenti, 10 giochi arcade contestuali (`js/avventura/giochi/`), sprite SVG di
Lino e dei 5 compagni, ambienti parallasse, SFX Web Audio, diario, semi, fiori
e adesivi nello store separato `sillabe.avventura.v1`. Sono attivi anche la
missione del giorno, la Capsula del ripasso (con i contenuti fragili), i compagni
che si sbloccano e il Diario di Lino nel pannello insegnante. I progressi
didattici e gli store esistenti non cambiano formato. Verifica:
`npm run test:avventura`.

Per la verifica automatica c’è `scripts/audio/diagnostica.py`
(`npm run diagnostica:audio`): analizza i formanti delle vocali, lo scoppio
iniziale e la coda consonantica dei file finali e segnala i clip sospetti.
Rigenerati tutti i 385 file di `audio/syl/`, le parole interessate e `ro-1`;
il feedback originale dell’audit resta invariato.

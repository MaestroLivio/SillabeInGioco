# Checklist di audit — nuova sintesi vocale, sillabe e lettere

**Versione interattiva con ascolti:** [checklist-audit-voce.html](checklist-audit-voce.html) — ogni punto ha i pulsanti ▶ per sentire il file audio; esiti e note si salvano da soli nel file `audit-voce-risposte.json` del progetto.

**Voce in ascolto:** tutti i file audio sono stati rigenerati il 20 dicembre 2026 con una sola voce, Piper · Serena (it_IT-serena-high, italiana): stessi file per sillabe, parole, frasi, battute, lezioni e fonemi. I fonemi consonantici hanno una u brevissima e neutra e sono letti adagio; i clip sono MP3 96 kbps.

**Regola.** Un punto è superato solo se l'ascoltatore sente il risultato atteso.
I punti **[BLOCCANTE]** impediscono il rilascio. Esito: **S** = superato,
**N** = non superato, **NA** = non applicabile. Per ogni N annotare che cosa si
è sentito. La trascrizione automatica non sostituisce l'ascolto: su suoni
isolati può inventare parole.

## A. Una voce sola (VOC)

- [ ] **VOC-01 [BLOCCANTE]** Tutti i file audio vengono da una sola voce.
      Verifica tecnica: i due manifest (`audio/manifest.json` e
      `audio/clips/manifest.json`) mostrano la stessa voce, lo stesso profilo e
      `lingua: "Italian"` per ogni gruppo: fonemi, sillabe, parole, frasi,
      frasiViaggio, ui, clip, lezioni.
- [ ] **VOC-02 [BLOCCANTE]** All'ascolto il timbro è lo stesso in una sillaba,
      una parola, una frase, una lezione, una battuta («Bravo!») e un
      riscontro.
- [ ] **VOC-03 [BLOCCANTE]** Nessun contenuto didattico è letto dalla voce del
      dispositivo. Prova: completare un quiz e ascoltare il riepilogo
      («Hai totalizzato … risposte giuste su …»); aprire una lezione senza mp3
      (o rinominarlo in una copia di prova) e verificare che compaia la
      didascalia e un avviso, non un'altra voce.
- [ ] **VOC-04** Su un secondo sistema (per esempio Safari, Chrome su Android)
      la voce è la stessa.

## B. Lettere: suono, non nome (LET)

- [ ] **LET-01 [BLOCCANTE]** Toccare le tessere-lettera: si sente il suono, mai
      il nome della lettera. Per ogni riga ascoltare il suono e la parola di
      contesto: devono corrispondere.

| Lettera / gruppo | Contesto | Suono atteso |
| --- | --- | --- |
| A | APE | /a/ |
| E | È, MELA | /ɛ/ in È · /e/ in MELA |
| I | ISOLA | /i/ |
| O | SOLE, ROSA | /o/ chiusa in SOLE · /ɔ/ aperta in ROSA |
| U | UVA | /u/ |
| B | BIMBO | /b/ |
| C | CASA | /k/ (dura) |
| C | CENA | /tʃ/ (dolce) |
| CH | CHI | /k/ (H muta) |
| D | DADO | /d/ |
| F | FATA | /f/ |
| G | GATTO | /g/ (dura) |
| G | GELATO | /dʒ/ (dolce) |
| GH | GHISA | /g/ (H muta) |
| L | LUNA | /l/ |
| M | MAMMA | /m/ |
| N | NAVE | /n/ |
| GN | GNOMO | /ɲ/ |
| GLI | GLI, FIGLIO | /ʎ/ |
| P | PANE | /p/ |
| Q | QUA | /kw/ (k + w) |
| R | RANA | /r/ |
| S | SOLE | /s/ sorda |
| S | CASA | /z/ sonora |
| SC | SCUOLA, PESCE | /sk/ in SCUOLA · /ʃ/ in PESCE |
| T | TOPO | /t/ |
| V | VELA | /v/ |
| Z | ZAINO, ZERO | /dz/ sonora |
| Z | ZUPPA, ZUCCHERO | /ts/ sorda |

- [ ] **LET-02 [BLOCCANTE]** Nessun fonema è il nome della lettera: M non è
      «emme», S non è «esse», R non è «erre», P non è «pi», Z non è «zeta».
- [ ] **LET-03** Le occlusive sono uno scoppio seguito da una u brevissima e
      neutra: P, T, C dura non hanno una vocale piena e non sono il
      nome della lettera («pi», «ti», «ci»).
- [ ] **LET-04** Lettere mute: H in CHI, GHE, SCHE non produce suono; la I di
      CIA, GIA, SCI non si sente come vocale separata.
- [ ] **LET-05** Doppie: in GATTO, PALLA la doppia è un suono solo e non due
      fonemi ripetuti.
- [ ] **LET-06 [BLOCCANTE]** Le lezioni presentano il suono della lettera, non
      il nome: nessuna formula del tipo «La emme con la A fa ma»; si sente il
      suono /m/ seguito da «con la A fa ma». Controllare le lezioni delle
      famiglie e delle sillabe.
- [ ] **LET-07** Il pulsante SUONI del laboratorio parole legge /s/ /o/ /l/
      /e/ uno alla volta, con la pausa, senza nomi di lettera.
- [ ] **LET-08** Il lessico non lascia «ambiguo» nessuna parola proposta
      dall'app. Verifica tecnica: `npm run test:fonemi` e un elenco delle
      parole senza voce nel lessico.

## C. Sillabe coerenti con il contesto (SIL)

**Procedura.** Per ogni caso: ascoltare la parola (suono corretto nella
parola), ascoltare la sillaba come la legge l'app e, se c'è, la parola di
confronto. La sillaba letta dall'app deve avere lo stesso suono che ha nella
parola.

- [ ] **SIL-01 [BLOCCANTE]** Casi critici: tutti devono superare il confronto.

| ID | Sillaba | Parola e contesto | Atteso nella parola | Deve differire da |
| --- | --- | --- | --- | --- |
| SIL-01a | ZIO | ZIO (il parente) | /ˈdzjo/ · Z sonora, come in «zero» | ZIO di NEGOZIO (/ˈtsjo/) |
| SIL-01b | ZIO | NEGOZIO | /ˈtsjo/ · Z sorda, come in «azione» | ZIO (il parente) (/ˈdzjo/) |
| SIL-01c | ZIO | SILENZIO | /ˈtsjo/ · Z sorda, come in «azione» | ZIO (il parente) (/ˈdzjo/) |
| SIL-01d | ZIO | SPAZIO | /ˈtsjo/ · Z sorda, come in «azione» | ZIO (il parente) (/ˈdzjo/) |
| SIL-01e | ZIO | COLAZIONE (se aggiunta) | /ˈtsjo/ · Z sorda, come in «azione» | ZIO (il parente) (/ˈdzjo/) |
| SIL-01f | SA | SALE, SAPONE | /sa/ · S sorda, come in «sole» | SA di CASA (/za/) |
| SIL-01g | SA | CASA, ROSA | /za/ · S sonora tra vocali | SA di SALE (/sa/) |
| SIL-01h | SO | SOLE, SORELLA | /so/ · S sorda, O chiusa | SO di NASO, ISOLA (/zo/, /zɔ/) |
| SIL-01i | SO | NASO, VISO | /zo/ · S sonora, O chiusa | SO di SOLE (/so/) |
| SIL-01j | SO | ISOLA | /zɔ/ · S sonora, O aperta | SO di SOLE (/so/) |
| SIL-01k | SI | SIRENA | /si/ · S sorda | SI di SUSINA (/zi/) |
| SIL-01l | SI | SUSINA (SU-SI-NA) | /zi/ · S sonora | SI di SIRENA (/si/) |

- [ ] **SIL-02 [BLOCCANTE]** Nella lezione di una sillaba ambigua il testo cita
      la parola di riferimento e il suono coincide con quello della parola
      (per esempio la lezione su ZIO usa /dz/; quella su -ZIO di NEGOZIO /ts/).
- [ ] **SIL-03 [BLOCCANTE]** Tutti gli esercizi che chiedono di ascoltare una
      sillaba di una parola (sillaba mancante, riordino, memory, prima o ultima
      sillaba, quiz) usano la variante di quella parola, non quella isolata.
      Provare con NEGOZIO, CASA, SALE, ISOLA, SUSINA.
- [ ] **SIL-04** Le sillabe isolate non vengono compitate: CE, CI, GE, GI,
      CHE, GHI, GLI, GNA, GNO, QUA, QUE, SCE, SCI, CIA, CIO si sentono come
      sillabe, non come elenco di lettere.
- [ ] **SIL-05** La vocale è quella giusta: E e O aperte o chiuse come nella
      parola di riferimento; nessuna sillaba che sembra un'altra (per esempio
      /o/ che diventa /u/).
- [ ] **SIL-06** Tutte le 99 unità-sillaba, ascoltate una per una dalla mappa o
      dalla lezione, sono chiare e comprensibili. Annotare le unità non
      superate.
- [ ] **SIL-07** Il file audio di una sillaba ambigua non esiste come unico
      file: nel manifest compaiono le varianti e il test fallisce se un'ambigua
      viene letta senza contesto.

## D. Frasi e progressione (FRA)

- [ ] **FRA-01 [BLOCCANTE]** Ogni frase nuova è italiano corretto e naturale:
      articoli, verbi, accordi e punteggiatura sono giusti; nessuna parola
      inventata; tutte le parole sono nel dizionario. Ascoltare almeno 20
      frasi, comprese le più lunghe.
- [ ] **FRA-02 [BLOCCANTE]** L'audio della frase intera usa la voce unica, ha
      prosodia naturale e pause al posto giusto; non spezza articolo e nome.
- [ ] **FRA-03** Ogni unità-sillaba ha almeno 3 frasi (circa 300 in tutto).
      Verifica tecnica: `npm run test:viaggio`; ascolto a campione di 3 unità
      per livello.
- [ ] **FRA-04** L'ordine delle frasi di una stessa unità va dal più semplice al
      più complesso: prima parole bisillabe piane, poi digrammi e dolci, poi
      trisillabe, sillabe chiuse, nessi e doppie, infine parole lunghe e frasi
      di 5–7 parole. Nessun salto all'indietro.
- [ ] **FRA-05 [BLOCCANTE]** La progressione non è dichiarata: nell'interfaccia
      non ci sono etichette «facile/difficile», numeri di livello, stelle o
      messaggi che annunciano una frase più difficile. Il bambino vede solo la
      frase successiva.
- [ ] **FRA-06** In ogni frase la sillaba bersaglio è presente in una parola, il
      punto in cui è evidenziata corrisponde all'audio e, se c'è una parola
      mancante, la sua audio è quella giusta per il contesto.
- [ ] **FRA-07** Se la frase è accompagnata da un'immagine, l'immagine
      rappresenta la frase; se c'è un'illustrazione nella consegna, non
      anticipa la risposta.

## E. Qualità audio (QUA)

- [ ] **QUA-01** Il volume è uniforme: sillaba, parola, frase, lezione e
      battuta non hanno salti di loudness evidenti.
- [ ] **QUA-02** Nessun taglio: l'inizio e la fine di parole e frasi non sono
      mozzati (provare «sì», «no», «zio», una frase che finisce con vocale).
- [ ] **QUA-03** Nessun silenzio anomalo in testa o in coda (oltre circa 0,4 s);
      nessun rumore, clic o distorsione.
- [ ] **QUA-04** Formato e durata sono coerenti: mp3, durata del manifest
      entro tolleranza (verifica: `npm run test:audio` e `npm run test:clips`).
- [ ] **QUA-05** Articolazione chiara e scandita: consonanti distinte (P/T/K,
      B/D/G), vocali non neutralizzate, ritmo da maestra; a velocità normale
      si capisce senza riascoltare.
- [ ] **QUA-06** Il controllo della velocità dell'app e la pausa fra le sillabe
      si comportano come previsto con i nuovi file (nessun salto o
      accavallamento).

## F. Affidabilità, offline, documentazione (TEC)

- [ ] **TEC-01 [BLOCCANTE]** `npm run test:audio`, `test:fonemi`,
      `test:pronuncia`, `test:viaggio`, `test:clips` passano; il nuovo test
      sulla voce unica passa.
- [ ] **TEC-02** Dopo un primo caricamento, in modalità aereo funzionano:
      lezione, ascolto di una sillaba, parola, frase, battuta e ripasso.
- [ ] **TEC-03** La nuova cache del service worker è attiva; nessuna richiesta
      di file mancanti in console.
- [ ] **TEC-04** Documentazione allineata: README (§ Voce), `docs/VIAGGIO.md`
      (§ 7), `REVISIONE_DIDATTICA.md`, `audio/fonemi/ATTRIBUZIONI.md`,
      CHANGELOG 2.14.0. Nessun documento promette ancora più voci o la
      riserva di sistema.

## Riepilogo

| Voce | Valore |
| --- | --- |
| Punti superati (S) | ____ |
| Punti non superati (N) | ____ |
| Punti non applicabili (NA) | ____ |
| Punti non ancora valutati | ____ |
| Punti bloccanti non superati (esito N) | ____ |
| Punti bloccanti non ancora completati | ____ |

**Note finali:**

______________________________________________________________________________  
______________________________________________________________________________

# Piano di miglioramento — Fase 3: un percorso unico fatto di unità di apprendimento

**Prodotto:** Sillabe in Gioco · **baseline:** `v2.14.1` (20 dicembre 2026) · **data:** 20 dicembre 2026
**Stato:** proposta di pianificazione; nessuna modifica applicativa autorizzata.
**Obiettivo:** riunire percorsi, giochi e strumenti in un curricolo organico, fatto di unità di
apprendimento strutturate. Ogni unità sviluppa le abilità richieste dagli esercizi che contiene.
Tachistoscopio, Suoni difficili, giochi del Viaggio, laboratorio, scrittura e storie diventano
parti del percorso, non percorsi separati.

> Questo documento è un piano didattico e tecnico. Non è una validazione pedagogica o clinica.
> Le soglie e le regole di sblocco sono regole di gioco, non valutazioni diagnostiche.
> La voce, i contenuti e l'accessibilità della baseline `v2.14.1` restano il punto di partenza:
> si riorganizza ciò che esiste, non si ricomincia da zero.

---

## 1. Perché serve questo piano

### 1.1 Cosa c'è oggi (fatti verificati sul codice `v2.14.1`)

L'app offre oggi **sette ingressi didattici separati**. Ognuno ha contenuti, progressi, criteri e
nomi diversi.

| Ingresso attuale | Contenuti | Progressi | Difficoltà |
| --- | --- | --- | --- |
| **Il viaggio delle sillabe** | 8 livelli, 136 unità (104 sillabe, 20 segmenti, 3 grafemi, 9 moduli), 469 parole, 313 frasi, 1.971 esercizi, 7 giochi, 4 modalità frase, 130 lezioni, 22 clip | Store del Viaggio, per profilo; padronanza per unità e competenza | È il percorso più completo, ma è una mappa a sé |
| **La prima parola** | 12 tappe (vocali, consonanti, digrammi, prima parola) | `progress.syll` | Duplica sillabe già presenti nel Viaggio |
| **Laboratorio parole** | 20 parole illustrate (8 «lettere», 12 «sillabe») | `progress.words` | Non è collegato alle unità del Viaggio |
| **I quattro percorsi delle frasi** | 40 livelli (1–10 guidati, 11–20 semplici, 21–30 che si uniscono, 31–40 che si intrecciano), 4 storie illustrate | `progress.levels` (stelle), `progress.lastLevel` | Livelli indipendenti dai suoni studiati |
| **Suoni difficili** | 20 schede parola+grafia (che, chi, ce, ci, cia, cio, ciu, ge, gi, ghe, ghi, gli, gn, gno, sci, sce, spr, str, squ, qua) | Nessuno dedicato (solo sessione quiz) | È un quiz isolato: non entra nelle frasi e non ha progressione |
| **Tachitoscopio** | 3 tipi di stimolo (parole, sillabe, lettere), 4 attività, 3 preset, esposizione 300 ms–manuale | `sillabe.tachitoscopio.v1` separato | Percorso autonomo, scollegato da ciò che il bambino sta imparando |
| **Giochi e strumenti** | Quiz «Allenamento sillabe» (8 domande), Scrivi con la tastiera, Stampa, Trofei | Parziali | Funzioni senza legame con il momento dell'apprendimento |

### 1.2 I problemi da risolvere

1. **Percorsi paralleli.** Le stesse sillabe compaiono in «La prima parola», nel Viaggio, nel
   laboratorio e nel Tachitoscopio, con conteggi, nomi e soglie diversi. Il bambino e l'insegnante
   devono scegliere ogni volta da quale porta entrare.
2. **Abilità non dichiarate.** Gli esercizi allenano ascolto, posizione, segmentazione,
   composizione, lettura e frase, ma le unità non dicono quale abilità sviluppano né quando
   l'abilità è solida. Le competenze del Viaggio (uditivo, iniziale, finale, interna,
   segmentazione, composizione, frase, lettura, posizione) non sono le stelle dei 40 livelli, né
   gli esiti del Tachitoscopio.
3. **Suoni difficili fuori contesto.** C e G, H, digrammi e gruppi sono ottimi quiz di scelta
   ortografica, ma restano parole singole in una schermata a parte. Non hanno frasi bersaglio, non
   hanno lettura animata, non hanno scrittura, non hanno ripasso.
4. **Tachistoscopio senza legame.** Usa solo le 20 parole del laboratorio (`WORDS` in
   `js/app/17-tachitoscopio.js`), non le 469 parole del Viaggio. Non sa in quale unità si trova il
   bambino. Le lettere coprono solo 13 iniziali uniche (a, c, d, f, g, l, m, n, o, p, r, s, t):
   mancano b, e, i, q, u, v, z e i gruppi.
5. **Frasi scollegate dai suoni.** I 40 livelli delle frasi e le 313 frasi del Viaggio non sono
   ordinati rispetto alle unità di suono: una frase può contenere suoni non ancora studiati.
6. **Progressi sparsi.** Tre store locali (`sillabe.progress.v2`, store del Viaggio,
   `sillabe.tachitoscopio.v1`) descrivono lo stesso bambino senza parlarsi. Il «Continua» della
   home conosce quattro tipi di passo, non un'unità.
7. **Nomi diversi per la stessa cosa.** La stessa sillaba si chiama «tappa» in un percorso,
   «unità» nel Viaggio, «stimolo» nel Tachitoscopio, «livello» nelle frasi.

---

## 2. Principi del nuovo percorso

1. **Un solo percorso.** Dalla home si apre una mappa di **unità di apprendimento** numerate.
   «Continua» riprende l'ultimo momento non concluso dell'unità corrente. Ogni altro ingresso
   resta come **allenamento libero** o **strumento**, non come percorso alternativo.
2. **Una unità, un obiettivo.** Ogni unità dice che cosa il bambino saprà fare («Leggo e scrivo
   le sillabe con C e G»), non solo quali esercizi contiene.
3. **Unità su misura del bambino, non del file.** L'unità è un percorso breve dentro poche unità
   del Viaggio (sillabe, segmenti, moduli), poche parole e alcune frasi. I dati esistenti sono
   riusati senza riscriverli.
4. **Le abilità si costruiscono in sequenza.** Dentro ogni unità i momenti seguono sempre lo stesso
   ordine: ascolto → riconoscimento → costruzione → lettura in parola e in frase → occhio veloce
   (tachistoscopio) → scrittura → verifica. Non è un ordine rigido: l'insegnante può saltare un
   momento o riaprirlo.
5. **Il suono difficile vive nella parola e nella frase.** C, G, H, digrammi e gruppi sono unità
   del percorso, con frasi bersaglio che contengono il suono. La scheda di scelta ortografica
   diventa un momento dell'unità, non un quiz a parte.
6. **Il tachistoscopio è un momento, non un mondo.** Ogni unità ha un momento «Occhio veloce» con
   un preset derivato dall'unità. Il Tachistoscopio resta anche libero, con le sue regole di
   sicurezza (nessun lampeggio, esposizione manuale iniziale, risposta senza scadenza, nessun
   punteggio di velocità).
7. **Si sale per padronanza, non per numero di schermate viste.** Un'unità è superata quando
   l'evidenza è sufficiente e distribuita nel tempo. Il ripasso riapre le unità fragili.
8. **Tutto locale e accessibile.** Nessun account, nessun dato inviato. Restano i controlli e i
   token già verificati nella baseline (zoom, tastiera, focus, aria, riduzione del movimento).
   Le soglie si configurano dal pannello insegnante (50–100%).

---

## 3. Architettura del percorso

### 3.1 Sei fasi, venti unità

| Fase | Nome | Unità | Focus |
| --- | --- | --- | --- |
| **A** | Ascoltare | U01–U02 | Suoni, vocali, sillaba come pezzo di parola |
| **B** | Sillabe aperte | U03–U05 | Famiglie consonanti, dalla M alla Z |
| **C** | Suoni che cambiano | U06–U10 | C e G, H, digrammi, gruppi, QU/CQU |
| **D** | Forma della parola | U11–U13 | Sillabe inverse, chiuse, doppie, dittonghi, accento, trappole |
| **E** | La frase | U14–U17 | Dalla prima frase guidata alla frase intrecciata |
| **F** | Padronanza | U18–U20 | Storie, scrittura, transfer e ripasso |

Le 136 unità del Viaggio non diventano 136 unità di apprendimento: restano i **contenuti** delle
20 unità. Per esempio, la famiglia della M (MA, ME, MI, MO, MU) è un contenuto di U03. Su ogni
unità di apprendimento convergono più famiglie o più moduli, scelti per affinità didattica.

### 3.2 Le nove abilità

Ogni momento dell'unità dichiara una o più abilità. Sono le stesse per tutti gli strumenti, così
i risultati si possono sommare.

| Codice | Abilità | Esempi di evidenza |
| --- | --- | --- |
| **AS** | Ascolto e discriminazione fonologica | «Ascolta e scegli la sillaba», coppie simili |
| **ME** | Memoria fonologica e posizione | «Conta le sillabe», «All'inizio / in mezzo / alla fine», caccia alla sillaba |
| **GR** | Grafema e suono | Passa dal suono alla lettera e viceversa, fonemi, scelta ortografica |
| **SI** | Sillaba | Legge e sceglie la sillaba, anche a colpo d'occhio |
| **PA** | Parola | Legge la parola, la ricompone, la riconosce fra simili |
| **FR** | Frase | Legge, ordina, completa e comprende la frase |
| **VE** | Riconoscimento visivo rapido | Tachistoscopio: esposizione breve, richiamo, ricostruzione |
| **SC** | Scrittura | Compone con le tessere, scrive con la tastiera, copia, dettato |
| **PR** | Produzione e comprensione | Inventa una frase, racconta la storia, risponde su ciò che ha letto |

### 3.3 I sette momenti di una unità

Sono i passi standard. Un'unità ne usa in genere cinque o sei; quelli contrassegnati con ★ sono
obbligatori per registrare la padronanza.

| # | Momento | Durata | Cosa succede | Strumento | Abilità |
| --- | --- | --- | --- | --- | --- |
| 1 | **Ascolto** ★ | 2–4 min | Si ascolta il suono nuovo, la lezione 🎓 e la sillaba in più parole | Lezione/clip del Viaggio, voce unica | AS, GR |
| 2 | **Riconosco** ★ | 3–5 min | Discrimino fra simili, trovo la sillaba, gioco nel mondo scelto (mercato, bosco, pesca, treno, ponte, detective, famiglie) | Esercizi e giochi del Viaggio | AS, ME, GR |
| 3 | **Costruisco** | 3–5 min | Treno delle sillabe, memory, ricomposizione, posizione | Esercizi del Viaggio, giochi | SI, PA, ME |
| 4 | **Leggo** ★ | 4–6 min | Leggo la parola con l'immagine e poi **una frase bersaglio** con lettura animata, caccia alle occorrenze, ordina o completa | Frasi del Viaggio, frasi dei livelli, storie, clip | PA, FR, PR |
| 5 | **Occhio veloce** ★ | 2–4 min | Sessione breve di tachistoscopio con il preset dell'unità (5–10 prove, esposizione manuale, immagine dopo) | Tachistoscopio, modalità unità | VE, PA, SI |
| 6 | **Scrivo** | 3–5 min | Compongo la parola, poi scrivo con la tastiera; per le unità C–D anche la scheda del suono difficile | Laboratorio parole, Scrivi, Suoni difficili | SC, GR |
| 7 | **Verifica** ★ | 2–3 min | 3–5 esercizi misti di uscita, senza aiuti; chiude la sessione | Generatore del Viaggio | tutte |

★ = prove che alimentano la padronanza dell'unità.

Regole dei momenti:

- Le unità U01–U02 non hanno il momento 4 (frase) finché non c'è una parola da leggere: usano
  parole con l'immagine e la frase si introduce in U03.
- Le unità U14–U17 non hanno il momento 1 (suono nuovo) né il 5 obbligatorio: il tachistoscopio lì
  lavora su **parole e frasi**.
- Ogni momento è riapribile dalla scheda unità. Rifare un momento non azzera l'evidenza: la aggiunge.
- La voce legge sempre la consegna e le scelte; il momento «Leggo» aspetta la fine della lettura
  prima di sbloccare «Avanti», come già fa il Viaggio (`V.readingDone`).

---

## 4. La scheda di una unità

Ogni unità mostra sempre gli stessi otto campi, in quest'ordine:

```
U06 · C dura e dolce                    Fase C · suoni che cambiano
So che cosa?   Leggo e scrivo parole e frasi con C dura (CA, CO, CU, CHE, CHI)
               e C dolce (CE, CI).
Prima serve    U01 vocali · U03 prime famiglie
Contenuti      CA CO CU · CE CI · CHE CHI; parole con il suono; 3 frasi bersaglio
Momenti        1 Ascolto · 2 Riconosco · 3 Costruisco · 4 Leggo · 5 Occhio veloce · 6 Scrivo · 7 Verifica
Abilità        AS · GR · PA · FR · VE · SC
Padronanza     ≥ 80% di risposte corrette senza aiuto, in 2 sessioni diverse,
               con almeno un esercizio riuscito per ogni abilità della unità
Prossima       U07 G dura e dolce
```

La scheda si apre da tre punti: dalla mappa, dal «Continua» della home e dal pannello insegnante.
Nel pannello insegnante la stessa scheda mostra le adattazioni: prodotto semplificato (2
alternative), bassa stimolazione, voce lenta, stampato maiuscolo/minuscolo, tipologie attive,
soglia, salto di unità.

---

## 5. Catalogo delle unità

Legenda: **Contenuti** = unità/famiglie del Viaggio e parole già presenti; **Frasi** = frasi del
Viaggio o dei livelli; **Giochi** = giochi del Viaggio usati nel momento 2 o 3; **Occhio veloce**
= preset del tachistoscopio. Ogni unità eredita comunque tutti i momenti della tabella 3.3.

### Fase A — Ascoltare (prerequisiti)

#### U01 · Le vocali

- **Obiettivo:** ascolto, distinguo e abbino le cinque vocali A E I O U.
- **Contenuti:** Viaggio livello 0 «Le vocali» (A, E, I, O, U); prima tappa «La prima parola» (le
  vocali); fonemi delle vocali.
- **Momenti:** Ascolto (lezione vocali e clip «spiega»), Riconosco (ascolta e scegli, coppie
  simili), Costruisco (una casella, treno delle vocali), stampa della vocale con l'immagine.
  **Non** usa il momento Frase.
- **Occhio veloce:** tipo «lettere o suoni iniziali», solo A E I O U, 5 prove, esposizione
  manuale, immagine dopo. È il primo incontro con il tachistoscopio: il bambino guarda, poi
  sceglie.
- **Scrivo:** facoltativo, solo con la tastiera a schermo.
- **Padronanza:** 5/5 vocali corrette in due sessioni, senza aiuto. Sblocca U02.

#### U02 · La sillaba come pezzo di parola

- **Obiettivo:** sento e conto le sillabe, distingo inizio, mezzo e fine; riconosco i segmenti
  vocali-consonante dentro le parole.
- **Contenuti:** Viaggio livello 6 «Sillabe inverse e segmenti» (AM, EM, IM, OM, UM; AN, EN, IN,
  ON, UN; AL, EL, IL, OL, UL; AR, ER, IR, OR, UR) in versione solo ascolto e segmentazione;
  esercizi «conteggio», «posizione iniziale/finale/interna», «caccia alla sillaba».
- **Giochi:** trenino e famiglie in versione ascolto.
- **Occhio veloce:** tipo «sillabe», 5 prove, immagine sempre visibile, solo parole brevi.
- **Scrivo:** no.
- **Nota:** i segmenti non sono sillabe. La consegna dice «suono» o «pezzo», mai «sillaba»
  (regola già attiva in `docs/VIAGGIO.md`).
- **Padronanza:** conteggio corretto su 4 parole su 5; posizione corretta in 4 casi su 5.
  Sblocca U03.

### Fase B — Sillabe aperte

#### U03 · Prime famiglie: M, P, L, T

- **Obiettivo:** leggo, riconosco e costruisco le sillabe aperte di M, P, L, T e formo parole
  bisillabe.
- **Contenuti:** Viaggio livello 1 (MA ME MI MO MU · PA PE PI PO PU · LA LE LI LO LU · TA TE TI
  TO TU); «La prima parola» (tappe M, L e R, T e B); parole illustrate del repertorio.
- **Frasi:** frasi del Viaggio per le unità di M, P, L, T; prima frase guidata semplice
  («MARA AMA LA MAMMA», «LA MELA», …).
- **Giochi:** mercato e bosco (discriminazione); treno delle sillabe (costruzione).
- **Occhio veloce:** tipo «parole», parole brevi regolari dell'unità, 5 prove, manuale, immagine
  dopo.
- **Scrivo:** formazione della parola con le tessere del laboratorio; tastiera facoltativa.
- **Padronanza:** 80% senza aiuto su almeno due competenze (ascolto e sillaba) e una frase
  letta correttamente. Sblocca U04.

#### U04 · Nuove famiglie: S, N, R, F

- **Obiettivo:** leggo e costruisco S, N, R, F in sillabe aperte e in parole; distinguo S sorda e
  S sonora in ascolto.
- **Contenuti:** Viaggio livello 2 (SA…SU, NA…NU, RA…RU, FA…FU); lezioni; parole con S e Z del
  lessico unico.
- **Frasi:** frasi bersaglio del livello 2; frasi semplici dei livelli 11–20 già compatibili.
- **Giochi:** pesca e ponte.
- **Occhio veloce:** parole brevi della unità, 10 prove, manuale, immagine dopo.
- **Scrivo:** tessere e tastiera per parole bisillabe.
- **Padronanza:** come U03, con in più una prova di discriminazione S/Z in ascolto.

#### U05 · Famiglie complete: V, B, D, Z

- **Obiettivo:** completo le sillabe aperte; leggo e scrivo parole con V, B, D, Z; so che ZU e VU
  non formano sempre sillaba aperta.
- **Contenuti:** Viaggio livello 3 (VA…VE, BA…BE, DA…DE, ZA…ZO, VU, ZU con nota); lessico unico
  per Z sorda e sonora.
- **Frasi:** frasi del livello 3; letture di parole con D e B.
- **Giochi:** detective (trova la sillaba giusta) e trenino.
- **Occhio veloce:** parole brevi e parole con Z, 10 prove, manuale.
- **Scrivo:** tastiera per parole con D e B (coppie minime T/D, P/B).
- **Padronanza:** 80% in due sessioni; una parola scritta correttamente con la tastiera.
  Sblocca U06.

### Fase C — Suoni che cambiano

Questa è la fase dei **suoni difficili**. Ogni unità ha sempre il momento 4 «Leggo» con almeno
una frase bersaglio: il suono non resta un quiz digrafia, ma entra in una frase vera. La scheda di
scelta ortografica (ex «Suoni difficili», 20 voci) è il momento 6 «Scrivo».

#### U06 · C dura e C dolce

- **Obiettivo:** leggo e scrivo C dura (CA CO CU, CHE CHI) e C dolce (CE CI) in parole e frasi.
- **Contenuti:** Viaggio livello 4 CA_CO_CU, CE_CI, CHE_CHI; lezioni delle famiglie; frasi del
  livello 4.
- **Schede suono (ex Suoni difficili):** che · chi · ce · ci — parole: formiche, chitarra, cesto,
  città.
- **Momento Leggo:** frasi bersaglio con CHE/CHI e CE/CI; caccia alle occorrenze del suono nella
  frase; lettura animata a pezzi.
- **Giochi:** famiglie (C dura contro C dolce), mercato.
- **Occhio veloce:** tipo «sillabe» o «parole» del livello 4 (CA CE CI CO CU CHE CHI), 10 prove.
- **Scrivo:** scheda suono + tastiera.
- **Padronanza:** 80% senza aiuto su AS, GR, PA; ascolto e scelta ortografica corretti per 3/4;
  una frase letta senza aiuto. Sblocca U07.

#### U07 · G dura e G dolce

- **Obiettivo:** leggo e scrivo G dura (GA GO GU, GHE GHI) e G dolce (GE GI) in parole e frasi.
- **Contenuti:** Viaggio livello 4 GA_GO_GU, GE_GI, GHE_GHI; frasi del livello 4.
- **Schede suono:** ge · gi · ghe · ghi — parole: gelato, giraffa, alghe, ghiaccio.
- **Momento Leggo:** frasi con GE/GI e GHE/GHI; confronto in coppie minime (gatto/gelo, ghiro/giro).
- **Giochi:** bosco, famiglie.
- **Occhio veloce:** sillabe e parole del livello 4 con G, 10 prove.
- **Scrivo:** scheda suono + tastiera.
- **Padronanza:** come U06. Sblocca U08.

#### U08 · I gruppi di C e G: CIA, GIO, GIA…

- **Obiettivo:** leggo e scrivo le sillabe con la i che non si pronuncia: CIA CIO CIU, GIA GIO GIU,
  in parole e frasi.
- **Contenuti:** Viaggio livello 5 CIA_CIU, GIA_GIU; lezioni; frasi del livello 5.
- **Schede suono:** cia · cio · ciu — parole: camicia, ciotola, ciuffo.
- **Momento Leggo:** frasi con CIA/CIO/CIU e GIA/GIO/GIU; caccia alle occorrenze.
- **Giochi:** pesca, mercato.
- **Occhio veloce:** sillabe del livello 5 (CIA GIO…), 10 prove.
- **Scrivo:** scheda suono + tastiera.
- **Padronanza:** 80% su AS, GR, PA; una frase letta correttamente. Sblocca U09.

#### U09 · I gruppi di S, GN, GLI

- **Obiettivo:** leggo e scrivo SCA SCO SCU, SCE SCI, SCIA SCIO SCIU, GN, GLI in parole e frasi.
- **Contenuti:** Viaggio livello 5 SCA_SCU, SCE_SCI, SCIA_SCIU, GN, GLI; grafemi GLI, SCIE;
  lezioni.
- **Schede suono:** sci · sce · gli · gn · gno — parole: sciarpa, pesce, aglio, bagno, ragno.
- **Momento Leggo:** frasi con SCE/SCI e GN/GLI; la regola «due lettere, un suono» dentro la frase.
- **Giochi:** detective, ponte.
- **Occhio veloce:** parole con gruppi del livello 5, 10 prove.
- **Scrivo:** scheda suono + tastiera.
- **Padronanza:** 80% su AS, GR, PA, FR. Sblocca U10.

#### U10 · QU, CQU e gruppi con consonante

- **Obiettivo:** leggo e scrivo QUA QUE QUI QUO, ACQUA/CQU e i gruppi con L, R, S (SPR, STR, SQU,
  S+consonante, L/R+consonante) in parole e frasi.
- **Contenuti:** Viaggio livello 5 QU, CQU (MOD_ACQUA); livello 7 GRUPPI_LR, S_GRUPPI; frasi e
  parole del lessico.
- **Schede suono:** qua · spr · str · squ — parole: quaderno, spremuta, strada, squalo.
- **Momento Leggo:** frasi con QU/CQU e con gruppi consonantici; lettura animata.
- **Giochi:** trenino, pesca.
- **Occhio veloce:** parole del modulo gruppi, 10 prove.
- **Scrivo:** scheda suono + tastiera.
- **Padronanza:** 80% su AS, GR, PA; due frasi lette corrette. Sblocca U11.

### Fase D — Forma della parola

#### U11 · Sillabe inverse e sillabe chiuse

- **Obiettivo:** leggo e riconosco sillabe che finiscono con consonante (CVC: GAT, MAM, PAL, GOM,
  MUC), dentro parole vere, e i segmenti vocali-consonante.
- **Contenuti:** Viaggio livello 6 VC_NASALI, VC_LIQUIDE, VC_VIBRANTI, VC_NASALI2 (solo
  lettura/scrittura dopo U02); livello 7 CVC.
- **Momento Leggo:** frasi con parole CVC (MAMMA, GATTO, PALLA…) e caccia alla sillaba finale
  (MAM-MA, MUC-CA: la trappola è dentro la frase).
- **Giochi:** famiglie, treno.
- **Occhio veloce:** parole CVC, 10 prove.
- **Scrivo:** divido la parola in sillabe con le tessere.
- **Padronanza:** 80% su PA, ME, SC; una frase con CVC letta correttamente. Sblocca U12.

#### U12 · Doppie, dittonghi e parole lunghe

- **Obiettivo:** leggo e scrivo parole con doppie, dittonghi e trittonghi, parole di quattro o più
  sillabe.
- **Contenuti:** Viaggio livello 7 DOPPIE, DITTONGHI, POLISILLABE; frasi del livello 7.
- **Momento Leggo:** frasi con parole lunghe; divido in pezzi e ricompongo.
- **Giochi:** ponte, detective.
- **Occhio veloce:** parole complesse (preset «Parole con gruppi ortografici o più sillabe»), 10
  prove, immagine dopo.
- **Scrivo:** parola lunga composta con tessere e tastiera.
- **Padronanza:** 80% su PA, FR, SC. Sblocca U13.

#### U13 · Accento e trappole della lettura

- **Obiettivo:** leggo parole con l'accento tonico (PAPÀ, PERCHÉ…) e non confondo la sillaba con una
  semplice lettera (MA in MAMMA, MU in MUCCA, GA in GATTO, CHI in CHIAVE, ZA in ZAINO).
- **Contenuti:** Viaggio livello 7 ACCENTO, TRAPPOLE; parole con accento del lessico.
- **Momento Leggo:** frasi con parole accentate e trappole; ascolto e scelgo la divisione giusta.
- **Occhio veloce:** parole del modulo trappole, 10 prove.
- **Scrivo:** scelgo la sillabazione iniziale/finale con le tessere.
- **Padronanza:** 80% su AS, PA, FR. Sblocca U14.

### Fase E — La frase

I quaranta livelli attuali diventano quattro unità. Il bambino non sceglie più fra «La prima
frase» e «Le frasi»: entra dalla mappa unica.

#### U14 · La prima frase guidata

- **Obiettivo:** leggo la frase con l'aiuto delle sillabe già messe al posto giusto, poi la
  completo da solo.
- **Contenuti:** livelli 1–10 (soggetto + verbo + oggetto, metà delle sillabe pre-compilate);
  parole dei livelli 1–10; storia «La mattina in casa» (come lettura guidata).
- **Momenti:** Leggo (tessere parola per parola, lettura animata, «ascolta la parola» sul
  pittogramma), Costruisco (ordina le parole), Occhio veloce su parole della frase, Scrivo la
  parola mancante con la tastiera, Verifica.
- **Padronanza:** 3 frasi su 4 completate senza aiuto; 80% su FR, PA. Sblocca U15.

#### U15 · Frasi semplici

- **Obiettivo:** leggo da solo frasi semplici di 4–6 parole e le completo.
- **Contenuti:** livelli 11–20; frasi del Viaggio rimaste; storia «Pioggia e fiori».
- **Momenti:** come U14, con più frase completa e meno guida; tachistoscopio su parole della frase.
- **Padronanza:** 80% su FR, PA, PR; una frase completata con la parola mancante. Sblocca U16.

#### U16 · Frasi che si uniscono

- **Obiettivo:** leggo frasi con due parti unite da un connettore e ne capisco il legame.
- **Contenuti:** livelli 21–30; frasi del Viaggio del livello 7; storie «Una casa piena di vita».
- **Momenti:** Leggo e comprendo (scegli la seconda parte, completa, ordina), Occhio veloce,
  Scrivo, Verifica.
- **Padronanza:** 80% su FR, PR; una frase con connettore letta e compresa. Sblocca U17.

#### U17 · Frasi che si intrecciano

- **Obiettivo:** leggo frasi lunghe e complesse, le ordino e le comprendo.
- **Contenuti:** livelli 31–40; storia «Una giornata di scuola».
- **Momenti:** come U16, con frasi più lunghe e riordino completo.
- **Padronanza:** 80% su FR, PR, PA; tre frasi ordinate correttamente. Sblocca U18.

### Fase F — Padronanza

#### U18 · Storie illustrate

- **Obiettivo:** leggo e racconto una piccola storia; completare e riordinare le frasi.
- **Contenuti:** le 4 storie esistenti (La mattina in casa; Pioggia e fiori; Una casa piena di
  vita; Una giornata di scuola) e, in seguito, storie nuove di 3 scene legate alle fasi C–D.
- **Momenti:** Leggo (scena e didascalia, audio), Completo (parola mancante), Ordino (le frasi
  della storia), Racconto (ripeto con le mie parole; nessuna trascrizione automatica).
- **Occhio veloce:** parole chiave della storia, 10 prove.
- **Scrivo:** copio la didascalia o la parola mancante.
- **Padronanza:** una storia completata e ordinata in autonomia; 80% su FR, PR.

#### U19 · Scrivere e dettare parole e frasi

- **Obiettivo:** scrivo con la tastiera parole e frasi che so leggere; copio e, facoltativo,
  scrivo sotto dettato.
- **Contenuti:** le 20 parole del laboratorio (in parte già incontrate in U03–U13), tutte le
  parole delle unità precedenti; funzione «Scrivi» e tastiera a schermo.
- **Momenti:** Scrivo (parola composta con le tessere, poi con la tastiera), Copio (frase),
  Dettato (solo se attivato dall'insegnante, con ascolto ripetibile), Verifica.
- **Occhio veloce:** parole già scritte, tipo parole + attività «Guarda e ricorda», 10 prove.
- **Padronanza:** 80% di parole scritte correttamente; una frase copiata senza errori.

#### U20 · Padronanza e transfer

- **Obiettivo:** uso ciò che ho imparato in situazioni nuove e ripasso ciò che è fragile.
- **Contenuti:** unità fragili dal ripasso automatico; esercizi misti del generatore; schede
  «Suoni difficili» mescolate; parole nuove del repertorio illustrate; frasi nuove approvate.
- **Momenti:** Ripasso (unità con padronanza sotto soglia), Sfida mista (10 esercizi da più
  unità), Occhio veloce libero, Scrivo una frase (invenzione con soluzioni approvate), Verifica.
- **Padronanza:** nessuna unità resta sotto soglia dopo il ripasso; 80% nella sfida mista.
- **Nota:** U20 non «sblocca» nulla. È la tappa che si riapre sempre, anche dopo la fine.

---

## 6. Come si integrano gli strumenti di oggi

### 6.1 Tachistoscopio

| Oggi | Nel percorso |
| --- | --- |
| Percorso autonomo dalla home, con 3 preset manuali | **Momento 5 di ogni unità** con un preset derivato dall'unità, più **modalità libera** dalla sezione «Strumenti» e da U20 |
| Dataset: solo le 20 parole di `WORDS` | Dataset condiviso: le 469 parole del Viaggio (con sillabazione e unità), più le 20 parole illustrate; ogni parola è taggata con le unità in cui compare |
| Lettere: 13 iniziali uniche, solo iniziali | Repertorio lettere completo (b, e, i, q, u, v, z in più) e lettere nel contesto della parola-guida; per C e G: contesto duro in U06–U07, dolce nei gruppi di U08 |
| Nessun risultato didattico | Le prove alimentano l'abilità **VE** dell'unità e il riepilogo dell'unità |
| Impostazioni separate | Il preset dell'unità è modificabile; le modifiche valgono per la sessione, non cambiano il preset ufficiale. La modalità libera resta com'è |

Regole da non toccare (già in `docs/TACHITOSCOPIO.md`): nessun lampeggio, esposizione manuale come
impostazione iniziale, risposta senza scadenza, «Rivedi/Salta/Termina» espliciti, riepilogo
descrittivo senza velocità. Il momento 5 dura 5–10 prove e non introduce penalità.

Mappatura del preset per fase:

| Fase | Tipo stimolo | Attività iniziale | Esposizione | Prompt immagine | Prove |
| --- | --- | --- | --- | --- | --- |
| A · U01 | lettere o suoni iniziali | guarda e riconosci | manuale | dopo | 5 |
| A · U02 | sillabe | guarda e riconosci | manuale | sempre visibile | 5 |
| B · U03–U05 | parole (set semplice dell'unità) | guarda e riconosci | manuale | dopo | 5–10 |
| C · U06–U10 | sillabe e parole dell'unità | guarda e riconosci; poi immagine → parola | manuale | dopo | 10 |
| D · U11–U13 | parole (set dell'unità) | guarda e riconosci; ricostruisci con le sillabe | manuale | dopo | 10 |
| E · U14–U17 | parole della frase | guarda e ricorda; immagine → parola | manuale | dopo | 5–10 |
| F · U18–U20 | parole chiave e parole note | tutti | manuale | dopo | 10 |

### 6.2 Suoni difficili

Il quiz attuale (20 voci, 4 opzioni, scheda del suono dopo la risposta) **non si elimina**: si
sposta dentro le unità.

- Le 20 voci sono distribuite in U06 (4), U07 (4), U08 (3), U09 (5), U10 (4).
- Ogni voce diventa due momenti: la **scheda del suono** (ascolta la parola, scegli la grafia,
  leggi la parola con il suono evidenziato) e la **frase bersaglio** (la stessa parola dentro una
  frase del Viaggio o dei livelli, con lettura animata e caccia alle occorrenze).
- La voce «Suoni difficili» torna nella sezione Strumenti come allenamento libero: mescola le 20
  schede e mostra il progresso per suono. Non è più un accesso alternativo al curricolo.
- Per le schede senza una frase bersaglio adatta, si aggiunge una frase nuova (vedi §10).

### 6.3 Giochi del Viaggio

I 7 giochi (mercato, bosco, trenino, pesca, ponte, detective, famiglie) restano nei momenti 2 e 3
con due cambiamenti:

1. Si aprono dalla unità, non prima: ogni gioco ha un elenco di unità compatibili.
2. Un gioco scelto dal bambino dentro l'unità dà evidenza alla competenza del momento. Restare a
   giocare senza cambiare unità non sblocca la successiva: serve anche il momento «Leggo» e la
   verifica.

### 6.4 La prima parola e il laboratorio parole

- Le 12 tappe di «La prima parola» si sciolgono nelle unità: vocali in U01, la M in U03, L e R e
  T e B in U03–U04, S e Z in U04–U05, digrammi e suoni dolci in U06–U09, i gruppi difficili in
  U09–U10, «La prima parola» in U03 e U14.
- Le 20 parole del laboratorio restano il repertorio di partenza di U19 e compaiono, con il loro
  link, nelle unità in cui si studiano (mela in U03, sole in U04, pesce in U09, ombrello e campana
  in U11).
- Non si creano nuovi doppioni: le stesse parole, sillabate con i dati del Viaggio, alimentano
  sia il momento «Leggo» sia il tachistoscopio.

### 6.5 Frasi, storie e frasi dei livelli

- Le 313 frasi del Viaggio sono il materiale principale del momento «Leggo» delle unità U03–U13.
  Le frasi dei livelli 1–40 sono il materiale di U14–U17.
- Una frase entra in una unità solo se tutte le sillabe che contiene sono già state incontrate,
  salvo al massimo un suono nuovo, che è quello dell'unità.
- Le 4 storie diventano U18; le frasi da completare e da ordinare restano le stesse.

### 6.6 Scrittura e tastiera

- Il momento 6 usa il laboratorio parole (tessere) e «Scrivi» con la tastiera; il pulsante si
  abilita solo quando la parola è stata letta e ascoltata.
- Il dettato è opt-in dal pannello insegnante, con voce unica e ascolto ripetibile.
- Per le unità U06–U10 la scrittura include la scheda del suono.

### 6.7 Quiz, Stampa, Trofei

- Il quiz «Allenamento sillabe» diventa la «Sfida mista» di U20 e resta libero in Strumenti.
- La stampa serve gli esercizi del momento Verifica e le schede delle unità (parole e frasi
  dell'unità), sempre senza etichette di difficoltà.
- I trofei non sono più l'unico segno di avanzamento: diventano traguardi di fase e di unità
  (per esempio «Fase C completata», «Tachitoscopio: 50 prove»). Le stelle dei 40 livelli si
  conservano e si mostrano nella scheda di U14–U17.

---

## 7. Padronanza, sblocco, ripasso e cruscotto

### 7.1 Evidenza e padronanza di una unità

Il calcolo riprende la regola già usata dal Viaggio (`mastery` in `js/viaggio.js`) e la estende a
tutte le abilità dell'unità.

Un'unità è **solida** quando, considerando solo i momenti contrassegnati ★:

- ha almeno 8 risposte corrette e almeno 2 tentativi per ciascuna abilità prevista;
- il punteggio complessivo è ≥ soglia (predefinita 80%, regolabile 50–100%);
- gli aiuti sono ≤ 35% dei tentativi;
- le sessioni sono ≥ 2 in giorni diversi;
- ogni abilità della unità ha almeno una risposta corretta senza aiuto;
- il momento «Leggo» ha almeno una frase letta correttamente.

Il risultato è mostrato con parole, non solo con numeri: «Suono: solido · Parola: solido ·
Frase: in allenamento · Occhio veloce: da fare». Niente percentuali diagnostiche, niente voti.

### 7.2 Sblocco e ripasso

- **Sblocco:** U01 è sempre aperta. La successiva si apre quando la precedente è solida. Il
  pannello insegnante può aprire tutte le unità di una fase e saltarne una.
- **Ripasso:** ogni unità solida torna «da rivedere» dopo 7 giorni e poi a intervalli crescenti
  (14, 30 giorni) se la padronanza scende sotto soglia. La mappa mostra un fiorellino sulle
  unità da rivedere. U20 propone prima queste.
- **Nessun blocco rigido:** chi entra in una unità non ancora solida la gioca comunque. Lo sblocco
  riguarda solo la successiva; l'insegnante può sempre forzare.

### 7.3 Cruscotto delle abilità

Un solo pannello, per profilo, con nove barre (AS, ME, GR, SI, PA, FR, VE, SC, PR). Ogni barra
somma l'evidenza di tutte le unità e mostra da quali unità arriva. Si apre dalla home (pulsante
«Le mie abilità») e dal pannello insegnante. Esporta CSV e PDF come già fa il pannello del Viaggio.

### 7.4 Dati locali e migrazione

- Nuovo archivio locale `sillabe.units.v1`, per profilo:
  `{ unità: { U06: { abilità: {...}, momenti: {...}, sessioni: [...], ultima: ..., solida: bool,
  prossimaRevisione: ... } } }`.
- I tre archivi esistenti restano leggibili per la migrazione al primo avvio:
  - `progress.levels` → evidenza su U14–U17 (stelle e livelli completati);
  - `progress.words` → evidenza su U19 e sulle unità collegate;
  - `progress.syll` → evidenza su U01–U10;
  - store del Viaggio → evidenza per unità di apprendimento tramite la mappa dei contenuti
    (famiglie → unità di apprendimento);
  - `sillabe.tachitoscopio.v1` → evidenza VE sull'ultima unità aperta o su U20; le sessioni
    vecchie restano nel riepilogo libero.
- Nessun dato esistente si cancella: si copia. Se la lettura fallisce, si parte vuoti senza
  errori.
- I dati restano in localStorage, con l'esportazione e l'azzeramento già presenti nel pannello
  docente.

---

## 8. Dati e struttura tecnica

### 8.1 Nuovo file dati: `js/unita-apprendimento.js`

Caricabile in browser e Node, come `js/viaggio-dati.js`. Contiene:

```
FASI = [ { id: "A", nome: "Ascoltare", unita: ["U01","U02"] }, ... ]
UNITA_APP = [
  { id: "U06", titolo: "C dura e C dolce", fase: "C", obiettivo: "...",
    prerequisiti: ["U05"],
    contenuti: { famiglie: ["CA_CO_CU","CE_CI","CHE_CHI"], parole: ["formiche","cesto",...],
                 frasi: ["fr-id-1","fr-id-2","fr-id-3"], schedeSuono: ["che","chi","ce","ci"] },
    momenti: ["ascolto","riconosco","costruisco","leggo","occhio","scrivo","verifica"],
    abilita: ["AS","GR","PA","FR","VE","SC"],
    tachisto: { kind: "syllables", activity: "recognize", timing: "manual", prompt: "after", count: 10 },
    giochi: ["famiglie","mercato"],
    adattamenti: { senzaFrase: false, senzaScrittura: false } }
]
```

Il file non duplica parole, sillabazioni, frasi o audio: usa IDs e testi già in `viaggio-dati.js`,
`01-dati.js` e `17-tachitoscopio.js`. La validazione (`scripts/validate-unita.js`) controlla:

- ogni contenuto citato esiste (famiglia, unità, parola, frase, scheda suono);
- ogni frase dell'unità contiene il suono bersaglio e non contiene più di un suono nuovo;
- ogni unità ha i momenti minimi, le abilità coerenti con i momenti, il preset tachisto valido;
- i prerequisiti sono ordinati e non formano cicli;
- la mappa dei contenuti copre tutte le 136 unità del Viaggio, tutte le 20 schede suono, tutte le
  40 tappe dei livelli e le 4 storie.

### 8.2 Interfaccia

| File | Modifica |
| --- | --- |
| `index.html` | Nuova schermata `screen-unita` (mappa e scheda) e `screen-sessione-unita`; la sezione «Strumenti» raccoglie Tachitoscopio, Suoni difficili, Giochi, Storie, laboratorio, quiz, Stampa, Trofei |
| `js/app/07-home.js` | «Continua» apre l'unità e il momento; card unica «Il mio percorso» con fase e unità corrente; «Le mie abilità» |
| nuovo `js/app/18-unita.js` | Mappa, scheda unità, sessione, calcolo padronanza, migrazione |
| `js/app/17-tachitoscopio.js` | Accetta un preset esterno (`tachyPresetDaUnita(unità)`), registra l'esito per la unità; il flusso libero resta identico |
| `js/viaggio.js` | Corregge il ritorno: le sessioni del Viaggio avviate da una unità riportano alla sessione della unità; i giochi accettano un contesto unità |
| `js/app/12-esercizi.js` | «Suoni difficili» entra in un momento della unità e nella sfida mista di U20 |
| `js/viaggio-dati.js` | Solo funzioni di lettura per unità (nessun cambio di formato dei dati esistenti) |
| `css/app.css` | Mappa a fasi, badge abilità, scheda unità, adattata ai token esistenti |

La home non mostra più sette card di pari peso. Mostra una card «Il mio percorso» con la fase
corrente, la unità corrente e il momento successivo, poi la striscia delle abilità, poi una
sezione ribassata «Strumenti» con Tachitoscopio, Suoni difficili, Giochi e gli altri accessi.

### 8.3 Pannello insegnante

Si aggiunge una linguetta «Unità» al pannello del Viaggio, con:

- mappa delle 20 unità e stato per profilo;
- soglia di padronanza e obbligo dei momenti (si possono disattivare «Scrivo» e «Occhio veloce»);
- salto unità e apertura libera della fase;
- scelta delle frasi bersaglio aggiuntive (con parole del dizionario);
- esito per abilità esportabile in CSV/PDF;
- stampa della scheda unità e degli esercizi di verifica.

Le funzioni già presenti (PIN, profili, parole e audio personali, soglia, bassa stimolazione,
percorso semplificato, voce lenta) restano e valgono per tutte le unità.

---

## 9. Accessibilità, voce e sicurezza

- Il percorso riusa i principi già adottati: controlli raggiungibili con tastiera e touch, focus
  ripristinato alla chiusura, niente risposte affidate al solo colore, rispetto di
  `prefers-reduced-motion`, nessun limite di tempo per rispondere.
- La voce è una sola: Piper «Serena» (`it_IT-serena-high`). Nessun contenuto didattico nuovo
  passa dalla voce di sistema. Se manca un file, compaiono didascalia e avviso.
- Ogni nuova frase o parola entra nel lessico unico (`js/fonemi.js`) prima di essere usata.
- Il tachistoscopio mantiene le regole di `docs/TACHITOSCOPIO.md`.
- I risultati restano locali. Il cruscotto dichiara: «Regola di gioco, non valutazione clinica».

---

## 10. Contenuti da produrre o rivedere

| ID | Lavoro | Quantità stimata | Quando |
| --- | --- | --- | --- |
| CON-01 | Frasi bersaglio per le 20 schede suono: ogni parola difficile dentro almeno una frase leggibile con il suono bersaglio | ~20 frasi (riuso di quelle esistenti dove possibile) | 2.16.0 |
| CON-02 | Riorganizzazione delle frasi del Viaggio per unità di apprendimento: assegnazione e controllo «un solo suono nuovo» | 313 frasi da verificare, poche modifiche | 2.15.0 |
| CON-03 | Etichette delle unità di apprendimento, obiettivi, note docente | 20 schede | 2.15.0 |
| CON-04 | Tag del dataset tachistoscopio con le unità di apprendimento e completamento del repertorio lettere (b, e, i, q, u, v, z; C/G dolci) con parole-guida illustrate | ~30 parole-guida | 2.16.0 |
| CON-05 | Audio delle frasi nuove e delle lettere mancanti | ~20 frasi, ~10 fonemi/varianti | 2.16.0 |
| CON-06 | Storie nuove per le fasi C–D (opzionale) | 2–3 storie di 3 scene | 2.17.0 |
| CON-07 | Revisione didattica con insegnanti delle schede unità, delle soglie e dei salti | 20 schede | trasversale |

Formato frase bersaglio: italiana naturale, 2–6 parole, contiene una parola con il suono
bersaglio, tutte le altre sillabe già incontrate, vocali accentate corrette, audio intero e
sillabazione esplicita. Nessuna etichetta di difficoltà visibile (regola della Fase 2).

---

## 11. Requisiti e criteri di accettazione

| ID | Priorità | Requisito | Come si verifica |
| --- | --- | --- | --- |
| UNI-01 | P0 | Esiste una sola mappa di 20 unità in 6 fasi; ogni contenuto attuale è assegnato a una unità. | `validate-unita.js`: copertura completa di 136 unità Viaggio, 20 suoni, 40 livelli, 4 storie; nessun contenuto orfano; test automatico verde. |
| UNI-02 | P0 | Ogni unità ha i sette momenti (quelli previsti), un obiettivo, abilità e preset tachisto. | Test dati: campi obbligatori; preset compatibile con il tipo di stimolo e l'attività. |
| UNI-03 | P0 | Progressi esistenti migrati senza perdita. | Test con un archivio di esempio della `v2.14.1`: stelle, parole, tappe, progressi Viaggio e tachisto compaiono nelle unità; archivio non manomesso; riavvio senza doppia migrazione. |
| UNI-04 | P0 | «Continua» riprende l'unità e il momento corrente. | Test UI: completare un momento, uscire, rientrare dal «Continua» e ritrovare lo stesso momento; vale per unità A–F. |
| UNI-05 | P1 | Il tachistoscopio si apre da ogni unità con il preset corretto e registra VE. | Test UI su 5 unità (U01, U03, U06, U13, U15): il tipo di stimolo e il dataset sono quelli dell'unità; l'esito compare nel cruscotto. La modalità libera resta invariata. |
| UNI-06 | P1 | Le 20 schede suono sono dentro le unità e ognuna ha la sua frase bersaglio. | Test dati: 20/20 assegnate; ogni frase contiene la parola difficile; ascolto di esempio. |
| UNI-07 | P1 | Padronanza e ripasso funzionano con più abilità e più sessioni. | Test logico con risposte simulate: unità solida solo con tutte le condizioni; unità sotto soglia rientra nel ripasso; l'insegnante può forzare lo sblocco. |
| UNI-08 | P1 | Sblocco basato sulla padronanza della unità precedente. | Test UI: U04 bloccata finché U03 non è solida; dopo il salto docente è aperta. |
| UNI-09 | P2 | Cruscotto abilità in home e pannello docente, esportabile. | Prova con un profilo di esempio; CSV e PDF contengono le nove abilità e le unità di origine. |
| UNI-10 | P2 | Accessibilità e voce. | Prova con tastiera e VoiceOver su home, mappa, scheda unità, sessione; nessuna risposta affidata al solo colore; tutte le clip nuove nel manifest con la stessa voce. |
| UNI-11 | P2 | Documentazione allineata e testi brevi in italiano. | README, `docs/VIAGGIO.md`, `docs/TACHITOSCOPIO.md`, `docs/UNITA_DI_APPRENDIMENTO.md` (nuovo, utente), CHANGELOG; nessun testo interno tecnico visibile al bambino. |

---

## 12. Rilascio a tappe

Il lavoro si divide in tre rilasci, ognuno piccolo e verificabile. Ognuno deve lasciare l'app
funzionante e i test verdi.

### 2.15.0 — La mappa unica (struttura)

1. `js/unita-apprendimento.js` con le 20 unità e la mappa dei contenuti esistenti.
2. `scripts/validate-unita.js` e copertura in `npm test`.
3. Migrazione dei tre archivi locali verso `sillabe.units.v1`.
4. Nuova home con «Il mio percorso» e «Le mie abilità».
5. Mappa delle fasi, scheda unità, sessione che richiama i motori esistenti (Viaggio, laboratorio,
   frasi, schede suono) senza riscriverne la logica.
6. Sezione «Strumenti» con gli accessi liberi.

Risultato: una sola porta d'ingresso; contenuti e progressi esistenti visibili dentro le unità.
Tachistoscopio e Suoni difficili ancora liberi, già raggiungibili dalla scheda unità come link.

### 2.16.0 — Strumenti dentro le unità

1. Momento 5 «Occhio veloce» con preset dell'unità e dataset condiviso; repertorio lettere
   ampliato; esito in abilità VE.
2. Inserimento delle 20 schede suono nelle unità U06–U10 con frasi bersaglio (CON-01, CON-05).
3. Giochi del Viaggio richiamati dalla unità con contesto.
4. Cruscotto abilità e ripasso con intervalli.
5. Pannello docente: linguetta «Unità», soglia, salto, stampa.

Risultato: dentro ogni unità il bambino ascolta, riconosce, costruisce, legge una frase, fa
occhio veloce, scrive e verifica. Suoni difficili e tachistoscopio non sono più percorsi esterni.

### 2.17.0 — Padronanza, storie, dettato

1. U18 storie (comprensione e racconto) con le storie esistenti.
2. U19 scrittura: lab parole + tastiera + copia + dettato opzionale.
3. U20 padronanza e sfida mista; trofei di fase.
4. Storie nuove e rifiniture (CON-06), revisione accessibilità completa, collaudo sul campo con
   insegnanti e bambini (continua VER-01 della Fase 2).

---

## 13. Rischi e rimedi

| Rischio | Rimedio |
| --- | --- |
| Il bambino vede troppi passaggi prima di giocare | La scheda unità apre direttamente il momento successivo; la mappa mostra una sola unità «in corso» |
| Regressione nei progressi dei bambini che usano già l'app | Migrazione solo in lettura e copia; test con archivio reale della `v2.14.1`; nessun reset automatico |
| I motori esistenti (Viaggio, laboratorio, frasi) hanno stato globale | Le sessioni unità li richiamano con un contesto esplicito (`unitaCorrente`) e ripristinano stato e focus all'uscita; test di regressione su `viaggio-audit`, `typing-audit`, `smoke-test` |
| Le frasi bersaglio non bastano o sono forzate | Prima si verifica l'elenco esistente; si aggiungono solo frasi naturali approvate in revisione didattica; mai inventare sillabazioni |
| Il tachistoscopio perde le sue regole di sicurezza | Il preset dell'unità usa gli stessi controlli e gli stessi limiti; la modalità libera non cambia; test dedicati |
| Troppe unità e troppi dati da tradurre in interfaccia | 20 unità, non 136; testi brevi, una scheda tipo riusata; ogni unità è un dato, non una schermata scritta a mano |
| Soglie scambiate per diagnosi | I testi dicono «regola di gioco»; nessun punteggio di velocità; nessun confronto fra bambini |
| Lavoro troppo grande in un solo rilascio | Tre rilasci separati con test e documentazione a ogni passo |

## 14. Cosa non fare

- Non aggiungere percorsi nuovi accanto a quelli esistenti: si riorganizzano, non si moltiplicano.
- Non eliminare contenuti o progressi prima della migrazione verificata.
- Non introdurre timer di risposta, penalità, classifiche o punteggi di velocità.
- Non usare la voce di sistema per i contenuti didattici.
- Non presentare le soglie o il cruscotto come valutazione clinica o diagnosi.
- Non inserire frasi con suoni non ancora incontrati, salvo il suono dell'unità.

## 15. Prossimo passo

1. Approvare o correggere il catalogo delle 20 unità (nomi, confini, prerequisiti).
2. Scegliere se partire da 2.15.0 con le sole unità della fase A–C oppure con tutte le 20 unità
   (la struttura dati conviene completa da subito; le schermate si possono aprire per fase).
3. Aprire la revisione didattica delle schede unità e delle frasi bersaglio con almeno un
   insegnante, come indicato in VER-01.

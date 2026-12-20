# Piano di miglioramento — Fase 2: una voce, sillabe coerenti, frasi in progressione

**Prodotto:** Sillabe in Gioco · **baseline:** `v2.13.2` · **data:** 19 dicembre 2026  
**Stato:** attuato il 20 dicembre 2026 (versione 2.14.0); resta aperto il collaudo sul campo VER-01.  
**Nota (20 dicembre 2026):** questo documento fotografa il piano della baseline del 19 dicembre (VoiceStudio, clip a 48 kbps). Le scelte adottate dopo la revisione della voce sono nella checklist e in `README.md` / `CHANGELOG.md`: voce Piper «Serena», fonemi con appoggio attenuato e in dissolvenza, clip a 96 kbps.  
**Collaudo:** [Checklist di audit — voce, sillabe e lettere](checklist-audit-voce.html) ([versione cartacea](checklist-audit-voce.md))

La [Fase 1](README.md) ha analizzato accessibilità, privacy, sicurezza e
affidabilità della baseline `v2.12.0`; i punti ancora aperti restano validi e
sono richiamati in fondo. Questa fase affronta il punto più delicato per chi
impara a leggere: **la voce**. Oggi l'app usa più voci, alcune sillabe hanno un
solo suono registrato anche quando nella parola si pronunciano in modo diverso,
le lettere non suonano sempre come fonemi e le frasi semplici non seguono un
ordine di complessità sillabica.

## Stato di attuazione (19 dicembre 2026)

**Fatto — passo 1 (una voce sola).** Tutto l'audio dell'app è stato
rigenerato con **VoiceStudio · VOCE CHR-05 Nora** (profilo `069fdce1`, lingua
italiana):

- `audio/` (sillabe, parole, frasi storiche, frasi del viaggio, battute) è
  generato da `scripts/audio/build.js` con VoiceStudio, non più con `say`;
  ogni clip è rifilata, portata a −17,5 dBFS di RMS attivo (picco limitato) e
  codificata in MP3 mono 48 kbps;
- `audio/fonemi/` (30 suoni) è generato da `scripts/fonemi/build.js` con la
  stessa voce; non ci sono più registrazioni di terzi;
- `audio/clips/` usava già la stessa voce; il manifest ora è verificato insieme
  agli altri;
- `audio/manifest.json` dichiara `voice`, `profile`, `engine`, `language`,
  `speed`, `num_step`; `npm run test:audio` fallisce se una clip, un fonema o
  una lezione non dichiara la stessa voce.

**Chiusi il 20 dicembre 2026** (vedi «Stato di attuazione» in alto): varianti
di sillaba e contesto in `speak()`; lessico completo; lezioni senza nomi di
lettera; 313 frasi in progressione (DID-01); rimossa la voce di sistema; test
`test:voce`. La checklist di audit resta da compilare sui file rigenerati.

## Stato di attuazione (20 dicembre 2026)

**Fase 2 attuata.** Tutto l'audio (1.454 clip nel manifest, 152 clip del
viaggio, 30 fonemi) è nella voce unica **Piper «Serena»** (`it_IT-serena-high`).
Sono stati chiusi i punti aperti del piano:

- varianti di sillaba per suono (`sa→za`, `so→zo`, `si→zi`, `zio→tsjo` e `dzjo`)
  con scelta da parola e posizione in `pronunciaSillaba` e contesto passato a
  `speak()` da tutti gli esercizi;
- lessico completo per tutte le parole dell'app (E/O aperte e chiuse, S/Z sorde
  e sonore): nessuna parola proposta risulta ambigua;
- testi delle lezioni riscritti senza nomi di lettera e 130 lezioni rigenerate;
- **313 frasi** del viaggio, almeno 3 per unità-sillaba, ordinate per
  complessità interna (`ordine` 1–5) senza etichette visibili;
- rimossa la riserva `speakSynth`/voce di sistema: se un file manca restano
  didascalia e avviso;
- test dedicato `npm run test:voce` (voce unica, varianti, lessico, ordine
  frasi) e test aggiornati (`test:audio`, `test:fonemi`, `test:pronuncia`,
  `test:viaggio`, `test:clips`);
- documentazione allineata e versione **2.14.0**. Resta aperto il solo
  collaudo sul campo con docenti, bambini e tecnologie assistive (VER-01).

## Requisiti

| ID | Requisito | Come si verifica |
| --- | --- | --- |
| R1 | **Una sola voce** per tutta la sintesi, sempre in italiano. | Tutti i manifest dichiarano la stessa voce e `lingua: "Italian"`; nessun contenuto didattico è letto dalla voce del dispositivo. |
| R2 | **Le lettere suonano, non si nominano.** | Ogni tessera-lettera riproduce il fonema, mai il nome («emme», «esse»…); le lezioni presentano il suono. |
| R3 | **La sillaba ha il suono che ha nella parola.** | «ZIO» in NEGOZIO, SILENZIO, SPAZIO suona /tsjo/; «ZIO» (il parente) suona /dzjo/; «SA» in SALE è /sa/ e in CASA è /za/. |
| R4 | **Più frasi semplici, in ordine di complessità sillabica crescente, senza dichiararlo.** | Almeno 3 frasi per unità-sillaba; ordine per struttura e lunghezza; nessuna etichetta o annuncio di difficoltà nell'interfaccia. |
| R5 | **Qualità e affidabilità.** | Ascolto chiaro e scandito, volume uniforme, file integri, funzionamento offline, test automatici verdi. |

## Evidenze sulla baseline

| Sorgente | File | Contenuto | Voce |
| --- | --- | --- | --- |
| `say` macOS («Emma») | 1.236 clip in `audio/` | 380 sillabe, 677 parole, 40 frasi, 109 frasi del viaggio, 30 battute | voce neurale Apple |
| VoiceStudio (`VOCE CHR-05 Nora`) | 152 clip in `audio/clips/` | 22 spiegazioni + 130 lezioni | voce neurale VoiceStudio |
| Registrazioni IPA di terzi | 30 file in `audio/fonemi/` | suoni delle lettere | più parlanti (CC0, CC BY-SA, una /o/ registrata per il progetto) |
| Voce di sistema (`speechSynthesis`) | a runtime | riserva per lezioni senza mp3, frasi con numeri («Hai totalizzato…»), file mancanti | voce del dispositivo, diversa per sistema |

Quattro problemi conseguenti.

1. **Quattro voci.** Una sillaba, una parola e una lezione hanno timbri
   diversi; su un altro dispositivo cambia anche la voce di sistema usata come
   riserva. La voce unica non c'è.
2. **Sillabe senza contesto.** `audio/syl/zio.mp3` è un solo file: viene usato
   sia per la parola ZIO sia per la sillaba di NEGOZIO, SILENZIO, SPAZIO, che
   ha un altro suono. `speak()` cerca il file della sillaba solo per testo e
   ignora `parola` e `posizione`; quel contesto oggi serve solo alle lettere
   singole (`FonemiAudio.playLetter`). Stesso difetto per «SA» di SALE (/sa/)
   e di CASA, ROSA (/za/), «SO» di SOLE (/so/) e di NASO, VISO, ISOLA (/zo/,
   /zɔ/), «SI» di SIRENA (/si/) e di SUSINA (/zi/). In più il lessico
   (`LESSICO` in `js/fonemi.js`) segna `zio` con Z sorda: la pronuncia
   standard del parente è sonora, /ˈdzjo/, e la voce del nome ZIO andrà
   verificata all'ascolto. La parola «colazione», citata come esempio, non è
   ancora nell'app: il caso si presenta già con le parole presenti.
3. **La lettera diventa nome.** I 30 fonemi esistono e funzionano per le
   tessere, ma sono registrazioni di terzi, con voci diverse dalla sintesi.
   Le lezioni dicono il nome della lettera («La emme con la A fa ma», tabella
   `NOMI_LETTERA` in `js/viaggio-clips.js`) e la riserva di sistema può
   leggere una sillaba come sigla.
4. **Frasi senza progressione.** Le 109 frasi del Viaggio (`FRASI_RAW` in
   `js/viaggio-dati.js`) hanno tutte `livello: 1` e servono circa una frase
   per ciascuna delle 99 unità-sillaba. Manca un ordine per complessità
   sillabica.

**VoiceStudio è disponibile.** L'app installata è stata aperta per questa
analisi: backend `http://localhost:3900`, versione 0.6.1, motore `omnivoice`
su Apple Silicon (MPS), **55 profili in italiano**, fra cui 24 voci CHR
(01–24) e 5 EXTRA. Le clip del Viaggio usano già `VOCE CHR-05 Nora`
(id `069fdce1`), con `language: "Italian"` e `speed: 0.95`. Il servizio
espone REST e MCP (`/mcp`) e accetta `language`, `speed`, `instructions`,
`response_format`. Una prova di quattro richieste (due frasi con «zio», la
sillaba «sa», un suono «mmm») ha risposto HTTP 200 in 4–21 s con mp3 validi.
La trascrizione automatica ha riconosciuto le due frasi ma non i suoni isolati
(ha restituito testo inventato): **l'ascolto umano resta indispensabile** e
sarà il centro della checklist.

## Interventi e priorità

| ID | Priorità | Intervento | Criterio di accettazione |
| --- | --- | --- | --- |
| VOC-01 | P0 | Una voce sola, generata con VoiceStudio. | Tutti i gruppi audio usano lo stesso profilo e `language: "Italian"`; nessun percorso dell'app chiama la voce di sistema per contenuti didattici; un test fallisce se due manifest dichiarano voci diverse. |
| VOC-02 | P0 | Sillabe coerenti con il suono nella parola. | Ogni sillaba ambigua ha una variante per suono, scelta da parola e posizione; tutti gli esercizi passano il contesto; i casi ZIO, SA, SO, SI superano la prova all'ascolto. |
| VOC-03 | P0 | Lettere = suoni, con la stessa voce. | I 30 fonemi sono nella voce unica; ogni tessera suona il fonema; le lezioni presentano il suono, non il nome della lettera. |
| DID-01 | P1 | Più frasi semplici in progressione sillabica implicita. | Da 109 a circa 300 frasi (almeno 3 per unità-sillaba); ordine crescente per struttura e lunghezza; nessuna etichetta di difficoltà; tutte registrate con la voce unica. |
| AUD-01 | P1 | Audit di ascolto con la checklist. | [Checklist](checklist-audit-voce.md) compilata su almeno due dispositivi; tutti i punti bloccanti superati; firma del verbale. |
| TEC-01 | P1 | Test automatici e blocco delle regressioni. | `test:audio`, `test:fonemi`, `test:pronuncia`, `test:viaggio`, `test:clips` aggiornati e verdi; un test dedicato controlla voce unica, varianti e ordine delle frasi. |
| DOC-01 | P2 | Documentazione e versione. | README, `docs/VIAGGIO.md`, `REVISIONE_DIDATTICA.md`, `audio/fonemi/ATTRIBUZIONI.md` e CHANGELOG allineati; versione `2.14.0`. |
| VER-01 | P2 | Collaudo con docenti, bambini e tecnologie assistive. | Resta il punto aperto della Fase 1: 3–5 bambini e almeno un insegnante, VoiceOver, uso offline su dispositivo. |

## Dettaglio

### 1. Una voce sola (VOC-01)

**Motore e profilo.** VoiceStudio, un solo profilo italiano salvato. Il
candidato naturale è `VOCE CHR-05 Nora` (`069fdce1`), già usato dalle 152 clip;
prima di scegliere si ascoltano le 24 voci CHR (01–24) con la stessa frase di
prova (contiene «zio», «casa», «pesce», «chi», «gnomo», «gli», una sillaba
isolata e un numero) e si sceglie la più chiara e scandita. Il profilo scelto
si annota in `scripts/audio/voce.js` (un unico file di configurazione:
`id`, nome, `language: "Italian"`, `speed`, `steps`) usato da tutti gli
script di generazione. Non si creano profili doppi; per una voce nuova si usa
lo studio (design/clone solo con consenso e diritti verificati). La lingua è
sempre `"Italian"`, mai `Auto`.

**Un solo generatore per tutto l'audio.** `scripts/audio/build.js` smette di
usare `say` e chiama VoiceStudio come fa già `scripts/clips/build.js`, con
retry sul pool saturo. `scripts/fonemi/build.js` non scarica più registrazioni
di terzi: i fonemi si generano o si registrano nella stessa voce (vedi §3).
I manifest (`audio/manifest.json` e `audio/clips/manifest.json`) dichiarano
`voce`, `profilo`, `lingua: "Italian"` e la forma `spoken` di ogni clip; la
durata resta misurata sul file.

**Niente più riserva di sistema.** Si rimuovono `speakSynth`, il richiamo in
`avviaSintesi()` di `js/viaggio-clips.js` e ogni altro percorso che legga
contenuti con la voce del dispositivo, comprese le frasi con numeri
(«Hai totalizzato…», che oggi finisce in sintesi). Per rispettare R1 la
riserva si toglie del tutto. Se un file manca, l'app mostra la didascalia e
un avviso di risorsa mancante, non una voce diversa; il test di copertura
impedisce che un file mancante arrivi in distribuzione.

**Quantità.** Le famiglie da rigenerare con la voce unica sono: fonemi (30),
sillabe (380 più le varianti nuove), parole (677), frasi storiche (40), frasi
del viaggio (109 più le nuove), battute (30), clip (22), lezioni (130). Le
scene delle lezioni si riaprono sulla durata reale del nuovo mp3, come già fa
il lettore.

### 2. Sillabe coerenti con il suono nella parola (VOC-02)

**Chiave fonetica.** `js/fonemi.js` estende il lessico a tutte le parole
dell'app (oggi `LESSICO` copre solo una parte) e aggiunge
`pronunciaSillaba(sillaba, parola, posizione)` che restituisce la chiave del
suono (per esempio `dzjo` per ZIO, `tsjo` per ZIO di NEGOZIO, `sa` per SALE,
`za` per CASA) oppure `ambiguo`. Correzioni accertate: `zio` è
`z_sonora_affricata` (/ˈdzjo/); `SE` di PESCE e `CE` di CENA restano dolci;
si controllano una per una le voci di `LESSICO` con il Dizionario di pronuncia
italiana (DiPI).

**File per suono, non per grafia.** I file delle sillabe si dispongono per
suono, per esempio `audio/syl/zio/dzjo.mp3` e `audio/syl/zio/tsjo.mp3`,
`audio/syl/sa/sa.mp3` e `audio/syl/sa/za.mp3`. Il manifest elenca per ogni
sillaba le varianti disponibili; `audioFileFor` sceglie la variante con la
chiave; `speak(text, { group: "syl", parola, posizione })` la usa. Senza
contesto si può leggere solo una sillaba che ha una pronuncia sola; per le
ambigue il contesto è obbligatorio. Un controllo elenca tutte le occorrenze
di sillaba in `PAROLE` e segnala quelle in cui la chiave nella parola
differisce da quella isolata: sono le varianti da registrare.

**Tutti i punti di ascolto ricevono il contesto.** Oggi `parola` e
`posizione` arrivano a `speak()` in molte chiamate di `js/app/08-livello.js`,
ma non in `12-esercizi.js` (`item.speak`), `10-aiuti.js` e `16-eventi.js`:
si passa il contesto ovunque la sillaba venga da una parola, compresi il
memory, il quiz e il ripasso. Nella lezione di una sillaba il testo dice la
parola di riferimento e si usa la variante di quella parola; la lezione su
«ZIO» dice il suono sonoro di «zio», quella di «NEGOZIO» il suono sordo.

**Esiti da verificare all'ascolto.** ZIO in ZIO contro ZIO in NEGOZIO,
SILENZIO, SPAZIO; SA in SALE, SAPONE contro CASA, ROSA; SO in SOLE, SORELLA
contro NASO, VISO, ISOLA; SI in SIRENA contro SUSINA; Z lettera in ZAINO,
ZERO contro ZUPPA, PIZZA; E e O aperte e chiuse dove il lessico le distingue.
Per ogni voce della checklist: «la sillaba nella parola suona come nella
parola? Sì/No».

### 3. Lettere: suoni, non nomi (VOC-03)

- **Fonemi nella stessa voce.** I 30 suoni di `audio/fonemi/` si producono con
  la voce unica. Per le occlusive e le affricate (`p, b, t, d, k, g, ts, dz,
  tʃ, dʒ`) si prova in VoiceStudio una richiesta secca senza vocale d'appoggio;
  se il motore aggiunge una vocale o restituisce il nome della lettera, il
  piano B è un solo attore italiano che registra i 30 suoni e un campione di
  riferimento, con consenso, e si crea un profilo VoiceStudio da quella voce:
  tutti i file nascono comunque dalla stessa persona. La regola non cambia:
  **una sola voce, mai un misto**.
- **Contesto.** `LESSICO` copre tutte le parole dell'app: nessuna parola
  proposta deve risultare `ambiguo`; C dura/dolce, G dura/dolce, S sorda/sonora,
  Z sorda/sonora, E/O aperte/chiuse, H muta, I diacritica (CIA, GIA, SCI),
  doppie come un suono solo.
- **Lezioni.** Al posto di «La emme con la A fa ma» si dice il suono della
  lettera: «La /m/ con la /a/ fa ma». I testi delle lezioni si riscrivono senza
  `NOMI_LETTERA`; se la clip di una lezione è già registrata si rigenera con la
  nuova formula. Il bambino vede sempre MAIUSCOLO, sente sempre il suono.
- **Tracce scritte.** `audio/fonemi/ATTRIBUZIONI.md` si aggiorna: se i fonemi
  diventano generati o registrati per il progetto, le licenze CC BY-SA dei
  file di terzi non servono più; se si registra un attore, si annota il
  consenso.

### 4. Frasi semplici in progressione sillabica, non dichiarata (DID-01)

**Obiettivo di quantità.** Portare ogni unità-sillaba da circa una frase ad
almeno **3 frasi** (dalle 109 attuali a circa 300). La prima tappa copre le
73 unità dei livelli 1–4 (almeno 219 frasi); poi le 26 del livello 5. Ogni
frase usa parole già presenti in `PAROLE` (o nuove parole corredate di
immagine, sillabazione e audio, con la stessa revisione), è italiano corretto
e naturale, contiene la sillaba bersaglio in una parola e ha l'audio intero
nella voce unica, gruppo `frasiViaggio`.

**Criterio di complessità (ordine interno).** Le frasi di ogni unità si
ordinano per: (1) numero di sillabe della parola più lunga, (2) struttura
della sillaba — piana CV-CV, digramma o consonante dolce, sillaba chiusa,
nesso, doppia —, (3) numero totale di sillabe e di parole della frase. Ne
nascono cinque gradini, solo nei dati e nei test:

| Gradino interno | Contenuto | Esempio indicativo |
| --- | --- | --- |
| 1 | Parole bisillabe piane; frase di 2–4 parole. | «MARA AMA LA MAMMA» |
| 2 | Bisillabe con digramma o consonante dolce (PE-SCE, FO-GLIA, MA-GIA). | «LA FOCA GUARDA LA FOGLIA» |
| 3 | Trisillabe piane; 3–5 parole. | «PAPÀ PORTA LA PALA E LA PATATA» |
| 4 | Sillaba chiusa, nesso o doppia (GAT-TO, PAL-LA, TRE-NO, LI-BRO). | «IL TRENO PORTA IL LIBRO» |
| 5 | Parole di 4 o più sillabe; frase di 5–7 parole. | «LA BALENA MANGIA LA BANANA» |

**Senza dichiararlo.** La progressione vive in un campo interno
(per esempio `ordine`, calcolato da un test) e nell'ordine in cui le frasi
sono proposte negli esercizi. Nell'interfaccia non compare nessuna etichetta
«facile/difficile», nessun numero di livello, nessun messaggio che annunci il
passaggio a una frase più difficile, nessuna stella o medaglia legata alla
complessità. Il bambino vede solo la frase successiva. Anche la guida per il
docente descrive il criterio senza trasformarlo in un voto da mostrare.

**Registrazione.** Le nuove frasi entrano in `FRASI_RAW` con id stabile
(`<sillaba>-3`, `<sillaba>-4`…), la loro clip in `audio/frasiViaggio/` e la
riga nel manifest; il test verifica che ogni frase abbia audio, sillaba
bersaglio, parole del dizionario e ordine crescente.

### 5. Test automatici, audit, documentazione

- **Test.** Estendere `scripts/audio/verify.js` (voce unica nei due manifest,
  lingua italiana, nessun file di altre voci), `scripts/fonemi/verify.js`
  (fonemi dalla stessa voce, nessun fonema uguale al nome della lettera),
  `scripts/audio/test-pronunciation.js` (sillabe non compitate),
  `scripts/validate-viaggio.js` (almeno 3 frasi per unità, ordine, parole
  note), `scripts/clips/verify.js` (stessa voce per clip e lezioni). Nuovo
  controllo: cerca `speechSynthesis` nei percorsi didattici e fallisce se
  manca una variante o se un'ambigua viene letta senza contesto.
- **Audit.** La [checklist](checklist-audit-voce.html) si compila ascoltando,
  non solo leggendo i test: ogni punto ha i pulsanti ▶ con il file audio e il
  contesto (parola, sillaba, suono atteso). Cuffie e altoparlante, almeno due
  dispositivi, modalità offline. Esiti e note si salvano da soli nel file
  `audit-voce-risposte.json`; i punti bloccanti fermano il rilascio.
- **Documentazione.** README (§ Voce), `docs/VIAGGIO.md` (§ 7), 
  `REVISIONE_DIDATTICA.md` (nuove parole e frasi), `ATTRIBUZIONI.md`,
  CHANGELOG `2.14.0`; aggiornare `sw.js` (nuova cache) e controllare il peso
  del pacchetto.

## Ordine di lavoro

1. **Scelta della voce.** Ascolto delle voci CHR con la frase di prova;
   configurazione unica (`scripts/audio/voce.js`). *Uscita:* profilo scelto e
   annotato.
2. **Fondamenta.** Estensione di `LESSICO`, correzione di `zio`, funzione
   `pronunciaSillaba`, elenco delle varianti da registrare. *Uscita:* report
   delle chiavi fonetiche su tutte le parole dell'app.
3. **Fonemi.** Prova VoiceStudio sui suoni isolati; decisione generato o
   attore unico; 30 fonemi pronti e verificati all'ascolto. *Uscita:* punto
   VOC-03 della checklist superato in prova.
4. **Rigenerazione completa.** Tutte le famiglie audio con la voce unica e le
   varianti contestuali; rimozione di `speakSynth` e della riserva; aggiornamento
   dei manifest e delle durate. *Uscita:* test di copertura verde.
5. **Frasi.** Prima le 73 unità dei livelli 1–4, poi le 26 del livello 5;
   registrazione e manifest. *Uscita:* test delle frasi verde.
6. **Collaudo e rilascio.** Checklist compilata, correzioni, documentazione,
   versione 2.14.0. *Uscita:* verbale firmato e build candidata.

## Rischi e decisioni aperte

- **Suoni isolati.** Un modello di sintesi può aggiungere una vocale alle
  occlusive o dire il nome della lettera. La prova va fatta prima di
  rigenerare tutto; il piano B (attore unico con consenso, profilo VoiceStudio
  derivato) va deciso subito, non a metà lavoro.
- **Tempi di generazione.** VoiceStudio impiega secondi per clip e il pool
  può essere occupato: si genera in background, con retry, e si controlla il
  conteggio dei file e dei manifest.
- **Pool e grammatica.** 1.236+ clip cambiano durata: vanno rigenerati i
  manifest e ricontrollate le scene delle lezioni e le prove di pronuncia.
- **Lessico.** Una voce sbagliata nel lessico (per esempio `zio` sorda)
  produce un errore sistematico in tutti i punti che la usano: correzione e
  test prima della generazione.
- **Rumore di fondo.** Il nuovo audio non deve essere un misto di vecchie e
  nuove voci: si parte da file nuovi in una cartella di lavoro, si confronta
  il conteggio e si sostituisce solo a verifica completa; la cache del
  service worker cambia versione.
- **Peso e offline.** Più varianti e più frasi aumentano i file: si misurano
  prima e dopo e si controlla l'apertura offline su telefono.

## Criteri di uscita

- Un solo profilo e `lingua: "Italian"` in tutti i manifest; zero percorsi
  didattici con la voce di sistema.
- ZIO (/dzjo/), -ZIO (/tsjo/), SA, SO, SI e le altre varianti coerenti con la
  parola, all'ascolto e nei test.
- 30 fonemi nella stessa voce, nessuno uguale al nome della lettera; lezioni
  senza nomi di lettera.
- Almeno 3 frasi per unità-sillaba, ordinate per complessità, registrate e
  senza etichette visibili.
- Checklist di audit con tutti i bloccanti superati; test verdi; documentazione
  aggiornata; versione 2.14.0.

## Riferimenti nel codice

`scripts/audio/build.js` · `scripts/audio/extract.js` ·
`scripts/audio/pronunciation.js` · `scripts/audio/verify.js` ·
`scripts/fonemi/build.js` · `scripts/clips/build.js` · `js/fonemi.js` ·
`js/viaggio-dati.js` (`PAROLE`, `FRASI_RAW`) · `js/viaggio-clips.js`
(`costruisciLezioni`, `avviaSintesi`) · `js/app/03-voce.js` (`speak`,
`speakSynth`, `audioFileFor`) · `js/app/08-livello.js` ·
`js/app/10-aiuti.js` · `js/app/12-esercizi.js` · `js/app/16-eventi.js` ·
`audio/manifest.json` · `audio/clips/manifest.json` · `audio/fonemi/ATTRIBUZIONI.md`.

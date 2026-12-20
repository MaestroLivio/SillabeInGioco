/* ------------------------------------------------------------------
   MOTORE GRAFEMA → FONEMA + BIBLIOTECA DI FONEMI (italiano)

   Un solo posto decide che suono ha una lettera *dentro una parola*. Il
   laboratorio «Formazione di parole», il percorso «La prima parola» e
   qualunque attività che mostri lettere singole passano da qui: nessun
   esercizio tiene una propria tabella, altrimenti due schermate
   finirebbero per insegnare due suoni diversi per la stessa lettera.

   Tre livelli, separati apposta:

     1. LESSICO   — la verità linguistica, quando esiste: le parole che
                    l'italiano pronuncia in modo non deducibile dalla
                    grafia (S sonora, Z sonora, E/O aperte). È un dato,
                    non una regola: si corregge aggiungendo una riga.
     2. REGOLE    — la grammatica ortografica: C/G dolci e dure, CH/GH,
                    GN, GLI, SCI/SCE, QU, CQ, lettere mute, doppie.
     3. RIPIEGO   — quando né lessico né regola decidono (una parola nuova
                    con S o Z): si sceglie il valore più frequente e lo si
                    dichiara `ambiguo`. Non si finge che sia certo.

   Il fonema restituito è sempre un *suono*, mai il nome della lettera:
   M → /m/, non «emme». I file stanno in audio/fonemi/ e sono suoni sintetizzati
   con la voce unica, con una u brevissima e neutra dopo ogni consonante (vedi
   audio/fonemi/ATTRIBUZIONI.md).

   Il modulo è usato dal browser (`window.Fonemi`) e da Node
   (`require("./js/fonemi")`): la stessa fonte alimenta app e test.
   ------------------------------------------------------------------ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Fonemi = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  /* ------------------------------------------------------------------
     1. LA BIBLIOTECA — 30 fonemi, un file per fonema
     ------------------------------------------------------------------ */

  const CARTELLA = "audio/fonemi/";

  /**
   * Ogni voce: file, simbolo IPA, tipo, e come si chiama il suono in una
   * frase per il rapporto di consegna (non compare mai a schermo).
   *
   * `tipo` serve al gestore audio: le occlusive non si possono tenere
   * (sono uno scoppio) e non vanno né allungate né ripetute; le vocali e
   * le continue sì, ma il file è già pronunciato adagio: non si stira.
   */
  const FONEMI = {
    a:                 { file: "a.mp3",                 ipa: "a",  tipo: "vocale" },
    e:                 { file: "e.mp3",                 ipa: "e",  tipo: "vocale" },
    e_aperta:          { file: "e_aperta.mp3",          ipa: "ɛ",  tipo: "vocale" },
    i:                 { file: "i.mp3",                 ipa: "i",  tipo: "vocale" },
    o:                 { file: "o.mp3",                 ipa: "o",  tipo: "vocale" },
    o_aperta:          { file: "o_aperta.mp3",          ipa: "ɔ",  tipo: "vocale" },
    u:                 { file: "u.mp3",                 ipa: "u",  tipo: "vocale" },
    p:                 { file: "p.mp3",                 ipa: "p",  tipo: "occlusiva" },
    b:                 { file: "b.mp3",                 ipa: "b",  tipo: "occlusiva" },
    t:                 { file: "t.mp3",                 ipa: "t",  tipo: "occlusiva" },
    d:                 { file: "d.mp3",                 ipa: "d",  tipo: "occlusiva" },
    k:                 { file: "k.mp3",                 ipa: "k",  tipo: "occlusiva" },
    g:                 { file: "g.mp3",                 ipa: "g",  tipo: "occlusiva" },
    f:                 { file: "f.mp3",                 ipa: "f",  tipo: "fricativa" },
    v:                 { file: "v.mp3",                 ipa: "v",  tipo: "fricativa" },
    s:                 { file: "s.mp3",                 ipa: "s",  tipo: "fricativa" },
    z_sonora_fricativa:{ file: "z_sonora_fricativa.mp3", ipa: "z", tipo: "fricativa" },
    m:                 { file: "m.mp3",                 ipa: "m",  tipo: "nasale" },
    n:                 { file: "n.mp3",                 ipa: "n",  tipo: "nasale" },
    gn:                { file: "gn.mp3",                ipa: "ɲ",  tipo: "nasale" },
    l:                 { file: "l.mp3",                 ipa: "l",  tipo: "laterale" },
    gli:               { file: "gli.mp3",               ipa: "ʎ",  tipo: "laterale" },
    r:                 { file: "r.mp3",                 ipa: "r",  tipo: "vibrante" },
    sc_dolce:          { file: "sc_dolce.mp3",          ipa: "ʃ",  tipo: "fricativa" },
    j:                 { file: "j.mp3",                 ipa: "j",  tipo: "approssimante" },
    w:                 { file: "w.mp3",                 ipa: "w",  tipo: "approssimante" },
    z_sorda_affricata: { file: "z_sorda_affricata.mp3", ipa: "ts", tipo: "affricata" },
    z_sonora_affricata:{ file: "z_sonora_affricata.mp3", ipa: "dz", tipo: "affricata" },
    c_dolce:           { file: "c_dolce.mp3",           ipa: "tʃ", tipo: "affricata" },
    g_dolce:           { file: "g_dolce.mp3",           ipa: "dʒ", tipo: "affricata" }
  };

  const ID_FONEMI = Object.keys(FONEMI);

  /** Lettere con un solo suono, sempre: la tabella della sezione 6.1.
      Non comprende C, G, S, Z, E, O, che dipendono dal contesto. */
  const LETTERE_SEMPICI = {
    a: "a", b: "b", d: "d", f: "f", i: "i", l: "l", m: "m",
    n: "n", p: "p", r: "r", t: "t", u: "u", v: "v"
  };

  /** Vocali accentate: l'accento non cambia il fonema, ma dice quale.
      «è» è aperta (/ɛ/), «é» chiusa (/e/): è il DOP, non un'opinione. */
  const VOCALI_ACCENTATE = {
    "à": "a", "á": "a", "è": "e_aperta", "é": "e",
    "ì": "i", "í": "i", "ò": "o_aperta", "ó": "o",
    "ù": "u", "ú": "u", "î": "i", "û": "u"
  };

  const VOCALI = "aeiou";
  const isVocale = c => !!c && VOCALI.includes(c);

  /* ------------------------------------------------------------------
     2. IL LESSICO — dove la grafia non basta

     Chiave: la parola in minuscolo senza accenti. Valore: mappa
     «posizione della lettera nella parola → fonema». La posizione è un
     indice assoluto, così non c'è modo di confondere la S di «casa» con
     quella di «scena»: si dichiara esattamente la lettera che si vuole.

     Fonti: Dizionario di pronuncia italiana (DiPI, Canepari) per E/O
     aperte e chiuse, S e Z sorde e sonore. Sono le forme del parlato
     sorvegliato, non di una regione; dove il DiPI ammette entrambe le
     realizzazioni si è scelta quella più diffusa nell'italiano standard.

     Il lessico NON è un dizionario completo: copre le parole dell'app e
     quelle dei test. Per una parola assente valgono le regole, e quando
     nemmeno loro decidono il risultato è marcato `ambiguo`.
     ------------------------------------------------------------------ */
  const LESSICO = {
    /* --- S sonora: sono le parole dell'app e dei test --- */
    casa:      { 2: "z_sonora_fricativa" },
    rosa:      { 1: "o_aperta", 2: "z_sonora_fricativa" },
    chiesa:    { 2: "j", 3: "e_aperta", 4: "z_sonora_fricativa" },
    viso:      { 2: "z_sonora_fricativa" },
    naso:      { 2: "z_sonora_fricativa" },
    cosa:      { 1: "o_aperta", 2: "z_sonora_fricativa" },
    musica:    { 2: "z_sonora_fricativa" },
    isola:     { 1: "z_sonora_fricativa", 2: "o_aperta" },
    tesoro:    { 2: "z_sonora_fricativa" },
    esempio:   { 1: "z_sonora_fricativa" },
    esercizio: { 1: "z_sonora_fricativa" },
    bisogno:   { 2: "z_sonora_fricativa" },
    misura:    { 2: "z_sonora_fricativa" },
    susina:    { 2: "z_sonora_fricativa" },
    ghisa:     { 3: "z_sonora_fricativa" },
    blusa:     { 3: "z_sonora_fricativa" },
    scusa:     { 3: "z_sonora_fricativa" },
    mimosa:    { 4: "z_sonora_fricativa" },
    vaso:      { 2: "z_sonora_fricativa" },
    riso:      { 2: "z_sonora_fricativa" },
    rasoio:    { 2: "z_sonora_fricativa" },
    sposo:     { 2: "o_aperta", 3: "z_sonora_fricativa" },
    quesito:   { 3: "z_sonora_fricativa" },
    crisi:     { 3: "z_sonora_fricativa" },
    deserto:   { 2: "z_sonora_fricativa", 3: "e_aperta" },
    museo:     { 2: "z_sonora_fricativa", 3: "e_aperta" },
    entusiasmo: { 4: "z_sonora_fricativa", 7: "z_sonora_fricativa" },
    glucosio:  { 5: "z_sonora_fricativa" },
    sisi:      { 2: "z_sonora_fricativa" },
    susi:      { 2: "z_sonora_fricativa" },
    usa:       { 1: "z_sonora_fricativa" },

    /* --- Z: l'affricata non si deduce dalla grafia, decide il lessico --- */
    zero:      { 0: "z_sonora_affricata", 1: "e_aperta" },
    zaino:     { 0: "z_sonora_affricata" },
    zona:      { 0: "z_sonora_affricata", 1: "o_aperta" },
    zebra:     { 0: "z_sonora_affricata", 1: "e_aperta" },
    zanzara:   { 0: "z_sonora_affricata", 3: "z_sonora_affricata" },
    zio:       { 0: "z_sonora_affricata" },
    zia:       { 0: "z_sonora_affricata" },
    zii:       { 0: "z_sonora_affricata" },
    zoo:       { 0: "z_sonora_affricata" },
    zabaione:  { 0: "z_sonora_affricata" },
    zagara:    { 0: "z_sonora_affricata" },
    zara:      { 0: "z_sonora_affricata" },
    zebre:     { 0: "z_sonora_affricata", 1: "e_aperta" },
    zucca:     { 0: "z_sorda_affricata" },
    zuppa:     { 0: "z_sorda_affricata" },
    zucchero:  { 0: "z_sorda_affricata", 5: "e" },
    pizza:     { 2: "z_sorda_affricata" },
    negozio:   { 4: "z_sorda_affricata" },
    silenzio:  { 5: "z_sorda_affricata" },
    spazio: { 0: "s", 3: "z_sorda_affricata", 5: "o" },
    scienza:   { 5: "z_sorda_affricata" },
    scienziato:{ 5: "z_sorda_affricata" },
    lezione:   { 2: "z_sorda_affricata" },
    lezioni:   { 2: "z_sorda_affricata" },
    pupazzo:   { 4: "z_sorda_affricata" },
    vuvuzela:  { 4: "z_sorda_affricata" },
    renzo:     { 3: "z_sorda_affricata" },
    alza:      { 2: "z_sorda_affricata" },

    /* --- E/O aperte e chiuse --- */
    gelo:      { 1: "e_aperta" },
    gioco:     { 2: "o_aperta" },
    gnomo:     { 2: "o_aperta" },
    scena:     { 2: "e_aperta" },
    stella:    { 2: "e_aperta" },
    treno:     { 2: "e_aperta" },
    quaderno:  { 4: "e_aperta" },
    cielo:     { 2: "e_aperta" },
    cieco:     { 2: "e_aperta" },
    genere:    { 1: "e_aperta" },
    ieri:      { 1: "e_aperta" },
    topo:      { 1: "o_aperta" },
    ciotola:   { 2: "o_aperta" },
    nuovo:     { 2: "o_aperta" },
    buono:     { 2: "o_aperta" },
    ruota:     { 2: "o_aperta" },
    fuori:     { 2: "o_aperta" },
    uovo:      { 1: "o_aperta" },
    mare:      { 3: "e" },
    sole:      { 1: "o" },
    ombrello:  { 4: "e" },
    chiave:    { 5: "e" },
    cesto:     { 1: "e" },
    formiche:  { 7: "e" },
    alghe:     { 4: "e" },
    pesce:     { 1: "e", 4: "e" },
    cena:      { 1: "e" },
    cane:      { 3: "e" },
    pane:      { 3: "e" },
    gelato:    { 1: "e" },
    spremuta:  { 3: "e" },
    freccia:   { 2: "e" },
    voce:      { 1: "o" },
    croce:     { 2: "o" },
    dolce:     { 1: "o" },
    bosco:     { 1: "o" },
    noce:      { 1: "o" },
    libro:     { 4: "o" },
    fiore:     { 2: "o" },
    ciuffo:    { 5: "o" },
    ghiaccio:  { 7: "o" },
    cibo:      { 3: "o" },
    ghiro:     { 4: "o" },
    giro:      { 3: "o" },
    scivolo:   { 4: "o" }
  };

  /* Vocabolario esteso: tutte le parole dell'app (PAROLE e frasi del
     Viaggio) hanno la loro voce, così nessuna lettera resta «di ripiego».
     Le posizioni E/O aperte e chiuse vengono dal dizionario fonetico
     (espeak-ng, italiano); S e Z sonore sono state verificate una per una
     e corrette a mano dove il dizionario standard lo richiede. */
  Object.assign(LESSICO, {
    abbraccio: { "8": "o" },
    accende: { "3": "e_aperta", "6": "e" },
    acquario: { "7": "o" },
    acquerello: { "4": "e", "6": "e_aperta", "9": "o" },
    aereo: { "1": "e_aperta", "3": "e", "4": "o" },
    aglio: { "4": "o" },
    ago: { "2": "o" },
    aiuola: { "3": "o_aperta" },
    albero: { "3": "e", "5": "o" },
    alto: { "3": "o" },
    ambiente: { "4": "e_aperta", "7": "e" },
    ambulatorio: { "7": "o_aperta", "10": "o" },
    amico: { "4": "o" },
    ancora: { "3": "o" },
    angelo: { "3": "e", "5": "o" },
    ape: { "2": "e" },
    arco: { "3": "o" },
    argento: { "3": "e_aperta", "6": "o" },
    asciugamano: { "10": "o" },
    automobile: { "3": "o", "5": "o_aperta", "9": "e" },
    bacio: { "4": "o" },
    bagno: { "4": "o" },
    balena: { "3": "e" },
    banco: { "4": "o" },
    bel: { "1": "e_aperta" },
    bene: { "1": "e_aperta", "3": "e" },
    beppe: { "1": "e_aperta", "4": "e" },
    bere: { "1": "e", "3": "e" },
    bevanda: { "1": "e" },
    beve: { "1": "e_aperta", "3": "e" },
    bicicletta: { "6": "e" },
    bidone: { "3": "o", "5": "e" },
    biscotto: { "4": "o_aperta", "7": "o" },
    blocco: { "2": "o_aperta", "5": "o" },
    boa: { "1": "o_aperta" },
    bobo: { "1": "o_aperta", "3": "o" },
    bosco: { "1": "o", "4": "o" },
    bottone: { "1": "o", "4": "o", "6": "e" },
    bove: { "1": "o_aperta", "3": "e" },
    bravo: { "4": "o" },
    breve: { "2": "e_aperta", "4": "e" },
    brivido: { "6": "o" },
    brodo: { "2": "o_aperta", "4": "o" },
    budino: { "5": "o" },
    bue: { "2": "e" },
    bufalo: { "5": "o" },
    buono: { "2": "o_aperta", "4": "o" },
    camera: { "3": "e" },
    campo: { "4": "o" },
    cappello: { "4": "e_aperta", "7": "o" },
    cavolo: { "3": "o", "5": "o" },
    cece: { "1": "e", "3": "e" },
    cedro: { "1": "e", "4": "o" },
    cesto: { "1": "e", "4": "o" },
    che: { "2": "e" },
    chela: { "2": "e_aperta" },
    cherubino: { "2": "e", "8": "o" },
    chilo: { "4": "o" },
    ciliegia: { "4": "e_aperta" },
    cinema: { "3": "e" },
    cioccolata: { "2": "o", "5": "o" },
    ciotola: { "2": "o_aperta", "4": "o" },
    ciuco: { "4": "o" },
    classe: { "5": "e" },
    clown: { "2": "o" },
    coco: { "1": "o_aperta", "3": "o" },
    cocomero: { "1": "o", "3": "o", "5": "e", "7": "o" },
    collina: { "1": "o" },
    compagne: { "1": "o", "7": "e" },
    compagni: { "1": "o" },
    con: { "1": "o" },
    coniglio: { "1": "o", "7": "o" },
    cono: { "1": "o", "3": "o" },
    copre: { "1": "o_aperta", "4": "e" },
    corona: { "1": "o", "3": "o" },
    corone: { "1": "o", "3": "o_aperta", "5": "e" },
    crema: { "2": "e_aperta" },
    croce: { "2": "o", "4": "e" },
    crudo: { "4": "o" },
    cubo: { "3": "o" },
    cuore: { "2": "o_aperta", "4": "e" },
    dado: { "3": "o" },
    dea: { "1": "e_aperta" },
    denaro: { "1": "e", "5": "o" },
    dente: { "1": "e_aperta", "4": "e" },
    deserto: { "1": "e", "2": "z_sonora_fricativa", "3": "e_aperta", "6": "o" },
    dito: { "3": "o" },
    divano: { "5": "o" },
    dodo: { "1": "o_aperta", "3": "o" },
    domenica: { "1": "o", "3": "e" },
    domino: { "1": "o_aperta", "5": "o" },
    dono: { "1": "o", "3": "o" },
    dritto: { "5": "o" },
    dromedario: { "2": "o", "4": "e", "9": "o" },
    due: { "2": "e" },
    e: { "0": "e" },
    edera: { "0": "e", "2": "e" },
    elefante: { "0": "e", "2": "e", "7": "e" },
    elena: { "0": "e_aperta", "2": "e" },
    elica: { "0": "e_aperta" },
    elmetto: { "0": "e", "3": "e", "6": "o" },
    elmo: { "0": "e_aperta", "3": "o" },
    emblema: { "0": "e", "4": "e_aperta" },
    emporio: { "0": "e", "3": "o_aperta", "6": "o" },
    entrata: { "0": "e" },
    entusiasmo: { "0": "e", "4": "z_sonora_fricativa", "7": "z_sonora_fricativa", "9": "o" },
    erba: { "0": "e_aperta" },
    erbetta: { "0": "e", "3": "e" },
    eroe: { "0": "e", "2": "o_aperta", "3": "e" },
    fagiolo: { "4": "o_aperta", "6": "o" },
    falena: { "3": "e_aperta" },
    faro: { "3": "o" },
    felice: { "1": "e", "5": "e" },
    femore: { "1": "e_aperta", "3": "o", "5": "e" },
    fenice: { "1": "e", "5": "e" },
    fico: { "3": "o" },
    figlie: { "5": "e" },
    figlio: { "5": "o" },
    filippo: { "6": "o" },
    filo: { "3": "o" },
    fiore: { "2": "o", "4": "e" },
    fischio: { "6": "o" },
    flauto: { "5": "o" },
    flora: { "2": "o_aperta" },
    flusso: { "5": "o" },
    foca: { "1": "o_aperta" },
    focolare: { "1": "o", "3": "o", "7": "e" },
    foglia: { "1": "o_aperta" },
    frate: { "4": "e" },
    freno: { "2": "e", "4": "o" },
    frigo: { "4": "o" },
    frigorifero: { "4": "o", "8": "e", "10": "o" },
    fronte: { "2": "o", "5": "e" },
    fulmine: { "6": "e" },
    fumetto: { "3": "e", "6": "o" },
    fumo: { "3": "o" },
    fusto: { "4": "o" },
    gatto: { "4": "o" },
    gege: { "1": "e", "3": "e" },
    gelato: { "1": "e", "5": "o" },
    gemello: { "1": "e", "3": "e_aperta", "6": "o" },
    geranio: { "1": "e", "6": "o" },
    ghela: { "2": "e_aperta" },
    ghepardo: { "2": "e", "7": "o" },
    gheriglio: { "2": "e", "8": "o" },
    ghigo: { "4": "o" },
    giacinto: { "7": "o" },
    giaguaro: { "7": "o" },
    ginocchio: { "3": "o_aperta", "8": "o" },
    gio: { "2": "o_aperta" },
    giocano: { "2": "o_aperta", "6": "o" },
    gioco: { "2": "o_aperta", "4": "o" },
    gioiello: { 2: "o", 4: "e_aperta", 7: "o" },
    giostra: { "2": "o_aperta" },
    girasole: { "5": "o", "7": "e" },
    giudice: { "6": "e" },
    giugno: { "5": "o" },
    gladiolo: { "5": "o_aperta", "7": "o" },
    globo: { "2": "o_aperta", "4": "o" },
    glucosio: { "4": "o", "5": "z_sonora_fricativa", "7": "o" },
    gnomo: { "2": "o_aperta", "4": "o" },
    gogo: { "1": "o", "3": "o" },
    gola: { "1": "o" },
    gomito: { "1": "o", "5": "o" },
    gomma: { "1": "o" },
    gorilla: { "1": "o" },
    grano: { "4": "o" },
    grasso: { "5": "o" },
    grigio: { "5": "o" },
    grotta: { "2": "o_aperta" },
    gufo: { "3": "o" },
    gugo: { "3": "o" },
    guscio: { "5": "o" },
    ibisco: { "5": "o" },
    idea: { "2": "e_aperta" },
    igloo: { "3": "o_aperta", "4": "o" },
    imbuto: { "5": "o" },
    impronta: { "4": "o" },
    inchiostro: { "5": "o_aperta", "9": "o" },
    indice: { "5": "e" },
    ingegnere: { "3": "e", "6": "e_aperta", "8": "e" },
    lago: { "3": "o" },
    le: { "1": "e" },
    legge: { "1": "e", "4": "e" },
    legno: { "1": "e", "4": "o" },
    lena: { "1": "e" },
    leone: { "1": "e", "2": "o", "4": "e" },
    lepre: { "1": "e_aperta", "4": "e" },
    leva: { "1": "e_aperta" },
    lezioni: { "1": "e", "2": "z_sorda_affricata", "4": "o" },
    lido: { "3": "o" },
    limone: { "3": "o", "5": "e" },
    lo: { "1": "o" },
    locomotiva: { "1": "o", "3": "o", "5": "o" },
    lolo: { "1": "o_aperta", "3": "o" },
    loto: { "1": "o_aperta", "3": "o" },
    luce: { "3": "e" },
    lume: { "3": "e" },
    lunedi: { "3": "e" },
    lupo: { "3": "o" },
    mago: { "3": "o" },
    mano: { "3": "o" },
    medico: { "1": "e_aperta", "5": "o" },
    mela: { "1": "e_aperta" },
    mele: { "1": "e_aperta", "3": "e" },
    melone: { "1": "e", "3": "o", "5": "e" },
    meloni: { "1": "e", "3": "o" },
    merenda: { "1": "e", "3": "e_aperta" },
    microfono: { "4": "o_aperta", "6": "o", "8": "o" },
    mimo: { "3": "o" },
    mimosa: { "3": "o", "4": "z_sonora_fricativa" },
    minestra: { "3": "e_aperta" },
    mirtillo: { "7": "o" },
    moglie: { "1": "o", "5": "e" },
    momo: { "1": "o", "3": "o" },
    moneta: { "1": "o", "3": "e" },
    montagna: { "1": "o" },
    mora: { "1": "o_aperta" },
    mostro: { "1": "o", "5": "o" },
    moto: { "1": "o_aperta", "3": "o" },
    mulo: { "3": "o" },
    muratore: { "5": "o", "7": "e" },
    muro: { "3": "o" },
    museo: { "2": "z_sonora_fricativa", "3": "e_aperta", "4": "o" },
    naso: { "2": "z_sonora_fricativa", "3": "o" },
    natale: { "5": "e" },
    nave: { "3": "e" },
    negozio: { "1": "e", "3": "o_aperta", "4": "z_sorda_affricata", "6": "o" },
    nel: { "1": "e_aperta" },
    nero: { "1": "e", "3": "o" },
    nespola: { "1": "e_aperta", "4": "o" },
    neve: { "1": "e_aperta", "3": "e" },
    nido: { "3": "o" },
    nino: { "3": "o" },
    nipote: { "3": "o", "5": "e" },
    noce: { "1": "o", "3": "e" },
    noci: { "1": "o" },
    nodo: { "1": "o_aperta", "3": "o" },
    nome: { "1": "o", "3": "e" },
    non: { "1": "o" },
    nonna: { "1": "o_aperta" },
    nove: { "1": "o_aperta", "3": "e" },
    nube: { "3": "e" },
    nucleo: { "4": "e", "5": "o" },
    numero: { "3": "e", "5": "o" },
    nuvola: { "3": "o" },
    olio: { "0": "o_aperta", "3": "o" },
    olmo: { "0": "o", "3": "o" },
    oltre: { "0": "o", "4": "e" },
    ombra: { "0": "o" },
    ombrello: { "0": "o", "4": "e", "7": "o" },
    omelette: { "0": "o", "2": "e", "4": "e", "7": "e" },
    onda: { "0": "o" },
    ontano: { "0": "o", "5": "o" },
    oro: { "0": "o_aperta", "2": "o" },
    orologio: { "0": "o", "2": "o", "4": "o", "7": "o" },
    orso: { "0": "o", "3": "o" },
    orto: { "0": "o_aperta", "3": "o" },
    ospedale: { "0": "o", "3": "e", "7": "e" },
    pavone: { "3": "o", "5": "e" },
    peluche: { "1": "e", "6": "e" },
    pennarello: { "1": "e", "6": "e_aperta", "9": "o" },
    peperone: { "1": "e", "3": "e", "5": "o", "7": "e" },
    peppe: { "1": "e_aperta", "4": "e" },
    pera: { "1": "e_aperta" },
    perche: { "1": "e" },
    pere: { "1": "e_aperta", "3": "e" },
    pero: { "1": "e" },
    piano: { "4": "o" },
    piede: { "2": "e_aperta", "4": "e" },
    pino: { "3": "o" },
    plumcake: { "7": "e" },
    poeta: { "1": "o", "2": "e_aperta" },
    poiche: { "1": "o" },
    polenta: { "1": "o", "3": "e_aperta" },
    polo: { "1": "o_aperta", "3": "o" },
    pomodoro: { "1": "o", "3": "o", "5": "o_aperta", "7": "o" },
    ponte: { "1": "o", "4": "e" },
    popone: { "1": "o", "3": "o", "5": "e" },
    porta: { "1": "o_aperta" },
    prato: { "4": "o" },
    premio: { "2": "e_aperta", "5": "o" },
    prende: { "2": "e_aperta", "5": "e" },
    prepara: { "2": "e" },
    prova: { "2": "o_aperta" },
    pruno: { "4": "o" },
    pugno: { "4": "o" },
    pupazzo: { "4": "z_sorda_affricata", "6": "o" },
    quaderno: { "4": "e_aperta", "7": "o" },
    quadro: { "5": "o" },
    quesito: { "2": "e", "3": "z_sonora_fricativa", "6": "o" },
    questo: { "2": "e", "5": "o" },
    quota: { "2": "o_aperta" },
    quotidiano: { "2": "o", "9": "o" },
    radio: { "4": "o" },
    ragno: { "4": "o" },
    ramo: { "3": "o" },
    rasoio: { "2": "z_sonora_fricativa", "3": "o", "5": "o" },
    regala: { "1": "e" },
    regalo: { "1": "e", "5": "o" },
    regina: { "1": "e" },
    remo: { "1": "e_aperta", "3": "o" },
    renzo: { "1": "e_aperta", "3": "z_sorda_affricata", "4": "o" },
    rete: { "1": "e", "3": "e" },
    ride: { "3": "e" },
    riempie: { "2": "e", "6": "e" },
    rimorchio: { "3": "o_aperta", "8": "o" },
    rino: { "3": "o" },
    riso: { "2": "z_sonora_fricativa", "3": "o" },
    robot: { "1": "o", "3": "o_aperta" },
    rospo: { "1": "o_aperta", "4": "o" },
    rotella: { "1": "o", "3": "e_aperta" },
    ruben: { "3": "e" },
    rubinetto: { "5": "e", "8": "o" },
    rumore: { "3": "o", "5": "e" },
    salame: { "5": "e" },
    sale: { "3": "e" },
    salice: { "5": "e" },
    sapone: { "3": "o", "5": "e" },
    scatola: { "4": "o" },
    scavo: { "4": "o" },
    sceriffo: { "2": "e", "7": "o" },
    sciame: { "5": "e" },
    scienza: { "3": "e_aperta", "5": "z_sorda_affricata" },
    scienziato: { "3": "e", "5": "z_sorda_affricata", "9": "o" },
    sciogliere: { "3": "o_aperta", "7": "e", "9": "e" },
    sciopero: { "3": "o_aperta", "5": "e", "7": "o" },
    sciroppo: { "4": "o_aperta", "7": "o" },
    sciupare: { "7": "e" },
    scivolo: { "4": "o", "6": "o" },
    scoglio: { "2": "o_aperta", "6": "o" },
    scoiattolo: { "2": "o", "7": "o", "9": "o" },
    scopa: { "2": "o" },
    scudo: { "4": "o" },
    scuola: { "3": "o_aperta" },
    sedano: { "1": "e_aperta", "5": "o" },
    sedia: { "1": "e_aperta" },
    segue: { "1": "e", "4": "e" },
    sente: { "1": "e", "4": "e" },
    sera: { "1": "e" },
    serena: { "1": "e", "3": "e" },
    seta: { "1": "e" },
    silenzio: { "3": "e_aperta", "5": "z_sorda_affricata", "7": "o" },
    sipario: { "6": "o" },
    sirena: { "3": "e_aperta" },
    sofa: { "1": "o" },
    sofia: { "1": "o" },
    sole: { "1": "o", "3": "e" },
    sonaglio: { "1": "o", "7": "o" },
    sorella: { "1": "o", "3": "e_aperta" },
    spazio: { 0: "s", 3: "z_sorda_affricata", 5: "o" },
    spillo: { "5": "o" },
    sport: { "2": "o_aperta" },
    sposo: { "2": "o_aperta", "3": "z_sonora_fricativa", "4": "o" },
    stagione: { "5": "o", "7": "e" },
    stilo: { "4": "o" },
    stivale: { "6": "e" },
    stoffa: { "2": "o_aperta" },
    storia: { "2": "o_aperta" },
    studente: { "4": "e_aperta", "7": "e" },
    sughero: { "4": "e", "6": "o" },
    sugo: { "3": "o" },
    sullo: { "4": "o" },
    suona: { "2": "o" },
    taglio: { "5": "o" },
    tavoletta: { "3": "o", "5": "e" },
    tavolo: { "3": "o", "5": "o" },
    teiera: { "1": "e", "3": "e_aperta" },
    tela: { "1": "e_aperta" },
    telefono: { "1": "e", "3": "e_aperta", "5": "o", "7": "o" },
    tema: { "1": "e_aperta" },
    teo: { "1": "e_aperta", "2": "o" },
    testo: { "1": "e_aperta", "4": "o" },
    tigre: { "4": "e" },
    timo: { "3": "o" },
    timone: { "3": "o", "5": "e" },
    topo: { "1": "o_aperta", "3": "o" },
    toro: { "1": "o_aperta", "3": "o" },
    torta: { "1": "o_aperta" },
    toto: { "1": "o_aperta", "3": "o" },
    tovaglia: { "1": "o" },
    treccia: { "2": "e" },
    treno: { "2": "e_aperta", "4": "o" },
    trono: { "2": "o_aperta", "4": "o" },
    trova: { "2": "o_aperta" },
    trucco: { "5": "o" },
    tubo: { "3": "o" },
    tulipano: { "7": "o" },
    ultimo: { "5": "o" },
    uncino: { "5": "o" },
    unicorno: { "4": "o_aperta", "7": "o" },
    universo: { "4": "e_aperta", "7": "o" },
    uno: { "2": "o" },
    uovo: { "1": "o_aperta", "3": "o" },
    urlo: { "3": "o" },
    valeria: { "3": "e" },
    vapore: { "3": "o", "5": "e" },
    vaso: { "2": "z_sonora_fricativa", "3": "o" },
    vela: { "1": "e" },
    vespa: { "1": "e_aperta" },
    vetro: { "1": "e", "4": "o" },
    viaggio: { "6": "o" },
    vino: { "3": "o" },
    viso: { "2": "z_sonora_fricativa", "3": "o" },
    vite: { "3": "e" },
    voce: { "1": "o", "3": "e" },
    vola: { "1": "o" },
    volante: { "1": "o", "6": "e" },
    volo: { "1": "o", "3": "o" },
    vuvuzela: { "4": "z_sorda_affricata", "5": "e_aperta" },
    zabaione: { "0": "z_sonora_affricata", "5": "o", "7": "e" },
    zaino: { "0": "z_sonora_affricata", "4": "o" },
    zebre: { "0": "z_sonora_affricata", "1": "e_aperta", "4": "e" },
    zero: { "0": "z_sonora_affricata", "1": "e_aperta", "3": "o" },
    zio: { "0": "z_sonora_affricata", "2": "o" },
    zoo: { "0": "z_sonora_affricata", "1": "o_aperta", "2": "o" },
    zucchero: { "0": "z_sorda_affricata", "5": "e", "7": "o" }
  });

  /* S sorda esplicita: fuori dai casi sonori del lessico, la S dell'app
     è sorda (/s/), anche all'inizio e davanti a consonante. */
  Object.assign(LESSICO, {
    asciugamano: { "1": "s", "10": "o" },
    biscotto: { "2": "s", "4": "o_aperta", "7": "o" },
    bosco: { "1": "o", "2": "s", "4": "o" },
    cesto: { "1": "e", "2": "s", "4": "o" },
    classe: { "3": "s", "4": "s", "5": "e" },
    fischio: { "2": "s", "6": "o" },
    flusso: { "3": "s", "4": "s", "5": "o" },
    fusto: { "2": "s", "4": "o" },
    gas: { "2": "s" },
    giostra: { "2": "o_aperta", "3": "s" },
    girasole: { "4": "s", "5": "o", "7": "e" },
    grasso: { "3": "s", "4": "s", "5": "o" },
    guscio: { "2": "s", "5": "o" },
    ibisco: { "3": "s", "5": "o" },
    inchiostro: { "5": "o_aperta", "6": "s", "9": "o" },
    lapis: { "4": "s" },
    minestra: { "3": "e_aperta", "4": "s" },
    mostro: { "1": "o", "2": "s", "5": "o" },
    nespola: { "1": "e_aperta", "2": "s", "4": "o" },
    orso: { "0": "o", "2": "s", "3": "o" },
    ospedale: { "0": "o", "1": "s", "3": "e", "7": "e" },
    pesce: { "1": "e", "2": "s", "4": "e" },
    plastica: { "3": "s" },
    questo: { "2": "e", "3": "s", "5": "o" },
    rospo: { "1": "o_aperta", "2": "s", "4": "o" },
    ruspa: { "2": "s" },
    salame: { "0": "s", "5": "e" },
    sale: { "0": "s", "3": "e" },
    salice: { "0": "s", "5": "e" },
    sapone: { "0": "s", "3": "o", "5": "e" },
    sara: { "0": "s" },
    scala: { "0": "s" },
    scatola: { "0": "s", "4": "o" },
    scavo: { "0": "s", "4": "o" },
    scena: { "0": "s", "2": "e_aperta" },
    sceriffo: { "0": "s", "2": "e", "7": "o" },
    scia: { "0": "s" },
    sciame: { "0": "s", "5": "e" },
    scienza: { "0": "s", "3": "e_aperta", "5": "z_sorda_affricata" },
    scienziato: { "0": "s", "3": "e", "5": "z_sorda_affricata", "9": "o" },
    sciogliere: { "0": "s", "3": "o_aperta", "7": "e", "9": "e" },
    sciopero: { "0": "s", "3": "o_aperta", "5": "e", "7": "o" },
    sciroppo: { "0": "s", "4": "o_aperta", "7": "o" },
    sciupare: { "0": "s", "7": "e" },
    scivolo: { "0": "s", "4": "o", "6": "o" },
    scoglio: { "0": "s", "2": "o_aperta", "6": "o" },
    scoiattolo: { "0": "s", "2": "o", "7": "o", "9": "o" },
    scopa: { "0": "s", "2": "o" },
    scudo: { "0": "s", "4": "o" },
    scuola: { "0": "s", "3": "o_aperta" },
    scusa: { "0": "s", "3": "z_sonora_fricativa" },
    sedano: { "0": "s", "1": "e_aperta", "5": "o" },
    sedia: { "0": "s", "1": "e_aperta" },
    segue: { "0": "s", "1": "e", "4": "e" },
    sente: { "0": "s", "1": "e", "4": "e" },
    sera: { "0": "s", "1": "e" },
    serena: { "0": "s", "1": "e", "3": "e" },
    seta: { "0": "s", "1": "e" },
    silenzio: { "0": "s", "3": "e_aperta", "5": "z_sorda_affricata", "7": "o" },
    sipario: { "0": "s", "6": "o" },
    sirena: { "0": "s", "3": "e_aperta" },
    siringa: { "0": "s" },
    sisi: { "0": "s", "2": "z_sonora_fricativa" },
    sofa: { "0": "s", "1": "o" },
    sofia: { "0": "s", "1": "o" },
    sole: { "0": "s", "1": "o", "3": "e" },
    sonaglio: { "0": "s", "1": "o", "7": "o" },
    sorella: { "0": "s", "1": "o", "3": "e_aperta" },
    spada: { "0": "s" },
    spazio: { 0: "s", 3: "z_sorda_affricata", 5: "o" },
    spiga: { "0": "s" },
    spillo: { "0": "s", "5": "o" },
    spina: { "0": "s" },
    sport: { "0": "s", "2": "o_aperta" },
    sposo: { "0": "s", "2": "o_aperta", "3": "z_sonora_fricativa", "4": "o" },
    spugna: { "0": "s" },
    stagione: { "0": "s", "5": "o", "7": "e" },
    stampa: { "0": "s" },
    stella: { "0": "s", "2": "e_aperta" },
    stilo: { "0": "s", "4": "o" },
    stivale: { "0": "s", "6": "e" },
    stoffa: { "0": "s", "2": "o_aperta" },
    storia: { "0": "s", "2": "o_aperta" },
    studente: { "0": "s", "4": "e_aperta", "7": "e" },
    stufa: { "0": "s" },
    sughero: { "0": "s", "4": "e", "6": "o" },
    sugo: { "0": "s", "3": "o" },
    sulla: { "0": "s" },
    sullo: { "0": "s", "4": "o" },
    suona: { "0": "s", "2": "o" },
    susi: { "0": "s", "2": "z_sonora_fricativa" },
    susina: { "0": "s", "2": "z_sonora_fricativa" },
    testo: { "1": "e_aperta", "2": "s", "4": "o" },
    universo: { "4": "e_aperta", "6": "s", "7": "o" },
    vasca: { "2": "s" },
    vespa: { "1": "e_aperta", "2": "s" }
  });

  /* Parola funzionale usata nelle frasi del viaggio: S sorda. */
  Object.assign(LESSICO, { sul: { 0: "s" } });

  /** Parole in cui GLI non è il gruppo palatale ma /ɡli/ (o /ɡl/ + vocale).
      La regola generale è già «GLI + consonante → duro» (GLICINE, GLITTER,
      NEGLIGENTE); l'elenco serve per le eccezioni e per documentarle. */
  const ECCEZIONI_GLI = new Set([
    "glicine", "glicerina", "glicemia", "glicerolo", "glicolico",
    "glissando", "glitter", "anglicano", "anglicismo", "ganglio",
    "geroglifico", "negligente", "negligere", "negligenza"
  ]);

  /* ------------------------------------------------------------------
     3. ANALISI — la parola diventa una sequenza di gruppi e di suoni
     ------------------------------------------------------------------ */

  /** Minuscolo, senza spazi ai bordi, apostrofi tipografici normalizzati.
      Gli accenti restano: dicono quale vocale aperta o chiusa si sente. */
  function normalizza(parola) {
    return String(parola == null ? "" : parola)
      .toLowerCase()
      .replace(/[’‘`]/g, "'")
      .trim();
  }

  /** Toglie gli accenti, per cercare la parola nel lessico. */
  function chiaveLessico(parola) {
    return parola.replace(/[àáèéìíòóùúîû]/g, c => ({
      "à": "a", "á": "a", "è": "e", "é": "e", "ì": "i", "í": "i",
      "ò": "o", "ó": "o", "ù": "u", "ú": "u", "î": "i", "û": "u"
    }[c]));
  }

  /* Consonanti che hanno un solo suono, sempre uguale al segno. C e G non
     sono qui: dipendono dalla vocale che segue e hanno le loro regole. */
  const CONSONANTI_SEMPICI = {
    b: "b", d: "d", f: "f", l: "l", m: "m", n: "n",
    p: "p", r: "r", t: "t", v: "v"
  };

  function fonemaDi(c) {
    if (VOCALI_ACCENTATE[c]) return VOCALI_ACCENTATE[c];
    return LETTERE_SEMPICI[c] || null;
  }

  /**
   * Analizza `parola` e restituisce l'elenco dei gruppi ortografici.
   *
   * Ogni gruppo: { inizio, lunghezza, grafemi, suoni, gruppo, nota }
   *   suoni:    [{ id, lettere: [indici *dentro* il gruppo] }]
   *             `id` null = lettera muta (H, I di CIA/GIA/SCIA, seconda
   *             di una doppia già suonata).
   *   gruppo:   nome del gruppo ortografico ("ch", "gli", "sci", ...).
   *
   * Si legge la parola da sinistra a destra e si decide *una volta sola*:
   * le regole non si sovrappongono, quindi «chiesa» non può produrre due
   * suoni per la C.
   */
  function analizzaParola(parola, opzioni) {
    const opts = opzioni || {};
    const w = normalizza(parola);
    const chiave = chiaveLessico(w);
    const lessico = Object.assign({}, LESSICO[chiave] || {}, opts.trascrizione || {});
    const gruppi = [];
    const n = w.length;

    const push = (inizio, lunghezza, gruppo, suoni, nota) => {
      gruppi.push({
        inizio,
        lunghezza,
        grafemi: w.slice(inizio, inizio + lunghezza),
        suoni,
        gruppo: gruppo || null,
        nota: nota || null
      });
    };

    /* Un suono, con le lettere del gruppo che lo producono. */
    const uno = (id, lettere, muta) => ({ id: muta ? null : id, lettere: lettere || [0] });

    let i = 0;
    while (i < n) {
      const c = w[i];
      const c1 = w[i + 1];
      const c2 = w[i + 2];
      const c3 = w[i + 3];

      /* --- spazi e apostrofi: separano, non suonano --- */
      if (c === " " || c === "'" || c === "-") { i++; continue; }

      /* --- H: muta, salvo quando forma CH/GH (gestite sotto) --- */
      if (c === "h") { push(i, 1, "h", [uno(null, [0], true)], "muta"); i++; continue; }

      /* --- consonanti semplici: B D F L M N P R T V. Un segno, un suono,
             senza contesto: la M di MARE è /m/ e basta. --- */
      if (CONSONANTI_SEMPICI[c]) {
        push(i, 1, null, [uno(CONSONANTI_SEMPICI[c], [0])]);
        i += 1;
        continue;
      }

      /* --- GLI palatale: ʎ. Diventa /ɡli/ se seguito da consonante
             (GLICINE, GLITTER) o se la parola è fra le eccezioni. --- */
      if (c === "g" && c1 === "l" && c2 === "i") {
        const dopo = w[i + 3];
        const duro = ECCEZIONI_GLI.has(chiave) || (dopo && !isVocale(dopo));
        if (!duro) {
          push(i, 3, "gli", [uno("gli", [0, 1, 2])], "gruppo palatale");
          i += 3;
          continue;
        }
        push(i, 1, null, [uno("g", [0])]);
        push(i + 1, 1, null, [uno("l", [0])]);
        push(i + 2, 1, null, [uno("i", [0])]);
        i += 3;
        continue;
      }

      /* --- GN: ɲ (GNOMO, BAGNO, RAGNO) --- */
      if (c === "g" && c1 === "n") {
        push(i, 2, "gn", [uno("gn", [0, 1])]);
        i += 2;
        continue;
      }

      /* --- SC davanti a E/I: ʃ. SCI + vocale = ʃ + vocale (I muta). --- */
      if (c === "s" && c1 === "c" && (c2 === "e" || c2 === "i")) {
        if (c2 === "i" && c3 && isVocale(c3)) {
          push(i, 3, "sci", [uno("sc_dolce", [0, 1])], "I soltanto ortografica");
          i += 3;
          continue;
        }
        if (c2 === "i") {
          /* SCI isolata: /ʃi/, la I è vocale vera */
          push(i, 2, "sc", [uno("sc_dolce", [0, 1])]);
          push(i + 2, 1, null, [uno("i", [0])]);
          i += 3;
          continue;
        }
        push(i, 2, "sc", [uno("sc_dolce", [0, 1])]);
        i += 2;
        continue;
      }

      /* --- SCE/SCI già gestite; SC altrove = /s/ + /k/ (SCALA) --- */
      if (c === "s" && c1 === "c") {
        push(i, 1, null, [uno("s", [0])]);
        push(i + 1, 1, null, [uno("k", [0])]);
        i += 2;
        continue;
      }

      /* --- CH + E/I = /k/ con H muta. CH + I + vocale = /k/ + /j/. --- */
      if (c === "c" && c1 === "h" && (c2 === "e" || c2 === "i")) {
        push(i, 2, "ch", [uno("k", [0])], "H muta");
        i += 2;
        if (c2 === "i" && w[i + 1] && isVocale(w[i + 1])) {
          push(i, 1, null, [uno("j", [0])], "I semiconsonantica");
          i += 1;
        }
        continue;
      }

      /* --- GH + E/I = /ɡ/ con H muta. GH + I + vocale = /ɡ/ + /j/. --- */
      if (c === "g" && c1 === "h" && (c2 === "e" || c2 === "i")) {
        push(i, 2, "gh", [uno("g", [0])], "H muta");
        i += 2;
        if (c2 === "i" && w[i + 1] && isVocale(w[i + 1])) {
          push(i, 1, null, [uno("j", [0])], "I semiconsonantica");
          i += 1;
        }
        continue;
      }

      /* --- CQ: due lettere, un solo /k/ rafforzato (ACQUA /ˈakkwa/).
             Va letto PRIMA della C, altrimenti il bambino sentirebbe due
             scoppi: la doppia è un suono solo, più lungo. --- */
      if (c === "c" && c1 === "q") {
        const g = { inizio: i, lunghezza: 2, grafemi: "cq", suoni: [uno("k", [0])],
          gruppo: "cq", nota: "occlusiva rafforzata", doppia: true };
        gruppi.push(g);
        i += 2;
        continue;
      }

      /* --- doppia di C e di G: «cc» e «gg» sono UN suono ---
             GHIACCIO /ˈɡjattʃo/, MAGGIO /ˈmaddʒo/, AGGUATO /aɡˈɡwato/.
             Il suono lo decide il secondo C (dolce davanti a E/I), la I
             davanti a vocale è ortografica e viene consumata qui: senza
             questo ramo «ghiaccio» darebbe /k/ + /tʃ/ e il bambino
             sentirebbe due scoppi per una sola doppia. --- */
      if ((c === "c" || c === "g") && c1 === c) {
        const dolce = c2 === "e" || c2 === "i";
        const conI = c2 === "i" && c3 && isVocale(c3);
        const lung = conI ? 3 : 2;
        const id = dolce ? (c === "c" ? "c_dolce" : "g_dolce") : (c === "c" ? "k" : "g");
        push(i, lung, c + c, [uno(id, [0])], "doppia: un suono solo");
        gruppi[gruppi.length - 1].doppia = true;
        i += lung;
        continue;
      }

      /* --- C dolce davanti a E, e davanti a I + vocale (I muta) --- */
      if (c === "c") {
        if (c1 === "i" && c2 && isVocale(c2)) {
          push(i, 2, "ci", [uno("c_dolce", [0])], "I soltanto ortografica");
          i += 2;
          continue;
        }
        if (c1 === "e" || c1 === "i") {
          push(i, 1, null, [uno("c_dolce", [0])]);
          i += 1;
          continue;
        }
        push(i, 1, null, [uno("k", [0])]);
        i += 1;
        continue;
      }

      /* --- G dolce davanti a E, e davanti a I + vocale (I muta) --- */
      if (c === "g") {
        if (c1 === "i" && c2 && isVocale(c2)) {
          push(i, 2, "gi", [uno("g_dolce", [0])], "I soltanto ortografica");
          i += 2;
          continue;
        }
        if (c1 === "e" || c1 === "i") {
          push(i, 1, null, [uno("g_dolce", [0])]);
          i += 1;
          continue;
        }
        push(i, 1, null, [uno("g", [0])]);
        i += 1;
        continue;
      }

      /* --- Q: QU + vocale = /k/ + /w/ (QUADRO, ACQUA) --- */
      if (c === "q") {
        push(i, 1, null, [uno("k", [0])]);
        i += 1;
        continue;
      }

      /* --- S: sorda o sonora. Decide il lessico; altrimenti /s/ --- */
      if (c === "s") {
        let id = lessico[i];
        let ambiguo = false;
        if (!id) {
          /* Ripiego dichiarato: la S intervocalica è spesso sonora, ma non
             sempre (CASA /ˈkaza/ e CASA /ˈkasa/ convivono nella penisola).
             Senza lessico si sceglie la sorda, che è la più frequente. */
          id = "s";
          ambiguo = true;
        }
        push(i, 1, null, [uno(id, [0])], ambiguo ? "S di ripiego" : "S dal lessico");
        i += 1;
        continue;
      }

      /* --- Z: affricata sorda /ts/ o sonora /dz/. Decide il lessico. --- */
      if (c === "z") {
        let id = lessico[i];
        let ambiguo = false;
        if (!id) {
          id = "z_sorda_affricata";
          ambiguo = true;
        }
        push(i, 1, null, [uno(id, [0])], ambiguo ? "Z di ripiego" : "Z dal lessico");
        i += 1;
        continue;
      }

      /* --- vocali: A I U semplici; E O aperte o chiuse --- */
      if (isVocale(c) || VOCALI_ACCENTATE[c]) {
        /* I e U davanti a un'altra vocale sono semiconsonanti: PIANO,
           FIORE, BUONO, AIUTO. Non vale per la I di CIA/GIA/SCIA, che è
           già stata consumata dal gruppo. */
        if (c === "i" && c1 && isVocale(c1)) {
          push(i, 1, null, [uno("j", [0])], "I semiconsonantica");
          i += 1;
          continue;
        }
        if (c === "u" && c1 && isVocale(c1)) {
          push(i, 1, null, [uno("w", [0])], "U semiconsonantica");
          i += 1;
          continue;
        }
        let id = fonemaDi(c);
        let nota = null;
        if (c === "e" || c === "o") {
          const scelto = lessico[i];
          if (scelto) id = scelto;
          else {
            /* Ripiego dichiarato: E e O chiuse. La parola fuori lessico non
               ha una trascrizione, quindi non si può sapere se la vocale è
               aperta: il suono si dà, ma marcato `ambiguo`, e il report
               elenca queste parole invece di fingere che sia sempre giusto. */
            id = c;
            nota = "vocale di ripiego (chiusa)";
          }
        }
        push(i, 1, null, [uno(id, [0])], nota);
        i += 1;
        continue;
      }

      /* --- qualunque altro carattere: si salta, non si inventa un suono --- */
      i += 1;
    }

    /* --- doppie: due lettere, un solo suono ---
       «GATTO» non è /t/ due volte: è un /t/ rafforzato. La grafia resta
       di due lettere (le caselle sono due), ma il suono è uno. Si annota
       `doppia` sul primo e si azzera il secondo, così nessuna attività
       può riprodurre il clip due volte per una sola parola. */
    for (let k = 0; k < gruppi.length; k++) {
      const g = gruppi[k];
      const succ = gruppi[k + 1];
      if (!g || !succ || g.lunghezza !== 1 || succ.lunghezza !== 1) continue;
      if (g.grafemi !== succ.grafemi) continue;
      if (!g.suoni[0] || !g.suoni[0].id) continue;
      if (g.suoni[0].id !== succ.suoni[0].id) continue;
      /* vocali lunghe e consonanti doppie: un solo fonema */
      g.doppia = true;
      succ.doppia = true;
      succ.suoni = succ.suoni.map(s => ({ id: null, lettere: s.lettere }));
      succ.nota = "seconda di una doppia: il suono è già nel primo";
    }

    return gruppi;
  }

  /* ------------------------------------------------------------------
     4. CONSULTAZIONE — dal grafema al fonema, sempre contestualizzato
     ------------------------------------------------------------------ */

  /** Elenco piatto dei fonemi di una parola, senza le lettere mute.
      Ogni voce: { id, file, ipa, inizio, grafemi, doppia, ambiguo } */
  function fonemiPerParola(parola, opzioni) {
    const gruppi = analizzaParola(parola, opzioni);
    const out = [];
    for (const g of gruppi) {
      for (const s of g.suoni) {
        if (!s.id) continue;
        out.push({
          id: s.id,
          file: fileFonema(s.id),
          ipa: FONEMI[s.id] ? FONEMI[s.id].ipa : null,
          tipo: FONEMI[s.id] ? FONEMI[s.id].tipo : null,
          inizio: g.inizio,
          grafemi: g.grafemi,
          gruppo: g.gruppo,
          doppia: !!g.doppia,
          ambiguo: !!(g.nota && /ripiego/.test(g.nota))
        });
      }
    }
    return out;
  }

  function fileFonema(id) {
    const f = FONEMI[id];
    return f ? CARTELLA + f.file : null;
  }

  /**
   * Fonema della lettera `lettera` dentro `parola`, alla posizione
   * `posizione` (indice della lettera nella parola).
   *
   * Senza posizione si cerca la prima occorrenza della lettera che
   * produce un suono: è il caso del tap sulla tessera, quando la casella
   * non è ancora stata scelta. Con la posizione si risponde esattamente
   * per quella lettera, anche quando fa parte di un gruppo (la C di CENA
   * dà /tʃ/, la C di CASA dà /k/).
   *
   * Ritorna { fonema, file, ipa, gruppo, muta, ambiguo, parola, lettera }.
   * `fonema` è null solo quando la lettera è muta (H, I di CIA): il
   * chiamante non deve ripiegare sul nome della lettera, deve tacere.
   */
  /** Suono di una lettera da sola, senza una parola che faccia da contesto.
      Vale per le tessere delle vocali e per i distrattori che non stanno
      nella parola da comporre: ogni tessera deve farsi sentire. */
  function fonemaIsolato(L) {
    const semplice = fonemaDi(L);
    if (semplice) return { fonema: semplice, file: fileFonema(semplice), muta: false, ambiguo: false };
    /* E e O isolate non hanno un lessico che dica se sono aperte: si sceglie
       la chiusa e la si dichiara ambigua, con la stessa regola dell'analisi
       della parola. Le cinque vocali del viaggio passano di qui. */
    const scelte = { e: "e", o: "o", c: "k", g: "g", s: "s",
      z: "z_sorda_affricata", h: null };
    if (L in scelte) {
      return {
        fonema: scelte[L], file: fileFonema(scelte[L]),
        muta: scelte[L] === null, ambiguo: L !== "h"
      };
    }
    return { fonema: null, file: null, muta: false, ambiguo: false };
  }

  function fonemaPerLettera(lettera, parola, posizione) {
    const L = normalizza(lettera).slice(0, 1);
    const w = normalizza(parola);
    const base = { lettera: L, parola: w, fonema: null, file: null, ipa: null,
      gruppo: null, muta: false, ambiguo: false };

    /* Lettera isolata, nessuna parola: è il caso di una tessera in un
       esercizio che non compone una parola. Valgono le associazioni
       semplici; per C, G, S, Z si sceglie il suono non marcato e lo si
       dichiara ambiguo (non si finge che sia l'unico). */
    if (!w) {
      const iso = fonemaIsolato(L);
      if (!iso.fonema && !iso.muta) return base;
      return Object.assign(base, iso);
    }

    const gruppi = analizzaParola(w);
    const pos = (typeof posizione === "number" && posizione >= 0) ? posizione : null;

    /* 1. la lettera sta dentro un gruppo: si risponde per quella lettera */
    if (pos !== null) {
      for (const g of gruppi) {
        if (pos < g.inizio || pos >= g.inizio + g.lunghezza) continue;
        const off = pos - g.inizio;
        const s = g.suoni.find(x => x.lettere.includes(off));
        const c = w[pos];
        if (!s || !s.id) {
          return Object.assign(base, {
            muta: true, gruppo: g.gruppo,
            nota: g.nota || "lettera muta nel gruppo"
          });
        }
        /* la lettera appartiene al gruppo ma il suono è di un'altra
           lettera (la C di SCIA suona già nella S di SCI): muta */
        if (!s.lettere.includes(off)) return Object.assign(base, { muta: true, gruppo: g.gruppo });
        return Object.assign(base, {
          fonema: s.id, file: fileFonema(s.id),
          ipa: FONEMI[s.id] ? FONEMI[s.id].ipa : null,
          gruppo: g.gruppo, muta: false,
          ambiguo: !!(g.nota && /ripiego/.test(g.nota)),
          nota: g.nota
        });
      }
      return base;
    }

    /* 2. nessuna posizione: prima occorrenza della lettera che suona */
    for (const g of gruppi) {
      const off = g.grafemi.indexOf(L);
      if (off < 0) continue;
      const s = g.suoni.find(x => x.lettere.includes(off));
      if (s && s.id) {
        return Object.assign(base, {
          fonema: s.id, file: fileFonema(s.id),
          ipa: FONEMI[s.id] ? FONEMI[s.id].ipa : null,
          gruppo: g.gruppo, ambiguo: !!(g.nota && /ripiego/.test(g.nota))
        });
      }
    }
    /* 3. la lettera c'è ma è sempre muta (H) */
    if (w.includes(L)) return Object.assign(base, { muta: true });
    /* 4. la lettera non è nella parola: è un distrattore. Si legge da sola,
       con la regola della lettera isolata: una tessera sbagliata non deve
       restare muta, altrimenti diventa un suggerimento. */
    const iso = fonemaIsolato(L);
    if (iso.fonema) {
      return Object.assign(base, { fonema: iso.fonema, file: iso.file, ambiguo: iso.ambiguo });
    }
    return base;
  }

  /* ------------------------------------------------------------------
     4b. SILLABE AMBIGUE — il suono che hanno dentro la parola

     SA, SO, SI e ZIO non hanno un suono solo: SA di SALE è /sa/, SA di
     CASA è /za/; SO di SOLE è /so/, SO di NASO è /zo/; SI di SIRENA è
     /si/, SI di SUSINA è /zi/; ZIO di NEGOZIO è /tsjo/, ZIO (il parente)
     è /dzjo/. La chiave dice quale variante usare; senza contesto una
     sillaba ambigua resta «ambiguo» e non si inventa un suono.
     ------------------------------------------------------------------ */
  const SILLABE_AMBIGUE = {
    SA: { base: "sa", s: "sa", z_sonora_fricativa: "za" },
    SO: { base: "so", s: "so", z_sonora_fricativa: "zo" },
    SI: { base: "si", s: "si", z_sonora_fricativa: "zi" },
    ZIO: { base: "tsjo", z_sorda_affricata: "tsjo", z_sonora_affricata: "dzjo" }
  };

  /**
   * Chiave fonetica di `sillaba` dentro `parola`.
   * Per le sillabe non ambigue ritorna la sillaba in minuscolo; per le
   * ambigue ritorna la variante (za, zo, zi, dzjo, tsjo, …) oppure
   * «ambiguo» se manca il contesto o la parola non si trova.
   */
  function pronunciaSillaba(sillaba, parola, posizione) {
    const S = String(sillaba == null ? "" : sillaba).trim().toUpperCase();
    if (!S) return "ambiguo";
    const regola = SILLABE_AMBIGUE[S];
    if (!regola) return S.toLowerCase();
    if (!parola) return "ambiguo";
    const w = normalizza(parola);
    const idx = w.indexOf(S.toLowerCase());
    if (idx < 0) return "ambiguo";
    let r = fonemaPerLettera(S[0].toLowerCase(), w, idx);
    /* una doppia (GRASSO, FLUSSO): il suono sta nella prima delle due */
    if (r && r.muta && idx > 0 && w[idx - 1] === w[idx]) {
      r = fonemaPerLettera(w[idx - 1], w, idx - 1);
    }
    if (!r || !r.fonema) return "ambiguo";
    return regola[r.fonema] || "ambiguo";
  }

  /* ------------------------------------------------------------------
     5. GESTORE AUDIO — un solo posto che riproduce i fonemi

     Non usa la Web Speech API per le lettere: se il file manca lo dice
     (`errore`), non ripiega sul nome della lettera. Il nome è esattamente
     quello che il bambino non deve sentire.
     ------------------------------------------------------------------ */

  /**
   * Crea il gestore. `opzioni`:
   *   stopOther()  ferma l'audio dell'app (file e sintesi) prima di suonare
   *   volume()     volume corrente 0..1
   *   base         prefisso dei file (default "audio/fonemi/")
   *   intervallo   pausa fra due fonemi in sequenza, secondi (default 0.28)
   *   log(msg)     diagnostica degli errori
   *   creaAudio    sostituibile nei test (default: new Audio())
   */
  function creaGestoreAudio(opzioni) {
    const o = opzioni || {};
    const cache = new Map();
    let corrente = null;
    let fermato = false;
    /* la sequenza in corso: `stopPhoneme()` la annulla a metà, così toccare
       un'altra tessera non lascia in coda i suoni della parola precedente */
    let sequenzaCorrente = null;

    const base = o.base || CARTELLA;
    const log = o.log || (() => {});
    const creaAudio = o.creaAudio || (file => new Audio(file));
    /* L'intervallo può essere un numero o una funzione. L'app passa una
       funzione che legge le impostazioni a ogni ascolto: così il cursore
       «Pausa fra i suoni» ha effetto subito, senza ricreare il gestore. */
    const intervalloBase = o.intervallo;
    const intervallo = () => typeof intervalloBase === "function"
      ? intervalloBase()
      : (typeof intervalloBase === "number" ? intervalloBase : 0.28);

    function percorso(id) {
      const f = FONEMI[id];
      return f ? base + f.file : null;
    }

    function ferma() {
      fermato = true;
      if (corrente) {
        try { corrente.pause(); } catch (e) { /* già fermo */ }
        try { corrente.currentTime = 0; } catch (e) { /* non ancora caricato */ }
        corrente = null;
      }
      if (o.stopOther) { try { o.stopOther(); } catch (e) { /* ignora */ } }
    }

    /**
     * Riproduce un fonema. Ritorna una Promise risolta a fine suono
     * (true) oppure a suono non riprodotto (false): non lancia mai, così
     * un file mancante non può bloccare un esercizio.
     */
    function playPhoneme(id, opts) {
      const opz = opts || {};
      const file = percorso(id);
      if (!file) {
        log(`fonema sconosciuto: ${id}`);
        return Promise.resolve(false);
      }
      if (!opz.queue && !opz.sovrapponi) ferma();
      const mioStato = { annullato: false };
      if (!opz.sovrapponi) fermato = false;
      return new Promise(resolve => {
        let a;
        try { a = creaAudio(file); } catch (e) {
          log(`impossibile aprire ${file}`);
          return resolve(false);
        }
        corrente = a;
        a.preload = "auto";
        if (typeof o.volume === "function") {
          const v = o.volume();
          if (typeof v === "number") a.volume = Math.max(0, Math.min(1, v));
        }
        let finito = false;
        const fine = ok => {
          if (finito) return;
          finito = true;
          if (corrente === a) corrente = null;
          resolve(ok);
        };
        a.onended = () => fine(true);
        a.onerror = () => { log(`file del fonema assente o illeggibile: ${file}`); fine(false); };
        try {
          const p = a.play();
          /* Un play() rifiutato non è un file guasto: è il browser che nega
             l'autoplay senza un gesto dell'utente (prima apertura, test
             automatici). Il file vero e proprio lo segnala `onerror`, che
             sopra resta la diagnostica dei casi importanti. */
          if (p && p.catch) p.catch(() => fine(false));
        } catch (e) {
          log(`riproduzione non disponibile: ${file}`);
          fine(false);
        }
      });
    }

    /**
     * Riproduce il fonema di una lettera nel contesto della parola.
     * `contesto` = { parola, posizione }.
     * Ritorna { fonema, file, muta, ... } con in più `riprodotto` (bool).
     */
    function playLetter(lettera, contesto) {
      const ctx = contesto || {};
      const esito = fonemaPerLettera(lettera, ctx.parola, ctx.posizione);
      if (!esito.fonema) {
        /* lettera muta: si tace, non si dice il nome */
        return Promise.resolve(Object.assign({ riprodotto: false }, esito));
      }
      return playPhoneme(esito.fonema, ctx).then(ok =>
        Object.assign({ riprodotto: ok }, esito));
    }

    /** Riproduce in successione i suoni di una parola, con pausa. */
    function playPhonemeSequence(parola, opts) {
      const opz = opts || {};
      const lista = fonemiPerParola(parola, opz.trascrizione ? { trascrizione: opz.trascrizione } : undefined);
      const pausa = (typeof opz.intervallo === "number" ? opz.intervallo : intervallo()) * 1000;
      stopPhoneme();
      const mio = { annullato: false };
      sequenzaCorrente = mio;
      let i = 0;
      return new Promise(resolve => {
        if (!lista.length) return resolve(false);
        const next = () => {
          if (mio.annullato) return resolve(false);
          if (i >= lista.length) return resolve(true);
          const f = lista[i++];
          playPhoneme(f.id, { queue: true, sovrapponi: true }).then(ok => {
            if (mio.annullato) return resolve(false);
            if (!ok) return resolve(false);
            if (i >= lista.length) return resolve(true);
            setTimeout(next, pausa);
          });
        };
        next();
      });
    }

    function stopPhoneme() {
      if (sequenzaCorrente) sequenzaCorrente.annullato = true;
      sequenzaCorrente = null;
      ferma();
    }

    /** Precarga i file (evita il ritardo al primo tocco). */
    function preloadPhonemes(ids) {
      const lista = ids && ids.length ? ids : ID_FONEMI;
      const fatti = [];
      for (const id of lista) {
        const file = percorso(id);
        if (!file) { log(`fonema sconosciuto: ${id}`); continue; }
        if (cache.has(file)) continue;
        try {
          const a = creaAudio(file);
          a.preload = "auto";
          /* in alcuni browser il caricamento parte solo con load() */
          if (typeof a.load === "function") { try { a.load(); } catch (e) { /* ignora */ } }
          cache.set(file, a);
          fatti.push(id);
        } catch (e) {
          log(`precaricamento fallito: ${file}`);
        }
      }
      return fatti;
    }

    /**
     * Verifica che la libreria sia completa e coerente.
     * `opzioni.esiste(file)` → bool (in Node si passa fs.existsSync; nel
     * browser si può passare una funzione che interroga un indice).
     * Ritorna { ok, mancanti: [id], senzaFile: [id], problemi: [testo] }.
     */
    function validatePhonemeLibrary(opzioni) {
      const opz = opzioni || {};
      const mancanti = [];
      const problemi = [];
      for (const id of ID_FONEMI) {
        const f = FONEMI[id];
        if (!f || !f.file) { mancanti.push(id); continue; }
        if (opz.esiste && !opz.esiste(percorso(id))) {
          mancanti.push(id);
          problemi.push(`file mancante per /${f.ipa}/: ${percorso(id)}`);
        }
        if (!f.ipa) problemi.push(`fonema ${id}: simbolo IPA assente`);
      }
      /* i nomi dei file devono essere portabili su Windows */
      const visti = new Set();
      for (const id of ID_FONEMI) {
        const nome = FONEMI[id].file.toLowerCase();
        if (visti.has(nome)) problemi.push(`nome file duplicato: ${nome}`);
        visti.add(nome);
      }
      return { ok: mancanti.length === 0 && problemi.length === 0, mancanti, problemi };
    }

    return {
      getPhonemeForLetter: fonemaPerLettera,
      getPhonemesForWord: fonemiPerParola,
      playPhoneme,
      playLetter,
      playPhonemeSequence,
      stopPhoneme,
      preloadPhonemes,
      validatePhonemeLibrary,
      /* utilità */
      percorso,
      intervallo: () => intervallo(),
      fermaTutto: stopPhoneme
    };
  }

  return {
    CARTELLA,
    FONEMI,
    ID_FONEMI,
    LETTERE_SEMPICI,
    LESSICO,
    ECCEZIONI_GLI,
    normalizza,
    analizzaParola,
    fonemiPerParola,
    fonemaPerLettera,
    pronunciaSillaba,
    SILLABE_AMBIGUE,
    fileFonema,
    creaGestoreAudio
  };
});

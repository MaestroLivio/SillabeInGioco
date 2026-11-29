"use strict";

/* ------------------------------------------------------------------
   1. DATI — 40 livelli, tutti con frase diversa
   ------------------------------------------------------------------ */
/* I cinque percorsi, in ordine di difficoltà. Il primo — «La prima parola» —
   non è in questo elenco: vive in una sezione a parte con una sua numerazione
   (vedi 1d), perché prima della frase si lavora sulla sillaba. Questi quattro
   sono i percorsi delle frasi, livelli 1-40. */
const GROUP_TITLES = [
  "La prima frase",
  "Frasi semplici",
  "Frasi che si uniscono",
  "Frasi che si intrecciano"
];
const GROUP_BADGES = ["La prima frase · guidata", "Frasi semplici", "Frasi che si uniscono", "Frasi che si intrecciano"];
const GROUP_EMOJI = ["🌱", "🌿", "🌳", "🏔️"];

/* parts: [etichetta, sillabe, numero di slot pre-compilati]
   emo: personaggi/oggetti disegnati nell'illustrazione
   conn: parola del connettore tra le due parti (solo coordinate/complesse) */
const RAW = [
  /* --- 1-10 · guidati: soggetto + verbo + oggetto --- */
  { mode:"simple", guided:true, conn:null, emo:["🐱","🥛"],      parts:[["FRASE 1",["il","gat","to","be","ve","il","lat","te"],4]] },
  { mode:"simple", guided:true, conn:null, emo:["👩","🍽️"],      parts:[["FRASE 1",["la","mam","ma","la","va","i","piat","ti"],4]] },
  { mode:"simple", guided:true, conn:null, emo:["🐶","🦴"],      parts:[["FRASE 1",["il","ca","ne","man","gia","l'os","so"],4]] },
  { mode:"simple", guided:true, conn:null, emo:["🧒","🚪"],      parts:[["FRASE 1",["il","bim","bo","a","pre","la","por","ta"],4]] },
  { mode:"simple", guided:true, conn:null, emo:["👵","🍰"],      parts:[["FRASE 1",["la","non","na","cu","ci","na","la","tor","ta"],5]] },
  { mode:"simple", guided:true, conn:null, emo:["☀️","🌾"],      parts:[["FRASE 1",["il","so","le","scal","da","i","pra","ti"],4]] },
  { mode:"simple", guided:true, conn:null, emo:["🐸","🌊"],      parts:[["FRASE 1",["la","ra","na","sal","ta","nel","la","go"],4]] },
  { mode:"simple", guided:true, conn:null, emo:["🐟","🌊"],      parts:[["FRASE 1",["il","pe","sce","nuo","ta","nel","ma","re"],4]] },
  { mode:"simple", guided:true, conn:null, emo:["🐱","🛏️"],      parts:[["FRASE 1",["il","gat","to","dor","me","sul","let","to"],4]] },
  { mode:"simple", guided:true, conn:null, emo:["👩","📖"],      parts:[["FRASE 1",["la","mam","ma","leg","ge","un","li","bro"],4]] },

  /* --- 11-20 · frasi semplici complete --- */
  { mode:"simple", guided:false, conn:null, emo:["🐶","⚽"],     parts:[["FRASE 1",["il","ca","ne","gio","ca","con","la","pal","la"],0]] },
  { mode:"simple", guided:false, conn:null, emo:["👧","🌸"],     parts:[["FRASE 1",["la","bam","bi","na","di","se","gna","un","fio","re"],0]] },
  { mode:"simple", guided:false, conn:null, emo:["👨","🚗"],     parts:[["FRASE 1",["il","pa","pà","gui","da","la","mac","chi","na","ros","sa"],0]] },
  { mode:"simple", guided:false, conn:null, emo:["🧒","⚽"],     parts:[["FRASE 1",["i","bam","bi","ni","gio","ca","no","nel","cor","ti","le"],0]] },
  { mode:"simple", guided:false, conn:null, emo:["👩‍🏫","📝"],   parts:[["FRASE 1",["la","ma","e","stra","scri","ve","al","la","la","va","gna"],0]] },
  { mode:"simple", guided:false, conn:null, emo:["🐱","🐭"],     parts:[["FRASE 1",["il","gat","to","in","se","gue","il","to","po","li","no"],0]] },
  { mode:"simple", guided:false, conn:null, emo:["👨‍🌾","🍎"],   parts:[["FRASE 1",["il","con","ta","di","no","rac","co","glie","le","me","le"],0]] },
  { mode:"simple", guided:false, conn:null, emo:["🌧️","🌷"],    parts:[["FRASE 1",["la","piog","gia","ba","gna","i","fio","ri","del","giar","di","no"],0]] },
  { mode:"simple", guided:false, conn:null, emo:["🚂","🏛️"],    parts:[["FRASE 1",["il","tre","no","ar","ri","va","al","la","sta","zio","ne"],0]] },
  { mode:"simple", guided:false, conn:null, emo:["🦋","🌼"],     parts:[["FRASE 1",["la","far","fal","la","vo","la","so","pra","il","pra","to"],0]] },

  /* --- 21-30 · coordinate --- */
  { mode:"coordinated", guided:false, conn:"e", emo:["🐱","🐶"],  parts:[["FRASE 1",["il","gat","to","dor","me"],0],["FRASE 2",["il","ca","ne","ab","ba","ia"],0]] },
  { mode:"coordinated", guided:false, conn:"e", emo:["👩","👨"],  parts:[["FRASE 1",["la","mam","ma","cu","ci","na"],0],["FRASE 2",["il","pa","pà","ap","pa","rec","chia"],0]] },
  { mode:"coordinated", guided:false, conn:"ma", emo:["🌧️","🧒"], parts:[["FRASE 1",["pio","ve","for","te"],0],["FRASE 2",["il","bam","bi","no","e","sce"],0]] },
  { mode:"coordinated", guided:false, conn:"e", emo:["🐭","🐱"],  parts:[["FRASE 1",["il","to","po","cor","re"],0],["FRASE 2",["il","gat","to","lo","in","se","gue"],0]] },
  { mode:"coordinated", guided:false, conn:"e", emo:["🌙","⭐"],  parts:[["FRASE 1",["la","lu","na","sor","ge"],0],["FRASE 2",["le","stel","le","bril","la","no"],0]] },
  { mode:"coordinated", guided:false, conn:"poi", emo:["🌬️","🌧️"], parts:[["FRASE 1",["il","ven","to","sof","fia"],0],["FRASE 2",["ar","ri","va","la","piog","gia"],0]] },
  { mode:"coordinated", guided:false, conn:"e", emo:["🧒","👩"],  parts:[["FRASE 1",["il","bim","bo","ri","de"],0],["FRASE 2",["la","mam","ma","sor","ri","de"],0]] },
  { mode:"coordinated", guided:false, conn:"ma", emo:["🍞","🍲"], parts:[["FRASE 1",["il","pa","ne","è","pron","to"],0],["FRASE 2",["la","zup","pa","è","fred","da"],0]] },
  { mode:"coordinated", guided:false, conn:"e", emo:["🐶","⚽"],  parts:[["FRASE 1",["il","ca","ne","sal","ta"],0],["FRASE 2",["la","pal","la","ro","to","la"],0]] },
  { mode:"coordinated", guided:false, conn:"e", emo:["🚢","🕊️"], parts:[["FRASE 1",["la","na","ve","par","te"],0],["FRASE 2",["il","gab","bia","no","vo","la"],0]] },

  /* --- 31-40 · complesse (subordinate) --- */
  { mode:"complex", guided:false, conn:"quando", emo:["🌧️","☂️"], parts:[["PARTE 1",["quan","do","pio","ve"],0],["PARTE 2",["il","bam","bi","no","a","pre","l'om","brel","lo"],0]] },
  { mode:"complex", guided:false, conn:"se", emo:["☀️","🌷"],     parts:[["PARTE 1",["se","il","so","le","splen","de"],0],["PARTE 2",["i","fio","ri","si","a","pro","no"],0]] },
  { mode:"complex", guided:false, conn:"perché", emo:["🥱","🛏️"],  parts:[["PARTE 1",["per","ché","è","tar","di"],0],["PARTE 2",["il","bim","bo","va","a","let","to"],0]] },
  { mode:"complex", guided:false, conn:"dopo", emo:["🏫","🛝"],    parts:[["PARTE 1",["do","po","la","scuo","la"],0],["PARTE 2",["i","bam","bi","ni","gio","ca","no","al","par","co"],0]] },
  { mode:"complex", guided:false, conn:"mentre", emo:["👩","👨"],  parts:[["PARTE 1",["men","tre","la","mam","ma","cu","ci","na"],0],["PARTE 2",["il","pa","pà","leg","ge","il","gior","na","le"],0]] },
  { mode:"complex", guided:false, conn:"quando", emo:["🌷","🐦"],  parts:[["PARTE 1",["quan","do","ar","ri","va","la","pri","ma","ve","ra"],0],["PARTE 2",["gli","uc","cel","li","can","ta","no"],0]] },
  { mode:"complex", guided:false, conn:"se", emo:["💧","🥤"],      parts:[["PARTE 1",["se","be","vi","po","ca","ac","qua"],0],["PARTE 2",["hai","se","te"],0]] },
  { mode:"complex", guided:false, conn:"prima", emo:["🧥","🚪"],   parts:[["PARTE 1",["pri","ma","di","u","sci","re"],0],["PARTE 2",["il","bim","bo","met","te","il","cap","pot","to"],0]] },
  { mode:"complex", guided:false, conn:"quando", emo:["🔔","🏫"],  parts:[["PARTE 1",["quan","do","la","cam","pa","na","suo","na"],0],["PARTE 2",["gli","a","lun","ni","en","tra","no","in","clas","se"],0]] },
  { mode:"complex", guided:false, conn:"poiché", emo:["🎉","🏫"],  parts:[["PARTE 1",["poi","ché","è","fes","ta"],0],["PARTE 2",["la","scuo","la","res","ta","chiu","sa"],0]] }
];

const DISTRACTOR_POOL = ["ba","ci","du","fe","go","lu","ma","no","pe","ri","sa","tu","vo","za","bri","gno","sca","trel","gna","pio","cie","sfo","mi","ru","te","la","ni"];

/* Frase completa di ogni livello, con la spaziatura corretta tra le parole:
   serve per la didascalia, la lettura ad alta voce e la scheda stampata. */
const SENTENCES = [
  "Il gatto beve il latte",
  "La mamma lava i piatti",
  "Il cane mangia l'osso",
  "Il bimbo apre la porta",
  "La nonna cucina la torta",
  "Il sole scalda i prati",
  "La rana salta nel lago",
  "Il pesce nuota nel mare",
  "Il gatto dorme sul letto",
  "La mamma legge un libro",

  "Il cane gioca con la palla",
  "La bambina disegna un fiore",
  "Il papà guida la macchina rossa",
  "I bambini giocano nel cortile",
  "La maestra scrive alla lavagna",
  "Il gatto insegue il topolino",
  "Il contadino raccoglie le mele",
  "La pioggia bagna i fiori del giardino",
  "Il treno arriva alla stazione",
  "La farfalla vola sopra il prato",

  "Il gatto dorme e il cane abbaia",
  "La mamma cucina e il papà apparecchia",
  "Piove forte ma il bambino esce",
  "Il topo corre e il gatto lo insegue",
  "La luna sorge e le stelle brillano",
  "Il vento soffia poi arriva la pioggia",
  "Il bimbo ride e la mamma sorride",
  "Il pane è pronto ma la zuppa è fredda",
  "Il cane salta e la palla rotola",
  "La nave parte e il gabbiano vola",

  "Quando piove il bambino apre l'ombrello",
  "Se il sole splende i fiori si aprono",
  "Perché è tardi il bimbo va a letto",
  "Dopo la scuola i bambini giocano al parco",
  "Mentre la mamma cucina il papà legge il giornale",
  "Quando arriva la primavera gli uccelli cantano",
  "Se bevi poca acqua hai sete",
  "Prima di uscire il bimbo mette il cappotto",
  "Quando la campana suona gli alunni entrano in classe",
  "Poiché è festa la scuola resta chiusa"
];

/* ------------------------------------------------------------------
   0b. CONFINE DI PAROLA

   Le caselle mostrano un suono alla volta, ma la frase è fatta di parole:
   senza un segno, «il gatto dorme» e «ilgatttodorme» si leggono uguali.
   Queste due funzioni dicono dove finisce una parola e comincia la
   successiva, allineando le sillabe al testo della frase.
   ------------------------------------------------------------------ */

/* Testo compatto: minuscolo, senza spazi né apostrofi. «l'om» e «l'ombrello»
   diventano «lom» e «lombrello», così il confronto funziona. */
function compatta(s) {
  return String(s == null ? "" : s).toLowerCase()
    .replace(/[’']/g, "").replace(/\s+/g, "");
}

/**
 * Confini delle parole in una frase di sillabe.
 * Ritorna [{ start, end, parola }] con indici nell'elenco piatto delle
 * sillabe, oppure null se il testo non torna con le sillabe: in quel caso
 * la riga si disegna come prima, senza divisori, invece di rompersi.
 * `connettore` è la congiunzione fra le due frasi: non ha caselle, quindi
 * quando una parola non consuma sillabe e coincide con lei, si salta.
 */
function confiniParole(testo, sillabe, connettore) {
  const chiavi = sillabe.map(compatta);
  const parole = String(testo || "").split(/\s+/).filter(Boolean);
  const conn = compatta(connettore);
  const out = [];
  let i = 0;
  for (const parola of parole) {
    const w = compatta(parola);
    if (!w) continue;
    const inizio = i;
    let acc = "";
    while (i < chiavi.length && w.startsWith(acc + chiavi[i])) { acc += chiavi[i]; i++; }
    if (acc !== w) {
      i = inizio;
      if (conn && w === conn) continue;   // congiunzione fra le due frasi
      return null;
    }
    out.push({ start: inizio, end: i, parola });
  }
  return i === chiavi.length ? out : null;
}

/** Indice della parola che contiene la casella `piatto`, oppure -1. */
function parolaDellaCasella(level, piatto) {
  if (!level.words) return -1;
  for (let k = 0; k < level.words.length; k++) {
    const w = level.words[k];
    if (piatto >= w.start && piatto < w.end) return k;
  }
  return -1;
}

/**
 * Le caselle di una riga raggruppate per parola: per ogni parte un array di
 * gruppi, e ogni gruppo è l'elenco degli indici (dentro la parte) delle
 * caselle di quella parola. Senza confini noti resta un gruppo per parte,
 * cioè la riga senza divisori di prima.
 */
function slotWordGroups(level) {
  const out = [];
  let piatto = 0;
  for (const part of level.parts) {
    const gruppi = [];
    let corrente = null;
    let ultima = -1;
    part.syllables.forEach((syl, i) => {
      const w = parolaDellaCasella(level, piatto + i);
      if (w >= 0 && w !== ultima) { corrente = []; gruppi.push(corrente); ultima = w; }
      if (!corrente) { corrente = []; gruppi.push(corrente); }
      corrente.push(i);
    });
    out.push(gruppi);
    piatto += part.syllables.length;
  }
  return out;
}

const LEVELS = RAW.map((r, i) => {
  const groupIdx = Math.floor(i / 10);
  const syllables = r.parts.reduce((acc, p) => acc.concat(p[1]), []);
  const frase = SENTENCES[i] || syllables.join(" ");
  const lower = syllables.map(s => s.toLowerCase());
  const distractors = shuffleArr(DISTRACTOR_POOL.filter(s => !lower.includes(s))).slice(0, 3);
  return {
    id: i + 1,
    index: i,
    group: groupIdx,
    title: `${i + 1}. ${GROUP_TITLES[groupIdx]}`,
    badge: GROUP_BADGES[groupIdx],
    mode: r.mode,
    guided: r.guided,
    connector: r.conn,
    emo: r.emo,
    parts: r.parts.map(([label, syl, pre]) => ({
      label,
      syllables: syl,
      prefilled: syl.map((_, k) => k < pre)
    })),
    syllables,
    distractors,
    sentence: frase,
    text: frase,
    /* dove finisce una parola: null se il testo non si allinea alle
       sillabe (la riga resta senza divisori, come prima) */
    words: confiniParole(frase, syllables, r.conn)
  };
});

/* ------------------------------------------------------------------
   1b. FORMAZIONE DI PAROLE — 20 parole illustrate

   Due tappe progressive:
     «letters»   → si uniscono le singole lettere (parole corte e regolari)
     «syllables» → si uniscono le sillabe (parole più lunghe)

   `units` sono i pezzi da mettere in ordine, `img` è il numero
   dell'illustrazione (41-60), disegnata senza testo come le altre.
   ------------------------------------------------------------------ */
const WORD_LAB = [
  /* --- tappa 1: lettere --- */
  { word:"ape",   stage:"letters",  units:["a","p","e"],           img:41, emo:["🐝"] },
  { word:"mela",  stage:"letters",  units:["m","e","l","a"],       img:42, emo:["🍎"] },
  { word:"sole",  stage:"letters",  units:["s","o","l","e"],       img:43, emo:["☀️"] },
  { word:"luna",  stage:"letters",  units:["l","u","n","a"],       img:44, emo:["🌙"] },
  { word:"pane",  stage:"letters",  units:["p","a","n","e"],       img:45, emo:["🍞"] },
  { word:"casa",  stage:"letters",  units:["c","a","s","a"],       img:46, emo:["🏠"] },
  { word:"dado",  stage:"letters",  units:["d","a","d","o"],       img:47, emo:["🎲"] },
  { word:"faro",  stage:"letters",  units:["f","a","r","o"],       img:48, emo:["🗼"] },

  /* --- tappa 2: sillabe --- */
  { word:"gatto",    stage:"syllables", units:["gat","to"],         img:49, emo:["🐱"] },
  { word:"cane",     stage:"syllables", units:["ca","ne"],          img:50, emo:["🐶"] },
  { word:"pesce",    stage:"syllables", units:["pe","sce"],         img:51, emo:["🐟"] },
  { word:"rana",     stage:"syllables", units:["ra","na"],          img:52, emo:["🐸"] },
  { word:"topo",     stage:"syllables", units:["to","po"],          img:53, emo:["🐭"] },
  { word:"fiore",    stage:"syllables", units:["fio","re"],         img:54, emo:["🌸"] },
  { word:"palla",    stage:"syllables", units:["pal","la"],         img:55, emo:["⚽"] },
  { word:"treno",    stage:"syllables", units:["tre","no"],         img:56, emo:["🚂"] },
  { word:"nave",     stage:"syllables", units:["na","ve"],          img:57, emo:["🚢"] },
  { word:"libro",    stage:"syllables", units:["li","bro"],         img:58, emo:["📖"] },
  { word:"ombrello", stage:"syllables", units:["om","brel","lo"],   img:59, emo:["☂️"] },
  { word:"campana",  stage:"syllables", units:["cam","pa","na"],    img:60, emo:["🔔"] }
];

/* Distrattori della tappa «lettere»: lettere che non compaiono nella parola. */
const LETTER_POOL = ["a","b","c","d","e","f","g","i","l","m","n","o","p","r","s","t","u","v","z"];

const WORDS = WORD_LAB.map((w, i) => {
  const pool = w.stage === "letters" ? LETTER_POOL : DISTRACTOR_POOL;
  const lower = w.units.map(u => u.toLowerCase());
  return {
    id: i + 1,
    index: i,
    word: w.word,
    stage: w.stage,
    units: w.units,
    img: w.img,
    emo: w.emo,
    // nel laboratorio la parola si ascolta e si guarda: scritta nel titolo
    // si copierebbe lettera per lettera invece di comporla
    title: `${i + 1}. Parola`,
    distractors: shuffleArr(pool.filter(u => !lower.includes(u.toLowerCase()))).slice(0, 3)
  };
});

/* ------------------------------------------------------------------
   1c. SUONI DIFFICILI — 20 esercizi finali

   Ogni voce è una parola che contiene un gruppo ortografico difficile.
   `wrong` sono i gruppi alternativi plausibili: il bambino ascolta la
   parola e sceglie la grafia giusta. Dopo la risposta la scheda del
   suono mostra il gruppo e la parola con il suono evidenziato.
   ------------------------------------------------------------------ */
const SOUND_ITEMS = [
  { sound:"che", word:"formiche", wrong:["ce", "cie", "ge"] },
  { sound:"chi", word:"chitarra", wrong:["ci", "ghi", "gi"] },
  { sound:"ce",  word:"cesto",    wrong:["che", "cie", "ge"] },
  { sound:"ci",  word:"città",    wrong:["chi", "gi", "ciu"] },
  { sound:"cia", word:"camicia",  wrong:["ca", "cha", "ce"] },
  { sound:"cio", word:"ciotola",  wrong:["co", "cho", "ciu"] },
  { sound:"ciu", word:"ciuffo",   wrong:["cu", "chu", "cio"] },
  { sound:"ge",  word:"gelato",   wrong:["ghe", "gi", "ce"] },
  { sound:"gi",  word:"giraffa",  wrong:["ghi", "ge", "chi"] },
  { sound:"ghe", word:"alghe",    wrong:["ge", "ghi", "gue"] },
  { sound:"ghi", word:"ghiaccio", wrong:["gi", "ghe", "chi"] },
  { sound:"gli", word:"aglio",    wrong:["li", "gni", "lli"] },
  { sound:"gn",  word:"bagno",    wrong:["ni", "gni", "gli"] },
  { sound:"gno", word:"ragno",    wrong:["no", "gni", "nio"] },
  { sound:"sci", word:"sciarpa",  wrong:["si", "sce", "ci"] },
  { sound:"sce", word:"pesce",    wrong:["se", "sci", "scie"] },
  { sound:"spr", word:"spremuta", wrong:["sper", "scr", "sp"] },
  { sound:"str", word:"strada",   wrong:["ster", "scr", "stt"] },
  { sound:"squ", word:"squalo",   wrong:["sgu", "cu", "quo"] },
  { sound:"qua", word:"quaderno", wrong:["cua", "gua", "cuo"] }
];

const SOUNDS = SOUND_ITEMS.map((it, i) => ({
  id: i + 1,
  sound: it.sound,
  word: it.word,
  options: shuffleArr([it.sound].concat(it.wrong))
}));

/* ------------------------------------------------------------------
   1d. LA PRIMA PAROLA — percorso sillabico sistematico

   Il percorso che viene *prima* delle frasi: si parte dal fonema, si
   costruisce la sillaba unendo consonante e vocale, e solo alla fine si
   arriva alla parola intera. È il metodo sillabico nell'ordine in cui si
   insegna: vocali → serie di consonanti → digrammi → gruppi difficili →
   prima parola.

   Ha una sua numerazione (12 tappe) e vive fuori dai 40 livelli delle
   frasi: le frasi non si toccano, il contatore dei livelli resta «x / 40».

   `units` è l'inventario della tappa, separato da spazi. Per le serie di
   consonanti è la sillaba intera («ma me mi mo mu»); la consonante e la
   vocale si ricavano dalla sillaba stessa, quindi non si possono
   disallineare. Per le parole la sillabazione è scritta con il trattino
   («ba-gno»): è il dato che decide le caselle, e un errore si vede qui.

   Le tappe sono dichiarate come inventario, non come cento oggetti scritti
   a mano: la progressione è sistematica, e una serie incompleta si nota
   subito nel dato. `scripts/audio/extract.js` legge proprio questi elenchi
   per generare i clip mancanti: aggiungere una sillaba qui basta a far
   esistere il suo suono.

   kind:
     «vowel» → una casella: la vocale sentita, scelta fra le cinque
     «syl»   → due caselle: la consonante e la vocale, unite in una sillaba
     «syl1»  → una casella: un gruppo già formato (che, chi, ce, cia…)
     «word»  → la parola intera, composta con le sue sillabe
   ------------------------------------------------------------------ */
const SYLL_SERIES = [
  { name: "Le vocali", kind: "vowel", units: "a e i o u",
    note: "Ascolta il suono e metti la vocale nella casella." },
  { name: "La M", kind: "syl", units: "ma me mi mo mu",
    note: "Prima la consonante, poi la vocale: la sillaba nasce dall'incontro." },
  { name: "La L e la R", kind: "syl", units: "la le li lo lu ra re ri ro ru",
    note: "Due consonanti che si tengono: il suono continua." },
  { name: "La S e la Z", kind: "syl", units: "sa se si so su za ze zi zo zu",
    note: "La S sibila, la Z pizzica: sono suoni lunghi." },
  { name: "La N e la F", kind: "syl", units: "na ne ni no nu fa fe fi fo fu",
    note: "La N risuona nel naso, la F sfiora i denti." },
  { name: "La V e la P", kind: "syl", units: "va ve vi vo vu pa pe pi po pu",
    note: "La V vibra, la P è uno scoppio corto." },
  { name: "La T e la B", kind: "syl", units: "ta te ti to tu ba be bi bo bu",
    note: "Come P, ma con la voce che vibra." },
  { name: "La D e i suoni duri", kind: "syl", units: "da de di do du ca co cu ga go gu",
    note: "C e G davanti a A, O, U suonano duri." },
  { name: "I digrammi della H", kind: "syl1", units: "che chi ghe ghi",
    note: "Due lettere, un solo suono duro." },
  { name: "I suoni dolci", kind: "syl1", units: "ce ci ge gi cia cio ciu giu",
    note: "C e G davanti a I o E diventano dolci." },
  { name: "I gruppi difficili", kind: "word",
    units: "ba-gno a-glio pe-sce sci-vo-lo for-mi-che chi-tar-ra al-ghe ma-glia",
    note: "GN, GLI e SC dentro una parola vera." },
  { name: "La prima parola", kind: "word",
    units: "pa-ne so-le ca-sa lu-na da-do fa-ro gat-to ca-ne ra-na to-po",
    note: "Adesso le sillabe si uniscono e nasce la parola." }
];

/* Emoji delle parole: sono le stesse figure dei suoni difficili, così il
   bambino ritrova un disegno che conosce già. */
const SYLL_WORD_EMO = {
  bagno: "🛁", aglio: "🧄", pesce: "🐟", scivolo: "🛝",
  formiche: "🐜", chitarra: "🎸", alghe: "🌿", maglia: "👕",
  pane: "🍞", sole: "☀️", casa: "🏠", luna: "🌙", dado: "🎲",
  faro: "🗼", gatto: "🐱", cane: "🐶", rana: "🐸", topo: "🐭"
};

/* Illustrazioni delle parole del percorso sillabico: sono le stesse scene
   del laboratorio «Formazione di parole» (illustrations/NN.png), non nuovi
   disegni. L'emoji resta come riserva se il file non c'è, così una tappa non
   rimane mai senza figura. */
const SYLL_WORD_IMG = {
  bagno: 61, aglio: 62, pesce: 51, scivolo: 63,
  formiche: 64, chitarra: 65, alghe: 66, maglia: 67,
  pane: 45, sole: 43, casa: 46, luna: 44, dado: 47,
  faro: 48, gatto: 49, cane: 50, rana: 52, topo: 53
};

/* Consonanti con cui si costruiscono i distrattori delle caselle: si
   escludono quelle della serie in corso, così la scelta è una scelta. */
const SYLL_CONS_POOL = ["b","c","d","f","g","l","m","n","p","r","s","t","v","z"];

/**
 * Costruisce gli item delle tappe a partire dall'inventario.
 * Per «syl» la sillaba si spezza in consonante + vocale (prima lettera, resto):
 * è la stessa regola per tutte le quindici consonanti, quindi non esiste il
 * caso «serie con la divisione sbagliata».
 */
const SYLL_STEPS = SYLL_SERIES.map((s, stepIdx) => {
  const raw = s.units.split(" ");
  const items = raw.map((u, itemIdx) => {
    if (s.kind === "word") {
      const pieces = u.split("-");
      return {
        key: `${stepIdx}-${itemIdx}`,
        step: stepIdx,
        index: itemIdx,
        kind: s.kind,
        units: pieces,
        say: pieces.join(""),
        title: pieces.join("")
      };
    }
    if (s.kind === "syl") {
      return {
        key: `${stepIdx}-${itemIdx}`,
        step: stepIdx,
        index: itemIdx,
        kind: s.kind,
        units: [u[0], u.slice(1)],
        say: u,
        title: u
      };
    }
    return {
      key: `${stepIdx}-${itemIdx}`,
      step: stepIdx,
      index: itemIdx,
      kind: s.kind,
      units: [u],
      say: u,
      title: u
    };
  });
  return {
    index: stepIdx,
    name: s.name,
    kind: s.kind,
    note: s.note,
    items,
    emoji: s.kind === "word" ? "🔤" : s.kind === "vowel" ? "🔊" : "🧩"
  };
});

/* ------------------------------------------------------------------
   VERIFICHE FRA LE TAPPE
   In fondo a ogni tappa entrano due attività che non sono composizione:
     · «discrimina» — si ascolta una sillaba e la si sceglie fra suoni
       vicini, compresi quelli delle tappe precedenti. È il momento in cui
       la consonante nuova si stacca dalle vecchie.
     · «mix» — una parola vera composta solo con sillabe già imparate:
       l'apprendimento precedente serve, non resta in un cassetto.
   Le parole di raccordo sono scelte a mano, con il loro clip in
   audio/parole: inventarne una a caso insegnerebbe una sillabazione
   sbagliata, che è il danno peggiore per chi sta imparando a leggere.
   ------------------------------------------------------------------ */
const SYLL_MIX_WORDS = {
  1: { say: "mimo", units: ["mi", "mo"], emoji: "🎭" },
  2: { say: "mela", units: ["me", "la"], emoji: "🍎" },
  3: { say: "sole", units: ["so", "le"], emoji: "☀️" },
  4: { say: "naso", units: ["na", "so"], emoji: "👃" },
  5: { say: "vela", units: ["ve", "la"], emoji: "⛵" },
  6: { say: "tela", units: ["te", "la"], emoji: "🖼️" },
  7: { say: "dito", units: ["di", "to"], emoji: "👆" },
  9: { say: "cima", units: ["ci", "ma"], emoji: "⛰️" }
};

/** Sillabe e gruppi già incontrati fino alla tappa indicata (le verifiche
    e le parole di raccordo restano fuori: non insegnano suoni nuovi). */
function syllLearnedSay(stepIdx) {
  const out = [];
  for (let i = 0; i <= stepIdx; i++) {
    const step = SYLL_STEPS[i];
    if (!step || step.kind === "word") continue;
    step.items.forEach(it => {
      if (!it.check && !out.includes(it.say)) out.push(it.say);
    });
  }
  return out;
}

/** Sceglie `n` voci da `pool` a partire da `start`, senza caso: la stessa
    tappa mostra sempre la stessa verifica, anche dopo un riavvio. */
function syllPick(pool, n, start) {
  const out = [];
  if (!pool.length) return out;
  for (let k = 0; out.length < n && k < pool.length * 2; k++) {
    const v = pool[(start + k) % pool.length];
    if (v && !out.includes(v)) out.push(v);
  }
  return out;
}

/** Costruisce la verifica di ascolto di una tappa. */
function makeSyllDiscrimina(stepIdx) {
  const step = SYLL_STEPS[stepIdx];
  const current = step.items.filter(it => !it.check);
  const target = current[stepIdx % current.length];
  const say = target.say;
  const t = say.toLowerCase();
  const candidates = [];

  if (step.kind === "vowel") {
    ["a", "e", "i", "o", "u"].forEach(v => candidates.push(v));
  } else if (step.kind === "word") {
    current.forEach(it => { if (it.say !== say) candidates.push(it.say); });
  } else {
    /* La discriminazione più utile è doppia:
       · stessa vocale, consonante diversa (si sente la consonante);
       · stessa consonante, vocale diversa (si sente la vocale).
       Nella tappa dei digrammi il confronto resta dentro la famiglia; in
       quella dei suoni dolci si aggiunge la coppia CE/CHE, GI/GHI. */
    const prevStep = stepIdx > 0 ? SYLL_STEPS[stepIdx - 1] : null;
    const prevStepItems = prevStep ? prevStep.items.filter(it => !it.check) : [];
    const prevSays = stepIdx > 0 ? syllLearnedSay(stepIdx - 1) : [];
    const crossOld = !!prevStep && (
      (step.kind === "syl" && (prevStep.kind === "syl" || prevStep.kind === "vowel")) ||
      (step.kind === "syl1" && prevStep.kind === "syl1")
    );
    if (crossOld) {
      const old = prevStep.kind === "syl1"
        ? prevStepItems.map(it => it.say)
        : prevSays;
      old.filter(s => s !== say && s.length > 1 && s.slice(-1) === t.slice(-1))
        .slice(prevStep.kind === "syl1" ? 0 : -1, prevStep.kind === "syl1" ? 2 : undefined)
        .forEach(s => candidates.push(s));
    }
    const sameCons = current.find(it => it.say !== say &&
      it.say[0].toLowerCase() === t[0].toLowerCase());
    if (sameCons) candidates.push(sameCons.say);
    current.forEach(it => { if (it.say !== say) candidates.push(it.say); });
    prevSays.forEach(s => { if (s.length > 1) candidates.push(s); });
  }

  const options = [say];
  const maxOpts = step.kind === "vowel" ? 5 : 4;
  candidates.forEach(o => {
    if (o && o !== say && !options.includes(o) && options.length < maxOpts) options.push(o);
  });
  return {
    key: `${stepIdx}-discrimina`,
    step: stepIdx,
    index: -1,
    kind: "discrimina",
    check: true,
    units: [say],
    say,
    title: "Ascolta e scegli",
    group: step.kind === "word" ? "parole" : "syl",
    options: options.map(text => ({ text, correct: text === say }))
  };
}

/** Costruisce la parola di raccordo di una tappa. */
function makeSyllMix(stepIdx, spec) {
  const learned = syllLearnedSay(stepIdx).filter(s => s.length <= 3);
  const distractors = syllPick(learned.filter(s => !spec.units.includes(s)), 2, stepIdx + 1);
  return {
    key: `${stepIdx}-mix`,
    step: stepIdx,
    index: -1,
    kind: "word",
    mix: true,
    check: true,
    units: spec.units.slice(),
    say: spec.say,
    title: spec.say,
    emoji: spec.emoji,
    img: SYLL_WORD_IMG[spec.say] || 0,
    distractors
  };
}

/* Le verifiche si aggiungono DOPO gli esercizi della tappa: la tappa resta
   un blocco unico e la numerazione piatta continua a funzionare. Prima si
   riconosce il suono, poi lo si usa nella parola. */
SYLL_STEPS.forEach((step, stepIdx) => {
  if (stepIdx <= 10) {
    const disc = makeSyllDiscrimina(stepIdx);
    disc.index = step.items.length;
    step.items.push(disc);
  }
  if (SYLL_MIX_WORDS[stepIdx]) {
    const mix = makeSyllMix(stepIdx, SYLL_MIX_WORDS[stepIdx]);
    mix.index = step.items.length;
    step.items.push(mix);
  }
});

/** Tutti gli item, in fila: serve al contatore e al pulsante «continua». */
const SYLL_ITEMS = SYLL_STEPS.flatMap(s => s.items);

/** Tappe che si presentano come una parola da comporre a pezzi. */
const isSyllWordStep = step => step.kind === "word";

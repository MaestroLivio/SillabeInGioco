"use strict";

/* ------------------------------------------------------------------
   5. ILLUSTRAZIONI
   Le scene sono vettoriali (illustrations/NN.svg) e vengono servite come
   PNG dal pacchetto. `illustrationSVG` resta come riserva disegnata al volo
   se un file manca, così un livello non rimane mai senza figura.
   ------------------------------------------------------------------ */
const GROUP_BG = [
  ["#d7f0ff", "#a9dcff"],
  ["#e2f8d9", "#a9e3a0"],
  ["#ffe9cc", "#ffcf9b"],
  ["#e6dcff", "#c2b1f5"]
];

function escapeXML(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/* Illustrazioni "da libro" pre-generate: un disegno per frase, salvato in
   illustrations/. Sono vettoriali (sorgenti .svg) rasterizzate in PNG e
   incluse nel pacchetto, così l'app resta completamente offline.
   Nessuna illustrazione contiene testo: il disegno mostra il significato
   della frase, non la sua scrittura. */
function illustrationFile(level) {
  const num = String(level.id).padStart(2, "0");
  return `illustrations/${num}.png`;
}

/* La stessa figura accompagna una parola nei diversi percorsi. I simboli
   integrano il dizionario per le parole che compaiono solo nelle frasi.
   Nessuna etichetta scritta nel disegno (anche nel dettato). */
const FigureCAA = (() => {
  const simboli = {
    CIUFFO:"💇", GHIACCIO:"🧊", RAGNO:"🕷️", SCIARPA:"🧣", SPREMUTA:"🍊🥤", STRADA:"🛣️", SQUALO:"🦈",
    AMA:"❤️", MELE:"🍎🍎", MELONI:"🍈🍈", MIMA:"🎭", HA:"🤲", GUARDA:"👀", PERE:"🍐🍐",
    MANGIA:"🍽️", LAVA:"🧼", LEGGE:"📖", LEZIONI:"👩‍🏫", ACCENDE:"💡", TAGLIA:"✂️", TESTO:"📄",
    TIRA:"🪢", TROVA:"🔎", PRENDE:"🫴", SENTE:"👂", SUONA:"🎶", COPRE:"🛌", NONNA:"👵",
    NOCI:"🌰🌰", REGALA:"🎁", RIDE:"😄", USA:"🛠️", FA:"👐", FELICE:"😊", FILA:"🧍🧍🧍",
    VOLA:"🪽", BEVE:"🥛", VA:"🚶", ALZA:"⬆️", CORONE:"👑👑", CAPRA:"🐐", CECE:"🫘",
    PREPARA:"🧑‍🍳", BEL:"😍", CHI:"👤❓", SEGUE:"🚶🚶", NON:"🚫", GIOCANO:"🧒⚽", QUA:"👇",
    RIEMPIE:"🫗", ALA:"🪽", ZEBRE:"🦓🦓", LATTE:"🥛", PIATTI:"🍽️", OSSO:"🦴", BIMBO:"👦",
    APRE:"🔓", SCALDA:"🔥", PRATI:"🌱🌱", SALTA:"🦘", NUOTA:"🏊", DORME:"😴", LETTO:"🛏️",
    GIOCA:"⚽", BAMBINA:"👧", DISEGNA:"🖍️", GUIDA:"🚗", MACCHINA:"🚗", ROSSA:"🔴",
    BAMBINI:"👧👦", CORTILE:"🏡", MAESTRA:"👩‍🏫", SCRIVE:"✍️", INSEGUE:"🏃", TOPOLINO:"🐭",
    CONTADINO:"🧑‍🌾", RACCOGLIE:"🧺", PIOGGIA:"🌧️", BAGNA:"💦", FIORI:"🌷🌼", GIARDINO:"🏡🌷",
    ARRIVA:"🏁", STAZIONE:"🚉", SOPRA:"⬆️", ABBAIA:"🐶🔊", APPARECCHIA:"🍽️🥄", PIOVE:"🌧️",
    FORTE:"💪", BAMBINO:"👦", ESCE:"🚪➡️", CORRE:"🏃", SORGE:"🌅", STELLE:"✨", BRILLANO:"🌟",
    VENTO:"🌬️", SOFFIA:"💨", SORRIDE:"🙂", PRONTO:"✅", FREDDA:"🥶", ROTOLA:"⚽↪️", PARTE:"🚦",
    GABBIANO:"🐦🌊", OMBRELLO:"☂️", SPLENDE:"☀️", APRONO:"🔓", TARDI:"⏰", DOPO:"⏭️",
    PARCO:"🏞️", GIORNALE:"📰", PRIMAVERA:"🌷🦋", UCCELLI:"🐦🐦", CANTANO:"🎶", BEVI:"🥤",
    POCA:"💧", HAI:"🤲", SETE:"🥵💧", USCIRE:"🚪➡️", METTE:"👐", CAPPOTTO:"🧥", ALUNNI:"🧑‍🎓",
    ENTRANO:"➡️🚪", FESTA:"🎉", RESTA:"🧍", CHIUSA:"🔒", LINO:"🐻",
    E:"➕", È:"🟰", CON:"🤝", SUL:"⬆️", SULLA:"⬆️", SULLO:"⬆️", IN:"📥", NEL:"📥",
    QUANDO:"🕐", MENTRE:"🕐", SE:"❓", CHE:"🔗", SI:"🪞", DAL:"↗️", DEL:"🔗", DI:"🔗", MA:"↔️", POI:"⏭️"
  };
  for (const nome of "MARA MIMÌ PINA PUPA LARA LENA LINA TATA TINA SARA SERENA SISI SOFIA SUSI NANA RITA VALERIA VIVI BIBI BUBA DADA DEA DIDI GAIA GHELA GIADA GIULIA ANNA ELENA ZARA".split(" ")) simboli[nome] = "👧";
  for (const nome of "MOMO PEPPE POLO LOLO LUCA TEO TOTO NINO RENZO RINO RUBEN FILIPPO BEPPE BOBO DODO COCO CUBA CICI GOGO GUGO GEGE GIGI GHIGO GIO".split(" ")) simboli[nome] = "👦";
  for (const articolo of ["LA","LO","LE","I","GLI","L'","UN","UN'","UNA","UNO"]) simboli[articolo] = "☝️";
  for (const prep of ["AL","ALLA","A"]) simboli[prep] = "➡️";
  const chiave = t => String(t || "").toUpperCase().replace(/’/g, "'").replace(/[.,!?;:]/g, "").trim().replace(/\s+/g," ");
  function simbolo(s, alt) {
    const testo = Array.isArray(s) ? s.join(" ") : s;
    if (!testo || testo === "💬") return null;
    const w = Math.max(100, Array.from(testo).length * 68);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="100" viewBox="0 0 ${w} 100"><text x="50%" y="76" font-size="68" text-anchor="middle">${escapeXML(testo)}</text></svg>`;
    return { src: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg), alt };
  }
  function cerca(t) {
    const k = chiave(t);
    if (!k) return [];
    const d = window.ViaggioDati;
    if (k.includes(" ")) {
      const l = LEVELS.find(x => chiave(x.sentence) === k);
      if (l) return [{ src: illustrationFile(l), alt: l.sentence }];
      const f = d && d.FRASI.find(x => chiave(x.testo) === k);
      const scena = f && simbolo(f.illustrazioni, f.testo);
      if (scena) return [scena];
      return k.split(" ").filter(x => !/^(IL|LA|LO|I|GLI|LE|UN|UNA|È|HA|SUL|NEL|AL)$/.test(x)).flatMap(cerca);
    }
    const parola = k.replace(/^L'(?=.)/, "");
    const p = d && d.parola(parola);
    if (p && p.immagine) {
      const im = p.immagine;
      if (im.src) return [{ src: im.src, alt: im.alt || p.testo }];
      if (im.emoji) return [simbolo(im.emoji, p.testo)].filter(Boolean);
    }
    const n = SYLL_WORD_IMG[parola.toLowerCase()] || WORDS.find(w => chiave(w.word) === parola)?.img;
    if (n) return [{ src: illustrationFile({id:n}), alt: parola }];
    return simboli[parola] ? [simbolo(simboli[parola], parola)] : [];
  }
  function html(t, img, emo) {
    let immagini = cerca(t);
    if (!immagini.length && img) immagini = [{ src: typeof img === "number" ? illustrationFile({id:img}) : img.src || img, alt:t }];
    if (!immagini.length && emo) immagini = [simbolo(emo,t)];
    const attr = x => escapeXML(x).replace(/"/g,"&quot;");
    const tag = immagini.filter(i => i && /^(illustrations\/|data:image\/)/.test(i.src)).map(i =>
      `<img src="${attr(i.src)}" alt="${attr(i.alt || t)}" draggable="false">`).join("");
    return tag ? `<span class="caa-figure">${tag}</span>` : "";
  }
  function prova(p) {
    const t = typeof p.frase === "string" ? p.frase : p.parola || p.testo || p.anchor || p.say || p.target;
    return html(t, p.img || p.immagine, p.emo || p.emoji);
  }
  function scelta(b, t) {
    b.insertAdjacentHTML("afterbegin", html(t));
  }
  function scena(host, t) {
    const head = host.querySelector(".av-corsa-head");
    if (!head || host.querySelector("[data-prompt]")) return;
    head.querySelector(".caa-figure")?.remove();
    if (t.kind !== "syllable") scelta(head, t.frase?.testo || t.word);
  }
  return { cerca, html, prova, scelta, scena };
})();

function illustrationSVG(level) {
  const [c1, c2] = GROUP_BG[level.group];
  const W = 640, H = 360;
  const emojis = level.emo || ["✨"];

  // posizioni degli elementi illustrati
  const spots = emojis.length === 1
    ? [{ x: 320, y: 190, s: 150 }]
    : emojis.length === 2
      ? [{ x: 225, y: 185, s: 128 }, { x: 420, y: 200, s: 112 }]
      : [
          { x: 165, y: 195, s: 104 },
          { x: 330, y: 172, s: 116 },
          { x: 495, y: 200, s: 100 }
        ];

  const items = emojis.map((e, i) => {
    const p = spots[i] || spots[0];
    return `<text x="${p.x}" y="${p.y}" font-size="${p.s}" text-anchor="middle" dominant-baseline="middle">${escapeXML(e)}</text>`;
  }).join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Illustrazione: ${escapeXML(level.text)}">
    <defs>
      <linearGradient id="sky${level.id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
      <radialGradient id="sun${level.id}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fff3b0"/><stop offset="100%" stop-color="#ffd45e"/>
      </radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#sky${level.id})"/>
    <circle cx="560" cy="58" r="34" fill="url(#sun${level.id})" opacity=".95"/>
    <g fill="#ffffff" opacity=".85">
      <ellipse cx="120" cy="62" rx="48" ry="24"/><ellipse cx="158" cy="54" rx="34" ry="20"/>
      <ellipse cx="330" cy="44" rx="38" ry="18"/><ellipse cx="360" cy="50" rx="26" ry="15"/>
    </g>
    <path d="M0 268 Q160 236 320 262 T640 258 L640 360 L0 360 Z" fill="#8fd694" opacity=".55"/>
    <path d="M0 296 Q180 274 340 292 T640 288 L640 360 L0 360 Z" fill="#6cc47a" opacity=".55"/>
    <rect x="0" y="286" width="${W}" height="74" fill="#ffffff" opacity=".55" rx="14"/>
    <g transform="translate(0 -34)">${items}</g>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

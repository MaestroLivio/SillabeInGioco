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

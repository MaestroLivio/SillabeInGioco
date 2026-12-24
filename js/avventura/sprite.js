"use strict";

/* ==========================================================================
   AVVENTURA · SPRITE — Lino (8 pose), compagni e simboli, SVG locali
   ========================================================================== */
(function () {
  const LINO_BODY = `
    <ellipse cx="50" cy="95" rx="27" ry="4" fill="rgba(37,56,77,.16)"/>
    <ellipse cx="50" cy="76" rx="25" ry="19" fill="#c98a4b"/>
    <ellipse cx="50" cy="79" rx="15" ry="12" fill="#f6ddb8"/>
    <g class="av-arm-l"><ellipse cx="23" cy="76" rx="8" ry="11" fill="#c98a4b"/></g>
    <g class="av-arm-r"><ellipse cx="77" cy="76" rx="8" ry="11" fill="#c98a4b"/></g>
    <circle cx="27" cy="27" r="11" fill="#c98a4b"/><circle cx="27" cy="27" r="6" fill="#f0c99a"/>
    <circle cx="73" cy="27" r="11" fill="#c98a4b"/><circle cx="73" cy="27" r="6" fill="#f0c99a"/>
    <ellipse cx="50" cy="44" rx="26" ry="22" fill="#c98a4b"/>
    <ellipse cx="50" cy="51" rx="13" ry="10" fill="#f6ddb8"/>
    <ellipse cx="50" cy="47" rx="4.5" ry="3.5" fill="#3a2a1c"/>
    <path d="M50 51 q0 4 -4 5 M50 51 q0 4 4 5" fill="none" stroke="#3a2a1c" stroke-width="1.8" stroke-linecap="round"/>
  `;
  const LINO_EYES = {
    idle: `<circle cx="39" cy="38" r="3.1" fill="#3a2a1c"/><circle cx="61" cy="38" r="3.1" fill="#3a2a1c"/><circle cx="40.2" cy="36.8" r="1" fill="#fff"/><circle cx="62.2" cy="36.8" r="1" fill="#fff"/>`,
    saluto: `<circle cx="39" cy="38" r="3.1" fill="#3a2a1c"/><circle cx="61" cy="38" r="3.1" fill="#3a2a1c"/><circle cx="40.2" cy="36.8" r="1" fill="#fff"/><circle cx="62.2" cy="36.8" r="1" fill="#fff"/>`,
    ascolta: `<path d="M34 38 q5 -3.5 10 0 M56 38 q5 -3.5 10 0" fill="none" stroke="#3a2a1c" stroke-width="2.6" stroke-linecap="round"/>`,
    pensa: `<circle cx="39" cy="37" r="3" fill="#3a2a1c"/><circle cx="61" cy="36" r="3" fill="#3a2a1c"/><path d="M56 32 q5 -2 9 1" fill="none" stroke="#3a2a1c" stroke-width="2" stroke-linecap="round"/>`,
    corre: `<circle cx="39" cy="38" r="3.1" fill="#3a2a1c"/><circle cx="61" cy="38" r="3.1" fill="#3a2a1c"/><path d="M34 33 q5 -2 9 0 M57 33 q5 -2 9 0" fill="none" stroke="#3a2a1c" stroke-width="2" stroke-linecap="round"/>`,
    salta: `<circle cx="39" cy="38" r="3.1" fill="#3a2a1c"/><circle cx="61" cy="38" r="3.1" fill="#3a2a1c"/><path d="M40 54 q10 6 20 0" fill="none" stroke="#3a2a1c" stroke-width="2" stroke-linecap="round"/>`,
    festa: `<path d="M34 38 q5 -4 10 0 M56 38 q5 -4 10 0" fill="none" stroke="#3a2a1c" stroke-width="2.6" stroke-linecap="round"/><path d="M42 55 q8 7 16 0" fill="none" stroke="#3a2a1c" stroke-width="2.2" stroke-linecap="round"/>`,
    "triste-gentile": `<circle cx="39" cy="39" r="3" fill="#3a2a1c"/><circle cx="61" cy="39" r="3" fill="#3a2a1c"/><path d="M34 35 q5 2 9 0 M57 35 q5 2 9 0" fill="none" stroke="#3a2a1c" stroke-width="2" stroke-linecap="round"/><path d="M43 57 q7 -3 14 0" fill="none" stroke="#3a2a1c" stroke-width="2" stroke-linecap="round"/>`
  };
  const LINO_EXTRA = {
    saluto: `<ellipse cx="15" cy="61" rx="8" ry="12" fill="#c98a4b" transform="rotate(-32 15 61)"/>`,
    festa: `<ellipse cx="15" cy="54" rx="8" ry="12" fill="#c98a4b" transform="rotate(-46 15 54)"/><ellipse cx="85" cy="54" rx="8" ry="12" fill="#c98a4b" transform="rotate(46 85 54)"/>`,
    corre: `<path d="M6 86 q8 -5 16 0" fill="none" stroke="rgba(37,56,77,.25)" stroke-width="2" stroke-linecap="round"/>`
  };

  function lino(pose) {
    const p = LINO_EYES[pose] ? pose : "idle";
    return `<svg class="av-sprite av-lino av-lino-${p}" data-posa="${p}" viewBox="0 0 100 100" role="img" aria-label="Orsetto Lino" xmlns="http://www.w3.org/2000/svg">
      ${LINO_BODY}
      ${LINO_EYES[p]}
      ${LINO_EXTRA[p] || ""}
    </svg>`;
  }

  const COMPAGNI = {
    gufo: `<svg class="av-sprite av-compagno" viewBox="0 0 100 100" role="img" aria-label="Gufo Maestro" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="50" cy="95" rx="26" ry="4" fill="rgba(37,56,77,.14)"/>
      <ellipse cx="50" cy="62" rx="27" ry="30" fill="#8b6a4a"/>
      <ellipse cx="50" cy="68" rx="17" ry="20" fill="#f0dcc0"/>
      <path d="M23 38 q8 -18 21 -10 q-10 8 -21 10Z" fill="#7a5a3c"/><path d="M77 38 q-8 -18 -21 -10 q10 8 21 10Z" fill="#7a5a3c"/>
      <circle cx="38" cy="47" r="11" fill="#fff8ea"/><circle cx="62" cy="47" r="11" fill="#fff8ea"/>
      <circle cx="38" cy="47" r="5" fill="#25384d"/><circle cx="62" cy="47" r="5" fill="#25384d"/>
      <circle cx="40" cy="45" r="1.6" fill="#fff"/><circle cx="64" cy="45" r="1.6" fill="#fff"/>
      <path d="M50 51 l-6 8 h12Z" fill="#f2a23a"/>
      <path d="M38 87 v8 M50 90 v8 M62 87 v8" stroke="#f2a23a" stroke-width="4" stroke-linecap="round"/>
    </svg>`,
    pippo: `<svg class="av-sprite av-compagno" viewBox="0 0 100 100" role="img" aria-label="Coniglietta Pippo" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="50" cy="95" rx="24" ry="4" fill="rgba(37,56,77,.14)"/>
      <ellipse cx="50" cy="70" rx="22" ry="19" fill="#f4e7d6"/>
      <ellipse cx="50" cy="73" rx="12" ry="11" fill="#fff"/>
      <ellipse cx="33" cy="22" rx="7" ry="21" fill="#f4e7d6" transform="rotate(-7 33 22)"/>
      <ellipse cx="67" cy="22" rx="7" ry="21" fill="#f4e7d6" transform="rotate(7 67 22)"/>
      <ellipse cx="33" cy="24" rx="3" ry="14" fill="#ffb7c4" transform="rotate(-7 33 24)"/>
      <ellipse cx="67" cy="24" rx="3" ry="14" fill="#ffb7c4" transform="rotate(7 67 24)"/>
      <circle cx="50" cy="50" r="21" fill="#f4e7d6"/>
      <circle cx="41" cy="48" r="3" fill="#3a2a1c"/><circle cx="59" cy="48" r="3" fill="#3a2a1c"/>
      <ellipse cx="50" cy="55" rx="3.5" ry="2.6" fill="#ff9eb0"/>
      <path d="M46 61 q4 3 8 0" fill="none" stroke="#3a2a1c" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
    fiamma: `<svg class="av-sprite av-compagno" viewBox="0 0 100 100" role="img" aria-label="Volpe Fiamma" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="50" cy="95" rx="26" ry="4" fill="rgba(37,56,77,.14)"/>
      <path d="M74 78 q26 4 20 -24 q-14 4 -18 16Z" fill="#e8782e"/>
      <path d="M82 72 q10 0 10 -12 q-7 2 -10 12Z" fill="#fff3e4"/>
      <ellipse cx="50" cy="72" rx="21" ry="18" fill="#e8782e"/>
      <ellipse cx="50" cy="76" rx="12" ry="10" fill="#fff3e4"/>
      <path d="M26 34 l8 -20 l14 14Z" fill="#e8782e"/><path d="M74 34 l-8 -20 l-14 14Z" fill="#e8782e"/>
      <path d="M30 30 l4 -10 l8 8Z" fill="#3a2a1c"/><path d="M70 30 l-4 -10 l-8 8Z" fill="#3a2a1c"/>
      <ellipse cx="50" cy="48" rx="22" ry="19" fill="#e8782e"/>
      <path d="M50 44 q-14 8 -20 14 q14 6 20 -2 q6 8 20 2 q-6 -6 -20 -14Z" fill="#fff3e4"/>
      <circle cx="41" cy="45" r="3" fill="#3a2a1c"/><circle cx="59" cy="45" r="3" fill="#3a2a1c"/>
      <ellipse cx="50" cy="56" rx="3.4" ry="2.6" fill="#3a2a1c"/>
    </svg>`,
    rina: `<svg class="av-sprite av-compagno" viewBox="0 0 100 100" role="img" aria-label="Ranocchia Rina" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="50" cy="95" rx="26" ry="4" fill="rgba(37,56,77,.14)"/>
      <ellipse cx="50" cy="66" rx="28" ry="23" fill="#6fbf4a"/>
      <ellipse cx="50" cy="74" rx="16" ry="13" fill="#d7f2b8"/>
      <circle cx="33" cy="42" r="12" fill="#6fbf4a"/><circle cx="67" cy="42" r="12" fill="#6fbf4a"/>
      <circle cx="33" cy="42" r="7" fill="#fff"/><circle cx="67" cy="42" r="7" fill="#fff"/>
      <circle cx="33" cy="43" r="3.4" fill="#25384d"/><circle cx="67" cy="43" r="3.4" fill="#25384d"/>
      <path d="M38 66 q12 8 24 0" fill="none" stroke="#2e6b1a" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="23" cy="86" rx="10" ry="6" fill="#5ba93b"/><ellipse cx="77" cy="86" rx="10" ry="6" fill="#5ba93b"/>
    </svg>`,
    pungo: `<svg class="av-sprite av-compagno" viewBox="0 0 100 100" role="img" aria-label="Riccio Pungo" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="50" cy="95" rx="28" ry="4" fill="rgba(37,56,77,.14)"/>
      <path d="M18 70 q-2 -40 32 -46 q34 6 32 46 q-14 14 -32 12 q-18 2 -32 -12Z" fill="#8a5a30"/>
      <path d="M26 52 l-6 -12 l10 2 l-2 -12 l10 6 l2 -12 l8 8 l6 -12 l6 12 l8 -8 l2 12 l10 -6 l-2 12 l10 -2 l-6 12Z" fill="#6f4524"/>
      <ellipse cx="34" cy="70" rx="15" ry="12" fill="#f0cfa8"/>
      <circle cx="29" cy="68" r="2.6" fill="#3a2a1c"/><circle cx="41" cy="68" r="2.6" fill="#3a2a1c"/>
      <ellipse cx="35" cy="74" rx="3" ry="2.2" fill="#3a2a1c"/>
      <circle cx="24" cy="76" r="5" fill="#ffd6a0"/><circle cx="46" cy="76" r="5" fill="#ffd6a0"/>
    </svg>`,
    nebbia: `<svg class="av-sprite av-compagno" viewBox="0 0 100 100" role="img" aria-label="Nebbia Blu" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="50" cy="92" rx="28" ry="4" fill="rgba(37,56,77,.10)"/>
      <path d="M22 66 q-8 -18 10 -20 q4 -14 20 -12 q14 -8 24 8 q16 4 10 20 q4 14 -14 12 q-10 8 -22 2 q-14 6 -20 -4 q-8 2 -8 -6Z" fill="#9ec9e8"/>
      <circle cx="39" cy="52" r="3" fill="#25384d"/><circle cx="61" cy="52" r="3" fill="#25384d"/>
      <path d="M43 63 q7 4 14 0" fill="none" stroke="#25384d" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`
  };

  const COMPAGNI_NOME = { gufo: "Gufo Maestro", pippo: "Coniglietta Pippo", fiamma: "Volpe Fiamma", rina: "Ranocchia Rina", pungo: "Riccio Pungo", nebbia: "Nebbia Blu" };

  function compagno(id) {
    return COMPAGNI[id] || COMPAGNI.gufo;
  }

  window.AvventuraSprite = { lino, compagno, COMPAGNI_NOME, poses: Object.keys(LINO_EYES) };
})();

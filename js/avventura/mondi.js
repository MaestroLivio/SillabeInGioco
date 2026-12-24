"use strict";

/* ==========================================================================
   AVVENTURA · MONDI — sei mondi, una per fase del curricolo
   ========================================================================== */
(function () {
  const MONDI = [
    {
      id: "A", fase: "A", nome: "La Radura dei Suoni", breve: "Radura",
      icona: "🌼", compagno: "gufo", compagnoNome: "Gufo Maestro",
      sottotitolo: "Ascoltare, meraviglia", unita: ["U01", "U02"],
      intro: "Api che portano lettere e bolle di voce. Qui si impara ad ascoltare.",
      particelle: ["✨", "🐝", "🫧"]
    },
    {
      id: "B", fase: "B", nome: "Il Prato delle Sillabe", breve: "Prato",
      icona: "🌿", compagno: "pippo", compagnoNome: "Coniglietta Pippo",
      sottotitolo: "Costruire, prima esplorazione", unita: ["U03", "U04", "U05"],
      intro: "Fiori-sillaba che sbocciano a gruppi e farfalle che portano semi.",
      particelle: ["🦋", "🌼", "🍃"]
    },
    {
      id: "C", fase: "C", nome: "Il Bosco dei Suoni che Cambiano", breve: "Bosco",
      icona: "🍂", compagno: "pungo", compagnoNome: "Riccio Pungo",
      sottotitolo: "Sorpresa, trasformazione", unita: ["U06", "U07", "U08", "U09", "U10"],
      intro: "Sentieri biforcuti e lucciole C e G: i suoni cambiano strada.",
      particelle: ["🍁", "✨", "🍂"]
    },
    {
      id: "D", fase: "D", nome: "L’Officina delle Forme", breve: "Officina",
      icona: "⚙️", compagno: "fiamma", compagnoNome: "Volpe Fiamma",
      sottotitolo: "Precisione, ingegno", unita: ["U11", "U12", "U13"],
      intro: "Ingranaggi, zattere e parole lunghe da montare pezzo per pezzo.",
      particelle: ["⚙️", "✨", "🔧"]
    },
    {
      id: "E", fase: "E", nome: "Il Villaggio delle Frasi", breve: "Villaggio",
      icona: "🏘️", compagno: "rina", compagnoNome: "Ranocchia Rina",
      sottotitolo: "Raccontare, unire", unita: ["U14", "U15", "U16", "U17"],
      intro: "Case-parola, vagoni e piazze dove le frasi prendono vita.",
      particelle: ["🎈", "🪁", "✨"]
    },
    {
      id: "F", fase: "F", nome: "Il Castello della Padronanza", breve: "Castello",
      icona: "🏰", compagno: "gufo", compagnoNome: "Gufo Maestro",
      sottotitolo: "Festa, autonomia", unita: ["U18", "U19", "U20"],
      intro: "La biblioteca delle storie e i fuochi gentili della festa.",
      particelle: ["⭐", "✨", "🎉"]
    }
  ];
  const PER_ID = {};
  MONDI.forEach(m => { PER_ID[m.id] = m; });

  function perFase(fase) {
    return MONDI.find(m => m.fase === fase) || MONDI[0];
  }
  function perId(id) { return PER_ID[id] || MONDI[0]; }
  function perUnita(uid) {
    try {
      const UA = window.UnitaApprendimento;
      const u = UA && UA.unita(uid);
      if (u) return perFase(u.fase);
    } catch (e) { /* mondo A */ }
    return MONDI[0];
  }

  window.MondiAvventura = { LISTA: MONDI, perId, perFase, perUnita };
})();

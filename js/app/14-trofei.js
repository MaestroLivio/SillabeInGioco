"use strict";

/* ------------------------------------------------------------------
   14. TROFEI
   ------------------------------------------------------------------ */
const TROPHIES = [
  { id: "first", e: "🌱", n: "Primo passo", d: "1 livello completato", test: () => Object.keys(progress.levels).length >= 1 },
  { id: "ten", e: "🌿", n: "Esploratore", d: "10 livelli completati", test: () => Object.keys(progress.levels).length >= 10 },
  { id: "twenty", e: "🌳", n: "Metà strada", d: "20 livelli completati", test: () => Object.keys(progress.levels).length >= 20 },
  { id: "forty", e: "🏆", n: "Campione", d: "40 livelli completati", test: () => Object.keys(progress.levels).length >= 40 },
  { id: "perfect", e: "⭐", n: "Perfezionista", d: "5 livelli con 3 stelle", test: () => Object.values(progress.levels).filter(r => r.stars === 3).length >= 5 },
  { id: "voice", e: "🗣️", n: "Voce d'oro", d: "20 frasi ascoltate", test: () => (progress.listens || 0) >= 20 },
  { id: "train", e: "🧰", n: "Allenamento", d: "5 sessioni di esercizi", test: () => (progress.exercises.sessions || 0) >= 5 },
  { id: "alone", e: "🧠", n: "Da solo", d: "Un livello senza aiuti", test: () => Object.values(progress.levels).some(r => (r.mistakes || 0) === 0) }
];

/* Sala dei Trofei del Castello (Fase 4): i trofei storici più quelli
   dell'Avventura, ognuno con la sua storia ricavata dal diario locale. */
function trofeiAvventura(p) {
  if (!p) return [];
  const diario = Array.isArray(p.diario) ? p.diario : [];
  const ultimo = diario[diario.length - 1];
  let nomeUltimo = "";
  try {
    if (ultimo && window.AvventuraScene && AvventuraScene.get) {
      const s = AvventuraScene.get(ultimo.id);
      if (s) nomeUltimo = s.nome;
    }
    if (!nomeUltimo && ultimo && window.AvventuraArcade && AvventuraArcade.GIOCHI && AvventuraArcade.GIOCHI[ultimo.id]) {
      nomeUltimo = AvventuraArcade.GIOCHI[ultimo.id].nome;
    }
  } catch (e) { /* nome facoltativo */ }
  const album = (p.album || []).length;
  const capitoli = Object.keys(p.capitoli || {});
  const compagni = (p.compagni || []).length;
  const fiori = Object.keys(p.fiori || {}).length;
  const imprese = Object.keys(p.imprese || {}).length;
  return [
    { e: "🐻", n: "Primo giro nella Valle", d: diario.length ? `Ultima scena: ${nomeUltimo || ultimo.id}` : "Gioca la prima scena nella Valle", test: () => diario.length >= 1 },
    { e: "📖", n: "Album dell'Avventura", d: `Figurine raccolte: ${album}`, test: () => album >= 5 },
    { e: "📜", n: "Capitolo concluso", d: capitoli.length ? `Nel libro: ${capitoli.join(", ")}` : "Rendi solida un'unità", test: () => capitoli.length >= 1 },
    { e: "🐾", n: "Compagni della Valle", d: `Compagni incontrati: ${compagni}`, test: () => compagni >= 3 },
    { e: "🌼", n: "Giardiniere del Nido", d: `Fiori nel prato: ${fiori}`, test: () => fiori >= 3 },
    { e: "🏅", n: "Imprese del Nido", d: `Imprese fatte: ${imprese}`, test: () => imprese >= 2 }
  ];
}

function renderTrophies() {
  const done = Object.keys(progress.levels).length;
  const stars = Object.values(progress.levels).reduce((a, r) => a + (r.stars || 0), 0);
  const unlocked = TROPHIES.filter(t => t.test()).length;
  const pAv = (window.AvventuraStore && AvventuraStore.profilo) ? AvventuraStore.profilo() : null;
  const avT = trofeiAvventura(pAv);
  const avSbloccati = avT.filter(t => t.test()).length;
  $("#trophyStats").innerHTML = `
    <div class="stat"><b>${done}/40</b><span>LIVELLI</span></div>
    <div class="stat"><b>${stars}/120</b><span>STELLE</span></div>
    <div class="stat"><b>${unlocked}/${TROPHIES.length}</b><span>TROFEI</span></div>
    <div class="stat"><b>${avSbloccati}/${avT.length}</b><span>SALA DELLA VALLE</span></div>
    <div class="stat"><b>${progress.exercises.sessions || 0}</b><span>ALLENAMENTI</span></div>`;
  const grid = $("#trophyGrid");
  grid.innerHTML = "";
  TROPHIES.forEach(t => {
    const got = t.test();
    const node = el("div", "trophy" + (got ? " unlocked" : ""));
    node.innerHTML = `<div class="te" aria-hidden="true">${got ? t.e : "🔒"}</div>
      <div class="tn">${t.n}</div><div class="td">${t.d}</div>`;
    node.setAttribute("aria-label", `${t.n}: ${t.d}. ${got ? "Sbloccato" : "Bloccato"}`);
    grid.appendChild(node);
  });
  /* Sala della Valle: i trofei narrativi dell'Avventura, separati dai 40 livelli. */
  const avGrid = $("#avTrophyGrid");
  if (avGrid) {
    avGrid.innerHTML = "";
    avT.forEach(t => {
      const got = t.test();
      const node = el("div", "trophy av-trophy" + (got ? " unlocked" : ""));
      node.innerHTML = `<div class="te" aria-hidden="true">${got ? t.e : "🔒"}</div>
        <div class="tn">${t.n}</div><div class="td">${t.d}</div>`;
      node.setAttribute("aria-label", `${t.n}: ${t.d}. ${got ? "Sbloccato" : "Bloccato"}`);
      avGrid.appendChild(node);
    });
  }
  /* Diario di Lino (Avventura): semi, fiori, adesivi, compagni, ultimi giochi */
  const diary = $("#diaryAvventura");
  if (diary && window.AvventuraUI && window.AvventuraStore) {
    try { AvventuraUI.renderDiary(diary, AvventuraStore.profilo()); } catch (e) { /* diario facoltativo */ }
  }
  const metricsBtn = $("#avMetricsBtn");
  if (metricsBtn) metricsBtn.onclick = () => apriIndicatoriLocali();
}

/* ------------------------------------------------------------------
   Indicatori locali (§12.2): solo dati sul dispositivo, CSV scaricabile.
   ------------------------------------------------------------------ */
function nomeScenaLocale(id) {
  try {
    if (window.AvventuraScene && AvventuraScene.get) { const s = AvventuraScene.get(id); if (s) return s.nome; }
    if (window.AvventuraArcade && AvventuraArcade.GIOCHI && AvventuraArcade.GIOCHI[id]) return AvventuraArcade.GIOCHI[id].nome;
  } catch (e) { /* id */ }
  return id || "";
}
function indiciLocali() {
  const p = (window.AvventuraStore && AvventuraStore.profilo) ? AvventuraStore.profilo() : null;
  const diario = (p && Array.isArray(p.diario)) ? p.diario : [];
  const perScena = {};
  const giorni = new Set();
  diario.forEach(v => {
    const id = v.id || "scena";
    const r = perScena[id] = perScena[id] || { id, nome: nomeScenaLocale(id), sessioni: 0, prove: 0, corrette: 0, aiuti: 0 };
    r.sessioni++;
    r.prove += Number(v.round) || 0;
    r.corrette += Number(v.corretti) || 0;
    r.aiuti += Number(v.aiuti) || 0;
    if (v.t) giorni.add(new Date(v.t).toISOString().slice(0, 10));
  });
  const scene = Object.values(perScena).sort((a, b) => b.sessioni - a.sessioni);
  let unitaSolide = 0;
  try { if (window.UnitaApprendimento && typeof unitaMastery === "function") unitaSolide = UnitaApprendimento.UNITA_APP.filter(u => unitaMastery(u.id).solida).length; } catch (e) { /* 0 */ }
  const riepilogo = {
    sceneGiocate: scene.length,
    sessioni: diario.length,
    giorni: giorni.size,
    unitaSolide,
    capitoli: Object.keys((p && p.capitoli) || {}).length,
    figurine: ((p && p.album) || []).length,
    imprese: Object.keys((p && p.imprese) || {}).length,
    compagni: ((p && p.compagni) || []).length,
    fiori: Object.keys((p && p.fiori) || {}).length,
    semi: (p && p.semi) || 0,
    adesivi: ((p && p.adesivi) || []).length
  };
  return { scene, riepilogo };
}
function csvIndicatoriLocali() {
  const { scene, riepilogo } = indiciLocali();
  const esc = v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
  const righe = [["sezione", "id", "nome", "sessioni", "prove", "corrette", "aiuti", "precisione"]];
  scene.forEach(r => righe.push(["scena", r.id, r.nome, r.sessioni, r.prove, r.corrette, r.aiuti, r.prove ? Math.round(r.corrette / r.prove * 100) + "%" : "0%"]));
  Object.entries(riepilogo).forEach(([k, v]) => righe.push(["riepilogo", k, "", "", "", "", "", v]));
  return righe.map(r => r.map(esc).join(",")).join("\r\n");
}
function apriIndicatoriLocali() {
  const { scene, riepilogo } = indiciLocali();
  const righe = scene.length ? scene.map(r => `<tr><td>${r.nome}</td><td>${r.sessioni}</td><td>${r.prove ? r.corrette + "/" + r.prove : "—"}</td><td>${r.aiuti}</td></tr>`).join("")
    : `<tr><td colspan="4">Ancora nessuna scena completata: gioca nella Valle e torna qui.</td></tr>`;
  openSheet("Indicatori locali", `
    <p class="muted" style="font-size:.82rem;margin-bottom:8px">Solo dati salvati su questo dispositivo: nessun dato viene inviato. Sono misure descrittive, non una valutazione clinica.</p>
    <div class="stat-grid" style="margin-bottom:10px">
      <div class="stat"><b>${riepilogo.sceneGiocate}</b><span>SCENE GIOCATE</span></div>
      <div class="stat"><b>${riepilogo.sessioni}</b><span>SESSIONI</span></div>
      <div class="stat"><b>${riepilogo.unitaSolide}/20</b><span>UNITÀ SOLIDE</span></div>
      <div class="stat"><b>${riepilogo.figurine}</b><span>FIGURINE</span></div>
    </div>
    <div style="overflow:auto;max-height:44vh">
      <table class="tbl" style="width:100%;font-size:.8rem">
        <thead><tr><th>Scena</th><th>Sessioni</th><th>Corrette/Prove</th><th>Aiuti</th></tr></thead>
        <tbody>${righe}</tbody>
      </table>
    </div>
    <div class="row" style="justify-content:flex-end;margin-top:12px">
      <button class="btn primary small" id="avMetricsCsv" type="button">⬇ Scarica CSV</button>
      <button class="btn ghost small" id="avMetricsClose" type="button">Chiudi</button>
    </div>`);
  const scarica = $("#avMetricsCsv");
  if (scarica) scarica.onclick = () => {
    try {
      const blob = new Blob(["\uFEFF" + csvIndicatoriLocali()], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "sillabe-indicatori-locali.csv";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      if (typeof toast === "function") toast("Indicatori esportati in CSV");
    } catch (e) { if (typeof toast === "function") toast("Esportazione non disponibile"); }
  };
  const chiudi = $("#avMetricsClose");
  if (chiudi) chiudi.onclick = closeSheet;
}
window.__csvIndicatoriLocali = csvIndicatoriLocali;

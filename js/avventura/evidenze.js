"use strict";

/* ==========================================================================
   AVVENTURA · EVIDENZE
   Contratto unico tra le scene (giochi e attività del percorso) e il
   curricolo. Nessuna scena scrive direttamente negli store didattici.
   ========================================================================== */
(function () {
  const ESITI = { corretto: true, "corretto-con-aiuto": true, errore: false, saltato: false };
  const ascoltatori = [];
  let storico = [];

  function normalizza(ev) {
    const e = ev || {};
    const esito = ESITI.hasOwnProperty(e.esito) ? e.esito : (e.ok ? "corretto" : "errore");
    const abilita = Array.isArray(e.abilita) ? e.abilita.filter(Boolean) : (e.abilita ? [e.abilita] : []);
    return {
      unita: e.unita || null,
      momento: e.momento || null,
      scenaId: e.scenaId || e.id || "scena",
      abilita,
      esito,
      ok: !!ESITI[esito],
      aiuto: esito === "corretto-con-aiuto" || !!e.aiuto,
      tentativi: Math.max(1, Number(e.tentativi) || 1),
      durataMs: Math.max(0, Number(e.durataMs) || 0),
      contenuto: e.contenuto || null,
      quando: Date.now()
    };
  }

  /**
   * registra(ev): normalizza, notifica gli ascoltatori e, se c'è un'unità,
   * chiama unitaRecord(unità, abilità, ok, aiuto) per ogni abilità dichiarata.
   * Restituisce l'evento normalizzato.
   */
  // Conserviamo categorie ed esito, senza testo digitato o soluzioni.
  function annota(ev) {
    if (!window.AvventuraStore) return;
    const p=AvventuraStore.profilo();
    const evento={data:Date.now(),unita:ev.unita,scena:ev.scenaId,
      abilita:(ev.abilita||[]).join(" · ") || "Pratica", esito:ev.esito,
      modello:ev.contenuto?.modello||null,
      esercizio:ev.contenuto?.chiave?.startsWith("viaggio:")?ev.contenuto.chiave.slice(8):null,
      aiuto:!!ev.aiuto, tentativi:ev.tentativi || 0};
    p.prove=[...(p.prove||[]).slice(-399),evento];
    AvventuraStore.salva();
  }
  function registra(ev) {
    const e = normalizza(ev);
    annota(e);
    storico.push(e);
    if (storico.length > 400) storico = storico.slice(-400);
    ascoltatori.forEach(fn => { try { fn(e); } catch (err) { /* un ascoltatore non blocca la scena */ } });
    if (e.unita && typeof unitaRecord === "function") {
      const lista = e.abilita.filter(Boolean);
      lista.forEach(ab => {
        try { unitaRecord(e.unita, ab, e.ok, e.aiuto); } catch (err) { /* niente */ }
      });
    }
    return e;
  }

  /** Adatta un esito con tentativi: prima risposta autonoma o con aiuto. */
  function daTentativi(tentativi, opts) {
    const o = opts || {};
    const n = Math.max(1, Number(tentativi) || 1);
    return Object.assign({}, o, {
      esito: n === 1 && !o.aiuto ? "corretto" : "corretto-con-aiuto",
      tentativi: n,
      aiuto: n > 1 || !!o.aiuto
    });
  }

  function su(fn) {
    if (typeof fn !== "function") return function () {};
    ascoltatori.push(fn);
    return function () { const i = ascoltatori.indexOf(fn); if (i >= 0) ascoltatori.splice(i, 1); };
  }

  function riepilogo() {
    const perScena = {};
    let corretti = 0, conAiuto = 0, errori = 0;
    storico.forEach(e => {
      perScena[e.scenaId] = (perScena[e.scenaId] || 0) + 1;
      if (e.esito === "corretto") corretti++;
      else if (e.esito === "corretto-con-aiuto") conAiuto++;
      else errori++;
    });
    return { totale: storico.length, corretti, conAiuto, errori, perScena, ultimo: storico[storico.length - 1] || null };
  }

  function ultimi(n) { return storico.slice(-Math.max(1, n || 5)); }
  function reset() { storico = []; }

  window.AvventuraEvidenze = { annota, registra, daTentativi, su, riepilogo, ultimi, reset, ESITI };
})();

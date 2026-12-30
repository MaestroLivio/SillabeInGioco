"use strict";

/* ==========================================================================
   AVVENTURA · STORE LOCALE — sillabe.avventura.v1
   Solo lo strato di gioco: mondi, semi, fiori, adesivi, diario, capsula.
   I progressi didattici restano negli store esistenti.
   ========================================================================== */
(function () {
  const KEY = "sillabe.avventura.v1";

  function profiloId() {
    try {
      if (window.ViaggioDebug && window.ViaggioDebug.store && window.ViaggioDebug.store.attivo) {
        return window.ViaggioDebug.store.attivo;
      }
    } catch (e) { /* profilo predefinito */ }
    return "p1";
  }

  function vuoto() {
    return {
      v: 1,
      profili: {},
      impostazioni: { senzaTempo: true, sprite: "normale", particelle: true, musica: false }
    };
  }

  function profiloNuovo() {
    const oggi = new Date().toISOString().slice(0, 10);
    return {
      mondo: "A",
      unitaCorrente: "U01",
      semi: 0,
      fiori: {},
      adesivi: [],
      compagni: [],
      album: [],
      imprese: {},
      reazioniViste: {},
      capitoli: {},
      diario: [],
      capsula: { generata: Date.now(), contenuti: [], fatta: true },
      missione: { giorno: oggi, testo: "", fatta: false },
      impostazioniArcade: { senzaTempo: true, suoni: true, musica: false, particelle: true }
    };
  }

  function carica() {
    let out = vuoto();
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        out = Object.assign(out, parsed || {});
        out.profili = out.profili || {};
        out.impostazioni = Object.assign(vuoto().impostazioni, parsed && parsed.impostazioni || {});
      }
    } catch (e) { out = vuoto(); }
    return out;
  }

  let store = carica();

  // Una chiave per profilo, indipendente dall'azzeramento dei premi.
  const chiaveDita = id => "sillabe.dita.v1." + id;
  function scrivi(key, data) {
    const raw = JSON.stringify(data);
    localStorage.setItem(key, raw);
    if (localStorage.getItem(key) !== raw) throw Error("Salvataggio incompleto");
  }
  function collegaDita(p,id) {
    if (Object.getOwnPropertyDescriptor(p,"dita")?.enumerable === false) return;
    try {
      const key = chiaveDita(id);
      const raw = localStorage.getItem(key);
      const data = raw ? JSON.parse(raw) : p.dita;
      if (data) {
        if (!data.record || typeof data.record !== "object" || Array.isArray(data.record)) throw Error("Record non validi");
        if (!Number.isInteger(data.velocita) || data.velocita<0 || data.velocita>4) data.velocita=0;
        if (!raw) scrivi(key,data);
      }
      Object.defineProperty(p,"dita",{writable:true,configurable:true,enumerable:false,value:data});
    } catch (e) { window.avvisaArchivio?.(); }
  }
  function salva() {
    try {
      const id = profiloId(), p = store.profili[id];
      if (p?.dita) scrivi(chiaveDita(id),p.dita);
      scrivi(KEY,store);
      return true;
    } catch (e) { window.avvisaArchivio?.(); return false; }
  }

  function profilo() {
    const id = profiloId();
    if (!store.profili[id]) {
      store.profili[id] = profiloNuovo();
      migraDaStore(store.profili[id], id);
      salva();
    }
    const p = store.profili[id];
    collegaDita(p,id);
    p.fiori = p.fiori || {};
    p.adesivi = p.adesivi || [];
    p.compagni = p.compagni || [];
    p.album = p.album || [];
    p.imprese = p.imprese || {};
    p.reazioniViste = p.reazioniViste || {};
    p.capitoli = p.capitoli || {};
    p.diario = p.diario || [];
    p.impostazioniArcade = Object.assign({ senzaTempo: true, suoni: true, musica: false, particelle: true }, p.impostazioniArcade || {});
    p.missione = p.missione || { giorno: new Date().toISOString().slice(0, 10), testo: "", fatta: false };
    p.capsula = p.capsula || { generata: Date.now(), contenuti: [], fatta: true };
    return p;
  }

  /* Al primo avvio recupera l'unità corrente dagli store esistenti. */
  function migraDaStore(p, id) {
    try {
      const units = JSON.parse(localStorage.getItem("sillabe.units.v1") || "null");
      const up = units && units.profili && units.profili[id];
      if (up && up.unita) {
        const ids = Object.keys(up.unita).filter(k => up.unita[k] && up.unita[k].ultima);
        if (ids.length) {
          ids.sort((a, b) => (up.unita[b].ultima || 0) - (up.unita[a].ultima || 0));
          p.unitaCorrente = ids[0];
        }
      }
    } catch (e) { /* nessun dato precedente */ }
    try {
      if (window.UnitaApprendimento && window.UnitaApprendimento.unita) {
        const u = window.UnitaApprendimento.unita(p.unitaCorrente);
        if (u && window.MondiAvventura) p.mondo = window.MondiAvventura.perFase(u.fase).id;
      }
    } catch (e) { /* mondo predefinito */ }
  }

  function api() {
    return {
      key: KEY,
      profiloId,
      profilo,
      stato: () => store,
      pratica(area,index,modo) {
        const p=profilo();
        if (area) p.pratica={area,index,modo};
        else delete p.pratica;
        salva();
      },
      salva,
      impostaMondo(id) { const p = profilo(); p.mondo = id; salva(); },
      impostaUnita(uid) {
        const p = profilo();
        p.unitaCorrente = uid;
        try {
          if (window.UnitaApprendimento && window.MondiAvventura) {
            const u = window.UnitaApprendimento.unita(uid);
            if (u) p.mondo = window.MondiAvventura.perFase(u.fase).id;
          }
        } catch (e) { /* nessun cambio */ }
        salva();
      },
      aggiungiSemi(n) { const p = profilo(); p.semi = Math.max(0, (p.semi || 0) + (n || 0)); salva(); return p.semi; },
      aggiungiFiore(chiave) {
        if (!chiave) return 0;
        const p = profilo(); const k = String(chiave).toUpperCase();
        p.fiori[k] = Math.min(3, (p.fiori[k] || 0) + 1);
        salva();
        return p.fiori[k];
      },
      aggiungiAdesivo(id) {
        if (!id) return false;
        const p = profilo();
        if (p.adesivi.includes(id)) return false;
        p.adesivi.push(id); salva(); return true;
      },
      aggiungiCompagno(id) {
        if (!id) return false;
        const p = profilo();
        if (p.compagni.includes(id)) return false;
        p.compagni.push(id); salva(); return true;
      },
      aggiungiAlbum(id) {
        if (!id) return false;
        const p = profilo();
        if (p.album.includes(id)) return false;
        p.album.push(id); salva(); return true;
      },
      segnaImpresa(id) {
        if (!id) return false;
        const p = profilo();
        if (p.imprese[id]) return false;
        p.imprese[id] = Date.now(); salva(); return true;
      },
      segnaReazione(id) {
        if (!id) return false;
        const p = profilo();
        p.reazioniViste[id] = (p.reazioniViste[id] || 0) + 1; salva(); return p.reazioniViste[id];
      },
      segnaCapitolo(uid) {
        if (!uid) return false;
        const p = profilo();
        if (p.capitoli[uid]) return false;
        p.capitoli[uid] = Date.now(); salva(); return true;
      },
      aggiungiDiario(voce) {
        const p = profilo();
        p.diario.push(Object.assign({ t: Date.now() }, voce));
        if (p.diario.length > 80) p.diario = p.diario.slice(-80);
        salva();
      },
      impostaArcade(patch) {
        const p = profilo();
        p.impostazioniArcade = Object.assign(p.impostazioniArcade || {}, patch || {});
        salva();
        return p.impostazioniArcade;
      },
      resetAvventura() {
        const id = profiloId();
        const p = profilo();
        const prima = { semi:p.semi, fiori:p.fiori, adesivi:p.adesivi, diario:p.diario };
        Object.assign(p,{semi:0,fiori:{},adesivi:[],diario:[]});
        if (salva()) return true;
        Object.assign(p,prima);
        return false;
      }
    };
  }

  window.AvventuraStore = api();
})();

#!/usr/bin/env node
"use strict";
/**
 * Server locale per l'audit dei suoni.
 *
 * Serve la pagina docs/improvement-plan/audit-suoni.html, i file audio
 * dell'app (audio/) e salva le risposte in
 * docs/improvement-plan/audit-suoni-risposte.json a ogni modifica.
 *
 * Uso: node scripts/audit-suoni-server.js   (oppure: npm run audit:suoni)
 * Indirizzo: http://127.0.0.1:4328/
 */
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const DOCS = path.join(ROOT, "docs", "improvement-plan");
const AUDIO = path.join(ROOT, "audio");
const HTML_FILE = path.join(DOCS, "audit-suoni.html");
const STATE_FILE = path.join(DOCS, "audit-suoni-risposte.json");
const HOST = "127.0.0.1";
const PORT = Number(process.env.AUDIT_SUONI_PORT || 4328);
const MAX_BODY = 2 * 1024 * 1024;

/* Segnalazioni già note, usate solo se il file delle risposte non esiste
   ancora: vengono ricavate dal file audit-suoni-risposte.json quando c'è. */
const SEGNALAZIONI_INIZIALI = {
  "syl/un": { esito: "ko", note: "Segnalazione: si sente «co»." },
  "syl/fio": { esito: "ko", note: "Segnalazione: si sente «re»." },
  "syl/il": { esito: "ko", note: "Segnalazione: si sente solo la «i»." },
  "syl/chi": { esito: "ko", note: "Segnalazione: viene letto «ci»." },
  "syl/mac": { esito: "ko", note: "Segnalazione: viene letto «ma»." },
  "syl/gio": { esito: "ko", note: "Segnalazione: sembra «gia»." },
  "syl/cor": { esito: "ko", note: "Segnalazione: la «r» non si sente." },
  "syl/vo": { esito: "ko", note: "Segnalazione: letto male." },
  "syl/lu": { esito: "ko", note: "Segnalazione: letto male." },
  "syl/po": { esito: "ko", note: "Segnalazione: letto male." }
};

function mimeFor(file) {
  if (/\.html$/i.test(file)) return "text/html; charset=utf-8";
  if (/\.mp3$/i.test(file)) return "audio/mpeg";
  if (/\.json$/i.test(file)) return "application/json; charset=utf-8";
  return "application/octet-stream";
}

function sendJson(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", c => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(new Error("corpo troppo grande"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function serveFile(req, res, file, cacheControl) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("File non trovato");
      return;
    }
    const type = mimeFor(file);
    const range = req.headers.range;
    if (range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!m) {
        res.writeHead(416, { "Content-Range": `bytes */${st.size}` });
        res.end();
        return;
      }
      let start, end;
      if (m[1] === "" && m[2] === "") {
        res.writeHead(416, { "Content-Range": `bytes */${st.size}` });
        res.end();
        return;
      }
      if (m[1] === "") {
        const len = Number(m[2]);
        start = Math.max(0, st.size - len);
        end = st.size - 1;
      } else {
        start = Number(m[1]);
        end = m[2] === "" ? st.size - 1 : Math.min(Number(m[2]), st.size - 1);
      }
      if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= st.size) {
        res.writeHead(416, { "Content-Range": `bytes */${st.size}` });
        res.end();
        return;
      }
      res.writeHead(206, {
        "Content-Type": type,
        "Content-Range": `bytes ${start}-${end}/${st.size}`,
        "Accept-Ranges": "bytes",
        "Content-Length": end - start + 1,
        "Cache-Control": cacheControl || "no-store"
      });
      fs.createReadStream(file, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, {
      "Content-Type": type,
      "Content-Length": st.size,
      "Accept-Ranges": "bytes",
      "Cache-Control": cacheControl || "no-store"
    });
    fs.createReadStream(file).pipe(res);
  });
}

function readJsonFile(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    return fallback;
  }
}

function prettyClip(key) {
  return String(key)
    .replace(/^lezione-/, "Lezione ")
    .replace(/^spiega-/, "Spiega ")
    .replace(/^riepiloga-/, "Riepiloga ")
    .replace(/-/g, " ");
}

/* Costruisce l'elenco completo dei suoni dai manifest e dalla libreria fonemi. */
function buildDati() {
  const manifest = readJsonFile(path.join(AUDIO, "manifest.json"), null);
  const clips = readJsonFile(path.join(AUDIO, "clips", "manifest.json"), {});
  const fonemiMod = require(path.join(ROOT, "js", "fonemi.js"));
  const groups = (manifest && manifest.groups) || {};
  const exists = rel => {
    try { return !!rel && fs.existsSync(path.join(ROOT, rel)); } catch (e) { return false; }
  };

  const itemsFor = (groupId, map, make) => {
    if (!map || typeof map !== "object") return [];
    return Object.keys(map).map(key => {
      const entry = map[key] || {};
      let info;
      try { info = make(key, entry); } catch (e) { info = null; }
      if (!info) return null;
      const file = entry.file || info.s || "";
      return {
        id: `${groupId}/${key}`,
        g: groupId,
        k: key,
        t: info.t || key,
        spoken: entry.spoken || info.spoken || key,
        s: file,
        d: typeof info.d === "number" ? info.d : (typeof entry.dur === "number" ? entry.dur : (typeof entry.durata === "number" ? entry.durata : null)),
        ipa: info.ipa || entry.ipa || null,
        missing: !exists(file)
      };
    }).filter(Boolean);
  };

  const out = [];

  /* Sillabe: ogni voce del manifest più le eventuali varianti fonetiche
     (per esempio sa → za di CASA, zio → dzjo/tsjo). */
  const sylItems = [];
  for (const key of Object.keys(groups.syl || {})) {
    const entry = groups.syl[key] || {};
    const baseFile = entry.file || `audio/syl/${key}.mp3`;
    sylItems.push({
      id: `syl/${key}`,
      g: "syl",
      k: key,
      t: key,
      spoken: entry.spoken || key,
      s: baseFile,
      d: typeof entry.dur === "number" ? entry.dur : null,
      ipa: entry.ipa || null,
      missing: !exists(baseFile)
    });
    if (entry.varianti && typeof entry.varianti === "object") {
      for (const [variantKey, variant] of Object.entries(entry.varianti)) {
        if (!variant || typeof variant !== "object") continue;
        const file = variant.file || "";
        sylItems.push({
          id: `syl/${key}/${variantKey}`,
          g: "syl",
          k: `${key}/${variantKey}`,
          t: `${key} (${variantKey})`,
          spoken: entry.spoken || key,
          s: file,
          d: typeof variant.dur === "number" ? variant.dur : null,
          ipa: variant.ipa || null,
          missing: !exists(file)
        });
      }
    }
  }
  out.push({ id: "syl", label: "Sillabe", items: sylItems });

  out.push({
    id: "parole",
    label: "Parole",
    items: itemsFor("parole", groups.parole, (key, entry) => ({
      t: key, s: `audio/parole/${key}.mp3`, spoken: entry.spoken || key
    }))
  });

  /* Fonemi: la libreria in js/fonemi.js è la fonte dei nomi e degli IPA. */
  const fonemiItems = ((fonemiMod && fonemiMod.ID_FONEMI) || []).map(id => {
    const f = fonemiMod.FONEMI[id] || {};
    const file = (fonemiMod.CARTELLA || "audio/fonemi/") + (f.file || `${id}.mp3`);
    return {
      id: `fonemi/${id}`,
      g: "fonemi",
      k: id,
      t: id,
      spoken: id,
      s: file,
      d: null,
      ipa: f.ipa || null,
      missing: !exists(file)
    };
  });
  out.push({ id: "fonemi", label: "Fonemi", items: fonemiItems });

  out.push({
    id: "frasi",
    label: "Frasi",
    items: itemsFor("frasi", groups.frasi, (key, entry) => ({
      t: entry.spoken || `Frase ${key}`, s: `audio/frasi/${String(key).padStart(2, "0")}.mp3`, spoken: entry.spoken || ""
    }))
  });

  out.push({
    id: "frasiViaggio",
    label: "Frasi del viaggio",
    items: itemsFor("frasiViaggio", groups.frasiViaggio, (key, entry) => ({
      t: entry.spoken || key, s: `audio/frasiViaggio/${key}.mp3`, spoken: entry.spoken || ""
    }))
  });

  out.push({
    id: "ui",
    label: "Battute e consegne",
    items: itemsFor("ui", groups.ui, (key, entry) => ({
      t: entry.spoken || key, s: entry.file || "", spoken: entry.spoken || ""
    }))
  });

  const clipItems = (clips && typeof clips === "object" ? Object.keys(clips) : []).map(key => {
    const entry = clips[key] || {};
    const file = entry.file || `audio/clips/${key}.mp3`;
    return {
      id: `clips/${key}`,
      g: "clips",
      k: key,
      t: prettyClip(key),
      spoken: "",
      s: file,
      d: typeof entry.durata === "number" ? entry.durata : (typeof entry.dur === "number" ? entry.dur : null),
      ipa: null,
      missing: !exists(file)
    };
  });
  out.push({ id: "clips", label: "Clip: lezioni e spiegazioni", items: clipItems });

  let total = 0;
  for (const g of out) {
    g.count = g.items.length;
    total += g.items.length;
  }

  const state = readJsonFile(STATE_FILE, null);
  const segnalazioni = (state && state.results && typeof state.results === "object")
    ? state.results
    : SEGNALAZIONI_INIZIALI;

  return {
    voice: manifest ? { voice: manifest.voice, model: manifest.model, engine: manifest.engine, language: manifest.language } : null,
    total,
    groups: out,
    segnalazioni
  };
}

function normalizeState(data) {
  const results = {};
  if (data && data.results && typeof data.results === "object" && !Array.isArray(data.results)) {
    for (const [id, raw] of Object.entries(data.results)) {
      if (!raw || typeof raw !== "object") continue;
      const esito = raw.esito === "ok" || raw.esito === "ko" ? raw.esito : "";
      const note = typeof raw.note === "string" ? raw.note.slice(0, 4000) : "";
      if (esito || note) results[String(id)] = { esito, note };
    }
  }
  return {
    version: 1,
    savedAt: new Date().toISOString(),
    results
  };
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://127.0.0.1");
    const p = url.pathname;

    if (req.method === "GET" && (p === "/" || p === "/audit-suoni.html")) {
      serveFile(req, res, HTML_FILE, "no-store");
      return;
    }

    if (req.method === "GET" && p === "/api/health") {
      sendJson(res, 200, { ok: true, pid: process.pid, stateFile: path.relative(ROOT, STATE_FILE) });
      return;
    }

    if (req.method === "GET" && p === "/api/dati") {
      sendJson(res, 200, buildDati());
      return;
    }

    if (p === "/api/state") {
      if (req.method === "GET") {
        try {
          const txt = fs.readFileSync(STATE_FILE, "utf8");
          const data = JSON.parse(txt);
          if (data && typeof data === "object" && data.results && typeof data.results === "object") {
            sendJson(res, 200, data);
          } else {
            sendJson(res, 200, {});
          }
        } catch (e) {
          sendJson(res, 200, {});
        }
        return;
      }
      if (req.method === "POST") {
        let data;
        try {
          data = JSON.parse(await readBody(req));
        } catch (e) {
          sendJson(res, 400, { ok: false, error: "JSON non valido" });
          return;
        }
        if (!data || typeof data !== "object" || Array.isArray(data)) {
          sendJson(res, 400, { ok: false, error: "Formato non valido" });
          return;
        }
        const state = normalizeState(data);
        const tmp = STATE_FILE + ".tmp";
        fs.writeFileSync(tmp, JSON.stringify(state, null, 2) + "\n");
        fs.renameSync(tmp, STATE_FILE);
        sendJson(res, 200, { ok: true, savedAt: state.savedAt });
        return;
      }
      sendJson(res, 405, { ok: false, error: "Metodo non ammesso" });
      return;
    }

    if (req.method === "GET" && p.startsWith("/audio/")) {
      let rel;
      try { rel = decodeURIComponent(p.slice("/audio/".length)); }
      catch (e) { res.writeHead(400); res.end(); return; }
      const file = path.resolve(AUDIO, rel);
      if (!file.startsWith(AUDIO + path.sep) || !/\.mp3$/i.test(file)) {
        res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Non ammesso");
        return;
      }
      serveFile(req, res, file, "public, max-age=300");
      return;
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Non trovato");
  } catch (e) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Errore interno: " + (e && e.message ? e.message : "sconosciuto"));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Audit dei suoni: http://${HOST}:${PORT}/`);
  console.log(`Risposte salvate in: ${path.relative(ROOT, STATE_FILE)}`);
});

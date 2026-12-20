#!/usr/bin/env node
"use strict";
/**
 * Server locale della checklist di audit della voce.
 *
 * Serve la pagina (docs/improvement-plan/checklist-audit-voce.html), i file
 * audio dell'app (audio/) e salva le risposte in
 * docs/improvement-plan/audit-voce-risposte.json a ogni modifica.
 *
 * Uso: node scripts/checklist-voce-server.js
 * Indirizzo: http://127.0.0.1:4327/
 */
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const DOCS = path.join(ROOT, "docs", "improvement-plan");
const AUDIO = path.join(ROOT, "audio");
const HTML_FILE = path.join(DOCS, "checklist-audit-voce.html");
const STATE_FILE = path.join(DOCS, "audit-voce-risposte.json");
const HOST = "127.0.0.1";
const PORT = Number(process.env.CHECKLIST_PORT || 4327);
const MAX_BODY = 256 * 1024;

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

/* Elenco sillabe del viaggio e frasi, letto dai dati dell'app. */
function buildDati() {
  const V = require(path.join(ROOT, "js", "viaggio-dati.js"));
  const manifest = JSON.parse(fs.readFileSync(path.join(AUDIO, "manifest.json"), "utf8"));
  const groups = manifest.groups || {};
  const famName = {};
  (V.FAMIGLIE || []).forEach(f => { famName[f.id] = f.nome; });
  const exists = rel => { try { return !!rel && fs.existsSync(path.join(ROOT, rel)); } catch (e) { return false; } };
  const sillabe = (V.UNITA || [])
    .filter(u => u.tipo === "sillaba" && u.famiglia !== "VOCALI")
    .map(u => {
      const key = String(u.testo).toLowerCase();
      const entry = groups.syl && groups.syl[key];
      return { t: u.testo, f: famName[u.famiglia] || u.famiglia, s: entry && exists(entry.file) ? entry.file : null };
    });
  const frasi = (V.FRASI || []).map(f => {
    const entry = groups.frasiViaggio && groups.frasiViaggio[f.id];
    return { id: f.id, t: f.testo, s: entry && exists(entry.file) ? entry.file : null };
  });
  return { sillabe, frasi };
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://127.0.0.1");
    const p = url.pathname;

    if (req.method === "GET" && (p === "/" || p === "/checklist-audit-voce.html")) {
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
          sendJson(res, 200, JSON.parse(txt));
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
        const state = {
          savedAt: new Date().toISOString(),
          results: data.results && typeof data.results === "object" && !Array.isArray(data.results) ? data.results : {},
          final: data.final && typeof data.final === "object" && !Array.isArray(data.final) ? data.final : {}
        };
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
    res.end("Errore interno");
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Checklist voce: http://${HOST}:${PORT}/`);
  console.log(`Risposte salvate in: ${path.relative(ROOT, STATE_FILE)}`);
});

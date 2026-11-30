"use strict";
/**
 * Utility condivise dagli script Android: percorsi, credenziali, strumenti SDK.
 *
 * La keystore vive FUORI dal repository (predefinito: ~/.sillabe-in-gioco/android)
 * e non viene mai letta da git né stampata nei log. Le credenziali possono
 * arrivare da variabili d'ambiente oppure dal file credentials.env accanto
 * alla keystore (permessi 600).
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..", "..");
const ANDROID_DIR = path.join(ROOT, "android");
const DIST = path.join(ROOT, "dist");
const ASSETLINKS = path.join(ANDROID_DIR, "assetlinks.json");
const pkg = require(path.join(ROOT, "package.json"));

const PACKAGE_NAME = "it.sillabeingioco.twa";
const DEFAULT_ALIAS = "sillabe";

const KEYSTORE_DIR = process.env.SILLABE_KEYSTORE_DIR
  || path.join(os.homedir(), ".sillabe-in-gioco", "android");
const KEYSTORE_PATH = process.env.ANDROID_KEYSTORE_PATH || path.join(KEYSTORE_DIR, "release.jks");
const CREDENTIALS_FILE = path.join(KEYSTORE_DIR, "credentials.env");

function parseEnvFile(file) {
  const out = {};
  if (!fs.existsSync(file)) return out;
  for (const raw of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq < 1) continue;
    out[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
  }
  return out;
}

/** Carica credentials.env senza sovrascrivere ciò che è già nell'ambiente. */
function loadCredentials() {
  const fromFile = parseEnvFile(CREDENTIALS_FILE);
  const merged = {
    ANDROID_KEYSTORE_PATH: process.env.ANDROID_KEYSTORE_PATH || fromFile.ANDROID_KEYSTORE_PATH || KEYSTORE_PATH,
    ANDROID_KEYSTORE_PASSWORD: process.env.ANDROID_KEYSTORE_PASSWORD || fromFile.ANDROID_KEYSTORE_PASSWORD || "",
    ANDROID_KEY_ALIAS: process.env.ANDROID_KEY_ALIAS || fromFile.ANDROID_KEY_ALIAS || DEFAULT_ALIAS,
    ANDROID_KEY_PASSWORD: process.env.ANDROID_KEY_PASSWORD || fromFile.ANDROID_KEY_PASSWORD || ""
  };
  if (!merged.ANDROID_KEY_PASSWORD) merged.ANDROID_KEY_PASSWORD = merged.ANDROID_KEYSTORE_PASSWORD;
  if (process.env.ANDROID_KEYSTORE_PATH && fromFile.ANDROID_KEYSTORE_PATH) {
    // In CI il percorso è deciso dal workflow: niente sorprese.
    merged.ANDROID_KEYSTORE_PATH = process.env.ANDROID_KEYSTORE_PATH;
  }
  return merged;
}

function findAndroidHome() {
  return process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || null;
}

/** Restituisce il percorso di un eseguibile nella build-tools più recente. */
function buildTool(name) {
  const home = findAndroidHome();
  if (!home) throw new Error("ANDROID_HOME/ANDROID_SDK_ROOT non impostato: serve l'SDK Android.");
  const dir = path.join(home, "build-tools");
  if (!fs.existsSync(dir)) throw new Error("manca " + dir + ": installa le build-tools con sdkmanager.");
  const versions = fs.readdirSync(dir)
    .filter(v => fs.existsSync(path.join(dir, v, name)))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  if (!versions.length) throw new Error("manca " + name + " in " + dir + ".");
  return path.join(dir, versions[versions.length - 1], name);
}

function run(cmd, args, opts = {}) {
  const result = require("child_process").spawnSync(cmd, args, { encoding: "utf8", ...opts });
  const output = (result.stdout || "") + (result.stderr || "");
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const err = new Error(`${path.basename(cmd)} è uscito con codice ${result.status}`);
    err.stdout = result.stdout;
    err.stderr = result.stderr;
    err.output = output;
    throw err;
  }
  return output;
}

function keystoreFingerprint(credentials) {
  const out = execFileSync("keytool", [
    "-list", "-v",
    "-keystore", credentials.ANDROID_KEYSTORE_PATH,
    "-storepass", credentials.ANDROID_KEYSTORE_PASSWORD,
    "-alias", credentials.ANDROID_KEY_ALIAS
  ], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  const m = out.match(/SHA256:\s*([0-9A-F:]{95})/i);
  if (!m) throw new Error("impossibile leggere l'impronta SHA-256 dalla keystore.");
  return m[1].toUpperCase();
}

function readAssetlinks() {
  if (!fs.existsSync(ASSETLINKS)) return [];
  try {
    const data = JSON.parse(fs.readFileSync(ASSETLINKS, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch (e) {
    throw new Error("assetlinks.json non è JSON valido: " + e.message);
  }
}

function assetlinkFingerprints() {
  const out = [];
  for (const entry of readAssetlinks()) {
    const target = entry && entry.target;
    if (target && target.namespace === "android_app" && target.package_name === PACKAGE_NAME) {
      out.push(...(target.sha256_cert_fingerprints || []));
    }
  }
  return out.map(f => f.toUpperCase().replace(/\s+/g, ""));
}

/** Scrive/aggiorna android/assetlinks.json con l'impronta della chiave. */
function writeAssetlinks(fingerprint) {
  const fp = fingerprint.toUpperCase();
  let entries = readAssetlinks();
  const ours = {
    relation: ["delegate_permission/common.handle_all_urls"],
    target: {
      namespace: "android_app",
      package_name: PACKAGE_NAME,
      sha256_cert_fingerprints: [fp]
    }
  };
  const idx = entries.findIndex(e => e && e.target && e.target.namespace === "android_app"
    && e.target.package_name === PACKAGE_NAME);
  if (idx >= 0) entries[idx] = ours;
  else entries.push(ours);
  fs.writeFileSync(ASSETLINKS, JSON.stringify(entries, null, 2) + "\n");
  return fp;
}

module.exports = {
  ROOT, ANDROID_DIR, DIST, ASSETLINKS, PACKAGE_NAME,
  KEYSTORE_DIR, KEYSTORE_PATH, CREDENTIALS_FILE,
  version: pkg.version,
  loadCredentials, keystoreFingerprint, readAssetlinks, assetlinkFingerprints,
  writeAssetlinks, buildTool, findAndroidHome, run, parseEnvFile
};

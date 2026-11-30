#!/usr/bin/env node
/**
 * Crea (solo se non esiste) la keystore di firma Android e aggiorna
 * android/assetlinks.json con la sua impronta SHA-256.
 *
 * - RSA 4096 bit, validità 10.000 giorni (~27 anni): stessa chiave per tutte
 *   le versioni future dell'app.
 * - la chiave NON sta nel repository: predefinito ~/.sillabe-in-gioco/android/release.jks
 * - le password finiscono in credentials.env accanto alla chiave (permessi 600)
 *   oppure arrivano da variabili d'ambiente / GitHub Actions Secrets.
 *
 * Uso:
 *   node scripts/android/keystore.js             crea se manca, stampa l'impronta
 *   node scripts/android/keystore.js --print     stampa solo percorso e impronta
 *   node scripts/android/keystore.js --fingerprint  stampa solo l'impronta
 */
"use strict";

const fs = require("fs");
const crypto = require("crypto");
const { execFileSync } = require("child_process");
const lib = require("./lib");

function generatePassword() {
  // 32 caratteri alfanumerici: niente caratteri che le shell o i file .env
  // debbano proteggere.
  return crypto.randomBytes(24).toString("base64").replace(/[^A-Za-z0-9]/g, "").slice(0, 32);
}

function createKeystore() {
  fs.mkdirSync(lib.KEYSTORE_DIR, { recursive: true });
  const password = generatePassword();
  const alias = process.env.ANDROID_KEY_ALIAS || "sillabe";

  execFileSync("keytool", [
    "-genkeypair",
    "-keystore", lib.KEYSTORE_PATH,
    "-storetype", "PKCS12",
    "-alias", alias,
    "-keyalg", "RSA",
    "-keysize", "4096",
    "-sigalg", "SHA256withRSA",
    "-validity", "10000",
    "-storepass", password,
    "-keypass", password,
    "-dname", "CN=Sillabe in Gioco, OU=Android, O=Livio Luppino, C=IT"
  ], { stdio: ["ignore", "pipe", "pipe"] });

  fs.writeFileSync(lib.CREDENTIALS_FILE, [
    "# Credenziali della chiave di firma Android di Sillabe in Gioco.",
    "# NON committare questo file e non allegarlo mai alle release.",
    "# Backup: vedi docs/ANDROID.md",
    "ANDROID_KEYSTORE_PATH=" + lib.KEYSTORE_PATH,
    "ANDROID_KEYSTORE_PASSWORD=" + password,
    "ANDROID_KEY_ALIAS=" + alias,
    "ANDROID_KEY_PASSWORD=" + password,
    ""
  ].join("\n"), { mode: 0o600 });
  try { fs.chmodSync(lib.CREDENTIALS_FILE, 0o600); } catch (_) { /* exFAT senza permessi POSIX */ }

  console.log("✔ keystore creata: " + lib.KEYSTORE_PATH);
  console.log("  credenziali:      " + lib.CREDENTIALS_FILE + " (permessi 600)");
  console.log("  alias:            " + alias);
  console.log("");
  console.log("  ⚠  Fai subito il backup di ENTRAMBI i file in un luogo sicuro.");
  console.log("     Senza questa chiave non potrai più aggiornare l'app installata.");
}

function main() {
  const args = process.argv.slice(2);
  const wantsPrint = args.includes("--print");
  const wantsFingerprint = args.includes("--fingerprint");

  if (!fs.existsSync(lib.KEYSTORE_PATH)) {
    if (wantsPrint || wantsFingerprint) {
      console.error("✖ keystore assente: " + lib.KEYSTORE_PATH);
      process.exit(1);
    }
    createKeystore();
  } else if (!wantsFingerprint) {
    console.log("• keystore già presente: " + lib.KEYSTORE_PATH);
  }

  const credentials = lib.loadCredentials();
  if (!fs.existsSync(credentials.ANDROID_KEYSTORE_PATH)) {
    console.error("✖ keystore assente: " + credentials.ANDROID_KEYSTORE_PATH);
    process.exit(1);
  }
  if (!credentials.ANDROID_KEYSTORE_PASSWORD) {
    console.error("✖ password assente: imposta ANDROID_KEYSTORE_PASSWORD o crea " + lib.CREDENTIALS_FILE);
    process.exit(1);
  }

  const fingerprint = lib.keystoreFingerprint(credentials);
  if (wantsFingerprint) {
    console.log(fingerprint);
    return;
  }

  lib.writeAssetlinks(fingerprint);
  console.log("✔ impronta SHA-256: " + fingerprint);
  console.log("✔ assetlinks.json aggiornato: " + lib.ASSETLINKS);
}

main();

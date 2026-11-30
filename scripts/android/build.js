#!/usr/bin/env node
/**
 * Build Android di distribuzione: crea la keystore se manca, compila l'APK
 * release firmato, lo allinea, lo verifica (v1/v2/v3) e lo copia in dist/
 * insieme al suo SHA-256.
 *
 * Uso: node scripts/android/build.js
 *      npm run build:android
 *
 * Richiede JDK 17+, Android SDK (ANDROID_HOME) e build-tools.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const os = require("os");
const { execFileSync } = require("child_process");
const lib = require("./lib");

function cleanJunk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "._" || entry.name.startsWith("._") || entry.name === ".DS_Store") {
      fs.rmSync(path.join(dir, entry.name), { force: true, recursive: true });
    } else if (entry.isDirectory()) {
      cleanJunk(path.join(dir, entry.name));
    }
  }
}

const BUILD_DIR = process.env.SILLABE_ANDROID_BUILD_DIR
  || path.join(os.tmpdir(), "sillabe-android-build");

function sha256(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function main() {
  // 1. Chiave: creata una sola volta, poi riusata per sempre.
  if (!fs.existsSync(lib.KEYSTORE_PATH)) {
    execFileSync(process.execPath, [path.join(__dirname, "keystore.js")], { stdio: "inherit" });
  }
  const credentials = lib.loadCredentials();
  if (!fs.existsSync(credentials.ANDROID_KEYSTORE_PATH)) {
    throw new Error("keystore assente: " + credentials.ANDROID_KEYSTORE_PATH);
  }
  if (!credentials.ANDROID_KEYSTORE_PASSWORD) {
    throw new Error("password keystore assente: imposta ANDROID_KEYSTORE_PASSWORD o crea " + lib.CREDENTIALS_FILE);
  }

  // assetlinks.json deve rispecchiare la chiave con cui firmiamo davvero.
  const fingerprint = lib.keystoreFingerprint(credentials);
  const published = lib.assetlinkFingerprints();
  if (!published.includes(fingerprint)) {
    console.log("• assetlinks.json non conteneva l'impronta corrente: aggiornato");
    lib.writeAssetlinks(fingerprint);
  }
  console.log("• chiave: " + credentials.ANDROID_KEYSTORE_PATH + " (alias " + credentials.ANDROID_KEY_ALIAS + ")");
  console.log("• SHA-256: " + fingerprint);

  // 2. Su volumi exFAT macOS crea file ._ accanto a ogni file: aapt li rifiuta.
  cleanJunk(path.join(lib.ANDROID_DIR, "app", "src", "main", "res"));

  // 3. Build
  const gradlew = path.join(lib.ANDROID_DIR, "gradlew");
  console.log("• gradlew :app:assembleRelease");
  execFileSync(gradlew, [":app:assembleRelease", "--no-daemon"], {
    cwd: lib.ANDROID_DIR,
    stdio: "inherit",
    env: {
      ...process.env,
      ANDROID_HOME: process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || "",
      ANDROID_KEYSTORE_PATH: credentials.ANDROID_KEYSTORE_PATH,
      ANDROID_KEYSTORE_PASSWORD: credentials.ANDROID_KEYSTORE_PASSWORD,
      ANDROID_KEY_ALIAS: credentials.ANDROID_KEY_ALIAS,
      ANDROID_KEY_PASSWORD: credentials.ANDROID_KEY_PASSWORD,
      SILLABE_ANDROID_BUILD_DIR: BUILD_DIR
    }
  });

  const outDir = path.join(BUILD_DIR, "app", "outputs", "apk", "release");
  const built = fs.readdirSync(outDir).filter(f => f.endsWith(".apk"));
  if (built.length !== 1) {
    throw new Error("atteso un solo APK in " + outDir + ", trovati: " + built.join(", "));
  }

  // 4. Copia in dist con il nome della release
  fs.mkdirSync(lib.DIST, { recursive: true });
  const target = path.join(lib.DIST, `SillabeInGioco-Android-${lib.version}.apk`);
  fs.copyFileSync(path.join(outDir, built[0]), target);
  const digest = sha256(target);
  fs.writeFileSync(target + ".sha256", digest + "  " + path.basename(target) + "\n");

  console.log("✔ " + path.relative(lib.ROOT, target));
  console.log("  sha256 " + digest);

  // 5. Verifica: se non passa, l'APK non è pubblicabile e il processo esce 1.
  execFileSync(process.execPath, [path.join(__dirname, "verify-apk.js"), target], { stdio: "inherit" });
}

try {
  main();
} catch (e) {
  console.error("✖ " + e.message);
  process.exit(1);
}

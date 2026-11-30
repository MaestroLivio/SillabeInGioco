#!/usr/bin/env node
/**
 * Verifica che un APK sia davvero pronto per la distribuzione:
 *   - allineato (zipalign)
 *   - firmato con v1, v2 e v3
 *   - certificato corrispondente all'impronta pubblicata in assetlinks.json
 *   - package/versione coerenti con package.json
 *   - non debuggable
 *
 * Uso: node scripts/android/verify-apk.js [file.apk ...]
 * Senza argomenti controlla dist/SillabeInGioco-Android-<versione>.apk.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const lib = require("./lib");

function fail(msg) {
  console.error("✖ " + msg);
  process.exitCode = 1;
}

function main() {
  const args = process.argv.slice(2);
  const apks = args.length
    ? args
    : [path.join(lib.DIST, `SillabeInGioco-Android-${lib.version}.apk`)];

  const expectedFingerprints = lib.assetlinkFingerprints();
  if (!expectedFingerprints.length) {
    fail("android/assetlinks.json non contiene l'impronta per " + lib.PACKAGE_NAME);
  }

  for (const apk of apks) {
    if (!fs.existsSync(apk)) { fail("APK assente: " + apk); continue; }
    console.log("— " + path.relative(lib.ROOT, apk));

    // 1. Allineamento
    try {
      lib.run(lib.buildTool("zipalign"), ["-c", "-v", "4", apk]);
      console.log("✔ allineato (zipalign 4 byte)");
    } catch (e) {
      fail("non allineato: " + String(e.stderr || e.message).trim());
    }

    // 2. Firma v1/v2/v3 + certificato
    let out;
    try {
      // --min-sdk-version 23 obbliga apksigner a verificare anche lo schema v1
      // (con minSdk 24 lo considererebbe superfluo e riporterebbe "false").
      out = lib.run(lib.buildTool("apksigner"), [
        "verify", "--verbose", "--print-certs", "--min-sdk-version", "23", apk
      ]);
    } catch (e) {
      fail("firma non valida: " + String(e.output || e.stderr || e.message));
      continue;
    }
    const schemes = { v1: null, v2: null, v3: null };
    for (const line of out.split(/\r?\n/)) {
      let m = line.match(/^Verified using v1 scheme \(JAR signing\): (true|false)/i);
      if (m) schemes.v1 = m[1].toLowerCase() === "true";
      m = line.match(/^Verified using v2 scheme \(APK Signature Scheme v2\): (true|false)/i);
      if (m) schemes.v2 = m[1].toLowerCase() === "true";
      m = line.match(/^Verified using v3 scheme \(APK Signature Scheme v3\): (true|false)/i);
      if (m) schemes.v3 = m[1].toLowerCase() === "true";
    }
    for (const [scheme, ok] of Object.entries(schemes)) {
      if (ok) console.log("✔ firma " + scheme);
      else fail("firma " + scheme + " assente o non valida");
    }

    const cert = out.match(/certificate SHA-256 digest:\s*([0-9a-f]{64})/i);
    if (!cert) {
      fail("impossibile leggere l'impronta del certificato");
    } else {
      const fp = cert[1].toUpperCase().match(/.{2}/g).join(":");
      if (expectedFingerprints.includes(fp)) {
        console.log("✔ certificato = assetlinks.json (" + fp + ")");
      } else {
        fail("certificato " + fp + " diverso da assetlinks.json (" + expectedFingerprints.join(", ") + ")");
      }
    }

    // 3. Identità e versione
    let badging;
    try {
      badging = lib.run(lib.buildTool("aapt2"), ["dump", "badging", apk]);
    } catch (e) {
      fail("aapt2 non riesce a leggere l'APK: " + String(e.stderr || e.message));
      continue;
    }
    const pkgName = (badging.match(/package: name='([^']+)'/) || [])[1];
    const versionName = (badging.match(/versionName='([^']+)'/) || [])[1];
    const versionCode = (badging.match(/versionCode='([^']+)'/) || [])[1];
    if (pkgName === lib.PACKAGE_NAME) console.log("✔ package " + pkgName);
    else fail("package " + pkgName + " ≠ " + lib.PACKAGE_NAME);
    if (versionName === lib.version) console.log("✔ versione " + versionName + " (code " + versionCode + ")");
    else fail("versione APK " + versionName + " ≠ package.json " + lib.version);

    const [major, minor, patch] = lib.version.split(".").map(Number);
    const expectedCode = String(major * 10000 + minor * 100 + patch);
    if (versionCode === expectedCode) console.log("✔ versionCode " + versionCode);
    else fail("versionCode " + versionCode + " ≠ atteso " + expectedCode);

    // 4. Mai un APK debuggable in distribuzione
    try {
      const tree = lib.run(lib.buildTool("aapt2"), ["dump", "xmltree", "--file", "AndroidManifest.xml", apk]);
      if (/debuggable/.test(tree)) fail("il manifest dichiara android:debuggable");
      else console.log("✔ non debuggable");
    } catch (e) {
      fail("controllo debuggable fallito: " + String(e.stderr || e.message));
    }

    if (process.exitCode) {
      console.error("✖ " + path.basename(apk) + " NON è pubblicabile");
    } else {
      console.log("✔ " + path.basename(apk) + " firmato, allineato e verificato");
    }
  }
}

main();

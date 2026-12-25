"use strict";
/**
 * Audit visivo strutturale.
 *
 * Verifica le promesse della veste grafica che gli altri test non coprono:
 * la home non deve schiacciare il saluto, il cielo decorativo deve esserci,
 * la mascotte deve essere disegnata, la TV deve restare 16:9, gli ambienti
 * devono cambiare davvero e la modalità concentrazione deve spegnere il
 * movimento. Gira headless (nessuna cattura immagine) e quindi anche in CI.
 *
 * Uso: npx electron scripts/visual-audit.js
 */
const { app, BrowserWindow } = require("electron");
const path = require("path");

const ROOT = path.join(__dirname, "..");
app.disableHardwareAcceleration();
app.commandLine.appendSwitch("mute-audio");

const checks = [];
function check(name, ok, detail) {
  checks.push({ name, ok: !!ok, detail });
  console.log((ok ? "✔ " : "✖ ") + name + (detail ? " — " + detail : ""));
}

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 1180,
    height: 900,
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  await win.loadFile(path.join(ROOT, "index.html"));
  await new Promise(r => setTimeout(r, 900));

  const js = code => win.webContents.executeJavaScript(code);

  /* --- HOME / NIDO + PERCORSI ----------------------------------------- */
  const home = await js(`(() => {
    settings.theme = "day"; settings.focusMode = false; applySettings();
    showScreen("home");
    const copy = document.querySelector("#avNidoSub");
    const decor = document.querySelector(".skydecor");
    const bear = document.querySelector("#av-nido .av-lino svg");
    return {
      copyWidth: copy ? copy.getBoundingClientRect().width : 0,
      nido: !!document.querySelector("#av-nido #avContinueBtn"),
      percorsi: !!document.querySelector("#avPercorsiBtn"),
      diary: !!document.querySelector("#avDiaryBtn"),
      legacy: !!document.querySelector(".home-grid"),
      decor: !!decor && getComputedStyle(decor).display !== "none",
      decorChildren: decor ? decor.children.length : 0,
      bear: !!bear,
      overflowX: document.documentElement.scrollWidth - innerWidth,
      fonts: getComputedStyle(document.querySelector("#avNidoTitle")).fontFamily
    };
  })()`);
  check("home: saluto non schiacciato", home.copyWidth >= 280, Math.round(home.copyWidth) + "px");
  check("home: Nido con Lino, Continua, Percorsi e Diario", home.nido && home.percorsi && home.diary);
  check("home: niente vecchia griglia e fisarmonica", !home.legacy);
  check("home: tachitoscopio nella tab Allenamento", await js(`(() => { PercorsiDebug.apri("allenamento"); return !!document.querySelector("#p-panel-allenamento #tachyOpenBtn") && document.querySelector("#screen-percorsi").classList.contains("active"); })()`));
  check("home: cielo decorativo presente", home.decor && home.decorChildren >= 4, String(home.decorChildren));
  check("home: mascotte disegnata (SVG)", home.bear);
  check("home: nessuno scorrimento orizzontale", home.overflowX <= 0, home.overflowX + "px");
  check("home: carattere arrotondato attivo", /Baloo|Fredoka|Rounded/i.test(home.fonts), home.fonts);

  /* --- AMBIENTI E CONCENTRAZIONE -------------------------------------- */
  const themes = await js(`(() => {
    const out = {};
    ["day", "night", "prato", "mare"].forEach(t => {
      settings.theme = t; applySettings();
      out[t] = {
        cls: document.body.className,
        bg: getComputedStyle(document.body).backgroundImage.slice(0, 60)
      };
    });
    settings.theme = "day"; applySettings();
    settings.focusMode = true; applySettings();
    const focusDecor = getComputedStyle(document.querySelector(".skydecor")).display;
    settings.focusMode = false; applySettings();
    return { out, focusDecor };
  })()`);
  ["night", "prato", "mare"].forEach(t => {
    const o = themes.out[t];
    check("ambiente " + t + " attivo", o.cls.includes("theme-" + t) && o.bg !== themes.out.day.bg);
  });
  check("concentrazione: cielo fermo", themes.focusDecor === "none", themes.focusDecor);

  /* --- LIVELLO: TV 16:9, caselle, tessere ----------------------------- */
  const level = await js(`(() => {
    startLevel(0);
    const media = document.querySelector("#tvImage img, #tvImage svg");
    const r = media ? media.getBoundingClientRect() : { width: 0, height: 0 };
    return {
      media: media ? media.tagName : null,
      ratio: r.height ? r.width / r.height : 0,
      slots: document.querySelectorAll("#screen-level .slot").length,
      tiles: document.querySelectorAll("#screen-level .tile").length,
      overflowX: document.documentElement.scrollWidth - innerWidth,
      overflowY: document.documentElement.scrollHeight - innerHeight,
      screen: document.querySelector(".screen.active").id
    };
  })()`);
  check("livello: schermata attiva", level.screen === "screen-level", level.screen);
  check("livello: scena presente", !!level.media, level.media);
  check("livello: scena in 16:9", Math.abs(level.ratio - 16 / 9) < 0.08, level.ratio.toFixed(3));
  check("livello: caselle e tessere presenti", level.slots >= 4 && level.tiles >= 4, level.slots + " caselle, " + level.tiles + " tessere");
  check("livello: nessuno scorrimento", level.overflowX <= 0 && level.overflowY <= 1, level.overflowX + "x / " + level.overflowY + "y");

  /* --- RISULTATI: stelle in sequenza ---------------------------------- */
  const results = await js(`(() => {
    startLevel(0);
    showResults(3, 20);
    const stars = Array.from(document.querySelectorAll("#resultsStars .star"));
    /* Con «Riduci movimento» di sistema la media query dell'app spegne
       l'animazione (e i ritardi calcolati tornano 0s anche su un runner CI):
       in quel caso restano validi i ritardi dichiarati dall'app, che sono la
       scaletta vera delle stelle. */
    const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ritardi = stars.map(s => ridotto ? s.style.animationDelay : getComputedStyle(s).animationDelay);
    return { stars: stars.length, ritardi, ridotto, label: document.querySelector("#resultsStars").getAttribute("aria-label") };
  })()`);
  check("risultati: tre stelle animate", results.stars === 3 && new Set(results.ritardi).size === 3,
    results.ritardi.join(" ") + (results.ridotto ? " (movimento ridotto di sistema: ritardi dichiarati)" : ""));
  check("risultati: etichetta accessibile", /3 stelle/.test(results.label || ""), results.label);

  await js(`showScreen("home")`);
  const failures = checks.filter(c => !c.ok);
  if (failures.length) {
    console.log("\n✖ AUDIT VISIVO FALLITO (" + failures.length + ")");
    app.exit(1);
  } else {
    console.log("\n✔ AUDIT VISIVO SUPERATO (" + checks.length + " controlli)");
    app.exit(0);
  }
}).catch(e => {
  console.error(e);
  app.exit(1);
});

"use strict";
/**
 * Audit di layout e resa: la schermata attiva deve entrare SEMPRE tutta nella
 * finestra, senza scorrimento della pagina né scorrimenti interni, a qualunque
 * dimensione (finestra bassa, tablet, telefono). Controlla inoltre overflow
 * orizzontale, coperture della barra inferiore, target touch minimi, testo
 * troncato e presenza di "inchiostro" nelle illustrazioni.
 *
 * Uso: npx electron scripts/layout-audit.js
 */
const { app, BrowserWindow } = require("electron");
const path = require("path");

app.disableHardwareAcceleration();
app.commandLine.appendSwitch("mute-audio");

const ROOT = path.join(__dirname, "..");
const problems = [];

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 1180,
    height: 860,
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  await win.loadFile(path.join(ROOT, "index.html"));
  /* Chromium ricorda lo zoom per origine: una prova manuale a zoom ridotto
     (o il vecchio difetto desktop) lascerebbe qui una finestra CSS più grande
     del vero e l'audit non vedrebbe gli sforamenti. L'app desktop blocca lo
     zoom a 1: la misura deve partire dallo stesso valore. */
  win.webContents.setZoomFactor(1);
  await new Promise(r => setTimeout(r, 800));

  /**
   * Apre la schermata indicata e misura l'esito.
   * L'app non scorre più: si verifica che il contenuto dell'app non superi la
   * sua altezza (app.scrollHeight vs clientHeight) e che nessun contenitore
   * abbia una barra di scorrimento propria.
   */
  const audit = async (label, code) => {
    const r = await win.webContents.executeJavaScript(`(async () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms));
      window.__fitDebug = [];
      ${code}
      /* L'adattamento alla finestra è asincrono: lo zoom viene rifatto quando
         arrivano il font e le figure decodificate. Misurare dopo un tempo
         fisso è fragile (in CI l'illustrazione arrivava dopo la misura e la
         barra sembrava coprire le tessere): si aspetta che due misure
         consecutive coincidano, al massimo per 2,5 s. */
      const firma = () => {
        const a = document.querySelector('.screen.active');
        const b = a ? a.querySelector('.bottombar') : null;
        const p = ['#tilePool', '#wordsTilePool', '#syllTilePool']
          .map(s => document.querySelector(s)).find(n => n && n.offsetParent);
        const ar = a ? a.getBoundingClientRect() : { height: 0 };
        const br = b ? b.getBoundingClientRect() : { height: 0, top: 0 };
        const pr = p ? p.getBoundingClientRect() : { bottom: 0 };
        return [document.querySelector('.app').style.zoom || '1',
          Math.round(ar.height), Math.round(br.height), Math.round(br.top),
          Math.round(pr.bottom), window.innerHeight].join('|');
      };
      const sforaOra = () => {
        const a = document.querySelector('.screen.active');
        const b = a && a.querySelector('.bottombar');
        if (!a || !b) return false;
        const z = Number(document.querySelector('.app').style.zoom || 1);
        const ingombro = a.getBoundingClientRect().height +
          b.getBoundingClientRect().height + 24 * z;
        const p = ['#tilePool', '#wordsTilePool', '#syllTilePool']
          .map(s => document.querySelector(s)).find(n => n && n.offsetParent);
        const coperta = p && p.getBoundingClientRect().bottom >
          b.getBoundingClientRect().top - 2;
        return ingombro > window.innerHeight + 1 || coperta;
      };
      /* Traccia campionata: se la misura finale non entra, dice quando e come
         è cambiata (zoom, altezza, barra, vassoio) invece di lasciare solo il
         numero finale. */
      const storia = [];
      const campiona = tag => {
        if (storia.length < 40) storia.push(tag + ' ' + firma() + ' sfora=' + sforaOra());
      };
      /* Le figure della schermata arrivano da disco: finché non sono
         decodificate valgono zero pixel e lo zoom scelto è troppo grande.
         Si aspetta che abbiano davvero una dimensione (al massimo 2,5 s),
         prima di considerare stabile il disegno. */
      const figure = Array.from(document.querySelectorAll('.screen.active img'))
        .filter(n => n.offsetParent);
      const scadenzaFigure = Date.now() + 2500;
      while (figure.some(n => !(n.complete && n.naturalWidth > 0)) &&
             Date.now() < scadenzaFigure) {
        await sleep(50);
      }
      /* L'app tiene il conto delle verifiche differite di adattamento: finché
         non è zero lo zoom può ancora cambiare. Si aspetta anche quello, così
         la misura non cade fra il primo fit e il controllo a 240 ms. */
      const scadenzaFit = Date.now() + 2500;
      while ((window.__fitPending || 0) > 0 && Date.now() < scadenzaFit) {
        campiona('fit-pendente');
        await sleep(50);
      }
      let prec = firma(), quieto = 0;
      for (let giro = 0; giro < 25 && quieto < 2; giro++) {
        await sleep(100);
        const ora = firma();
        campiona('attesa');
        if (ora === prec && !(window.__fitPending || 0)) quieto++;
        else { quieto = 0; prec = ora; }
      }
      await sleep(80);
      /* Se il disegno è stabile ma ancora fuori misura (in CI una figura o un
         font di ripiego possono arrivare dopo il secondo controllo dell'app),
         si chiede un ultimo riadattamento e si aspetta che si assesti. Così
         l'audit misura lo stato definitivo, non un istante di passaggio. */
      campiona('prima-del-retry');
      if (sforaOra() && typeof window.__scheduleFit === 'function') {
        window.__scheduleFit();
        await sleep(400);
        const scadenza2 = Date.now() + 2500;
        while ((window.__fitPending || 0) > 0 && Date.now() < scadenza2) {
          campiona('retry-pendente');
          await sleep(50);
        }
        let p2 = firma(), q2 = 0;
        for (let giro = 0; giro < 15 && q2 < 2; giro++) {
          await sleep(100);
          const ora = firma();
          campiona('retry-attesa');
          if (ora === p2 && !(window.__fitPending || 0)) q2++;
          else { q2 = 0; p2 = ora; }
        }
        await sleep(80);
      }
      const doc = document.documentElement;
      const appEl = document.querySelector('.app');
      const active = document.querySelector('.screen.active');
      const bar = (active && active.querySelector('.bottombar')) || document.querySelector('.bottombar');
      const barRect = bar ? bar.getBoundingClientRect() : null;
      const barTop = barRect ? Math.round(barRect.top) : window.innerHeight;

      // vassoio delle tessere della schermata attiva: è l'ultimo contenuto che
      // la barra potrebbe coprire
      const pool = ['#tilePool', '#wordsTilePool', '#syllTilePool']
        .map(s => document.querySelector(s))
        .find(n => n && n.offsetParent) || null;
      const poolRect = pool ? pool.getBoundingClientRect() : null;
      const clearance = poolRect ? Math.round(barTop - poolRect.bottom) : null;

      // i target si misurano in px di progetto (si toglie lo zoom): lo zoom
      // riduce tutto in proporzione, il progetto deve restare sopra i 40px
      const scala = Number(appEl.style.zoom || 1) || 1;
      const small = [];
      document.querySelectorAll('button, .slot, .tile, .group-card, .tool').forEach(el => {
        if (!el.offsetParent) return;
        const q = el.getBoundingClientRect();
        if (q.width / scala < 40 || q.height / scala < 40) {
          small.push((el.id || el.className || el.tagName) + ' ' + Math.round(q.width / scala) + 'x' + Math.round(q.height / scala));
        }
      });

      /* Negli esercizi nessun riquadro deve scorrere: se un contenitore ha
         overflow auto o scroll ed è più alto del suo spazio, il bambino deve
         trascinare dentro un riquadro — è proprio quello che vogliamo evitare.
         Scorrono di proposito, a grandezza piena: la home e la mappa del
         viaggio (elenchi che crescono coi sottomenu e con le 136 unità) e i
         pannelli (impostazioni, aiuto, tappe), dove rimpicciolire i caratteri
         per far entrare tutto li rendeva illeggibili. */
      const scrollers = [];
      const scorreVoluto = active && (active.id === 'screen-home' || active.id === 'screen-viaggio' || active.id === 'screen-percorsi');
      const scrollVoluto = scorreVoluto ? active : null;
      document.querySelectorAll('.app *, #overlay *').forEach(el => {
        if (!el.offsetParent) return;
        if (el === scrollVoluto) return;
        if (el.closest && el.closest('#overlay .sheet')) return;
        const cs = getComputedStyle(el);
        if (!/(auto|scroll)/.test(cs.overflowY)) return;
        const oltre = el.scrollHeight - el.clientHeight;
        if (oltre > 2) scrollers.push((el.id || el.className || el.tagName) + ' +' + oltre + 'px');
      });

      return {
        zoom: appEl ? Number(appEl.style.zoom || 1) : 1,
        overflowX: doc.scrollWidth - doc.clientWidth,
        // ingombro reale della schermata: sotto = entra, sopra = resta nascosto
        ingombro: active ? Math.round(active.getBoundingClientRect().height + (barRect ? barRect.height : 0)) : 0,
        barTop,
        barHeight: barRect ? Math.round(barRect.height) : 0,
        clearance,
        tileCleared: clearance === null ? true : clearance >= -2,
        smallCount: small.length,
        smallTargets: small.slice(0, 8),
        scrollers,
        nodes: active ? active.querySelectorAll('*').length : 0,
        chips: document.querySelectorAll('.v-chip').length,
        // diagnostica: suggerimento rimasto appeso e altezza del vassoio
        hint: !!document.querySelector('#hintLine'),
        poolH: poolRect ? Math.round(poolRect.height) : null,
        viewH: window.innerHeight,
        slots: appEl ? appEl.dataset.slots : null,
        appSfora: typeof window.fitSfora === 'function' ? window.fitSfora() : null,
        debug: (window.__fitDebug || []).slice(-5).join(' / '),
        storia: storia.slice(-12)
      };
    })()`);
    console.log(`\n— ${label} —`);
    console.log(JSON.stringify(r));
    if (r.overflowX > 0) problems.push(`${label}: esce a destra di ${r.overflowX}px`);
    if (r.ingombro > r.viewH + 1) problems.push(`${label}: contenuto più alto della finestra di ${r.ingombro - r.viewH}px (scala ${r.zoom})`);
    if (!r.tileCleared) problems.push(`${label}: la barra inferiore copre le tessere`);
    if (r.scrollers.length) problems.push(`${label}: riquadri che scorrono (${r.scrollers.slice(0, 3).join(", ")})`);
    if (r.nodes < 2) problems.push(`${label}: schermata vuota`);
    return r;
  };

  const fit = async (w, h) => {
    win.setSize(w, h);
    await new Promise(r => setTimeout(r, 450));
  };

  /* Tutte le schede della home devono essere disegnate e dentro la finestra.
     Con le vecchie colonne CSS la seconda colonna (i due menu) poteva sparire
     del tutto su WebKit iOS, senza errori né misure fuori norma: qui si
     controlla che ogni scheda abbia davvero un riquadro visibile. */
  const checkHomeCards = async label => {
    const schede = await win.webContents.executeJavaScript(`(() => {
      const attese = [
        ["Nido di Lino", "#av-nido"],
        ["Continua", "#avContinueBtn"],
        ["Percorsi", "#avPercorsiBtn"],
        ["Diario", "#avDiaryBtn"]
      ];
      /* Sul telefono la home scorre di proposito: in quel caso conta che la
         scheda sia dentro l'area scorrevole, non dentro la finestra. */
      const home = document.getElementById('screen-home');
      const scorre = !!home && /(auto|scroll)/.test(getComputedStyle(home).overflowY) &&
        home.scrollHeight > home.clientHeight + 2;
      return attese.map(([nome, sel]) => {
        const el = document.querySelector(sel);
        if (!el) return { nome, disegnata: false, dentro: false };
        const b = el.getBoundingClientRect();
        const dentro = scorre
          ? b.left >= -1 && b.right <= document.documentElement.clientWidth + 1 &&
            b.top + home.scrollTop >= -1 && b.bottom + home.scrollTop <= home.scrollHeight + 1
          : b.top >= -1 && b.bottom <= window.innerHeight + 1 &&
            b.left >= -1 && b.right <= document.documentElement.clientWidth + 1;
        return {
          nome,
          disegnata: el.offsetParent !== null && b.width > 0 && b.height > 0,
          dentro
        };
      });
    })()`);
    for (const s of schede) {
      if (!s.disegnata) problems.push(`${label}: la scheda «${s.nome}» non è disegnata`);
      else if (!s.dentro) problems.push(`${label}: la scheda «${s.nome}» esce dalla finestra`);
    }
  };

  /* --- finestra desktop --- */
  const home = await audit("HOME desktop", `showScreen('home');`);
  if (home.smallCount > 6) problems.push(`home: ${home.smallCount} target sotto 40px`);
  await checkHomeCards("HOME desktop");

  const lvl = await audit("LIVELLO 1 desktop", `startLevel(0);`);
  await audit("LIVELLO 40 desktop", `startLevel(39);`);

  await audit("ESERCIZI desktop", `buildQuiz();`);
  await audit("SUONI DIFFICILI desktop", `settings.exercise = 'sounds'; startChosenExercise();`);
  await audit("PAROLE desktop", `startWord(0);`);
  await audit("PRIMA PAROLA desktop (sillaba)", `startSyll(5);`);
  await audit("PRIMA PAROLA desktop (parola)", `startSyll(93);`);
  await audit("RISULTATO desktop", `showScreen('results');`);
  await audit("TROFEI desktop", `showScreen('trophies');`);
  /* Il Tachitoscopio non scorre: impostazioni, sessione e riepilogo devono
     entrare nella finestra come gli esercizi, anche a finestra bassa e su
     telefono. Prima erano elenchi che scorrevano, e il bambino doveva
     trascinare per raggiungere i pulsanti. */
  await audit("TACHITOSCOPIO impostazioni desktop", `PercorsiDebug.apri('allenamento'); document.getElementById('tachyOpenBtn').click();`);
  await audit("TACHITOSCOPIO sessione desktop", `document.getElementById('tachyStartBtn').click();`);
  await audit("TACHITOSCOPIO risposta desktop", `document.getElementById('tachyContinueBtn').click(); document.getElementById('tachyContinueBtn').click();`);
  await audit("TACHITOSCOPIO riepilogo desktop", `tachyFinish();`);

  /* --- pannelli: impostazioni, aiuto, elenco delle tappe --- */
  await audit("PANNELLO impostazioni", `openSettings();`);
  await audit("PANNELLO aiuto", `closeSheet(); openHelp();`);
  const steps = await audit("PANNELLO tappe (120 esercizi)", `closeSheet(); startSyll(5); document.querySelector('#syllListBtn').click();`);
  if (!steps.nodes) problems.push("tappe: pannello vuoto");
  await win.webContents.executeJavaScript(`closeSheet();`);

  /* --- il viaggio delle sillabe: mappa e primo esercizio --- */
  /* La finestra si dichiara: quella del runner è più bassa e i risultati non
     sarebbero confrontabili con quelli misurati in locale. */
  await fit(1180, 860);
  const map = await audit("VIAGGIO mappa", `PercorsiDebug.apri('viaggio'); const b = document.querySelector('#viaggioHomeCard #vHomeEntra'); if (b) b.click(); else showScreen('viaggio');`);
  if (map.nodes < 10) problems.push("viaggio: la mappa non si è aperta");
  await audit("VIAGGIO esercizio", `const c = document.querySelector('.v-chip'); if (c) c.click();`);

  /* --- finestra bassa: è il caso in cui prima si scorreva di più --- */
  await fit(1280, 640);
  await audit("LIVELLO 12 finestra bassa 1280x640", `showScreen('home'); startLevel(11);`);
  /* Lo slider deve ingrandire le caselle senza lasciare la scena nascosta o
     un vuoto in fondo: è il caso che su Windows si comportava diversamente. */
  const slotGrandi = await audit("LIVELLO 12 caselle grandi 1280x640", `showScreen('home'); startLevel(11); applySlotScale(1.9,false);`);
  if (!slotGrandi.tileCleared) problems.push("caselle grandi: la barra copre le tessere");
  await win.webContents.executeJavaScript(`applySlotScale(1,false);`);
  await audit("PAROLE finestra bassa 1280x640", `startWord(3);`);
  await audit("TROFEI finestra bassa 1280x640", `showScreen('trophies');`);
  await audit("TACHITOSCOPIO impostazioni finestra bassa 1280x640", `PercorsiDebug.apri('allenamento'); document.getElementById('tachyOpenBtn').click();`);
  await audit("TACHITOSCOPIO sessione finestra bassa 1280x640", `document.getElementById('tachyStartBtn').click();`);
  await audit("TACHITOSCOPIO risposta finestra bassa 1280x640", `document.getElementById('tachyContinueBtn').click(); document.getElementById('tachyContinueBtn').click();`);
  await audit("TACHITOSCOPIO riepilogo finestra bassa 1280x640", `tachyFinish();`);

  /* --- tablet e telefono --- */
  await fit(768, 1024);
  const tablet = await audit("LIVELLO 21 tablet 768x1024", `startLevel(20);`);
  if (tablet.overflowX > 0) problems.push("tablet: overflow orizzontale");

  await fit(390, 844);
  const phone = await audit("LIVELLO 1 telefono 390x844", `startLevel(0);`);
  if (!phone.tileCleared) problems.push("telefono: la barra inferiore copre le tessere");
  await audit("PRIMA PAROLA telefono 390x844", `startSyll(93);`);
  await audit("TACHITOSCOPIO impostazioni telefono 390x844", `PercorsiDebug.apri('allenamento'); document.getElementById('tachyOpenBtn').click();`);
  await audit("TACHITOSCOPIO sessione telefono 390x844", `document.getElementById('tachyStartBtn').click();`);
  await audit("TACHITOSCOPIO risposta telefono 390x844", `document.getElementById('tachyContinueBtn').click(); document.getElementById('tachyContinueBtn').click();`);
  await audit("TACHITOSCOPIO riepilogo telefono 390x844", `tachyFinish();`);
  await audit("HOME telefono 390x844", `showScreen('home');`);
  await checkHomeCards("HOME telefono 390x844");

  /* --- resa delle illustrazioni: quanti colori distinti nell'area TV --- */
  await fit(1180, 860);
  const illustration = await win.webContents.executeJavaScript(`(async () => {
    startLevel(0);
    await new Promise(r => setTimeout(r, 500));
    const img = document.querySelector('#tvImage img');
    if (!img) return { distinctColors: 0, width: 0, height: 0 };
    const box = img.getBoundingClientRect();
    const canvas = document.createElement('canvas');
    canvas.width = 160; canvas.height = 90;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, 160, 90);
    const data = ctx.getImageData(0, 0, 160, 90).data;
    const colors = new Set();
    for (let i = 0; i < data.length; i += 4) {
      colors.add((data[i] >> 3) + ',' + (data[i + 1] >> 3) + ',' + (data[i + 2] >> 3));
    }
    return { distinctColors: colors.size, width: Math.round(box.width), height: Math.round(box.height) };
  })()`);
  console.log("\n— ILLUSTRAZIONE —");
  console.log(JSON.stringify(illustration));
  if (illustration.distinctColors < 12) problems.push("illustrazione: pochi colori, possibile mancata resa");
  if (illustration.width < 200) problems.push("illustrazione: troppo piccola");

  /* --- testo: nessun testo troncato nei pulsanti principali --- */
  const clipping = await win.webContents.executeJavaScript(`(() => {
    const bad = [];
    document.querySelectorAll('.tool .tl, .btn, .nav-btn, .counter').forEach(el => {
      if (!el.offsetParent) return;
      if (el.scrollWidth > el.clientWidth + 2) bad.push((el.className || el.id) + ': ' + el.textContent.trim().slice(0, 24));
    });
    return bad;
  })()`);
  console.log("\n— TESTO TRONCATO —");
  console.log(clipping.length ? clipping : "nessuno");
  if (clipping.length) problems.push("testo troncato: " + clipping.join(", "));

  console.log("\n" + (problems.length ? "✖ PROBLEMI:\n  " + problems.join("\n  ") : "✔ AUDIT SUPERATO"));
  app.exit(problems.length ? 1 : 0);
}).catch(e => { console.error(e); app.exit(1); });

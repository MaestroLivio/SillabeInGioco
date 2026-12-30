"use strict";

/* ------------------------------------------------------------------
   15. IMPOSTAZIONI E AIUTO (sheet)
   ------------------------------------------------------------------ */
let sheetTrigger = null;
function openSheet(title, html, opts) {
  if (!$("#overlay").classList.contains("open")) sheetTrigger = document.activeElement;
  const sheet = document.querySelector("#overlay .sheet");
  if (sheet) sheet.classList.toggle("wide", !!(opts && opts.wide));
  $("#overlayTitle").textContent = title;
  $("#overlayBody").innerHTML = html;
  $("#overlay").classList.add("open");
  fitSheet();
  $("#overlayClose").focus();
}
function closeSheet() {
  const resume = document.querySelector("#overlay.open #avResumeBtn");
  if (resume && document.querySelector("#av-arcade[inert]")) { resume.click(); return; }
  $("#overlay").classList.remove("open");
  sheetTrigger?.focus();
  sheetTrigger = null;
}

function applySettings() {
  document.documentElement.style.setProperty("--font-scale", settings.fontScale);
  document.body.classList.toggle("theme-night", settings.theme === "night");
  document.body.classList.toggle("theme-prato", settings.theme === "prato");
  document.body.classList.toggle("theme-mare", settings.theme === "mare");
  document.body.classList.toggle("focus-mode", !!settings.focusMode || !!window.AvventuraStore?.profilo().calma);
  document.body.classList.toggle("reduce-motion", !!settings.reduceMotion || !!window.AvventuraStore?.profilo().calma);
  // tutto maiuscolo: agisce su ogni testo visibile (tessere, caselle,
  // menu, pulsanti, tastiera e lettere digitate)
  document.body.classList.toggle("all-caps", !!settings.allCaps);
}

function openSettings() {
  /* Scelta dell'esercizio da parte del docente: le prime voci sono i
     blocchi, poi i singoli esercizi. Il valore è salvato fra le
     impostazioni, così resta selezionato anche dopo il riavvio. */
  const exOpts = [
    `<option value="all" ${settings.exercise === "all" ? "selected" : ""}>Tutti gli esercizi (8 domande)</option>`,
    `<option value="sounds" ${settings.exercise === "sounds" ? "selected" : ""}>Suoni difficili · tutti i 20</option>`,
    ...SOUNDS.map(s => `<option value="sound:${s.id}" ${settings.exercise === "sound:" + s.id ? "selected" : ""}>Suono ${s.sound} · ${s.word}</option>`)
  ].join("");
  /* Il controllo aggiornamenti esiste solo nella versione desktop: nella PWA
     il browser si occupa da sé di servire la versione nuova. */
  const updateField = window.desktopAPI && window.desktopAPI.updaterPrefs
    ? `<div class="field"><label for="setUpdateCheck">Avvisami delle nuove versioni<span class="hint">Controllo all'avvio</span></label>
         <label class="switch"><input id="setUpdateCheck" type="checkbox" ${UPDATE_PREF.checkOnStartup ? "checked" : ""}><span></span></label></div>
       <div class="row" style="justify-content:flex-end;margin:-4px 0 6px">
         <button class="btn ghost small" id="checkUpdatesNow">⇩ Controlla adesso</button>
       </div>`
    : "";
  const avSet = (window.AvventuraStore && AvventuraStore.profilo().impostazioniArcade) || { senzaTempo: true, musica: false, particelle: true };
  openSheet("Impostazioni", `
    <p class="muted">${location.protocol === "file:" ? "App locale" : document.body.dataset.offline === "pronto" ? "Nucleo pronto offline · Le registrazioni vengono conservate dopo il primo ascolto." : "Preparazione offline non ancora confermata."}</p>
    <div class="field"><label for="setFont">Dimensione testo<span class="hint">Più grande per leggere meglio</span></label>
      <input id="setFont" type="range" min="0.9" max="1.5" step="0.05" value="${settings.fontScale}"></div>
    <div class="field"><label for="setRate">Velocità voce<span class="hint">0,6 lenta · 1,4 veloce</span></label>
      <input id="setRate" type="range" min="0.6" max="1.4" step="0.05" value="${settings.rate}"></div>
    <div class="field"><label for="setVolume">Volume voce<span class="hint">0 = muto · 1 = massimo</span></label>
      <input id="setVolume" type="range" min="0" max="1" step="0.05" value="${settings.volume}"></div>
    <div class="field"><label for="setFonemeGap">Pausa fra i suoni<span class="hint">0,1 s veloce · 0,6 s lenta</span></label>
      <input id="setFonemeGap" type="range" min="0.1" max="0.6" step="0.02" value="${settings.fonemeGap}"></div>
    <p class="muted" style="margin:-2px 0 10px;font-size:.72rem">Voce: Piper «Serena» (italiana, offline, uguale su ogni dispositivo).</p>
    <div class="field"><label for="setCaps">Tutto maiuscolo<span class="hint">Tutti i testi in MAIUSCOLO, tastiera compresa</span></label>
      <label class="switch"><input id="setCaps" type="checkbox" ${settings.allCaps ? "checked" : ""}><span></span></label></div>
    <div class="field"><label for="setReadWords">Leggi le parole<span class="hint">La voce legge la parola intera</span></label>
      <label class="switch"><input id="setReadWords" type="checkbox" ${settings.readWords ? "checked" : ""}><span></span></label></div>
    <div class="field"><label for="setTheme">Ambiente<span class="hint">Giorno, notte, prato o mare</span></label>
      <select id="setTheme">
        <option value="day" ${settings.theme === "day" ? "selected" : ""}>Giorno</option>
        <option value="night" ${settings.theme === "night" ? "selected" : ""}>Notte</option>
        <option value="prato" ${settings.theme === "prato" ? "selected" : ""}>Prato</option>
        <option value="mare" ${settings.theme === "mare" ? "selected" : ""}>Mare</option>
      </select></div>
    <div class="field"><label for="setSound">Effetti sonori<span class="hint">Suoni di conferma e vittoria</span></label>
      <label class="switch"><input id="setSound" type="checkbox" ${settings.soundOn ? "checked" : ""}><span></span></label></div>
    <div class="field"><label for="setAuto">Lettura automatica<span class="hint">Legge la frase all'apertura del livello</span></label>
      <label class="switch"><input id="setAuto" type="checkbox" ${settings.autoRead ? "checked" : ""}><span></span></label></div>
    <div class="field"><label for="setMotion">Riduci animazioni<span class="hint">Per chi preferisce meno movimento</span></label>
      <label class="switch"><input id="setMotion" type="checkbox" ${settings.reduceMotion ? "checked" : ""}><span></span></label></div>
    <div class="field"><label for="setFocus">Modalità concentrazione<span class="hint">Ferma il cielo e i movimenti di attesa</span></label>
      <label class="switch"><input id="setFocus" type="checkbox" ${settings.focusMode ? "checked" : ""}><span></span></label></div>
    <div class="field"><label for="setExercise">Esercizio scelto dal docente<span class="hint">Su cosa lavorare adesso</span></label>
      <select id="setExercise">${exOpts}</select></div>
    <div class="av-settings-section">
      <h3>Giochi e movimento</h3>
      <div class="field"><label for="setAvNoTime">Blocca il ritmo senza tempo<span class="hint">Nessun cronometro, nessuna fretta</span></label>
        <label class="switch"><input id="setAvNoTime" type="checkbox" ${(window.AvventuraStore?.profilo().bloccoTempo || window.AvventuraStore?.profilo().calma) ? "checked" : ""}><span></span></label></div>
      <div class="field"><label for="setAvLarge">Tasti grandi e uso con una mano</label><input id="setAvLarge" type="checkbox" ${avSet.grandi ? "checked" : ""}></div>
      <div class="field"><label for="setAvMusic">Musica dei mondi<span class="hint">Musica leggera generata sul dispositivo</span></label>
        <label class="switch"><input id="setAvMusic" type="checkbox" ${avSet.musica ? "checked" : ""}><span></span></label></div>
      <div class="field"><label for="setAvParticles">Particelle e feste<span class="hint">Petali, lucciole, coriandoli</span></label>
        <label class="switch"><input id="setAvParticles" type="checkbox" ${avSet.particelle !== false ? "checked" : ""}><span></span></label></div>
      <div class="row" style="margin:6px 0 4px">
        <button class="btn ghost small" id="avPresetCalm" type="button">${window.AvventuraStore?.profilo().calma ? "Disattiva profilo calmo" : "🌙 Profilo calmo"}</button>
        <button class="btn ghost small" id="avResetBtn" type="button">↺ Azzera solo l’Avventura</button>
      </div>
      <p class="av-focus-note">«Profilo calmo» accende Riduci animazioni, Modalità concentrazione, giochi senza tempo e spegne particelle e musica. Resta tutto modificabile.</p>
    </div>
    ${updateField}
    <div class="row" style="justify-content:flex-end;margin-top:14px">
      <button class="btn small" id="settingsStart">▶ Avvia l'esercizio</button>
      <button class="btn ghost small" id="settingsDone">Chiudi</button>
    </div>
    <p class="muted" style="margin-top:8px;font-size:.72rem">Le impostazioni sono salvate automaticamente su questo dispositivo.</p>
  `);

  const bind = (id, key, transform) => {
    const input = $("#" + id);
    if (!input) return;
    input.addEventListener("input", () => {
      settings[key] = transform ? transform(input) : input.value;
      saveJSON(SETTINGS_KEY, settings);
      applySettings();
      /* il testo più grande cambia altezze e a capo: la barra e il
         riadattamento vanno rimisurati subito, anche su Windows dove i font
         di ripiego sono più alti */
      syncBottomBarHeight();
      scheduleFit();
    });
  };
  bind("setFont", "fontScale", i => parseFloat(i.value));
  bind("setRate", "rate", i => parseFloat(i.value));
  bind("setVolume", "volume", i => parseFloat(i.value));
  bind("setFonemeGap", "fonemeGap", i => parseFloat(i.value));
  bind("setCaps", "allCaps", i => i.checked);
  bind("setReadWords", "readWords", i => i.checked);
  bind("setTheme", "theme", i => i.value);
  bind("setFocus", "focusMode", i => i.checked);
  bind("setSound", "soundOn", i => i.checked);
  bind("setAuto", "autoRead", i => i.checked);
  bind("setMotion", "reduceMotion", i => i.checked);
  bind("setExercise", "exercise", i => i.value);

  /* Giochi e movimento dell'Avventura */
  const bindAv = (id, key) => {
    const input = $("#" + id);
    if (!input || !window.AvventuraStore) return;
    input.addEventListener("change", () => {
      if (key==="senzaTempo") AvventuraStore.profilo().bloccoTempo = input.checked;
      AvventuraStore.impostaArcade({ [key]: input.checked });
      if (key === "particelle" && typeof AvventuraFeedback !== "undefined") { /* le particelle si leggono a ogni gioco */ }
    });
  };
  bindAv("setAvNoTime", "senzaTempo");
  bindAv("setAvLarge","grandi");
  bindAv("setAvMusic", "musica");
  bindAv("setAvParticles", "particelle");
  const presetCalm = $("#avPresetCalm");
  if (presetCalm) presetCalm.onclick = () => {
    const p = AvventuraStore.profilo();
    if (p.calma) {
      Object.assign(p.impostazioniArcade,p.calma.arcade);
      delete p.calma;
      AvventuraStore.salva();
      saveJSON(SETTINGS_KEY,settings); applySettings(); closeSheet();
      toast("Ritmo precedente ripristinato.");
      return;
    }
    p.calma={arcade:{...p.impostazioniArcade}};

    saveJSON(SETTINGS_KEY, settings); applySettings();
    if (window.AvventuraStore) AvventuraStore.impostaArcade({ senzaTempo: true, particelle: false, musica: false });
    if (window.AvventuraAudio) AvventuraAudio.stopMusic();
    toast("Profilo calmo attivo: meno movimento, niente fretta.");
    closeSheet();
  };
  const resetAv = $("#avResetBtn");
  if (resetAv) resetAv.onclick = () => {
    if (!window.AvventuraStore) return;
    if (typeof confirm === "function" && !confirm("Azzerare solo semi, fiori, adesivi e diario del profilo attivo? Restano tappe, record, album e progressi didattici.")) return;
    if (!AvventuraStore.resetAvventura()) return;
    toast("Avventura azzerata. I progressi didattici sono intatti.");
    if (window.Avventura) Avventura.aggiornaDiario();
    closeSheet();
  };

  $("#settingsStart").onclick = () => { closeSheet(); startChosenExercise(); };
  $("#settingsDone").onclick = closeSheet;

  /* aggiornamenti (solo desktop): l'interruttore è salvato dal processo
     principale nella cartella dati dell'app, non in localStorage */
  const updateCheck = $("#setUpdateCheck");
  if (updateCheck) {
    updateCheck.addEventListener("change", () => {
      UPDATE_PREF.checkOnStartup = updateCheck.checked;
      window.desktopAPI.setUpdateCheck(updateCheck.checked).catch(() => {});
    });
  }
  const checkNow = $("#checkUpdatesNow");
  if (checkNow) {
    checkNow.addEventListener("click", () => {
      checkNow.disabled = true;
      const original = checkNow.textContent;
      checkNow.textContent = "⇩ Controllo…";
      window.desktopAPI.checkUpdates().catch(() => {}).then(() => {
        checkNow.disabled = false;
        checkNow.textContent = original;
      });
    });
  }
}

function openHelp() {
  openSheet("Come funziona", `
    <p style="font-size:.9rem;line-height:1.55">
      <b>Sillabe in gioco</b> è un laboratorio per imparare a leggere e scrivere componendo frasi con le sillabe.
    </p>
    <ul style="margin:12px 0 12px 20px;font-size:.86rem;line-height:1.7">
      <li><b>1. Ascolta</b> la frase con il tasto rosso della radio.</li>
      <li><b>2. Trascina</b> ogni tessera nella casella giusta (con il dito o con il mouse).</li>
      <li><b>3. Tocca</b> una tessera per ascoltarne il suono; toccala e poi tocca la casella per inserirla.</li>
      <li><b>4. Orsetto Lino</b> può indicare solo la prossima sillaba; <b>Rifai</b> ricomincia il livello.</li>
      <li><b>5. La prima parola</b>: il percorso che viene prima di tutti, in 120 esercizi
        divisi in 12 tappe. Si parte dalle cinque vocali, si aggiunge una consonante alla
        volta (M, L, R, S, Z, N, F…), poi i digrammi <i>che, chi, ghe, ghi</i> e i suoni
        dolci <i>ce, ci, ge, gi, cia, cio, giu</i>. Quindi i gruppi difficili e infine le
        parole vere da comporre con le sillabe. La tessera della consonante e quella della
        vocale si mettono in due caselle diverse: la sillaba non arriva già fatta, si
        costruisce. In fondo a ogni tappa si ascolta un suono e lo si sceglie fra quelli
        già studiati, poi si legge una parola di raccordo composta solo con sillabe note.</li>
      <li><b>6. Formazione di parole</b>: 20 parole da comporre, prima con le lettere poi con le sillabe.</li>
      <li><b>7. Suoni difficili</b>: 20 schede finali su <i>che, chi, ce, ci, cia, cio, sci, sce, gn, gli, str, spr…</i></li>
      <li><b>8. Esercizi</b> propone 8 domande su sillabe, parole e conteggi; il docente può
        scegliere dal menu impostazioni quale esercizio avviare.</li>
      <li><b>9. Il viaggio delle sillabe</b>: il percorso fonico-sillabico completo, con 8 livelli,
        136 unità, parole illustrate, frasi, giochi e un pannello insegnante (🎓). Si apre dalla
        card nella home, sotto il riquadro di benvenuto.</li>
      <li><b>10. Percorsi</b>: dalla home, il pulsante «Percorsi» apre un solo menu con sei tab:
        <i>Frasi</i>, <i>Parole</i>, <i>Unità</i>, <i>Viaggio</i>, <i>Giochi</i>, <i>Allenamento</i>.
        Lì trovi tutti i percorsi e i giochi arcade (corsa, pesca, giardino, robot, bolle,
        mercato, labirinto, astronave, officina, fotogramma) con i contenuti della tua unità;
        si gioca con tap, mouse o tastiera, senza tempo e senza game over. Il Diario di Lino
        raccoglie trofei, semi, fiori, adesivi e ultimi giochi.</li>
    </ul>
    <p class="muted" style="font-size:.78rem">I cinque percorsi sono: <b>La prima parola</b> (suoni e sillabe),
      <b>La prima frase</b>, <b>Frasi semplici</b>, <b>Frasi che si uniscono</b>, <b>Frasi che si intrecciano</b>.
      Il primo ha una numerazione sua, gli altri quattro restano i 40 livelli.</p>
    <p><b>Scrittura.</b> In Frasi e Parole attiva Scrivi. Per allenare le dita apri Il volo delle dita da Giochi o Allenamento.</p>
    <p><b>Nella Valle.</b> Tocca ⌨ oppure digita una risposta. Tocca ★ o premi + per raccogliere i semi. Con ∞ giochi senza tempo. Premi ∞ per cambiare ritmo e raccogli al centro della barra per raddoppiare il bonus.</p>
    <p class="muted" style="font-size:.78rem">Scorciatoie da tastiera: ← → per cambiare livello o parola, R per rifare, Esc per tornare alla home.</p>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn ghost small" id="helpDone">Ho capito</button></div>
  `);
  $("#helpDone").onclick = closeSheet;
}

/* ------------------------------------------------------------------
   15b. DIMENSIONE DI CASELLE E TESSERE + MENU DELLA HOME
   ------------------------------------------------------------------ */

/**
 * Lo slider in fondo agli esercizi ingrandisce le caselle da riempire e i
 * pezzi da trascinare.
 *
 * Non è uno zoom della pagina: il riadattamento rimisurerebbe tutto e
 * l'ingrandimento si annullerebbe. Crescono solo caselle e tessere ("--sz"),
 * e per lasciare loro il posto gli altri elementi cedono — vedi le regole
 * `.app[data-slots=…]`: prima la scena a metà, poi la scena del tutto, poi la
 * riga della parola e le etichette del vassoio. La priorità è delle caselle.
 * Il livello di sacrificio non è più una soglia fissa: lo sceglie fitScreen()
 * misurando l'ingombro reale della schermata.
 */
function applySlotScale(v, persist) {
  const value = Math.min(1.9, Math.max(1, Number(v) || 1));
  settings.slotScale = value;
  if (persist) saveJSON(SETTINGS_KEY, settings);
  const app = document.querySelector(".app");
  if (app) {
    app.style.setProperty("--sz", String(value));
    /* La TV è cresciuta del 40% a scala naturale. Quando si ingrandiscono le
       caselle, compensa quel margine aggiuntivo: il suo ingombro torna a
       ridursi almeno quanto prima della 2.12.0, lasciando priorità alle tessere. */
    const tvScale = value <= 1.02 ? 1 : 1 / (1.4 * value);
    app.style.setProperty("--tv-k", String(Number(tvScale.toFixed(3))));
  }
  $$("input[data-slotzoom]").forEach(i => {
    if (Number(i.value) !== value) i.value = String(value);
  });
  /* la barra cambia altezza con lo slider: la riserva va rimisurata prima del
     riadattamento, altrimenti l'ultima fila di tessere finisce sotto */
  syncBottomBarHeight();
  scheduleFit();
}
function initSlotZoom() {
  ["#screen-level", "#screen-words", "#screen-syll"].forEach(sel => {
    const bar = document.querySelector(sel + " .bottombar");
    if (!bar || bar.querySelector(".slotzoom")) return;
    const box = el("div", "slotzoom");
    box.innerHTML = `<span class="szl" aria-hidden="true">A−</span>
      <input type="range" min="1" max="1.9" step="0.05" data-slotzoom
        value="${settings.slotScale || 1}"
        aria-label="Dimensione delle caselle e dei pezzi da trascinare">
      <span class="szl" aria-hidden="true">A+</span>`;
    const input = box.querySelector("input");
    input.addEventListener("input", () => applySlotScale(parseFloat(input.value), true));
    bar.appendChild(box);
  });
  applySlotScale(settings.slotScale || 1);
}

/** Un sottomenu della home alla volta: gli altri si chiudono. */
function closeMenus(except) {
  $$("#screen-home .submenu").forEach(sub => {
    if (sub === except) return;
    sub.classList.remove("open");
    const btn = sub.previousElementSibling;
    if (btn && btn.classList.contains("menu-btn")) btn.setAttribute("aria-expanded", "false");
  });
}
function initHomeMenu() {
  $$("#screen-home .menu-btn").forEach(btn => {
    const sub = btn.nextElementSibling;
    if (!sub || !sub.classList.contains("submenu")) return;
    btn.addEventListener("click", () => {
      const open = !sub.classList.contains("open");
      fx("click");
      closeMenus(open ? sub : null);
      sub.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      const label = (btn.querySelector(".mb").firstChild || {}).textContent || "";
      announce(`${label.trim()} ${open ? "aperto" : "chiuso"}`);
      scheduleFit();
    });
  });
}

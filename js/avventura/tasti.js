"use strict";

window.VoloDita = (() => {
  const righe = ["QWERTYUIOPÈ", "ASDFGHJKLÒÀ", "ZXCVBNM", "ÉÌÙ' "];
  const gruppi = ["QAZ", "WSX", "EDC", "RFVTGB", " ", " ", "YHNUJM", "IK", "OL", "PÒÀÈÉÌÙ'"];
  const dita = ["mignolo", "anulare", "medio", "indice", "pollice"];
  const dito = c => gruppi.findIndex(g => g.includes(c));
  const nome = c => c === " " ? "Spazio" : c;
  const guida = c => {
    const i = dito(c);
    return c === " " ? "Premi Spazio con un pollice" :
      dita[Math.min(i, 9-i)] + (i < 5 ? " sinistro" : " destro");
  };
  function tastiera(box, premi, extra = "") {
    box.classList.add("vd-keys");
    const keys = new Map();
    righe.forEach((s, i) => {
      const row = document.createElement("div");
      box.append(row);
      if (i === 3) s += [...new Set(extra.toUpperCase())].filter(c => !righe.join("").includes(c)).join("");
      for (const c of s) {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = nome(c);
        b.dataset.lettera = c;
        if ("FJ".includes(c)) b.className = "vd-base";
        if (c === " ") b.className = "vd-space";
        b.onclick = e => premi(c,e);
        keys.set(c,b);
        row.append(b);
      }
    });
    const large = document.createElement("button");
    large.type = "button";
    large.dataset.large = "";
    large.textContent = "Tasti grandi";
    const cambia = on => {
      box.classList.toggle("vd-large",on);
      large.setAttribute("aria-pressed",String(on));
      large.textContent = on ? "Tastiera completa" : "Tasti grandi";
    };
    large.onclick = () => { cambia(!box.classList.contains("vd-large")); };
    // La tastiera conserva il proprio posto nella scena. Trascinarla non
    // cambia le dimensioni della pagina né l'ordine dei tasti.
    const barra=document.createElement("section");
    barra.className="vd-maniglia";
    barra.innerHTML='<span aria-hidden="true">⠿ Tastiera</span><button type="button" data-centra aria-label="Centra tastiera">◎</button><button type="button" data-riduci aria-label="Riduci tastiera" aria-expanded="true">−</button>';
    barra.insertBefore(large,barra.querySelector("button"));
    box.append(barra);
    const pannello=box.closest(".vd-dock")||box;
    pannello.classList.add("vd-flottante");
    const riduci=barra.querySelector("[data-riduci]");
    const centra=()=>{pannello.style.translate=""};
    barra.querySelector("[data-centra]").onclick=centra;
    riduci.onclick=()=>{
      const mini=pannello.classList.toggle("vd-mini");
      riduci.setAttribute("aria-expanded",String(!mini));
      riduci.setAttribute("aria-label",mini?"Apri tastiera":"Riduci tastiera");
      riduci.textContent=mini?"⌨":"−";
      centra();
    };
    let presa;
    barra.onpointerdown=e=>{
      if(e.button!==0||e.target.closest("button"))return;
      const r=pannello.getBoundingClientRect();
      centra();
      presa={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top,base:pannello.getBoundingClientRect()};
      if(barra.hasPointerCapture(e.pointerId)||e.isTrusted)barra.setPointerCapture(e.pointerId);
      barra.onpointermove(e);
      e.preventDefault();
    };
    barra.onpointermove=e=>{
      if(!presa||presa.id!==e.pointerId)return;
      const {x,y,base}=presa;
      const z=base.width/pannello.offsetWidth;
      const area=pannello.closest("dialog,.av-arcade-body")?.getBoundingClientRect();
      const margine=area?4:2;
      const dx=Math.max((area?.left||0)+margine,Math.min((area?.right||innerWidth)-base.width-margine,e.clientX-x))-base.left;
      const dy=Math.max((area?.top||0)+margine,Math.min((area?.bottom||innerHeight)-base.height-margine,e.clientY-y))-base.top;
      pannello.style.translate=(dx/z)+"px "+(dy/z)+"px";
    };
    barra.onpointerup=barra.onpointercancel=barra.onlostpointercapture=()=>{presa=null};
    large.addEventListener("click",centra);
    cambia(!!AvventuraStore.profilo().impostazioniArcade.grandi);
    return keys;
  }

  // Una stessa risposta può arrivare dal pulsante, dalla tastiera o da entrambi.
  function collega(overlay,id,opts,controllo) {
    const host = overlay.querySelector("#avGameHost");
    host.orologio = AvventuraMotoreScena.orologio();
    const hud = overlay.querySelector(".av-hud");
    const variante = VariantiValle.collega(host,hud,id,opts,controllo);
    function sospendi() {
      if (variante.aperta()) return;
      if (document.hidden && !pausa() && !host.querySelector(".av-results")) hud.querySelector("#avPauseBtn").click();
    }
    document.addEventListener("visibilitychange",sospendi);
    const prima = document.activeElement;
    const origine = prima.closest?.("[role=tabpanel]");
    const indice = origine ? [...origine.querySelectorAll("button")].indexOf(prima) : -1;
    const ridotto = AvventuraMotoreScena.preferenze().ridotto || matchMedia("(prefers-reduced-motion: reduce)").matches;
    hud.querySelector("#avExitBtn").insertAdjacentHTML("beforebegin", `
      <button class="av-hud-btn" data-bonus hidden>★ Raccogli</button>
      <button class="av-hud-btn" aria-label="Scrivi la risposta" aria-expanded="false" data-scrivi hidden>⌨</button>`);
    const bonus = hud.querySelector("[data-bonus]");
    const toggle = hud.querySelector("[data-scrivi]");
    const dock = document.createElement("div");
    dock.className = "vd-dock";
    dock.hidden = true;
    dock.innerHTML = '<div><output></output> <button type="button">⌫ Cancella</button></div><div data-pad></div>';
    overlay.querySelector(".av-world-host").append(dock);
    const out = dock.querySelector("output");
    const scelte = () => [...host.querySelectorAll("button[data-risposta]:not(:disabled)")];
    let testo = "", attesa = 0, serie = 0;
    function mostra(v) {
      testo = v;
      out.textContent = v || "Scrivi una delle risposte";
      for (const b of scelte()) b.classList.toggle("vd-match", !!v && b.dataset.risposta.startsWith(v));
    }
    function digita(c) {
      const lista = scelte();
      if (c === "Backspace") return mostra(testo.slice(0,-1));
      const v = testo + c;
      const esatta = lista.find(b => b.dataset.risposta === v);
      if (esatta && !lista.some(b => b.dataset.risposta !== v && b.dataset.risposta.startsWith(v))) {
        mostra("");
        esatta.click();
      } else if (lista.some(b => b.dataset.risposta.startsWith(v))) {
        mostra(v);
        if (esatta) {
          out.textContent = v + " · Tocca la risposta o premi Invio";
          esatta.focus();
        }
      } else {
        mostra("");
        out.textContent = "Riprova dalla prima lettera";
      }
    }
    function apri(on) {
      toggle.setAttribute("aria-expanded", String(on));
      dock.hidden = !on;
      if (on && !dock.querySelector("[data-lettera]")) tastiera(dock.querySelector("[data-pad]"), digita);
      if(on){
        dock.style.translate="";
        if(dock.classList.contains("vd-mini"))dock.querySelector("[data-riduci]").click();
      }
      mostra("");
    }
    toggle.onclick = () => apri(dock.hidden);
    host.addEventListener("click", e => {
      if (testo && e.target.closest("[data-risposta]")) mostra("");
    },true);
    dock.querySelector("button").onclick = () => digita("Backspace");
    const osserva = new MutationObserver(() => {
      toggle.hidden = !host.querySelector("[data-risposta]");
      if (toggle.hidden && !dock.hidden) apri(false);
      if (testo && !host.querySelector(".vd-match:not(:disabled)")) mostra("");
    });
    osserva.observe(host,{childList:true,subtree:true,attributes:true,attributeFilter:["disabled"]});
    const pausa = () => overlay.querySelector(".av-pause-sheet") || document.querySelector("#overlay.open");
    // La finestra centrale premia il tempismo, i semi guadagnati restano disponibili.
    const ritmi = [0, 4, 2.4, 1.6, 1];
    const blocco = ridotto || AvventuraStore.profilo().calma || AvventuraStore.profilo().bloccoTempo;
    let ritmo = blocco ? 0 : (AvventuraStore.profilo().ritmoBonus ?? 0);
    const velocita = document.createElement("button");
    velocita.className = "av-hud-btn";
    velocita.hidden = !!blocco;
    hud.insertBefore(velocita,bonus);
    let fase = 0, anima;
    function disegnaBonus() {
      const doppio = ritmo && fase >= .35 && fase <= .65;
      const valore = doppio ? attesa * 2 : attesa;
      bonus.classList.toggle("vd-double", !!doppio);
      bonus.style.setProperty("--pos", (100 * fase) + "%");
      bonus.querySelector("span").textContent = "★ +" + valore + " · ×" + serie;
      return valore;
    }
    function cambiaRitmo() {
      host.manuale=!ritmo;
      anima?.stop();
      fase = 0;
      velocita.textContent = ["∞","1×","2×","3×","4×"][ritmo];
      velocita.title = "Velocità del bonus · " + ["Senza tempo","Lenta","Media","Veloce","Turbo"][ritmo] + ". Premi per cambiare.";
      velocita.setAttribute("aria-label",velocita.title);
      bonus.innerHTML = "<span></span>" + (ritmo ? '<i aria-hidden="true"></i>' : "");
      bonus.title = ritmo ? "Raccogli con + o tocca quando il segno è al centro per raddoppiare" : "Tocca o premi + per raccogliere i semi";
      disegnaBonus();
      if (ritmo) anima = AvventuraMotoreScena.creaLoop({aggiorna(dt) {
        if (!attesa || pausa() || variante.aperta()) return;
        fase = (fase + dt / ritmi[ritmo]) % 1;
        disegnaBonus();
      }});
    }
    cambiaRitmo();
    velocita.onclick = () => {
      ritmo = (ritmo + 1) % ritmi.length;
      AvventuraStore.profilo().ritmoBonus = ritmo;
      AvventuraStore.salva();
      cambiaRitmo();
      AvventuraMotoreA11y.annuncia(host,velocita.title);
    };
    const stacca = AvventuraEvidenze.su(ev => {
      serie = ev.ok && !ev.aiuto ? serie + 1 : 0;
      if (!ev.ok) return;
      LibroValle.segno(bonus);
      attesa++;
      bonus.hidden = false;
      disegnaBonus();
      bonus.setAttribute("aria-label", "Raccogli " + attesa + " semi con +. Serie " + serie);
      if (!ridotto) bonus.animate([{transform:"scale(.8)"},{transform:"scale(1.12)"},{transform:"none"}],350);
    });
    bonus.onclick = () => {
      if (!attesa || pausa() || variante.aperta()) return;
      const raccolti = disegnaBonus();
      AvventuraStore.aggiungiSemi(raccolti);
      attesa = 0;
      bonus.hidden = true;
      const semi = hud.querySelector("#avHudSemi");
      if (semi) semi.textContent = "🌱 " + AvventuraStore.profilo().semi;
      AvventuraAudio.play("av-pick");
      AvventuraMotoreA11y.annuncia(host,"Semi raccolti: " + raccolti);
      if (!ridotto) AvventuraMotoreFeedback.emetti(host,"medio",{x:.5,y:.3,suono:false});
    };
    function tasto(e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      if (e.repeat && (e.key === "Enter" || e.key.length===1)) { e.stopImmediatePropagation(); e.preventDefault(); return; }
      if (e.key === "Tab") {
        const root = pausa() || overlay;
        const lista = [...root.querySelectorAll("button:enabled,input:enabled,select:enabled,summary,a[href]")].filter(b => b.getClientRects().length);
        if (lista.length && (!lista.includes(document.activeElement) || document.activeElement === (e.shiftKey ? lista[0] : lista.at(-1)))) {
          e.preventDefault();
          (e.shiftKey ? lista.at(-1) : lista[0]).focus();
        }
        return;
      }
      if (pausa() || e.target.closest?.("input,textarea,select,[contenteditable=true]")) return;
      if (e.key==="Enter" && testo && scelte().some(b=>b.dataset.risposta===testo)) {
        const b=scelte().find(b=>b.dataset.risposta===testo);
        mostra(""); b.click();
      } else if (e.key === "+" && attesa) bonus.click();
      else if (scelte().length && (e.key === "Backspace" || /^[a-zàèéìòù' ]$/i.test(e.key))) {
        if (e.key.toLowerCase() === "r" && !testo && !scelte().some(b => b.dataset.risposta.startsWith("R"))) return;
        if (e.key === " " && (!testo || dock.hidden)) return;
        if (e.key === "Backspace" && dock.hidden) return;
        if (dock.hidden) apri(true);
        if (!e.repeat) digita(e.key === "Backspace" ? e.key : e.key.toUpperCase());
      } else return;
      e.preventDefault();
      e.stopImmediatePropagation();
    }
    window.addEventListener("keydown",tasto,true);
    return () => {
      variante.chiudi();
      host.orologio.chiudi();
      document.removeEventListener("visibilitychange",sospendi);
      osserva.disconnect();
      anima?.stop();
      stacca();
      window.removeEventListener("keydown",tasto,true);
      prima?.focus?.({preventScroll:true});
      if (origine) queueMicrotask(() => {
        if (document.querySelector("#av-arcade") || prima.isConnected) return;
        const panel = document.getElementById(origine.id);
        const prossimo = (prima.id && document.getElementById(prima.id)) || panel?.querySelectorAll("button")[indice] || panel;
        prossimo?.focus({preventScroll:true});
      });
    };
  }

  const tappe = [
    ["Gli indici", "Trova i rilievi su F e J. Appoggia gli indici e alternali.", "FJ"],
    ["Le dita medie", "Appoggia i medi su D e K, tenendo gli indici su F e J.", "DKFJ"],
    ["Gli anulari", "Aggiungi S a sinistra e L a destra.", "SLDKFJ"],
    ["I mignoli", "Completa la fila di riposo con A e Ò.", "AÒSLDKFJ"],
    ["Al centro", "Sposta gli indici verso G e H, poi torna su F e J.", "GHFJAS"],
    ["Lo spazio", "Usa un pollice per separare i gruppi.", "FA LA DA SA"],
    ["In alto", "Sali con gli indici su R e T, Y e U. Torna alla base.", "RTYUFJ"],
    ["Le vocali", "Sali con i medi su E e I e con l’anulare destro su O.", "EIODKL"],
    ["Ai bordi", "Sali con mignolo e anulare sinistri su Q e W, mignolo destro su P.", "QWPSAÒ"],
    ["In basso", "Scendi con gli indici su V e B, N e M.", "VBNMFJ"],
    ["Le ultime lettere", "Scendi a sinistra con mignolo, anulare e medio su Z, X e C.", "ZXCASD"],
    ["Sillabe", "Alterna le mani. Ritorna con le dita sulla fila di riposo.", "MA LE SO PI TU"],
    ["Parole", "Guarda il bersaglio e prova a sentire i rilievi sotto gli indici.", "SOLE LUNA MARE"],
    ["La frase", "Lascia uno spazio fra le parole.", "LA MELA ROSSA"],
    ["Gli accenti", "Cerca È e À con il mignolo destro e torna alla base.", "È GIÀ SERA"]
  ];
  const giochi = ["Pioggia di stelle", "Razzo in gara", "Eco delle lucciole"];
  const istruzioni = ["Prendi la lettera prima che tocchi terra.", "Supera la cometa scrivendo la sequenza.", "Ricorda due o tre tasti. Se spariscono, chiedi un indizio."];
  function mani() {
    return '<svg viewBox="0 0 220 98" aria-hidden="true">' + [0,1].map(lato =>
      `<g transform="${lato ? "translate(220 0) scale(-1 1)" : ""}" fill="#b5d8dd" stroke="#234261" stroke-width="2">
        ${[29,11,4,13,39].map((y,i) => `<rect data-dito="${lato ? 9-i : i}" x="${6+i*18}" y="${y}" width="16" height="${i===4?42:66-y}" rx="8" transform="${i===4?"rotate(36 86 69)":""}"/>`).join("")}
        <path d="M6 54 Q38 45 76 54 L91 64 Q81 94 59 94 H33 Q6 91 6 54Z"/>
        ${[..."ASDF"].map((c,i) => `<text x="${14+18*i}" y="73" font-size="12" text-anchor="middle" fill="#16304b" stroke="none" transform="${lato?"translate("+(28+36*i)+" 0) scale(-1 1)":""}">${lato?"ÒLKJ"[i]:c}</text>`).join("")}
      </g>`).join("") + "</svg>";
  }
  function ripasso(sessioni) {
    const totali = new Map();
    for (const s of sessioni.slice(-2)) {
      for (const [k,v] of Object.entries(s)) {
        if (k.length!==1 || dito(k)<0 || k===" ") continue;
        const t=totali.get(k)||{n:0,errori:0};
        t.n+=v.n; t.errori+=v.errori;
        totali.set(k,t);
      }
    }
    return [...totali].filter(([,v])=>v.n>=3 && v.errori>0)
      .sort(([,a],[,b])=>b.errori/b.n-a.errori/a.n || a.n-b.n)
      .slice(0,3).map(([k])=>k);
  }
  function apri(riprendi,gioco) {
    if (document.querySelector(".vd[open]")) return;
    const profilo = AvventuraStore.profilo();
    const stato = profilo.dita ||= {record:{}, velocita:0};
    stato.sessioni ||= [];
    stato.primati ||= {};
    stato.campioni ||= {};
    let esercizio="", prova=false;
    const velocitaEffettiva = () => profilo.calma || profilo.bloccoTempo ? 0 : stato.velocita;
    const ridotto = AvventuraMotoreScena.preferenze().ridotto || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = document.createElement("dialog");
    d.className = "vd";
    d.setAttribute("aria-label","Il volo delle dita");
    document.body.append(d);
    d.showModal();
    const q = s => d.querySelector(s);
    let loop, input, pausa, livello = tappe.findIndex((_,i) => !stato.record[i]);
    if (livello < 0) livello = 0;
    let modo = livello % 3;
    function ferma() {
      stopAudio();
      d.classList.remove("vd-paused");
      loop?.stop();
      loop = input = pausa = null;
    }
    function sfondo() { if (document.hidden) pausa?.(true); }
    document.addEventListener("visibilitychange",sfondo);
    d.onclose = () => {
      ferma();
      document.removeEventListener("visibilitychange",sfondo);
      d.remove();
    };
    d.oncancel = e => { if (pausa) { e.preventDefault(); pausa(); } };
    d.onkeydown = e => {
      if (!input || e.ctrlKey || e.altKey || e.metaKey || e.isComposing || e.target.matches("select,input")) return;
      if (!/^[a-zàèéìòù ]$/i.test(e.key)) return;
      if (e.key === " " && e.target.matches("button:focus-visible") && !e.target.hasAttribute("data-lettera")) return;
      e.preventDefault();
      if (!e.repeat) input(e.key.toUpperCase());
    };
    function cornice(html) {
      d.innerHTML = `<header><strong>✦ Il volo delle dita</strong>
        <label>Velocità <select aria-label="Velocità"><option>Senza tempo</option><option>Lenta</option><option>Media</option><option>Veloce</option><option>Turbo</option></select></label>
        <button data-exit aria-label="Esci dal percorso">✕</button></header>${html}`;
      q("[data-exit]").onclick = () => d.close();
      q("select").selectedIndex = velocitaEffettiva();
      q("select").disabled = !!(profilo.calma || profilo.bloccoTempo);
      if (q("select").disabled) q("select").after(profilo.calma ? " · Profilo calmo" : " · Senza tempo nelle impostazioni");
      q("select").onchange = e => {
        if (e.target.disabled) return;
        stato.velocita = e.target.selectedIndex;
        AvventuraStore.salva();
        if (input) {
          q(".vd-stage").focus();
          q(".vd-nota").textContent="Nuovo ritmo dal prossimo tasto";
        }
      };
      d.scrollTop = 0;
    }
    function menu() {
      ferma();
      esercizio=""; prova=false;
      const fragili=ripasso(stato.sessioni);
      const prossima = tappe.findIndex((_,i) => !stato.record[i]);
      if (prossima >= 0) livello = prossima;
      cornice(`<h2>Mani sulla fila di riposo</h2>
        <div class="vd-guide">${mani()}<p>Sinistra su <b>A S D F</b> · Destra su <b>J K L Ò</b><br>Pollici sopra lo spazio. Rilassa i polsi.<br>Usa la tastiera italiana o tocca i tasti.</p></div>
        <button class="vd-go">${prossima<0?"Percorso completato · Scegli cosa ripassare":"▶ Continua dalla tappa "+(livello+1)}</button>
        ${fragili.length?`<button data-review>Ripassa ${fragili.join(" · ")}</button>`:""}
        <p>${Object.keys(stato.record).length} di ${tappe.length} tappe completate · Puoi scegliere qualsiasi tappa</p>
        <div class="vd-map">${tappe.map(([titolo,,s],i) => `${[0,6,11].includes(i)?'<h3>'+({0:"Posa le mani",6:"Esplora le file",11:"Scrivi"})[i]+'</h3>':""}<button data-step="${i}">${i+1} · ${titolo} ${stato.record[i]?"✓":""}<small>${s} ${stato.record[i]?"· "+stato.record[i]+" pt":""}</small></button>`).join("")}</div>`);
      q(".vd-go").onclick = () => prossima<0 ? q("[data-step]").focus() : prepara(livello);
      if(q("[data-review]")) q("[data-review]").onclick=()=>{
        esercizio=fragili.map(k=>{
          const base="ASDF  JKLÒ"[dito(k)];
          return base+k+base;
        }).join("").repeat(2);
        modo=0;gioca();
      };
      q(".vd-go").focus({preventScroll:true});
      d.querySelectorAll("[data-step]").forEach(b => b.onclick = () => prepara(+b.dataset.step));
    }
    function prepara(i) {
      livello = i;
      modo = i % 3;
      const [titolo,indicazione,s] = tappe[i];
      cornice(`<h2>${i+1} · ${titolo}</h2><p>${indicazione}</p>
        <div class="vd-guide">${mani()}<strong>${s}</strong></div>
        <div class="vd-map">${giochi.map((g,j) => `<button data-mode="${j}">${g}<small>${istruzioni[j]}</small></button>`).join("")}</div>
        <div data-istruzioni></div><p>La velocità regola il bonus. Se scade il tempo, continua con calma.</p>
        <button data-home>← Tappe</button> <button data-demo>Prova 4 tasti senza punti</button> <button class="vd-go">▶ Gioca</button>`);
      function scegli(j) {
        stopAudio();
        modo = j;
        const guida=q("[data-istruzioni]");
        guida.replaceChildren();
        LibroValle.guida(guida,["stelle","razzo","lucciole"][modo]);
        d.querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.mode === modo)));
      }
      scegli(modo);
      d.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => scegli(+b.dataset.mode));
      q("[data-home]").onclick = menu;
      q("[data-demo]").onclick=()=>{prova=true;gioca();};
      q(".vd-go").onclick = ()=>{prova=false;gioca();};
      q(".vd-go").focus({preventScroll:true});
    }
    function gioca() {
      stopAudio();
      const [titolo,,s] = tappe[livello];
      let seq = s;
      const sequenze=["FJFJ JFJF FJFJ","FD F JK J","DSD KLK SLS","SAS LÒL AÒA","FGF JHJ GHG",null,"FRF FTF JYJ JUJ","DED KIK LOL","AQA SWS ÒPÒ","FVF FBF JNJ JMJ","AZA SXS DCD"];
      if(sequenze[livello]){
        seq=sequenze[livello].replaceAll(" ","");
        while(seq.length<12)seq+=AvventuraArcade.shuffle([...s]).join("");
      }
      if (prova) seq=seq.slice(0,4);
      if (esercizio) seq=esercizio;
      if (!prova && !esercizio) AvventuraStore.pratica("dita",livello,modo);
      const rilevazioni={};
      let ritmo=prova?0:velocitaEffettiva(), misto=false, suggerimenti=0;
      const iniziale=ritmo;
      let pos = 0, punti = 0, errori = 0, serie = 0, tempo = 0, aiuto = false, inPausa = false;
      let blocco = livello < 6 ? 2 : 3, esteso=false, inizioGruppo=0;
      const campione=structuredClone(stato.campioni[livello] || {n:0,ok:0,ultimi:[],tasti:{}});
      const nuovo=[...new Set(s)].filter(k=>!tappe.slice(0,livello).some(t=>t[2].includes(k)));
      cornice(`<div class="vd-tools"><button data-home>← Tappe</button>
        <strong>${prova?"Esempio":esercizio?"Ripasso":titolo} · ${giochi[modo]}</strong><button data-pause>Pausa</button></div>
        <div class="vd-stage vd-m${modo}" tabindex="-1">
          <div class="vd-score"></div><div class="vd-track" aria-hidden="true"><i></i><b></b></div>
          <div class="vd-seq"></div><progress max="1"></progress>
        </div>
        <div class="vd-guide">${mani()}<div role="status"></div>
        <button data-nascondi-eco hidden>Ho guardato</button><button data-help>Indizio</button></div>
        <div data-scelta hidden><button data-varia>${["Mostra la prossima","Cambia percorso","Aggiungi una luce"][modo]}</button><button data-resta>Ancora così</button></div>
        <div class="vd-pad"></div><p class="vd-nota">Digita o tocca · ${ritmo?istruzioni[modo]:"Procedi con calma."}</p>`);
      const stage = q(".vd-stage"), bersaglio = q("i"), rivale = q(".vd-track b");
      const statoTesto = q('[role="status"]'), linea = q(".vd-seq"), barra = q("progress");
      const keys = tastiera(q(".vd-pad"),(c,e) => {
        if (e.detail) stage.focus({preventScroll:true});
        input?.(c);
      });
      let nascosto = false, errore = false, erroreTasto=false;
      const copri=q("[data-nascondi-eco]");
      copri.onclick=()=>{ nascosto=true;mostra();stage.focus(); };
      if (prova) {q("select").selectedIndex=0;q("select").disabled=true;}
      const scelta=q("[data-scelta]");
      q("[data-resta]").onclick=()=>{scelta.hidden=true;stage.focus()};
      q("[data-varia]").onclick=()=>{
        scelta.hidden=true;esteso=true;misto=true;
        if(modo===1){
          const fine=seq.slice(pos);
          const parole={SOLE:"MARE",LUNA:"SOLE",MARE:"LUNA"};
          seq=seq.slice(0,pos)+(livello===12 ? fine.replace(/SOLE|LUNA|MARE/g,x=>parole[x]) :
            livello<11 ? AvventuraArcade.shuffle([...fine]).join("") : fine);
        }
        mostra();stage.focus();
      };
      function mostra() {
        const c = seq[pos];
        const assistito = prova || !!esercizio || livello < 11 || aiuto;
        copri.hidden=modo!==2 || !!ritmo || nascosto;
        q("[data-help]").hidden = livello < 11 && modo !== 2;
        const fine = modo === 2 ? Math.min(seq.length,inizioGruppo+blocco) : modo===0 && !esteso ? pos+1 : seq.length;
        linea.innerHTML = [...seq.slice(0,fine)].map((l,i) => `<span class="${i<pos?"vd-done":i===pos?"vd-now":""}">${nascosto && i>=pos?"?":l===" "?"␣":l}</span>`).join("");
        for (const [k,b] of keys) b.classList.toggle("vd-next",assistito && !nascosto && k === c);
        d.querySelectorAll("[data-dito]").forEach(r => r.classList.toggle("vd-finger",assistito && !nascosto && (+r.dataset.dito === dito(c) || (c===" " && +r.dataset.dito===5))));
        statoTesto.textContent = nascosto ? "Ora prova a memoria" : (errore?"Riprova · ":"")+nome(c)+(assistito?" · "+guida(c):" · Prova senza guida");
        if(esteso && modo===0 && pos+1<seq.length)statoTesto.textContent+=" · Poi "+nome(seq[pos+1]);
        q(".vd-score").textContent = pos+"/"+seq.length+"  ·  "+punti+" pt  ·  Serie "+serie;
        bersaglio.textContent = ["★ "+(c===" "?"␣":c),"🚀","✨"][modo];
        rivale.textContent = modo===1 && ritmo?"☄️":"";
        errore = false;
      }
      function indizio() { if (!aiuto) suggerimenti++; aiuto = true; nascosto = false; mostra(); }
      q("[data-help]").onclick = () => { indizio(); stage.focus({preventScroll:true}); };
      q("[data-home]").onclick = menu;
      pausa = (on = !inPausa) => {
        if (on === inPausa) return;
        inPausa = on;
        q("[data-pause]").textContent = on?"Riprendi":"Pausa";
        d.classList.toggle("vd-paused",on);
        q(".vd-pad").inert = scelta.inert = on;
        q("[data-help]").disabled = copri.disabled = on;
        if (on) loop.pausa();
        else { loop.riprendi(); stage.focus(); }
      };
      q("[data-pause]").onclick = () => pausa();
      input = c => {
        if (inPausa) return;
        if (seq[pos] !== c) {
          errori++; erroreTasto=true; serie = 0; errore = true;
          indizio();
          AvventuraAudio.play("av-softno");
          return;
        }
        const registro=rilevazioni[c] ||= {n:0,autonome:0,errori:0,aiuti:0};
        registro.n++;
        if (erroreTasto) registro.errori++;
        if (aiuto) registro.aiuti++; else registro.autonome++;
        erroreTasto=false;
        const rapido = ritmo && tempo < (modo === 1 ? (pos+1)/seq.length : 1);
        if (!prova) punti += 10 + (!aiuto && rapido ? 5 : 0);
        serie=aiuto?0:serie+1;
        if(!prova && !esercizio){
          campione.n++;
          if(!aiuto){campione.ok++;campione.tasti[c]=true}
          if(campione.n===10){
            campione.ultimi=[...campione.ultimi,campione.ok].slice(-2);
            campione.n=campione.ok=0;
          }
          if(serie===3 && !esteso && (modo!==1 || livello<=10 || livello===12))scelta.hidden=false;
        }
        if(serie===3) q(".vd-nota").textContent=["Tre stelle! Segui la prossima lettera.","Tre spinte! Continua fino al traguardo.","Tre luci! Prova senza indizio."][modo];
        AvventuraAudio.play("av-pop");
        pos++;
        if(serie===3)LibroValle.segno(stage);
        if (pos === seq.length) {
          ferma();
          if (prova) { prova=false;prepara(livello);return; }
          if (!esercizio) {
            stato.campioni[livello]=campione;
            stato.record[livello] = Math.max(stato.record[livello] || 0,punti);
            delete profilo.pratica;
          }
          stato.sessioni=[...stato.sessioni,rilevazioni].slice(-2);
          const categoria=[esercizio?"ripasso":livello,modo,misto?"misto":iniziale,suggerimenti?"aiuto":"autonomo"].join("-");
          if (!esercizio) stato.primati[categoria]=Math.max(stato.primati[categoria]||0,punti);
          const dati=Object.values(rilevazioni);
          const autonome=dati.reduce((n,r)=>n+r.autonome,0);
          const consiglio=!esercizio && campione.ultimi.length===2 && campione.ultimi.every(n=>n>=8) && nuovo.every(k=>campione.tasti[k]) ? "Puoi provare un nuovo gruppo." : "Ti consiglio un’altra prova con gli stessi tasti.";
          const fragili=ripasso(stato.sessioni);
          const esito=esercizio?"Ripasso completato!":"Tappa completata!";
          AvventuraStore.salva();
          AvventuraAudio.play("av-chime");
          cornice(`<h2>★ ${esito}</h2><p>${giochi[modo]} · ${punti} punti ${esercizio?"":"· Record della modalità "+stato.primati[categoria]}</p>
            <p>${autonome} su ${pos} senza indizio · ${suggerimenti} aiuti</p>
            <p>${consiglio} ${fragili.length?"Ripassa "+fragili.join(" · "):""}</p>
            <p>${pos} battute corrette · ${errori} tentativi da riprovare</p>
            <button data-home>Tappe</button> <button data-again>Rigioca</button>
            <button class="vd-go">${!esercizio && livello+1<tappe.length?"Tappa successiva →":"Torna al percorso"}</button>`);
          q("[data-home]").onclick = menu;
          q("[data-again]").onclick = gioca;
          q(".vd-go").onclick = () => esercizio ? menu() : livello+1<tappe.length ? prepara(livello+1) : menu();
          q(".vd-go").focus({preventScroll:true});
          return;
        }
        if (!prova && ritmo!==velocitaEffettiva()) {
          ritmo=velocitaEffettiva(); misto=true; tempo=0; nascosto=false;
          q(".vd-nota").textContent=ritmo?istruzioni[modo]:"Procedi con calma.";
        }
        if (modo===0 || (modo===2 && pos-inizioGruppo===blocco)) {
          tempo=0; nascosto=false;
          if(modo===2 && esteso && blocco<4 && pos-inizioGruppo===blocco){
            blocco++;esteso=false;
          }
          inizioGruppo=pos;
        }
        aiuto=false;
        mostra();
      };
      mostra();
      stage.focus();
      loop = AvventuraMotoreScena.creaLoop({aggiorna(dt) {
        const secondi = [0,4,2.4,1.4,.8][ritmo];
        const durata = secondi * (modo===1 ? seq.length : modo===2 ? blocco : 1);
        tempo = durata ? Math.min(1, tempo + dt/durata) : 0;
        barra.value = ridotto ? Math.ceil((1-tempo)*5)/5 : 1-tempo;
        barra.hidden = !durata;
        if (modo===2 && ritmo && !aiuto && nascosto !== (tempo>=.35)) { nascosto = tempo>=.35; mostra(); }
        if (ridotto) return;
        if (modo===0) {
          bersaglio.style.left = (12 + pos*31%76)+"%";
          bersaglio.style.top = (20 + tempo*60)+"%";
        } else if (modo===1) {
          bersaglio.style.left = (5+90*pos/seq.length)+"%";
          rivale.style.left = (5+90*tempo)+"%";
        } else bersaglio.style.left = (10+80*tempo)+"%";
      }});
    }
    if (Number.isInteger(riprendi) && tappe[riprendi]) {
      prepara(riprendi);
      if (Number.isInteger(gioco) && giochi[gioco]) q('[data-mode="'+gioco+'"]').click();
    } else menu();
  }
  return { apri, collega, tastiera, ripasso };
})();

// Misura solo la prova in corso. Mantiene i menu alla scala scelta dalla persona.
(() => {
  const trova=s=>document.querySelector(s);
  function adatta(nodo,misura) {
    // Le righe di pulsanti possono cambiare al variare della larghezza.
    // Verifica il risultato effettivo dopo ciascun cambio di scala.
    let z=1;
    for(let i=0;i<6;i++){
      nodo.style.zoom=String(z);
      const rapporto=misura(z);
      if(rapporto>=1 || z<=.35)break;
      z=Math.max(.35,Math.floor(z*rapporto*99)/100);
    }
  }
  function misura(){
    inCoda=false;
    const scena=trova("#avGameHost");
    if(scena){
      const corpo=scena.parentElement;
      const feedback=corpo.querySelector(".av-feedback");
      const dock=trova(".vd-dock:not([hidden])");
      if(dock)dock.style.zoom=String(dock.classList.contains("vd-mini")||innerWidth>=590 ? 1 : Math.min(1,Math.max(.78,innerHeight/700)));
      const spazio=corpo.clientHeight-17-(feedback?.offsetHeight||0);
      if(spazio>0){
        const tela=scena.querySelector("canvas");
        scena.style.zoom="1";
        if(tela){
          const resto=scena.offsetHeight-tela.offsetHeight;
          const limite=Math.min(innerHeight*.48,Math.max(66,spazio-resto-4));
          scena.style.setProperty("--scena-h",limite+"px");
        }
        adatta(scena,()=>Math.min(spazio/scena.getBoundingClientRect().height,scena.clientWidth/scena.scrollWidth));
        corpo.scrollTop=0;
      }
    }
    const viaggio=trova("#screen-viaggio.active:has(.v-play-top)");
    if(viaggio){
      const vista=viaggio.querySelector("#viaggioView");
      const spazio=viaggio.clientHeight-viaggio.querySelector(".topbar").offsetHeight-26;
      adatta(vista,()=>Math.min(spazio/vista.getBoundingClientRect().height,vista.clientWidth/vista.scrollWidth));
      viaggio.scrollTop=0;
    }else trova("#viaggioView")?.style.removeProperty("zoom");
    for(const d of document.querySelectorAll("dialog.vd[open],dialog.av-extra[open]")){
      if(d.matches(".vd:has([data-step])")){
        for(const k of ["zoom","width","max-width","max-height"])d.style.removeProperty(k);
        continue;
      }
      d.style.maxHeight="none";
      d.style.maxWidth="none";
      adatta(d,z=>{
        d.style.width=Math.min(d.matches(".vd")?960:580,(innerWidth-12)/z)+"px";
        return Math.min((innerHeight-16)/d.getBoundingClientRect().height,d.clientWidth/d.scrollWidth);
      });
      d.scrollTop=0;
    }
  }
  let inCoda=false;
  function pianifica(){
    if(!inCoda){inCoda=true;requestAnimationFrame(misura)}
  }
  window.addEventListener("resize",()=>{
    document.querySelectorAll(".vd-flottante").forEach(k=>k.style.translate="");
    pianifica();
  });
  document.addEventListener("load",e=>{if(e.target.tagName==="IMG")pianifica()},true);
  document.addEventListener("toggle",pianifica,true);
  new MutationObserver(cambi=>{
    if(cambi.some(c=>c.target.closest?.(".av-arcade,.vd,.av-extra,#viaggioView,#screen-viaggio")||
      [...c.addedNodes].some(n=>n.matches?.(".av-arcade,.vd,.av-extra"))))pianifica();
  }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["hidden","open","aria-pressed","aria-expanded"]});
})();

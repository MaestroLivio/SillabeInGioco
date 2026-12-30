"use strict";
// Profili sintetici. Nessun accesso all'archivio della persona che usa l'app.
const {app,BrowserWindow}=require("electron");
const fs=require("fs"),path=require("path"),os=require("os");
app.setPath("userData",fs.mkdtempSync(path.join(os.tmpdir(),"sig-abc-")));
app.disableHardwareAcceleration();
app.commandLine.appendSwitch("mute-audio");
app.whenReady().then(async()=>{
  const win=new BrowserWindow({show:false,width:390,height:760,useContentSize:true,webPreferences:{backgroundThrottling:false}});
  const w=win.webContents;
  w.session.webRequest.onBeforeRequest({urls:["http://*/*","https://*/*"]},(_,cb)=>cb({cancel:true}));
  const load=()=>w.loadFile(path.resolve(__dirname,"../index.html"));
  const run=fn=>w.executeJavaScript(`(async()=>{
    const q=s=>document.querySelector(s), C=s=>{if(!q(s)?.click)throw Error(s+" "+q(s)?.tagName); q(s).click()};
    const K=(key,repeat=false)=>document.activeElement.dispatchEvent(new KeyboardEvent("keydown",{key,bubbles:true,cancelable:true,repeat}));
    const check=(v,m)=>{if(!v)throw Error(m)};
    const delay=t=>new Promise(r=>setTimeout(r,t));
    await (${fn.toString()})();
  })()`);
  const errors=[];
  w.on("console-message",(_,level,msg)=>{if(level>=3)errors.push(msg)});
  await load();
  await run(async()=>{
    showScreen("home");
    settings.reduceMotion=true;settings.soundOn=true;settings.volume=1;applySettings();
    let bersaglio;
    const voce=speak;
    speak=t=>{bersaglio=t.toUpperCase()};
    AvventuraArcade.avvia("corsa",{unit:"U03"});
    for(let i=0;i<3;i++){
      const b=[...document.querySelectorAll(".av-lane-btn")].find(b=>b.dataset.risposta===bersaglio);
      check(b,"corsia "+bersaglio);
      if(i===1)for(const l of bersaglio)K(l);
      else b.click();
      if(i<2)await delay(1450);
    }
    check(!q("[data-variante]").hidden,"T13 Corsa");
    const n=AvventuraStore.profilo().prove.length;
    C("[data-variante]");C(".av-extra button");
    const scelte=[...document.querySelectorAll(".av-extra-scelte button")];
    scelte.find(b=>b.textContent!==bersaglio).click();
    check(q(".av-extra [role=status]").textContent.includes("Riprova"),"T13 recupero");
    scelte.find(b=>b.textContent===bersaglio).click();
    C(".av-extra button:last-child");
    check(AvventuraStore.profilo().prove.length===n,"T13 doppio esito");
    C("#avExitBtn");speak=voce;
  });
  console.log("OK C1 · Corsa con movimento ridotto");
  await run(async()=>{
    settings.soundOn=false;settings.volume=0;
    const {giochi,proposta}=VariantiValle;
    check(giochi.length===28,"Catalogo");
    const errori=[];
    for(const u of UnitaApprendimento.UNITA_APP)for(const id of giochi)for(const n of [0,1,8]){
      const prof={prove:Array.from({length:n},()=>({unita:u.id,esito:"corretto"})),turniExtra:{[u.id+"-"+id]:n}};
      const test=proposta(id,{},u.id,prof);
      if(!test){errori.push([id,u.id,"vuota"]);continue}
      const [titolo,seq,opzioni,,modo]=test;
      if(modo==="scelta")continue;
      const libere=opzioni.slice();
      for(const token of seq){
        const i=libere.indexOf(token);
        if(i<0||!token)errori.push([id,u.id,titolo,token]);
        else libere.splice(i,1);
      }
      if(!seq.length||!titolo||seq.length===1&&opzioni.length<2)errori.push([id,u.id,titolo,"pochi elementi"]);
    }
    check(!errori.length,JSON.stringify(errori.slice(0,8)));
    check(proposta("corsa",{},"U03",{capsula:{contenuti:["PE"]}})[1][0]==="PE","Priorità capsula");
    check(proposta("treno",{},"U03",{})[0]!==proposta("treno",{},"U04",{})[0],"Unità diverse");
    for(const id of giochi){
      const seq=proposta(id==="sfida"?"treno":id,{},"U03")[1];
      const arcade=AvventuraArcade.ORDINE.includes(id);
      const scena=arcade?id:id.startsWith("v-")?"sfida":id;
      (arcade?AvventuraArcade:AvventuraScene).avvia(scena,{unit:"U03",variante:id});
      const passo=q("#avGameHost").passoVariante;
      check(passo,"T13 "+id);
      passo(true);passo(true);passo(false);passo(true);
      check(q("[data-variante]").hidden,"T13 serie "+id);
      passo(true);passo(true);
      C("[data-variante]");C(".av-extra button:last-child");
      check(!q(".av-extra"),"T13 rifiuta");
      passo(true);passo(true);passo(true);
      C("[data-variante]");C(".av-extra button");
      const premi=t=>[...document.querySelectorAll(".av-extra button:enabled")].find(b=>b.textContent===t)?.click();
      if(id==="sfida")premi("Componi");
      if(q(".av-extra-scelte")?.hidden){premi("Ho guardato");premi("Rivedi");premi("Ho guardato")}

      const errata=[...document.querySelectorAll(".av-extra-scelte button")].find(b=>b.textContent!==seq[0]);
      errata?.click();
      if(seq.length>1){premi(seq[0]);premi("⌫ Annulla")}
      for(const t of seq)premi(t);
      check(q(".av-extra h2").textContent.includes("riuscita"),"T13 "+id+" "+q(".av-extra").textContent);
      premi("Continua");C("#avExitBtn");
    }
    AvventuraScene.avvia("sfida",{unit:"U03",standard:true});
    check(!q("[data-variante]"),"T13 verifica standard");C("#avExitBtn");
  });
  console.log("OK T13 · 28 giochi × 20 unità × 3 profili, serie, rifiuto, recupero, completamento");
  await run(async()=>{
    settings.autoRead=false;
    const V=ViaggioDebug.V;
    ViaggioDebug.openViaggio("map");
    ViaggioDebug.startGame("mercato");
    const id=V.current.unitId;
    const ex=ViaggioDati.generaEsercizi(id,{alternative:3}).find(e=>e.interazione==="scelta"&&e.modello.startsWith("trova-iniziale"));
    check(ex,"T14 generazione");
    const prima=ViaggioDebug.progressOf(id).tentativi;
    const profilo=AvventuraStore.profilo();
    const tot=profilo.prove?.length||0;
    for(let i=0;i<2;i++){
      V.exercises=[ex];ViaggioDebug.startExercise(0);
      const op=ex.opzioni.find(o=>o.corretta);
      C('[data-opt="'+op.id+'"]');
      check(V.answered,"T14 Viaggio");
      V.readingDone=true;ViaggioDebug.nextExercise();
      C("#vSummaryScene");
      const b=[...document.querySelectorAll("#avGameHost .av-lane-btn")].find(b=>b.dataset.risposta===op.testo.toUpperCase());
      check(b,"T14 opzione "+op.testo);
      b.click();C("#avExitBtn");
      const ultime=profilo.prove.slice(-2);
      check(ultime.every(r=>r.modello===ex.modello && r.esercizio===ex.id),"T14 identità "+JSON.stringify(ultime));
      check(profilo.prove.length===tot+2*(i+1),"T14 eventi");
      check(ViaggioDebug.progressOf(id).tentativi===prima+2*(i+1),"T14 tentativi");
    }
  });
  console.log("OK T14 · Viaggio e Percorsi, stesso esercizio ripetuto");
  await run(async()=>{
    showScreen("home");
    const p=AvventuraStore.profilo();
    const origine=Storage.prototype.setItem;
    p.semi=13;
    try{
      Storage.prototype.setItem=()=>{throw new Error("Archivio non disponibile")};
      check(!AvventuraStore.resetAvventura() && p.semi===13,"T2 ripristino");
    }finally{Storage.prototype.setItem=origine}
    p.ritmoBonus=0;
    AvventuraScene.avvia("ponte",{unit:"U03",prove:[{target:"CASA",parti:["CA","SA"],mancanteIndice:1,opzioni:["MA","SA"]}]});
    const n=p.prove.length;
    C('#avGameHost [data-risposta="MA"]');
    check(q("[data-posa]") && p.prove.length===n,"T13 anteprima");
    C('#avGameHost [data-risposta="SA"]');C("#avGameHost button[data-posa]");
    check(p.prove.length===n+1 && !p.prove.at(-1).aiuto,"T13 cambio pezzo");
    C("#avExitBtn");
    AvventuraScene.avvia("sfida",{unit:"U03",prove:[
      {tipo:"scelta",target:"MA",opzioni:["MA","ME"]},
      {tipo:"conta",parola:"MANO",sillabe:["MA","NO"]}]});
    C('#avGameHost [data-risposta="MA"]');await delay(1450);
    check(q("#avGameHost [data-panel] button")?.textContent==="Pronto","T13 cambio regola");
    C("#avGameHost [data-panel] button");C("#avGameHost button[data-drum]");C("#avGameHost button[data-meno]");
    check(q("#avGameHost [data-dots]").getAttribute("aria-label").endsWith("0"),"T13 annulla");
    C("#avExitBtn");
    AvventuraArcade.avvia("astronave",{unit:"U03"});
    check(q("#avGameHost").textContent.includes("Decolla"),"T13 decollo");
    C("#avExitBtn");
  });
  console.log("OK T2 e T13 · archivio non disponibile, Ponte, cambio di regola, tamburo e decollo");

  await run(async()=>{
    showScreen("home");
    AvventuraScene.avvia("lanterna",{unit:"U03",prove:[{tipo:"ascolta",target:"MA",say:"MA",gruppo:"syl",opzioni:["ME","MA","MI"]}]});
    const lista=[...document.querySelectorAll("#avGameHost .av-lane-btn")];
    lista[0].focus();K("ArrowRight");
    check(document.activeElement===lista[1],"T15 freccia");
    K("Escape");
    check(q("[data-riprendi]")===document.activeElement,"T15 pausa");
    const back=new KeyboardEvent("keydown",{key:"Tab",shiftKey:true,bubbles:true,cancelable:true});
    document.activeElement.dispatchEvent(back);
    check(q("[data-esci]")===document.activeElement,"T15 tab inverso");
    K("Tab");
    check(q("[data-riprendi]")===document.activeElement,"T15 tab");
    K("Escape");check(!q("[data-esci]"),"T15 ripresa");
    C("#avExitBtn");
  });
  console.log("OK T15 · frecce, Esc e ciclo di Tab nella pausa");
  if(errors.length)throw Error(errors.join("\n"));
  app.exit(0);
}).catch(e=>{console.error(e);app.exit(1)});

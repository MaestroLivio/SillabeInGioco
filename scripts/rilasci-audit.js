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
    const q=s=>document.querySelector(s), C=s=>{if(!q(s))throw Error(s); q(s).click()};
    const K=(key,repeat=false)=>document.activeElement.dispatchEvent(new KeyboardEvent("keydown",{key,bubbles:true,cancelable:true,repeat}));
    const check=(v,m)=>{if(!v)throw Error(m)};
    const delay=t=>new Promise(r=>setTimeout(r,t));
    await (${fn.toString()})();
  })()`);
  const errors=[];
  w.on("console-message",(_,level,msg)=>{if(level>=3)errors.push(msg)});
  await load();
  await run(()=>{
    const id=AvventuraStore.profiloId();
    localStorage.removeItem("sillabe.dita.v1."+id);
    localStorage.setItem(AvventuraStore.key,JSON.stringify({profili:{[id]:{semi:6,dita:{record:{0:120},velocita:4}}}}));
  });
  for(let i=0;i<2;i++){
    await load();
    await run(()=>{
      const p=AvventuraStore.profilo();
      check(p.dita.record[0]===120,"T1 migrazione");
      const old=ViaggioDebug.store.attivo;
      ViaggioDebug.store.attivo="prova2";
      check(!AvventuraStore.profilo().dita?.record[0],"T1 profilo B");
      ViaggioDebug.store.attivo=old;
      AvventuraStore.resetAvventura();
      check(!AvventuraStore.profilo().semi && AvventuraStore.profilo().dita.record[0]===120,"T2 reset");
    });
  }
  await run(async()=>{
    C("#homeSettingsBtn");C("#avPresetCalm");
    for(let i=0;i<3;i++){
      VoloDita.apri();C(".vd [data-step]");C('.vd [data-mode="'+i+'"]');C(".vd-go");
      await delay(1000);
      check(q(".vd select").selectedIndex===0 && q(".vd progress").hidden,"T3 calma "+i);
      check(AvventuraStore.profilo().dita.velocita===4,"T3 preferenza");
      C(".vd [data-exit]");await delay(30);
    }
    startWord(0);typingPrepare({target:"città",area:"words"});
    K("c"); K("c",true);K("i");K("t");K("t");C('#oskBody [data-key="à"]');
    check(TYPE.typed==="città","T4 doppie e accenti");
    K("Backspace");check(TYPE.typed==="citt","T4 cancella");
    C("#wordsHomeBtn");
    C("#avPercorsiBtn");C("#p-tab-allenamento");
    q("#pTyping").focus();C("#pTyping");C(".vd [data-step]");C(".vd-go");
    C(".vd [data-large]");
    const key=q(".vd-pad button[data-lettera]");
    check(key.offsetWidth>=44 && key.offsetHeight>=44,"T5 tasti grandi");
    C(".vd [data-exit]");await delay(50);
    for(let i=0;i<3;i++){
      const origin=q("#pTyping");origin.focus();
      AvventuraScene.avvia("telaio",{prove:[{testo:"è"},{testo:"la"}]});
      K("è");C("#avPauseBtn");
      if(!i)await delay(1650);
      check(q("#avHudRound").textContent.includes("1/2"),"T6 turno sotto pausa");
      C("[data-riprendi]");C("#avExitBtn");
      check(document.activeElement===origin,"T6 ritorno");
      AvventuraArcade.avvia("corsa",{unit:"U01"});C("#avPauseBtn");C("#avResumeBtn");C("#avExitBtn");
      check(document.activeElement===origin,"T6 ritorno arcade");
    }
  });
  console.log("OK A · migrazione, profili, reset, calma, input, pausa, focus");
  await run(async()=>{
    C("#percorsiHomeBtn");C("#homeSettingsBtn");C("#avPresetCalm");
    C("#avPercorsiBtn");
    for(const t of document.querySelectorAll(".p-tab")){
      t.click();check(!q("#"+t.getAttribute("aria-controls")).hidden,"T8 "+t.id);
    }
    C("#pTyping");C('.vd [data-step="6"]');C(".vd-go");C(".vd [data-exit]");
    await delay(50);C("#percorsiHomeBtn");
    check(q("#avPracticeBtn")?.textContent.includes("7"),"T8 ripresa");
    C("#avPracticeBtn");check(q(".vd h2").textContent.startsWith("7"),"T8 riprendi");
    C(".vd [data-exit]");await delay(50);
    const p=AvventuraStore.profilo();
    check(VoloDita.ripasso([{F:{n:2,errori:1},J:{n:3,errori:0}},{F:{n:1,errori:1}}]).join("")==="F","T10 ripasso");
    VoloDita.apri();
    for(let i=0;i<15;i++)for(let g=0;g<3;g++)for(let v=0;v<5;v++){
      C('.vd [data-step="'+i+'"]');C('.vd [data-mode="'+g+'"]');
      const sel=q(".vd select");sel.selectedIndex=v;sel.dispatchEvent(new Event("change"));
      C(".vd-go");
      if(i===0&&v===4){
        await delay([1100,10500,2100][g]);
        check(q(".vd progress").value<0.05,"T10 scadenza "+g);
        K("x");
      }
      if(g===2 && !v){
        C("[data-nascondi-eco]");
        check(!q(".vd-next"),"T10 segreto");
      }
      let n=0;
      while(q(".vd-pad") && ++n<32) {
        if(i===0 && v===1 && n===4){
          check(!q(".vd [data-scelta]").hidden,"T10 variante "+g);
          C(".vd [data-varia]");
        }
        if(!q(".vd-next"))C(".vd [data-help]");
        const b=q(".vd-next");
        if(n%2)K(b.dataset.lettera);else b.click();
      }
      check(q(".vd [data-again]"),"T10 "+[i,g,v]);
      C(".vd [data-home]");
    }
    check(q(".vd-go").textContent.includes("completato"),"T10 conclusione");
    C(".vd [data-exit]");await delay(30);
    for(const activity of ["recognize","recall","picture","build"])for(const timing of ["manual","300"]){
      const semi=p.semi;
      AvventuraAttivita.apriTachitoscopio({activity,timing,count:1,audio:false});
      C("[data-mostra]");
      if(timing==="manual") C("[data-nascondi]");
      else {
        C("#avPauseBtn");await delay(350);
        check(q("[data-frame]"),"T11 pausa");C("[data-riprendi]");await delay(650);
      }
      check(q("[data-rivedi]"),"T11 esposizione "+activity+" "+timing);
      C("[data-rivedi]");C("[data-nascondi]");C("[data-salta]");
      check(p.semi===semi&&q(".av-results"),"T11 salta");
      C("#avExitBtn");
    }
    p.prove=[];
    for(const esito of ["corretto","corretto","corretto-con-aiuto","errore","saltato"]) AvventuraEvidenze.annota({esito,unita:"U01",scenaId:"eco",abilita:["AS"]});
    ViaggioDebug.openViaggio("map");
    ViaggioDebug.V.screen="docente";ViaggioDebug.V.docente.tab="risultati";ViaggioDebug.renderViaggio();
    check(document.querySelectorAll("[data-report] tbody tr").length===5,"T12 report");
    const print=window.print;window.print=()=>{};C("[data-print]");window.print=print;
    check(q("#printSheet").textContent.includes("5 prove"),"T12 stampa");
  });
  console.log("OK B · sei schede, ripresa, 225 combinazioni, tre scadenze, otto esposizioni, report e stampa");
  // ALTRE PROVE
  if(errors.length)throw Error(errors.join("\n"));
  app.exit(0);
}).catch(e=>{console.error(e);app.exit(1)});

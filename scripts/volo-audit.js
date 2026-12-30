"use strict";
const { app, BrowserWindow } = require("electron");
const path = require("path");
const fs = require("fs");
const os = require("os");
app.setPath("userData",fs.mkdtempSync(path.join(os.tmpdir(),"volo-test-")));
app.disableHardwareAcceleration();
app.commandLine.appendSwitch("mute-audio");
app.whenReady().then(async () => {
  const win = new BrowserWindow({width:1024,height:768,show:false,webPreferences:{backgroundThrottling:false}});
  const web = win.webContents;
  web.on("console-message",(_,level,msg) => { if (level>=3) console.error(msg); });
  web.session.webRequest.onBeforeRequest({urls:["http://*/*","https://*/*"]},(_,cb)=>cb({cancel:true}));
  await win.loadFile(path.resolve(process.env.SIG_TEST_ROOT||path.resolve(__dirname,".."),"index.html"));
  const prova = async fn => web.executeJavaScript("("+fn.toString()+")()");
  await prova(async () => {
    window.qv = s => { const el=document.querySelector(s); if (!el) console.error("Assente " + s); return el; };
    window.testV = (x,m) => { if (!x) throw new Error(m); };
    window.keyV = key => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent("keydown",{key,bubbles:true,cancelable:true}));
    PercorsiDebug.apri("frasi");
    qv("#p-panel-frasi [data-write]").click();
    qv("#pFrasiContinue").click();
    testV(TYPE.active && WRITE.on && !qv("#osk").hidden,"Tastiera frasi");
    qv("#levelHomeBtn").click();
    PercorsiDebug.apri("parole");
    qv("#p-panel-parole [data-write]").click();
    qv("#pSyllContinue").click();
    testV(qv(".av-telaio-keys [data-lettera]"),"Tastiera sillabe");
    qv("#avExitBtn").click();
    qv("#wordList button").click();
    testV(qv(".av-telaio-keys [data-lettera]"),"Tastiera parole");
    qv("#avExitBtn").click();
    AvventuraScene.avvia("telaio",{prove:[{testo:"fa è"}]});
    keyV("f");
    qv('[data-lettera="A"]').click();
    keyV(" ");
    keyV("è");
    testV(!qv("[data-bonus]").hidden,"Bonus");
    const semi = AvventuraStore.profilo().semi;
    keyV("+");
    testV(AvventuraStore.profilo().semi===semi+1,"Raccolta");
    qv("#avExitBtn").click();
    AvventuraArcade.avvia("corsa",{unit:"U01"});
    await new Promise(r=>setTimeout(r,150));
    const b = qv("[data-risposta]");
    let click = false;
    b.addEventListener("click",()=>click=true);
    for (const c of b.dataset.risposta) keyV(c);
    testV(click,"Risposta digitata");
    qv("#avExitBtn").click();
    for (const id of AvventuraArcade.ORDINE) {
      AvventuraArcade.avvia(id,{unit:"U01"});
      await new Promise(r=>setTimeout(r,60));
      testV(qv("#avGameHost canvas") && qv("[data-bonus]"),"Gioco "+id);
      if (id==="fotogramma") {
        qv("[data-mostra]").click();
        qv("[data-nascondi]").click();
      }
      testV(qv("#avGameHost [data-risposta]"),"Risposte "+id);
      qv("[data-scrivi]").click();
      testV(!qv(".vd-dock").hidden,"Apertura tastiera "+id);
      qv("#avExitBtn").click();
    }
    PercorsiDebug.apri("allenamento");
    qv("#pTyping").click();
    testV(document.querySelectorAll(".vd [data-step]").length===15,"Tappe");
    qv(".vd [data-step]").click();
    qv(".vd-go").click();
    qv(".vd [data-pause]").click();
    keyV("f");
    testV(qv(".vd-score").textContent.startsWith("0/"),"Pausa");
    qv(".vd [data-pause]").click();
    const select=qv(".vd select");
    for (const speed of [4,0]) {
      select.selectedIndex=speed;
      select.dispatchEvent(new Event("change"));
      await new Promise(r=>setTimeout(r,150));
      keyV(qv(".vd-next").dataset.lettera);
      await new Promise(r=>setTimeout(r,150));
      testV(speed ? qv(".vd progress").value<1 : qv(".vd progress").hidden,"Velocità "+speed);
    }
    keyV("z");
    testV(qv(".vd-guide").textContent.includes("Riprova"),"Errore");
  });
  for (const [width,height,zoom] of [[1024,760,1],[768,1024,1],[1366,768,1],[1366,768,2],[390,760,1]]) {
    win.setContentSize(width,height);
    web.setZoomFactor(zoom);
    await new Promise(r=>setTimeout(r,220));
    console.log(width,height,zoom,await prova(() => {
      const d=qv(".vd");
      testV(d.scrollWidth<=d.clientWidth+1,"Overflow orizzontale");
      return [d.clientWidth,d.clientHeight,d.scrollHeight];
    }));
    if (process.env.VOLO_SNAPSHOT) fs.writeFileSync(path.join(os.tmpdir(),"volo-"+width+".png"),(await web.capturePage()).toPNG());
  }
  await prova(() => {
    for(let i=0;i<15;i++) {
      if(i) { qv(".vd-go").click(); qv(".vd-go").click(); }
      let n=0;
      while(document.querySelector(".vd-pad") && ++n<30) {
        if (!document.querySelector(".vd-next")) qv(".vd [data-help]").click();
        const k=qv(".vd-next");
        if(n%2) keyV(k.dataset.lettera);
        else k.click();
      }
      testV(qv("[data-again]"),"Completamento tappa "+(i+1));
    }
    testV(Object.keys(AvventuraStore.profilo().dita.record).length===15,"Record");
    qv(".vd [data-exit]").click();
  });
  await web.reload();
  await new Promise(resolve=>web.once("did-finish-load",resolve));
  if(!await prova(()=>Object.keys(AvventuraStore.profilo().dita.record).length===15)) throw Error("Persistenza");
  console.log("OK · tastiere, bonus, pausa, 15 tappe e salvataggio");
  app.exit(0);
}).catch(e=>{ console.error(e); app.exit(1); });

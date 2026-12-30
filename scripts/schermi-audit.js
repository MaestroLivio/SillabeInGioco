"use strict";
const {app,BrowserWindow}=require("electron"),path=require("path"),fs=require("fs"),os=require("os");
app.setPath("userData",fs.mkdtempSync(path.join(os.tmpdir(),"fit-")));
app.disableHardwareAcceleration();
app.commandLine.appendSwitch("mute-audio");
app.whenReady().then(async()=>{
 const win=new BrowserWindow({show:false,width:1024,height:740,useContentSize:true,webPreferences:{backgroundThrottling:false}});
 const w=win.webContents;
 w.on("console-message",(_,n,m)=>{if(n>=3||m.startsWith("FIT"))console.log(m)});
 await w.loadFile(path.resolve(process.env.SIG_TEST_ROOT||path.resolve(__dirname,".."),"index.html"));
 const run=fn=>w.executeJavaScript("("+fn.toString()+")()");
 await run(()=>{
   window.Q=s=>document.querySelector(s);
   window.clic=s=>{if(!Q(s))throw Error(s);Q(s).click()};
   window.attesa=(n=65)=>new Promise(r=>setTimeout(r,n));
   settings.reduceMotion=true;settings.autoRead=false;settings.volume=0;applySettings();
   window.problemi=[];
   window.misura=async (id,sel)=>{
     await attesa();
     const el=Q(sel);if(!el)throw Error(id+" "+sel);
     const r=el.getBoundingClientRect();
     const contenitori=[el,...el.querySelectorAll("*")].filter(x=>x.clientHeight&&/auto|scroll/.test(getComputedStyle(x).overflowY));
     const scorrimento=Math.max(0,...contenitori.map(x=>Math.max(x.scrollHeight-x.clientHeight,x.scrollWidth-x.clientWidth)));
     const fuori=Math.max(0,-r.left,-r.top,r.bottom-innerHeight,r.right-innerWidth);
     const tasti=[...el.querySelectorAll("button:not(:disabled),select,input")].filter(b=>b.getClientRects().length&&getComputedStyle(b).visibility!=="hidden");
     const bordi=tasti.map(b=>b.getBoundingClientRect());
     const ecc=Math.max(fuori,scorrimento,...bordi.map(x=>Math.max(-x.left,-x.top,x.bottom-innerHeight,x.right-innerWidth)));
     if(ecc>2){problemi.push(id);console.log("FIT "+innerWidth+"x"+innerHeight+" "+id+" "+Math.ceil(ecc)+" scroll="+scorrimento+" "+(el.querySelector("canvas")?.clientHeight||""))}
   };
 });
 for(const [x,y,z=1] of [[1024,710],[375,667],[390,760],[768,1024],[1366,768,2],[320,568],[844,390],[1280,720,1.5],[1440,900]]){
   win.setContentSize(x,y);w.setZoomFactor(z);
   await run(async()=>{
     await attesa(120);
     const elenco=[...AvventuraArcade.ORDINE,...AvventuraScene.ORDINE.filter(id=>!AvventuraArcade.GIOCHI[id])];
     for(const id of elenco){
       (AvventuraArcade.GIOCHI[id]?AvventuraArcade:AvventuraScene).avvia(id,{unit:id==="astronave"?"U15":"U03"});
       await misura(id,".av-arcade");
       if(id==="fotogramma"){clic("[data-mostra]");clic("[data-nascondi]");await attesa()}
       if(!Q("[data-scrivi]").hidden){clic("[data-scrivi]");await misura(id+"+tasti",".av-arcade")}
       if(id==="corsa" || id==="telaio"){
         const box=Q(".vd-flottante:not([hidden])");
         const b=box.querySelector("[data-riduci]");
         b.click();await attesa();
         if(box.querySelector("[data-lettera]").getClientRects().length||b.getBoundingClientRect().width<42)throw Error("Riduzione "+id);
         b.click();await attesa();
         if(!box.querySelector("[data-lettera]").getClientRects().length)throw Error("Ripristino "+id);
         await misura(id+" ripristino",".av-arcade");
         if(id==="telaio"){
           clic("[data-pratica=telaio]");await misura("Allenamento telaio",".av-extra");
           Q(".av-extra button:last-child").click();
         }
       }
       clic("#avExitBtn");
     }
     VoloDita.apri();clic(".vd [data-step]");await misura("prepara",".vd");clic(".vd-go");await misura("volo",".vd");
     clic(".vd [data-riduci]");await misura("ridotta",".vd");
     clic(".vd [data-riduci]");clic(".vd [data-large]");await misura("grandi",".vd");clic(".vd [data-exit]");await attesa();
     for(const i of [1,2]){
       VoloDita.apri();clic(".vd [data-step]");clic('.vd [data-mode="'+i+'"]');clic(".vd-go");
       for(let j=0;j<3;j++)clic(".vd-next");
       await misura("volo "+i+" con bonus",".vd");
       clic(".vd [data-exit]");await attesa();
     }
     showScreen("viaggio");
     for(const g of ViaggioDebug.GIOCHI){
       ViaggioDebug.openViaggio("map");ViaggioDebug.startGame(g.id);
       await misura("v-"+g.id,"#screen-viaggio");
       const ex=ViaggioDebug.V.current;
       if(ex.interazione==="scelta"){
         const o=ex.opzioni.find(o=>o.corretta);
         clic('#vAnswerWrap [data-opt="'+o.id+'"]');
         await misura("v-"+g.id+" risposta","#screen-viaggio");
       }
     }
     showScreen("home");
     startLevel(32);if(!WRITE.on)enterWriteMode();
     await attesa(180);
     for(const modo of ["estesa","icona"]){
       const tastiera=Q("#osk").getBoundingClientRect();
       const barra=Q("#screen-level .bottombar").getBoundingClientRect();
       const fine=Q("#slotsWrap").getBoundingClientRect().bottom;
       if(fine>barra.top+1||barra.bottom>tastiera.top+1||tastiera.bottom>innerHeight+1){
         problemi.push("livello");console.log("FIT "+innerWidth+" livello "+modo+" "+[fine,barra.top,barra.bottom,tastiera.top].map(Math.round))
       }
       clic("#oskMinBtn");await attesa(90);
     }
     exitWriteMode();showScreen("home");
   });
   console.log("Dimensioni",x,y,z);
 }
 const n=await run(()=>problemi.length);
 console.log("Schermate con eccedenze",n);app.exit(n?1:0);
}).catch(e=>{console.error(e);app.exit(1)});

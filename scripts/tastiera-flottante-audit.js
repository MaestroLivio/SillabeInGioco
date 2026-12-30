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
 const delay=ms=>new Promise(r=>setTimeout(r,ms));
 const xy=()=>run(()=>{
   const box=document.querySelector(".vd-flottante:not([hidden])");
   const r=box.querySelector(".vd-maniglia>span").getBoundingClientRect();
   const b=box.getBoundingClientRect();
   return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),top:b.top,left:b.left};
 });
 for(const gioco of ["corsa","telaio","volo"]){
   if(gioco==="corsa")await run(async()=>{
     AvventuraArcade.avvia("corsa",{unit:"U01"});
     await new Promise(r=>setTimeout(r,160));
     document.querySelector("[data-scrivi]").click();
   });
   if(gioco==="telaio")await run(()=>{AvventuraScene.avvia("telaio",{prove:[{testo:"sole"}]})});
   if(gioco==="volo")await run(()=>{
     VoloDita.apri();document.querySelector(".vd [data-step]").click();document.querySelector(".vd-go").click();
   });
   await delay(350);
   const p=await xy();
   const invia=(type,x,y)=>w.sendInputEvent({type,x,y,modifiers:type!=="mouseUp"?["leftButtonDown"]:[],button:"left",clickCount:1});
   invia("mouseDown",p.x,p.y);await delay(60);
   invia("mouseMove",p.x,p.y-78);await delay(60);
   invia("mouseUp",p.x,p.y-78);await delay(90);
   const dopo=await xy();
   if(Math.abs(p.top-dopo.top)<30)throw Error(gioco+" trascinamento "+JSON.stringify([p,dopo]));
   await run(()=>document.querySelector(".vd-flottante:not([hidden]) [data-centra]").click());
   await delay(100);
   const centro=await xy();
   if(Math.abs(centro.top-p.top)>3)throw Error("Centro "+gioco);
   await run(()=>{
     const box=document.querySelector(".vd-flottante:not([hidden])");
     const b=box.querySelector("[data-riduci]");
     b.click();
     if(b.getBoundingClientRect().width<44||box.querySelector("[data-lettera]").offsetWidth)throw Error("Icona");
     b.click();
     if(!box.querySelector("[data-lettera]").offsetWidth)throw Error("Riapertura");
     document.querySelector("#avExitBtn,.vd [data-exit]").click();
   });
   console.log("OK",gioco,"trascinamento, centro, icona e ripristino");
 }
 app.exit(0);
}).catch(e=>{console.error(e);app.exit(1)});

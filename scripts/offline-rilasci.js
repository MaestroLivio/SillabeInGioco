"use strict";
const {app,BrowserWindow}=require("electron");
const fs=require("fs"),path=require("path"),os=require("os"),http=require("http");
const root=path.resolve(__dirname,"..",process.argv.includes("--dist") ? "dist/web" : ".");
app.setPath("userData",fs.mkdtempSync(path.join(os.tmpdir(),"sig-pwa-")));
app.disableHardwareAcceleration();
app.commandLine.appendSwitch("mute-audio");
app.whenReady().then(async()=>{
  const server=http.createServer((req,res)=>{
    const rel=new URL(req.url,"http://localhost").pathname;
    const file=path.resolve(root,"."+ (rel==="/" ? "/index.html":rel));
    if (!file.startsWith(root+path.sep) || !/^\/(?:$|index.html$|sw.js$|manifest.webmanifest$|favicon.png$|(?:css|js|icons|illustrations|audio)\/)/.test(rel)) return res.writeHead(404).end();
    const mime={".js":"application/javascript",".css":"text/css",".html":"text/html",".mp3":"audio/mpeg",".png":"image/png",".json":"application/json"};
    fs.readFile(file,(err,b)=>err?res.writeHead(404).end():res.writeHead(200,{"Content-Type":mime[path.extname(file)]||"application/octet-stream","Cache-Control":"no-store"}).end(b));
  });
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const url="http://127.0.0.1:"+server.address().port+"/";
  const win=new BrowserWindow({show:false});
  const w=win.webContents;
  const js=fn=>w.executeJavaScript("("+fn.toString()+")()");
  const deadline=setTimeout(()=>{console.error("Timeout installazione PWA");app.exit(1)},90000);
  await win.loadURL(url);
  await js(async()=>{
    await caches.open("altra-app");
    await caches.open("sillabe-v1.0.0-1");
    await navigator.serviceWorker.ready;
    if(!navigator.serviceWorker.controller) await new Promise(r=>navigator.serviceWorker.addEventListener("controllerchange",r,{once:true}));
    AvventuraStore.profilo().dita={record:{1:70},velocita:2};AvventuraStore.salva();
  });
  server.close();server.closeAllConnections();
  await win.loadURL(url);
  console.log(await js(async()=>{
    const names=await caches.keys();
    if(!names.includes("altra-app")||names.includes("sillabe-v1.0.0-1")) throw Error(names);
    if(AvventuraStore.profilo().dita.record[1]!==70)throw Error("Record perso");
    if(!window.VariantiValle) throw Error("Modulo varianti assente");
    VoloDita.apri();
    if(!document.querySelector(".vd-go"))throw Error("Volo mancante");
    const clip=await fetch("./audio/fonemi/a.mp3");
    if(!clip.ok || !(await clip.blob()).size)throw Error("Fonema non disponibile");
    for(let i=1;i<=20;i++){
      const uid="U"+String(i).padStart(2,"0");
      const pagina=await fetch("./audio/valle/"+uid+".mp3");
      if(!pagina.ok || (await pagina.arrayBuffer()).byteLength<1000)throw Error(uid);
    }
    if(Object.keys(MissioniValle).length!==31)throw Error("Catalogo missioni");
    for(const id of [...Object.keys(MissioniValle),...VociAllenamento.map((_,i)=>"voce-"+(i+1))]){
      const audio=await fetch("./audio/missioni/"+id+".mp3");
      if(!audio.ok || (await audio.arrayBuffer()).byteLength<5000)throw Error(id);
    }
    const assente=await fetch("./audio/assente-test.mp3").catch(()=>null);
    if(assente?.ok)throw Error("Falso audio");
    return "OK T7 · riapertura senza server, cache estranea, record, 20 pagine, 31 missioni, 36 voci, fonema e media assente";
  }));
  clearTimeout(deadline);app.exit(0);
}).catch(e=>{console.error(e);app.exit(1)});

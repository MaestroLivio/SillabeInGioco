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
  const load=()=>w.loadFile(path.resolve(process.env.SIG_TEST_ROOT||path.resolve(__dirname,".."),"index.html"));
  const errors=[];
  w.on("console-message",(_,level,msg)=>{if(level>=3)errors.push(msg)});
  await load();
  const counts=await w.executeJavaScript(`(async()=>{
    await audioManifestPromise;
    const check=(v,m)=>{if(!v)throw Error(m)};
    const normalizza=t=>t.toUpperCase().replaceAll("’","'");
    const speciali=VociAllenamento.map(normalizza);
    const voce=t=>audioFileFor(t.toLowerCase(),["parole","syl"])||speciali.includes(t)||/^[AEIOU]$/.test(t)||Number(t)>0&&Number(t)<=10;
    const casi=new Set();
    let contatore=0;
    for(const id of VariantiValle.giochi){
      for(const {id:u} of UnitaApprendimento.UNITA_APP){
        const titoli=new Set(),vocali=new Set();
        for(let i=0;i<10;i++){
          const [tit,seq,op,a,modo,img]=VariantiValle.proposta(id,{},u,{turniExtra:{[u+"-"+id]:i}});
          const dove=id+" "+u+" "+i+" "+tit;
          contatore++;
          if(id==="sfida"){check(modo==="scelta",dove);continue}
          titoli.add(tit+"/"+seq);vocali.add(seq[0]);
          const disponibili=op.slice();
          for(const t of seq){
            const k=disponibili.indexOf(t);
            check(k>=0&&t,dove+" "+t);disponibili.splice(k,1);
          }
          if(a&&!unitaFrasi(u).some(f=>normalizza(f.testo).replace(/[.!?]$/,"")===a)
              && !ViaggioDati.FRASI.some(f=>normalizza(f.testo)===a)){
            for(const t of a.split(" "))check(voce(t),dove+" manca "+t);
          }
          if(id==="lanterna"&&img)casi.add(id);
          if(["robot","v-bosco","v-trenino"].includes(id)&&new Set(seq).size<seq.length)casi.add(id);
          if(id==="tamburo"&&seq.length===2&&seq[0]!==seq[1])casi.add(id);
          if(id==="v-detective")casi.add(tit.startsWith("Come")?"senza":"coppia");
          if(id==="v-mercato"&&tit.startsWith("Al banco")){
            const iniziale=ViaggioDati.parola(seq[0]).sillabe[0];
            check(op.filter(t=>ViaggioDati.parola(t).sillabe[0]===iniziale).length===1,dove);
          }
          if(id==="v-ponte"&&tit.includes("___")&&tit.includes("battuta"))casi.add(tit.endsWith("___")?"fine":"prima");
          if(id==="bolle"&&/^C/.test(seq[0]))casi.add("C");
          if(id==="bolle"&&/^G/.test(seq[0]))casi.add("G");
          if(id==="officina"&&seq[0].length>=3)casi.add(id);
          if(id==="ricordo"&&tit.startsWith("Dove")&&ViaggioDati.parola(seq[0]).sillabe.slice(1,-1).includes(a))casi.add(id);
          if(id==="labirinto"&&op[0].length===op[1].length)casi.add(id);
        }
        if(id==="lanterna"&&u==="U01")check(vocali.size===5,"Cinque vocali");
        check(id==="sfida"||titoli.size>1,"Rotazione "+id+" "+u);
      }
    }
    for(const c of ["lanterna","v-bosco","v-trenino","robot","tamburo","senza","coppia","prima","fine","C","G","officina","ricordo","labirinto"])
      check(casi.has(c),"Caso assente "+c);
    return contatore;
  })()`);
  if(errors.length)throw Error(errors.join("\n"));
  console.log("OK · "+counts+" proposte, rotazione, audio e casi mirati");
  app.exit(0);
}).catch(e=>{console.error(e);app.exit(1)});

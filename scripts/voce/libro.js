"use strict";
const path=require("node:path"),fs=require("node:fs"),os=require("node:os"),vm=require("node:vm");
const {execFileSync}=require("node:child_process");
const {model,python}=require("./percorsi");
const root=path.resolve(__dirname,"../..");
const window={};
const missioni=process.argv.includes("--missioni");
vm.runInNewContext(fs.readFileSync(path.join(root,missioni?"js/avventura/missioni.js":"js/avventura/libro.js"),"utf8"),{window});
const jobs=missioni?Object.entries(window.MissioniValle).map(([id,[,text]])=>({id,text,length_scale:1.26,sentence_silence:.25})):window.LibroValle.pagine.map((text,i)=>({id:"U"+String(i+1).padStart(2,"0"),text,length_scale:1.26,sentence_silence:.25}));
if(missioni)window.VociAllenamento.forEach((text,i)=>jobs.push({id:"voce-"+(i+1),text,length_scale:1.26}));
const temp=fs.mkdtempSync(path.join(os.tmpdir(),"libro-"));
try {
  const elenco=path.join(temp,"voci.json");
  fs.writeFileSync(elenco,JSON.stringify(jobs));
  execFileSync(python,[path.join(__dirname,"piper_worker.py"),"--jobs",elenco,"--model",model,"--out",temp],{stdio:"inherit"});
  const dir=path.join(root,missioni?"audio/missioni":"audio/valle");
  fs.mkdirSync(dir,{recursive:true});
  for(const {id} of jobs){
    const file=path.join(temp,id+".mp3");
    execFileSync("ffmpeg",["-loglevel","error","-i",path.join(temp,id+".wav"),"-af","loudnorm=I=-18:TP=-2:LRA=7","-ar","24000","-b:a","96k",file]);
    if(fs.statSync(file).size<5000)throw Error(id);
    fs.copyFileSync(file,path.join(dir,id+".mp3"));
  }
} finally {fs.rmSync(temp,{recursive:true,force:true})}

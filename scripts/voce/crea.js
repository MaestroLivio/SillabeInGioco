"use strict";
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { execFileSync } = require("node:child_process");
const { python, model } = require("./percorsi");
const text = process.argv.slice(2).join(" ").trim();
if (!text) throw Error('Usa npm run voce -- "Testo da leggere"');
if (!fs.existsSync(model) || !fs.existsSync(python)) throw Error("Installa la voce con bash scripts/voce/setup.sh");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(),"serena-"));
try {
  const jobs = path.join(tmp,"frase.json");
  fs.writeFileSync(jobs,JSON.stringify([{id:"frase",mode:"text",text,length_scale:1.25}]));
  execFileSync(python,[path.join(__dirname,"piper_worker.py"),"--jobs",jobs,"--model",model,"--out",tmp],{stdio:"inherit"});
  const dir = path.resolve(__dirname,"../../dist/voce");
  fs.mkdirSync(dir,{recursive:true});
  const out = path.join(dir,"serena-"+Date.now()+".wav");
  fs.copyFileSync(path.join(tmp,"frase.wav"),out,fs.constants.COPYFILE_EXCL);
  console.log(out);
} finally { fs.rmSync(tmp,{recursive:true,force:true}); }

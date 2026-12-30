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
  const run=fn=>w.executeJavaScript(`(async()=>{
    const q=s=>document.querySelector(s), C=s=>{if(!q(s)?.click)throw Error(s+" "+q(s)?.tagName); q(s).click()};
    const K=(key,repeat=false)=>document.activeElement.dispatchEvent(new KeyboardEvent("keydown",{key,bubbles:true,cancelable:true,repeat}));
    const check=(v,m)=>{if(!v)throw Error(m)};
    const delay=t=>new Promise(r=>setTimeout(r,t));
    await (${fn.toString()})();
  })()`);
  const errors=[];
  w.on("console-message",(_,level,msg)=>{if(level>=3)errors.push(msg)});
  w.on("console-message",(_,level,msg)=>{if(msg.startsWith("OK "))console.log(msg)});
  await load();
  await run(async()=>{
    const tutti=s=>[...document.querySelectorAll(s)];
    const norm=t=>String(t).trim().toUpperCase().replaceAll("’","'");
    const rispondi=t=>{
      const b=tutti("#avGameHost .av-choice:enabled").find(b=>norm(b.dataset.risposta||b.textContent)===norm(t));
      check(b,"Opzione "+t+" assente "+q("#avGameHost").innerText.slice(-160));
      b.click();
    };
    const orologio=AvventuraMotoreScena.orologio;
    AvventuraMotoreScena.orologio=()=>{
      const o=orologio(),dopo=o.dopo;
      o.dopo=(fn,ms)=>dopo(fn,Math.min(ms,8));
      return o;
    };
    settings.autoRead=false;settings.volume=0;settings.reduceMotion=true;applySettings();
    const p=AvventuraStore.profilo();
    p.ritmoBonus=0;
    const esiti=[];
    const stacca=AvventuraEvidenze.su(e=>esiti.push(e));
    const ordine=Object.keys(MissioniValle);
    const ok=id=>console.log("OK "+(ordine.indexOf(id)+1)+" "+id);
    const premi=t=>{
      const b=tutti(".av-extra button:enabled").find(b=>b.textContent===t);
      check(b,"Comando "+t);b.click();
    };
    async function guida(id){
      const b=q('[data-missione="'+id+'"]');
      check(b&&!b.disabled,"Voce "+id);
      const contenitore=b.closest("dialog");
      check(contenitore.scrollWidth<=contenitore.clientWidth+2,"Overflow "+id+" "+contenitore.scrollWidth+"/"+contenitore.clientWidth);
      b.click();
      const clip=currentClip;
      check(clip?.src.endsWith("/missioni/"+id+".mp3"),"Percorso "+id);
      await attendi(()=>clip.readyState>=2);
      check(clip.duration>1,"Durata "+id);
      stopAudio();settings.volume=0;
    }
    async function pratica(id,unit){
      const prima=esiti.length;
      const tipo=id==="sfida"?"treno":id;
      if(id==="v-bosco" && !unit)throw Error("Unità mancante");
      const [,seq,opzioni,,modo]=VariantiValle.proposta(tipo,{},unit);
      settings.volume=1;
      C('[data-pratica="'+id+'"]');
      await guida(id);
      if(id==="sfida"){premi("Torna al gioco");C('[data-pratica="sfida"]');premi("Componi")}
      if(modo==="memoria"){premi("Ho guardato");premi("Rivedi");premi("Ho guardato")}
      const scelta=t=>{
        const b=tutti(".av-extra-scelte button:enabled").find(b=>(b.dataset.lettera||b.textContent)===t);
        check(b,"Tessera "+t);b.click();
      };
      if(id==="giardino"){
        scelta(seq[1]);check(q(".av-extra [role=status]").textContent.includes("Riprova"),"Ordine");
      }
      if(["pesca","eco","v-pesca"].includes(id)){
        settings.volume=1;premi("Più lento");await delay(15);
        check(currentClip?.playbackRate===.75,"Lettura lenta "+seq);stopAudio();settings.volume=0;
      }
      if(id==="treno"){scelta(seq[0]);premi("⌫ Annulla")}
      if(id==="teatro"){
        scelta(opzioni.find(x=>x!==seq[0]));
        check(q(".av-extra [role=status]").textContent.includes("Riprova"),"Recupero battuta");
        premi("Riascolta");
      }
      if(id==="lanterna" && q(".av-extra img"))check(!q(".av-extra h2").textContent.includes(seq[0]+" "),"Figura");
      if(id==="robot")check(new Set(seq).size<seq.length,"Doppia sillaba");
      for(let i=0;i<seq.length;i++){
        scelta(seq[i]);
        if(id==="mercato"&&!i&&seq.length>1){
          premi("Pausa");check(q(".av-extra-scelte").hidden,"Pausa");premi("Riprendi");
          check(q(".av-sentiero .accesa"),"Ripresa");
        }
      }
      check(q(".av-extra h2").textContent.includes("riuscita"),"Fine "+seq+" "+opzioni);
      premi("Continua");
      check(!q(".av-extra")&&prima===esiti.length,"Rientro");
    }
    function frame(rivedi=false){
      C("[data-mostra]");const t=q("[data-frame] .av-proj-big").textContent;
      C("[data-nascondi]");if(rivedi){C("[data-rivedi]");C("[data-nascondi]")}rispondi(t);C("[data-avanti]");
    }
    function esci(){q("#avExitBtn")?.click()}
    const attendi=async cond=>{
      for(let j=0;j<180&&!cond();j++)await delay(12);
      check(cond(),"Transizione bloccata "+q("#avGameHost")?.innerText.slice(-130));
    };
    for(const id of ordine.slice(0,10)){
      const def=AvventuraArcade.GIOCHI[id], monta=def.montaScena;
      let target, vista,turno=0;
      def.montaScena=api=>{
        vista=api;
        const set=api.setTarget;
        api.setTarget=t=>{target=t;turno++;set(t)};
        return monta(api);
      };
      try{
        const unit=({astronave:"U15",bolle:"U06",officina:"U08",fotogramma:"U18"})[id]|| (id==="robot"?"U05":"U03");
        const prima=esiti.length;
        AvventuraArcade.avvia(id,{unit});
        await pratica(id,unit);
        for(let i=0;i<def.rounds;i++){
          if(id==="fotogramma"){frame(i===4);continue}
          await attendi(()=>turno>i);
          if(id==="robot"){
            const w=vista.content.parole.find(w=>w.testo===target.word);
            for(const t of w.sillabe)rispondi(t);
          }else if(target.kind==="phrase"){
            const parole=target.frase.parole.map(norm);
            if(id==="astronave"){
              const lancio=tutti("#avGameHost button").find(b=>b.textContent==="Decolla");
              check(lancio.disabled,"Decollo anticipato");
              for(const t of parole)rispondi(t);
              tutti("#avGameHost button").find(b=>b.textContent==="Decolla").click();
            }else rispondi(parole.find(t=>tutti("#avGameHost .av-choice").some(b=>norm(b.textContent)===t)));
          }else rispondi(target.text||target.word);
        }
        await attendi(()=>q("#avGameHost .av-results"));
        check(esiti.length-prima===def.rounds,"Conteggio round "+(esiti.length-prima));
        ok(id);
      }catch(e){throw Error(id+" "+e.message)}
      finally{def.montaScena=monta;esci()}
    }
    const scene=AvventuraScene.ORDINE.filter(id=>!AvventuraArcade.GIOCHI[id]);
    check(scene.length===11 && AvventuraArcade.ORDINE.length===10 && ViaggioDebug.GIOCHI.length===7,"Numero giochi");
    for(const id of ordine.slice(10,21)){
      const prove={
        lanterna:{tipo:"ascolta",target:"MA",say:"MA",opzioni:["ME","MA"]},
        treno:{target:"MANO",parti:["MA","NO"]},ponte:{target:"MANO",parti:["MA","NO"],mancanteIndice:1,opzioni:["NO","LA"]},
        tamburo:{parola:"MANO",sillabe:["MA","NO"]},memory:{coppie:[{testo:"MANO",sillabe:["MA","NO"]},{testo:"MELA",sillabe:["ME","LA"]}]},
        telaio:{testo:"MANO"},teatro:{frase:"LA MANO",parole:["LA","MANO"],modo:"ordina"},
        sfida:{tipo:"scelta",target:"MA",opzioni:["MA","ME"]},proiettore:{target:"MANO",type:"word"}
      };
      let t,indice=0;
      const def=AvventuraScene.get(id),monta=def.monta;
      def.monta=ctx=>{
        const set=ctx.setTarget;ctx.setTarget=x=>{t=x;indice++;set(x)};
        return monta(ctx);
      };
      try{
        const prima=esiti.length;
        AvventuraScene.avvia(id,{unit:"U03",prove:prove[id]?[prove[id]]:null,contenuti:["MA","ME"],tachy:{activity:"recognize",timing:"manual"}});
        await pratica(id,"U03");
        if(id==="eco"||id==="ricordo"){
          for(let i=0;i<def.rounds;i++){await attendi(()=>indice>i);rispondi(t.text)}
        }else if(id==="ponte"){rispondi("LA");rispondi("NO");C("#avGameHost [data-posa]")}
        else if(id==="treno"){rispondi("MA");rispondi("NO")}
        else if(id==="tamburo"){C("#avGameHost [data-drum]");C("#avGameHost [data-drum]");C("#avGameHost [data-fine]")}
        else if(id==="memory"){
          const carte=()=>tutti(".av-memory-card");
          for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
            if(carte()[i]?.classList.contains("matched")||carte()[j]?.classList.contains("matched"))continue;
            carte()[i].click();carte()[j].click();
            tutti("#avGameHost button").find(b=>b.textContent==="Ricopri")?.click();
          }
        }else if(id==="telaio"){K("M");C('#avGameHost [data-lettera="A"]');K("N");C('#avGameHost [data-lettera="O"]')}
        else if(id==="teatro"){rispondi("LA");rispondi("MANO")}
        else if(id==="proiettore"){
          C("[data-mostra]");C("[data-nascondi]");C("[data-rivedi]");C("[data-nascondi]");C("[data-salta]");
        }
        else rispondi("MA");
        await attendi(()=>q("#avGameHost .av-results"));
        if(id==="proiettore")check(esiti.slice(prima).every(e=>e.esito==="saltato"),"Salto");
        else check(esiti.length-prima===(prove[id]?1:def.rounds),"Conteggio prove");
        ok(id);
      }catch(e){throw Error(id+" "+e.message)}
      finally{def.monta=monta;esci()}
    }
    stacca();
    const voce=speak;
    speak=(_,opts)=>opts?.onend?.();
    for(const id of ordine.slice(21,28)){
      const g=ViaggioDebug.GIOCHI.find(g=>"v-"+g.id===id);
      try{
        ViaggioDebug.openViaggio("map");
        ViaggioDebug.startGame(g.id);
        const V=ViaggioDebug.V;
        check(V.game?.id===g.id && V.exercises.length,"Avvio");
        if(id==="v-detective"){
          const finale=ViaggioDati.generaEsercizi("A",{alternative:3}).find(e=>e.modello==="caccia-finale");
          check(finale?.soluzione.length>1,"Selezione multipla");
          V.exercises.push(finale);
        }
        for(let j=0;j<V.exercises.length;j++){
          const ex=V.current;
          if(ex.interazione==="ordina"){
            await delay(20);
            for(const pezzo of ex.soluzione)tutti("#vTiles .v-tile").find(b=>norm(b.textContent)===norm(pezzo)).click();
          }else {
            for(const o of ex.opzioni.filter(o=>o.corretta)){
              tutti("#vAnswerWrap [data-opt]").find(b=>b.dataset.opt===String(o.id)).click();
              if(ex.interazione==="scelta")break;
            }
            if(ex.interazione==="multipla")C("#vCheckMulti");
          }
          check(V.answered&&q("#vFeedback").classList.contains("ok"),ex.modello+" "+ex.interazione);
          if(j===0){
            await attendi(()=>V.readingDone);
            speak=voce;
            await pratica(id,UnitaApprendimento.unitaDiFamiglia(ViaggioDati.unita(ex.unitId)?.famiglia)||AvventuraArcade.unitCorrente());
            speak=(_,opts)=>opts?.onend?.();
          }
          V.readingDone=true;ViaggioDebug.nextExercise();
        }
        check(V.screen==="summary","Riepilogo");
        const gruppo=V.exercises.filter(x=>x.unitId===V.current.unitId);
        C("#vSummaryScene");
        for(const ex of gruppo){
          const pronto=tutti("#avGameHost button").find(b=>b.textContent==="Pronto");
          pronto?.click();
          const old=p.prove.length;
          const pezzi=ex.interazione==="ordina"?ex.soluzione:ex.opzioni.filter(o=>o.corretta).map(o=>o.testo);
          for(const testo of pezzi)rispondi(testo);
          check(p.prove.length===old+1 && p.prove.at(-1).esercizio===ex.id,"Rigioca "+ex.modello);
          await delay(35);
        }
        await attendi(()=>q("#avGameHost .av-results"));esci();
        if(id==="v-trenino"||id==="v-bosco"){
          const unit=id==="v-trenino"?"U05":"U01";
          (p.turniExtra||={})[unit+"-"+id]=id==="v-trenino"?0:3;
          const seq=VariantiValle.proposta(id,{},unit)[1];
          check(new Set(seq).size<seq.length,"Estremi "+seq);
          AvventuraScene.avvia("sfida",{unit,variante:id});
          await pratica(id,unit);esci();
        }
        ok(id);
      }catch(e){throw Error(id+" "+e.message)}
    }
    speak=voce;
    VoloDita.apri();
    for(let i=0;i<3;i++){
      const id=ordine[28+i];
      C(".vd [data-step]");C('.vd [data-mode="'+i+'"]');
      settings.volume=1;C(".vd [data-mode='"+i+"']");await guida(id);
      const ritmo=q(".vd select");ritmo.selectedIndex=0;ritmo.dispatchEvent(new Event("change"));
      C(".vd-go");
      if(i===0)check(q(".vd-next").dataset.lettera==="F"&&q('.vd-finger[data-dito="3"]'),"Indice sinistro");
      if(i===1){
        const s=q(".vd select");s.selectedIndex=3;s.dispatchEvent(new Event("change"));
        q(".vd-next").click();check(q(".vd-track b").textContent,"Ritmo");
      }
      if(i===2){
        C("[data-nascondi-eco]");K("X");C(".vd [data-help]");check(q(".vd-next"),"Indizio");
      }
      let n=0;
      while(q(".vd-pad")&&++n<40){
        if(!q(".vd-next"))C(".vd [data-help]");
        q(".vd-next").click();
      }
      check(q(".vd [data-again]"),id);
      C(".vd [data-home]");ok(id);
    }
    C(".vd [data-exit]");
  });
  if(errors.length)throw Error(errors.join("\n"));
  console.log("OK · 10 arcade, 11 scene e 7 giochi del Viaggio e 3 giochi di tastiera fino ai risultati");
  app.exit(0);
}).catch(e=>{console.error(e);app.exit(1)});

"use strict";
// Pratica facoltativa, separata dalla valutazione e dal registro dei premi.
window.VariantiValle = (() => {
  const maiusc = t => String(t || "").normalize("NFC").replace(/[’‘]/g,"'").trim().toUpperCase();
  const unici = xs => [...new Set(xs.filter(Boolean))];
  const ruota = (xs,n) => xs.length ? xs.slice(n%xs.length).concat(xs.slice(0,n%xs.length)) : [];
  const giochi = ["corsa","pesca","giardino","bolle","mercato","labirinto","robot","astronave","officina","fotogramma",
    "eco","ricordo","lanterna","treno","ponte","tamburo","memory","telaio","teatro","sfida","proiettore",
    "v-mercato","v-bosco","v-trenino","v-pesca","v-ponte","v-detective","v-famiglie"];

  // Il repertorio è sempre locale. La rotazione conserva solo un indice per gioco e unità.
  function proposta(id,c={},unit=AvventuraArcade.unitCorrente(),p=AvventuraStore.profilo()){
    const curricolo=UnitaApprendimento.unita(unit);
    if(!curricolo || !giochi.includes(id))return null;
    const prove=(p.prove||[]).filter(r=>r.esito!=="saltato" && (r.unita===unit ||
      UnitaApprendimento.unitaDiFamiglia(ViaggioDati.unita(r.unita)?.famiglia)===unit)).slice(-10);
    const autonome=prove.filter(r=>!r.aiuto&&r.esito==="corretto").length;
    const ampiezza=autonome>=8?4:autonome>=4?3:2;
    const n=p.turniExtra?.[unit+"-"+id]||0;
    const fragili=p.capsula?.fatta ? [] : (p.capsula?.contenuti||[]).map(maiusc);
    const iniziali=unitaSillabe(unit).map(maiusc).filter(t=>/^[A-ZÀÈÉÌÒÙ]{1,5}$/.test(t));
    const parole=unitaParole(unit);
    const vocabolario=ViaggioDati.PAROLE.filter(w=>w.sillabe?.length>=2);
    const interne=parole.filter(w=>w.sillabe?.length>=2);
    const nomi=new Set(parole.map(w=>maiusc(w.testo)));
    const frasi=unitaFrasi(unit,true).map(f=>maiusc(f.testo).replace(/[.!?]$/,""));
    const lessico=new Set(frasi.flatMap(t=>t.split(/\s+/)));
    const legate=vocabolario.filter(w=>!nomi.has(w.testo) &&
      (iniziali.includes(w.sillabe[0])||lessico.has(w.testo)));
    // La prima unità ha cinque parole con A. Alterna tutte le vocali con figure del lessico.
    if(unit==="U01" && ["lanterna","pesca","v-mercato","v-bosco"].includes(id)){
      const vocale=fragili.find(s=>iniziali.includes(s))||iniziali[n%iniziali.length];
      const esempi=vocabolario.filter(w=>w.sillabe[0]===vocale&&w.immagine?.src);
      const w=esempi[Math.floor(n/iniziali.length)%esempi.length];
      if(w){
        const altre=vocabolario.filter(x=>x.immagine?.src&&iniziali.includes(x.sillabe[0])&&x.sillabe[0]!==vocale);
        interne.splice(0,interne.length,...[w,...ruota(altre,n).slice(0,6)].map(x=>({...x,img:x.immagine.src})));
      }
    }
    const lista=interne.length>=2?interne:interne.concat(legate);
    if(!lista.length)return null;
    const ordinate=lista.slice().sort((a,b)=>{
      const peso=w=>Number(w.sillabe.some(s=>fragili.includes(s)))*4+
        Number(w.sillabe.includes(maiusc(c.sillaba))||w.testo===maiusc(c.parola))+
        (ampiezza===2?Number(w.sillabe.length===2):Number(w.sillabe.length>2));
      return peso(b)-peso(a);
    });
    const deboli=ordinate.filter(w=>w.sillabe.some(s=>fragili.includes(s)));
    const paroleOrdinate=deboli.length ? ruota(deboli,n).concat(ordinate.filter(w=>!deboli.includes(w))) : ruota(ordinate,n);
    if(unit==="U01" && ["lanterna","pesca","v-mercato","v-bosco"].includes(id)){
      paroleOrdinate.splice(paroleOrdinate.indexOf(lista[0]),1);
      paroleOrdinate.unshift(lista[0]);
    }
    const prima=paroleOrdinate[0];
    const parola=maiusc(prima.testo), parti=prima.sillabe.map(maiusc);
    const pool=unici([...iniziali,...lista.flatMap(w=>w.sillabe.map(maiusc))]);
    const bersagli=iniziali.length>=2?iniziali:pool;
    const suono=maiusc(c.sillaba||c.testo);
    const centrale=id==="ricordo" && n%2===0 && paroleOrdinate.find(w=>w.sillabe.length>2)?.sillabe[1];
    const base=fragili.find(s=>bersagli.includes(s)) || centrale || (bersagli.includes(suono)?suono:bersagli[n%bersagli.length]);
    const opzioni=(t,xs)=>[t,...unici(xs).filter(x=>x!==t).slice(0,ampiezza-1)];
    const sillabe=ruota(pool,n).sort((a,b)=>Number(b[0]===base[0])-Number(a[0]===base[0]));
    const paroleGioco=unici(paroleOrdinate.map(w=>maiusc(w.testo)));
    const segni=opzioni(base,sillabe);
    const inizio=parti[0],fine=parti.at(-1);
    const componi=w=>["Componi "+w.testo,w.sillabe.map(maiusc),[...w.sillabe.map(maiusc),...sillabe.filter(x=>!w.sillabe.includes(x)).slice(0,1)]];
    const cercaInizio=()=>["Come inizia "+parola+"?",[inizio],opzioni(inizio,sillabe)];
    const lacuna=()=>{
      const k=(n+1)%parti.length;
      return ["Completa "+parti.map((s,i)=>i===k?"___":s).join(" · ")+" per scrivere "+parola,[parti[k]],opzioni(parti[k],sillabe)];
    };
    switch(id){
      case "sfida": return ["Scegli cosa ripetere",[],[],null,"scelta"];
      case "corsa": case "eco": case "v-pesca":
        return [id==="corsa"?"Scegli la corsia che senti":"Quale suono hai sentito?",[base],segni,base];
      case "giardino": return ["Fai sbocciare i due suoni in ordine",segni.slice(0,2),segni,segni.slice(0,2).join(" ")];
      case "pesca":return [...cercaInizio(),parola];
      case "ricordo": {
        const interna=paroleOrdinate.find(x=>x.sillabe.length>2 && x.sillabe.slice(1,-1).includes(base));
        const w=interna || paroleOrdinate.find(x=>x.sillabe.includes(base));
        const altre=paroleOrdinate.filter(x=>!x.sillabe.includes(base)).map(x=>x.testo);
        if(!w||!altre.length)return cercaInizio();
        return ["Dove ritrovi "+base+"?",[w.testo],opzioni(w.testo,altre),base];
      }
      case "v-mercato": {
        const altre=paroleOrdinate.filter(x=>x.sillabe[0]!==inizio).map(x=>x.testo);
        if(!altre.length)return cercaInizio();
        return ["Al banco di "+inizio+" scegli la parola che inizia così",[parola],opzioni(parola,altre),inizio];
      }
      case "lanterna": case "v-bosco": {
        const uguali=id==="v-bosco" && n%4===3 && vocabolario.find(w=>w.sillabe[0]===w.sillabe.at(-1)&&pool.includes(w.sillabe[0]));
        const rif=uguali||prima;
        const serie=id==="lanterna"?[inizio]:[rif.sillabe[0],rif.sillabe.at(-1)];
        const figura=id==="lanterna"&&rif.img;
        return [figura?"Qual è la prima sillaba della figura?":(id==="lanterna"?"Trova l’inizio di ":"Scegli prima l’inizio e poi la fine di ")+rif.testo,serie,
          serie.concat(sillabe.filter(x=>!serie.includes(x)).slice(0,ampiezza-1)),figura?rif.testo:null,null,rif.img||rif.immagine?.src];
      }
      case "mercato": {
        const ordine=paroleGioco.slice(0,2);
        return ["Consegna i prodotti in ordine",ordine,paroleGioco.slice(0,ampiezza+1),ordine.join(" ")];
      }
      case "labirinto":return ["Apri la porta della parola che senti",[parola],
        opzioni(parola,paroleGioco.slice().sort((a,b)=>Math.abs(a.length-parola.length)-Math.abs(b.length-parola.length))),parola];
      case "memory": {
        const w=paroleOrdinate.find(x=>x.img);
        if(!w)return ["Ricorda la parola",[parola],opzioni(parola,paroleGioco),null,"memoria"];
        return ["Quale parola corrisponde alla figura?",[w.testo],opzioni(w.testo,paroleGioco),null,null,w.img];
      }
      case "treno":return componi(prima);
      case "robot": case "v-trenino": return componi(n%3===0 ? paroleOrdinate.find(w=>unici(w.sillabe).length<w.sillabe.length)||prima : prima);
      case "ponte": return lacuna();
      case "bolle": case "officina":{
        const schede=curricolo.contenuti.schedeSuono;
        const suoni=SOUND_ITEMS.filter(x=>schede.includes(x.sound)&&x.word.includes(x.sound));
        if(!suoni.length)return lacuna();
        const x=suoni[n%suoni.length], t=maiusc(x.sound);
        return ["Completa "+maiusc(x.word.replace(x.sound,"___")),[t],opzioni(t,x.wrong.map(maiusc)),maiusc(x.word)];
      }
      case "tamburo":{
        const altra=paroleOrdinate.find(w=>w.sillabe.length!==parti.length);
        const ws=altra?[prima,altra]:[prima];
        const numeri=ws.map(w=>String(w.sillabe.length));
        return ["Quanti colpi per "+ws.map(w=>w.testo).join(" e poi per ")+"?",numeri,Array.from({length:Math.max(4,...numeri.map(Number))},(_,i)=>String(i+1))];
      }
      case "fotogramma":{
        const t=paroleGioco.includes(suono)?suono:parola;
        const simili=paroleGioco.slice().sort((a,b)=>Math.abs(a.length-t.length)-Math.abs(b.length-t.length));
        return ["Quale parola hai visto?",[t],opzioni(t,simili),null,"memoria"];
      }
      case "telaio":case "proiettore":{
        const t=paroleGioco.includes(suono)||pool.includes(suono)?suono:parola;
        return ["Osserva e riscrivi",Array.from(t),Array.from(t),null,"memoria"];
      }
      case "astronave":case "teatro":case "v-ponte":{
        const righe=frasi.length?frasi:ViaggioDati.FRASI.filter(f=>f.parole.some(w=>nomi.has(w.testo))).map(f=>maiusc(f.testo));
        if(!righe.length)return componi(prima);
        const frase=righe[n%righe.length], paroleFrase=frase.split(/\s+/);
        if(id==="astronave")return ["Rimonta la frase · "+frase,paroleFrase,paroleFrase];
        const i=id==="teatro"?paroleFrase.length-1:n%paroleFrase.length;
        const v=paroleFrase[i];
        return ["Completa la battuta · "+paroleFrase.map((x,j)=>j===i?"___":x).join(" "),[v],opzioni(v,paroleFrase),frase];
      }
      case "v-detective":{
        const coppia=vocabolario.find(w=>w.testo!==parola&&w.sillabe.at(-1)===fine);
        const altre=paroleOrdinate.filter(w=>w.sillabe.at(-1)!==fine).map(w=>w.testo);
        if(!coppia||!altre.length)return ["Come finisce "+parola+"?",[fine],opzioni(fine,sillabe)];
        return ["Quale parola finisce con la stessa sillaba di "+parola+"?",[coppia.testo],opzioni(coppia.testo,altre)];
      }
      case "v-famiglie":{
        const famiglia=iniziali.filter(t=>t.slice(0,-1)===base.slice(0,-1));
        const serie=famiglia.length>=3?famiglia:parti;
        const k=n%serie.length;
        return ["Completa "+serie.map((x,i)=>k===i?"___":x).join(" · ")+(serie===parti?" · "+parola:""),[serie[k]],opzioni(serie[k],serie.concat(sillabe))];
      }
    }
  }
  function collega(host,hud,id,opts,controllo) {
    const gioco=opts.variante || id;
    const unit=opts.unit||AvventuraArcade.unitCorrente();
    if(opts.standard || !giochi.includes(gioco)) return {aperta:()=>false,chiudi(){}};
    let serie=opts.serie||0, prova, dialog, tastiera, origine, inPausa;
    const invito=document.createElement("button");
    invito.className=id==="viaggio"?"btn ghost":"av-hud-btn";
    invito.dataset.variante=gioco;
    invito.hidden=true;
    invito.textContent="★ Sfida";
    (hud.querySelector("#avExitBtn") || hud.querySelector("#vNextBtn")).before(invito);
    const pratica=document.createElement("button");
    pratica.className=id==="viaggio"?"btn ghost":"av-hud-btn";
    pratica.dataset.pratica=gioco;
    pratica.textContent="Allenati";
    invito.before(pratica);
    function passo(ok,c={}) {
      serie=ok?serie+1:0;
      if(serie<3 || !invito.hidden)return;
      serie=0;
      prova=proposta(gioco,c,unit);
      if(!prova)return;
      pratica.hidden=true;invito.hidden=false;
      AvventuraMotoreA11y.annuncia(host,"Puoi provare una sfida extra oppure continuare.");
    }
    host.passoVariante=passo;
    const stacca=AvventuraEvidenze.su(ev=>{
      if(ev.scenaId===id && id!=="memory" && !(opts.prove?.length===1 && ["treno","telaio"].includes(id))) passo(ev.esito==="corretto"&&!ev.aiuto,ev.contenuto||{});
    });
    function esci(riprendi=true) {
      if(!dialog)return;
      stopAudio();
      dialog.close(); dialog.remove(); dialog=null;
      invito.hidden=true; pratica.hidden=false;
      if(origine===invito)serie=0;
      if(riprendi){
        host.orologio.riprendi();
        inPausa?.riprendi?.();
        (origine?.isConnected && origine!==invito ? origine : hud.querySelector("#avPauseBtn,#vNextBtn"))?.focus();
      }
    }
    function tasti(e) {
      if(!dialog)return;
      e.stopImmediatePropagation();
      if(e.key==="Escape"){e.preventDefault();esci();return;}
      if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.key==="Tab")return;
      if(e.repeat){e.preventDefault();return;}
      if(tastiera?.(e.key))e.preventDefault();
    }
    window.addEventListener("keydown",tasti,true);
    pratica.onclick=invito.onclick=e=>{
      if(dialog||hud.closest(".av-arcade")?.querySelector(".av-pause-sheet"))return;
      origine=e.currentTarget;
      if(origine===pratica)prova=proposta(gioco,{},unit);
      if(!prova)return;
      host.orologio.pausa();
      inPausa=controllo();
      inPausa?.pausa?.();
      stopAudio();
      dialog=document.createElement("dialog");
      dialog.className="av-extra";
      dialog.setAttribute("aria-label","Allenamento facoltativo");
      document.body.append(dialog);
      dialog.oncancel=e=>{e.preventDefault();esci()};
      function nodo(tag,testo,parent=dialog) {
        const el=document.createElement(tag);
        el.textContent=testo;
        parent.append(el);
        return el;
      }
      function btn(t,azione,parent) {
        const b=nodo("button",t,parent);
        b.className="btn ghost"; b.onclick=azione;
        return b;
      }
      let tipoAttivo=gioco;
      function avvia() {
        stopAudio();
        dialog.replaceChildren();
        const [titolo,soluzione,pezzi,audio,modo]=prova;
        dialog.setAttribute("aria-label",titolo);
        nodo("h2",titolo);
        LibroValle.guida(dialog,tipoAttivo);
        if(prova[5]){
          const img=nodo("img","");
          img.src=prova[5];img.alt="Figura da riconoscere";img.width=110;
        }
        if(modo==="scelta"){
          for(const [testo,tipo] of [["Ascolta","eco"],["Conta","tamburo"],["Completa","ponte"],["Componi","treno"]])
            btn(testo,()=>{tipoAttivo=tipo;prova=proposta(tipo,{},unit);avvia()});
          btn("Torna al gioco",()=>esci());dialog.querySelector("button").focus();return;
        }
        const sentiero=nodo("div","");
        sentiero.className="av-sentiero";
        sentiero.setAttribute("aria-hidden","true");
        const luci=soluzione.map(()=>nodo("i","",sentiero));
        const pedina=nodo("span",MissioniValle[tipoAttivo][0],sentiero);
        pedina.className="av-pedina";
        const progresso=n=>pedina.style.left=(100*n/soluzione.length)+"%";
        progresso(0);
        const traccia=nodo("p","");
        const feedback=nodo("p","");
        feedback.setAttribute("role","status");
        const area=nodo("div","");
        area.className="av-extra-scelte";
        const usati=[];
        let prefisso="";
        let lettura=0;
        const leggi=(t,lento=false)=>{
          lettura++;
          if(settings.volume===0)return;
          const frase=unitaFrasi(unit).find(f=>maiusc(f.testo).replace(/[.!?]$/,"")===t)
            || ViaggioDati.FRASI.find(f=>maiusc(f.testo).replace(/[.!?]$/,"")===t);
          const corrente=lettura;
          const isCurrent=()=>!!dialog?.open&&corrente===lettura;
          if(frase)return speak(String(frase.id),{group:frase.group||"frasiViaggio",isCurrent});
          if(t.includes(" ") || /^[0-9]+$/.test(t) || t.includes("'") || /^[AEIOU]$/.test(t)){
            const turno=lettura;
            const coda=t.split(" ").filter(Boolean);
            const avanti=()=>{
              if(!dialog?.open||turno!==lettura||!coda.length)return;
              const x=coda.shift();
              const indice=/^[0-9]+$/.test(x)?Number(x):VociAllenamento.findIndex(v=>maiusc(v)===x)+1;
              const file=indice?"audio/missioni/voce-"+indice+".mp3":/^[AEIOU]$/.test(x)?"audio/fonemi/"+x.toLowerCase()+".mp3":audioFileFor(x.toLowerCase(),["parole","syl"]);
              if(file)playClip(file,{lento}).then(avanti);
              else avanti();
            };
            stopAudio();avanti();return;
          }
          speak(t.toLowerCase(),{group:t.length<=2?["syl","parole"]:["parole","syl"],lento,isCurrent});
        };
        const elenco=pezzi.slice();
        for(let i=elenco.length-1;i>0;i--){
          const j=Math.floor(Math.random()*(i+1));
          [elenco[i],elenco[j]]=[elenco[j],elenco[i]];
        }
        const copia=gioco==="telaio"||gioco==="proiettore";
        const scelte=elenco.map((p,i)=>btn(p,()=>{
          prefisso="";
          if(p!==soluzione[usati.length]){
            feedback.textContent="Riprova il passaggio "+(usati.length+1)+". "+(audio?"Riascolta o guarda l’aiuto.":"Controlla l’ordine.");
            return;
          }
          luci[usati.length].classList.add("accesa");
          usati.push(i);progresso(usati.length);
          LibroValle.segno(sentiero);
          scelte[i].disabled=true;
          traccia.textContent=usati.map(k=>elenco[k]).join(copia?"":" · ");
          feedback.textContent="✓ "+usati.length+" di "+soluzione.length;
          if(usati.length===soluzione.length){
            const profilo=AvventuraStore.profilo();
            const turni=profilo.turniExtra ||= {};
            const chiave=unit+"-"+tipoAttivo;
            turni[chiave]=(turni[chiave]||0)+1;
            AvventuraStore.salva();
            tastiera=null;
            dialog.replaceChildren();
            dialog.setAttribute("aria-label","Sfida riuscita");
            nodo("h2","★ Sfida riuscita");
            nodo("p",LibroValle.pagina(unit));
            nodo("p",traccia.textContent);
            const risposta=audio && ["bolle","officina","teatro","v-ponte"].includes(tipoAttivo)?audio:
              soluzione.join(modo==="memoria" || ["treno","robot","v-trenino"].includes(tipoAttivo) || titolo.startsWith("Componi ") ? "" : " ");
            leggi(risposta);
            btn("Riascolta",()=>leggi(risposta));
            btn("Continua",()=>esci()).focus();
          } else {
            if(!copia)leggi(p);
            if(!copia)scelte.find(b=>!b.disabled)?.focus();
          }
        },area));
        if(copia){
          scelte.forEach(b=>b.remove());
          const pad=nodo("div","",area);
          VoloDita.tastiera(pad,c=>{
            const b=scelte.find(b=>!b.disabled&&b.textContent===c);
            if(b)b.click();else feedback.textContent="Riprova o scegli Rivedi";
          },soluzione.join(""));
        }
        scelte.forEach(b=>{if(b.textContent===" ")b.setAttribute("aria-label","Spazio")});
        if(audio) {
          const ascolta=()=>leggi(audio);
          btn("Riascolta",ascolta);
          if(["eco","v-pesca","corsa","pesca"].includes(tipoAttivo))btn("Più lento",()=>leggi(audio,true));
          btn("Aiuto visivo",()=>feedback.textContent=audio);
          if(settings.volume===0){
            if(tipoAttivo!=="lanterna")feedback.textContent=audio;
          }else if(tipoAttivo!=="lanterna")ascolta();
        }
        if(soluzione.length>1)btn("⌫ Annulla",()=>{
          if(!usati.length)return;
          const i=usati.pop();progresso(usati.length);
          luci[usati.length].classList.remove("accesa");
          scelte[i].disabled=false;
          traccia.textContent=usati.map(k=>elenco[k]).join(copia?"":" · ");
          feedback.textContent="Riparti da qui";
          if(copia)area.querySelector("button")?.focus();else scelte[i].focus();
        });
        if(soluzione.length>1){
          const pausa=btn("Pausa",()=>{
            const riprendi=pausa.textContent==="Riprendi";
            if(!riprendi){lettura++;stopAudio()}
            for(const figlio of dialog.children)if(figlio!==pausa){
              if(!riprendi)figlio.dataset.precedente=String(figlio.hidden);
              figlio.hidden=!riprendi||figlio.dataset.precedente==="true";
            }
            pausa.textContent=riprendi?"Pausa":"Riprendi";
            pausa.focus();
          });
        }
        btn("Torna al gioco",()=>esci());
        if(modo==="memoria"){
          const rivedi=btn("Rivedi",mostra);
          const nascondi=btn("Ho guardato",()=>{
            traccia.textContent=usati.map(i=>elenco[i]).join(""); area.hidden=false; rivedi.hidden=false;
            nascondi.hidden=true;area.querySelector("button")?.focus();
          });
          function mostra(){
            traccia.textContent=soluzione.join("");feedback.textContent="";
            area.hidden=true; rivedi.hidden=true;nascondi.hidden=false;nascondi.focus();
          }
          mostra();
        }else scelte[0].focus();
        tastiera=k=>{
          if(area.hidden)return false;
          if(k===" " && soluzione[usati.length]===" "){scelte.find(b=>!b.disabled&&b.textContent===" ")?.click();return true}
          if(copia){
            if(k==="Backspace"){[...dialog.querySelectorAll("button")].find(b=>b.textContent==="⌫ Annulla")?.click();return true}
            if(k.length===1 && k!==" "){
              const b=Array.from(area.querySelectorAll("[data-lettera]")).find(b=>b.dataset.lettera===k.toUpperCase());
              b?.click();return !!b;
            }
            return false;
          }
          const disponibili=scelte.filter(b=>!b.disabled);
          if(["ArrowLeft","ArrowRight"].includes(k)){
            const i=disponibili.indexOf(document.activeElement);
            disponibili[(i+(k==="ArrowLeft"?-1:1)+disponibili.length)%disponibili.length].focus();
          } else if(/^[1-9]$/.test(k))(disponibili.find(b=>b.textContent===k)||scelte[Number(k)-1])?.click();
          else if(k==="Backspace")prefisso=prefisso.slice(0,-1);
          else if(k.length===1 && k!==" "){
            prefisso+=k.toUpperCase();
            const match=disponibili.filter(b=>b.textContent.startsWith(prefisso));
            if(!match.length){feedback.textContent="Riprova";prefisso=""}
            else if(match[0].textContent===prefisso)match[0].click();
            else feedback.textContent=prefisso;
          } else return false;
          return true;
        };
      }
      tastiera=null;
      if(origine===pratica){
        dialog.showModal();
        avvia();
        return;
      }
      nodo("h2","Tre successi di fila!");
      nodo("p",prova[0]+" · Senza tempo, solo per allenarti.");
      btn("Prova",avvia);
      btn("Ancora così",()=>esci());
      dialog.showModal();
    };
    return {aperta:()=>!!dialog,chiudi(){esci(false);stacca();window.removeEventListener("keydown",tasti,true)}};
  }
  return {collega,proposta,giochi};
})();

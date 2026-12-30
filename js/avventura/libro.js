"use strict";
// Una pagina per unità. L’ordine della storia non impone un ordine di gioco.
window.LibroValle = (() => {
  const pagine = [
    "Una folata porta via le parole del Libro della Valle. Lino trova cinque vocali tra l’erba.",
    "Le vocali rimbalzano sul tamburo di Pippo. A ogni colpo, due lettere si tengono per mano.",
    "Le sillabe cadono nel prato. Dai semi spuntano fiori che sussurrano l’inizio di una parola.",
    "Il vento spinge i petali nello stagno. Sotto ogni riflesso nuota una sillaba diversa.",
    "Rina raccoglie i petali e disegna una mappa. Una cesta nasconde il sentiero per il bosco.",
    "Il sentiero è buio. Rina costruisce lanterne che cambiano luce quando cambia il suono.",
    "Due luci si separano al bivio. Pungo ascolta gli echi e trova una traccia tra le foglie.",
    "La traccia sale in cielo dentro una bolla. In ogni bolla si nasconde un gruppo di lettere.",
    "Le bolle aprono il rifugio di Pungo. Dentro, una ruota di ottone aspetta il pezzo giusto.",
    "La ruota gira e la macchina stampa una parola. Da lontano risponde il fischio di un treno.",
    "Il treno trasporta le pagine ritrovate. Ogni sillaba aggancia un vagone al successivo.",
    "Manca un’asse sul ponte. Con le sillabe del treno la squadra ricostruisce il passaggio.",
    "Oltre il ponte, gli specchi confondono lettere e sillabe. Il suono giusto rivela una porta.",
    "Dietro la porta ci sono parole sparse. Lino le accosta e dal foglio spunta la prima frase.",
    "Le frasi volano sulla piazza come bandiere. Rina le dispone in fila per raccontare la giornata.",
    "Una frase resta sulla riva opposta. Una piccola parola può unirla alle altre.",
    "Le frasi mettono radici. Nel giardino ogni ramo racconta come e perché accade qualcosa.",
    "Si apre il sipario. Gli amici prestano la voce alle pagine e il pubblico inventa un finale.",
    "Fiamma tende un filo sul telaio. A ogni tasto le lettere ricuciono il dorso del libro.",
    "Il libro si riapre nella biblioteca. L’ultima pagina è bianca. Quale storia vuoi scrivere tu?"
  ];
  const indice=uid=>Number(String(uid).slice(1))-1;
  function pagina(uid){return pagine[indice(uid)]||""}
  function ascolta(uid){
    if(!pagina(uid))return;
    stopAudio();
    return playClip("audio/valle/"+uid+".mp3");
  }
  function segno(host){
    if(!host || document.body.classList.contains("reduce-motion") ||
       matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const luce=document.createElement("span");
    luce.className="av-luce";
    luce.setAttribute("aria-hidden","true");
    luce.textContent="✦";
    host.append(luce);
    const moto=luce.animate([
      {transform:"translate(-28px,12px) scale(.5)",opacity:0},
      {transform:"translate(-10px,-6px) scale(1.2)",opacity:1,offset:.46},
      {transform:"translate(4px,-12px) scale(.65)",opacity:0}
    ],{duration:480,easing:"ease-out"});
    moto.onfinish=moto.oncancel=()=>luce.remove();
  }
  function esempio(unit){
    const elenco=unitaParole(unit).filter(w=>w.sillabe?.length>1);
    const p=AvventuraStore.profilo();
    const w=elenco[(p.prove?.length||0)%elenco.length];
    if(!w)return "Scegli una risposta. Puoi riascoltare prima di decidere.";
    return w.testo+" si divide in "+w.sillabe.join(" · ")+". Inizia con "+w.sillabe[0]+" e finisce con "+w.sillabe.at(-1)+".";
  }
  function guida(host,id){
    const [icona,testo]=MissioniValle[id];
    const box=document.createElement("div");
    box.className="av-missione";
    const figura=document.createElement("span");
    figura.setAttribute("aria-hidden","true");
    figura.textContent=icona;
    const riga=document.createElement("span");
    riga.textContent=testo;
    const b=document.createElement("button");
    b.type="button";
    b.dataset.missione=id;
    b.className="btn ghost small";
    b.textContent="🔊 Ascolta";
    b.disabled=settings.volume===0;
    b.onclick=()=>{
      stopAudio();
      segno(box);
      playClip("audio/missioni/"+id+".mp3");
    };
    box.append(figura,riga,b);
    host.append(box);
  }
  return {pagine,pagina,ascolta,segno,esempio,guida};
})();

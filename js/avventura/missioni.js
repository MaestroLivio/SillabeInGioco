"use strict";
// Una consegna registrata per ogni gioco. I bersagli provengono dal curricolo.
window.MissioniValle = {
  corsa:["🛤️","Segui la voce di Lino. Scegli la corsia del suono che senti."],
  pesca:["🎣","Pesca il primo pezzetto della parola. Puoi ascoltarla di nuovo."],
  giardino:["🌱","Fai sbocciare i semi nell’ordine che senti. Se sbagli, riparti dall’ultimo fiore."],
  bolle:["🫧","Osserva il buco nella parola. Quale bolla contiene il pezzo che manca?"],
  mercato:["🧺","Porta la spesa a Lino. Ricorda l’ordine dei prodotti, uno alla volta."],
  labirinto:["🚪","Pungo ha trovato le porte. Ascolta la parola e controlla anche le ultime lettere."],
  robot:["🤖","Monta il robot un pezzo alla volta. Una sillaba può tornare due volte."],
  astronave:["🚀","Metti le parole in fila per preparare il lancio. Rileggi tutta la frase."],
  officina:["⚙️","Per far girare la ruota, cerca il gruppo di lettere che completa la parola."],
  fotogramma:["🎞️","Guarda la parola, poi nascondila e ritrovala. Puoi rivederla quando vuoi."],
  eco:["🦉","Ascolta il gufo e cerca il suo suono. Prenditi il tempo che ti serve."],
  ricordo:["🏮","La lanterna cerca una sillaba. Guarda anche nel mezzo della parola."],
  lanterna:["🔦","Pronuncia la parola piano. Qual è la prima sillaba che senti?"],
  treno:["🚂","Aggancia le sillabe in ordine. Puoi staccare l’ultimo vagone e riprovare."],
  ponte:["🌉","Leggi fino al buco nel ponte. Trova il pezzo che unisce le due rive."],
  tamburo:["🥁","Batti le sillabe con le mani. Scegli il numero di colpi per ogni parola."],
  memory:["🃏","Osserva la figura o ricorda la parola. Cerca la sua compagna."],
  telaio:["🧵","Guarda il filo di lettere. Riscrivilo con i tasti, una lettera alla volta."],
  teatro:["🎭","Il sipario si apre. Completa la battuta e leggila ad alta voce."],
  sfida:["🧭","Scegli una prova da ripetere. Puoi anche tornare al gioco."],
  proiettore:["📽️","Osserva le lettere nella luce. Nascondile e prova a riscriverle."],
  "v-mercato":["🏪","Ascolta l’inizio della parola. Trova il banco con la stessa sillaba."],
  "v-bosco":["🌳","Nel bosco cerca prima l’inizio, poi la fine. A volte sono uguali."],
  "v-trenino":["🚃","Forma la parola con i vagoni. Usa una tessera per ogni sillaba."],
  "v-pesca":["🐟","Ascolta il suono. Se passa troppo in fretta, riprova al rallentatore."],
  "v-ponte":["🌉","Leggi tutta la frase. Cerca la parola che manca sul ponte."],
  "v-detective":["🔎","Segui la traccia dell’ultima sillaba. Quale parola finisce così?"],
  "v-famiglie":["🏡","Leggi la serie e cerca la sillaba che manca. Ascolta come cambia la vocale."],
  stelle:["⭐","Segui la stella. Guarda quale dito si illumina, premi il tasto e torna alla fila di riposo."],
  razzo:["🚀","Dai una spinta al razzo con ogni tasto. Puoi cambiare la velocità anche durante la gara."],
  lucciole:["✨","Ricorda la sequenza delle lucciole. Se una luce sfugge, premi Indizio per ritrovarla."]
};

// Parole con elisione e conteggi assenti dal catalogo delle parole isolate.
window.VociAllenamento = ["uno","due","tre","quattro","cinque","sei","sette","otto","nove","dieci",
  "l’acciuga","l’asciugamano","l’ingegnere","l’aglio","l’acqua","l’acquario","l’ala","l’idea","un’isola",
  "l’unicorno","l’uva","l’ape","l’amico","l’arancia","l’elefante","l’aereo","un’elica","l’igloo","l’ibisco",
  "l’oro","l’universo","l’orso","l’isola","l’erba","l’onda","l’edera"];

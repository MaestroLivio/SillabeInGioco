/* Service worker — cache offline per l'app Sillabe in Gioco */
const CACHE = "sillabe-v2.18.0-1";
/* 40 frasi + 20 parole + 7 gruppi del percorso sillabico */
const ILLUSTRATIONS = Array.from({ length: 67 }, (_, i) => `./illustrations/${String(i + 1).padStart(2, "0")}.png`);
// Solo l'indice audio si precarica: i singoli clip sono centinaia e vengono
// messi in cache al primo ascolto (vedi la strategia cache-first dei media).
// Eccezione: i 30 fonemi delle lettere. Sono ~155 kB in tutto e servono alle
// prime tessere di «Formazione di parole»: se non fossero in cache, la prima
// lettera toccata resterebbe muta giocando senza rete.
const FONEMI = [
  "a", "e", "e_aperta", "i", "o", "o_aperta", "u",
  "p", "b", "t", "d", "k", "g", "f", "v", "s", "z_sonora_fricativa",
  "m", "n", "gn", "l", "gli", "r", "sc_dolce", "j", "w",
  "z_sorda_affricata", "z_sonora_affricata", "c_dolce", "g_dolce"
].map(id => `./audio/fonemi/${id}.mp3`);
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./audio/manifest.json",
  "./css/app.css",
  "./css/viaggio.css",
  "./css/avventura.css",
  "./css/percorsi.css",
  "./css/tasti.css",
  "./js/avventura/missioni.js",
  ...Array.from({length:36},(_,i)=>"./audio/missioni/voce-"+(i+1)+".mp3"),
  ..."corsa pesca giardino bolle mercato labirinto robot astronave officina fotogramma eco ricordo lanterna treno ponte tamburo memory telaio teatro sfida proiettore v-mercato v-bosco v-trenino v-pesca v-ponte v-detective v-famiglie stelle razzo lucciole".split(" ").map(id=>"./audio/missioni/"+id+".mp3"),
  "./js/avventura/libro.js",
  ...Array.from({length:20},(_,i)=>"./audio/valle/U"+String(i+1).padStart(2,"0")+".mp3"),
  "./js/avventura/varianti.js",
  "./js/avventura/tasti.js",
  "./js/fonemi.js",
  "./js/app/00-avvio-zoom.js",
  "./js/app/00-util.js",
  "./js/app/01-dati.js",
  "./js/app/02-stato.js",
  "./js/app/03-voce.js",
  "./js/app/04-suoni.js",
  "./js/app/05-illustrazioni.js",
  "./js/app/06-schermate.js",
  "./js/app/07-home.js",
  "./js/app/08-livello.js",
  "./js/app/10-aiuti.js",
  "./js/app/11-risultati.js",
  "./js/app/12-esercizi.js",
  "./js/app/13-stampa.js",
  "./js/app/14-trofei.js",
  "./js/app/15-impostazioni.js",
  "./js/app/16-eventi.js",
  "./js/app/17-tachitoscopio.js",
  ...FONEMI,
  "./js/viaggio-dati.js",
  "./js/viaggio-clips.js",
  "./audio/clips/manifest.json",
  "./js/viaggio.js",
  "./js/unita-apprendimento.js",
  "./js/app/18-unita.js",
  "./js/app/19-percorsi.js",
  "./js/avventura/store.js",
  "./js/avventura/mondi.js",
  "./js/avventura/sprite.js",
  "./js/avventura/audio.js",
  "./js/avventura/feedback.js",
  "./js/avventura/ambient.js",
  "./js/avventura/motore/anim.js",
  "./js/avventura/motore/scena.js",
  "./js/avventura/motore/feedback.js",
  "./js/avventura/motore/a11y.js",
  "./js/avventura/motore/disegno.js",
  "./js/avventura/evidenze.js",
  "./js/avventura/arcade-core.js",
  "./js/avventura/scene/registro.js",
  "./js/avventura/scene/corsa.js",
  "./js/avventura/scene/pesca.js",
  "./js/avventura/scene/giardino.js",
  "./js/avventura/scene/robot.js",
  "./js/avventura/scene/bolle.js",
  "./js/avventura/scene/mercato.js",
  "./js/avventura/scene/labirinto.js",
  "./js/avventura/scene/astronave.js",
  "./js/avventura/scene/officina.js",
  "./js/avventura/scene/eco.js",
  "./js/avventura/scene/proiettore.js",
  "./js/avventura/scene/archetipi.js",
  "./js/avventura/attivita.js",
  "./js/avventura/giochi/corsa.js",
  "./js/avventura/giochi/pesca.js",
  "./js/avventura/giochi/giardino.js",
  "./js/avventura/giochi/robot.js",
  "./js/avventura/giochi/bolle.js",
  "./js/avventura/giochi/mercato.js",
  "./js/avventura/giochi/labirinto.js",
  "./js/avventura/giochi/astronave.js",
  "./js/avventura/giochi/officina.js",
  "./js/avventura/giochi/fotogramma.js",
  "./js/avventura/ui.js",
  "./js/avventura/avventura.js",
  "./js/avventura/percorso.js",
  "./illustrations/parole/manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  ...ILLUSTRATIONS
];

/* I clip audio non cambiano mai per una data versione: si servono subito
   dalla cache e si scaricano solo la prima volta. */
function isAudio(url) {
  return /\/audio\/.*\.mp3$/.test(new URL(url).pathname);
}

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(async cache => {
      await cache.addAll(ASSETS);
      // Le schede delle parole sono tante ma leggere: si prova a metterle
      // in cache una per una, senza far fallire l'installazione se una manca.
      try {
        const res = await fetch("./illustrations/parole/manifest.json");
        if (res.ok) {
          const m = await res.json();
          const cards = (m.items || []).map(x => "./" + x.file);
          await Promise.all(cards.map(c => cache.add(c).catch(() => {})));
        }
      } catch (e) { /* la cache lazy coprirà le schede al primo uso */ }
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => /^sillabe-v[0-9]/.test(k) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Rete prima, cache come riserva: l'app resta usabile anche offline.
   I clip audio invece sono immutabili: prima la cache, così il secondo
   ascolto è istantaneo e non consuma rete. */
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope)) return;

  if (isAudio(req.url)) {
    event.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        if (!res.ok || res.status === 206) return res;
        const copy = res.clone();
        caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
        return res;
      }))
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then(res => {
        if (!res.ok || res.status === 206) return res;
        const copy = res.clone();
        caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || (req.mode === "navigate" ? caches.match("./index.html") : Response.error())))
  );
});

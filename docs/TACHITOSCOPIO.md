# Tachitoscopio — obiettivi e criteri didattici

## Ruolo nell'app

Il Tachitoscopio è un percorso autonomo dalla home, non un accessorio della
tastiera o dei livelli «Scrivi». Allena l'attenzione alla forma visiva, il
riconoscimento di parole e la costruzione di associazioni fra grafia, suono,
significato e immagine.

La prima implementazione usa il repertorio già illustrato dell'app:

- **Parole**: esposizione, riconoscimento fra alternative, richiamo scritto,
  associazione immagine → parola e ricostruzione con le parti della parola.
- **Sillabe**: esposizione, riconoscimento e richiamo scritto; l'immagine
  identifica la parola-guida che contiene la sillaba.
- **Lettere**: esposizione, riconoscimento e richiamo scritto. Ogni lettera
  è presentata nel contesto iniziale di una parola illustrata; per grafemi
  come C e G il contesto è essenziale per ascoltare il suono corretto.

Le immagini sono illustrazioni originali del repertorio, con una parola-guida
esplicita. Costituiscono un supporto visivo ispirato alla presentazione
multimodale della CAA; non sono pittogrammi di un sistema CAA standard e non
sostituiscono una tabella o un sistema comunicativo personalizzato.

## Struttura dell'attività

1. L'adulto o il bambino sceglie il tipo di stimolo e l'attività. Tre
   configurazioni iniziali («Lessico illustrato», «Riconoscimento senza
   immagine», «Lettere e sillabe») restano salvate sul dispositivo e si possono
   sempre modificare o ripristinare.
2. Un prompt statico orienta l'attenzione; si può scegliere se l'immagine
   associata appare prima, dopo, resta visibile o non viene mostrata.
3. Lo stimolo compare per 300 ms, 600 ms, 1 o 2 secondi, oppure resta visibile
   finché l'utente non decide di proseguire. L'esposizione manuale è
   l'impostazione iniziale.
4. La risposta non ha un timer. Si può rivedere lo stimolo, ascoltare la parola,
   saltare la prova, riprovare o terminare la sessione.
5. Il riepilogo è descrittivo e non diagnostico; distingue risposte autonome,
   con aiuto, dopo un nuovo tentativo e prove saltate, senza misurare la velocità.
6. Le schermate non richiedono di scorrere: si adattano alla finestra
   compattando prima spazi e controlli, così il bambino raggiunge i pulsanti
   senza dover trascinare.

Non ci sono lampeggi, maschere animate, penalità per la lentezza o incremento
automatico della velocità. La velocità modifica solo il tempo di esposizione,
non il tempo concesso per rispondere. Il movimento rispetta la preferenza di
movimento ridotto dell'app.

## Fondamento e limiti delle evidenze

- Lorusso, Facoetti, Toraldo & Molteni (2005), *Tachistoscopic treatment of
  dyslexia changes the distribution of visual-spatial attention*,
  **Brain and Cognition**, 57(2), 135–142.
  [doi:10.1016/j.bandc.2004.08.057](https://doi.org/10.1016/j.bandc.2004.08.057).
  È uno studio su uno specifico trattamento e su attenzione visuo-spaziale:
  non dimostra che brevi flash isolati insegnino parole o siano un trattamento
  per la dislessia. Per questo il modulo è presentato come esercizio didattico,
  non come terapia.
- Share (1995), *Phonological recoding and self-teaching: sine qua non of
  reading acquisition*, **Cognition**, 55(2), 151–218.
  [doi:10.1016/0010-0277(94)00645-2](https://doi.org/10.1016/0010-0277(94)00645-2).
  Motiva l'accostamento fra forma scritta, decodifica e recupero attivo:
  l'esposizione breve non deve sostituire la lettura, la segmentazione o il
  richiamo.
- Mandak, Light & Boyle (2018), *The effects of literacy interventions on
  single-word reading for individuals who use aided AAC: a systematic review*,
  **Augmentative and Alternative Communication**, 34(3), 206–218.
  [doi:10.1080/07434618.2018.1470668](https://doi.org/10.1080/07434618.2018.1470668).
  La CAA è un supporto alla partecipazione e al linguaggio, non una semplice
  associazione immagine-parola. Il prompt va mantenuto leggibile, coerente e
  facoltativo, senza limitare le risposte alla sola scelta per immagini.
- Nation (2008), *Orthographic Learning, Phonological Recoding, and
  Self-Teaching*, in **Advances in Child Development and Behavior**.
  [doi:10.1016/S0065-2407(08)00002-5](https://doi.org/10.1016/S0065-2407(08)00002-5).
  Sostiene una progressione che collega riconoscimento visivo e conoscenze
  fonologiche, anziché allenare solo la familiarità percettiva.

Questi riferimenti orientano il design, ma non costituiscono una validazione
clinica o didattica di questa specifica implementazione. Prima di attribuirle
efficacia didattica servono revisione di docenti/specialisti e prove con utenti.

## Prossimi passi per la validazione

- Ampliare e revisionare il lessico, verificando familiarità, lunghezza,
  complessità ortografica e qualità delle immagini. La revisione del modello LLM
  è in [REVISIONE_DIDATTICA.md](REVISIONE_DIDATTICA.md): dichiara che il
  repertorio delle lettere è ancora parziale e che C e G coprono solo i suoni duri.
- Consentire agli insegnanti di comporre insiemi mirati di lettere, sillabe e
  parole e di stabilire quando usare o sfumare il prompt.
- Verificare i prompt con persone che usano CAA: significato univoco,
  etichetta testuale, coerenza con il loro vocabolario e personalizzazione.
- Testare tastiera, touch, screen reader, contrasto, ingrandimento, pausa e
  ripresa; verificare che una risposta corretta non dipenda dal colore.

# Sillabe in Gioco — Piano per la prossima versione

**Baseline:** codice del tag `v2.12.7`. **Obiettivo:** consolidare il
Tachitoscopio come percorso didattico autonomo e migliorare l’accesso e
l’affidabilità dei percorsi principali. Versione proposta: `2.13.0` se include
i nuovi strumenti per docenti; una patch `2.12.8` può anticipare le correzioni.

> **Stato al rilascio `2.13.0`:** realizzati i due interventi P0 (tempi, comandi,
> focus, zoom), le impostazioni riutilizzabili e la revisione LLM di lessico e
> prompt. Restano da fare le prove con docenti, bambini e persone che usano la
> CAA, il collaudo manuale con VoiceOver e il controllo offline su dispositivo.
> Gli esiti della revisione sono in [REVISIONE_DIDATTICA.md](REVISIONE_DIDATTICA.md).

Il [dossier precedente](improvement-plan/README.md) resta il riferimento per
gli audit storici. Lo slider di «Scrivi» ha già un controllo di regressione
positivo sulla baseline: va ricollaudato, senza riproporlo come difetto aperto.

## Priorità e criteri di accettazione

| Priorità | Intervento | Come verificare che sia pronto |
| --- | --- | --- |
| P0 | **Rendere prevedibile il Tachitoscopio.** Separare osservazione, risposta e feedback. Avviare ogni esposizione su richiesta, proporre il tempo manuale come impostazione iniziale e lasciare la risposta senza scadenza. Rendere espliciti «Rivedi», «Salta» e «Termina». | Rivedere riapre la stessa prova; saltare non conta come errore; uscire annulla il timer e interrompe la voce; ritornare alla sezione non mostra una prova rimasta in sospeso. Eseguire tutti e quattro i tipi di attività con tastiera e touch. |
| P0 | **Migliorare accessibilità e navigazione.** Rimuovere il blocco dello zoom web; ripristinare il focus al comando di apertura quando si chiude un dialogo o si torna dal Tachitoscopio. Verificare che consegne, cambi di fase ed esiti siano leggibili e annunciati. | Completare «Scrivi», aprire e chiudere Impostazioni e svolgere una sessione del Tachitoscopio solo con tastiera; ripetere su Safari con VoiceOver e su telefono, al 200% e a 320 CSS px. Nessun comando essenziale irraggiungibile e nessuna risposta affidata al solo colore. |
| P1 | **Curare lessico e prompt visivi.** Partire dalle parole illustrate già disponibili, raggruppandole per familiarità e complessità. Controllare che ogni sillaba sia un segmento valido e che le lettere abbiano una parola-guida foneticamente coerente. | Un docente verifica le coppie immagine–parola, i suoni iniziali e i distrattori. Nell’attività immagine–parola il testo a schermo non anticipa la soluzione; la modalità assistita dichiara gli eventuali aiuti. Le consegne mantengono lo stesso simbolo e la stessa etichetta per la stessa azione. |
| P1 | **Offrire impostazioni riutilizzabili ai docenti.** Introdurre tre configurazioni iniziali: «Lessico illustrato», «Riconoscimento senza immagine» e «Lettere e sillabe». Salvare localmente l’ultima configurazione, con ripristino dei valori iniziali. | Ogni configurazione è modificabile prima della prova; la scelta sopravvive alla riapertura, anche offline. Il riepilogo distingue risposte corrette al primo tentativo, risposte con aiuto e prove saltate, senza punteggi di velocità. |
| P1 | **Verificare aggiornamento e uso offline.** Collaudare il passaggio dalla `v2.12.7` alla build candidata e la riapertura senza rete. | Progressi esistenti conservati; home, «Scrivi» e Tachitoscopio utilizzabili offline con le risorse dichiarate disponibili. Verificare anche la riapertura della PWA dopo l’aggiornamento della cache e la presenza degli allegati e del manifesto aggiornamenti nella release. |
| P2 | **Rivedere dipendenze e privacy.** Ripetere l’inventario degli avvisi sulla baseline corrente, distinguere dipendenze distribuite e strumenti di build; riallineare l’informativa a ciò che viene salvato o trasmesso. | Per ogni avviso rilevante: ambito, priorità e azione documentati. Verificare l’informativa contro la build candidata, compresi salvataggi locali e controllo aggiornamenti. |

## Ordine di lavoro

1. **Consolidamento:** verificare i flussi attuali, correggere tempi, focus e
   zoom, quindi aggiungere controlli mirati per ripetizione, uscita e timer.
2. **Didattica:** far rivedere il lessico e i prompt a docenti e, dove
   possibile, a persone che usano la Comunicazione Aumentativa e Alternativa
   (CAA). Provare un set breve e osservare se consegne e immagini si capiscono
   senza spiegazioni aggiuntive. Applicare gli esiti prima di ampliare il set.
3. **Rilascio:** eseguire `npm test` sulla build candidata, affiancare le prove
   manuali di accessibilità e verificare il percorso di aggiornamento dalla
   versione precedente. Se emergono blocchi sui flussi principali, risolverli
   prima di pubblicare.

Le illustrazioni funzionano come supporti al significato; la validazione
didattica del percorso resta distinta dal collaudo tecnico. Riferimenti e limiti
sono descritti in [Tachitoscopio — obiettivi e criteri didattici](TACHITOSCOPIO.md).
Rimandare a una tornata successiva la creazione di repertori personalizzati e
l’adattamento automatico della velocità: prima serve verificare che i controlli
manuali rispondano alle esigenze di chi usa la sezione.

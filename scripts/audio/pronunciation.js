/**
 * Correzioni di pronuncia per la voce sintetica.
 *
 * La voce di sistema legge il testo senza contesto: alcune sillabe, scritte
 * così come compaiono nella frase, le legge come sigle (lettera per lettera)
 * o con la vocale sbagliata. La tabella qui sotto associa a ogni token la
 * forma grafemica da *pronunciare* (non quella mostrata a schermo: i testi
 * dell'app non cambiano).
 *
 * Regola: `spoken` deve produrre la stessa sillaba del token, non un'altra.
 *  - forme con "c"/"g" dolci si tengono dolci (ci, gia, ge, ...);
 *  - le forme accentate servono solo se la voce sbaglia la vocale;
 *  - mai sostituire con forme che cambiano il suono (es. "gi" -> "ghi"
 *    cambierebbe /dʒi/ in /gi/: sbagliato).
 *
 * NOTA — i fonemi delle singole lettere non stanno più qui.
 * Fino alla 2.3.1 una tabella `LETTER_PHONEMES` indicava, per ogni lettera,
 * quale parola della voce ritagliare e come rallentarne il fonema. Era una
 * soluzione di ripiego: il suono veniva *estratto* dalla voce sintetica, con
 * finestre misurate a mano che andavano rimisurate a ogni cambio di voce.
 * Ora le lettere usano registrazioni fonetiche vere, in audio/fonemi/, e la
 * logica sta in js/fonemi.js (motore grafema→fonema + gestore audio). Questo
 * file riguarda solo sillabe, parole e frasi lette dalla voce.
 */
const OVERRIDES = {};

/* Parole che la voce legge dalla grafia con la consonante sbagliata o in
   modo poco chiaro: si chiede direttamente la forma IPA, così il suono è
   quello del lessico. «zuppa» e «zucchero» hanno la Z sorda /ts/ (espeak-ng
   dalla grafia dà /dz/); «gli» da solo si chiede /ʎi/ con la i piena. */
const IPA_PAROLE = {
  "zuppa": "tsˈuppa",
  "zucchero": "tsˈukkero",
  "gli": "ʎˈi"
};

/* sillabe accentate: servono a evitare che la voce chiuda la vocale */
const ACCENTS = {
  "ché": "ché",
  "perché": "perché",
  "poiché": "poiché",
  "pà": "pà"
};

module.exports = { OVERRIDES, ACCENTS, IPA_PAROLE };

# Android — APK firmato per la distribuzione

L'app Android è una **TWA** (Trusted Web Activity): apre a schermo intero la PWA
pubblicata su GitHub Pages (<https://maestrolivio.github.io/SillabeInGioco/>),
con le stesse funzioni e lo stesso service worker. L'APK è un guscio nativo
sottile: non duplica i contenuti e non ha bisogno del Play Store, di root o di
ADB per essere installato.

```
android/
├── app/build.gradle          firma, versionCode, firma v1+v2+v3
├── app/src/main/             manifest TWA, icone, temi
├── assetlinks.json           impronta pubblica della chiave (da pubblicare sul sito)
└── gradle/wrapper/           Gradle 8.13 bloccato
```

---

## 1. La chiave di firma

La chiave **non sta nel repository** e non viene mai allegata alle release.
Il percorso predefinito è:

```
~/.sillabe-in-gioco/android/release.jks
~/.sillabe-in-gioco/android/credentials.env   (permessi 600)
```

Per crearla, una volta sola:

```bash
npm run android:keys
```

Cosa fa `scripts/android/keystore.js`:

- se la keystore non esiste la genera con **RSA 4096 bit** (ben oltre il minimo
  di 2048), algoritmo `SHA256withRSA`, validità **10.000 giorni** (~27 anni);
- sceglie una password casuale di 32 caratteri e la scrive in
  `credentials.env` con permessi `600`;
- aggiorna `android/assetlinks.json` con l'impronta SHA-256 del certificato.

Se la keystore esiste già viene **riusata**: la stessa chiave firma tutte le
versioni future. Rigenerarla renderebbe impossibile aggiornare un'app già
installata.

### Variabili d'ambiente

| Variabile | Obbligatoria | Significato |
|---|---|---|
| `ANDROID_KEYSTORE_PATH` | no (default `~/.sillabe-in-gioco/android/release.jks`) | file `.jks` |
| `ANDROID_KEYSTORE_PASSWORD` | **sì** | password della keystore |
| `ANDROID_KEY_ALIAS` | no (default `sillabe`) | alias della chiave |
| `ANDROID_KEY_PASSWORD` | no (default = password keystore) | password della chiave |

Lo script di build legge prima l'ambiente e, se manca qualcosa, il file
`credentials.env` accanto alla chiave.

### Backup (obbligatorio)

Senza la chiave non si possono più pubblicare aggiornamenti dell'app già
installata: Android rifiuta un APK firmato con un certificato diverso. Fai il
backup **subito dopo** la creazione e conservane almeno due copie in luoghi
diversi (disco esterno + password manager/cloud cifrato).

```bash
# archivio cifrato con la sola chiave e le credenziali
cd ~/.sillabe-in-gioco
tar -czf - android/release.jks android/credentials.env \
  | openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt \
      -out ~/sillabe-android-key-$(date +%Y%m%d).tar.enc
```

Annota a parte la password dell'archivio (nel password manager, non nello stesso
supporto dell'archivio). Verifica che l'archivio si apra:

```bash
openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 \
  -in ~/sillabe-android-key-YYYYMMDD.tar.enc | tar -tzf -
```

Conserva anche l'impronta del certificato: serve a riconoscere la chiave giusta
in caso di ripristino.

```bash
npm run android:keys -- --fingerprint
# B9:5F:...:FC:05
```

### Ripristino

```bash
mkdir -p ~/.sillabe-in-gioco
openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 \
  -in sillabe-android-key-YYYYMMDD.tar.enc | tar -xzf - -C ~/.sillabe-in-gioco
chmod 600 ~/.sillabe-in-gioco/android/credentials.env
npm run android:keys -- --print    # deve combaciare con l'impronta salvata
```

Se l'impronta non combacia, **fermati**: un APK firmato con un'altra chiave non
aggiorna l'app installata. L'unica via è chiedere agli utenti di disinstallare e
reinstallare, oppure cambiare `applicationId`.

---

## 2. Build e verifica

```bash
npm run build:android     # icone + APK release firmato + verifica
npm run test:android      # verifica l'APK in dist/
```

`scripts/android/build.js`:

1. crea la keystore se manca (mai una build non firmata);
2. sincronizza `android/assetlinks.json` con l'impronta corrente;
3. esegue `./gradlew :app:assembleRelease` con le credenziali dall'ambiente;
4. copia l'APK in `dist/SillabeInGioco-Android-<versione>.apk`;
5. scrive `...apk.sha256`;
6. esegue la verifica completa e **esce con errore se qualcosa non torna**.

La verifica (`scripts/android/verify-apk.js`) controlla:

- allineamento a 4 byte con `zipalign -c`;
- **firma v1 (JAR), v2 e v3** con `apksigner verify --verbose`
  (`--min-sdk-version 23`: con minSdk 24 apksigner salterebbe la verifica v1);
- certificato SHA-256 identico a quello pubblicato in `assetlinks.json`;
- `package` = `it.sillabeingioco.twa`, `versionName` = `package.json`,
  `versionCode` = `major*10000 + minor*100 + patch`;
- manifest **non** `debuggable`.

Gradle blocca comunque la build release se chiave o password mancano
(`checkReleaseSigning`), quindi non è possibile produrre per distrazione un APK
firmato con la chiave di debug.

Requisiti locali: JDK 17+, Android SDK (`ANDROID_HOME`) con
`platforms;android-36` e `build-tools;36.0.0`.

---

## 3. Installazione sui dispositivi

L'APK è firmato e installabile direttamente:

1. scarica `SillabeInGioco-Android-<versione>.apk` dalla pagina delle release;
2. sul dispositivo consenti l'installazione da quella fonte
   (*Impostazioni → App → Accesso speciale → Installa app sconosciute*);
3. apri il file e conferma.

Non servono root, ADB, Play Store o certificati a pagamento. Gli aggiornamenti
successivi si installano sopra la versione esistente perché la chiave è la
stessa.

---

## 4. Digital Asset Links

Per nascondere la barra degli indirizzi, Chrome verifica che **l'origine** del
sito dichiari l'app. L'origine di `https://maestrolivio.github.io/SillabeInGioco/`
è `https://maestrolivio.github.io`, quindi il file deve rispondere alla radice
del dominio, non sotto il sottopercorso:

```
https://maestrolivio.github.io/.well-known/assetlinks.json
```

Su GitHub Pages un sito di progetto non può servire la radice del dominio: il
file vive nel repository del sito utente
[`MaestroLivio/maestrolivio.github.io`](https://github.com/MaestroLivio/maestrolivio.github.io),
in `.well-known/assetlinks.json`. La copia in `android/assetlinks.json` è la
sorgente: quando cambia la chiave va aggiornato **anche** il file del sito utente
(per esempio con `gh api --method PUT .../contents/.well-known/assetlinks.json`).
`scripts/package-web.js` ne lascia una copia anche in
`dist/web/.well-known/assetlinks.json`, utile se un giorno l'app passerà a un
dominio dedicato.

Controllo dopo il deploy:

```bash
curl -s https://maestrolivio.github.io/.well-known/assetlinks.json
curl -s "https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://maestrolivio.github.io/&relation=delegate_permission/common.handle_all_urls"
```

Se il file non è raggiungibile l'app funziona lo stesso, ma mostra la barra del
browser. `assetlinks.json` contiene solo dati pubblici (package e impronta del
certificato): può stare in git.

---

## 5. Pubblicazione automatica

`.github/workflows/build.yml` ha il job `android`, eseguito solo su tag `v*` o
avvio manuale. Il job:

1. decodifica la keystore dal secret `ANDROID_KEYSTORE_BASE64`;
2. compila e firma con `npm run build:android`;
3. verifica firma, allineamento e identità;
4. carica **solo** l'APK verificato e il suo `.sha256` nell'artefatto;
5. la release GitHub parte solo se il job è verde (`release.needs` include
   `android`).

Quindi nella release non può finire un APK non firmato: se i secret mancano il
job fallisce e la release non viene pubblicata.

### Secret da impostare (una volta)

Con `gh` (codifica la keystore in base64):

```bash
# macOS
base64 -i ~/.sillabe-in-gioco/android/release.jks | tr -d '\n' > /tmp/ks.b64
# Linux
base64 -w0 ~/.sillabe-in-gioco/android/release.jks > /tmp/ks.b64

gh secret set ANDROID_KEYSTORE_BASE64 < /tmp/ks.b64
rm /tmp/ks.b64

# le password si leggono da credentials.env
set -a; . ~/.sillabe-in-gioco/android/credentials.env; set +a
printf '%s' "$ANDROID_KEYSTORE_PASSWORD" | gh secret set ANDROID_KEYSTORE_PASSWORD
printf '%s' "$ANDROID_KEY_ALIAS"      | gh secret set ANDROID_KEY_ALIAS
printf '%s' "$ANDROID_KEY_PASSWORD"   | gh secret set ANDROID_KEY_PASSWORD
```

I secret sono cifrati e non compaiono nei log. Non committare mai `.jks`,
`credentials.env` o le password: `.gitignore` esclude `*.jks`, `*.keystore` e
`android/keystore/`.

Per controllare i secret presenti (senza leggerne il valore):

```bash
gh secret list
```

---

## 6. Versioni e aggiornamenti

`versionName` e `versionCode` derivano da `package.json`. Con `npm version patch`
crescono entrambi e Android accetta l'aggiornamento. Non riusare mai un
`versionCode` già pubblicato per la stessa app.

# Chidiya Udd 3D: Website + Android + iOS app

Is project mein koi ad nahi hai, aur app koi data collect nahi karti.

- `www/`: game ka code (offline chalta hai: three.js aur fonts andar hi hain), saath mein `privacy.html`
- `.github/workflows/`: GitHub par free cloud build (Android APK/AAB, website, iOS check)
- `capacitor.config.json`: app ka naam (`appName`) aur ID (`appId`)

## Game modes

- **Akele khelo:** aap vs Dadi, Chintu, Pinky (computer). 3 lives, best score save hota hai.
- **Dosto ke saath:** ek hi phone/tablet par 2–4 log. Har khiladi ka apna rangeen Hold button screen ke kone mein, uski taraf ghooma hua. Sab ki 3 lives; jo aakhir tak bacha wo jeeta. Laptop par keys: P1 = A, P2 = L, P3 = Q, P4 = P.

## Roz ka kaam

1. `www/index.html` mein badlav karo (naye words `FLY` aur `NOFLY` lists mein).
2. VS Code mein: Source Control → message likho → **Commit** → **Sync Changes**.
3. GitHub **Actions** mein website aur naya APK apne aap ban jaate hain.

Naya test APK install karne se pehle phone se purani app uninstall karo (har test build ki signature alag hoti hai).

## Icon aur splash screen

- Source images: `assets/` (icon-only.png, icon-foreground.png, icon-background.png, splash.png)
- Har size mein bani files: `resources/`. `scripts/patch-native.js` inhe har build mein app mein daal deta hai.
- Naya icon banana ho to `assets/` ki images badlo, phir: `npx @capacitor/assets generate --android --ios`, aur bani files `resources/` mein copy karo.

## Version number

`package.json` ka `version` app ka versionName hai (jaise 1.0.0). versionCode GitHub ka run number hai, isliye har build mein apne aap badhta hai, jaisa Play Store maangta hai.

## Website

`https://developerbn123-coder.github.io/chidiya-udd-app/`
Privacy policy: `https://developerbn123-coder.github.io/chidiya-udd-app/privacy.html`

## Apne computer par Android app chalana (optional)

Node.js 22+ aur Android Studio install karo, phone mein USB debugging on karo, phir:
```bash
npm install
npm run add:android      # sirf pehli baar
npx cap run android
```
Baad mein: `npm run sync` phir `npx cap run android`.

## Play Store ke liye signed file (.aab)

1. Signing key banao (ek hi baar; file aur password surakshit rakho, kho gaye to app update nahi kar paoge). Windows PowerShell:
   ```powershell
   & "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -genkey -v -keystore release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias chidiya
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("release.jks")) | Set-Content release.b64
   ```
   `release.jks` GitHub par nahi jaati (`.gitignore` rokta hai).
2. GitHub repo → **Settings → Secrets and variables → Actions** mein 4 secrets:
   `KEYSTORE_BASE64` (release.b64 ka poora text), `KEYSTORE_PASSWORD`, `KEY_ALIAS` (`chidiya`), `KEY_PASSWORD`
3. **Actions → Android app → Run workflow**. Artifacts mein `app-release.aab` milegi.
4. Har naye update se pehle `npm run add:android` se bane `android/app/build.gradle` mein, ya workflow ke andar, `versionCode` badhana hoga.

Play Console mein:
- *Ads:* "No, my app does not contain ads"
- *Data safety:* "No data collected or shared"
- *Privacy policy URL:* upar wala privacy.html link
- Naye personal account par pehle 12+ testers ke saath 14 din closed testing

## iPhone app

Mac + Xcode chahiye:
```bash
npm install
npm run add:ios      # sirf pehli baar; baad mein: npm run sync
npm run open:ios
```
Xcode mein Signing & Capabilities → apni Apple Developer Team → Product → Archive → App Store Connect par upload.

# Chidiya Udd 3D: Website + Android + iOS app

Is folder mein poora app project ready hai:

- `www/`: game ka website version (offline chalta hai: three.js aur fonts andar hi hain), `privacy.html` aur `app-ads.txt` ke saath
- Android aur iOS ke native projects ek command se bante hain (`npm run add:android`, `npm run add:ios`), aur AdMob App ID khud lag jaati hai. GitHub workflow yeh apne aap karta hai.
- `ads.config.json`: **saare ad IDs ek hi jagah**. Sirf yeh file badalni hai.
- `scripts/patch-native.js`: `ads.config.json` ke IDs ko game, Android aur iOS mein daal deta hai
- `.github/workflows/`: GitHub par free cloud build (Android APK/AAB, website, iOS check)

Abhi saare ad IDs **Google ke test IDs** hain, taaki testing mein "Test Ad" dikhe aur aapka AdMob account ban na ho. Release se pehle apne asli IDs daalne hain (Step 4).

---

## Kya-kya chahiye

| Cheez | Kis liye | Kharcha |
|---|---|---|
| GitHub account | Cloud build + free website | Free |
| Google AdMob account | Ads se kamai | Free |
| Google Play Console | Android app publish | $25, ek baar |
| Apple Developer Program | iPhone app publish | $99 har saal |
| Mac computer (Xcode ke saath) | iOS app banana aur upload karna | Apna Mac, ya Codemagic jaisi cloud Mac service |

---

## Step 1: Game ko browser mein live karo

Inmein se koi bhi ek tareeka:

**A. GitHub Pages (recommended, isi project se):**
1. github.com par naya repository banao, jaise `chidiya-udd` (Public).
2. Is folder ki saari files usmein upload karo (`node_modules` chhod kar). Website par "Add file → Upload files" se bhi ho jaata hai.
3. Repo ki **Settings → Pages → Source** mein **GitHub Actions** chuno.
4. **Actions** tab mein "Website (GitHub Pages)" chalega. 1-2 minute baad game live: `https://AAPKA-USERNAME.github.io/chidiya-udd/`
5. Privacy policy ka link: `https://AAPKA-USERNAME.github.io/chidiya-udd/privacy.html` (Play Store aur App Store dono maangte hain).

**B. Netlify Drop (sabse aasaan, 1 minute):** app.netlify.com/drop kholo aur `www` folder ko drag karke chhod do. Turant ek live link mil jaata hai.

**C. Claude artifact:** jo game page maine banaya hai, uske page par **Share** se public link bana sakte ho.

---

## Step 2: Android APK banao (computer par kuch install kiye bina)

1. Step 1-A wala GitHub repo hi use karo. Files upload hote hi **Actions → "Android app"** apne aap chalega (ya "Run workflow" dabao).
2. ~5-8 minute baad us run ke neeche **Artifacts** mein `chidiya-udd-android` download karo.
3. Usmein `app-debug.apk` hai. Ise phone par bhejo aur install karo ("Install unknown apps" allow karna padega). Test ads dikhenge.

**Apne computer par (optional):** Node.js 22+ aur Android Studio install karo, phir:
```bash
npm install
npm run add:android      # sirf pehli baar
npm run open:android     # Android Studio khulega → Run ▶ dabao
```
Baad mein game badlo to `npm run sync` chalao.

---

## Step 3: App ka naam aur ID set karo (Play Store upload se PEHLE)

`capacitor.config.json` mein:
- `appId`: abhi `com.chidiyaudd.game` hai. Ise apna unique bana lo, jaise `com.aapkanaam.chidiyaudd`. **Play Store par upload ke baad yeh kabhi nahi badal sakta.**
- `appName`: phone par dikhne wala naam.

Yeh pehla build banane se pehle kar lo. Agar `android` ya `ios` folder pehle ban chuka hai, to use delete karke `npm run add:android` / `npm run add:ios` dobara chalao.

App icon aur splash screen ke liye: ek 1024×1024 PNG banao, phir `npx @capacitor/assets generate` chalao (Capacitor Assets docs dekho).

---

## Step 4: AdMob se asli ads lagao (kamai yahin se hogi)

1. admob.google.com par account banao, payment details aur PAN/tax info bharo.
2. **Apps → Add app** do baar karo: ek **Android**, ek **iOS**. Har app ki **App ID** milegi (`~` wali, jaise `ca-app-pub-123...~456...`).
3. Har app mein 3 **ad units** banao: **Banner**, **Interstitial**, **Rewarded**. Har ek ki Unit ID (`/` wali) milegi.
4. `ads.config.json` mein saare IDs daalo aur `"testing": false` karo.
5. `npm run sync` chalao (ya GitHub par commit karo, workflow khud karega).
6. **app-ads.txt:** `www/app-ads.txt` mein `pub-0000000000000000` ki jagah apna publisher ID daalo (AdMob → Settings mein milta hai). Yeh file aapki developer website ke **root** par honi chahiye, jaise `https://aapkisite.com/app-ads.txt`. GitHub Pages ke liye repo ka naam `AAPKA-USERNAME.github.io` rakho, tab root par aayegi. Wahi website Play Store listing mein "Website" ke roop mein daalo.

**Dhyan rakho:** apne hi ads par kabhi click mat karna, account ban ho sakta hai. Apne phone par test karte waqt `testing: true` rakho.

Ads game mein kahan dikhte hain:
- **Banner:** neeche hamesha
- **Interstitial:** har 3rd "Play again" par (`interstitialEveryNGames` se badlo)
- **Rewarded:** game over par "Extra life (watch ad)", ek game mein ek baar

---

## Step 5: Google Play Store par publish

1. **Signing key banao** (ek hi baar; is file aur password ko surakshit rakho, kho gayi to app update nahi kar paoge):
   ```bash
   keytool -genkey -v -keystore release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias chidiya
   base64 -w0 release.jks > release.b64      # Mac par: base64 -i release.jks > release.b64
   ```
2. GitHub repo → **Settings → Secrets and variables → Actions** mein 4 secrets daalo:
   `KEYSTORE_BASE64` (release.b64 ka poora text), `KEYSTORE_PASSWORD`, `KEY_ALIAS` (`chidiya`), `KEY_PASSWORD`
3. Workflow dobara chalao. Artifacts mein `app-release.aab` milega.
4. play.google.com/console mein app banao, **Production** (ya pehle Internal testing) mein `.aab` upload karo.
5. Store listing bharo: naam, description, screenshots, 512×512 icon, 1024×500 feature graphic, privacy policy URL.
6. **App content** section:
   - *Ads:* "Yes, contains ads"
   - *Data safety:* Advertising ID, device ya other IDs, app interactions, jo AdMob ke through ads ke liye share hote hain
   - *Target audience:* agar 13+ chuna to settings waise hi rakho. Agar **bachche (13 se kam)** bhi target karte ho, to `ads.config.json` mein `"childDirected": true` karo, privacy policy update karo, aur Google ki **Families policy** follow karo.
   - Content rating questionnaire bharo
7. Naye personal developer accounts ko production se pehle **closed testing** karni padti hai (Play Console batayega kitne testers aur kitne din).
8. Har naye update ke liye `android/app/build.gradle` mein `versionCode` 1 badhao (aur `versionName` jaise "1.0.1").

---

## Step 6: iPhone (App Store) par publish

iOS app sirf **Mac + Xcode** se upload hota hai.

1. Mac par: Node.js 22+ aur Xcode (App Store se) install karo.
2. Is folder mein:
   ```bash
   npm install
   npm run add:ios      # sirf pehli baar; baad mein: npm run sync
   npm run open:ios
   ```
3. Xcode mein **App** target → **Signing & Capabilities** → apni Apple Developer **Team** chuno. Bundle Identifier wahi rakho jo `appId` hai.
4. Phone USB se lagao aur ▶ Run karke test karo. Pehli baar "Allow tracking?" ka popup aayega, yeh sahi hai.
5. **Product → Archive → Distribute App → App Store Connect** se upload karo.
6. appstoreconnect.apple.com par listing, screenshots, privacy policy URL aur **App Privacy** (Identifiers, Usage Data, Advertising ke liye, tracking: Yes) bharo, phir Review ke liye bhejo.

Mac nahi hai? Codemagic jaise cloud Mac services Capacitor apps ko build karke App Store par upload kar deti hain. Apple Developer account phir bhi chahiye. `.github/workflows/ios-check.yml` sirf check karta hai ki iOS app compile hota hai.

---

## Game mein badlav karna

- Game ka code: `www/index.html`. Naye words `FLY` (udne wale) aur `NOFLY` (na udne wale) lists mein add karo.
- Badlav ke baad `npm run sync` chalao. GitHub par commit karoge to website aur APK dono khud update ho jaayenge.

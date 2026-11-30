#!/usr/bin/env node
// Copies ads.config.json into the game and the native projects.
// Safe to run any number of times. Run after `npx cap add ...` and after `npx cap sync`.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'ads.config.json'), 'utf8'));
const done = [];

// 1. Game side: www/ads-config.js (read by index.html)
const js = '// Generated from ads.config.json by scripts/patch-native.js. Edit that file, not this one.\n' +
  'window.AD_CONFIG = ' + JSON.stringify({
    testing: cfg.testing,
    interstitialEveryNGames: cfg.interstitialEveryNGames,
    childDirected: !!cfg.childDirected,
    maxAdContentRating: cfg.maxAdContentRating || 'General',
    android: { banner: cfg.android.banner, interstitial: cfg.android.interstitial, rewarded: cfg.android.rewarded },
    ios: { banner: cfg.ios.banner, interstitial: cfg.ios.interstitial, rewarded: cfg.ios.rewarded }
  }, null, 2) + ';\n';
for (const dir of ['www', 'android/app/src/main/assets/public', 'ios/App/App/public']) {
  const d = path.join(root, dir);
  if (fs.existsSync(d)) { fs.writeFileSync(path.join(d, 'ads-config.js'), js); done.push(dir + '/ads-config.js'); }
}

// 2. Android: AdMob App ID in AndroidManifest.xml
const manifest = path.join(root, 'android/app/src/main/AndroidManifest.xml');
if (fs.existsSync(manifest)) {
  let x = fs.readFileSync(manifest, 'utf8');
  const tag = `<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${cfg.android.appId}"/>`;
  if (/com\.google\.android\.gms\.ads\.APPLICATION_ID/.test(x)) {
    x = x.replace(/<meta-data\s+android:name="com\.google\.android\.gms\.ads\.APPLICATION_ID"[^>]*\/>/, tag);
  } else {
    x = x.replace(/<\/application>/, `    ${tag}\n    </application>`);
  }
  fs.writeFileSync(manifest, x);
  done.push('AndroidManifest.xml (AdMob App ID)');
}

// 3. iOS: Info.plist keys
const plist = path.join(root, 'ios/App/App/Info.plist');
if (fs.existsSync(plist)) {
  let x = fs.readFileSync(plist, 'utf8');
  const setString = (key, val) => {
    const re = new RegExp(`<key>${key}</key>\\s*<string>[^<]*</string>`);
    const entry = `<key>${key}</key>\n\t<string>${val}</string>`;
    x = re.test(x) ? x.replace(re, entry) : x.replace(/<\/dict>\s*<\/plist>\s*$/, `\t${entry}\n</dict>\n</plist>\n`);
  };
  setString('GADApplicationIdentifier', cfg.ios.appId);
  setString('NSUserTrackingUsageDescription', cfg.trackingMessage);
  if (!/<key>SKAdNetworkItems<\/key>/.test(x)) {
    // Google's own SKAdNetwork ID. For the full partner list see:
    // https://developers.google.com/admob/ios/privacy/skadnetwork
    const sk = '\t<key>SKAdNetworkItems</key>\n\t<array>\n\t\t<dict>\n\t\t\t<key>SKAdNetworkIdentifier</key>\n\t\t\t<string>cstr6suwn9.skadnetwork</string>\n\t\t</dict>\n\t</array>\n';
    x = x.replace(/<\/dict>\s*<\/plist>\s*$/, `${sk}</dict>\n</plist>\n`);
  }
  fs.writeFileSync(plist, x);
  done.push('Info.plist (GADApplicationIdentifier, tracking text, SKAdNetwork)');
}

console.log('patch-native: ' + (done.length ? done.join(', ') : 'nothing to patch yet'));
if (cfg.testing) console.log('patch-native: TEST ads are on. Set "testing": false and use your own IDs before release.');

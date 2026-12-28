#!/usr/bin/env node
// Puts the Chidiya Udd icon + splash screen and the version number into the native projects.
// Safe to run any number of times. Run after `npx cap add ...` and after `npx cap sync`.
//   Icons/splash: resources/android/res -> android/app/src/main/res
//                 resources/ios         -> ios/App/App/Assets.xcassets
//   Version:      versionName / MARKETING_VERSION = "version" in package.json
//                 versionCode / CURRENT_PROJECT_VERSION = APP_VERSION_CODE env var (the GitHub workflows set it to the run number)
//   iOS signing:  DEVELOPMENT_TEAM = APPLE_TEAM_ID env var (set by the iOS workflow)
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const done = [];

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}

const androidRes = path.join(root, 'android/app/src/main/res');
const androidSrc = path.join(root, 'resources/android/res');
if (fs.existsSync(androidRes) && fs.existsSync(androidSrc)) { copyDir(androidSrc, androidRes); done.push('Android icon + splash'); }

const iosAssets = path.join(root, 'ios/App/App/Assets.xcassets');
const iosSrc = path.join(root, 'resources/ios');
if (fs.existsSync(iosAssets) && fs.existsSync(iosSrc)) { copyDir(iosSrc, iosAssets); done.push('iOS icon + splash'); }

const gradle = path.join(root, 'android/app/build.gradle');
if (fs.existsSync(gradle)) {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const code = parseInt(process.env.APP_VERSION_CODE || '', 10);
  let g = fs.readFileSync(gradle, 'utf8');
  if (code > 0) g = g.replace(/versionCode\s+\d+/, 'versionCode ' + code);
  g = g.replace(/versionName\s+"[^"]*"/, 'versionName "' + pkg.version + '"');
  fs.writeFileSync(gradle, g);
  done.push(`Android version ${pkg.version} (code ${code > 0 ? code : 'unchanged'})`);
}

const pbx = path.join(root, 'ios/App/App.xcodeproj/project.pbxproj');
if (fs.existsSync(pbx)) {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const code = parseInt(process.env.APP_VERSION_CODE || '', 10);
  const team = (process.env.APPLE_TEAM_ID || '').trim();
  let x = fs.readFileSync(pbx, 'utf8');
  x = x.replace(/MARKETING_VERSION = [^;]+;/g, 'MARKETING_VERSION = ' + pkg.version + ';');
  if (code > 0) x = x.replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, 'CURRENT_PROJECT_VERSION = ' + code + ';');
  // iPhone only: avoids the extra iPad screenshots App Store asks for (the game still opens on iPad).
  x = x.replace(/TARGETED_DEVICE_FAMILY = [^;]+;/g, 'TARGETED_DEVICE_FAMILY = 1;');
  if (team) {
    x = x.replace(/\n\s*DEVELOPMENT_TEAM = [^;]*;/g, '');
    x = x.replace(/(\n(\s*)CODE_SIGN_STYLE = Automatic;)/g, '$1\n$2DEVELOPMENT_TEAM = ' + team + ';');
  }
  fs.writeFileSync(pbx, x);
  done.push(`iOS version ${pkg.version} (build ${code > 0 ? code : 'unchanged'}${team ? ', team ' + team : ''})`);
}
const iosPlist = path.join(root, 'ios/App/App/Info.plist');
if (fs.existsSync(iosPlist)) {
  let x = fs.readFileSync(iosPlist, 'utf8');
  // The game uses no encryption beyond what iOS itself does, so App Store skips the export-compliance question.
  if (!/ITSAppUsesNonExemptEncryption/.test(x)) {
    x = x.replace(/<\/dict>\s*<\/plist>\s*$/, '\t<key>ITSAppUsesNonExemptEncryption</key>\n\t<false/>\n</dict>\n</plist>\n');
    fs.writeFileSync(iosPlist, x);
  }
  done.push('iOS Info.plist');
}

console.log('patch-native: ' + (done.length ? done.join(', ') : 'nothing to patch yet'));

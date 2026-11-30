#!/usr/bin/env node
// Puts the Chidiya Udd icon + splash screen and the version number into the native projects.
// Safe to run any number of times. Run after `npx cap add ...` and after `npx cap sync`.
//   Icons/splash: resources/android/res -> android/app/src/main/res
//                 resources/ios         -> ios/App/App/Assets.xcassets
//   Version:      versionName = "version" in package.json
//                 versionCode = APP_VERSION_CODE env var (the GitHub workflow sets it to the run number)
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

console.log('patch-native: ' + (done.length ? done.join(', ') : 'nothing to patch yet'));

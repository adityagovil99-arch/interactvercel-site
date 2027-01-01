import fs from 'node:fs';
import path from 'node:path';

const androidMain = path.join(process.cwd(), 'android', 'app', 'src', 'main');

// 1. Ensure INTERNET and POST_NOTIFICATIONS permissions in AndroidManifest.xml
const manifestPath = path.join(androidMain, 'AndroidManifest.xml');
let manifest = fs.readFileSync(manifestPath, 'utf8');
for (const perm of [
  'android.permission.INTERNET',
  'android.permission.POST_NOTIFICATIONS'
]) {
  if (!manifest.includes(perm)) {
    manifest = manifest.replace(
      '</manifest>',
      `    <uses-permission android:name="${perm}" />\n</manifest>`
    );
  }
}
fs.writeFileSync(manifestPath, manifest, 'utf8');
console.log('✓ Updated AndroidManifest.xml permissions');

// 2. Ensure app_name & title_activity_main match "InteractUp Team Portal"
const stringsPath = path.join(androidMain, 'res', 'values', 'strings.xml');
if (fs.existsSync(stringsPath)) {
  let strings = fs.readFileSync(stringsPath, 'utf8');
  strings = strings
    .replace(/<string name="app_name">[^<]*<\/string>/, '<string name="app_name">InteractUp Team Portal</string>')
    .replace(/<string name="title_activity_main">[^<]*<\/string>/, '<string name="title_activity_main">InteractUp Team Portal</string>');
  fs.writeFileSync(stringsPath, strings, 'utf8');
  console.log('✓ Updated strings.xml app name');
}

// 3. Set dark slate adaptive icon background (#0f172a)
const icBgPath = path.join(androidMain, 'res', 'values', 'ic_launcher_background.xml');
fs.mkdirSync(path.dirname(icBgPath), { recursive: true });
fs.writeFileSync(
  icBgPath,
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0F172A</color>\n</resources>\n`,
  'utf8'
);
console.log('✓ Updated ic_launcher_background.xml');

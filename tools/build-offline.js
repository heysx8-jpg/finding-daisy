/* Finding Daisy: builds the offline copy, dist/finding-daisy-offline.html.
   It is one file with everything inside it (styles, scripts and art) and it fetches nothing
   from the internet, so it can be copied to a phone and played in flight mode.
   Rebuild it after every change to the game:   node tools/build-offline.js */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const GAME = path.join(ROOT, 'game');
const OUT = path.join(ROOT, 'dist', 'finding-daisy-offline.html');
const read = p => fs.readFileSync(path.join(GAME, p), 'utf8');
const fail = msg => { console.error('Build failed: ' + msg); process.exit(1); };

// every drawing the scripts mention becomes a data: URI inside the file
const art = {};
for (const f of fs.readdirSync(path.join(GAME, 'art')).filter(f => f.endsWith('.svg'))) {
  art['art/' + f] = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(GAME, 'art', f)).toString('base64');
}
const withArt = (src, where) => src.replace(/art\/[\w-]+\.svg/g, m => art[m] || fail(`${where} mentions ${m}, which isn't in game/art`));
// a script's text must not close its <script> element early
const asScript = (src, where) => {
  if (/<!--/.test(src)) fail(`${where} contains "<!--", which can't go inside an inline script`);
  return '<script>\n' + src.replace(/<\/script/gi, '<\\/script') + '\n</script>';
};

let html = read('index.html');
// web fonts can't load offline, and waiting for them can hold up the page on in-flight wi-fi:
// the game falls back to fonts the phone already has
html = html.replace(/[ \t]*<link rel="preconnect"[^>]*>\r?\n?/g, '').replace(/[ \t]*<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>\r?\n?/g, '');
// a single file can't go on a home screen as an app, and its icon and manifest are separate files
html = html.replace(/[ \t]*<link rel="(?:apple-touch-icon|manifest)"[^>]*>\r?\n?/g, '');
// (replacements use functions, so a "$" in the code is copied as it is)
html = html.replace('<link rel="stylesheet" href="style.css">', () => '<style>\n' + read('style.css') + '\n</style>');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, src) => asScript(withArt(read(src), src), src));
// where scripts can't run, say what to do instead
html = html.replace(/<noscript>[\s\S]*?<\/noscript>/, () => `<noscript><div class="noscript">
<h1>Finding Daisy</h1>
<p>This game needs JavaScript, and the app showing this page has it switched off.</p>
<p>On an iPhone, the Files app's preview can't run games: open the file in an app that runs web pages, such as Documents by Readdle. On Android, open it with Chrome.</p>
</div></noscript>`);

// nothing may be left that would reach the internet
if (/<script src=|<link [^>]*href=|url\(\s*['"]?https?:/i.test(html)) fail('something still loads from outside the file');
const outside = [...new Set((html.match(/https?:\/\/[^\s'"`)<]+/g) || []))];
if (outside.length) console.log('Web addresses mentioned in the text (not loaded): ' + outside.join(', '));

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, html);
console.log(`Built ${path.relative(ROOT, OUT)} (${Math.round(fs.statSync(OUT).size / 1024)} KB, ${Object.keys(art).length} drawings inside)`);

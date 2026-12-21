#!/usr/bin/env node
/* Finding Daisy · content check
   Run from the project folder:  node tools/check-content.js
   It loads the engine and every chapter, then reports:
   - errors: broken jumps, unknown ids, missing scenes, emojis (the game cannot ship with these)
   - warnings: things that are probably mistakes (scenes nothing starts, flags nobody sets, ages)
   - two automatic playthroughs from the first message to the end of the story so far
   - word counts, and the lines marked "# REVIEW" for a native speaker */
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const game = path.join(root, 'game');
const FD = require(path.join(game, 'engine.js'));

const html = fs.readFileSync(path.join(game, 'index.html'), 'utf8');
const content = [...html.matchAll(/<script src="(content\/[^"]+)"/g)].map(m => m[1]);
if (!content.length) { console.error('No content scripts found in game/index.html'); process.exit(1); }
content.forEach(f => require(path.join(game, f)));

const db = FD.build();
const res = FD.check(db);

// files the content points at
const missing = (src, where) => { if (src && !fs.existsSync(path.join(game, src))) res.errors.push(`${where}: the file ${src} doesn't exist`); };
Object.values(db.items).forEach(it => {
  if (it.type === 'photo') missing(it.def.src, `${it.ch} › photo ${it.id}`);
  if (it.type === 'hist') missing(it.def.img, `${it.ch} › history ${it.id}`);
  if (it.type === 'moment') (it.def.photos || []).forEach(p => missing(p.src, `${it.ch} › Moments post ${it.id}`));
});
// house rules apply to the art too
const artDir = path.join(game, 'art');
if (fs.existsSync(artDir)) {
  fs.readdirSync(artDir).filter(f => f.endsWith('.svg')).forEach(f => {
    const text = fs.readFileSync(path.join(artDir, f), 'utf8');
    const e = text.match(/\p{Extended_Pictographic}|\u{FE0F}/u);
    if (e) res.errors.push(`art/${f}: has an emoji ("${e[0]}"); the house rules say no emojis`);
  });
}

const line = s => console.log(s);
line(`Finding Daisy content check: ${db.chapters.length} chapter(s), ${Object.keys(db.scenes).length} scenes, ${Object.keys(db.items).length} items, ${db.triggers.length} triggers`);
line('');
if (res.errors.length) { line(`ERRORS (${res.errors.length})`); res.errors.forEach(e => line('  x ' + e)); line(''); }
if (res.warnings.length) { line(`Warnings (${res.warnings.length})`); res.warnings.forEach(w => line('  ! ' + w)); line(''); }

let simOk = true;
if (!res.errors.length) {
  ['first', 'last'].forEach(strategy => {
    const r = FD.simulate(db, { strategy });
    if (r.ok) line(`Playthrough (${strategy === 'first' ? 'pins everything, first choices' : 'pins only proof, last choices'}): reached the end in ${r.rounds} steps, ${r.game.s.pinned.length} pins, ${Object.keys(r.game.s.solved).length} questions solved.`);
    else {
      simOk = false;
      line(`Playthrough (${strategy}) GOT STUCK in ${r.ch} after ${r.rounds} steps.`);
      if (r.unsolved && r.unsolved.length) line('  unsolved: ' + r.unsolved.join(', '));
      (r.lanes || []).forEach(l => line('  lane ' + l));
      line('  hint shown: ' + r.hint);
    }
  });
  line('');
}

line('Words per chapter (English words, Chinese characters, scenes, lines to review):');
Object.entries(res.stats).forEach(([id, s]) => line(`  ${id}: ${s.words} words, ${s.hanzi} characters, ${s.scenes} scenes, ${s.review} marked for review`));

const review = [];
db.chapters.forEach(ch => {
  const lines = String(ch.script || '').split(/\r?\n/);
  lines.forEach((l, i) => {
    if (!/#\s*REVIEW/.test(l)) return;
    const next = lines.slice(i + 1).find(x => x.trim() && !x.trim().startsWith('#')) || '';
    review.push(`${ch.id}, script line ${i + 1}: ${l.replace(/^\s*#\s*REVIEW:?\s*/, '')}\n      ${next.trim()}`);
  });
});
if (review.length) { line(''); line('For native-speaker review:'); review.forEach(r => line('  - ' + r)); }

const failed = res.errors.length > 0 || !simOk;
line('');
line(failed ? 'Result: NOT READY. Fix the errors above.' : 'Result: OK');
process.exit(failed ? 1 : 0);

#!/usr/bin/env node
/* Finding Daisy · travel-code check
   Run from the project folder:  node tools/test-codes.js   (check-content.js runs it too)
   Plays the story through headless: first choices, pinning everything; last choices, pinning only
   proof; and a number of wandering players (random options, looking at some things and not others,
   wrong answers, hints; --seeds=N, default 12). At every log point it makes the travel code, reads it
   back, rebuilds the game from it with FD.replay, and compares the rebuilt game with the one played. It also checks that a
   mistyped code, or the right code with the wrong word in front, is refused, and that a code made
   before the story changed still gets the player somewhere sensible. */
'use strict';
const fs = require('fs');
const path = require('path');

function load() {
  const root = path.resolve(__dirname, '..'), game = path.join(root, 'game');
  const FD = require(path.join(game, 'engine.js'));
  const html = fs.readFileSync(path.join(game, 'index.html'), 'utf8');
  if (!FD.chapters.length) [...html.matchAll(/<script src="(content\/[^"]+)"/g)].forEach(m => require(path.join(game, m[1])));
  return FD;
}

/* what must be the same in the rebuilt game: the things that change how the story goes on */
function compare(a, b) {
  const out = [];
  const same = (what, x, y) => { if (x !== y) out.push(`${what}: played ${x || '(none)'}, rebuilt ${y || '(none)'}`); };
  const keys = (o, f) => Object.keys(o || {}).filter(f).sort().join(' ');
  same('chapter', a.ch, b.ch);
  same('clock', a.clock, b.clock);
  same('pinned', [...a.pinned].sort().join(' '), [...b.pinned].sort().join(' '));
  same('solved', Object.keys(a.solved).sort().map(q => q + '=' + a.solved[q].proof).join(' '), Object.keys(b.solved).sort().map(q => q + '=' + b.solved[q].proof).join(' '));
  same('recalled messages', keys(a.once, () => true).split(' ').map(k => k && k + '=' + a.once[k]).join(' '), keys(b.once, () => true).split(' ').map(k => k && k + '=' + b.once[k]).join(' '));
  same('scenes finished', keys(a.facts, f => f.startsWith('scene:')), keys(b.facts, f => f.startsWith('scene:')));
  same('triggers fired', keys(a.fired, () => true), keys(b.fired, () => true));
  same('flags', keys(a.facts, f => !f.includes(':')), keys(b.facts, f => !f.includes(':')));
  new Set([...Object.keys(a.threads), ...Object.keys(b.threads)]).forEach(t => same(`messages in ${t}`, (a.threads[t] || []).map(m => m.k).join(' '), (b.threads[t] || []).map(m => m.k).join(' ')));
  same('cards showing', a.cards.map(c => c.kind + ':' + (c.title || c.ch)).join(' '), b.cards.map(c => c.kind + ':' + (c.title || c.ch)).join(' '));
  same('waiting', keys(a.lanes, k => a.lanes[k].wait), keys(b.lanes, k => b.lanes[k].wait));
  return out;
}

/* what may differ, and is only reported: Sandy's thoughts from scenes (a few depend on what she has
   looked at, and a replay only looks at what it must), what she has looked at, and the people she
   has looked up */
function softCompare(db, a, b) {
  const out = [];
  const sceneThoughts = new Set();
  Object.values(db.scenes).forEach(sc => sc.lines.forEach(L => { if (L.type === 'thought') sceneThoughts.add(L.text); }));
  const th = s => s.log.filter(x => sceneThoughts.has(x.text)).map(x => x.text);
  const ta = th(a), tb = th(b);
  if (ta.join('\n') !== tb.join('\n')) {
    const miss = ta.filter(x => !tb.includes(x)), extra = tb.filter(x => !ta.includes(x));
    if (!miss.length && !extra.length) out.push('order');
    else out.push(`scene thoughts: ${miss.length} missing${miss.length ? ' ("' + miss.map(x => x.slice(0, 40)).join('", "') + '")' : ''}, ${extra.length} extra${extra.length ? ' ("' + extra.map(x => x.slice(0, 40)).join('", "') + '")' : ''}`);
  }
  const facts = (s, pre) => Object.keys(s.facts).filter(f => f.startsWith(pre));
  const seenA = facts(a, 'seen:'), seenB = new Set(facts(b, 'seen:'));
  const notSeen = seenA.filter(f => !seenB.has(f)).length, more = [...seenB].filter(f => !a.facts[f]).length;
  if (notSeen || more) out.push(`looked at: ${notSeen} things the player had looked at are not marked${more ? ', ' + more + ' marked that the player had not' : ''}`);
  return out;
}

function run(FD, db, opts) {
  opts = opts || {};
  const say = opts.quiet ? () => {} : s => console.log(s);
  const fails = [], soft = [], thoughts = [], looked = [], order = [];
  let count = 0, longest = 0, ms = 0, ch2len = [];
  const samples = {};
  const word = 'harbour';
  const runs = [{ strategy: 'first' }, { strategy: 'last' }];
  for (let seed = 1; seed <= (opts.seeds == null ? 12 : opts.seeds); seed++) runs.push({ strategy: 'random', seed });
  let players = 0;
  for (const run of runs) {
    const points = [], strategy = run.strategy, name = run.seed ? `wanderer ${run.seed}` : strategy;
    const r = FD.simulate(db, Object.assign({}, run, { onLog: (state, d) => points.push({ state, d }) }));
    if (!r.ok) { fails.push(`the ${name} playthrough did not finish (${r.ch}), so its log points can't be checked`); continue; }
    players++;
    points.forEach(({ state, d }) => {
      const where = `${name}, ${d.ch} log point ${d.n} (${d.label})`;
      count++;
      if (!state.lastLog || state.lastLog.ch !== d.ch || state.lastLog.n !== d.n) { fails.push(`${where}: the game did not record this log point`); return; }
      let again;
      try { again = FD.travel.pack(db, state, { ch: d.ch, n: d.n }).payload; } catch (e) { fails.push(`${where}: no travel code can be made here (${e.message}: codes reach Chapter 15, and 31 time cards in a chapter)`); return; }
      if (again !== state.lastLog.payload) fails.push(`${where}: the travel code made at the log point differs from one made a moment later`);
      const text = FD.travel.format(word, state.lastLog.payload);
      longest = Math.max(longest, text.length);
      if (d.ch === 'ch2') ch2len.push(text.length);
      let dec;
      try { dec = FD.travel.decode(db, text); } catch (e) { fails.push(`${where}: its own code was refused (${e.message})`); return; }
      if (dec.word !== word) fails.push(`${where}: read the word as "${dec.word}"`);
      const t0 = Date.now();
      const res = FD.replay(db, dec);
      ms = Math.max(ms, Date.now() - t0);
      if (!res.ok) { fails.push(`${where}: the replay ${res.error}${res.where ? ' (' + res.where + ')' : ''}`); return; }
      if (res.approx) soft.push(`${where}: approximate: ${res.notes.join('; ')}`);
      const diffs = compare(state, res.state);
      diffs.forEach(x => fails.push(`${where}: ${x}`));
      softCompare(db, state, res.state).forEach(x => { if (x === 'order') order.push(where); else if (x.startsWith('scene thoughts')) thoughts.push(`${where}: ${x}`); else looked.push(x); });
      // the rebuilt game makes the same travel code again
      if (res.state.lastLog.payload !== state.lastLog.payload) fails.push(`${where}: the rebuilt game's own travel code differs`);
      // and it loads in the page as a saved game would
      const g = new FD.Game(db, JSON.parse(JSON.stringify(res.state)), { speed: 0, scheduler: { set: () => 0, clear: () => {} } });
      if (!g.s || g.migrated) fails.push(`${where}: the rebuilt game doesn't load cleanly`);
    });
    if (points.length && !run.seed) samples[strategy] = points[points.length - 1];
  }

  // typing mistakes are caught
  const sample = samples.first;
  if (sample) {
    const payload = sample.state.lastLog.payload, good = FD.travel.format(word, payload);
    const refuse = (what, text) => { try { FD.travel.decode(db, text); fails.push(`${what} was accepted`); } catch (e) { if (e.message !== 'bad') fails.push(`${what} was refused for the wrong reason (${e.message})`); } };
    const accept = (what, text, w) => { try { const d = FD.travel.decode(db, text); if (d.word !== w) fails.push(`${what} read the word as "${d.word}"`); } catch (e) { fails.push(`${what} was refused`); } };
    const body = good.slice(word.length + 1);
    // every single-character slip in the code part
    let slips = 0;
    for (let i = 0; i < body.length; i++) {
      if (body[i] === '-') continue;
      const c = body[i] === '7' ? '8' : '7';
      refuse(`the code with character ${i + 1} changed`, `${word}-${body.slice(0, i)}${c}${body.slice(i + 1)}`);
      slips++;
    }
    refuse('the code with two characters swapped', `${word}-${body.slice(0, 3)}${body[4]}${body[3]}${body.slice(5)}`);
    refuse('the code with a group missing', `${word}-${body.slice(6)}`);
    refuse('the right code with the wrong word', `harbor-${body}`);
    refuse('the right code with no word', body);
    accept('the code in capitals, with spaces', good.toUpperCase().replace(/-/g, ' '), word);
    accept('the code typed with O for 0 and l for 1', `${word}-${body.replace(/0/g, 'O').replace(/1/g, 'l').toLowerCase()}`, word);
    accept('a code whose word has hyphens', FD.travel.format('my-old-code', payload), 'my-old-code');
    accept('a code whose word is in Chinese', FD.travel.format('雏菊1029', payload), '雏菊1029');
    accept('a code with no word', FD.travel.format('', payload), '');
    accept('a code whose word was typed in full-width letters', FD.travel.format('ＨＡＲＢＯＵＲ', payload).replace(/^harbour/, 'ＨＡＲＢＯＵＲ'), word);
    say(`  ${slips} single-character slips, a swap, a missing group and a wrong word: all refused`);

    // a game saved before choices were recorded (here, the one that took the last options) still
    // makes a code, marked approximate: it takes the first option wherever it can't know
    const last = samples.last || sample;
    const old = JSON.parse(JSON.stringify(last.state));
    delete old.picks; delete old.picksPartial;
    const g0 = new FD.Game(db, old, { speed: 0, scheduler: { set: () => 0, clear: () => {} } });
    const p = FD.travel.pack(db, g0.s, { ch: last.d.ch, n: last.d.n });
    if (!g0.s.picksPartial || !p.approx) fails.push('a code from a game saved before choices were recorded is not marked approximate');
    const rOld = FD.replay(db, FD.travel.decode(db, FD.travel.format(word, p.payload)));
    if (!rOld.ok) fails.push(`a code from an old save could not be replayed (${rOld.error}${rOld.where ? ': ' + rOld.where : ''})`);
    else if (!rOld.approx) fails.push('a replay from an old save is not marked approximate');
    else {
      const d = compare(last.state, rOld.state);
      if (rOld.state.ch !== last.state.ch || rOld.state.clock !== last.state.clock) fails.push(`a code from an old save replayed to ${rOld.state.ch} ${rOld.state.clock} instead of ${last.state.ch} ${last.state.clock}`);
      say(`  a code from an old save (no record of choices): replayed to the same log point, ${rOld.state.ch} ${rOld.state.clock}, marked approximate, with ${d.length} difference${d.length === 1 ? '' : 's'} from the game played${d.length ? ' (' + d.map(x => x.split(':')[0]).join(', ') + ')' : ''}`);
    }

    // the story changes after the code was made: earlier choices can't all be carried over, but it still gets somewhere
    const firstId = db.chapters[0].id, lastId = sample.d.ch;
    if (firstId !== lastId) {
      const db2 = edit(FD, firstId);
      if (!db2) fails.push(`no choice found in ${firstId} to edit for the changed-story check`);
      else if (FD.travel.layout(db2).byId[firstId].hash === FD.travel.layout(db).byId[firstId].hash) fails.push('an edited chapter has the same layout fingerprint');
      else {
        let d2;
        try { d2 = FD.travel.decode(db2, good); } catch (e) { fails.push(`a code made before the story changed was refused (${e.message})`); }
        if (d2) {
          const r2 = FD.replay(db2, d2);
          if (!r2.ok) fails.push(`a code made before the story changed could not be replayed (${r2.error}${r2.where ? ': ' + r2.where : ''})`);
          else if (!r2.lost) fails.push('a replay after the story changed does not say that choices were lost');
          else say(`  after an edit to ${firstId}, an old code still replays (to ${r2.state.ch}, ${r2.state.clock}), and says some choices couldn't be carried over`);
        }
      }
    }
  }
  // a chat left waiting for Sandy's reply when a log point arrives stays waiting in the rebuilt game
  // (the story itself never does this yet, so a small made-up chapter checks it)
  waitingCheck(FD, fails, say);

  // the chapter the code lands in has changed since: it goes to that chapter's start, and says so
  if (samples.first) {
    const lastId = samples.first.d.ch, db3 = edit(FD, lastId);
    if (!db3) fails.push(`no choice found in ${lastId} to edit for the changed-chapter check`);
    else {
      const r3 = FD.replay(db3, FD.travel.decode(db3, FD.travel.format(word, samples.first.state.lastLog.payload)));
      if (!r3.ok) fails.push(`a code whose chapter has changed could not be replayed (${r3.error}${r3.where ? ': ' + r3.where : ''})`);
      else if (!r3.lost || r3.state.lastLog.n !== 0 || r3.state.ch !== lastId) fails.push(`a code whose chapter has changed went to ${r3.state.ch} log point ${r3.state.lastLog.n} (lost: ${r3.lost})`);
      else say(`  after an edit to ${lastId}, a code for late in it goes to its start (${r3.state.clock}), and says so`);
    }
    // a code from a newer version of the game (a later format) is refused as newer, not as a typo
    const p2 = samples.first.state.lastLog.payload;
    try { FD.travel.decode(db, FD.travel.format(word, '4' + p2.slice(1))); fails.push('a code in a newer format was accepted'); }
    catch (e) { if (e.message !== 'newer') fails.push(`a code in a newer format was refused as "${e.message}", not "newer"`); }
  }

  const avg = ch2len.length ? Math.round(ch2len.reduce((a, b) => a + b, 0) / ch2len.length) : 0;
  return { count, players, fails, soft, thoughts, looked, order, longest, avg, ms };
}

/* the story with one more option added to the first choice of a chapter */
function edit(FD, chId) {
  const ch = FD.chapters.find(c => c.id === chId), first = ch && (String(ch.script || '').match(/^\? .*$/m) || [])[0];
  if (!first) return null;
  return FD.build(FD.chapters.map(c => Object.assign({}, c, c.id === chId ? { script: c.script.replace(first, first + '\n? Never mind.') } : {})));
}

function waitingCheck(FD, fails, say) {
  const tiny = [{
    id: 't0', kicker: 'Test', title: 'Waiting', start: { clock: '2026-12-01 09:00', run: 't_a' },
    people: { sandy: { name: 'Sandy', me: true }, ann: { name: 'Ann' } },
    threads: [{ id: 'ann', with: 'ann', name: 'Ann' }],
    mail: [{ id: 't-mail', owner: 'sandy', from: 'Bank', to: 'Sandy', date: '2026-11-30 10:00', subject: 'Statement', body: 'Your statement is ready.' }],
    triggers: [
      { when: 'seen:t-mail', delay: 1, do: 'clock 2026-12-01 10:00; card Tuesday 1 December, 10:00 | Later that morning.' },
      { when: 'scene:t_a', delay: 1, do: 'clock 2026-12-01 11:00; card Tuesday 1 December, 11:00 | Before lunch.' }
    ],
    script: `=== t_a @ann
ann: Are you there?
? Yes.
? Not now.
? Later.
ann: OK.
`
  }];
  const db = FD.build(tiny);
  const q = [];
  const g = new FD.Game(db, null, { speed: 0, scheduler: { set: f => { q.push(f); return q.length; }, clear: () => {} } });
  g.newGame();
  g.dismiss();
  while (q.length) q.shift()();
  // Ann is waiting for a reply; Sandy reads her mail first, and the morning moves on
  g.see('t-mail');
  while (q.length) q.shift()();
  const at = JSON.parse(JSON.stringify(g.s));
  if (!at.lanes.ann || !at.lanes.ann.wait || !at.lastLog || at.lastLog.n !== 1) { fails.push('the made-up chapter did not reach its first time card with Ann waiting'); return; }
  // after the log point she answers (option 3), which the code at the log point must not carry
  g.dismiss(); g.choose('ann', 2);
  while (q.length) q.shift()();
  const res = FD.replay(db, FD.travel.decode(db, FD.travel.format('test', at.lastLog.payload)));
  if (!res.ok) { fails.push(`a log point with a chat waiting could not be replayed (${res.error})`); return; }
  compare(at, res.state).forEach(x => fails.push(`a log point with a chat waiting: ${x}`));
  if (!res.state.lanes.ann || !res.state.lanes.ann.wait) fails.push('a chat that was waiting at the log point was answered in the rebuilt game');
  // and the later log point carries the answer
  const later = JSON.parse(JSON.stringify(g.s));
  const res2 = FD.replay(db, FD.travel.decode(db, FD.travel.format('test', later.lastLog.payload)));
  if (!res2.ok) fails.push(`the made-up chapter's second log point could not be replayed (${res2.error})`);
  else {
    compare(later, res2.state).forEach(x => fails.push(`the made-up chapter's second log point: ${x}`));
    if (JSON.stringify(res2.state.picks) !== JSON.stringify(later.picks)) fails.push(`the made-up chapter's second log point took a different option (${JSON.stringify(res2.state.picks)})`);
  }
  if (!fails.some(x => x.includes('made-up') || x.includes('waiting'))) say('  a chat left waiting when a log point arrives is still waiting in the rebuilt game, and the next log point carries the reply');
}

if (require.main === module) {
  const FD = load();
  const db = FD.build();
  console.log('Finding Daisy travel codes');
  const arg = process.argv.find(a => a.startsWith('--seeds='));
  const r = run(FD, db, { seeds: arg ? +arg.slice(8) : undefined });
  console.log(`  ${r.players} players, ${r.count} log points made into travel codes, read back and replayed (slowest replay ${r.ms} ms)`);
  console.log(`  a code at a Chapter 2 log point is about ${r.avg} characters, with the word "harbour" in front (longest ${r.longest})`);
  if (r.soft.length) { console.log(`Approximate (${r.soft.length})`); r.soft.forEach(x => console.log('  ~ ' + x)); }
  if (r.thoughts.length) { console.log(`Scene thoughts that differ (${r.thoughts.length})`); r.thoughts.forEach(x => console.log('  ~ ' + x)); }
  if (r.order.length) console.log(`  at ${r.order.length} of ${r.count} log points Sandy's thoughts from different chats come in a different order (the wandering players answered chats in an order a code doesn't record)`);
  if (r.looked.length) console.log(`  at ${r.looked.length} of ${r.count} log points some things the player had looked at in the current chapter are not marked as looked at (a replay only marks earlier chapters and what is pinned)`);
  if (r.fails.length) { console.log(`PROBLEMS (${r.fails.length})`); r.fails.forEach(x => console.log('  x ' + x)); }
  console.log(r.fails.length ? 'Result: PROBLEMS' : 'Result: OK');
  process.exit(r.fails.length ? 1 : 0);
}
module.exports = { run, compare };

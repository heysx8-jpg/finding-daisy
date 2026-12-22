/* Finding Daisy · engine.js
   The rules of the game, with no page code: the chat-script parser, game state,
   triggers, the case board, the content check and a headless playthrough.
   ui.js draws the game; tools/check-content.js runs the check in Node. */
(function (root) {
  'use strict';
  const FD = root.FD = root.FD || {};
  FD.version = 1;
  /* the edition of the story. It goes up when a rewrite leaves games saved before it out of step with
     the chapters, so that those games start their chapter again (see FD.restory).
     2: the move to London, Melbourne and Guangzhou, 22 December 2026 */
  FD.story = 2;
  FD.chapters = FD.chapters || [];
  FD.chapter = def => { FD.chapters.push(def); };
  /* a short fingerprint of a piece of script, so a save can tell when a scene has been rewritten */
  FD.hash = s => { let h = 5381; s = String(s || ''); for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
  /* a new game's id */
  FD.newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  /* the first line of the set of choices that line j belongs to */
  FD.groupStart = (sc, j) => { while (j > 0 && sc.lines[j - 1] && sc.lines[j - 1].type === 'choice') j--; return j; };
  /* a code the player makes up: any letters or numbers, in any script, with hyphens inside.
     The same code typed on another keyboard (capitals, full-width letters) reads the same. */
  FD.normWord = s => String(s == null ? '' : s).normalize('NFKC').trim().toLowerCase().replace(/\s+/g, '-').replace(/-{2,}/g, '-').replace(/^-+|-+$/g, '');
  FD.wordProblem = w => {
    const n = [...w].length;
    if (!n) return 'Type a code first.';
    if (/[^\p{L}\p{N}\p{M}-]/u.test(w)) return 'A code can only have letters, numbers and hyphens.';
    if (n < 3) return 'A code needs at least 3 letters or numbers.';
    if (n > 24) return 'A code can be at most 24 letters or numbers long.';
    return '';
  };
  /* how far a game has got: questions solved out of those in the chapters reached, and things pinned */
  FD.progress = (db, s) => {
    const c = db.chapters.findIndex(x => x.id === s.ch);
    const qs = db.questions.filter(q => db.chapters.findIndex(x => x.id === q.ch) <= c);
    return { solved: qs.filter(q => s.solved && s.solved[q.id]).length, total: qs.length, pinned: (s.pinned || []).length };
  };
  /* the system lines of the chat app; {wx key} on a line asks for one of these */
  FD.WX = ['recall', 'pat', 'added', 'accepted', 'rejected', 'deleted', 'request'];
  /* how far back a person lets friends see their Moments */
  FD.WINDOWS = { '3d': 3, '1m': 30, '6m': 182, all: 0 };

  /* ---------- time: in-game wall-clock strings "YYYY-MM-DDTHH:MM" ---------- */
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const toDate = s => {
    const m = String(s || '').match(/^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d):(\d\d))?/);
    return m ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0))) : null;
  };
  const pad = n => String(n).padStart(2, '0');
  const fromDate = d => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
  FD.time = {
    norm: s => { const d = toDate(s); return d ? fromDate(d) : ''; },
    hhmm: s => { const d = toDate(s); return d ? `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}` : ''; },
    day: s => { const d = toDate(s); return d ? `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}` : ''; },
    long: s => { const d = toDate(s); return d ? `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}` : ''; },
    short: s => { const d = toDate(s); return d ? `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)} ${d.getUTCFullYear()}` : ''; },
    add: (s, min) => fromDate(new Date(toDate(s).getTime() + min * 60000))
  };

  /* ---------- conditions: "a !b c|d" = a and not b and (c or d) ---------- */
  FD.test = (cond, has) => {
    if (!cond || cond === true) return true;
    return String(cond).trim().split(/\s+/).every(tok => {
      const neg = tok[0] === '!';
      const ok = (neg ? tok.slice(1) : tok).split('|').some(f => has(f));
      return neg ? !ok : ok;
    });
  };

  /* ---------- script parser ---------- */
  const TAIL_TAG = /\{([^{}]*)\}\s*$/;
  function splitTags(line) {
    const tags = {};
    let m;
    while ((m = line.match(TAIL_TAG))) {
      const raw = m[1].trim();
      line = line.slice(0, m.index).trimEnd();
      const sp = raw.indexOf(' ');
      const k = sp < 0 ? raw : raw.slice(0, sp);
      const v = sp < 0 ? '' : raw.slice(sp + 1).trim();
      if (k === 'set' || k === 'unset') tags[k] = (tags[k] || []).concat(v.split(/\s+/).filter(Boolean));
      else if (k === 'if') tags.if = tags.if ? `${tags.if} ${v}` : v;
      else tags[k] = v === '' ? true : v;
    }
    return { text: line, tags };
  }

  FD.parse = function (src, where) {
    const scenes = {}, errors = [];
    let cur = null;
    String(src || '').split(/\r?\n/).forEach((raw, n) => {
      const line = raw.trim();
      if (!line || line.startsWith('#') || line.startsWith('//')) return;
      const at = `${where}, script line ${n + 1}`;
      let m = line.match(/^===\s*([\w-]+)(?:\s+@([\w-]+))?\s*$/);
      if (m) {
        if (scenes[m[1]]) errors.push(`${at}: scene "${m[1]}" is defined twice`);
        cur = scenes[m[1]] = { id: m[1], thread: m[2] || null, lines: [], at, raw: '', line: n + 1 };
        return;
      }
      if (!cur) { errors.push(`${at}: text before the first "=== scene" line`); return; }
      cur.raw += line + '\n';
      const { text, tags } = splitTags(line);
      const L = { tags, cond: tags.if || '', at };
      if (text.startsWith('?')) {
        let t = text.slice(1).trim(), target = null;
        const k = t.lastIndexOf('->');
        if (k >= 0) { target = t.slice(k + 2).trim(); t = t.slice(0, k).trim(); }
        const action = /^\[[\s\S]*\]$/.test(t);
        Object.assign(L, { type: 'choice', text: action ? t.slice(1, -1).trim() : t, action, target });
      } else if (text.startsWith('->')) {
        Object.assign(L, { type: 'goto', target: text.slice(2).trim() });
      } else if (text.startsWith('~')) {
        Object.assign(L, { type: 'thought', text: text.slice(1).trim() });
      } else if (text.startsWith('!')) {
        Object.assign(L, { type: 'cmd', cmd: text.slice(1).trim() });
      } else if ((m = text.match(/^([a-z][\w-]*):\s?([\s\S]*)$/))) {
        Object.assign(L, { type: 'msg', who: m[1], text: m[2] });
      } else {
        errors.push(`${at}: not sure what this line is: "${line}"`);
        return;
      }
      cur.lines.push(L);
    });
    return { scenes, errors };
  };

  /* ---------- content database ---------- */
  FD.build = function (chapters) {
    chapters = chapters || FD.chapters;
    const db = { chapters: [], people: { sys: { name: '' } }, items: {}, scenes: {}, triggers: [], questions: [], hints: [], dict: [], evidence: {}, loose: [], problems: [] };
    const add = (type, def, ch, extra) => {
      if (!def || !def.id) { db.problems.push(`${ch.id}: a ${type} has no id`); return; }
      if (db.items[def.id]) { db.problems.push(`${ch.id}: the id "${def.id}" is used twice`); return; }
      db.items[def.id] = Object.assign({ id: def.id, type, ch: ch.id, def, hidden: !!def.hidden, owner: def.owner || null }, extra || {});
    };
    chapters.forEach((ch, n) => {
      ch.n = n;
      db.chapters.push(ch);
      Object.assign(db.people, ch.people || {});
      (ch.devices || []).forEach(x => add('device', x, ch));
      (ch.threads || []).forEach(x => add('thread', x, ch));
      (ch.mail || []).forEach(x => add('mail', x, ch));
      (ch.history || []).forEach(x => add('hist', x, ch, { owner: x.owner || 'daisy' }));
      (ch.photos || []).forEach(x => add('photo', x, ch));
      (ch.notes || []).forEach(x => add('note', x, ch));
      (ch.shots || []).forEach(x => add('shot', x, ch));
      (ch.moments || []).forEach(x => add('moment', x, ch));
      (ch.loose || []).forEach(x => db.loose.push(Object.assign(x, { ch: ch.id })));
      (ch.questions || []).forEach(q => { q.ch = ch.id; add('question', q, ch); db.questions.push(q); });
      (ch.dictionary || []).forEach(d => db.dict.push(Object.assign(d, { ch: ch.id })));
      Object.assign(db.evidence, ch.evidence || {});
      (ch.triggers || []).forEach((t, i) => db.triggers.push(Object.assign(t, { id: t.id || `${ch.id}-trigger-${i + 1}`, ch: ch.id })));
      (ch.hints || []).forEach(h => db.hints.push(Object.assign(h, { ch: ch.id })));
      const p = FD.parse(ch.script || '', ch.id);
      p.errors.forEach(e => db.problems.push(e));
      Object.values(p.scenes).forEach(sc => {
        if (db.scenes[sc.id]) db.problems.push(`${ch.id}: scene "${sc.id}" is defined in two chapters`);
        sc.ch = ch.id;
        sc.sig = FD.hash(sc.raw);
        db.scenes[sc.id] = sc;
      });
      (ch.threads || []).forEach(t => {
        if (!t.history) return;
        const h = FD.parse('=== history\n' + t.history, `${ch.id}, history of ${t.id}`);
        h.errors.forEach(e => db.problems.push(e));
        t._history = h.scenes.history ? h.scenes.history.lines : [];
        t._hsig = FD.hash(t.history);
      });
      // pinnable chat lines and read-once messages become evidence items
      const str = v => (v && v !== true ? String(v) : '');
      const scan = (lines, where) => lines.forEach(L => {
        if (L.type !== 'msg') return;
        if (str(L.tags.pin)) add('msg', { id: L.tags.pin, who: L.who, text: L.text, tr: str(L.tags.tr), card: str(L.tags.card), voice: str(L.tags.voice), where }, ch);
        if (str(L.tags.once)) {
          const segs = L.text.split('|').map(s => s.trim()).filter(Boolean);
          const trs = str(L.tags.tr).split('|').map(s => s.trim());
          add('once', { id: L.tags.once, who: L.who, segs, trs, where }, ch);
          segs.forEach((s, k) => add('seg', { id: `${L.tags.once}.${k + 1}`, who: L.who, text: s, tr: trs[k] || '', once: L.tags.once }, ch));
        }
      });
      Object.values(p.scenes).forEach(sc => scan(sc.lines, sc.id));
      (ch.threads || []).forEach(t => t._history && scan(t._history, t.id));
    });
    return db;
  };

  /* what a pinned id looks like on the case board */
  FD.label = function (db, id) {
    const it = db.items[id], ev = db.evidence[id] || {};
    if (!it) return { id, kind: '?', label: id, missing: true };
    const d = it.def, name = w => (db.people[w] || {}).name || w;
    let kind = it.type, label = ev.label;
    switch (it.type) {
      case 'mail': kind = d.letter ? 'Letter' : it.owner === 'daisy' ? 'Daisy’s mail' : 'Mail'; label = label || d.subject; break;
      case 'hist': kind = it.owner === 'sandy' ? 'My search' : 'Daisy’s history'; label = label || d.title; break;
      case 'photo': kind = it.owner === 'daisy' ? 'Daisy’s photo' : 'Photo'; label = label || [d.caption, FD.time.short(d.taken), d.place].filter(Boolean).join(' · '); break;
      case 'note': kind = it.owner === 'daisy' ? 'Daisy’s note' : 'Note'; label = label || d.title; break;
      case 'msg':
        kind = d.card ? 'Contact card' : d.voice ? 'Voice message' : 'Message';
        label = label || (d.card ? `${name(d.who)} shared ${name(d.card)}\u2019s contact card` : `${name(d.who)}: ${d.text}`);
        break;
      case 'seg': kind = 'Recalled message'; label = label || d.text; break;
      case 'shot': kind = 'Screenshot'; label = label || d.title; break;
      case 'moment': kind = 'Moments post'; label = label || `${name(d.who)}: ${d.text || 'a photo'}`; break;
    }
    return { id, kind, label, tr: ev.tr || d.tr || '', type: it.type, loose: !!(ev.loose || d.loose) };
  };

  /* ---------- the game ---------- */
  class Game {
    constructor(db, saved, opts) {
      this.db = db;
      this.opts = opts || {};
      this.sched = this.opts.scheduler || { set: (f, ms) => setTimeout(f, ms), clear: t => clearTimeout(t) };
      this.pace = () => (this.opts.speed != null ? this.opts.speed : 1);
      this.fns = [];
      this.timers = {};
      this.stepping = {};
      this.delayed = {};
      this.viewing = null;
      this.s = null;
      if (saved && saved.v === FD.version) this.load(saved);
    }
    on(f) { this.fns.push(f); }
    emit(kind, data) { this.fns.forEach(f => { try { f(kind, data); } catch (e) { console.error(e); } }); }
    changed() { this.emit('change'); }
    warn(msg) { if (typeof console !== 'undefined') console.warn('[Finding Daisy] ' + msg); }

    /* gid: which game this is, so saving over a code that holds another game asks first.
       picks: the option taken at each choice, keyed "scene:first line of the choices" (for travel codes).
       lpn: the log points so far in this chapter (its start is 0, each time card adds one).
       lastLog: the latest log point, with its travel code (the part after the player's own code). */
    fresh() {
      return { v: FD.version, story: FD.story, ch: null, clock: '2026-11-30T21:00', facts: {}, revealed: {}, laid: {}, hsig: {}, sig: {}, threads: {}, unread: {}, lanes: {}, pinned: [], once: {}, onceSeg: {}, solved: {}, tries: {}, fired: {}, log: [], cards: [], vt: {}, ended: false, hints: 0, checkpoints: {}, started: Date.now(), gid: FD.newId(), picks: {}, lpn: 0, lastLog: null };
    }
    newGame() { this.s = this.fresh(); this.startChapter(this.db.chapters[0].id); }
    load(s) {
      // a game saved before the story was rewritten starts its chapter again (FD.restory)
      if ((s.story || 1) < FD.story) {
        const again = FD.restory(this.db, s);
        if (!again) { this.s = null; return; }
        s = again;
        this.migrated = 'story';
      }
      this.s = s;
      ['hsig', 'vt', 'checkpoints', 'once', 'onceSeg', 'fired', 'tries', 'unread', 'laid'].forEach(k => { s[k] = s[k] || {}; });
      Object.keys(s.once).forEach(id => { if (s.once[id] === 'open') { s.once[id] = 'gone'; s.facts['once-gone:' + id] = true; } });
      Object.values(s.lanes).forEach(L => { L.ready = false; L.typing = null; L.q = (L.q || []).filter(id => this.db.scenes[id]); });
      this.refreshHistories();
      // a save made in the middle of a scene that has since been rewritten restarts its chapter
      if (this.stale()) {
        this.migrated = true;
        if (!this.restart(s.ch)) this.s = null;
      }
      if (this.s && !this.s.sig) this.s.sig = {};
      if (this.s) this.upgrade(this.s);
    }
    /* a game saved before travel codes: fill in what it lacks */
    upgrade(s) {
      // the same old save always gets the same id
      if (!s.gid) s.gid = 'g' + Number(s.started || 0).toString(36);
      // the choices made before this version can't be known: travel codes from it are approximate
      if (!s.picks) { s.picks = {}; s.picksPartial = true; }
      if (s.lpn == null) s.lpn = this.cardsSoFar(s);
      if (s.lastLog === undefined && s.ch) {
        const cp = s.checkpoints && s.checkpoints[s.ch], ch = this.chapterDef(s.ch);
        s.lastLog = null;
        if (cp && ch) {
          try {
            const p = FD.travel.pack(this.db, Object.assign({}, cp, { picksPartial: true }), { ch: s.ch, n: 0 });
            s.lastLog = { ch: s.ch, n: 0, label: `Start of ${ch.kicker}`, clock: FD.time.norm((ch.start || {}).clock) || s.clock, payload: p.payload, approx: true };
          } catch (e) { this.warn('No travel code for this save: ' + e.message); }
        }
      }
    }
    /* how many time cards this chapter has shown, for a game saved before log points were counted */
    cardsSoFar(s) {
      const cards = src => (String(src || '').match(/(^|[;\n])\s*card\b/g) || []).length;
      let n = 0;
      this.db.triggers.forEach(t => { if (t.ch === s.ch && s.fired[t.id]) n += cards(t.do); });
      Object.values(this.db.scenes).forEach(sc => {
        if (sc.ch !== s.ch) return;
        const lane = Object.values(s.lanes).find(L => L.sc === sc.id);
        sc.lines.forEach((L, i) => {
          if (L.type === 'cmd' && /^card\b/.test(L.cmd) && (s.facts['scene:' + sc.id] || (lane && i < lane.i))) n++;
        });
      });
      return n;
    }
    /* chat histories written before a save was made are swapped for the current ones */
    refreshHistories() {
      Object.keys(this.s.laid).forEach(tid => {
        const it = this.db.items[tid];
        if (!it || !it.def._history || this.s.hsig[tid] === it.def._hsig) return;
        const pre = tid + '#h';
        this.s.threads[tid] = (this.s.threads[tid] || []).filter(m => !(m.k.startsWith(pre) && /^\d+$/.test(m.k.slice(pre.length))));
        delete this.s.laid[tid];
        this.layHistory(tid);
      });
    }
    stale() {
      const s = this.s;
      return Object.values(s.lanes).some(L => {
        if (!L.sc) return false;
        const sc = this.db.scenes[L.sc];
        if (!sc) return true;
        if (!(L.i > 0 || L.wait)) return false;
        return !s.sig || s.sig[L.sc] !== sc.sig;
      });
    }
    resume() { this.checkTriggers(); this.kick(); this.changed(); }
    stop() { Object.values(this.timers).concat(Object.values(this.delayed)).forEach(t => this.sched.clear(t)); this.timers = {}; this.delayed = {}; this.fns = []; }

    /* chapters */
    chapterDef(id) { return this.db.chapters.find(c => c.id === id); }
    chIndex(id) { const c = this.chapterDef(id); return c ? c.n : -1; }
    reached(id) { return this.chIndex(this.s.ch) >= this.chIndex(id); }
    startChapter(id) {
      const ch = this.chapterDef(id);
      if (!ch) return;
      this.s.checkpoints[id] = JSON.parse(JSON.stringify(Object.assign({}, this.s, { checkpoints: {} })));
      this.s.ch = id;
      const st = ch.start || {};
      if (st.clock) this.setClock(st.clock);
      (ch.threads || []).forEach(t => { if (!t.hidden) this.layHistory(t.id); });
      this.s.cards.push({ kind: 'chapter', ch: id });
      this.fact('chapter:' + id);
      if (st.run) this.run(st.run);
      this.logpoint('chapter', `Start of ${ch.kicker}`);
      this.changed();
    }
    /* a log point: the start of a chapter (n = 0) or a time card (n = 1, 2...). Its travel code travels
       with every save made after it. The code is made by sealLog once whatever reached the log point
       has finished (the page calls it when it keeps the log point; the timer is a safety net), so it
       describes the game exactly as the log point is kept. */
    logpoint(kind, label) {
      const s = this.s, ch = s.ch;
      const n = s.lpn = kind === 'chapter' ? 0 : (s.lpn || 0) + 1;
      s.lastLog = { ch, n, label, clock: s.clock, payload: null, approx: false };
      this.sched.set(() => this.sealLog(), 0);
      this.emit('logpoint', { kind, label, ch, n });
    }
    sealLog() {
      const L = this.s && this.s.lastLog;
      if (!L || L.payload != null) return L;
      try { Object.assign(L, FD.travel.pack(this.db, this.s, { ch: L.ch, n: L.n })); }
      catch (e) { L.payload = ''; this.warn('No travel code at this log point: ' + e.message); }
      return L;
    }
    restart(id) {
      const cps = this.s.checkpoints, cp = cps[id], gid = this.s.gid, partial = this.s.picksPartial;
      if (!cp) return false;
      Object.values(this.timers).forEach(t => this.sched.clear(t));
      this.timers = {};
      this.s = JSON.parse(JSON.stringify(cp));
      this.s.checkpoints = cps;
      // still the same game, even from a checkpoint made before games had ids
      if (gid) this.s.gid = gid;
      if (partial || !this.s.picks) { this.s.picks = this.s.picks || {}; this.s.picksPartial = true; }
      ['hsig', 'sig', 'vt', 'laid'].forEach(k => { this.s[k] = this.s[k] || {}; });
      this.refreshHistories();
      // a checkpoint from an older version can stop part-way through a scene that has since been rewritten
      // (the one that ended the chapter before): let that scene go, so its last lines don't play again
      Object.values(this.s.lanes).forEach(L => {
        const sc = L.sc && this.db.scenes[L.sc];
        if (L.sc && (!sc || ((L.i > 0 || L.wait) && this.s.sig[L.sc] !== sc.sig))) { L.sc = null; L.i = 0; L.wait = null; }
        L.q = (L.q || []).filter(sid => this.db.scenes[sid]);
        L.ready = false; L.typing = null;
      });
      this.startChapter(id);
      return true;
    }
    endChapter() {
      const ch = this.chapterDef(this.s.ch), next = this.db.chapters[ch.n + 1];
      this.fact('ended:' + ch.id);
      this.s.cards.push(next ? { kind: 'end', ch: ch.id, next: next.id } : { kind: 'finale', ch: ch.id });
    }
    dismiss() {
      const c = this.s.cards.shift();
      if (!c) return;
      if (c.kind === 'end') this.startChapter(c.next);
      if (c.kind === 'finale') { this.s.ended = true; this.fact('pilot-ended'); }
      this.kick();
      this.changed();
    }

    /* clock */
    setClock(v) {
      v = String(v).trim();
      let m;
      if ((m = v.match(/^\+(\d+)$/))) this.s.clock = FD.time.add(this.s.clock, +m[1]);
      else if ((m = v.match(/^(\d{4}-\d\d-\d\d)[ T](\d\d:\d\d)$/))) this.s.clock = `${m[1]}T${m[2]}`;
      else if (/^\d\d:\d\d$/.test(v)) {
        let c = this.s.clock.slice(0, 11) + v;
        if (c < this.s.clock) c = FD.time.add(c, 1440);
        this.s.clock = c;
      } else this.warn('Clock not understood: ' + v);
    }

    /* facts and triggers */
    has(f) { return !!this.s.facts[f]; }
    test(cond) { return FD.test(cond, f => this.has(f)); }
    fact(f) { if (!f || this.s.facts[f]) return; this.s.facts[f] = true; this.checkTriggers(); }
    unfact(f) { if (this.s.facts[f]) { delete this.s.facts[f]; this.checkTriggers(); } }
    checkTriggers() {
      if (this.checking) { this.again = true; return; }
      this.checking = true;
      try {
        do {
          this.again = false;
          for (const t of this.db.triggers) {
            if (this.s.fired[t.id] || this.delayed[t.id] || !this.reached(t.ch) || !this.test(t.when)) continue;
            const go = () => {
              delete this.delayed[t.id];
              if (this.s.fired[t.id]) return;
              this.s.fired[t.id] = true;
              this.execAll(t.do);
              this.changed();
            };
            const ms = (t.delay || 0) * 1000 * this.pace();
            if (ms > 0) this.delayed[t.id] = this.sched.set(go, ms);
            else go();
          }
        } while (this.again);
      } finally { this.checking = false; }
    }
    execAll(src) { String(src || '').split(/[;\n]/).map(x => x.trim()).filter(Boolean).forEach(c => this.exec(c)); }
    exec(cmd) {
      cmd = cmd.trim();
      const parts = cmd.split(/\s+/), name = parts[0], args = parts.slice(1), rest = cmd.slice(name.length).trim();
      switch (name) {
        case 'reveal': {
          let synced = 0;
          args.forEach(id => { if (this.reveal(id) && (this.db.items[id] || {}).owner === 'daisy') synced++; });
          if (synced && this.has('device:ipad') && !this.has('ipad-signed-out')) this.emit('sync', synced);
          break;
        }
        case 'run': args.forEach(id => this.run(id)); break;
        case 'set': args.forEach(f => this.fact(f)); break;
        case 'unset': args.forEach(f => this.unfact(f)); break;
        case 'clock': this.setClock(rest); break;
        case 'card': {
          const [title, line] = rest.split('|').map(x => x.trim());
          this.s.cards.push({ kind: 'time', title, line: line || '' });
          // the save list already shows the date, so the log point is named after what is happening
          this.logpoint('time', line || title);
          break;
        }
        case 'thought': this.think(rest); break;
        case 'block': args.forEach(p => this.fact('blocked:' + p)); break;
        case 'signout': this.fact('ipad-signed-out'); this.emit('signout'); break;
        case 'end': this.endChapter(); break;
        default: this.warn('Unknown command: ' + cmd);
      }
      this.changed();
    }

    /* visibility */
    reveal(id) {
      const it = this.db.items[id];
      if (!it) { this.warn('Nothing to reveal called ' + id); return false; }
      if (this.s.revealed[id]) return false;
      this.s.revealed[id] = true;
      if (it.type === 'thread') this.layHistory(id);
      this.fact('reveal:' + id);
      if (it.type === 'device') this.fact('device:' + id);
      return true;
    }
    visible(id) {
      const it = this.db.items[id];
      if (!it) return false;
      if (this.s.revealed[id]) return true;
      return !it.hidden && this.reached(it.ch);
    }
    list(type, owner) {
      return Object.values(this.db.items).filter(it => it.type === type && (!owner || it.owner === owner) && this.visible(it.id));
    }
    /* Daisy's things can only be reached through her unlocked iPad */
    ipadOpen() { return this.has('device:ipad') && !this.locked('ipad') && !this.has('ipad-signed-out'); }
    canSee(id) {
      const it = this.db.items[id];
      if (!it || !this.visible(id)) return false;
      if (it.type === 'moment') return this.momentVisible(id);
      // once the iPad is signed out, only what Sandy pinned from it is left
      return it.owner === 'daisy' ? this.ipadOpen() || this.pinned(id) : true;
    }

    /* the chat app: contacts, profiles and Moments */
    person(pid) { return this.db.people[pid] || {}; }
    contact(pid) { return pid === 'sandy' || this.list('thread').some(it => it.def.with === pid && it.def.kind !== 'call'); }
    blocked(pid) { return this.has('blocked:' + pid); }
    /* a post shows if its author is Sandy's contact, hasn't blocked her, it has been posted by now,
       and it falls inside the window the author lets friends see */
    momentVisible(id) {
      const it = this.db.items[id];
      if (!it || it.type !== 'moment' || !this.visible(id)) return false;
      const d = it.def, at = FD.time.norm(d.at);
      if (!at || at > this.s.clock || !this.contact(d.who) || this.blocked(d.who)) return false;
      const days = FD.WINDOWS[this.person(d.who).moments || 'all'] || 0;
      return !days || at >= FD.time.add(this.s.clock, -days * 1440);
    }
    momentsOf(pid) {
      return this.list('moment').filter(it => (!pid || it.def.who === pid) && this.momentVisible(it.id))
        .sort((a, b) => FD.time.norm(b.def.at).localeCompare(FD.time.norm(a.def.at)));
    }
    viewProfile(pid) { this.fact('profile:' + pid); this.changed(); }
    viewMoments(pid) {
      const posts = this.momentsOf(pid);
      // the feed counts as looking at the Moments of everyone whose posts are in it
      (pid ? [pid] : [...new Set(posts.map(it => it.def.who))]).forEach(p => this.fact('moments:' + p));
      posts.forEach(it => this.see(it.id));
      this.changed();
    }

    layHistory(tid) {
      const it = this.db.items[tid];
      if (!it || !it.def._history || this.s.laid[tid]) return;
      this.s.laid[tid] = true;
      this.s.hsig[tid] = it.def._hsig;
      let at = null;
      const out = [];
      it.def._history.forEach((L, i) => {
        if (L.type !== 'msg') return;
        if (L.tags.at && L.tags.at !== true) at = FD.time.norm(L.tags.at);
        else at = at ? FD.time.add(at, 1) : this.s.clock;
        out.push(this.msgFrom(L, `${tid}#h${i}`, at));
      });
      this.s.threads[tid] = out.concat(this.s.threads[tid] || []);
    }

    /* scenes run in lanes, one lane per thread ("_" for thoughts and commands) */
    lane(id) { return this.s.lanes[id] || (this.s.lanes[id] = { id, q: [], sc: null, i: 0, wait: null }); }
    run(sceneId) {
      const sc = this.db.scenes[sceneId];
      if (!sc) { this.warn('No scene called ' + sceneId); return; }
      const id = sc.thread || '_';
      const L = this.lane(id);
      if (L.sc === sceneId || L.q.includes(sceneId)) return;
      L.q.push(sceneId);
      this.step(id);
    }
    kick() { Object.keys(this.s.lanes).forEach(id => this.step(id)); }
    paused() { return this.s.cards.length > 0 || this.s.ended; }
    step(id) {
      const L = this.s.lanes[id];
      if (!L || L.wait || this.timers[id] || this.stepping[id] || this.paused()) return;
      this.stepping[id] = true;
      try {
        for (let guard = 0; guard < 2000; guard++) {
          if (this.paused()) return;
          if (!L.sc) {
            if (!L.q.length) return;
            L.sc = L.q.shift();
            L.i = 0;
            this.mark(L.sc);
            this.fact('start:' + L.sc);
            continue;
          }
          const sc = this.db.scenes[L.sc];
          if (!sc) { this.warn('Missing scene ' + L.sc); L.sc = null; continue; }
          const line = sc.lines[L.i];
          if (!line) { this.finish(L, null); continue; }
          if (line.type === 'choice') {
            const opts = [];
            let j = L.i;
            while (sc.lines[j] && sc.lines[j].type === 'choice') { if (this.test(sc.lines[j].cond)) opts.push(j); j++; }
            if (!opts.length) { L.i = j; continue; }
            L.wait = { opts, after: j, start: L.i };
            this.changed();
            return;
          }
          if (!this.test(line.cond)) { L.i++; continue; }
          if (line.type === 'goto') { this.finish(L, line.target === 'END' ? null : line.target); continue; }
          if (line.type === 'cmd') { L.i++; this.exec(line.cmd); continue; }
          if (!L.ready) {
            const ms = this.delayFor(line);
            if (ms > 0) {
              // automatic lines (a call record, an accepted request) don't show anyone typing
              L.typing = line.type === 'msg' && line.who !== 'sandy' && line.who !== 'sys' && !line.tags.wx && !line.tags.call ? line.who : null;
              L.tk = line.tags.voice ? 'voice' : 'text';
              this.timers[id] = this.sched.set(() => { delete this.timers[id]; L.ready = true; L.typing = null; this.step(id); }, ms);
              this.changed();
              return;
            }
          }
          L.ready = false;
          L.typing = null;
          L.i++;
          if (line.type === 'msg') this.deliver(sc.thread, line, `${sc.id}:${L.i - 1}`);
          else if (line.type === 'thought') { this.think(line.text); (line.tags.set || []).forEach(f => this.fact(f)); }
        }
        this.warn('A scene went round too many times: ' + L.sc);
      } finally { this.stepping[id] = false; }
    }
    /* remember which version of a scene is playing, so a later rewrite of it is noticed on load */
    mark(id) { const sc = this.db.scenes[id]; if (sc) (this.s.sig = this.s.sig || {})[id] = sc.sig; }
    finish(L, next) {
      const done = L.sc;
      L.sc = null; L.i = 0; L.wait = null;
      if (this.s.sig) delete this.s.sig[done];
      if (next) {
        const nsc = this.db.scenes[next];
        if (!nsc) this.warn('No scene called ' + next);
        else if ((nsc.thread || '_') === L.id) { L.sc = next; this.mark(next); this.fact('start:' + next); }
        else this.run(next);
      }
      this.fact('scene:' + done);
    }
    delayFor(line) {
      const f = this.pace();
      if (!f) return 0;
      const w = line.tags.wait;
      if (w != null && w !== true) return +w * 1000 * f;
      if (line.type === 'thought') return 900 * f;
      if (line.who === 'sandy') return 450 * f;
      if (line.who === 'sys') return 700 * f;
      let n = 0;
      for (const c of line.text || '') n += /[\u2e80-\u9fff]/.test(c) ? 2 : 1;
      return Math.min(4200, 800 + n * 28) * f;
    }
    msgFrom(L, key, at) {
      const m = { k: key, who: L.who, text: L.text, at };
      ['pin', 'once', 'photo', 'shot', 'tr', 'voice', 'card', 'wx', 'call'].forEach(t => { if (L.tags[t] && L.tags[t] !== true) m[t] = L.tags[t]; });
      if (L.tags.bounce) m.bounce = true;
      return m;
    }
    deliver(tid, L, key) {
      if (!tid) { this.warn('A message has no thread: ' + key); return; }
      const it = this.db.items[tid];
      if (it && !this.visible(tid)) this.reveal(tid);
      this.layHistory(tid);
      let at = this.s.clock;
      if (L.tags.at && L.tags.at !== true) at = FD.time.norm(L.tags.at);
      else if (L.who !== 'sandy') { this.s.clock = FD.time.add(this.s.clock, 1); at = this.s.clock; }
      const m = this.msgFrom(L, key, at);
      (this.s.threads[tid] = this.s.threads[tid] || []).push(m);
      if (m.once && !this.s.once[m.once]) this.s.once[m.once] = 'sealed';
      if (m.photo) this.reveal(m.photo);
      if (m.shot) this.reveal(m.shot);
      (L.tags.set || []).forEach(f => this.fact(f));
      (L.tags.unset || []).forEach(f => this.unfact(f));
      if (L.who !== 'sandy' && this.viewing !== tid) {
        this.s.unread[tid] = (this.s.unread[tid] || 0) + 1;
        this.emit('notify', { thread: tid, msg: m });
      }
      this.changed();
    }
    choose(tid, k) {
      const L = this.s.lanes[tid];
      if (!L || !L.wait) return;
      const sc = this.db.scenes[L.sc], j = L.wait.opts[k];
      if (j == null) return;
      const line = sc.lines[j], after = L.wait.after;
      // remember which option it was, counted from the first of the set, hidden ones included
      const start = L.wait.start != null ? L.wait.start : FD.groupStart(sc, j);
      (this.s.picks = this.s.picks || {})[sc.id + ':' + start] = j - start;
      L.wait = null;
      // what Sandy sends keeps the choice's display tags (its English, a bounce), never its flags
      const shown = {};
      ['tr', 'bounce', 'voice'].forEach(t => { if (line.tags[t] != null) shown[t] = line.tags[t]; });
      if (!line.action) this.deliver(sc.thread, { who: 'sandy', text: line.text, tags: shown }, `${sc.id}:${j}`);
      (line.tags.set || []).forEach(f => this.fact(f));
      (line.tags.unset || []).forEach(f => this.unfact(f));
      if (line.target) this.finish(L, line.target === 'END' ? null : line.target);
      else L.i = after;
      this.step(tid);
      this.changed();
    }
    /* look again at which options a waiting set offers, after something they depend on has changed */
    refreshWait(tid) {
      const L = this.s.lanes[tid], sc = L && this.db.scenes[L.sc];
      if (!L || !L.wait || !sc) return;
      const start = L.wait.start != null ? L.wait.start : FD.groupStart(sc, L.wait.opts[0]);
      const opts = [];
      for (let j = start; sc.lines[j] && sc.lines[j].type === 'choice'; j++) if (this.test(sc.lines[j].cond)) opts.push(j);
      if (opts.length) L.wait.opts = opts;
      this.changed();
    }
    think(text) {
      this.s.log.push({ text, at: this.s.clock });
      this.emit('thought', text);
      this.changed();
    }

    /* things the player does */
    open(tid) {
      this.viewing = tid;
      if (tid) { this.s.unread[tid] = 0; this.fact('open:' + tid); }
      this.changed();
    }
    seen(id) { return this.has('seen:' + id); }
    see(id) {
      if (this.seen(id)) return;
      const it = this.db.items[id];
      this.fact('seen:' + id);
      if (it && it.def.think && !(it.def.lock && this.locked(id))) this.think(it.def.think);
      this.changed();
    }
    pinned(id) { return this.s.pinned.includes(id); }
    pin(id) {
      if (this.pinned(id)) return;
      this.s.pinned.unshift(id);
      this.fact('pin:' + id);
      this.emit('pinned', id);
      this.changed();
    }
    unpin(id) {
      const i = this.s.pinned.indexOf(id);
      if (i < 0) return;
      this.s.pinned.splice(i, 1);
      this.unfact('pin:' + id);
      this.changed();
    }
    openOnce(id) {
      if (this.s.once[id] !== 'sealed') return false;
      this.s.once[id] = 'open';
      this.fact('once-open:' + id);
      this.changed();
      return true;
    }
    pinOnce(id, k) {
      if (this.s.once[id] !== 'open' || this.s.onceSeg[id] != null) return false;
      this.s.onceSeg[id] = k;
      this.pin(`${id}.${k + 1}`);
      return true;
    }
    closeOnce(id) {
      if (this.s.once[id] !== 'open') return;
      this.s.once[id] = 'gone';
      this.fact('once-gone:' + id);
      this.changed();
    }
    locked(id) { const it = this.db.items[id]; return !!(it && it.def.lock) && !this.has('unlocked:' + id); }
    unlock(id, code) {
      const d = this.db.items[id].def, lock = d.lock;
      code = String(code).trim();
      if (!lock || !this.locked(id)) return { ok: true };
      if ((lock.codes || []).includes(code)) {
        this.fact('unlocked:' + id);
        if (d.think) this.think(d.think);
        this.changed();
        return { ok: true };
      }
      const n = this.s.tries[id] = (this.s.tries[id] || 0) + 1;
      const w = lock.wrong || {};
      const say = w[code] || (n >= 3 && w.stuck) || w['*'] || 'That’s not it.';
      this.think(say);
      return { ok: false, say };
    }
    usedAsProof(id) { return Object.values(this.s.solved).some(x => x.proof === id); }
    answer(qid, opt, proof) {
      const q = this.db.items[qid].def;
      if (this.s.solved[qid]) return { ok: true, text: q.right };
      this.s.tries[qid] = (this.s.tries[qid] || 0) + 1;
      let res;
      if (opt == null || opt === '') res = { ok: false, text: 'Pick an answer first.' };
      else if (+opt !== q.answer) res = { ok: false, text: (q.wrongs && q.wrongs[+opt]) || q.wrong || 'That doesn’t fit what I’ve found.' };
      else if (!proof) res = { ok: false, text: 'I believe it. Now I need to show it: pick the evidence.' };
      else if (!q.proof.includes(proof)) res = { ok: false, text: q.weak || 'That doesn’t prove it.' };
      else {
        this.s.solved[qid] = { opt: +opt, proof, at: this.s.clock };
        res = { ok: true, text: q.right };
        this.fact('solved:' + qid);
        if (this.db.questions.filter(x => x.ch === q.ch).every(x => this.s.solved[x.id])) this.fact('solved:' + q.ch);
      }
      this.changed();
      return res;
    }
    hint() {
      this.s.hints = (this.s.hints || 0) + 1;
      const h = this.db.hints.find(x => x.ch === this.s.ch && this.test(x.when));
      return h ? h.text : 'I should go through everything again, slowly, and pin what matters.';
    }
  }
  FD.Game = Game;

  /* ---------- content check ---------- */
  const FACT_KINDS = { seen: 'item', pin: 'item', reveal: 'item', open: 'thread', device: 'device', scene: 'scene', start: 'scene', solved: 'solved', unlocked: 'lockable', 'once-open': 'once', 'once-gone': 'once', chapter: 'chapter', ended: 'chapter', profile: 'person', moments: 'person', blocked: 'person' };
  const CALLS = /^(noanswer|declined|cancelled|\d{1,2}:\d\d)$/;
  /* house rules: no emojis anywhere, no ages */
  const EMOJI = /\p{Extended_Pictographic}|\u{FE0F}/u;
  const AGE = /\b\d{1,2}\s*(?:years?\s*old|y\/?o|yrs?\s*old)\b|\baged\s+\d|\d{1,2}\s*岁|[女男]\s?\d{2}\b|\b(?:turning|turned)\s+\d{1,2}\b|\b\d{1,2}(?:st|nd|rd|th)\s+birthday/i;
  const COMMANDS = ['reveal', 'run', 'set', 'unset', 'clock', 'card', 'thought', 'block', 'signout', 'end'];

  FD.check = function (db) {
    const E = db.problems.slice(), W = [];
    const flags = new Set(['ipad-signed-out', 'pilot-ended']);
    const started = new Set();
    const chIds = new Set(db.chapters.map(c => c.id));
    const cmdsOf = src => String(src || '').split(/[;\n]/).map(x => x.trim()).filter(Boolean);
    const noteFlags = cmd => { const [n, ...a] = cmd.split(/\s+/); if (n === 'set') a.forEach(f => flags.add(f)); };
    Object.values(db.scenes).forEach(sc => sc.lines.forEach(L => {
      (L.tags.set || []).forEach(f => flags.add(f));
      if (L.type === 'cmd') noteFlags(L.cmd);
    }));
    db.triggers.forEach(t => cmdsOf(t.do).forEach(noteFlags));

    const isType = (id, type) => db.items[id] && db.items[id].type === type;
    const checkFact = (f, where) => {
      const m = f.match(/^([a-z-]+):(.+)$/);
      if (!m) { if (!flags.has(f)) W.push(`${where}: "${f}" is never set anywhere`); return; }
      const [, k, id] = m;
      const ok = {
        item: () => !!db.items[id], thread: () => isType(id, 'thread'), device: () => isType(id, 'device'),
        scene: () => !!db.scenes[id], lockable: () => !!(db.items[id] && db.items[id].def.lock), once: () => isType(id, 'once'),
        chapter: () => chIds.has(id), solved: () => chIds.has(id) || isType(id, 'question'), person: () => !!db.people[id]
      }[FACT_KINDS[k]];
      if (!ok) W.push(`${where}: "${k}:" is not a kind of fact the game records`);
      else if (!ok()) E.push(`${where}: "${f}" points at "${id}", which doesn't exist`);
    };
    const checkCond = (c, where) => {
      if (!c || c === true) return;
      String(c).trim().split(/\s+/).forEach(tok => tok.replace(/^!/, '').split('|').forEach(f => checkFact(f, where)));
    };
    const checkCmd = (cmd, where) => {
      const [n, ...a] = cmd.trim().split(/\s+/);
      if (!COMMANDS.includes(n)) { E.push(`${where}: unknown command "! ${n}"`); return; }
      if (n === 'reveal') a.forEach(id => { if (!db.items[id]) E.push(`${where}: "! reveal ${id}", but nothing has that id`); });
      if (n === 'run') a.forEach(id => { if (!db.scenes[id]) E.push(`${where}: "! run ${id}", but no scene has that name`); else started.add(id); });
      if (n === 'block') a.forEach(id => { if (!db.people[id]) E.push(`${where}: "! block ${id}", but nobody is called that`); });
    };
    /* the chat app's own kinds of message */
    const checkTags = (L, w) => {
      const t = L.tags;
      if (t.card && (t.card === true || !db.people[t.card])) E.push(`${w}: {card ${t.card === true ? '' : t.card}} needs the id of someone in people`);
      if (t.wx && !FD.WX.includes(t.wx)) E.push(`${w}: {wx ${t.wx === true ? '' : t.wx}} isn't one of: ${FD.WX.join(', ')}`);
      if (t.voice && !/^\d{1,2}$/.test(t.voice)) E.push(`${w}: {voice ${t.voice === true ? '' : t.voice}} needs the length in seconds, like {voice 12}`);
      if (t.call && !CALLS.test(t.call)) E.push(`${w}: {call ${t.call === true ? '' : t.call}} needs noanswer, declined, cancelled or a length like 4:12`);
      if (t.wx && L.who !== 'sys' && !['accepted', 'recall'].includes(t.wx)) W.push(`${w}: {wx ${t.wx}} is usually on a "sys:" line`);
    };

    Object.values(db.scenes).forEach(sc => {
      const where = `${sc.ch} › ${sc.id}`;
      if (sc.thread && !isType(sc.thread, 'thread')) E.push(`${where}: no thread called "@${sc.thread}"`);
      sc.lines.forEach((L, i) => {
        const w = `${where}, line ${i + 1}`;
        checkCond(L.cond, w);
        if (L.type === 'msg') {
          if (!db.people[L.who]) E.push(`${w}: nobody called "${L.who}" (add them to people)`);
          if (!sc.thread) E.push(`${w}: a message in a scene with no thread (add @thread to its === line)`);
          if (L.tags.photo && !isType(L.tags.photo, 'photo')) E.push(`${w}: no photo called "${L.tags.photo}"`);
          if (L.tags.shot && !isType(L.tags.shot, 'shot')) E.push(`${w}: no screenshot called "${L.tags.shot}"`);
          if (L.tags.at && L.tags.at !== true && !FD.time.norm(L.tags.at)) E.push(`${w}: {at ${L.tags.at}} is not a date and time`);
          checkTags(L, w);
        }
        if (L.type === 'choice') checkTags(L, w);
        if ((L.type === 'choice' || L.type === 'goto') && L.target) {
          if (L.target !== 'END' && !db.scenes[L.target]) E.push(`${w}: "-> ${L.target}", but no scene has that name`);
          else started.add(L.target);
        }
        if (L.type === 'choice' && !sc.thread) E.push(`${w}: a choice in a scene with no thread`);
        if (L.type === 'cmd') checkCmd(L.cmd, w);
      });
    });
    db.triggers.forEach(t => {
      const w = `${t.ch} › ${t.id}`;
      if (!t.when) E.push(`${w}: needs "when"`);
      checkCond(t.when, w);
      if (!t.do) E.push(`${w}: has nothing to do`);
      cmdsOf(t.do).forEach(c => checkCmd(c, w));
    });
    db.hints.forEach((h, i) => { checkCond(h.when, `${h.ch} › hint ${i + 1}`); if (!h.text) E.push(`${h.ch} › hint ${i + 1}: has no text`); });
    db.questions.forEach(q => {
      const w = `${q.ch} › question ${q.id}`;
      if (!Array.isArray(q.options) || q.answer == null || q.options[q.answer] == null) E.push(`${w}: "answer" must be the number of one of the options (counting from 0)`);
      if (!(q.proof || []).length) E.push(`${w}: needs at least one proof`);
      (q.proof || []).forEach(p => { if (!db.items[p]) E.push(`${w}: proof "${p}", but nothing has that id`); });
      if (!q.right) W.push(`${w}: has no "right" line`);
    });
    db.chapters.forEach(ch => {
      const st = ch.start || {};
      if (st.run) { if (!db.scenes[st.run]) E.push(`${ch.id}: start scene "${st.run}" doesn't exist`); else started.add(st.run); }
      if (!st.clock || !FD.time.norm(st.clock)) E.push(`${ch.id}: start.clock must be like "2026-11-30 21:47"`);
    });
    db.chapters.forEach(ch => (ch.threads || []).forEach(t => (t._history || []).forEach((L, i) => {
      const w = `${ch.id} › history of ${t.id}, line ${i + 1}`;
      if (L.type !== 'msg') { E.push(`${w}: a history can only hold messages`); return; }
      if (!db.people[L.who]) E.push(`${w}: nobody called "${L.who}" (add them to people)`);
      checkTags(L, w);
    })));
    db.loose.forEach((x, i) => {
      const w = `${x.ch} › loose end ${i + 1}`;
      if (!x.q) E.push(`${w}: needs a question ("q")`);
      if (!x.when) E.push(`${w}: needs "when"`);
      checkCond(x.when, w);
    });
    Object.values(db.items).forEach(it => {
      const d = it.def, w = `${it.ch} › ${it.type} ${it.id}`;
      if (it.type === 'mail' && !['sandy', 'daisy'].includes(it.owner)) E.push(`${w}: owner must be "sandy" or "daisy"`);
      if (it.type === 'hist' && !['sandy', 'daisy'].includes(it.owner)) E.push(`${w}: owner must be "sandy" or "daisy"`);
      if (it.type === 'moment') {
        if (!db.people[d.who]) E.push(`${w}: nobody called "${d.who}"`);
        if (!FD.time.norm(d.at)) E.push(`${w}: "at" must be like "2026-11-25 21:10"`);
        (d.likes || []).forEach(p => { if (!db.people[p]) E.push(`${w}: a like from "${p}", who isn't in people`); });
        (d.comments || []).forEach(c => { if (!db.people[c.who]) E.push(`${w}: a comment from "${c.who}", who isn't in people`); });
        (d.photos || []).forEach((p, k) => { if (!p || !p.src) E.push(`${w}: photo ${k + 1} needs src`); else if (!p.alt) W.push(`${w}: photo ${k + 1} has no alt text`); });
        if (!d.text && !(d.photos || []).length) E.push(`${w}: a post needs text or a photo`);
      }
      if (it.type === 'mail' && !FD.time.norm(d.date)) E.push(`${w}: date must be like "2026-10-02 16:20"`);
      if (it.type === 'hist' && !FD.time.norm(d.at)) E.push(`${w}: "at" must be like "2026-11-22 08:51"`);
      if (it.type === 'photo' && !d.src) E.push(`${w}: needs src`);
      if (it.type === 'photo' && !FD.time.norm(d.taken)) E.push(`${w}: "taken" must be like "2026-11-23 22:41"`);
      if (it.type === 'note' && d.lock && !(d.lock.codes || []).length) E.push(`${w}: a locked note needs codes`);
      if (it.type === 'thread' && d.with && !db.people[d.with]) E.push(`${w}: nobody called "${d.with}"`);
    });
    Object.keys(db.evidence).forEach(id => { if (!db.items[id]) W.push(`evidence label for "${id}", but nothing has that id`); });
    db.triggers.forEach(t => cmdsOf(t.do).forEach(c => { const [n, ...a] = c.split(/\s+/); if (n === 'run') a.forEach(x => started.add(x)); }));
    Object.keys(db.scenes).forEach(id => { if (!started.has(id)) W.push(`scene "${id}" is never started: no "->", "! run" or trigger points at it`); });
    const terms = new Set();
    db.dict.forEach(d => { if (terms.has(d.term)) W.push(`dictionary: "${d.term}" appears twice`); terms.add(d.term); });

    // house rules: scan every piece of text a player can see
    const strings = (v, path, out) => {
      if (typeof v === 'string') out.push([path, v]);
      else if (Array.isArray(v)) v.forEach((x, i) => strings(x, `${path}[${i}]`, out));
      else if (v && typeof v === 'object') Object.keys(v).forEach(k => { if (k[0] !== '_') strings(v[k], `${path}.${k}`, out); });
      return out;
    };
    db.chapters.forEach(ch => {
      const all = [];
      ['title', 'kicker', 'when', 'endText', 'people', 'devices', 'threads', 'mail', 'history', 'photos', 'notes', 'shots', 'moments', 'loose', 'questions', 'hints', 'dictionary', 'evidence', 'triggers'].forEach(k => strings(ch[k], `${ch.id}.${k}`, all));
      String(ch.script || '').split(/\r?\n/).forEach((l, i) => { if (!/^\s*#/.test(l)) all.push([`${ch.id} script line ${i + 1}`, l]); });
      all.forEach(([where, s]) => {
        const e = s.match(EMOJI);
        if (e) E.push(`${where}: has an emoji ("${e[0]}"); the house rules say no emojis`);
        const a = s.match(AGE);
        if (a) W.push(`${where}: "${a[0]}" looks like an age; the house rules say no ages`);
      });
    });

    const stats = {};
    db.chapters.forEach(ch => {
      const said = [ch.script || ''];
      (ch.threads || []).forEach(t => said.push(t.history || ''));
      const shown = [];
      ['mail', 'history', 'photos', 'notes', 'shots', 'moments', 'loose', 'questions', 'hints', 'dictionary'].forEach(k => strings(ch[k], k, shown));
      const text = said.join('\n').split(/\r?\n/).filter(l => !/^\s*(#|===)/.test(l)).join('\n').replace(/\{[^{}]*\}/g, ' ')
        + '\n' + shown.filter(([p]) => !/\.(id|src|owner|when|at|date|taken|edited|tz|who|img)$/.test(p) && !/likes\[\d+\]$/.test(p)).map(x => x[1]).join('\n');
      stats[ch.id] = {
        words: (text.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length,
        hanzi: (text.match(/[\u3400-\u9fff]/g) || []).length,
        scenes: Object.values(db.scenes).filter(s => s.ch === ch.id).length,
        review: ((ch.script || '').match(/#\s*REVIEW/g) || []).length
      };
    });
    return { errors: E, warnings: W, stats };
  };

  /* ---------- travel codes ----------
     A travel code carries a game to any browser in a few dozen characters: "harbour-7KQ2M-R9XTA-...".
     It doesn't hold the game. It records what the player decided up to a log point (the option taken
     at every choice, what was pinned, which questions were solved and with what), and FD.replay plays
     the story through again with those decisions. The player's own code goes in front and is part of
     the checksum, so a typo anywhere is caught.
     Bits: a header (format, target chapter, which log point in it, hints used), then one section per
     chapter up to the target, each with its length (so a story that has changed can skip it) and a
     6-bit fingerprint of the chapter's layout. Text: a 16-bit checksum and the bits, in Crockford
     base 32 (no I, L, O or U), in groups of five. */
  const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const TRAVEL_V = 1;
  const PIN_TYPES = ['mail', 'hist', 'photo', 'note', 'shot', 'moment', 'msg', 'seg'];
  const bitsFor = n => (n <= 1 ? 0 : Math.ceil(Math.log2(n)));
  const put = (a, v, n) => { for (let i = n - 1; i >= 0; i--) a.push((v >>> i) & 1); };
  function reader(a) {
    let i = 0;
    return {
      get(n) { if (i + n > a.length) throw new Error('bad'); let v = 0; for (let k = 0; k < n; k++) v = v * 2 + a[i++]; return v; },
      get at() { return i; }, set at(v) { i = v; }
    };
  }
  const toB32 = bits => { let s = ''; for (let i = 0; i < bits.length; i += 5) { let v = 0; for (let k = 0; k < 5; k++) v = v * 2 + (bits[i + k] || 0); s += B32[v]; } return s; };
  const fromB32 = str => { const a = []; for (const c of str) put(a, B32.indexOf(c), 5); return a; };
  function crc16(bytes) {
    let c = 0xffff;
    for (const x of bytes) { c ^= x << 8; for (let k = 0; k < 8; k++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff; }
    return c;
  }
  function checkBytes(word, bits) {
    const w = new TextEncoder().encode(word), out = new Uint8Array(w.length + 1 + Math.ceil(bits.length / 8));
    out.set(w); out[w.length] = 0;
    bits.forEach((b, i) => { if (b) out[w.length + 1 + (i >> 3)] |= 0x80 >> (i & 7); });
    return out;
  }
  /* what each chapter's section holds, worked out from the story itself */
  function layout(db) {
    if (db._travel) return db._travel;
    const cardsIn = src => (String(src || '').match(/(^|[;\n])\s*card\b/g) || []).length;
    // things whose having been looked at changes the story (a seen: in a scene or a trigger, not a hint):
    // a code records whether each had been looked at by its log point. neg: something tests that it hasn't.
    const watched = {};
    const scan = cond => String(cond || '').trim().split(/\s+/).filter(Boolean).forEach(tok => {
      const neg = tok[0] === '!';
      (neg ? tok.slice(1) : tok).split('|').forEach(f => {
        const m = f.match(/^seen:(.+)$/);
        if (!m || !db.items[m[1]]) return;
        const w = watched[m[1]] = watched[m[1]] || { neg: false };
        if (neg) w.neg = true;
      });
    });
    Object.values(db.scenes).forEach(sc => sc.lines.forEach(L => scan(L.cond)));
    db.triggers.forEach(t => scan(t.when));
    const chapters = db.chapters.map(ch => {
      const scenes = Object.values(db.scenes).filter(sc => sc.ch === ch.id).sort((a, b) => (a.line || 0) - (b.line || 0));
      const groups = [], gi = {};
      let cards = 0;
      scenes.forEach(sc => sc.lines.forEach((L, i) => {
        if (L.type === 'cmd' && /^card\b/.test(L.cmd)) cards++;
        if (L.type !== 'choice' || (i > 0 && sc.lines[i - 1].type === 'choice')) return;
        let j = i;
        while (sc.lines[j] && sc.lines[j].type === 'choice') j++;
        gi[sc.id + ':' + i] = groups.length;
        groups.push({ sc: sc.id, start: i, size: j - i });
      }));
      db.triggers.forEach(t => { if (t.ch === ch.id) cards += cardsIn(t.do); });
      const items = Object.values(db.items).filter(it => it.ch === ch.id);
      const pins = PIN_TYPES.flatMap(t => items.filter(it => it.type === t).map(it => it.id));
      const qs = db.questions.filter(q => q.ch === ch.id);
      const locks = items.filter(it => it.def.lock && (it.type === 'device' || it.type === 'note')).map(it => it.id);
      const watch = Object.keys(watched).filter(id => db.items[id].ch === ch.id).sort();
      const sig = [groups.map(g => g.sc + '=' + g.size).join(','), pins.join(','), qs.map(q => q.id + '=' + q.proof.join('+')).join(','), locks.join(','), watch.join(','), cards].join('|');
      return { id: ch.id, groups, gi, pins, qs, locks, watch, hash: parseInt(FD.hash(sig), 36) & 63 };
    });
    return (db._travel = { chapters, watched, byId: Object.fromEntries(chapters.map(c => [c.id, c])) });
  }
  /* the sets of choices that lanes are waiting at (or part-way through a scene towards) at this moment:
     the player hadn't chosen there yet, so a replay must leave them waiting too */
  function stopsIn(db, s, lay) {
    const out = [];
    Object.values(s.lanes || {}).forEach(L => {
      const sc = L.sc && db.scenes[L.sc];
      if (!sc || sc.ch !== lay.id) return;
      let start = null;
      if (L.wait && L.wait.opts && L.wait.opts.length) start = L.wait.start != null ? L.wait.start : FD.groupStart(sc, L.wait.opts[0]);
      else {
        for (let j = L.i || 0; j < sc.lines.length; j++) {
          const t = sc.lines[j].type;
          if (t === 'choice') { start = FD.groupStart(sc, j); break; }
          if (t === 'goto' && !sc.lines[j].cond) break;
        }
      }
      const k = start == null ? null : lay.gi[sc.id + ':' + start];
      if (k != null && !out.includes(k)) out.push(k);
    });
    return out;
  }
  function putLen(a, n) { if (n < 1023) put(a, n, 10); else { put(a, 1023, 10); put(a, n, 16); } }
  function getLen(r) { const n = r.get(10); return n < 1023 ? n : r.get(16); }

  FD.travel = {
    /* the travel code of a game at a log point, without the player's code or the checksum */
    pack(db, s, target) {
      const T = layout(db), tci = db.chapters.findIndex(c => c.id === target.ch);
      if (tci < 0) throw new Error('no such chapter');
      if (tci > 15 || target.n > 31) throw new Error('too far for a travel code');
      let approx = !!s.picksPartial || !s.picks;
      const picks = s.picks || {}, pinned = new Set(s.pinned || []), solved = s.solved || {}, tries = s.tries || {}, facts = s.facts || {};
      const body = [];
      for (let c = 0; c <= tci; c++) {
        const L = T.chapters[c], b = [];
        L.groups.forEach(g => { let v = picks[g.sc + ':' + g.start]; if (!(v >= 0 && v < g.size)) v = 0; put(b, v, bitsFor(g.size)); });
        const stops = stopsIn(db, s, L);
        if (stops.length > 3) approx = true;
        put(b, Math.min(3, stops.length), 2);
        stops.slice(0, 3).forEach(k => put(b, k, Math.max(1, bitsFor(L.groups.length))));
        L.pins.forEach(id => put(b, pinned.has(id) ? 1 : 0, 1));
        L.qs.forEach(q => {
          const so = solved[q.id];
          put(b, so ? 1 : 0, 1);
          if (so) { let k = q.proof.indexOf(so.proof); if (k < 0 || k > 7) { k = 0; approx = true; } put(b, k, 3); }
          put(b, Math.min(7, tries[q.id] || 0), 3);
        });
        L.locks.forEach(id => { put(b, facts['unlocked:' + id] ? 1 : 0, 1); put(b, Math.min(3, tries[id] || 0), 2); });
        L.watch.forEach(id => put(b, facts['seen:' + id] ? 1 : 0, 1));
        putLen(body, b.length);
        put(body, L.hash, 6);
        body.push(...b);
      }
      const a = [];
      put(a, TRAVEL_V, 4); put(a, approx ? 1 : 0, 1); put(a, tci, 4); put(a, target.n, 5); put(a, Math.min(31, s.hints || 0), 5);
      a.push(...body);
      while (a.length % 5) a.push(0);
      return { payload: toB32(a), approx };
    },
    /* the full travel code: the player's code, then the checksum and the record in groups of five */
    format(word, payload) {
      if (!payload) return '';
      const w = FD.normWord(word), P = fromB32(payload);
      const a = [];
      put(a, crc16(checkBytes(w, P)), 16);
      a.push(...P, 0, 0, 0, 0);
      const text = toB32(a).match(/.{1,5}/g).join('-');
      return w ? w + '-' + text : text;
    },
    /* read a travel code typed by the player. Throws Error('bad') for a code that doesn't check out,
       and Error('newer') for one made by a version of the game with more chapters. */
    decode(db, input) {
      const toks = String(input || '').normalize('NFKC').trim().replace(/\s+/g, '-').split('-').filter(Boolean);
      let why = 'bad';
      // the player's code may itself have hyphens: try each place it could end, and keep the one that checks out
      for (let cut = 0; cut < toks.length; cut++) {
        const word = FD.normWord(toks.slice(0, cut).join('-'));
        const text = toks.slice(cut).join('').toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1');
        if (text.length < 6 || !/^[0-9A-HJKMNP-TV-Z]+$/.test(text)) continue;
        const bits = fromB32(text), P = bits.slice(16, bits.length - 4);
        if (bits.slice(bits.length - 4).some(x => x)) continue;
        let crc = 0;
        for (let i = 0; i < 16; i++) crc = crc * 2 + bits[i];
        if (crc16(checkBytes(word, P)) !== crc) continue;
        try { const d = FD.travel.unpack(db, P); d.word = word; d.payload = toB32(P); return d; }
        catch (e) { if (e.message === 'newer') why = 'newer'; }
      }
      throw new Error(why);
    },
    unpack(db, P) {
      const T = layout(db), r = reader(P);
      const v = r.get(4);
      if (v !== TRAVEL_V) throw new Error(v > TRAVEL_V ? 'newer' : 'bad');
      const approx = !!r.get(1), tci = r.get(4), n = r.get(5), hints = r.get(5);
      if (tci >= T.chapters.length) throw new Error('newer');
      const sections = [];
      for (let c = 0; c <= tci; c++) {
        const len = getLen(r), hash = r.get(6), end = r.at + len, L = T.chapters[c];
        if (end > P.length) throw new Error('bad');
        if (L.hash !== hash) { sections.push({ ok: false, ch: L.id }); r.at = end; continue; }
        const sec = { ok: true, ch: L.id, picks: [], stops: new Set(), pins: [], solved: {}, tries: {}, unlocked: [], seen: [], unseen: [] };
        L.groups.forEach(g => { const k = r.get(bitsFor(g.size)); sec.picks.push(k < g.size ? k : 0); });
        const ns = r.get(2);
        for (let k = 0; k < ns; k++) sec.stops.add(r.get(Math.max(1, bitsFor(L.groups.length))));
        L.pins.forEach(id => { if (r.get(1)) sec.pins.push(id); });
        L.qs.forEach(q => { if (r.get(1)) sec.solved[q.id] = q.proof[r.get(3)] || q.proof[0]; const t = r.get(3); if (t) sec.tries[q.id] = t; });
        L.locks.forEach(id => { if (r.get(1)) sec.unlocked.push(id); const t = r.get(2); if (t) sec.tries[id] = t; });
        L.watch.forEach(id => (r.get(1) ? sec.seen : sec.unseen).push(id));
        // the layout matched but the bits don't fit it: a damaged code
        if (r.at !== end) throw new Error('bad');
        sections.push(sec);
      }
      // what is left is padding
      if (P.length - r.at >= 5 || P.slice(r.at).some(x => x)) throw new Error('bad');
      return { v, approx, target: { ch: tci, n }, hints, sections };
    },
    layout
  };

  /* ---------- replay: rebuilds a game from a travel code ----------
     Plays the story from the start with nobody watching (instant text, a manual timer queue), taking
     the recorded option at each choice, pinning what was pinned and solving what was solved, and stops
     the moment the code's log point is reached, its card still showing, just as a real log point is
     saved. It is lazy about looking at things, because some choices depend on what Sandy has NOT seen
     yet: it only opens what a recorded choice or a waiting trigger needs.
     Returns { ok, state, approx, lost, notes, error }: approx when some detail had to be guessed, lost
     when the story has changed since the code was made and some earlier choices couldn't be carried over. */
  FD.replay = function (db, code, opts) {
    opts = opts || {};
    const T = layout(db);
    const res = { ok: false, approx: !!code.approx, lost: false, notes: [] };
    const guess = why => { res.approx = true; if (res.notes.length < 30) res.notes.push(why); };
    const tci = code.target.ch, tch = db.chapters[tci];
    if (!tch) { res.error = 'newer'; return res; }
    const secs = {};
    db.chapters.forEach((ch, c) => { secs[ch.id] = c <= tci ? code.sections[c] || { ok: false } : null; });
    code.sections.forEach(x => { if (!x.ok) res.lost = true; });
    // if the target chapter itself has changed, its time cards may have too: go to its start
    const tn = secs[tch.id].ok ? code.target.n : 0;
    const want = { pins: new Set(), solved: {}, unlocked: new Set(), tries: {}, seen: new Set(), unseen: new Set() };
    code.sections.forEach(x => {
      if (!x.ok) return;
      x.pins.forEach(id => want.pins.add(id));
      Object.assign(want.solved, x.solved);
      x.unlocked.forEach(id => want.unlocked.add(id));
      Object.assign(want.tries, x.tries);
      x.seen.forEach(id => want.seen.add(id));
      x.unseen.forEach(id => want.unseen.add(id));
    });
    const known = id => { const it = db.items[id]; return !!(it && secs[it.ch] && secs[it.ch].ok); };

    const queue = [];
    const g = new Game(db, null, { speed: 0, scheduler: { set: f => { queue.push(f); return queue.length; }, clear: () => {} } });
    let hit = false;
    g.on((kind, d) => { if (kind === 'logpoint' && !hit && d.ch === tch.id && d.n === tn) hit = true; });
    g.newGame();

    const delivered = () => {
      const set = new Set();
      Object.values(g.s.threads).forEach(ms => ms.forEach(m => { if (m.pin) set.add(m.pin); if (m.shot) set.add(m.shot); }));
      return set;
    };
    const canPin = (id, del) => {
      const it = db.items[id];
      if (!it || g.pinned(id)) return false;
      if (it.type === 'msg' || it.type === 'shot') return del.has(id);
      if (it.type === 'seg' || it.type === 'once') return false;
      return g.canSee(id) && !(it.def.lock && g.locked(id));
    };
    const canSeeNow = (id, del) => { const it = db.items[id]; return !!it && (g.canSee(id) || del.has(id)); };
    // one thing the player could do to make a fact true, or null
    const doer = (f, del) => {
      const m = f.match(/^([a-z-]+):(.+)$/);
      if (!m) return null;
      const [, k, id] = m, it = db.items[id];
      switch (k) {
        // something the player hadn't looked at by the log point stays unlooked at
        case 'seen': return !g.seen(id) && !want.unseen.has(id) && canSeeNow(id, del) ? () => g.see(id) : null;
        case 'pin': return it && !g.pinned(id) && it.type !== 'once' && (it.type === 'seg' || canPin(id, del) || want.pins.has(id)) ? () => g.pin(id) : null;
        case 'profile': return db.people[id] ? () => g.viewProfile(id) : null;
        case 'moments': return db.people[id] && g.contact(id) ? () => g.viewMoments(id) : null;
        case 'open': return g.visible(id) ? () => { g.open(id); g.open(null); } : null;
        case 'unlocked': return it && g.locked(id) && (it.type === 'device' ? g.visible(id) : g.canSee(id)) ? () => { g.unlock(id, it.def.lock.codes[0]); if (it.type === 'note') g.see(id); } : null;
        case 'once-open': return g.s.once[id] === 'sealed' ? () => g.openOnce(id) : null;
        case 'once-gone': return g.s.once[id] === 'sealed' || g.s.once[id] === 'open' ? () => { g.openOnce(id); g.closeOnce(id); } : null;
      }
      return null;
    };
    // the parts of a condition that are false, each with a way to make it true (or none)
    const missing = (cond, del) => String(cond || '').trim().split(/\s+/).filter(Boolean).flatMap(tok => {
      const neg = tok[0] === '!', alts = (neg ? tok.slice(1) : tok).split('|');
      const ok = alts.some(f => g.has(f));
      if (neg) return ok ? [{ tok, fn: null }] : [];
      if (ok) return [];
      const fn = alts.map(f => doer(f, del)).find(Boolean);
      return [{ tok, fn: fn || null }];
    });
    const groupOf = L => {
      const sc = db.scenes[L.sc];
      if (!sc || !L.wait) return {};
      const start = L.wait.start != null ? L.wait.start : FD.groupStart(sc, L.wait.opts[0]);
      const lay = T.byId[sc.ch];
      return { sc, start, gi: lay ? lay.gi[sc.id + ':' + start] : null, sec: secs[sc.ch] };
    };
    const stopped = L => { const x = groupOf(L); return !!(x.sec && x.sec.ok && x.gi != null && x.sec.stops.has(x.gi)); };
    const decide = L => {
      const { sc, start, gi, sec } = groupOf(L);
      let j = L.wait.opts[0];
      // a chapter the code knows: the recorded option; one that has changed since: the first on offer
      if (sec && sec.ok && gi != null) {
        const pick = start + sec.picks[gi];
        if (!L.wait.opts.includes(pick)) {
          // try to make the recorded option available, as the player once found it
          const line = sc.lines[pick];
          missing(line && line.cond, delivered()).forEach(x => { if (x.fn && !hit) x.fn(); });
          if (hit) return;
          g.refreshWait(L.id);
        }
        if (L.wait.opts.includes(pick)) j = pick;
        else guess(`${sc.id}: option ${pick - start + 1} was no longer offered`);
      }
      g.choose(L.id, L.wait.opts.indexOf(j));
    };
    const actions = () => {
      g.list('thread').forEach(it => { if (!hit && !g.has('open:' + it.id)) g.open(it.id); });
      g.open(null);
      const may = id => (known(id) ? want.unlocked.has(id) : true);
      g.list('device').forEach(it => { if (!hit && g.locked(it.id) && may(it.id)) g.unlock(it.id, it.def.lock.codes[0]); });
      g.list('note').forEach(it => {
        if (hit || !g.locked(it.id) || !g.canSee(it.id) || !(known(it.id) && want.unlocked.has(it.id))) return;
        g.unlock(it.id, it.def.lock.codes[0]);
        if (!hit && !want.unseen.has(it.id)) g.see(it.id);
      });
      // recalled messages: open them, keep the line the player kept, and let them go
      Object.keys(g.s.once).forEach(id => {
        if (hit || g.s.once[id] !== 'sealed') return;
        g.openOnce(id);
        const k = db.items[id].def.segs.findIndex((x, i) => want.pins.has(`${id}.${i + 1}`));
        if (!hit && k >= 0) g.pinOnce(id, k);
        if (!hit) g.closeOnce(id);
      });
      const del = delivered();
      want.pins.forEach(id => { if (!hit && canPin(id, del)) g.pin(id); });
      // a question the player solved is answered once its proof is on the board
      Object.keys(want.solved).forEach(qid => {
        const it = db.items[qid], p = want.solved[qid];
        if (!hit && !g.s.solved[qid] && it && g.reached(it.ch) && g.pinned(p)) g.answer(qid, it.def.answer, p);
      });
      // what the player had looked at that the story notices: as soon as it can be, like a player reading
      // things as they come in (last, as looking is what moves the story on). Not if something tests that
      // it hasn't been looked at: then only when a recorded choice or a waiting trigger needs it.
      want.seen.forEach(id => { if (!hit && !T.watched[id].neg && !g.seen(id) && canSeeNow(id, delivered())) g.see(id); });
    };
    // the proof can't be pinned the usual way (the player may have pinned it and taken it off since)
    const answers = () => {
      const del = delivered();
      let did = false;
      Object.keys(want.solved).forEach(qid => {
        const it = db.items[qid];
        if (hit || g.s.solved[qid] || !it || !g.reached(it.ch)) return;
        const p = want.solved[qid];
        if (canPin(p, del) || canSeeNow(p, del)) { g.answer(qid, it.def.answer, p); did = true; }
      });
      return did;
    };
    // nothing moves: do what a waiting trigger needs, and no more
    const unstick = () => {
      const del = delivered();
      const pend = db.triggers.filter(t => !g.s.fired[t.id] && !g.delayed[t.id] && g.reached(t.ch));
      for (const t of pend) {
        const need = missing(t.when, del);
        if (need.length && need.every(x => x.fn)) { need.forEach(x => { if (!hit) x.fn(); }); return true; }
      }
      for (const t of pend) {
        const need = missing(t.when, del);
        if (!need.length || !need.every(x => x.fn || /^solved:/.test(x.tok))) continue;
        guess(`answered questions so that "${t.when}" could happen`);
        need.forEach(x => {
          if (hit) return;
          if (x.fn) return x.fn();
          const id = x.tok.slice(7), qs = db.questions.filter(q => !g.s.solved[q.id] && (q.id === id || q.ch === id));
          qs.forEach(q => { const p = want.solved[q.id] || q.proof.find(p2 => g.pinned(p2)) || q.proof.find(p2 => canPin(p2, del)) || q.proof[0]; if (!hit) g.answer(q.id, q.answer, p); });
        });
        return true;
      }
      // last of all: look at everything there is to see
      const before = Object.keys(g.s.facts).length;
      ['mail', 'hist', 'photo', 'note', 'shot', 'moment'].forEach(t => g.list(t).forEach(it => { if (!hit && g.canSee(it.id) && !g.seen(it.id) && !want.unseen.has(it.id) && !(it.def.lock && g.locked(it.id))) g.see(it.id); }));
      Object.keys(db.people).forEach(pid => { if (!hit && g.contact(pid) && pid !== 'sandy') { g.viewProfile(pid); g.viewMoments(pid); } });
      if (Object.keys(g.s.facts).length !== before) { guess('looked at everything to get going again'); return true; }
      return false;
    };

    const sig = () => [Object.keys(g.s.facts).length, Object.keys(g.s.revealed).length, g.s.pinned.length, Object.keys(g.s.solved).length, g.s.cards.length].join('/');
    let rounds = 0;
    const limit = opts.limit || 20000;
    while (!hit && rounds++ < limit) {
      if (queue.length) { queue.shift()(); continue; }
      if (g.s.cards.length) { g.dismiss(); continue; }
      if (g.s.ended) break;
      // like a player who reads what comes in before replying: everything else first, then the next choice
      const before = sig();
      actions();
      if (hit || sig() !== before) continue;
      const w = Object.values(g.s.lanes).find(L => L.wait && !stopped(L));
      if (w) { decide(w); continue; }
      if (answers() || hit) continue;
      if (unstick()) continue;
      break;
    }
    if (!hit) {
      res.error = 'stuck';
      res.where = `${g.s.ch}: ` + Object.values(g.s.lanes).filter(L => L.sc || L.q.length).map(L => `${L.id} at ${L.sc || '-'} line ${L.i}${L.wait ? ' (waiting)' : ''}`).join('; ');
      res.game = g;
      return res;
    }

    // the log point is reached: put the board back exactly as the code recorded it. At normal speed,
    // so anything this sets off waits (and happens after loading, as it would have in the game)
    // instead of carrying the story past the log point.
    g.opts.speed = 1;
    const s = g.s;
    // a recalled message the player had already dealt with
    Object.keys(s.once).forEach(id => {
      const k = db.items[id].def.segs.findIndex((x, i) => want.pins.has(`${id}.${i + 1}`));
      if (k < 0 || s.once[id] === 'gone') return;
      s.once[id] = 'gone';
      s.onceSeg[id] = k;
      g.fact('once-open:' + id);
      g.fact('once-gone:' + id);
    });
    Object.keys(want.solved).forEach(qid => {
      const it = db.items[qid];
      if (it && !s.solved[qid]) { g.answer(qid, it.def.answer, want.solved[qid]); guess(`${qid} was solved after the replay reached the log point`); }
    });
    s.pinned.slice().forEach(id => { if (known(id) && !want.pins.has(id)) g.unpin(id); });
    want.pins.forEach(id => { if (db.items[id] && !g.pinned(id)) g.pin(id); });
    Object.keys(s.tries).forEach(id => { if (known(id)) delete s.tries[id]; });
    Object.assign(s.tries, want.tries);
    s.hints = code.hints;
    // what the player had certainly read: everything from earlier chapters, and whatever they pinned
    Object.values(db.items).forEach(it => {
      if (!['mail', 'hist', 'photo', 'note', 'shot', 'moment'].includes(it.type) || want.unseen.has(it.id)) return;
      const earlier = db.chapters.findIndex(c => c.id === it.ch) < tci;
      if ((earlier && g.visible(it.id)) || want.pins.has(it.id) || want.seen.has(it.id)) s.facts['seen:' + it.id] = true;
    });
    Object.keys(s.unread).forEach(k => { s.unread[k] = 0; });
    s.lastLog = Object.assign({}, s.lastLog, { payload: null });
    g.sealLog();
    res.ok = true;
    res.state = s;
    res.game = g;
    res.rounds = rounds;
    return res;
  };

  /* ---------- headless playthrough: proves the pilot can be finished ---------- */
  FD.simulate = function (db, opts) {
    opts = opts || {};
    const strategy = opts.strategy || 'first';
    const queue = [];
    // opts.from: carry on from a saved game (as the page would load it) instead of starting a new one
    const g = new Game(db, opts.from ? JSON.parse(JSON.stringify(opts.from)) : null, { speed: 0, scheduler: { set: f => { queue.push(f); return queue.length; }, clear: () => {} } });
    // opts.onLog(state, data): a copy of the game at each log point, taken as the page takes it,
    // once whatever reached the log point has finished
    let logs = [];
    const flush = () => { if (!logs.length) return; g.sealLog(); const copy = JSON.parse(JSON.stringify(g.s)); logs.forEach(d => opts.onLog(copy, d)); logs = []; };
    if (opts.onLog) {
      g.on((kind, d) => { if (kind === 'logpoint') logs.push(d); });
      // each thing the player does is one step: the copy is taken when it has finished, before the next
      let depth = 0;
      ['choose', 'see', 'pin', 'unpin', 'answer', 'open', 'viewProfile', 'viewMoments', 'unlock', 'openOnce', 'pinOnce', 'closeOnce', 'dismiss'].forEach(m => {
        const f = g[m];
        g[m] = function (...a) { depth++; try { return f.apply(this, a); } finally { if (!--depth) flush(); } };
      });
    }
    if (g.s) g.resume(); else g.newGame();
    const delivered = () => {
      const set = new Set();
      Object.values(g.s.threads).forEach(ms => ms.forEach(m => { if (m.pin) set.add(m.pin); if (m.shot) set.add(m.shot); }));
      return set;
    };
    const pinIfCan = (id, del) => {
      const it = db.items[id];
      if (!it || g.pinned(id)) return;
      if (['msg', 'shot'].includes(it.type) ? del.has(id) : ['seg', 'once'].includes(it.type) ? false : g.canSee(id) && !(it.def.lock && g.locked(id))) g.pin(id);
    };
    const sig = () => [Object.keys(g.s.facts).length, Object.keys(g.s.revealed).length, g.s.pinned.length, Object.keys(g.s.solved).length, g.s.cards.length].join('/');
    // strategy 'random' (opts.seed): a player who wanders. Any option, any order, looks at some things and
    // not others, pins a few, sometimes changes their mind, gets codes and answers wrong, asks for hints.
    // When a round would get nowhere it does everything, as 'first' would, so it always finishes.
    if (strategy === 'random') return wander(db, g, queue, flush, opts, sig, delivered, pinIfCan);
    let rounds = 0;
    while (rounds++ < 5000) {
      flush();
      if (opts.stopAt && g.has(opts.stopAt)) break;
      if (g.s.ended) break;
      if (queue.length) { queue.shift()(); continue; }
      if (g.s.cards.length) { g.dismiss(); continue; }
      const waiting = Object.values(g.s.lanes).find(L => L.wait);
      if (waiting) { const n = waiting.wait.opts.length; g.choose(waiting.id, strategy === 'last' ? n - 1 : 0); continue; }
      const before = sig();
      g.list('thread').forEach(it => { if (!g.has('open:' + it.id)) g.open(it.id); });
      g.open(null);
      // a curious player looks at everyone's profile and Moments
      Object.keys(db.people).forEach(pid => {
        if (pid === 'sandy' || pid === 'sys' || !g.contact(pid)) return;
        if (!g.has('profile:' + pid)) g.viewProfile(pid);
        if (!g.has('moments:' + pid) || g.momentsOf(pid).some(it => !g.seen(it.id))) g.viewMoments(pid);
      });
      g.list('device').forEach(it => { if (g.locked(it.id)) g.unlock(it.id, it.def.lock.codes[0]); });
      ['mail', 'hist', 'photo', 'note'].forEach(t => g.list(t).forEach(it => { if (g.canSee(it.id) && !g.seen(it.id)) g.see(it.id); }));
      g.list('note').forEach(it => { if (g.canSee(it.id) && g.locked(it.id)) g.unlock(it.id, it.def.lock.codes[0]); });
      Object.keys(g.s.once).forEach(id => {
        if (g.s.once[id] !== 'sealed') return;
        g.openOnce(id);
        g.pinOnce(id, strategy === 'last' ? db.items[id].def.segs.length - 1 : 0);
        g.closeOnce(id);
      });
      const del = delivered();
      const open = db.questions.filter(q => q.ch === g.s.ch && !g.s.solved[q.id]);
      if (strategy === 'first') {
        ['mail', 'hist', 'photo', 'note', 'shot', 'moment'].forEach(t => g.list(t).forEach(it => pinIfCan(it.id, del)));
        del.forEach(id => pinIfCan(id, del));
      } else {
        // a careful player: pins proof, and whatever a trigger is plainly waiting for
        open.forEach(q => q.proof.forEach(p => pinIfCan(p, del)));
        db.triggers.forEach(t => {
          if (g.s.fired[t.id] || t.ch !== g.s.ch) return;
          const toks = String(t.when).split(/\s+/);
          const pins = toks.filter(x => x.startsWith('pin:')), rest = toks.filter(x => !x.startsWith('pin:'));
          if (pins.length && g.test(rest.join(' '))) pins.forEach(x => pinIfCan(x.slice(4), del));
        });
      }
      open.forEach(q => { const p = q.proof.find(id => g.pinned(id)); if (p) g.answer(q.id, q.answer, p); });
      if (sig() === before) {
        const lanes = Object.values(g.s.lanes).filter(L => L.sc || L.q.length).map(L => `${L.id}: ${L.sc || '-'} line ${L.i}${L.q.length ? ' (queued ' + L.q.join(', ') + ')' : ''}`);
        return { ok: false, strategy, ch: g.s.ch, rounds, hint: g.hint(), unsolved: open.map(q => q.id), lanes, game: g };
      }
    }
    flush();
    return { ok: !!(g.s.ended || (opts.stopAt && g.has(opts.stopAt))), strategy, ch: g.s.ch, rounds, game: g };
  };
  function wander(db, g, queue, flush, opts, sig, delivered, pinIfCan) {
    let a = (opts.seed || 1) >>> 0;
    const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const maybe = p => rnd() < p, pick = arr => arr[Math.floor(rnd() * arr.length)];
    const wrongCode = it => { const c = it.def.lock.codes || []; let w = '0000'; while (c.includes(w)) w = String(Math.floor(rnd() * 9000) + 1000); return w; };
    const everything = () => {
      const del = delivered();
      g.list('thread').forEach(it => { if (!g.has('open:' + it.id)) g.open(it.id); });
      g.open(null);
      Object.keys(db.people).forEach(pid => { if (pid !== 'sandy' && pid !== 'sys' && g.contact(pid)) { if (!g.has('profile:' + pid)) g.viewProfile(pid); if (!g.has('moments:' + pid) || g.momentsOf(pid).some(it => !g.seen(it.id))) g.viewMoments(pid); } });
      g.list('device').forEach(it => { if (g.locked(it.id)) g.unlock(it.id, it.def.lock.codes[0]); });
      ['mail', 'hist', 'photo', 'note'].forEach(t => g.list(t).forEach(it => { if (g.canSee(it.id) && !g.seen(it.id)) g.see(it.id); }));
      g.list('note').forEach(it => { if (g.canSee(it.id) && g.locked(it.id)) g.unlock(it.id, it.def.lock.codes[0]); });
      Object.keys(g.s.once).forEach(id => { if (g.s.once[id] === 'sealed') { g.openOnce(id); g.pinOnce(id, Math.floor(rnd() * db.items[id].def.segs.length)); g.closeOnce(id); } });
      db.questions.filter(q => g.reached(q.ch) && !g.s.solved[q.id]).forEach(q => {
        q.proof.forEach(p => pinIfCan(p, del));
        const ps = q.proof.filter(p => g.pinned(p));
        if (ps.length) g.answer(q.id, q.answer, pick(ps));
      });
      // a trigger that waits for something pinned
      db.triggers.forEach(t => { if (!g.s.fired[t.id] && g.reached(t.ch)) String(t.when).split(/\s+/).filter(x => x.startsWith('pin:')).forEach(x => pinIfCan(x.slice(4), delivered())); });
    };
    let rounds = 0;
    while (rounds++ < 8000) {
      flush();
      if (g.s.ended) break;
      if (queue.length) { queue.shift()(); continue; }
      if (g.s.cards.length) { g.dismiss(); continue; }
      const waiting = Object.values(g.s.lanes).filter(L => L.wait);
      // usually answers straight away; sometimes leaves a chat waiting and looks around first
      if (waiting.length && maybe(0.75)) { const L = pick(waiting); g.choose(L.id, Math.floor(rnd() * L.wait.opts.length)); continue; }
      const before = sig();
      g.list('thread').forEach(it => { if (!g.has('open:' + it.id) && maybe(0.5)) g.open(it.id); });
      g.open(null);
      Object.keys(db.people).forEach(pid => {
        if (pid === 'sandy' || pid === 'sys' || !g.contact(pid)) return;
        if (maybe(0.15)) g.viewProfile(pid);
        if (maybe(0.15)) g.viewMoments(pid);
      });
      g.list('device').forEach(it => { if (g.locked(it.id) && maybe(0.4)) { if (maybe(0.3)) g.unlock(it.id, wrongCode(it)); else g.unlock(it.id, it.def.lock.codes[0]); } });
      ['mail', 'hist', 'photo', 'note', 'shot', 'moment'].forEach(t => g.list(t).forEach(it => { if (g.canSee(it.id) && !g.seen(it.id) && !(it.def.lock && g.locked(it.id)) && maybe(0.3)) g.see(it.id); }));
      g.list('note').forEach(it => { if (g.canSee(it.id) && g.locked(it.id) && maybe(0.4)) { if (maybe(0.3)) g.unlock(it.id, wrongCode(it)); else { g.unlock(it.id, it.def.lock.codes[0]); g.see(it.id); } } });
      Object.keys(g.s.once).forEach(id => {
        if (g.s.once[id] !== 'sealed' || !maybe(0.4)) return;
        g.openOnce(id);
        if (maybe(0.85)) g.pinOnce(id, Math.floor(rnd() * db.items[id].def.segs.length));
        g.closeOnce(id);
      });
      const del = delivered();
      ['mail', 'hist', 'photo', 'note', 'shot', 'moment'].forEach(t => g.list(t).forEach(it => { if (g.seen(it.id) && maybe(0.2)) pinIfCan(it.id, del); }));
      del.forEach(id => { if (maybe(0.15)) pinIfCan(id, del); });
      // and changes their mind about something that isn't proof
      g.s.pinned.slice().forEach(id => { if (!g.usedAsProof(id) && db.items[id] && db.items[id].type !== 'seg' && maybe(0.04)) g.unpin(id); });
      db.questions.filter(q => g.reached(q.ch) && !g.s.solved[q.id]).forEach(q => {
        if (maybe(0.3)) q.proof.forEach(p => { if (maybe(0.5)) pinIfCan(p, del); });
        const ps = q.proof.filter(p => g.pinned(p));
        if (!ps.length || !maybe(0.4)) return;
        if (maybe(0.3)) g.answer(q.id, (q.answer + 1) % Math.max(2, (q.options || []).length || 2), pick(ps));
        else g.answer(q.id, q.answer, pick(ps));
      });
      if (maybe(0.01)) g.hint();
      if (sig() !== before) continue;
      if (waiting.length) { const L = pick(waiting); g.choose(L.id, Math.floor(rnd() * L.wait.opts.length)); continue; }
      everything();
      if (sig() === before) return { ok: false, strategy: 'random', seed: opts.seed, ch: g.s.ch, rounds, hint: g.hint(), game: g };
    }
    flush();
    return { ok: !!g.s.ended, strategy: 'random', seed: opts.seed, ch: g.s.ch, rounds, game: g };
  }

  /* A game saved before the story was last rewritten tells an older story in its chats, notes and thoughts,
     so it can't simply carry on. Instead, the chapters before its own are played through again with the
     story as it is now (as a careful player would: pinning only what proves an answer), and its own
     chapter starts afresh. It stays the same game: the same id, play time and hints used.
     Returns the new state, the same state if it is already up to date, or null if this can't be done. */
  FD.restory = function (db, old) {
    if (!old || (old.story || 1) >= FD.story) return old;
    const ch = db.chapters.some(c => c.id === old.ch) ? old.ch : db.chapters[0].id;
    let sim;
    try { sim = FD.simulate(db, { strategy: 'last', stopAt: 'chapter:' + ch }); } catch (e) { return null; }
    const s = sim && sim.ok && sim.game.s;
    if (!s || s.ch !== ch) return null;
    sim.game.sealLog();
    s.gid = old.gid || 'g' + Number(old.started || 0).toString(36);
    if (old.started) s.started = old.started;
    s.hints = old.hints || 0;
    return JSON.parse(JSON.stringify(s));
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = FD;
})(typeof window !== 'undefined' ? window : globalThis);

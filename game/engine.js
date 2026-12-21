/* Finding Daisy · engine.js
   The rules of the game, with no page code: the chat-script parser, game state,
   triggers, the case board, the content check and a headless playthrough.
   ui.js draws the game; tools/check-content.js runs the check in Node. */
(function (root) {
  'use strict';
  const FD = root.FD = root.FD || {};
  FD.version = 1;
  FD.chapters = FD.chapters || [];
  FD.chapter = def => { FD.chapters.push(def); };
  /* a short fingerprint of a piece of script, so a save can tell when a scene has been rewritten */
  FD.hash = s => { let h = 5381; s = String(s || ''); for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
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
        cur = scenes[m[1]] = { id: m[1], thread: m[2] || null, lines: [], at, raw: '' };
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

    fresh() {
      return { v: FD.version, ch: null, clock: '2026-11-30T21:00', facts: {}, revealed: {}, laid: {}, hsig: {}, sig: {}, threads: {}, unread: {}, lanes: {}, pinned: [], once: {}, onceSeg: {}, solved: {}, tries: {}, fired: {}, log: [], cards: [], vt: {}, ended: false, hints: 0, checkpoints: {}, started: Date.now() };
    }
    newGame() { this.s = this.fresh(); this.startChapter(this.db.chapters[0].id); }
    load(s) {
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
      this.emit('logpoint', { kind: 'chapter', label: `Start of ${ch.kicker}` });
      this.changed();
    }
    restart(id) {
      const cps = this.s.checkpoints, cp = cps[id];
      if (!cp) return false;
      Object.values(this.timers).forEach(t => this.sched.clear(t));
      this.timers = {};
      this.s = JSON.parse(JSON.stringify(cp));
      this.s.checkpoints = cps;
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
          this.emit('logpoint', { kind: 'time', label: line || title });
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
            L.wait = { opts, after: j };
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

  /* ---------- headless playthrough: proves the pilot can be finished ---------- */
  FD.simulate = function (db, opts) {
    opts = opts || {};
    const strategy = opts.strategy || 'first';
    const queue = [];
    // opts.from: carry on from a saved game (as the page would load it) instead of starting a new one
    const g = new Game(db, opts.from ? JSON.parse(JSON.stringify(opts.from)) : null, { speed: 0, scheduler: { set: f => { queue.push(f); return queue.length; }, clear: () => {} } });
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
    let rounds = 0;
    while (rounds++ < 5000) {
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
    return { ok: !!(g.s.ended || (opts.stopAt && g.has(opts.stopAt))), strategy, ch: g.s.ch, rounds, game: g };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = FD;
})(typeof window !== 'undefined' ? window : globalThis);

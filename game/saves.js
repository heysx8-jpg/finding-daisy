/* Finding Daisy · saves.js
   Where games are kept, with no page code:
   - the running game, saved as you play ("current"), under the same key the pilot used;
   - games saved under a code the player makes up ("harbour"), which they type again to carry on;
   - the last thirty log points (one at each chapter start and time card);
   - long exact codes ("FD1."), which hold a whole game, for the offline copy or another browser.
   (Travel codes, the short way to carry a game anywhere, are made by the engine: see FD.travel.)
   Everything goes to this browser's localStorage when it works. On claude.ai the same saves also
   go to the player's own private storage there (nobody else can read it), so they survive a
   browser that forgets, and a code saved on one device opens on another. Saved games and log points
   are kept compressed, as long codes. Slots from earlier versions still load. */
(function () {
  'use strict';
  const FD = window.FD;
  const KEYS = { current: 'finding-daisy-save-v1', slots: 'finding-daisy-slots-v1', logs: 'finding-daisy-logpoints-v1', codes: 'finding-daisy-codes-v1', settings: 'finding-daisy-settings-v1' };
  const MAX_LOGS = 30;
  // log points also go to claude.ai, but only the newest few: every visitor's saves share one database
  const CLOUD_LOGS = 10;

  const local = {
    ok: (() => { try { const k = '__fd_probe'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; } catch (e) { return false; } })(),
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* blocked */ } }
  };

  /* ---------- save codes: "FD1." + base64url of the deflated JSON ("FD0." when a browser can't deflate) ---------- */
  function b64enc(u8) {
    let s = '';
    for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64dec(str) {
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4) str += '=';
    const bin = atob(str), u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return u8;
  }
  async function pipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }
  // A stored document may hold 256 KiB. A game carries a copy of itself from the start of each chapter;
  // only the current chapter's copy is ever used (to restart it), so the others go first when space is short.
  function lean(json) {
    if (json.length < 900000) return json;
    const s = JSON.parse(json), keep = s.checkpoints && s.checkpoints[s.ch];
    s.checkpoints = keep ? { [s.ch]: keep } : {};
    return JSON.stringify(s);
  }
  async function encode(state) {
    const bytes = new TextEncoder().encode(lean(typeof state === 'string' ? state : JSON.stringify(state)));
    if (typeof CompressionStream === 'function') {
      try { return 'FD1.' + b64enc(await pipe(bytes, new CompressionStream('deflate'))); } catch (e) { /* fall through */ }
    }
    return 'FD0.' + b64enc(bytes);
  }
  function looksLikeSave(s) { return !!(s && typeof s === 'object' && s.facts && s.lanes && s.threads && typeof s.ch === 'string'); }
  async function decode(code) {
    const m = /^FD([01])\.([A-Za-z0-9_-]+)$/.exec(String(code || '').replace(/\s+/g, ''));
    if (!m) throw new Error('That isn\u2019t a Finding Daisy save code.');
    let bytes;
    try { bytes = b64dec(m[2]); } catch (e) { throw new Error('That code is damaged: part of it may be missing.'); }
    if (m[1] === '1') {
      if (typeof DecompressionStream !== 'function') throw new Error('This browser can\u2019t open compressed save codes. Try a current Chrome, Edge, Firefox or Safari.');
      try { bytes = await pipe(bytes, new DecompressionStream('deflate')); } catch (e) { throw new Error('That code is damaged: part of it may be missing.'); }
    }
    let s;
    try { s = JSON.parse(new TextDecoder().decode(bytes)); } catch (e) { throw new Error('That code is damaged: part of it may be missing.'); }
    if (!looksLikeSave(s)) throw new Error('That code doesn\u2019t hold a Finding Daisy game.');
    return s;
  }

  /* ---------- what is kept ---------- */
  const mem = {
    current: local.get(KEYS.current),
    slots: Object.assign({ 1: null, 2: null, 3: null }, local.get(KEYS.slots) || {}),
    logs: (local.get(KEYS.logs) || []).filter(x => x && x.code),
    codes: (local.get(KEYS.codes) || []).filter(x => x && x.name && x.code)
  };
  if (mem.current && !looksLikeSave(mem.current)) mem.current = null;
  /* what a list shows of a save: everything but the game itself.
     name: the player's code; gid: which game it is; solved, total, pinned: the case board;
     lp: the latest log point at or before the save, with its travel code */
  const FIELDS = ['id', 'label', 'kind', 'ch', 'clock', 'savedAt', 'name', 'gid', 'solved', 'total', 'pinned', 'lp'];
  const meta = e => e && FIELDS.reduce((m, k) => { if (e[k] !== undefined) m[k] = e[k]; return m; }, {});
  function entry(state, label, kind, id) {
    const at = Date.now(), L = state.lastLog;
    const e = { id: id || 'lp-' + at, label, kind, ch: state.ch, clock: state.clock, savedAt: at, gid: state.gid || null };
    if (L && L.payload) e.lp = { ch: L.ch, n: L.n, label: L.label, clock: L.clock, payload: L.payload, approx: !!L.approx };
    if (api.describe) try { Object.assign(e, api.describe(state)); } catch (err) { /* only a summary */ }
    return e;
  }
  function persist(which) {
    if (which === 'slots' || !which) local.set(KEYS.slots, mem.slots);
    if (which === 'logs' || !which) {
      // a full browser drops the oldest log points first
      while (!local.set(KEYS.logs, mem.logs) && mem.logs.length > 1) mem.logs.pop();
    }
    if (which === 'codes' || !which) return saveCodes();
    return true;
  }
  // a game the player saved under their own code matters more than an old log point: make room for it
  function saveCodes() {
    let ok = local.set(KEYS.codes, mem.codes);
    while (!ok && mem.logs.length > 5) { mem.logs.pop(); local.set(KEYS.logs, mem.logs); ok = local.set(KEYS.codes, mem.codes); }
    return ok;
  }
  /* a code's document on claude.ai: its name may be in any script, so the id is made from it, and the
     name itself is kept inside */
  const codeId = name => 'code-' + FD.hash(name) + '-' + FD.hash('fd|' + name);
  const findCode = name => mem.codes.find(c => c.name === name) || null;
  let listeners = [];
  function notify() { listeners.forEach(f => { try { f(); } catch (e) { console.error(e); } }); }

  /* ---------- the player's private storage on claude.ai ---------- */
  let cloud = null, cloudFull = false;
  function status() { return cloud ? (cloudFull ? 'full' : 'cloud') : local.ok ? 'local' : 'none'; }
  const timeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no({ code: 'timeout' }), ms))]);
  let cloudDone;
  const cloudReady = new Promise(r => { cloudDone = r; });
  async function cloudInit() {
    try { await cloudConnect(); } finally { cloudDone(); }
  }
  async function cloudConnect() {
    const C = window.claude;
    if (!C || typeof C.use !== 'function') return;
    try {
      const user = await C.use('user');
      const uid = user && await user.id();
      if (!uid) return;
      const db = await C.use('db');
      if (!db) return;
      const col = db.collection('data/users/' + uid);
      const snap = await timeout(col.get(), 15000);
      cloud = { col, queue: {}, sent: {} };
      merge(snap.docs || []);
      notify();
    } catch (e) { cloud = null; }
  }
  function merge(docs) {
    let newer = null;
    docs.forEach(d => {
      const x = d.exists === false ? null : d.data();
      if (!x || typeof x.code !== 'string') return;
      if (cloud) cloud.sent[d.id] = x.code;
      if (d.id === 'current') {
        if ((x.savedAt || 0) > ((mem.current && mem.current.savedAt) || 0)) newer = x;
      } else if (/^slot[123]$/.test(d.id)) {
        const n = d.id.slice(4), mine = mem.slots[n];
        if (!mine || (x.savedAt || 0) > (mine.savedAt || 0)) mem.slots[n] = Object.assign(meta(x), { id: d.id, code: x.code });
      } else if (/^lp-\d+$/.test(d.id) && !mem.logs.some(l => l.id === d.id)) {
        mem.logs.push(Object.assign(meta(x), { id: d.id, code: x.code }));
      } else if (/^code-[0-9a-z-]+$/.test(d.id) && typeof x.name === 'string') {
        const i = mem.codes.findIndex(c => c.name === x.name), mine = i >= 0 ? mem.codes[i] : null;
        if (!mine || (x.savedAt || 0) > (mine.savedAt || 0)) {
          if (i >= 0) mem.codes.splice(i, 1);
          mem.codes.push(Object.assign(meta(x), { id: d.id, name: x.name, code: x.code }));
        }
      }
    });
    mem.logs.sort((a, b) => b.savedAt - a.savedAt);
    mem.logs = mem.logs.slice(0, MAX_LOGS);
    mem.codes.sort((a, b) => b.savedAt - a.savedAt);
    persist();
    // games saved under a code here before claude.ai answered, or saved here more recently, go up too
    if (cloud) mem.codes.forEach(c => { if (cloud.sent[c.id] !== c.code) cloudWrite(c.id, Object.assign({ v: 1 }, meta(c), { code: c.code })); });
    if (newer) {
      // a game saved later on another device: keep it loadable rather than overwrite what is open here
      const e = Object.assign(meta(newer), { id: 'lp-' + (newer.savedAt || Date.now()), kind: 'device', label: 'From your other device', code: newer.code });
      if (!mem.logs.some(l => l.id === e.id)) { mem.logs.unshift(e); mem.logs = mem.logs.slice(0, MAX_LOGS); persist('logs'); }
      if (!api.running) decode(newer.code).then(s => { s.savedAt = newer.savedAt; mem.current = s; local.set(KEYS.current, s); notify(); }, () => {});
    }
  }
  function cloudWrite(id, body, tried) {
    if (!cloud) return;
    if (body && cloud.sent[id] === body.code) return;
    const c = cloud;
    c.queue[id] = (c.queue[id] || Promise.resolve()).then(() => {
      if (cloud !== c) return;
      return (body ? c.col.doc(id).set(body) : c.col.doc(id).delete()).then(() => { c.sent[id] = body ? body.code : undefined; });
    }).catch(e => {
      const code = e && e.code;
      if ((code === 'unavailable' || code === 'resource_exhausted') && !tried) { setTimeout(() => cloudWrite(id, body, true), 1500 + Math.random() * 2500); return; }
      if (code === 'quota_exceeded') { cloudFull = true; notify(); return; }
      if (['invalid_argument', 'revoked', 'not_granted', 'capability_disabled', 'capability_removed'].includes(code)) { cloud = null; notify(); }
    });
  }

  /* the running game: written to the browser at once, to the cloud at most every 20 seconds */
  let curTimer = null, curLast = 0;
  function cloudCurrent(now) {
    if (!cloud || !mem.current) return;
    clearTimeout(curTimer);
    const wait = now ? 0 : Math.max(4000, 20000 - (Date.now() - curLast));
    curTimer = setTimeout(() => {
      const s = mem.current;
      if (!s) return;
      curLast = Date.now();
      encode(s).then(code => cloudWrite('current', { v: 1, kind: 'current', label: 'Current game', ch: s.ch, clock: s.clock, savedAt: s.savedAt || Date.now(), code }));
    }, wait);
  }

  const api = {
    running: false,
    status,
    onChange(f) { listeners.push(f); },
    encode, decode,
    current() { return mem.current; },
    saveCurrent(state) {
      if (!state) return;
      state.savedAt = Date.now();
      mem.current = state;
      local.set(KEYS.current, state);
      cloudCurrent(false);
    },
    flush() { cloudCurrent(true); },
    clearCurrent() {
      mem.current = null;
      local.del(KEYS.current);
      cloudWrite('current', null);
    },
    // describe(state): the page's summary of a game for the lists ({ solved, total, pinned })
    describe: null,
    // slots from earlier versions: they still load and can be deleted, but nothing new goes in them
    slots() { return [1, 2, 3].map(n => meta(mem.slots[n])); },
    deleteSlot(n) {
      if (!mem.slots[n]) return;
      mem.slots[n] = null;
      persist('slots');
      cloudWrite('slot' + n, null);
      notify();
    },
    logs() { return mem.logs.map(meta); },
    any() { return !!(mem.current || mem.logs.length || mem.codes.length || [1, 2, 3].some(n => mem.slots[n])); },
    async logpoint(state, label, kind) {
      const json = JSON.stringify(state);       // copy now: the game keeps changing while this compresses
      const e = entry(state, label, kind || 'auto');
      while (mem.logs.some(l => l.id === e.id)) e.id = 'lp-' + (+e.id.slice(3) + 1);
      e.code = await encode(json);
      mem.logs.unshift(e);
      const dropped = mem.logs.splice(MAX_LOGS);
      persist('logs');
      cloudWrite(e.id, Object.assign({ v: 1 }, meta(e), { code: e.code }));
      dropped.forEach(d => cloudWrite(d.id, null));
      // only the newest few stay on claude.ai, including any another device left there
      if (cloud) Object.keys(cloud.sent).forEach(id => { if (/^lp-/.test(id) && cloud.sent[id] && !mem.logs.slice(0, CLOUD_LOGS).some(l => l.id === id)) cloudWrite(id, null); });
      notify();
      return meta(e);
    },
    async load(id) {
      const e = /^slot[123]$/.test(id) ? mem.slots[id.slice(4)] : mem.logs.find(l => l.id === id) || mem.codes.find(c => c.id === id);
      if (!e) throw new Error('That save has gone.');
      return decode(e.code);
    },

    /* ---------- games saved under the player's own code ---------- */
    normCode: s => FD.normWord(s),
    codeProblem: s => FD.wordProblem(FD.normWord(s)),
    codes() { return mem.codes.map(meta); },
    findCode(name) { return meta(findCode(FD.normWord(name))); },
    /* the exact game, under the code. Saving again under the same code replaces what it held. */
    async saveCode(name, state) {
      name = FD.normWord(name);
      const why = FD.wordProblem(name);
      if (why) throw new Error(why);
      const json = JSON.stringify(state);       // copy now, as for a log point
      const e = entry(state, (state.lastLog && state.lastLog.label) || '', 'code', codeId(name));
      e.name = name;
      e.code = await encode(json);
      const i = mem.codes.findIndex(c => c.name === name), prev = i >= 0 ? mem.codes[i] : null;
      if (i >= 0) mem.codes.splice(i, 1);
      mem.codes.unshift(e);
      const kept = persist('codes');
      if (!kept && !cloud) {
        mem.codes.shift();
        if (prev) mem.codes.splice(i, 0, prev);
        throw new Error('This browser has no room left to save. Delete a saved game you no longer need, or write down the travel code.');
      }
      cloudWrite(e.id, Object.assign({ v: 1 }, meta(e), { code: e.code }));
      notify();
      return meta(e);
    },
    /* a code saved in this browser, or in the player's storage on claude.ai (perhaps from another
       device): its summary, or null */
    async lookupCode(name) {
      name = FD.normWord(name);
      if (findCode(name)) return meta(findCode(name));
      // claude.ai may still be answering: wait a little for it, not for ever
      await Promise.race([cloudReady, new Promise(r => setTimeout(r, 6000))]);
      if (findCode(name)) return meta(findCode(name));
      if (!cloud) return null;
      try {
        const snap = await timeout(cloud.col.doc(codeId(name)).get(), 8000);
        const x = snap && snap.exists ? snap.data() : null;
        if (x && x.name === name && typeof x.code === 'string') {
          cloud.sent[codeId(name)] = x.code;
          mem.codes.unshift(Object.assign(meta(x), { id: codeId(name), name, code: x.code }));
          mem.codes.sort((a, b) => b.savedAt - a.savedAt);
          persist('codes');
          notify();
          return meta(findCode(name));
        }
      } catch (e) { /* offline, or not allowed: not found */ }
      return null;
    },
    async loadCode(name) {
      const e = findCode(FD.normWord(name));
      if (!e) throw new Error('That code isn\u2019t saved in this browser.');
      return decode(e.code);
    },
    deleteCode(name) {
      const i = mem.codes.findIndex(c => c.name === FD.normWord(name));
      if (i < 0) return;
      const [e] = mem.codes.splice(i, 1);
      persist('codes');
      cloudWrite(e.id, null);
      notify();
    },
    getSettings() { return local.get(KEYS.settings); },
    setSettings(v) { local.set(KEYS.settings, v); }
  };
  FD.Saves = api;
  cloudInit();
})();

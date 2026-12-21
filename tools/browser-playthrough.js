/* Finding Daisy: plays Chapters 0 to 2 through the real interface in headless Chrome or Edge,
   then tries the saves (slots, log points, save codes), the light theme and the Chinese phone labels.
   Needs only Node (18 or later) and a Chrome or Edge install; no packages.

   1. Serve the game:   python -m http.server 8765 --directory game
   2. Run:              node tools/browser-playthrough.js [address] [width] [height] [--phone] [--offline] [--noscript]
                        e.g. node tools/browser-playthrough.js http://127.0.0.1:8765/ 400 820
      A file:/// address works too, such as the offline copy in dist/.
      --phone     a phone screen (390 by 844 unless you give a size), with touch
      --offline   the network switched off: fails if the page tries to reach the internet
      --noscript  only takes a screenshot of the page with scripts switched off
   Screenshots go to tools/playthrough-shots/. Set CHROME to the browser's path if it isn't found.
   The script steps through the story as a player would, so if you change the story's order of events,
   update the steps below to match. */
'use strict';
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ARGS = process.argv.slice(2);
const FLAGS = new Set(ARGS.filter(a => a.startsWith('--')));
const POS = ARGS.filter(a => !a.startsWith('--'));
const PHONE = FLAGS.has('--phone'), OFFLINE = FLAGS.has('--offline'), NOSCRIPT = FLAGS.has('--noscript');
const URL = POS[0] || 'http://127.0.0.1:8765/';
const W = +POS[1] || (PHONE ? 390 : 1280), H = +POS[2] || (PHONE ? 844 : 860);
const OUT = path.join(__dirname, 'playthrough-shots', [W, PHONE && 'phone', OFFLINE && 'offline', NOSCRIPT && 'noscript', URL.startsWith('file:') && 'file'].filter(Boolean).join('-'));
const LOCAL = /^(data|file|blob|about|chrome|devtools):|^https?:\/\/(127\.0\.0\.1|localhost)[:/]/;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const BROWSERS = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean);

/* ---------- a minimal driver over the DevTools protocol ---------- */
async function launch(port) {
  const exe = BROWSERS.find(p => fs.existsSync(p));
  if (!exe) throw new Error('No Chrome or Edge found. Set CHROME to its path.');
  fs.mkdirSync(OUT, { recursive: true });
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'finding-daisy-chrome-'));
  const proc = spawn(exe, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });
  let page;
  for (let i = 0; i < 80 && !page; i++) {
    try { page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page'); } catch (e) { /* not up yet */ }
    if (!page) await sleep(150);
  }
  if (!page) throw new Error('The browser did not start.');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map(), logs = [], requests = [];
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); return; }
    if (m.method === 'Runtime.consoleAPICalled') logs.push(`[console.${m.params.type}] ` + m.params.args.map(a => a.value !== undefined ? a.value : a.description || '').join(' '));
    if (m.method === 'Runtime.exceptionThrown') logs.push('[exception] ' + ((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text));
    if (m.method === 'Network.requestWillBeSent' && !LOCAL.test(m.params.request.url)) requests.push(m.params.request.url);
    if (m.method === 'Log.entryAdded') logs.push(`[log.${m.params.entry.level}] ${m.params.entry.text} ${m.params.entry.url || ''}`);
  };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable'); await send('Network.enable');
  if (OFFLINE) await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  if (PHONE) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  if (NOSCRIPT) await send('Emulation.setScriptExecutionDisabled', { value: true });
  const b = {
    logs, requests,
    async size(w, h) { await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: PHONE }); await sleep(150); },
    async goto(url) { await send('Page.navigate', { url }); await sleep(900); },
    async js(expr) {
      const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error('JS error: ' + ((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text));
      return r.result.value;
    },
    async shot(name) { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(r.data, 'base64')); },
    async click(sel, wait = 140) {
      if (!await b.js(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return false; e.click(); return true;})()`)) throw new Error('Nothing to click for ' + sel);
      await sleep(wait);
    },
    has: sel => b.js(`!!document.querySelector(${JSON.stringify(sel)})`),
    // a finger: touchStart and touchEnd at a point on the page (needs --phone)
    async touch(type, x, y) { await send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); },
    async until(expr, ms = 6000) {
      for (const t0 = Date.now(); Date.now() - t0 < ms;) { if (await b.js(expr)) return; await sleep(100); }
      throw new Error('Timed out waiting for: ' + expr);
    },
    async close() { try { await send('Browser.close'); } catch (e) { /* closing */ } try { proc.kill(); } catch (e) { /* gone */ } try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) { /* still locked */ } }
  };
  return b;
}

/* ---------- the playthrough ---------- */
(async () => {
  const b = await launch(9300 + Math.round(W / 10) + (URL.startsWith('file:') ? 1 : 0));
  let failed = false;
  const step = async (label, fn) => {
    try { await fn(); console.log('ok   ' + label); }
    catch (e) { failed = true; console.log('FAIL ' + label + ': ' + e.message); await b.shot('fail-' + label.replace(/\W+/g, '-')); throw e; }
  };
  const note = (k, v) => console.log('     ' + k + ': ' + v);
  // on narrow screens only one device shows at a time
  const toDevice = async d => { if (await b.js(`(()=>{const e=document.querySelector('[data-act=show][data-d=${d}]'); return !!e && getComputedStyle(e).display !== 'none';})()`)) await b.click(`[data-act=show][data-d=${d}]`); };
  const phoneHome = async () => {
    await toDevice('phone');
    for (let i = 0; i < 4 && !await b.has('#phone .pscr.home'); i++) await b.click('#phone [data-act=home]');
    if (!await b.has('#phone .pscr.home')) throw new Error('could not get to the home screen');
  };
  // WeeChat at one of its four tabs
  const ninanRoot = async (tab = 'chats') => {
    await toDevice('phone');
    if (!await b.has('#phone .pscr.in-ninan')) { await phoneHome(); await b.click('#phone [data-act=papp][data-app=ninan]'); }
    for (let i = 0; i < 10 && !await b.has('#phone .tabbar'); i++) await b.click('#phone [data-act=pback]');
    await b.click(`#phone [data-act=tab][data-tab=${tab}]`);
  };
  const openThread = async tid => {
    await ninanRoot('chats');
    await b.until(`!!document.querySelector('#phone [data-act=thread][data-id="${tid}"]')`, 8000);
    await b.click(`#phone [data-act=thread][data-id="${tid}"]`, 250);
  };
  const openProfile = async pid => { await ninanRoot('contacts'); await b.click(`#phone [data-act=profile][data-pid="${pid}"]`, 250); };
  const openBrowser = async id => {
    await phoneHome();
    await b.click('#phone [data-act=papp][data-app=browser]', 200);
    if (id) await b.click(`#phone [data-act=hist][data-id="${id}"]`, 250);
  };
  const ipadHome = async () => {
    await toDevice('ipad');
    for (let i = 0; i < 6 && !await b.has('#ipad [data-act=iapp]'); i++) {
      if (await b.has('#ipad [data-act=iback]')) await b.click('#ipad [data-act=iback]');
      else if (await b.has('#ipad [data-act=ihome]')) await b.click('#ipad [data-act=ihome]');
    }
  };
  const ipadOpen = async (app, act, id) => { await ipadHome(); await b.click(`#ipad [data-act=iapp][data-app=${app}]`); if (id) await b.click(`#ipad [data-act=${act}][data-id="${id}"]`, 200); };
  const chooseAll = async (pick = () => 0, max = 30) => {
    for (let i = 0; i < max; i++) {
      await sleep(250);
      if (await b.has('#overlay:not([hidden]) [data-act=dismiss]')) return;
      const n = await b.js(`document.querySelectorAll('#phone .reply').length`);
      if (!n) return;
      await b.click(`#phone .reply[data-k="${Math.min(pick(i, n), n - 1)}"]`, 250);
    }
  };
  const code = async (target, digits) => { for (const d of digits) await b.click(`[data-act=key][data-target="${target}"][data-k="${d}"]`, 60); await sleep(600); };
  const pinHere = id => b.click(`[data-act=pin][data-id="${id}"]`, 200);
  const answer = async (q, opt, proof) => {
    await phoneHome();
    await b.click('#phone [data-act=papp][data-app=board]', 250);
    await b.js(`(()=>{const r=document.querySelector('input[name="q-${q}"][value="${opt}"]'); r.checked=true; r.dispatchEvent(new Event('change',{bubbles:true})); return true;})()`);
    await sleep(150);
    await b.js(`(()=>{const s=document.getElementById('p-${q}'); s.value=${JSON.stringify(proof)}; s.dispatchEvent(new Event('change',{bubbles:true})); return s.value;})()`);
    await sleep(150);
    await b.click(`[data-act=answer][data-q="${q}"]`, 250);
    return b.js(`(()=>{const c=[...document.querySelectorAll('.qcard')].find(c=>c.querySelector('input[name="q-${q}"]')); const f=c&&c.querySelector('.feedback'); if(f) return (f.classList.contains('bad')?'[not yet] ':'')+f.textContent; return 'solved ('+document.querySelectorAll('.qcard.solved').length+' on the board)';})()`);
  };
  const dismissCard = async name => { await b.until(`!!document.querySelector('#overlay:not([hidden]) [data-act=dismiss]')`, 8000); if (name) await b.shot(name); await b.click('#overlay [data-act=dismiss]', 400); };
  const thought = () => b.js(`document.querySelector('.thought .txt').textContent`);
  const chatAtEnd = () => b.js(`(()=>{const s=document.querySelector('#phone [data-stick]'); return !!s && s.scrollHeight - s.scrollTop - s.clientHeight < 80;})()`);
  const grey = re => b.js(`[...document.querySelectorAll('#phone .sysline')].some(e => ${re}.test(e.textContent))`);
  // whether any of Sandy's thoughts so far matches: opens the list of them, then closes it
  const thoughtsSay = async re => {
    await b.click('button.thought[data-act=thoughts]', 250);
    const ok = await b.js(`${re}.test(document.querySelector('#overlay .log').textContent)`);
    await b.click('#overlay [data-act=close]', 200);
    return ok;
  };

  if (NOSCRIPT) {
    await b.size(W, H); await b.goto(URL); await sleep(600); await b.shot('noscript');
    console.log(`Screenshot of the page with scripts off: ${path.join(OUT, 'noscript.png')}`);
    await b.close(); process.exit(0);
  }
  try {
    await b.size(W, H);
    await b.goto(URL);
    await b.js(`localStorage.clear(); localStorage.setItem('finding-daisy-settings-v1', JSON.stringify({speed:0,onceSecs:15,tr:true,theme:'dark',lang:'en'})); true`);
    await b.goto(URL);

    await step('title screen', async () => { await b.until(`!!document.querySelector('.title-screen h1')`); await sleep(500); await b.shot('01-title'); });
    await step('start and chapter card', async () => { await b.click('[data-act=new]'); await dismissCard('02-chapter-card'); await sleep(300); await b.shot('03-home'); });
    await step('Daisy\'s chat, and the message menu', async () => {
      await openThread('daisy'); await b.shot('04-daisy-thread');
      // a right click on a message opens its menu
      await b.js(`(()=>{const e=[...document.querySelectorAll('#phone .bubble[data-act=menu]')].pop(); const r=e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:r.left+5,clientY:r.top+5})); return true;})()`);
      await b.until(`!!document.querySelector('#phone .pmenu')`); await b.shot('05-menu');
      await b.click('#phone .pmenu [data-act=m-copy]');
      if (await b.has('#phone .pmenu')) throw new Error('the menu stayed open');
      if (PHONE) {
        // with a finger: a tap opens the menu and another closes it; holding opens it too, and
        // neither the lift nor the tap Safari may send after it closes it again
        const last = `[...document.querySelectorAll('#phone .bubble[data-act=menu]')].pop()`;
        const pt = await b.js(`(()=>{const e=${last}; e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return {x:Math.round(r.left+r.width/2), y:Math.round(r.top+r.height/2)};})()`);
        const tap = async () => { await b.touch('touchStart', pt.x, pt.y); await sleep(60); await b.touch('touchEnd'); await sleep(350); };
        await tap();
        if (!await b.has('#phone .pmenu')) throw new Error('a tap on a message did not open its menu');
        await tap();
        if (await b.has('#phone .pmenu')) throw new Error('a second tap did not close the menu');
        await b.touch('touchStart', pt.x, pt.y); await sleep(700);
        if (!await b.has('#phone .pmenu')) throw new Error('holding a message did not open its menu');
        await b.touch('touchEnd'); await sleep(300);
        if (!await b.has('#phone .pmenu')) throw new Error('lifting the finger closed the menu');
        await b.js(`${last}.click(); true`); await sleep(200);
        if (!await b.has('#phone .pmenu')) throw new Error('the tap after a hold closed the menu');
        await b.shot('05b-held-menu');
        await b.click('#phone .pmenu [data-act=m-copy]');
        if (await b.has('#phone .pmenu')) throw new Error('the menu stayed open after a hold');
      }
      await chooseAll();
    });
    await step('Genny, and a voice message', async () => {
      await openThread('genny');
      await b.click('#phone [data-act=vt]', 200);
      if (!await b.has('#phone .vt')) throw new Error('the voice message did not turn into text');
      await chooseAll(); await b.shot('06-genny');
    });
    await step('Guin\'s friend request, and the iPad', async () => {
      await openThread('guin'); await b.shot('07-guin-request');
      await chooseAll(); await b.shot('08-guin');
      if (!await grey(/is now your friend|You added/)) throw new Error('no line saying Guin was added');
      await b.until(`!!document.querySelector('#ipad [data-act=key]')`);
    });
    await step('iPad passcode', async () => {
      await toDevice('ipad'); await b.shot('09-ipad-lock');
      await code('ipad', '1234'); note('wrong code', await thought());
      await code('ipad', '1029'); await b.until(`!!document.querySelector('#ipad [data-act=iapp]')`); await b.shot('10-ipad-home');
    });
    await step('Daisy\'s mail', async () => {
      await ipadOpen('mail', 'mail', 'd-mail-flight'); await pinHere('d-mail-flight'); await b.shot('11-mail-flight');
      await ipadOpen('mail', 'mail', 'd-mail-stay-cancel'); await pinHere('d-mail-stay-cancel');
      await ipadOpen('mail', 'mail', 'd-mail-courier');
      await ipadOpen('mail', 'mail', 'd-mail-mum');
      await ipadOpen('mail', 'mail', 'd-mail-oiss');
    });
    await step('history, photos and the logged-out chat app', async () => {
      await ipadOpen('history'); await b.shot('12-history');
      await ipadOpen('history', 'hist', 'hist-skypier'); await pinHere('hist-skypier');
      await ipadOpen('history', 'hist', 'hist-eraser'); await pinHere('hist-eraser'); await b.shot('13-hist-eraser');
      await ipadOpen('photos'); await b.shot('14-photos');
      await ipadOpen('photos', 'photo', 'd-photo-cheungfun'); await pinHere('d-photo-cheungfun');
      await ipadOpen('photos', 'photo', 'd-photo-chart');
      await ipadOpen('photos', 'photo', 'd-photo-beach');
      await ipadOpen('photos', 'photo', 'd-photo-cake'); await b.shot('15-photo-cake');
      await ipadOpen('ninan'); await b.shot('16-ipad-ninan');
    });
    await step('locked note', async () => {
      await ipadOpen('notes', 'note', 'd-note-before'); await b.shot('17-note-locked');
      await code('d-note-before', '1029'); note('wrong note code', await thought());
      await code('d-note-before', '1211'); await b.until(`!!document.querySelector('#ipad .check-line')`); await pinHere('d-note-before'); await b.shot('18-note-open');
    });
    await step('the calls', async () => {
      await openThread('guin'); await chooseAll();
      await dismissCard('19-card-2302');
      await b.until(`!!document.querySelector('#phone .call-top')`); await sleep(300); await b.shot('20-call-uni');
      await chooseAll(); await sleep(400);
      await chooseAll(); await b.shot('21-call-police');
    });
    await step('case board, Chapter 0', async () => {
      note('wrong answer', await answer('q0-ny', 0, 'd-mail-flight'));
      note('right answer, weak proof', await answer('q0-where', 3, 'd-mail-stay-cancel'));
      note('q0-ny', await answer('q0-ny', 1, 'd-mail-flight'));
      note('q0-where', await answer('q0-where', 3, 'd-photo-cheungfun'));
      note('q0-plan', await answer('q0-plan', 1, 'd-note-before'));
      await b.shot('22-board-solved');
    });
    await step('a stranger\'s recalled messages, then a reload', async () => {
      await openThread('unknown2077'); await b.shot('23-request');
      await chooseAll(); // accept the friend request: the messages arrive while the chat is open
      await b.until(`!!document.querySelector('#phone [data-act=keep]')`); await b.shot('24-recall-open');
      await b.click('#phone [data-act=keep][data-k="2"]', 200);
      if (!await b.has('#phone .col .pin-btn.on')) throw new Error('keeping a line did not mark it kept');
      await b.goto(URL); // reload while they are open: they must be gone afterwards
      await b.until(`!!document.querySelector('[data-act=continue]')`); await b.click('[data-act=continue]', 600);
      await openThread('unknown2077');
      if (await b.has('#phone [data-act=keep]')) throw new Error('the recalled messages can still be kept after a reload');
      if (!await grey(/recalled a message/)) throw new Error('no "recalled a message" line');
      if (!await b.has('#phone .kept-q')) throw new Error('the kept line is not shown');
      await b.shot('25-recalled');
      await chooseAll(); // "Who is this?" bounces
      if (!await b.has('#phone .bounce')) throw new Error('the message to the stranger did not bounce');
      await dismissCard('26-end-ch0');
      await dismissCard('27-ch1-card');
    });
    await step('Chapter 1: Guin, Carl and Daisy\'s mum', async () => {
      await openThread('guin'); await chooseAll(); await b.shot('28-c1-guin');
      await openThread('carl'); await chooseAll(); await b.shot('29-carl');
      await openThread('mum'); await chooseAll(); await b.shot('30-mum');
    });
    await step('Mum\'s profile and Moments', async () => {
      await openThread('mum');
      await b.click('#phone .n-title[data-act=profile]', 250); await b.shot('31-mum-profile');
      await b.click('#phone [data-act=moments][data-pid=mum]', 400); await b.shot('32-mum-moments');
      await pinHere('m-mum-nyc-2026');
    });
    await step('the overnight sync', async () => {
      await dismissCard('33-card-wed');
      await sleep(400); await openThread('mum'); await chooseAll(); await pinHere('mum-reply');
      if (!await grey(/friend confirmation/)) throw new Error('no line saying Mum deleted Sandy');
      await b.shot('34-mum-deleted');
      await openThread('genny'); await chooseAll(); await b.shot('35-genny-shots');
      await b.click('#phone [data-act=view][data-id="shot-mum-oct"]', 250); await b.shot('36-shot'); await b.click('#overlay [data-act=close]');
      await ipadOpen('photos', 'photo', 'd-photo-bar');
      await ipadOpen('history', 'hist', 'hist-forum'); await pinHere('hist-forum');
      await ipadOpen('photos', 'photo', 'd-photo-beach'); await pinHere('d-photo-beach');
    });
    await step('Carl at the gate, then Mandy\'s card', async () => {
      await dismissCard('37-card-wed-1105');
      await openThread('carl'); await chooseAll(); await sleep(400); await chooseAll(); await sleep(400);
      await b.shot('38-carl-card');
      if (!await chatAtEnd()) throw new Error('Carl\'s chat is not showing its newest message');
      await b.click('#phone .ccard[data-pid=mandy]', 300);
      await b.until(`!!document.querySelector('#phone .pf-btn[data-act=choose]')`); await b.shot('39-mandy-profile');
      await b.click('#phone .pf-btn[data-act=choose]', 300);
      await b.until(`!!document.querySelector('#phone .pf-btn[data-act=thread]')`, 8000);
      await openThread('mandy'); await chooseAll(i => i % 2); await b.shot('40-mandy');
      if (!await grey(/rejected/)) throw new Error('the last message to Mandy was not rejected');
      await openThread('guin'); await chooseAll(); await b.shot('41-guin-mandy');
    });
    await step('case board, Chapter 1, and the end of it', async () => {
      note('q1-parents', await answer('q1-parents', 1, 'mum-reply'));
      note('q1-woman', await answer('q1-woman', 2, 'd-photo-beach'));
      note('q1-money', await answer('q1-money', 2, 'hist-forum'));
      await dismissCard('42-card-thu');
      await dismissCard('43-end-ch1');
      await dismissCard('44-ch2-card');
    });
    await step('Chapter 2: Guin and Carl', async () => {
      await openThread('guin'); await chooseAll(); await b.shot('45-c2-guin');
      await openThread('carl'); await chooseAll(); await pinHere('carl-dd'); await b.shot('46-c2-carl');
    });
    await step('Mandy\'s profile, and the Yulin in Chengdu', async () => {
      await openProfile('mandy'); await b.shot('47-mandy-profile');
      await b.click('#phone [data-act=moments][data-pid=mandy]', 300);
      if (!await b.js(`/can.t see these Moments/.test(document.querySelector('#phone .mo').textContent)`)) throw new Error('a contact who blocked Sandy still shows her Moments');
      await sleep(300);
      await openBrowser(); await b.shot('48-browser');
      await openBrowser('s-hist-yulin-cd'); await pinHere('s-hist-yulin-cd'); await b.shot('49-yulin-chengdu');
    });
    await step('calling Genny', async () => {
      await openThread('genny'); await chooseAll(); await pinHere('genny-cake'); await b.shot('50-genny-cake');
    });
    await step('the eraser', async () => {
      await dismissCard('51-card-sat');
      await openBrowser('s-hist-eraser-forum'); await pinHere('s-hist-eraser-forum'); await b.shot('52-forum');
      await openBrowser('s-hist-eraser-shop'); await b.shot('53-shop');
      await sleep(400);
      await openThread('guin'); await chooseAll(); await b.shot('54-guin-eraser');
    });
    await step('following the money: the code, and the thirty-six minutes', async () => {
      await dismissCard('55-card-sat-money');
      await openBrowser('s-hist-yifan'); await pinHere('s-hist-yifan'); await b.shot('55b-yifan');
      // Sandy wonders which night Carl posted from Lao Rong, and looks at his Moments again
      await sleep(500);
      if (!await thoughtsSay(/Which night was that/)) throw new Error('Sandy never thought of Carl\'s Moments');
      await openProfile('carl');
      await b.click('#phone [data-act=moments][data-pid=carl]', 400);
      await pinHere('m-carl-laorong'); await b.shot('55c-carl-laorong');
    });
    await step('the sailboat, and Guin goes quiet', async () => {
      // this card comes only once Sandy has seen the thirty-six minutes
      await dismissCard('55d-card-sun');
      await openThread('guin'); await chooseAll(); await sleep(400); await chooseAll();
      if (!await b.has('#phone [data-act=view][data-id="s-photo-sailboat"]')) throw new Error('the sailboat picture was not sent to Guin');
      await b.shot('55e-guin-sail');
    });
    await step('Guin\'s Moments, and Daisy\'s father', async () => {
      await dismissCard('55f-card-mon');
      await openProfile('guin'); await b.click('#phone [data-act=moments][data-pid=guin]', 400); await b.shot('55g-guin-rain');
      await sleep(500);
      if (!await thoughtsSay(/Her sister in Guangzhou/)) throw new Error('Guin\'s post about the rain did not catch her out');
      await openBrowser('s-hist-court'); await pinHere('s-hist-court'); await b.shot('56-court');
    });
    await step('Carl, and the message he recalls', async () => {
      await openThread('carl'); await b.until(`!!document.querySelector('#phone .reply')`, 8000);
      await chooseAll(); await pinHere('carl-sure'); await b.shot('57-carl-sure');
      // a read-once message meant for someone else: keep its first line before it is recalled
      await b.until(`!!document.querySelector('#phone [data-act=keep]')`, 8000); await b.shot('57b-carl-slip');
      await b.click('#phone [data-act=keep][data-k="0"]', 200);
      if (!await b.has('#phone .col .pin-btn.on')) throw new Error('keeping a line of Carl\'s message did not mark it kept');
      await b.until(`!!document.querySelector('#phone [data-act=pin][data-id="carl-wrong-chat"]')`, 30000);
      if (!await grey(/recalled a message/)) throw new Error('no "recalled a message" line in Carl\'s chat');
      await pinHere('carl-wrong-chat');
      await chooseAll(); await b.shot('57c-carl-wrong-chat');
    });
    await step('case board, Chapter 2, Tokyo and the pat', async () => {
      note('q2-yulin', await answer('q2-yulin', 2, 's-hist-yulin-cd'));
      note('q2-eraser', await answer('q2-eraser', 1, 's-hist-eraser-forum'));
      note('q2-tips', await answer('q2-tips', 2, 's-hist-yifan'));
      note('q2-chance', await answer('q2-chance', 1, 'm-carl-laorong'));
      note('q2-flat', await answer('q2-flat', 2, 's-hist-court'));
      note('q2-paid', await answer('q2-paid', 2, 'ro2.1'));
      await b.shot('58-board-ch2');
      await dismissCard('59-card-thu');
      await openThread('daisy'); await chooseAll();
      await dismissCard('60-card-sat');
      await openThread('daisy');
      await b.until(`[...document.querySelectorAll('#phone .sysline')].some(e => /patted me/.test(e.textContent))`);
      await b.shot('61-patted');
      await chooseAll();
      await b.until(`!!document.querySelector('#overlay:not([hidden]) textarea')`, 8000);
      await b.shot('62-finale');
      await b.click('#overlay [data-act=dismiss]', 400);
    });
    await step('saves: a slot, a log point and a save code', async () => {
      await b.click('#top [data-act=saves]', 400); await b.shot('63-saves');
      await b.click('#overlay [data-act=slot-save][data-n="1"]', 500);
      await b.until(`/Chapter 2/.test(document.querySelector('#overlay .svlist').textContent)`);
      // saving over a full slot asks first
      await b.click('#overlay [data-act=slot-save][data-n="1"]', 300);
      if (!await b.has('#overlay [data-act=slot-yes]')) throw new Error('saving over a full slot did not ask first');
      await b.shot('63b-overwrite');
      await b.click('#overlay [data-act=slot-yes]', 500);
      await b.until(`!!document.querySelector('#overlay .saves')`);
      const n = await b.js(`document.querySelectorAll('#overlay .svlist')[1].querySelectorAll('[data-act=load]').length`);
      note('log points kept', n);
      if (n < 8) throw new Error('expected at least eight log points by now');
      // load the log point at the start of Chapter 2: its chapter card shows again
      await b.js(`(()=>{const li=[...document.querySelectorAll('#overlay .svlist')[1].querySelectorAll('.sv')].find(x=>/Start of Chapter 2/.test(x.querySelector('b').textContent)); li.querySelector('[data-act=load]').click(); return true;})()`);
      await b.until(`!!document.querySelector('#overlay:not([hidden]) .card-chapter [data-act=dismiss]')`); await b.shot('64-loaded-logpoint');
      await b.click('#overlay [data-act=dismiss]', 300);
      // a damaged code is refused, a good one loads
      await b.click('#top [data-act=saves]', 300);
      await b.click('#overlay [data-act=import-open]', 200);
      await b.js(`(()=>{const t=document.getElementById('code-in'); t.value='FD1.abc'; t.dispatchEvent(new Event('input',{bubbles:true})); return true;})()`);
      await sleep(150); await b.click('#overlay [data-act=import]', 400);
      note('damaged code', await b.js(`(document.querySelector('#overlay .warn[role=alert]')||{}).textContent || 'NO MESSAGE'`));
      const len = await b.js(`(async()=>{const c=await FD.Saves.encode(JSON.parse(localStorage.getItem('finding-daisy-save-v1'))); const t=document.getElementById('code-in'); t.value=c; t.dispatchEvent(new Event('input',{bubbles:true})); return c.length;})()`);
      note('save code', `${len} characters`);
      await sleep(150); await b.click('#overlay [data-act=import]', 800);
      await b.until(`/Loaded from the code/.test(document.getElementById('toast').textContent)`, 4000);
      if (await b.has('#overlay:not([hidden]) .saves')) throw new Error('the Saves window stayed open after loading a code');
    });
    await step('light screens and Chinese labels', async () => {
      await b.click('#top [data-act=settings]', 200);
      await b.click('#overlay [data-act=set][data-k=theme][data-v=light]', 150);
      await b.click('#overlay [data-act=set][data-k=lang][data-v=zh]', 150);
      await b.click('#overlay [data-act=close]', 200);
      await ninanRoot('chats'); await b.shot('65-light-zh-chats');
      if (!await b.js(`/通讯录/.test(document.querySelector('#phone .tabbar').textContent) && /WeeChat/.test(document.querySelector('#phone .n-title').textContent)`)) throw new Error('the tab labels are not in Chinese, or the chat list is not titled WeeChat');
      await openThread('genny'); await b.shot('66-light-zh-chat');
      await ninanRoot('discover'); await b.click('#phone [data-act=moments][data-pid=""]', 400); await b.shot('67-light-moments');
      await ninanRoot('me'); await b.shot('68-light-me');
      await phoneHome(); await b.shot('69-light-home');
      await b.click('#top [data-act=settings]', 200);
      await b.click('#overlay [data-act=set][data-k=theme][data-v=dark]', 150);
      await b.click('#overlay [data-act=set][data-k=lang][data-v=en]', 150);
      await b.click('#overlay [data-act=close]', 200);
      await ninanRoot('discover'); await b.click('#phone [data-act=moments][data-pid=""]', 400); await b.shot('70-dark-moments');
    });
    await step('a save from the pilot still loads', async () => {
      // tools/fixtures/pilot-save-ch1.json was saved by the pilot (Chapters 0 and 1) part-way through Chapter 1
      const pilot = fs.readFileSync(path.join(__dirname, 'fixtures', 'pilot-save-ch1.json'), 'utf8');
      // leave the running game first, or it saves itself over the pilot's save as the page reloads
      await b.click('#top [data-act=settings]', 200);
      await b.click('#overlay [data-act=to-title]', 400);
      await b.js(`localStorage.setItem('finding-daisy-save-v1', ${JSON.stringify(pilot)}); true`);
      await b.goto(URL);
      await b.until(`!!document.querySelector('[data-act=continue]')`); await b.click('[data-act=continue]', 700);
      await b.until(`/story has changed/.test(document.getElementById('toast').textContent)`, 4000);
      await dismissCard('71-pilot-save');
      // Chapter 1 starts again from the top: Guin is waiting, and the game carries on as normal
      await openThread('guin');
      await b.until(`!!document.querySelector('#phone .reply')`, 8000);
      await b.shot('72-pilot-save-guin');
      await chooseAll();
    });
  } catch (e) { /* reported above */ }

  const logs = b.logs.filter(l => !/DevTools|favicon/.test(l));
  console.log(`\nConsole output: ${logs.length ? '' : 'none'}`);
  logs.forEach(l => console.log('  ' + l));
  if (OFFLINE) console.log(`Attempts to reach the internet: ${b.requests.length ? '' : 'none'}`);
  else if (b.requests.length) console.log('Loaded from the internet (fine online):');
  [...new Set(b.requests)].forEach(u => console.log('  ' + u));
  console.log(`Screenshots: ${OUT}`);
  const bad = failed || logs.length || (OFFLINE && b.requests.length);
  console.log(bad ? 'Result: PROBLEMS' : 'Result: OK');
  await b.close();
  process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });

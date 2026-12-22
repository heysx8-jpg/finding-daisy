/* Finding Daisy · ui.js
   Draws Sandy's phone and Daisy's iPad, and turns taps into engine calls.
   Sandy's chat app is WeeChat, a made-up app laid out like the chat apps people in China use
   every day: a chat list, square avatars, green and white bubbles, contact cards, voice messages,
   recalled messages, profiles and Moments.
   The engine (engine.js) holds every rule and saves.js keeps the games: this file only presents them. */
(function () {
  'use strict';
  const FD = window.FD;
  const T = FD.time;
  const SV = FD.Saves;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CJK = /[\u3400-\u9fff]/;

  const DB = FD.build();
  if (DB.problems.length) console.warn('[Finding Daisy] content problems:\n' + DB.problems.join('\n'));
  // what the save lists show of a game's case board
  SV.describe = st => FD.progress(DB, st);
  const DICT = DB.dict;
  const TERMS = DICT.filter(d => CJK.test(d.term)).map(d => d.term).sort((a, b) => b.length - a.length);
  const TERM_RE = TERMS.length ? new RegExp(TERMS.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g') : null;
  const rich = s => { const e = esc(s); return TERM_RE ? e.replace(TERM_RE, m => `<button class="term" data-act="term" data-term="${m}">${m}</button>`) : e; };

  const SPEEDS = [['Relaxed', 1.4], ['Normal', 1], ['Fast', 0.5], ['Instant', 0]];
  const ONCE = [['15 s', 15], ['30 s', 30], ['Until I leave the chat', 0]];
  // codeWord: the code the player last saved under or resumed, to fill in next time
  let settings = Object.assign({ speed: 1, onceSecs: 15, tr: true, theme: 'dark', lang: 'en', codeWord: '' }, SV.getSettings() || {});

  let game = null;
  let ui = freshUI();
  let dev = location.hash === '#dev';
  let root = null;
  const painted = {};
  let onceTimer = null;
  let saveTimer = null;
  let pulseUntil = 0;
  let lastViewed = null;

  function freshUI() {
    return {
      screen: 'title', show: 'phone',
      phone: { app: null, tab: 'chats', stack: [], call: null, mail: null, note: null, hist: null },
      ipad: { app: null, mail: null, photo: null, note: null, hist: null },
      modal: null, menu: null, answers: {}, dict: '', code: '', codeFor: null, shake: false, devOut: '',
      tr: {}, codeIn: settings.codeWord || '', codeMsg: null, busy: '', longCode: '', showLong: false, showTravel: null, pendingLog: null
    };
  }
  function normPhone(p) {
    const n = Object.assign(freshUI().phone, p || {});
    // a phone laid out by the pilot, whose chats lived in "Messages"
    if (n.app === 'messages') { n.app = 'ninan'; n.stack = p.thread ? [{ kind: 'thread', id: p.thread }] : []; }
    if (!Array.isArray(n.stack)) n.stack = [];
    return n;
  }

  /* ---------- words on the phone: English or Chinese, as Settings says ---------- */
  const STR = {
    en: {
      ninan: 'WeeChat', chats: 'Chats', contacts: 'Contacts', discover: 'Discover', me: 'Me', moments: 'Moments',
      typing: 'Typing…', speaking: 'Speaking…', draft: '[Draft]', yourTurn: 'Your reply',
      voice: '[Voice]', photo: '[Photo]', shot: '[Screenshot]', card: '[Contact Card]', callRec: '[Voice Call]',
      recalled: '“{n}” recalled a message', patted: '“{n}” patted me',
      added: 'You added “{n}”. You can start chatting now.', request: 'Friend request from “{n}”',
      accepted: 'I’ve accepted your friend request. We can chat now.',
      rejected: 'Message sent, but the receiver rejected it.',
      deleted: '“{n}” has friend confirmation turned on, and you aren’t friends. Send a friend request first: you can chat once it’s accepted.',
      noanswer: 'No answer', declined: 'Declined', cancelled: 'Cancelled', duration: 'Duration {d}',
      copy: 'Copy', favourite: 'Favourite', translate: 'Translate', hideTr: 'Hide', convert: 'To Text', hideText: 'Hide Text', keep: 'Keep', kept: 'Kept',
      keptLine: 'You kept one line:', roTimed: 'This won’t stay. Keep one line.', roUntil: 'This won’t stay once you leave the chat. Keep one line.',
      contactCard: 'Contact Card', nickname: 'Nickname', ninanId: 'WeeChat ID', region: 'Region', sign: 'What’s Up', desc: 'Description',
      messages: 'Messages', addContact: 'Add to Contacts', notFriends: 'Not in your contacts',
      noPosts: 'No posts to show.', noAccess: 'You can’t see these Moments.',
      window3d: 'Only posts from the last three days are visible.', window1m: 'Only posts from the last month are visible.', window6m: 'Only posts from the last six months are visible.',
      favourites: 'Favourites', settings: 'Settings', saves: 'Saves',
      recents: 'Recents', noCalls: 'No recent calls.', onCall: 'On the call', callEnded: 'Call ended', you: 'You',
      phone: 'Phone', mail: 'Mail', notes: 'Notes', browser: 'Browser', dict: 'Dictionary', board: 'Case board', photos: 'Photos', history: 'History',
      justNow: 'Just now', minsAgo: '{n} min ago', hrsAgo: '{n} hr ago', yesterday: 'Yesterday', daysAgo: '{n} days ago',
      loggedOutSub: 'This device has been logged out of WeeChat.', password: 'Password', logIn: 'Log In',
      search: 'Search', replyLead: 'Reply', speakLead: 'Your turn to speak', now: 'now', noChats: 'No chats yet.', thoughts: 'Thoughts', thoughtsSub: 'Everything I’ve thought so far',
      mySearches: 'My searches', syncedHist: 'Synced from Daisy’s other devices', noHist: 'No history.', noMail: 'No mail.',
      dictSub: 'Cantonese, Sichuanese and places', dictSearch: 'Search a word or meaning', nothing: 'Nothing found.', back: 'Back', chatInfo: 'Chat info'
    },
    zh: {
      ninan: 'WeeChat', chats: 'WeeChat', contacts: '通讯录', discover: '发现', me: '我', moments: '朋友圈',
      typing: '对方正在输入…', speaking: '对方正在讲话…', draft: '[草稿]', yourTurn: '等你回复',
      voice: '[语音]', photo: '[图片]', shot: '[截图]', card: '[名片]', callRec: '[语音通话]',
      recalled: '“{n}”撤回了一条消息', patted: '“{n}”拍了拍我',
      added: '你已添加了“{n}”，现在可以开始聊天了。', request: '“{n}”请求添加你为朋友',
      accepted: '我通过了你的好友申请，现在可以聊天了',
      rejected: '消息已发出，但被对方拒收了。',
      deleted: '“{n}”开启了好友验证，你还不是对方的好友。请先发送好友申请，对方通过后才能聊天。',
      noanswer: '对方无应答', declined: '对方已拒绝', cancelled: '已取消', duration: '通话时长 {d}',
      copy: '复制', favourite: '收藏', translate: '翻译', hideTr: '隐藏', convert: '转文字', hideText: '收起', keep: '保留', kept: '已保留',
      keptLine: '你保留了一句：', roTimed: '这些消息不会久留，先保留一句。', roUntil: '离开聊天后这些消息就会消失，先保留一句。',
      contactCard: '个人名片', nickname: '昵称', ninanId: 'WeeChat号', region: '地区', sign: '个性签名', desc: '描述',
      messages: '发消息', addContact: '添加到通讯录', notFriends: '还不是好友',
      noPosts: '暂无朋友圈', noAccess: '无法查看对方的朋友圈',
      window3d: '朋友仅展示最近三天的朋友圈', window1m: '朋友仅展示最近一个月的朋友圈', window6m: '朋友仅展示最近半年的朋友圈',
      favourites: '收藏', settings: '设置', saves: '存档',
      recents: '最近通话', noCalls: '没有最近通话。', onCall: '通话中', callEnded: '通话结束', you: '我',
      phone: '电话', mail: '邮件', notes: '备忘录', browser: '浏览器', dict: '词典', board: '线索板', photos: '照片', history: '历史记录',
      justNow: '刚刚', minsAgo: '{n}分钟前', hrsAgo: '{n}小时前', yesterday: '昨天', daysAgo: '{n}天前',
      loggedOutSub: '此设备已退出WeeChat。', password: '密码', logIn: '登录',
      search: '搜索', replyLead: '回复', speakLead: '轮到你说话', now: '现在', noChats: '还没有聊天。', thoughts: '想法', thoughtsSub: '我想过的一切',
      mySearches: '我的搜索', syncedHist: '从黛西的其他设备同步', noHist: '没有历史记录。', noMail: '没有邮件。',
      dictSub: '粤语、四川话和地名', dictSearch: '搜索词语或意思', nothing: '没有找到。', back: '返回', chatInfo: '聊天信息'
    }
  };
  const zh = () => settings.lang === 'zh';
  const t = (k, v) => {
    let s = (STR[settings.lang] || STR.en)[k];
    if (s == null) s = STR.en[k] != null ? STR.en[k] : k;
    return v ? s.replace(/\{(\w+)\}/g, (m, x) => (v[x] != null ? v[x] : m)) : s;
  };

  /* ---------- icons ---------- */
  const F = 'fill="currentColor" stroke="none"';
  const ICONS = {
    back: '<path d="M15 5l-7 7 7 7"/>',
    messages: '<path d="M4 5h16v11H9l-5 4z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    notes: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    dict: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h11M9 8h6"/>',
    board: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.4"/><circle cx="16" cy="14" r="1.4"/><path d="M9.2 9.8l5.6 3.4M7 16h4M13 7h4"/>',
    history: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    photos: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    pin: '<path d="M9 3h6l-1.2 6.2L17 12.5H7l3.2-3.3z"/><path d="M12 12.5V21"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M5.5 18.5l2.1-2.1M16.4 7.6l2.1-2.1"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    sync: '<path d="M20 12a8 8 0 01-14 5.3M4 12a8 8 0 0114-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
    more: `<circle cx="5.5" cy="12" r="1.6" ${F}/><circle cx="12" cy="12" r="1.6" ${F}/><circle cx="18.5" cy="12" r="1.6" ${F}/>`,
    plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    plusBare: '<path d="M12 5v14M5 12h14"/>',
    voiceIn: '<circle cx="12" cy="12" r="9"/><path d="M10 9.6a3.2 3.2 0 010 4.8M13 7.6a6 6 0 010 8.8"/>',
    heart: '<path d="M12 19.5s-7-4.3-7-9.6A3.9 3.9 0 0112 7.6a3.9 3.9 0 017 2.3c0 5.3-7 9.6-7 9.6z"/>',
    translate: '<path d="M4 6h9M8.5 4v2M6 6c.3 3.6 2.8 6.4 6 7.6M11 6c-.4 3.2-2.7 6-6 7.6"/><path d="M13 20l4-9 4 9M14.5 17h5"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
    text: '<path d="M5 6h14M5 12h14M5 18h9"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9z"/>',
    contacts: '<rect x="4" y="3" width="14.5" height="18" rx="2"/><circle cx="11.2" cy="10" r="2.6"/><path d="M7.3 17c.6-2.2 2.1-3.4 3.9-3.4s3.3 1.2 3.9 3.4M18.5 7.5H21M18.5 12H21"/>',
    discover: '<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
    person: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 21c1-4 4-6.5 7.5-6.5s6.5 2.5 7.5 6.5"/>',
    chat: '<path d="M3.5 5.5h12v9h-7l-5 3.5z"/><path d="M15.5 9h5v8.5l-3-2.2h-6.5v-.8"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>',
    save: '<path d="M5 4h11.5L20 7.5V20H5z"/><path d="M8.5 4v5h7V4M8.5 20v-6.5h7V20"/>',
    signal: `<rect x="3" y="15" width="3" height="5" rx=".8" ${F}/><rect x="8" y="12" width="3" height="8" rx=".8" ${F}/><rect x="13" y="8.5" width="3" height="11.5" rx=".8" ${F}/><rect x="18" y="5" width="3" height="15" rx=".8" ${F}/>`,
    wifi: '<path d="M2.5 9.2a14 14 0 0119 0M5.6 12.6a9.4 9.4 0 0112.8 0M8.7 16a4.8 4.8 0 016.6 0"/><circle cx="12" cy="19.2" r="1.1" fill="currentColor"/>',
    battery: `<rect x="2.5" y="7" width="17" height="10" rx="2.6"/><path d="M22 10.3v3.4"/><rect x="4.6" y="9.1" width="10.5" height="5.8" rx="1.1" ${F}/>`,
    compass: '<circle cx="12" cy="12" r="9"/><path d="M16 8l-2.5 5.5L8 16l2.5-5.5z"/>',
    camera: '<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    hourglass: '<path d="M7 3h10M7 21h10M8 3c0 5 8 4.5 8 9s-8 4-8 9M16 3c0 5-8 4.5-8 9s8 4 8 9"/>',
    wave: '<path d="M7.5 12h.01M10.5 9.5a3.6 3.6 0 010 5M13.5 7a7.2 7.2 0 010 10"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
  };
  const icon = (n, cls) => `<svg class="icon ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
  // WeeChat's mark: a swallow (the app was first called 呢喃, the soft chatter of swallows)
  const SWALLOW = '<svg class="swallow" viewBox="0 0 48 48" aria-hidden="true"><path fill="#fff" d="M43 12.5c-2.6.2-4.9 1.2-6.8 2.9l-4.6 4.1c-1.9-6-6.9-10.6-13.3-12.3 2.4 3.6 3.9 7.8 4 12.2-5-1.7-10.5-1.3-15.2 1.2l-4.1-3.9 1.7 6.2-3.7 3.9 5.6-1.2c5.4 4.7 13 6.3 19.9 4.1l6.5 7.7-1.4-9.4c3.1-1.9 5.4-4.9 6.4-8.5l3.6-2.4-3.7-.6c1.5-1.6 3.2-3 5.1-4z"/><circle cx="37.6" cy="17.4" r="1.3" fill="#1a9e57"/></svg>';

  /* avatars are things, never faces */
  const DAISY_PETALS = Array.from({ length: 12 }, (_, i) => `<ellipse rx="3" ry="7.6" transform="rotate(${i * 30}) translate(0 -8.4)"/>`).join('');
  const AV = {
    brolly: ['#4c3d78', '<path d="M7 20A13 13 0 0133 20Q29.75 17.5 26.5 20Q23.25 17.5 20 20Q16.75 17.5 13.5 20Q10.25 17.5 7 20Z" fill="#c8b4fb"/><path d="M20 7.6V5.6" stroke="#c8b4fb" stroke-width="1.6" stroke-linecap="round"/><path d="M13.5 20Q16.75 13 20 7.6Q23.25 13 26.5 20" fill="none" stroke="#a48be8" stroke-width=".9"/><path d="M20 19.6V30.4a3 3 0 01-6 0" fill="none" stroke="#f1ecfb" stroke-width="2" stroke-linecap="round"/>'],
    daisy: ['#255b4a', `<g fill="#fbfaf4" transform="translate(20 20)">${DAISY_PETALS}</g><circle cx="20" cy="20" r="4.8" fill="#ffd23f"/><circle cx="20" cy="20" r="4.8" fill="none" stroke="#e8b41c" stroke-width=".8"/>`],
    kettlebell: ['#2a6787', '<path d="M13.2 21.5V15.8a6.8 6 0 0113.6 0V21.5" fill="none" stroke="#e9f5fb" stroke-width="3.8" stroke-linecap="round"/><path d="M12.35 31A9.6 9.6 0 1127.65 31Z" fill="#e9f5fb"/><path d="M14.4 24a6.4 6.4 0 013.4-3.6" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/><rect x="13.6" y="30.4" width="12.8" height="2.4" rx="1.2" fill="#b9d7e6"/>'],
    quote: ['#6d2836', '<g fill="#f6e6d4"><path d="M9.5 27.5v-6.2c0-5.6 2.6-9.4 7.6-11.4l1.3 2.4c-2.8 1.5-4.3 3.6-4.5 6.1h4v9.1z"/><path d="M22 27.5v-6.2c0-5.6 2.6-9.4 7.6-11.4l1.3 2.4c-2.8 1.5-4.3 3.6-4.5 6.1h4v9.1z"/></g>'],
    case: ['#262626', '<rect x="11.5" y="5" width="17" height="30" rx="4.6" fill="#e3a23e"/><rect x="14.2" y="8" width="7.6" height="7.6" rx="2.2" fill="#262626"/><circle cx="16.4" cy="10.2" r="1.3" fill="#6a6a6a"/><circle cx="19.6" cy="13.4" r="1.3" fill="#6a6a6a"/><path d="M15 31h10" stroke="#b87b22" stroke-width="1.4" stroke-linecap="round"/>'],
    peony: ['#f3dbe1', '<path d="M8 33c3.6-6.4 8.6-8.4 12-8.4-1 4.4-5.6 8-12 8.4z" fill="#5d9361"/><path d="M32 33c-3.6-6.4-8.6-8.4-12-8.4 1 4.4 5.6 8 12 8.4z" fill="#4f8455"/><circle cx="20" cy="17.5" r="10.6" fill="#e78aa7"/><circle cx="15.6" cy="15.6" r="5.8" fill="#db6890"/><circle cx="24.4" cy="15.6" r="5.8" fill="#db6890"/><circle cx="20" cy="21" r="6" fill="#cf5282"/><circle cx="20" cy="16.4" r="3.6" fill="#b53e6b"/>'],
    chilli: ['#f4e5c6', '<path d="M13.8 13.6c-3.4 6.4-2.4 15.6 6.4 19.6 6.2 2.8 12.2.8 13.4-2.2-7.4.8-12.6-4.4-13.6-11.6z" fill="#d6382b"/><path d="M15.6 17.2c.2 4.6 2.4 8.4 6.2 10.6" fill="none" stroke="#f26d5b" stroke-width="1.4" stroke-linecap="round"/><path d="M13.8 13.6c.8-3.4 3.2-5.6 6.6-5.8" fill="none" stroke="#3e7a38" stroke-width="2.4" stroke-linecap="round"/><path d="M11.4 14.6c1.8-2 4.8-2 6.2.2" fill="none" stroke="#3e7a38" stroke-width="3" stroke-linecap="round"/>'],
    blank: ['#c3c6c8', '<g fill="#f4f5f6"><circle cx="20" cy="15.4" r="6.6"/><path d="M6.5 37c1-7.6 6.6-11.6 13.5-11.6S32.5 29.4 33.5 37z"/></g>']
  };
  function avatar(pid, cls) {
    const p = person(pid), a = AV[p.avatar];
    if (!a) return `<span class="av av-txt${cls ? ' ' + cls : ''}" aria-hidden="true">${esc(((p.name || pid || '?') + '').slice(0, 1))}</span>`;
    return `<span class="av${cls ? ' ' + cls : ''}" aria-hidden="true"><svg viewBox="0 0 40 40"><rect width="40" height="40" fill="${a[0]}"/>${a[1]}</svg></span>`;
  }
  const avatarBtn = pid => `<button class="avb" data-act="profile" data-pid="${esc(pid)}" aria-label="${esc(shownName(pid))}: profile">${avatar(pid)}</button>`;
  const APPS = {
    ninan: ['#1fad5e', SWALLOW], phone: ['#34c759', icon('phone')], mail: ['#2f86f6', icon('mail')], notes: ['#f7c843', icon('notes')],
    browser: ['#1d78f2', icon('compass')], dict: ['#a8443a', icon('dict')], board: ['#9b6b3b', icon('board')],
    history: ['#1d78f2', icon('compass')], photos: ['#e9e4dc', icon('photos')]
  };
  const appIcon = id => `<span class="aic aic-${id}" style="background:${APPS[id][0]}">${APPS[id][1]}</span>`;

  /* ---------- small helpers ---------- */
  const person = pid => DB.people[pid] || {};
  const who = w => person(w).name || w;
  const item = id => DB.items[id];
  const toD = s => new Date(FD.time.norm(s) + ':00Z');
  const minsBetween = (a, b) => (toD(b) - toD(a)) / 60000;
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const WDZ = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fullWhen = s => `${T.day(s)}, ${T.hhmm(s)}`;
  const trunc = (s, n) => (s = String(s || '').replace(/\s+/g, ' ').trim()).length > n ? s.slice(0, n - 1) + '…' : s;
  const wide = () => window.matchMedia('(min-width: 1100px)').matches;
  const trOn = key => (ui.tr[key] != null ? ui.tr[key] : settings.tr);

  function dayDiff(s) { return Math.round((toD(game.s.clock.slice(0, 10) + 'T00:00') - toD(T.norm(s).slice(0, 10) + 'T00:00')) / 864e5); }
  function dateStr(d, year) {
    return zh() ? `${year ? d.getUTCFullYear() + '年' : ''}${d.getUTCMonth() + 1}月${d.getUTCDate()}日` : `${d.getUTCDate()} ${MO[d.getUTCMonth()]}${year ? ' ' + d.getUTCFullYear() : ''}`;
  }
  // the centred time above a run of messages
  function chatTime(s) {
    const n = dayDiff(s), hm = T.hhmm(s), d = toD(s);
    if (n === 0) return hm;
    if (n === 1) return `${t('yesterday')} ${hm}`;
    if (n > 1 && n < 7) return `${(zh() ? WDZ : WDL)[d.getUTCDay()]} ${hm}`;
    return `${dateStr(d, d.getUTCFullYear() !== toD(game.s.clock).getUTCFullYear())} ${hm}`;
  }
  // the time beside a chat in the list
  function listTime(s) {
    const n = dayDiff(s), d = toD(s);
    if (n === 0) return T.hhmm(s);
    if (n === 1) return t('yesterday');
    if (n > 1 && n < 7) return (zh() ? WDZ : WD)[d.getUTCDay()];
    return dateStr(d, d.getUTCFullYear() !== toD(game.s.clock).getUTCFullYear());
  }
  function momentTime(s) {
    const mins = minsBetween(s, game.s.clock), n = dayDiff(s);
    if (mins < 1) return t('justNow');
    if (mins < 60) return t('minsAgo', { n: Math.floor(mins) });
    if (n === 0) return t('hrsAgo', { n: Math.floor(mins / 60) });
    if (n === 1) return t('yesterday');
    if (n < 7) return t('daysAgo', { n });
    return dateStr(toD(s), true);
  }
  function ago(ms) {
    const m = Math.round((Date.now() - ms) / 60000), h = Math.round(m / 60);
    if (m < 1) return 'just now';
    if (m < 60) return m === 1 ? '1 minute ago' : `${m} minutes ago`;
    if (m < 1440) return h === 1 ? '1 hour ago' : `${h} hours ago`;
    if (m < 2880) return 'yesterday';
    if (m < 10080) return `${Math.round(m / 1440)} days ago`;
    const d = new Date(ms);
    return `${d.getDate()} ${MO[d.getMonth()]} ${d.getFullYear()}`;
  }
  // a time in the story, short: "Fri 4 Dec, 07:30"
  const shortWhen = s => { const d = toD(s); return isNaN(d) ? '' : `${WD[d.getUTCDay()]} ${d.getUTCDate()} ${MO[d.getUTCMonth()]}, ${T.hhmm(s)}`; };

  function pinBtn(id) {
    const on = game.pinned(id);
    return `<button class="pin-btn${on ? ' on' : ''}" data-act="${on ? 'unpin' : 'pin'}" data-id="${esc(id)}" aria-pressed="${on}">${icon('pin')}${on ? 'Pinned' : 'Pin'}</button>`;
  }
  function head(title, sub, backAct, extra) {
    return `<div class="s-head">${backAct ? `<button class="icon-btn" data-act="${backAct}" aria-label="${esc(t('back'))}">${icon('back')}</button>` : ''}<h2>${esc(title)}${sub ? `<small>${esc(sub)}</small>` : ''}</h2>${extra || ''}</div>`;
  }

  /* people and chats */
  const chatThreads = () => game.list('thread').filter(it => it.def.kind !== 'call');
  const callThreads = () => game.list('thread').filter(it => it.def.kind === 'call');
  const threadWith = pid => chatThreads().find(it => it.def.with === pid) || null;
  const anyThreadWith = pid => Object.values(DB.items).find(it => it.type === 'thread' && it.def.with === pid && it.def.kind !== 'call') || null;
  // what Sandy has named someone in her chats; otherwise the name they gave themselves
  function shownName(pid) {
    if (pid === 'sandy') return person('sandy').name || 'Sandy';
    const th = threadWith(pid);
    return th ? th.def.name : person(pid).nick || who(pid);
  }
  const nickOf = pid => person(pid).nick || who(pid);
  const region = p => (zh() && p.regionZh ? p.regionZh : p.region || '');
  const msgs = tid => game.s.threads[tid] || [];
  const findMsg = (tid, k) => msgs(tid).find(m => m.k === k);
  function lastAt(tid) { const ms = msgs(tid); return ms.length ? ms[ms.length - 1].at : '0000'; }
  function unreadChats(except) { return chatThreads().reduce((n, it) => n + (it.id === except ? 0 : game.s.unread[it.id] || 0), 0); }
  const waiting = tid => { const L = game.s.lanes[tid]; return !!(L && L.wait); };
  function acceptedText(pid) { return person(pid).lang === 'zh' ? STR.zh.accepted : STR.en.accepted; }
  function wxText(m, tid) {
    const n = item(tid).def.name;
    switch (m.wx) {
      case 'request': return t('request', { n: nickOf(item(tid).def.with) || n });
      case 'added': return t('added', { n: nickOf(item(tid).def.with) || n });
      case 'accepted': return acceptedText(m.who);
      case 'rejected': return t('rejected');
      case 'deleted': return t('deleted', { n });
      case 'recall': return t('recalled', { n: m.who === 'sys' ? n : shownName(m.who) });
      case 'pat': return t('patted', { n });
    }
    return m.text || '';
  }
  function callText(c) {
    if (/^\d+:\d\d$/.test(c)) return t('duration', { d: c });
    return t(c) || c;
  }
  function preview(m, tid) {
    if (!m) return '';
    if (m.wx) return wxText(m, tid);
    if (m.once) {
      const d = item(m.once).def;
      return game.s.once[m.once] === 'gone' ? t('recalled', { n: item(tid).def.name }) : d.segs[d.segs.length - 1];
    }
    if (m.voice) return t('voice');
    if (m.photo) return t('photo');
    if (m.shot) return t('shot');
    if (m.card) return t('card');
    if (m.call) return t('callRec');
    return m.text;
  }

  /* ---------- painting: replace a region only when its HTML changed ---------- */
  let composing = false;
  function paint(id, html) {
    const el = document.getElementById(id);
    if (!el || painted[id] === html) return false;
    // an input method is still putting a word together in a text box here: wait until it has finished
    if (composing && el.contains(document.activeElement)) return false;
    const scrolls = {};
    el.querySelectorAll('[data-scroll]').forEach(s => { scrolls[s.dataset.scroll] = { top: s.scrollTop, end: s.scrollHeight - s.scrollTop - s.clientHeight < 80 }; });
    const ae = document.activeElement;
    const focusId = ae && ae.id && el.contains(ae) ? ae.id : null;
    const sel = focusId && typeof ae.selectionStart === 'number' ? [ae.selectionStart, ae.selectionEnd] : null;
    el.innerHTML = html;
    painted[id] = html;
    el.querySelectorAll('[data-scroll]').forEach(s => {
      const prev = scrolls[s.dataset.scroll];
      if (s.hasAttribute('data-stick') && (!prev || prev.end)) {
        s.scrollTop = s.scrollHeight;
        // a picture grows when it loads: keep the chat on its newest message, unless the player scrolled up
        s.querySelectorAll('img').forEach(img => {
          if (img.complete) return;
          img.addEventListener('load', () => { if (s.scrollHeight - s.scrollTop - s.clientHeight < 80 + img.offsetHeight) s.scrollTop = s.scrollHeight; }, { once: true });
        });
      } else if (prev) s.scrollTop = prev.top;
    });
    if (focusId) {
      const f = document.getElementById(focusId);
      if (f) { f.focus({ preventScroll: true }); if (sel && f.setSelectionRange) try { f.setSelectionRange(sel[0], sel[1]); } catch (e) { /* not a text field */ } }
    }
    return true;
  }
  let raf = 0;
  function schedule() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); }

  function frame() {
    if (root) return;
    const app = document.getElementById('app');
    app.innerHTML = `<div id="screen" class="app"></div><div class="overlay" id="overlay" hidden></div><div id="toast" aria-live="polite"></div><div id="devpanel"></div>`;
    root = app;
  }
  let screenMode = null;
  function render() {
    frame();
    root.classList.toggle('no-tr', !settings.tr);
    if (ui.screen === 'title' || !game) {
      if (screenMode !== 'title') { Object.keys(painted).forEach(k => delete painted[k]); screenMode = 'title'; }
      paint('screen', titleHTML());
      paintOverlay(ui.modal ? modalHTML(ui.modal) : '');
      paint('devpanel', '');
      return;
    }
    if (screenMode !== 'game') {
      Object.keys(painted).forEach(k => delete painted[k]);
      document.getElementById('screen').innerHTML = `<header class="top" id="top"></header><div id="thought"></div><main class="stage" id="stage"><section class="device phone" aria-label="Sandy's phone"><div class="label">Sandy's phone</div><div class="screen" id="phone"></div></section><section class="device ipad" id="ipad-dev" aria-label="Daisy's iPad"><div class="label">Daisy's iPad</div><div class="screen" id="ipad"></div></section><div class="banners" id="banners"></div></main>`;
      screenMode = 'game';
    }
    syncViewing();
    autoOnce();
    const ipadOn = game.visible('ipad');
    if (!ipadOn && ui.show === 'ipad') ui.show = 'phone';
    document.getElementById('stage').dataset.show = ui.show;
    document.getElementById('ipad-dev').hidden = !ipadOn;
    ['phone', 'ipad'].forEach(id => {
      const el = document.getElementById(id);
      el.dataset.theme = settings.theme;
      if (id === 'phone') el.lang = zh() ? 'zh-CN' : 'en-GB';
    });
    paint('top', topHTML(ipadOn));
    paint('thought', thoughtHTML());
    paint('phone', phoneHTML());
    paint('ipad', ipadOn ? ipadHTML() : '');
    const c = game.s.cards[0];
    paintOverlay(c ? cardHTML(c) : ui.modal ? modalHTML(ui.modal) : '');
    paint('devpanel', dev ? devHTML() : '');
    seeWhatsOnScreen();
  }
  function paintOverlay(html) {
    const ov = document.getElementById('overlay');
    const changed = paint('overlay', html);
    ov.hidden = !html;
    if (changed && html) {
      const f = ov.querySelector('[data-autofocus]') || ov.querySelector('button, [href], input, select, textarea');
      if (f) f.focus({ preventScroll: true });
    }
  }
  /* which chat or call is in front of the player */
  function viewedThread() {
    if (!game || !(wide() || ui.show === 'phone')) return null;
    const p = ui.phone;
    if (p.app === 'ninan') { const top = p.stack[p.stack.length - 1]; return top && top.kind === 'thread' ? top.id : null; }
    if (p.app === 'phone') return p.call || null;
    return null;
  }
  function syncViewing() {
    const tid = viewedThread();
    if (game.viewing !== tid) {
      game.viewing = tid;
      if (tid && game.s.unread[tid]) game.s.unread[tid] = 0;
    }
    // with no time limit, messages that get recalled go when Sandy leaves their chat
    if (lastViewed && lastViewed !== tid && !settings.onceSecs) msgs(lastViewed).forEach(m => { if (m.once && game.s.once[m.once] === 'open') closeOnce(m.once); });
    lastViewed = tid;
  }
  /* Moments and profiles count as seen when they are on screen */
  function seeWhatsOnScreen() {
    const top = ui.phone.app === 'ninan' && (wide() || ui.show === 'phone') ? ui.phone.stack[ui.phone.stack.length - 1] : null;
    if (!top || game.s.cards.length) return;
    if (top.kind === 'moments') {
      const pid = top.pid || null;
      if ((pid && !game.has('moments:' + pid)) || game.momentsOf(pid).some(it => !game.seen(it.id))) setTimeout(() => game && game.viewMoments(pid), 0);
    } else if (top.kind === 'profile' && !game.has('profile:' + top.pid)) setTimeout(() => game && game.viewProfile(top.pid), 0);
  }

  /* ---------- title ---------- */
  function storageLine() {
    return { cloud: 'Your progress saves in this browser and in your private storage on claude.ai.', full: 'Your progress saves in this browser.', local: 'Your progress saves in this browser.', none: 'This browser won\u2019t keep your progress: write down your travel code from Saves before you leave.' }[SV.status()];
  }
  function titleHTML() {
    const has = !!SV.current(), any = SV.any();
    return `<div class="title-screen">
      <div class="title-art"><img src="art/title.svg" alt="A phone on a bedside table, its last messages to Daisy unanswered, beside an open box holding an old iPad and a scarf, and a single daisy."></div>
      <h1>Finding Daisy</h1>
      <p class="tag">Nine days ago, Daisy stopped answering. You have your phone, her old iPad, and a few people who may not be telling you everything.</p>
      <div class="row-btns">${has ? '<button class="btn primary" data-act="continue" data-autofocus>Continue</button><button class="btn" data-act="new">New game</button>' : '<button class="btn primary" data-act="new" data-autofocus>Start</button>'}${any ? '<button class="btn" data-act="saves">Load</button>' : ''}<button class="btn ghost" data-act="settings">Settings</button></div>
      <div class="note-box code-panel">${codeBox(false)}</div>
      <div class="note-box"><b>Content note.</b> This story deals with a missing person, debt and gambling, drug use, the fear that someone was drugged without knowing, blackmail, and a family cutting someone off. Nothing is shown explicitly. If any of it is close to home, look after yourself first.</div>
      <div class="note-box"><b>How to play</b><ul>
        <li>Read, reply and dig through Sandy's phone and Daisy's old iPad.</li>
        <li>Sandy's chats work like the apps people use every day: tap a name or a picture for someone's profile and Moments, tap a voice message to read it, tap a message for more.</li>
        <li>Pin anything that matters, then answer the questions on the case board with the evidence you pinned.</li>
        <li>Sandy's thoughts appear in handwriting under the clock. Tap them to read them all again.</li>
        <li>Some messages don't stay long.</li>
        <li>Underlined Chinese words open the dictionary.</li>
        <li>Stuck? The light-bulb button at the top gives a nudge.</li>
        <li>The game saves as you play and keeps a log point at every new chapter and scene. To keep a game, make up a code in Saves and save under it: type the code again any time to carry on. Its travel code carries the game to another browser.</li></ul></div>
      <p class="tag">Chapters 0 to 2, about an hour. ${esc(storageLine())}</p>
    </div>`;
  }

  /* ---------- top bar and thought bar ---------- */
  function attention() {
    let phone = 0, ipad = 0;
    game.list('thread').forEach(it => { phone += game.s.unread[it.id] || 0; if (waiting(it.id)) phone++; });
    if (game.ipadOpen()) ['mail', 'hist', 'photo', 'note'].forEach(t2 => game.list(t2, 'daisy').forEach(it => { if (!game.seen(it.id)) ipad++; }));
    else if (game.visible('ipad') && !game.has('ipad-signed-out')) ipad = 1;
    return { phone, ipad };
  }
  function topHTML(ipadOn) {
    const s = game.s, ch = game.chapterDef(s.ch), d = toD(s.clock);
    const longDay = T.day(s.clock).replace(/ \d{4}$/, ''), shortDay = `${WD[d.getUTCDay()]} ${d.getUTCDate()} ${MO[d.getUTCMonth()]}`;
    const at = attention();
    const sw = ipadOn ? `<div class="switch" role="group" aria-label="Which device">
      <button data-act="show" data-d="phone" aria-pressed="${ui.show === 'phone'}">Phone${ui.show !== 'phone' && at.phone ? '<i class="dot" aria-label="new"></i>' : ''}</button>
      <button data-act="show" data-d="ipad" aria-pressed="${ui.show === 'ipad'}">iPad${ui.show !== 'ipad' && at.ipad ? '<i class="dot" aria-label="new"></i>' : ''}</button></div>` : '';
    return `<div class="brand">Finding Daisy</div>
      <div class="clock"><b><i class="long">${esc(longDay)}</i><i class="short">${esc(shortDay)}</i>, ${T.hhmm(s.clock)}</b><span>${ch ? esc(`${ch.kicker}: ${ch.title}`) : ''} · London</span></div>
      <div class="grow"></div>${sw}
      <button class="icon-btn hint-btn" data-act="hint" aria-label="Stuck? Ask Sandy for a nudge" title="Stuck?">${icon('bulb')}</button>
      <button class="icon-btn" data-act="saves" aria-label="Saves" title="Saves">${icon('save')}</button>
      <button class="icon-btn" data-act="settings" aria-label="Settings" title="Settings">${icon('settings')}</button>`;
  }
  function thoughtHTML() {
    const log = game.s.log, last = log[log.length - 1];
    const txt = game.s.ended ? 'To be continued.' : last ? last.text : 'Nine days.';
    return `<button class="thought${Date.now() < pulseUntil ? ' pulse' : ''}" data-act="thoughts" aria-label="Sandy's latest thought: ${esc(txt)}. Open all her thoughts."><span class="who">Sandy</span><span class="txt">${esc(txt)}</span></button>`;
  }

  /* ---------- Sandy's phone ---------- */
  function statusBar() {
    return `<div class="sbar" aria-hidden="true"><span>${T.hhmm(game.s.clock)}</span><span class="sb-ic">${icon('signal')}${icon('wifi')}${icon('battery')}</span></div>`;
  }
  function phoneHTML() {
    const p = ui.phone;
    let body;
    switch (p.app) {
      case 'ninan': body = ninanHTML(); break;
      case 'phone': body = p.call ? callScreen(p.call) : recentsView(); break;
      case 'mail': body = p.mail ? docScreen(mailDoc(p.mail), t('mail'), 'pback') : mailList('sandy', 'phone'); break;
      case 'notes': body = p.note ? docScreen(noteDoc(p.note), t('notes'), 'pback') : noteList('sandy', 'phone'); break;
      case 'browser': body = p.hist ? docScreen(histDoc(p.hist), t('browser'), 'pback') : histList('sandy', 'phone'); break;
      case 'dict': body = dictView(); break;
      case 'board': body = boardView(); break;
      default: body = phoneHome();
    }
    // the bar along the bottom of a phone screen goes home, as a swipe up would
    return `${statusBar()}<div class="pscr${p.app ? ' in-' + p.app : ' home'}">${body}</div>${p.app ? '<button class="homebar" data-act="home" aria-label="Home screen"><i></i></button>' : '<div class="homebar" aria-hidden="true"><i></i></div>'}`;
  }
  function phoneHome() {
    const s = game.s;
    let chats = 0;
    chatThreads().forEach(it => { chats += s.unread[it.id] || 0; if (waiting(it.id)) chats++; });
    const unseen = t2 => game.list(t2, 'sandy').filter(it => !game.seen(it.id)).length;
    const open = DB.questions.filter(q => q.ch === s.ch && !s.solved[q.id]).length;
    const calls = callThreads().filter(it => waiting(it.id)).length;
    const tile = (id, n) => `<button class="app-tile" data-act="papp" data-app="${id}">${appIcon(id)}<span class="lbl">${esc(t(id))}</span>${n ? `<span class="badge" aria-label="${n} new">${n}</span>` : ''}</button>`;
    const grid = [];
    if (game.list('hist', 'sandy').length) grid.push(tile('browser', unseen('hist')));
    grid.push(tile('dict', 0), tile('board', open));
    return `<div class="wallpaper"><div class="big-time">${T.hhmm(s.clock)}</div><div class="date">${esc(T.day(s.clock))}</div></div>
      <div class="home-grid">${grid.join('')}</div>
      <div class="dock">${tile('phone', calls)}${tile('ninan', chats)}${tile('mail', unseen('mail'))}${tile('notes', unseen('note'))}</div>`;
  }

  /* ---------- WeeChat ---------- */
  function ninanHTML() {
    const st = ui.phone.stack, top = st[st.length - 1];
    if (top) {
      if (top.kind === 'thread' && item(top.id)) return threadView(top.id);
      if (top.kind === 'profile') return profileView(top.pid);
      if (top.kind === 'moments') return momentsView(top.pid || null);
    }
    const tab = ui.phone.tab;
    const body = tab === 'contacts' ? contactsTab() : tab === 'discover' ? discoverTab() : tab === 'me' ? meTab() : chatsTab();
    return body + tabBar();
  }
  function nHead(title, opts) {
    opts = opts || {};
    const back = opts.back ? `<button class="n-back" data-act="pback" aria-label="${esc(t('back'))}">${icon('back')}${opts.count ? `<span>${opts.count}</span>` : ''}</button>` : '<span class="n-side"></span>';
    const mid = opts.titleAct ? `<button class="n-title" ${opts.titleAct}>${esc(title)}</button>` : `<h2 class="n-title">${esc(title)}</h2>`;
    return `<div class="n-head${opts.cls ? ' ' + opts.cls : ''}">${back}${mid}${opts.right || '<span class="n-side"></span>'}</div>`;
  }
  function tabBar() {
    const n = unreadChats(), w = chatThreads().filter(it => waiting(it.id)).length;
    const newPosts = game.momentsOf(null).some(it => !game.seen(it.id));
    const tabs = [['chats', 'chat', n || w ? `<span class="badge">${n || w}</span>` : ''], ['contacts', 'contacts', ''], ['discover', 'discover', newPosts ? '<i class="rdot" aria-label="new"></i>' : ''], ['me', 'person', '']];
    return `<nav class="tabbar" aria-label="${esc(t('ninan'))}">${tabs.map(([id, ic, extra]) => `<button data-act="tab" data-tab="${id}" aria-pressed="${ui.phone.tab === id}"><span class="ti">${icon(ic)}${extra}</span>${esc(t(id))}</button>`).join('')}</nav>`;
  }
  function chatsTab() {
    const ts = chatThreads().sort((a, b) => lastAt(b.id).localeCompare(lastAt(a.id)));
    const n = unreadChats();
    const rows = ts.map(it => {
      const ms = msgs(it.id), last = ms[ms.length - 1], L = game.s.lanes[it.id], u = game.s.unread[it.id] || 0;
      let p = `<span class="p">${esc(trunc(preview(last, it.id), 60))}</span>`;
      if (L && L.typing) p = `<span class="p typing">${esc(t(L.tk === 'voice' ? 'speaking' : 'typing'))}</span>`;
      else if (L && L.wait) p = `<span class="p"><b class="draft">${esc(t('draft'))}</b> ${esc(t('yourTurn'))}</span>`;
      return `<li><button class="crow" data-act="thread" data-id="${it.id}"><span class="avw">${avatar(it.def.with)}${u ? `<span class="badge">${u}</span>` : ''}</span><span class="cm"><span class="ct"><span class="name">${esc(it.def.name)}</span>${last ? `<time>${esc(listTime(last.at))}</time>` : ''}</span>${p}</span></button></li>`;
    }).join('');
    return nHead(`${t('ninan')}${n ? ` (${n})` : ''}`, { right: `<span class="n-side n-icons" aria-hidden="true">${icon('search')}${icon('plus')}</span>` }) +
      `<div class="n-body" data-scroll="chats"><ul class="clist">${rows || `<li class="empty">${esc(t('noChats'))}</li>`}</ul></div>`;
  }
  function contactsTab() {
    const people = [...new Set(chatThreads().map(it => it.def.with).filter(Boolean))].sort((a, b) => shownName(a).localeCompare(shownName(b)));
    let html = '', letter = '';
    people.forEach(pid => {
      const L = (shownName(pid)[0] || '#').toUpperCase(), l = /[A-Z]/.test(L) ? L : '#';
      if (l !== letter) { html += `<li class="ltr">${l}</li>`; letter = l; }
      html += `<li><button class="crow slim" data-act="profile" data-pid="${pid}">${avatar(pid)}<span class="cm"><span class="name">${esc(shownName(pid))}</span></span></button></li>`;
    });
    return nHead(t('contacts')) + `<div class="n-body" data-scroll="contacts"><ul class="clist">${html}</ul><p class="n-count">${people.length} ${zh() ? '位联系人' : people.length === 1 ? 'contact' : 'contacts'}</p></div>`;
  }
  function discoverTab() {
    const posts = game.momentsOf(null), fresh = posts.find(it => !game.seen(it.id));
    return nHead(t('discover')) + `<div class="n-body" data-scroll="discover"><ul class="cells">
      <li><button class="cell" data-act="moments" data-pid=""><span class="cell-ic mo">${icon('camera')}</span><span class="cell-l">${esc(t('moments'))}</span>${fresh ? `<span class="cell-r">${avatar(fresh.def.who, 'sm')}<i class="rdot"></i></span>` : ''}${icon('chevron', 'chev')}</button></li></ul></div>`;
  }
  function meTab() {
    const p = person('sandy');
    return `<div class="me-top"><button class="me-card" data-act="profile" data-pid="sandy">${avatar('sandy', 'lg')}<span class="me-n"><b>${esc(p.name)}</b><span>${esc(t('ninanId'))}: ${esc(p.wxid || '')}</span></span>${icon('chevron', 'chev')}</button></div>
      <div class="n-body" data-scroll="me"><ul class="cells">
      <li><button class="cell" data-act="papp" data-app="board"><span class="cell-ic fav">${icon('star')}</span><span class="cell-l">${esc(t('favourites'))}</span>${icon('chevron', 'chev')}</button></li>
      <li><button class="cell" data-act="moments" data-pid="sandy"><span class="cell-ic mo">${icon('camera')}</span><span class="cell-l">${esc(t('moments'))}</span>${icon('chevron', 'chev')}</button></li></ul>
      <ul class="cells"><li><button class="cell" data-act="saves"><span class="cell-ic sv">${icon('save')}</span><span class="cell-l">${esc(t('saves'))}</span>${icon('chevron', 'chev')}</button></li>
      <li><button class="cell" data-act="settings"><span class="cell-ic st">${icon('settings')}</span><span class="cell-l">${esc(t('settings'))}</span>${icon('chevron', 'chev')}</button></li></ul></div>`;
  }

  /* one chat */
  function threadView(tid) {
    const it = item(tid), d = it.def, ms = msgs(tid), L = game.s.lanes[tid];
    let html = '', prev = null;
    ms.forEach(m => {
      if (!prev || prev.at.slice(0, 10) !== m.at.slice(0, 10) || minsBetween(prev.at, m.at) >= 10) html += `<div class="ts">${esc(chatTime(m.at))}</div>`;
      html += msgRow(m, tid);
      prev = m;
    });
    const title = L && L.typing ? t(L.tk === 'voice' ? 'speaking' : 'typing') : d.name;
    const pf = d.with ? `data-act="profile" data-pid="${esc(d.with)}" aria-label="${esc(d.name)}: ${esc(t('chatInfo'))}"` : '';
    const right = d.with ? `<button class="icon-btn n-side" ${pf}>${icon('more')}</button>` : '<span class="n-side"></span>';
    return nHead(title, { back: true, count: unreadChats(tid), titleAct: pf || null, right }) +
      `<div class="n-body chat-bg" data-scroll="t-${tid}" data-stick><div class="chat">${html}</div></div>${onceStrip(tid)}<div class="n-foot">${L && L.wait ? choicesHTML(tid, L) : ''}<div class="n-input" aria-hidden="true">${icon('voiceIn')}<span class="field"></span>${icon('plus')}</div></div>${menuHTML(tid)}`;
  }
  function trBox(text, key) { return text && trOn(key) ? `<div class="trbox">${esc(text)}</div>` : ''; }
  function msgRow(m, tid) {
    if (m.wx && m.wx !== 'accepted') return wxRow(m, tid);
    if (m.who === 'sys') return `<div class="sysline">${rich(m.text)}</div>`;
    if (m.once) return onceRows(m, tid);
    const me = m.who === 'sandy';
    const pinId = m.pin || m.photo || m.shot;
    const dk = `data-t="${tid}" data-k="${esc(m.k)}"`;
    let body = '';
    if (m.wx === 'accepted') body = `<div class="bubble" data-act="menu" ${dk}>${esc(acceptedText(m.who))}</div>${person(m.who).lang === 'zh' ? trBox(STR.en.accepted, m.k) : ''}`;
    else if (m.voice) {
      const done = !!game.s.vt[m.k], secs = +m.voice;
      body = `<span class="vwrap"><button class="bubble voice${done ? ' done' : ''}" data-act="vt" ${dk} style="width:${Math.min(210, 74 + secs * 5)}px" aria-label="Voice message, ${secs} seconds${done ? '' : '. Tap to convert it to text'}">${icon('wave')}<span>${secs}″</span></button>${!done && !me ? '<i class="vdot" aria-hidden="true"></i>' : ''}</span>${done ? `<div class="vt" data-act="menu" ${dk}>${rich(m.text)}</div>${trBox(m.tr, m.k)}` : ''}`;
    } else if (m.photo) {
      const p = item(m.photo).def;
      body = `<button class="pic" data-act="view" data-id="${m.photo}"><img src="${esc(p.src)}" alt="${esc(p.alt || 'Photo')}"></button>${m.text ? `<div class="bubble" data-act="menu" ${dk}>${rich(m.text)}</div>` : ''}`;
    } else if (m.shot) {
      const sd = item(m.shot).def;
      body = `<button class="pic shotcard" data-act="view" data-id="${m.shot}"><span class="sc-bar"></span><b>${esc(sd.title)}</b><span>${esc(t('shot'))}</span></button>`;
    } else if (m.card) {
      body = `<button class="ccard" data-act="profile" data-pid="${esc(m.card)}" aria-label="${esc(t('contactCard'))}: ${esc(nickOf(m.card))}"><span class="cc-top">${avatar(m.card)}<b>${esc(nickOf(m.card))}</b></span><span class="cc-foot">${esc(t('contactCard'))}</span></button>`;
    } else if (m.call) {
      body = `<div class="bubble callrec">${icon('phone')}<span>${esc(callText(m.call))}</span></div>`;
    } else {
      body = `<div class="bubble" data-act="menu" ${dk}>${rich(m.text)}</div>${trBox(m.tr, m.k)}`;
    }
    const bounce = m.bounce ? '<span class="bounce" role="img" aria-label="Not delivered">!</span>' : '';
    return `<div class="mrow${me ? ' me' : ''}">${avatarBtn(m.who)}<div class="col">${body}${pinId ? pinBtn(pinId) : ''}</div>${bounce}</div>`;
  }
  function wxRow(m, tid) {
    const d = item(tid).def;
    if (m.wx === 'request') {
      return `<div class="req"><button class="avb" data-act="profile" data-pid="${esc(d.with)}" aria-label="${esc(nickOf(d.with))}: profile">${avatar(d.with)}</button><div class="req-t"><b>${esc(wxText(m, tid))}</b>${m.text ? `<p>${rich(m.text)}</p>` : ''}${m.tr && trOn(m.k) ? `<p class="tr">${esc(m.tr)}</p>` : ''}</div></div>`;
    }
    return `<div class="sysline${m.wx === 'pat' ? ' pat' : ''}">${esc(wxText(m, tid))}</div>`;
  }
  /* three lines that get recalled */
  function onceRows(m, tid) {
    const id = m.once, def = item(id).def, st = game.s.once[id], kept = game.s.onceSeg[id];
    if (st === 'gone') {
      let h = def.segs.map(() => `<div class="sysline">${esc(t('recalled', { n: item(tid).def.name }))}</div>`).join('');
      if (kept != null) h += `<div class="kept"><span class="kept-l">${icon('pin')}${esc(t('keptLine'))}</span><button class="kept-q" data-act="view" data-id="${id}.${kept + 1}">${rich(def.segs[kept])}</button>${def.trs[kept] && trOn(m.k + '.' + kept) ? `<span class="tr">${esc(def.trs[kept])}</span>` : ''}</div>`;
      return h;
    }
    return def.segs.map((sg, i) => {
      const chip = st !== 'open' ? '' : kept == null ? `<button class="pin-btn" data-act="keep" data-id="${id}" data-k="${i}">${icon('pin')}${esc(t('keep'))}</button>` : kept === i ? `<span class="pin-btn on">${icon('pin')}${esc(t('kept'))}</span>` : '';
      return `<div class="mrow">${avatarBtn(m.who)}<div class="col"><div class="bubble" data-act="menu" data-t="${tid}" data-k="${esc(m.k)}" data-seg="${i}">${rich(sg)}</div>${trBox(def.trs[i], m.k + '.' + i)}${chip}</div></div>`;
    }).join('');
  }
  function openOnceIn(tid) { const m = msgs(tid).find(x => x.once && game.s.once[x.once] === 'open'); return m ? m.once : null; }
  function onceStrip(tid) {
    if (!openOnceIn(tid)) return '';
    const secs = settings.onceSecs, left = secs ? Math.max(0, Math.ceil((ui.onceEnd - Date.now()) / 1000)) : 0;
    return `<div class="ro-strip" role="status">${icon('hourglass')}<span class="txt">${esc(secs ? t('roTimed') : t('roUntil'))}</span>${secs ? `<b id="ro-left">${left}</b>` : ''}${secs ? `<span class="ro-bar"><i id="ro-bar" style="width:${Math.round(100 * left / secs)}%"></i></span>` : ''}</div>`;
  }
  function choicesHTML(tid, L, isCall) {
    const sc = DB.scenes[L.sc];
    return `<div class="replies" role="group" aria-label="${esc(t(isCall ? 'speakLead' : 'replyLead'))}"><div class="lead">${esc(t(isCall ? 'speakLead' : 'replyLead'))}</div>${L.wait.opts.map((j, k) => {
      const line = sc.lines[j];
      const tr = line.tags.tr && line.tags.tr !== true ? `<span class="tr">${esc(line.tags.tr)}</span>` : '';
      const text = line.action ? line.text.replace(/^\[\s*|\s*\]$/g, '') : line.text;
      return `<button class="reply${line.action ? ' action' : ''}" data-act="choose" data-t="${tid}" data-k="${k}">${esc(text)}${tr}</button>`;
    }).join('')}</div>`;
  }
  /* the menu a long press, a right click or a tap on a message opens */
  function menuHTML(tid) {
    const mu = ui.menu;
    if (!mu || mu.t !== tid) return '';
    const m = findMsg(mu.t, mu.k);
    if (!m) return '';
    const seg = mu.seg, key = seg != null ? `${m.k}.${seg}` : m.k;
    const od = m.once ? item(m.once).def : null;
    const text = seg != null ? od.segs[seg] : m.wx === 'accepted' ? acceptedText(m.who) : m.voice && !game.s.vt[m.k] ? '' : m.text;
    const trText = seg != null ? od.trs[seg] : m.wx === 'accepted' && person(m.who).lang === 'zh' ? STR.en.accepted : m.tr;
    const pinId = m.pin || m.photo || m.shot;
    const opts = [];
    if (text) opts.push(['m-copy', 'copy', t('copy')]);
    if (seg != null) { if (game.s.once[m.once] === 'open' && game.s.onceSeg[m.once] == null) opts.push(['keep', 'pin', t('keep')]); }
    else if (pinId && !game.pinned(pinId)) opts.push(['m-fav', 'star', t('favourite')]);
    if (trText) opts.push(['m-tr', 'translate', trOn(key) ? t('hideTr') : t('translate')]);
    if (m.voice) opts.push(['m-vt', 'text', game.s.vt[m.k] ? t('hideText') : t('convert')]);
    if (!opts.length) return '';
    const data = `data-t="${esc(mu.t)}" data-k="${esc(mu.k)}"${seg != null ? ` data-seg="${seg}"` : ''}`;
    return `<div class="pmenu${mu.below ? ' below' : ''}" role="menu" style="left:${mu.x}px;top:${mu.y}px">${opts.map(o => `<button role="menuitem" data-act="${o[0]}" ${data}${o[0] === 'keep' ? ` data-id="${m.once}" data-seg-k="${seg}"` : ''}>${icon(o[1])}<span>${esc(o[2])}</span></button>`).join('')}</div>`;
  }
  function openMenu(b) {
    const scr = document.getElementById('phone');
    if (!scr) return;
    const r = b.getBoundingClientRect(), sr = scr.getBoundingClientRect();
    const x = Math.round(Math.max(124, Math.min(sr.width - 124, r.left + r.width / 2 - sr.left)));
    let y = Math.round(r.top - sr.top - 8), below = false;
    if (y < 120) { y = Math.round(Math.min(sr.height - 90, r.bottom - sr.top + 8)); below = true; }
    ui.menu = { t: b.dataset.t, k: b.dataset.k, seg: b.dataset.seg != null ? +b.dataset.seg : null, x, y, below };
    schedule();
  }

  /* profiles */
  function profileView(pid) {
    const p = person(pid), me = pid === 'sandy';
    const th = threadWith(pid), contact = me || game.contact(pid);
    const name = me ? p.name : contact ? shownName(pid) : nickOf(pid);
    const lines = [];
    if (!me && contact && p.nick && p.nick !== name) lines.push(`${esc(t('nickname'))}: ${esc(p.nick)}${p.nickTr && settings.tr ? ` <i class="tr">${esc(p.nickTr)}</i>` : ''}`);
    else if (!contact && p.nickTr && settings.tr) lines.push(`<i class="tr">${esc(p.nickTr)}</i>`);
    if (p.wxid) lines.push(`${esc(t('ninanId'))}: ${esc(p.wxid)}`);
    if (region(p)) lines.push(`${esc(t('region'))}: ${esc(region(p))}`);
    const rows = [];
    if (th && th.def.sub) rows.push(`<li class="cell-s"><span class="k">${esc(t('desc'))}</span><span class="v">${esc(th.def.sub)}</span></li>`);
    if (p.sign) rows.push(`<li class="cell-s"><span class="k">${esc(t('sign'))}</span><span class="v">${rich(p.sign)}${p.signTr && settings.tr ? `<i class="tr">${esc(p.signTr)}</i>` : ''}</span></li>`);
    const posts = contact ? game.momentsOf(pid) : [];
    const thumbs = posts.flatMap(it => (it.def.photos || []).map(ph => ph.src)).slice(0, 4);
    if (contact) rows.push(`<li><button class="cell-s" data-act="moments" data-pid="${pid}"><span class="k">${esc(t('moments'))}</span><span class="v thumbs">${thumbs.map(src => `<img src="${esc(src)}" alt="">`).join('') || (posts.length ? `<span class="mute">${esc(trunc(posts[0].def.text, 40))}</span>` : '')}</span>${icon('chevron', 'chev')}</button></li>`);
    let action = '';
    if (!me) {
      const any = anyThreadWith(pid), L = any && game.s.lanes[any.id];
      if (th) action = `<button class="pf-btn" data-act="thread" data-id="${th.id}">${icon('messages')}${esc(t('messages'))}</button>`;
      if (L && L.wait && any && !game.visible(any.id)) {
        // a step that only this profile can take, such as sending a friend request
        const sc = DB.scenes[L.sc];
        action = L.wait.opts.map((j, k) => `<button class="pf-btn primary" data-act="choose" data-t="${any.id}" data-k="${k}">${esc(sc.lines[j].action ? t('addContact') : sc.lines[j].text)}</button>`).join('');
      } else if (!th) action = `<p class="pf-note">${esc(t('notFriends'))}</p>`;
    }
    return nHead('', { back: true, cls: 'flat' }) + `<div class="n-body pf" data-scroll="pf-${pid}">
      <div class="pf-top">${avatar(pid, 'lg')}<div class="pf-names"><h3>${esc(name)}</h3>${lines.map(l => `<div>${l}</div>`).join('')}</div></div>
      <ul class="cells">${rows.join('')}</ul>${action ? `<div class="pf-actions">${action}</div>` : ''}</div>`;
  }

  /* Moments: everyone's, or one person's album */
  function postHTML(it) {
    const d = it.def;
    const likes = (d.likes || []).filter(x => game.contact(x));
    const comments = (d.comments || []).map((c, i) => Object.assign({ i }, c)).filter(c => game.contact(c.who));
    const photos = d.photos || [];
    const pics = photos.length ? `<div class="ppics n${Math.min(photos.length, 3)}">${photos.map(ph => `<button class="ppic" data-act="view" data-id="${it.id}"><img src="${esc(ph.src)}" alt="${esc(ph.alt || '')}" loading="lazy"></button>`).join('')}</div>` : '';
    const fb = likes.length || comments.length ? `<div class="pfb">${likes.length ? `<div class="plikes">${icon('heart')}<span>${likes.map(x => `<button class="nm" data-act="profile" data-pid="${x}">${esc(shownName(x))}</button>`).join(', ')}</span></div>` : ''}${comments.map(c => `<div class="pcom"><button class="nm" data-act="profile" data-pid="${c.who}">${esc(shownName(c.who))}</button>: ${rich(c.text)}${c.tr && trOn(`mc:${it.id}:${c.i}`) ? `<i class="tr">${esc(c.tr)}</i>` : ''}</div>`).join('')}</div>` : '';
    return `<article class="post">${avatarBtn(d.who)}<div class="pbody"><button class="nm pname" data-act="profile" data-pid="${d.who}">${esc(shownName(d.who))}</button>${d.text ? `<p class="ptext">${rich(d.text)}</p>` : ''}${d.tr && trOn('mo:' + it.id) ? `<p class="ptr">${esc(d.tr)}</p>` : ''}${pics}${d.place ? `<div class="pplace">${esc(d.place)}</div>` : ''}<div class="pmeta"><time>${esc(momentTime(d.at))}</time>${pinBtn(it.id)}</div>${fb}</div></article>`;
  }
  function momentsView(pid) {
    const owner = pid || 'sandy', p = person(owner);
    const posts = game.momentsOf(pid);
    const cover = `<div class="mo-cover"><div class="mo-name"><b>${esc(shownName(owner))}</b>${avatar(owner, 'lg')}</div></div>`;
    let body = posts.map(postHTML).join('');
    if (pid && pid !== 'sandy') {
      if (game.blocked(pid)) body += `<p class="mo-note">${esc(t('noAccess'))}</p>`;
      else if (FD.WINDOWS[p.moments] && p.moments !== 'all') body += `<p class="mo-note">${esc(t('window' + p.moments))}</p>`;
    }
    if (!posts.length && !(pid && game.blocked(pid))) body = `<p class="mo-note">${esc(t('noPosts'))}</p>` + body;
    return nHead(pid ? '' : t('moments'), { back: true, cls: 'over' }) + `<div class="n-body mo" data-scroll="mo-${pid || 'all'}">${cover}${pid && p.sign ? `<p class="mo-sign">${rich(p.sign)}</p>` : ''}<div class="posts">${body}</div></div>`;
  }

  /* ---------- the Phone app: calls ---------- */
  function recentsView() {
    const ts = callThreads().sort((a, b) => lastAt(b.id).localeCompare(lastAt(a.id)));
    const rows = ts.map(it => { const last = msgs(it.id).slice(-1)[0]; return `<li><button class="row" data-act="call" data-id="${it.id}"><span class="call-ic">${icon('phone')}</span><span class="main"><span class="t"><span class="name">${esc(it.def.name)}</span>${last ? `<time>${esc(listTime(last.at))}</time>` : ''}</span><span class="p">${esc(it.def.sub || '')}</span></span></button></li>`; }).join('');
    return head(t('recents'), '', 'home') + `<div class="s-body" data-scroll="recents">${rows ? `<ul class="list">${rows}</ul>` : `<div class="empty">${esc(t('noCalls'))}</div>`}</div>`;
  }
  function callScreen(tid) {
    const d = item(tid).def, ms = msgs(tid), L = game.s.lanes[tid];
    const live = !!(L && (L.sc || L.wait || L.typing || (L.q && L.q.length)));
    let html = ms.map(m => {
      if (m.who === 'sys') return `<div class="cl sys">${esc(m.text)}</div>`;
      const pinId = m.pin;
      return `<div class="cl${m.who === 'sandy' ? ' me' : ''}"><div class="who">${esc(m.who === 'sandy' ? t('you') : who(m.who))}</div><div class="said">${rich(m.text)}${m.tr && trOn(m.k) ? `<div class="tr">${esc(m.tr)}</div>` : ''}${pinId ? pinBtn(pinId) : ''}</div></div>`;
    }).join('');
    if (L && L.typing) html += `<div class="cl"><div class="who">${esc(who(L.typing))}</div><div class="said"><span class="dots" aria-label="speaking"><i></i><i></i><i></i></span></div></div>`;
    return `<div class="call-top"><button class="icon-btn" data-act="pback" aria-label="${esc(t('back'))}">${icon('back')}</button><div class="call-id"><b>${esc(d.name)}</b><span>${esc(d.sub || '')}</span><em class="${live ? 'live' : ''}">${esc(live ? t('onCall') : t('callEnded'))}</em></div></div>
      <div class="s-body call-body" data-scroll="c-${tid}" data-stick><div class="call-log">${html}</div></div>
      <div class="call-foot">${L && L.wait ? choicesHTML(tid, L, true) : `<span class="end${live ? '' : ' off'}" aria-hidden="true">${icon('phone')}</span>`}</div>`;
  }

  /* ---------- lists and documents shared by both devices ---------- */
  function mailList(owner, devName) {
    const back = devName === 'phone' ? 'home' : 'ihome';
    const items = game.list('mail', owner).filter(it => game.canSee(it.id)).sort((a, b) => T.norm(b.def.date).localeCompare(T.norm(a.def.date)));
    const rows = items.map(it => {
      const d = it.def, unseen = !game.seen(it.id);
      return `<li><button class="row${unseen ? ' unseen' : ''}" data-act="mail" data-dev="${devName}" data-id="${it.id}"><div class="main"><div class="t"><span class="name">${esc(d.from)}</span><time>${esc(listTime(d.date))}</time></div><div class="p">${esc(d.subject)}</div></div>${game.pinned(it.id) ? `<span class="pin-btn on" aria-label="pinned">${icon('pin')}</span>` : ''}</button></li>`;
    }).join('');
    return head(devName === 'phone' ? t('mail') : 'Mail', devName === 'phone' ? 'Sandy' : 'daisy.lin', back) + `<div class="s-body" data-scroll="mail-${devName}">${rows ? `<ul class="list">${rows}</ul>` : `<div class="empty">${esc(t('noMail'))}</div>`}</div>`;
  }
  function noteList(owner, devName) {
    const back = devName === 'phone' ? 'home' : 'ihome';
    const items = game.list('note', owner).filter(it => game.canSee(it.id)).sort((a, b) => T.norm(b.def.edited).localeCompare(T.norm(a.def.edited)));
    let rows = items.map(it => {
      const d = it.def, locked = game.locked(it.id), unseen = !game.seen(it.id);
      return `<li><button class="row${unseen ? ' unseen' : ''}" data-act="note" data-dev="${devName}" data-id="${it.id}"><div class="main"><div class="t"><span class="name">${esc(d.title)}</span><time>${esc(listTime(d.edited))}</time></div><div class="p">${locked ? 'Locked note' : esc(trunc(d.body, 70))}</div></div>${locked ? `<span class="icon-btn" aria-hidden="true">${icon('lock')}</span>` : ''}</button></li>`;
    }).join('');
    if (owner === 'sandy') rows = `<li><button class="row" data-act="thoughts"><div class="main"><div class="t"><span class="name">${esc(t('thoughts'))}</span></div><div class="p">${esc(t('thoughtsSub'))}</div></div></button></li>` + rows;
    return head(devName === 'phone' ? t('notes') : 'Notes', devName === 'phone' ? '' : "Daisy's notes", back) + `<div class="s-body" data-scroll="notes-${devName}"><ul class="list">${rows}</ul></div>`;
  }
  function histList(owner, devName) {
    const phone = devName === 'phone';
    const items = game.list('hist', owner).filter(it => game.canSee(it.id)).sort((a, b) => T.norm(b.def.at).localeCompare(T.norm(a.def.at)));
    let html = '', day = '';
    items.forEach(it => {
      const d = it.def, dd = T.norm(d.at).slice(0, 10);
      if (dd !== day) { html += `<li class="group-h">${esc(T.day(d.at))}</li>`; day = dd; }
      html += `<li><button class="row hist-row${game.seen(it.id) ? '' : ' unseen'}" data-act="hist" data-dev="${devName}" data-id="${it.id}"><span class="when">${T.hhmm(d.at)}</span><div class="main"><div class="t"><span class="name">${esc(d.title)}</span></div>${d.tr ? `<div class="p tr">${esc(d.tr)}</div>` : ''}<div class="site">${esc(d.site || '')}</div></div>${game.pinned(it.id) ? `<span class="pin-btn on" aria-label="pinned">${icon('pin')}</span>` : ''}</button></li>`;
    });
    return head(phone ? t('browser') : 'History', phone ? t('mySearches') : 'Synced from Daisy\u2019s other devices', phone ? 'home' : 'ihome') + `<div class="s-body" data-scroll="hist-${devName}">${html ? `<ul class="list">${html}</ul>` : `<div class="empty">${esc(t('noHist'))}</div>`}</div>`;
  }
  function docScreen(inner, title, back) {
    return head(title, '', back) + `<div class="s-body" data-scroll="doc"><div class="doc">${inner}</div></div>`;
  }
  function mailDoc(id) {
    const d = item(id).def;
    return `<div class="${d.letter ? 'letter' : ''}"><h3>${esc(d.subject)}</h3><dl class="meta"><dt>From</dt><dd>${esc(d.from)}</dd><dt>To</dt><dd>${esc(d.to || '')}</dd><dt>${d.letter ? 'Arrived' : 'Date'}</dt><dd>${esc(fullWhen(d.date))}</dd></dl><div class="body">${rich(d.body)}</div>${d.tr ? `<div class="body tr-block">${esc(d.tr)}</div>` : ''}</div><div class="actions">${pinBtn(id)}</div>`;
  }
  function noteBody(text) {
    return String(text).split('\n').map(l => {
      const m = l.match(/^\[( |x)\]\s?(.*)$/);
      if (m) return `<div class="check-line${m[1] === 'x' ? ' done' : ''}"><i class="box" aria-hidden="true"></i><span>${m[1] === 'x' ? '<span class="sr">Done: </span>' : ''}${rich(m[2])}</span></div>`;
      return `<div>${l.trim() ? rich(l) : '&nbsp;'}</div>`;
    }).join('');
  }
  function noteDoc(id) {
    const d = item(id).def;
    if (game.locked(id)) return keypad(id, d.title, 'This note is locked.', d.lock.hint);
    return `<h3>${esc(d.title)}</h3><dl class="meta"><dt>Edited</dt><dd>${esc(fullWhen(d.edited))}</dd></dl><div class="body-lines">${noteBody(d.body)}</div>${d.tr ? `<div class="body tr-block">${esc(d.tr)}</div>` : ''}<div class="actions">${pinBtn(id)}</div>`;
  }
  function histDoc(id) {
    const d = item(id).def;
    return `${d.site ? `<div class="urlbar">${icon('lock')}<span>${esc(d.site)}</span></div>` : ''}<h3>${rich(d.title)}</h3>${d.tr ? `<div class="tr" style="color:var(--mute)">${esc(d.tr)}</div>` : ''}<dl class="meta" style="margin-top:10px"><dt>Visited</dt><dd>${esc(fullWhen(d.at))}, London time</dd></dl>${d.img ? `<div class="page-img"><img src="${esc(d.img)}" alt="${esc(d.imgAlt || '')}"></div>` : ''}${d.page ? `<div class="page">${rich(d.page)}</div>` : ''}${d.pageTr ? `<div class="page tr-block">${esc(d.pageTr)}</div>` : ''}<div class="actions">${pinBtn(id)}</div>`;
  }
  function photoDoc(id) {
    const d = item(id).def;
    return `<div class="photo-view"><img src="${esc(d.src)}" alt="${esc(d.alt || '')}"></div>${d.caption ? `<p class="body" style="margin:10px 0 0">${rich(d.caption)}</p>` : ''}
      <dl class="meta exif"><dt>${d.screenshot ? 'Screenshot' : 'Taken'}</dt><dd>${esc(fullWhen(d.taken))}${d.tz ? ` (${esc(d.tz)})` : ''}</dd>${d.place ? `<dt>Place</dt><dd>${esc(d.place)}</dd>` : ''}${d.from ? `<dt>From</dt><dd>${esc(d.from)}</dd>` : ''}</dl><div class="actions">${pinBtn(id)}</div>`;
  }
  function shotDoc(id) {
    const d = item(id).def;
    return `<h3>${esc(d.title)}</h3>${d.sub ? `<p class="sub">${esc(d.sub)}</p>` : ''}<div class="shot-frame"><div class="shot-head">${esc(d.contact || '')}</div><div class="chat">${(d.lines || []).map(l => `${l.at ? `<div class="ts">${esc(l.at)}</div>` : ''}<div class="mrow${l.me ? ' me' : ''}"><div class="col"><div class="bubble">${rich(l.text)}</div>${l.tr ? `<div class="trbox">${esc(l.tr)}</div>` : ''}</div></div>`).join('')}</div></div><div class="actions">${pinBtn(id)}</div>`;
  }
  function keypad(target, title, sub, hint) {
    const n = ui.codeFor === target ? ui.code.length : 0;
    const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<button class="key" data-act="key" data-k="${k}" data-target="${target}">${k}</button>`).join('');
    return `<div class="lock"><div class="lk">${icon('lock')}</div><h3>${esc(title)}</h3>${sub ? `<div class="hint">${esc(sub)}</div>` : ''}
      <div class="pins${ui.shake ? ' shake' : ''}" role="status" aria-label="${n} of 4 digits entered">${[0, 1, 2, 3].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>
      <div class="keys">${keys}<span></span><button class="key" data-act="key" data-k="0" data-target="${target}">0</button><button class="key text" data-act="key" data-k="del" data-target="${target}">Delete</button></div>
      ${hint ? `<div class="hint">Password hint: ${esc(hint)}</div>` : ''}<div class="hint keys-hint">You can also type the digits.</div></div>`;
  }

  /* dictionary */
  function dictView() {
    const q = ui.dict.trim().toLowerCase();
    const list = DICT.filter(d => game.reached(d.ch)).filter(d => !q || [d.term, d.reading, d.gloss, d.lang].join(' ').toLowerCase().includes(q));
    return head(t('dict'), t('dictSub'), 'home') +
      `<div class="search">${icon('search')}<label class="sr" for="dict-q">Search the dictionary</label><input id="dict-q" type="search" placeholder="${esc(t('dictSearch'))}" value="${esc(ui.dict)}" autocomplete="off"></div>
      <div class="s-body" data-scroll="dict">${list.map(d => `<div class="entry${q && d.term === ui.dict ? ' hl' : ''}"><span class="term-h">${esc(d.term)}</span><span class="reading">${esc(d.reading || '')}</span><span class="lang">${esc(d.lang || '')}</span><p>${esc(d.gloss)}</p></div>`).join('') || `<div class="empty">${esc(t('nothing'))}</div>`}</div>`;
  }

  /* case board */
  function evRow(id) {
    const l = FD.label(DB, id);
    return `<div class="ev"><button class="main" data-act="view" data-id="${esc(id)}"><div class="kind">${esc(l.kind)}</div><div class="lbl">${esc(trunc(l.label, 140))}</div>${l.tr && CJK.test(l.label) ? `<div class="tr">${esc(trunc(l.tr, 140))}</div>` : ''}</button>${pinBtn(id)}</div>`;
  }
  function qHTML(q) {
    const sol = game.s.solved[q.id];
    if (sol) return `<div class="qcard solved"><div class="solved-tag">${icon('check')}Solved</div><h3>${esc(q.q)}</h3><p style="margin:0 0 6px">${esc(q.options[sol.opt])}</p><div class="site">Evidence: ${esc(trunc(FD.label(DB, sol.proof).label, 120))}</div><p class="feedback">${esc(q.right)}</p></div>`;
    const a = ui.answers[q.id] || {}, pins = game.s.pinned;
    return `<div class="qcard"><h3>${esc(q.q)}</h3>
      <div class="opts" role="radiogroup" aria-label="${esc(q.q)}">${q.options.map((o, i) => `<label class="opt"><input type="radio" name="q-${q.id}" value="${i}" data-act="opt" data-q="${q.id}"${a.opt === i ? ' checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div>
      <label class="field-l" for="p-${q.id}">Evidence that proves it</label>
      <select class="proof" id="p-${q.id}" data-act="proof" data-q="${q.id}"><option value="">${pins.length ? 'Choose something you pinned' : 'Pin some evidence first'}</option>${pins.map(id => { const l = FD.label(DB, id); return `<option value="${esc(id)}"${a.proof === id ? ' selected' : ''}>${esc(l.kind)}: ${esc(trunc(l.label, 64))}</option>`; }).join('')}</select>
      <div class="qrow"><button class="btn primary" data-act="answer" data-q="${q.id}">Check</button></div>
      ${a.res ? `<p class="feedback${a.res.ok ? '' : ' bad'}" role="status">${esc(a.res.text)}</p>` : ''}</div>`;
  }
  function boardView() {
    const s = game.s, ch = game.chapterDef(s.ch);
    const qs = DB.questions.filter(q => q.ch === s.ch);
    const earlier = DB.chapters.filter(c => c.n < ch.n);
    const pins = s.pinned.map(id => FD.label(DB, id));
    const main = pins.filter(l => !l.loose), loose = pins.filter(l => l.loose);
    const openQs = DB.loose.filter(x => game.reached(x.ch) && game.test(x.when));
    return head(t('board'), `${ch.kicker}: ${ch.title}`, 'home') + `<div class="s-body" data-scroll="board"><div class="board">
      ${qs.length ? qs.map(qHTML).join('') : '<div class="empty">No questions yet.</div>'}
      ${openQs.length || loose.length ? `<h4>Loose ends</h4><div class="site">Things that don\u2019t make sense yet.</div>${openQs.map(x => `<div class="ev loose-q"><div class="main"><div class="kind">Still to work out</div><div class="lbl">${esc(x.q)}</div>${x.note ? `<div class="tr">${esc(x.note)}</div>` : ''}</div></div>`).join('')}${loose.map(l => evRow(l.id)).join('')}` : ''}
      <h4>Pinned (${main.length})</h4>${main.length ? main.map(l => evRow(l.id)).join('') : '<div class="site">Nothing pinned yet. Look for the pin button on messages, Moments, mail, history, photos and notes.</div>'}
      ${earlier.map(c => `<h4>${esc(c.kicker)}: ${esc(c.title)}</h4>${DB.questions.filter(q => q.ch === c.id).map(q => { const so = s.solved[q.id]; return `<div class="ev"><div class="main" style="min-height:0"><div class="kind">${esc(q.q)}</div><div class="lbl">${so ? esc(q.options[so.opt]) : 'Unanswered'}</div></div></div>`; }).join('')}`).join('')}
    </div></div>`;
  }

  /* ---------- Daisy's iPad ---------- */
  function ipadHTML() {
    if (game.has('ipad-signed-out')) return `<div class="lock" style="margin:auto"><div class="lk">${icon('lock')}</div><h3>This iPad has been signed out</h3><div class="hint">Daisy's account was removed from this iPad remotely. Nothing more will sync.</div></div>`;
    if (game.locked('ipad')) return `<div class="status-bar"><span>${T.hhmm(game.s.clock)}</span><span>Daisy's iPad</span></div>${keypad('ipad', 'Enter passcode', "Daisy's iPad", '')}`;
    const p = ui.ipad;
    switch (p.app) {
      case 'mail': return p.mail ? docScreen(mailDoc(p.mail), 'Mail', 'iback') : mailList('daisy', 'ipad');
      case 'history': return p.hist ? docScreen(histDoc(p.hist), 'History', 'iback') : histList('daisy', 'ipad');
      case 'photos': return p.photo ? docScreen(photoDoc(p.photo), 'Photos', 'iback') : photoGrid();
      case 'notes': return p.note ? docScreen(noteDoc(p.note), 'Notes', 'iback') : noteList('daisy', 'ipad');
      case 'ninan': return ipadNinan();
      default: return ipadHome();
    }
  }
  function ipadHome() {
    const unseen = t2 => game.list(t2, 'daisy').filter(it => !game.seen(it.id)).length;
    const apps = [['mail', 'Mail', unseen('mail')], ['history', 'History', unseen('hist')], ['photos', 'Photos', unseen('photo')], ['notes', 'Notes', unseen('note')], ['ninan', 'WeeChat', 0]];
    const tile = ([id, label, n]) => `<button class="app-tile" data-act="iapp" data-app="${id}">${appIcon(id)}<span class="lbl">${esc(label)}</span>${n ? `<span class="badge" aria-label="${n} new">${n}</span>` : ''}</button>`;
    return `<div class="ipad-home"><div class="status-bar"><span>${T.hhmm(game.s.clock)}</span><span class="sb-ic">${icon('sync')}${icon('wifi')}${icon('battery')}</span></div>
      <div class="ipad-top"><div class="widget"><div class="big-time">${T.hhmm(game.s.clock)}</div><div class="date">${esc(T.day(game.s.clock))}</div><div class="w-sync">${icon('sync')}<span>Still signed in to Daisy's account and syncing</span></div></div>
      <div class="home-grid">${apps.slice(1, 2).concat(apps.slice(4)).map(tile).join('')}</div></div>
      <div class="dock">${[apps[0], apps[2], apps[3]].map(tile).join('')}</div></div>`;
  }
  function photoGrid() {
    const items = game.list('photo', 'daisy').sort((a, b) => toD(b.def.taken) - toD(a.def.taken));
    return head('Photos', `${items.length} photos`, 'ihome') + `<div class="s-body" data-scroll="photos"><div class="grid">${items.map(it => `<button class="thumb" data-act="photo" data-id="${it.id}" aria-label="${esc(it.def.alt || 'Photo')}"><img src="${esc(it.def.src)}" alt="" loading="lazy">${game.seen(it.id) ? '' : '<i class="dot"></i>'}</button>`).join('')}</div></div>`;
  }
  function ipadNinan() {
    return head('WeeChat', '', 'ihome') + `<div class="s-body"><div class="logged-out">${avatar('daisy', 'lg')}<h3>${esc(person('daisy').nick || 'Daisy')}</h3><p>This iPad has been logged out of WeeChat. Her chats aren't on it.</p><div class="fake-field">Password</div><button class="btn" disabled>Log In</button></div></div>`;
  }

  /* ---------- cards and modals ---------- */
  function cardHTML(c) {
    if (c.kind === 'chapter') {
      const ch = game.chapterDef(c.ch);
      return `<div class="modal card-chapter" role="dialog" aria-modal="true" aria-labelledby="card-h"><div class="kicker">${esc(ch.kicker)}</div><h2 id="card-h">${esc(ch.title)}</h2><p>${esc(ch.when || '')}</p><div class="row-btns"><button class="btn primary" data-act="dismiss" data-autofocus>Begin</button></div></div>`;
    }
    if (c.kind === 'time') return `<div class="modal card-chapter card-time" role="dialog" aria-modal="true" aria-labelledby="card-h"><h2 id="card-h">${esc(c.title)}</h2>${c.line ? `<p>${esc(c.line)}</p>` : ''}<div class="row-btns"><button class="btn primary" data-act="dismiss" data-autofocus>Continue</button></div></div>`;
    if (c.kind === 'end') {
      const ch = game.chapterDef(c.ch), next = game.chapterDef(c.next);
      return `<div class="modal card-chapter" role="dialog" aria-modal="true" aria-labelledby="card-h"><div class="kicker">End of ${esc(ch.kicker)}</div><h2 id="card-h">${esc(ch.title)}</h2><p>${esc(ch.endText || '')}</p><div class="row-btns"><button class="btn primary" data-act="dismiss" data-autofocus>${esc(next.kicker)}: ${esc(next.title)}</button></div></div>`;
    }
    const ch = game.chapterDef(c.ch);
    return `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="card-h"><div class="card-chapter" style="padding:6px 0 0"><div class="kicker">End of ${esc(ch.kicker)}</div><h2 id="card-h">To be continued</h2><p>${esc(ch.endText || '')}</p></div>
      <p>That's all of the story so far: more chapters are coming. Thank you for playing. If you're testing it, please answer these and send them back:</p>
      <ol class="end-qs">${PLAYTEST.map(q => `<li>${esc(q)}</li>`).join('')}</ol>
      <label class="field-l" for="pt">Your answers (copy them into a message)</label>
      <textarea class="copy-src" id="pt">${esc(playtestText())}</textarea>
      <p class="site">If anything in this story touched something real for you, talk to someone you trust or a local support service.</p>
      <div class="row-btns"><button class="btn" data-act="copy">Copy</button><button class="btn" data-act="to-title">Title screen</button><button class="btn primary" data-act="dismiss" data-autofocus>Keep looking around</button></div></div>`;
  }
  const PLAYTEST = [
    'Where did you get stuck, if anywhere?',
    'Who do you think sent the recalled messages, and why?',
    'What do you think the white eraser is?',
    'Whose birthday do you think 12 November is?',
    'Was any clue unfair, or too obvious?',
    'Did the chat app feel like a real phone? What broke the spell, if anything?',
    'Would you play Chapter 3? What do you most want to find out?'
  ];
  function playtestText() {
    const s = game.s, mins = Math.round((Date.now() - (s.started || Date.now())) / 60000);
    const wrong = Object.keys(s.tries).filter(k => DB.items[k] && DB.items[k].type === 'question').reduce((n, k) => n + s.tries[k], 0) - Object.keys(s.solved).length;
    return `Finding Daisy playtest (Chapters 0 to 2)\nPlayed for about ${mins} min. Hints used: ${s.hints || 0}. Wrong answers on the case board: ${Math.max(0, wrong)}.\n\n` + PLAYTEST.map((q, i) => `${i + 1}. ${q}\n`).join('\n');
  }
  function onceOpenAnywhere() { return !!(game && game.s && Object.values(game.s.once).includes('open')); }
  function chapterLine(e) { const c = DB.chapters.find(x => x.id === e.ch); return c ? `${c.kicker}: ${c.title}` : ''; }
  function modalHTML(m) {
    const close = `<button class="icon-btn" data-act="close" aria-label="Close" style="float:right;margin:-8px -8px 0 0">${icon('close')}</button>`;
    switch (m.kind) {
      case 'settings': {
        const seg = (k, opts) => `<div class="seg">${opts.map(([l, v]) => `<button data-act="set" data-k="${k}" data-v="${v}" aria-pressed="${settings[k] === v}">${esc(l)}</button>`).join('')}</div>`;
        return `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="set-h">${close}<h2 id="set-h">Settings</h2>
          <div class="set-group"><span class="field-l">Message speed</span>${seg('speed', SPEEDS)}</div>
          <div class="set-group"><span class="field-l">Messages that get recalled stay for</span>${seg('onceSecs', ONCE)}</div>
          <div class="set-group"><span class="field-l">English under Chinese lines</span>${seg('tr', [['Show', true], ['Hide', false]])}</div>
          <div class="set-group"><span class="field-l">Phone and iPad screens</span>${seg('theme', [['Dark', 'dark'], ['Light', 'light']])}</div>
          <div class="set-group"><span class="field-l">Language on Sandy's phone</span>${seg('lang', [['English', 'en'], ['中文', 'zh']])}<p class="site" style="margin:6px 0 0">Only the phone's own labels change. What people write stays as they wrote it.</p></div>
          ${game ? `<div class="set-group"><span class="field-l">Progress</span><div class="seg"><button data-act="saves">Saves</button><button data-act="to-title">Title screen</button><button data-act="reset" class="danger">Start again</button></div></div>` : ''}
          <div class="row-btns"><button class="btn primary" data-act="close" data-autofocus>Done</button></div></div>`;
      }
      case 'saves': return savesModal();
      case 'confirm-code': {
        const e = SV.findCode(m.name);
        return `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="cc-h"><h2 id="cc-h">\u201c${esc(m.name)}\u201d holds another game</h2><p class="sub">${e ? `It holds ${esc(chapterLine(e))}, ${esc(shortWhen(e.clock))}, saved ${esc(ago(e.savedAt))}.` : 'It holds a different game.'} Save this game under the code instead? The other game will be replaced. Its travel code still works if you wrote it down.</p><div class="row-btns"><button class="btn" data-act="close" data-autofocus>Cancel</button><button class="btn primary" data-act="code-save-yes">Save over it</button></div></div>`;
      }
      case 'confirm-del': {
        const what = m.what === 'code' ? `\u201c${m.id}\u201d` : `slot ${m.id}`;
        return `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="cd-h"><h2 id="cd-h">Delete ${esc(what)}?</h2><p class="sub">The game saved there will be gone from this browser${SV.status() === 'cloud' ? ' and from your storage on claude.ai' : ''}. Its travel code still works if you wrote it down.</p><div class="row-btns"><button class="btn" data-act="close" data-autofocus>Cancel</button><button class="btn danger" data-act="del-yes">Delete</button></div></div>`;
      }
      case 'recap': return recapHTML(m);
      case 'confirm-reset':
        return `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="rs-h"><h2 id="rs-h">Start again?</h2><p class="sub">You'll go back to the very beginning. Your game so far is kept as a log point, so you can load it from Saves.</p><div class="row-btns"><button class="btn" data-act="close" data-autofocus>Cancel</button><button class="btn danger" data-act="reset-yes">Start again</button></div></div>`;
      case 'hint':
        return `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="h-h">${close}<h2 id="h-h">Stuck?</h2><p class="sandy-says">${esc(m.text)}</p><div class="row-btns"><button class="btn primary" data-act="close" data-autofocus>Thanks</button></div></div>`;
      case 'thoughts': {
        const log = game.s.log.slice().reverse();
        return `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="th-h">${close}<h2 id="th-h">Sandy's thoughts</h2><ul class="log">${log.map(l => `<li><time>${esc(fullWhen(l.at))}</time>${esc(l.text)}</li>`).join('') || '<li>Nothing yet.</li>'}</ul></div>`;
      }
      case 'term': {
        const d = DICT.find(x => x.term === m.term);
        if (!d) return '';
        return `<div class="modal dict-pop" role="dialog" aria-modal="true" aria-labelledby="tm-h">${close}<div class="entry" style="border:0;padding:0"><span class="term-h" id="tm-h">${esc(d.term)}</span><span class="reading">${esc(d.reading || '')}</span><span class="lang">${esc(d.lang || '')}</span><p style="font-size:17px;margin-top:10px">${esc(d.gloss)}</p></div><div class="row-btns"><button class="btn" data-act="dict-open" data-term="${esc(d.term)}">Open the dictionary</button><button class="btn primary" data-act="close" data-autofocus>${m.back ? 'Back' : 'Done'}</button></div></div>`;
      }
      case 'item': {
        const it = item(m.id);
        if (!it) return '';
        let body = '';
        if (it.type === 'mail') body = mailDoc(m.id);
        else if (it.type === 'hist') body = histDoc(m.id);
        else if (it.type === 'photo') body = photoDoc(m.id);
        else if (it.type === 'note') body = game.locked(m.id) ? '<p>This note is locked.</p>' : noteDoc(m.id);
        else if (it.type === 'shot') body = shotDoc(m.id);
        else if (it.type === 'moment') body = `<div class="kind site">${esc(FD.label(DB, m.id).kind)}</div><div class="ninan-doc" data-theme="${settings.theme}">${postHTML(it)}</div>${(it.def.photos || []).map(ph => `<div class="photo-view" style="margin-top:12px"><img src="${esc(ph.src)}" alt="${esc(ph.alt || '')}"></div>`).join('')}`;
        else {
          const l = FD.label(DB, m.id), d = it.def;
          const text = d.card ? `${who(d.who)} shared ${nickOf(d.card)}\u2019s contact card.` : d.text;
          body = `<div class="kind site">${esc(l.kind)} from ${esc(who(d.who))}${d.voice ? `, ${esc(d.voice)}″` : ''}</div><p class="body" style="font-size:17px">${rich(text)}</p>${d.tr ? `<p class="tr" style="color:var(--mute)">${esc(d.tr)}</p>` : ''}${d.card ? `<div class="item-card"><button class="ccard" data-act="profile" data-pid="${esc(d.card)}"><span class="cc-top">${avatar(d.card)}<b>${esc(nickOf(d.card))}</b></span><span class="cc-foot">Contact card</span></button></div>` : ''}<div class="actions">${pinBtn(m.id)}</div>`;
        }
        return `<div class="modal" role="dialog" aria-modal="true" aria-label="Evidence">${close}<div class="doc" style="padding:0">${body}</div></div>`;
      }
    }
    return '';
  }
  /* ---------- saves: the player's own code, saved games, log points ----------
     The player makes up a code and saves the exact game under it; typing it again resumes. Each save
     also has a travel code (their code, then a short record of their choices) that rebuilds the game
     at its latest log point in any browser. Everything that loads shows a recap first. */
  const CARRY = 'To carry on in another browser, or if this browser clears its storage, write down your travel code.';
  const NOT_HERE = 'That code isn\u2019t saved in this browser. If you saved it somewhere else, use its travel code (shown under Saves there).';
  const solvedLine = e => (e && e.total ? `${e.solved || 0} of ${e.total} solved` : '');
  // a save's travel code: the player's code (or the one given) in front of what the save records
  const travelOf = (e, word) => (e && e.lp && e.lp.payload ? FD.travel.format(word != null ? word : e.name || '', e.lp.payload) : '');
  function codeBox(inGame) {
    const blocked = inGame && onceOpenAnywhere(), m = ui.codeMsg;
    return `<label class="field-l code-l" for="own-code">Your code</label>
      <div class="code-row"><input id="own-code" type="text" value="${esc(ui.codeIn)}" placeholder="${inGame ? 'Make one up, such as harbour' : 'Your code, or a travel code'}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go">${inGame ? `<button class="btn primary" data-act="code-save"${blocked || ui.busy ? ' disabled' : ''}>${ui.busy === 'save' ? 'Saving\u2026' : 'Save'}</button>` : ''}<button class="btn${inGame ? '' : ' primary'}" data-act="code-resume"${ui.busy ? ' disabled' : ''}>${ui.busy === 'resume' ? 'Looking\u2026' : 'Resume'}</button></div>
      ${m ? `<p class="${m.bad ? 'warn' : 'ok-msg'} code-msg" role="${m.bad ? 'alert' : 'status'}">${esc(m.text)}</p>` : ''}
      ${blocked ? '<p class="warn">You can\u2019t save while messages are about to be recalled.</p>' : ''}
      <p class="site code-help">${inGame ? 'Make up a code (3 to 24 letters or numbers, any language) and save. Type it again later and choose Resume to carry on from this exact moment.' : 'Type the code you saved your game under and choose Resume. A travel code works here too.'} ${CARRY}</p>`;
  }
  function savedRow(e, title, what, key) {
    const tc = travelOf(e);
    return `<li class="sv stack"><div class="sv-main"><b>${esc(title)}</b><span>${esc(chapterLine(e))} · ${esc(shortWhen(e.clock))}${e.total ? ' · ' + esc(solvedLine(e)) : ''}<br><small>Saved ${esc(ago(e.savedAt))}</small></span>
      ${tc ? `<span class="travel"><small>Travel code${e.lp.approx ? ' (close, not exact)' : ''}: back to ${esc(shortWhen(e.lp.clock))}</small><code>${esc(tc)}</code></span>` : '<span class="travel"><small>No travel code: it was saved by an earlier version.</small></span>'}</div>
      <div class="sv-btns"><button class="btn primary" data-act="${what === 'code' ? 'code-open' : 'load'}" data-id="${esc(what === 'code' ? e.name : e.id)}">Resume</button>${tc ? `<button class="btn" data-act="copy-travel" data-id="${esc(e.id)}" aria-label="Copy the travel code for ${esc(title)}">Copy code</button>` : ''}<button class="btn ghost" data-act="del-ask" data-kind="${what}" data-id="${esc(key)}">Delete</button></div></li>`;
  }
  function logRows() {
    // newest first, one heading per chapter (the chapter seen most recently first)
    const groups = [];
    SV.logs().forEach(e => { let g = groups.find(x => x.ch === e.ch); if (!g) groups.push(g = { ch: e.ch, list: [] }); g.list.push(e); });
    return groups.map(g => `<h4 class="lp-ch">${esc(chapterLine(g) || 'Before the story')}</h4><ul class="svlist">${g.list.map(e => {
      const tc = ui.showTravel === e.id ? travelOf(e, settings.codeWord || '') : '';
      return `<li class="sv${tc ? ' stack' : ''}"><div class="sv-main"><b>${esc(shortWhen(e.clock))}</b><span>${esc(e.label || '')}<br><small>${[solvedLine(e), ago(e.savedAt)].filter(Boolean).map(esc).join(' · ')}</small></span>${tc ? `<span class="travel">${e.lp.clock !== e.clock || e.lp.approx ? `<small>Travel code${e.lp.approx ? ' (close, not exact)' : ''}: back to ${esc(shortWhen(e.lp.clock))}</small>` : ''}<code>${esc(tc)}</code></span>` : ''}</div>
        <div class="sv-btns"><button class="btn" data-act="load" data-id="${esc(e.id)}">Load</button>${e.lp && e.lp.payload ? `<button class="btn" data-act="copy-travel" data-id="${esc(e.id)}" aria-label="Copy the travel code for ${esc(shortWhen(e.clock))}"><span class="wide-l">Copy code</span><span class="narrow-l">Code</span></button>` : ''}</div></li>`;
    }).join('')}</ul>`).join('');
  }
  function savesModal() {
    const inGame = !!(game && game.s), blocked = inGame && onceOpenAnywhere();
    const where = { cloud: 'Games are saved in this browser and in your private storage on claude.ai, which only you can see.', full: 'Your private storage on claude.ai is full, so games are saved in this browser only.', local: 'Games are saved in this browser.', none: 'This browser won\u2019t keep saved games. Write down your travel code before you close the page.' }[SV.status()];
    const saved = SV.codes().map(e => savedRow(e, `\u201c${e.name}\u201d`, 'code', e.name))
      .concat(SV.slots().map((e, i) => (e ? savedRow(e, `Slot ${i + 1}`, 'slot', i + 1) : ''))).join('');
    const logs = logRows();
    return `<div class="modal saves" role="dialog" aria-modal="true" aria-labelledby="sv-h"><button class="icon-btn" data-act="close" aria-label="Close" style="float:right;margin:-8px -8px 0 0">${icon('close')}</button><h2 id="sv-h">Saves</h2>
      <p class="sub">${esc(where)} The game also saves by itself as you play.</p>
      <div class="code-box">${codeBox(inGame)}</div>
      <h3>Saved games</h3>
      <ul class="svlist">${saved || '<li class="site">None yet. Make up a code above and save.</li>'}</ul>
      <h3>Log points</h3><p class="site">One at the start of each chapter and each new scene, and one before you load something else. The last thirty are kept. Each one\u2019s code button copies its travel code${settings.codeWord ? `, with \u201c${esc(settings.codeWord)}\u201d in front` : ''}.</p>
      ${logs || '<p class="site">None yet.</p>'}
      ${inGame ? `<h3>Long exact copy</h3><p class="site">A long code that holds this exact game, for the offline copy of the game or another browser. It is too long to write down: copy it, and paste it into Your code to load it.</p>
      <div class="seg"><button data-act="long-copy"${ui.longCode && !blocked ? '' : ' disabled'}>${ui.longCode ? 'Copy the long code' : 'Making the long code\u2026'}</button><button data-act="long-show" aria-pressed="${!!ui.showLong}"${ui.longCode ? '' : ' disabled'}>Show it</button></div>
      ${ui.showLong && ui.longCode ? `<label class="field-l" for="code-out">The long code (${Math.round(ui.longCode.length / 1024)} KB of text)</label><textarea class="copy-src code" id="code-out" readonly>${esc(ui.longCode)}</textarea>` : ''}` : ''}
      <div class="row-btns"><button class="btn primary" data-act="close" data-autofocus>Done</button></div></div>`;
  }
  // what a game saved before the story was rewritten does instead of carrying on (FD.restory)
  function rewrittenNote(chId) {
    const ch = DB.chapters.find(x => x.id === chId) || {};
    return `The story has been rewritten since this game was saved, so it starts again at the beginning of ${ch.kicker || 'its chapter'}, with the chapters before it played through for you.`;
  }
  /* before anything loads: where it leads, and the story so far */
  function recapHTML(m) {
    const head = `<div class="modal recap" role="dialog" aria-modal="true" aria-labelledby="rc-h"><h2 id="rc-h">${esc(m.title)}</h2>`;
    if (m.status === 'opening') return `${head}<p class="sub" role="status">Opening\u2026</p><div class="row-btns"><button class="btn" data-act="recap-cancel" data-autofocus>Cancel</button></div></div>`;
    if (m.status === 'error') return `${head}<p class="warn" role="alert">${esc(m.error)}</p><div class="row-btns"><button class="btn primary" data-act="recap-cancel" data-autofocus>Back</button></div></div>`;
    const st = m.state, c = DB.chapters.findIndex(x => x.id === st.ch), ch = DB.chapters[c] || {};
    const done = DB.chapters.slice(0, Math.max(0, c)).filter(x => x.endText);
    const p = FD.progress(DB, st), thought = st.log && st.log.length ? st.log[st.log.length - 1].text : '';
    const L = st.lastLog, at = m.where != null ? m.where : (L && L.label ? (m.from === 'travel' ? L.label : `The latest log point: ${L.label}`) : '');
    return `${head}<p class="sub">${esc(m.source || '')}</p>
      <h3>The story so far</h3>${done.length ? done.map(x => `<p><b>${esc(x.kicker)}.</b> ${esc(x.endText)}</p>`).join('') : '<p>This is where the story begins.</p>'}
      <h3>Where you will be</h3><p><b>${esc(ch.kicker || '')}${ch.title ? ': ' + esc(ch.title) : ''}</b><br>${esc(shortWhen(st.clock))}${at ? `<br><small>${esc(at)}</small>` : ''}</p>
      <h3>The case board</h3><p>${p.solved} of ${p.total} questions solved · ${p.pinned} thing${p.pinned === 1 ? '' : 's'} pinned</p>
      ${thought ? `<h3>Sandy\u2019s last thought</h3><p class="sandy-says">${esc(thought)}</p>` : ''}
      ${m.redone ? `<p class="warn">${esc(rewrittenNote(st.ch))}</p>` : ''}
      ${m.lost ? '<p class="warn">The story has changed since this code was made, so some earlier choices couldn\u2019t be carried over: those parts take their first option.</p>' : m.approx ? '<p class="site">A few details had to be guessed, so this may differ a little from the game as you left it.</p>' : ''}
      <div class="row-btns"><button class="btn" data-act="recap-cancel">Cancel</button><button class="btn primary" data-act="recap-load" data-autofocus>${m.from === 'code' ? 'Resume' : 'Load'}</button></div></div>`;
  }
  // copy a travel code; where copying isn't allowed, it is on screen to write down
  function copyTravel(text) {
    const done = () => toast('Copied');
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { /* not allowed here */ }
      ta.remove();
      if (ok) done(); else toast('Copying isn\u2019t allowed here: the code is on screen to write down.', 3500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  }
  let recapSeq = 0;
  function openRecap(o) {
    const seq = ++recapSeq, from = ui.modal && ui.modal.kind === 'recap' ? ui.modal.back : ui.modal;
    ui.modal = Object.assign({ kind: 'recap', status: 'opening', back: from || null }, o);
    schedule();
    const live = () => seq === recapSeq && ui.modal && ui.modal.kind === 'recap';
    // a moment for "Opening..." to show: a travel code is played through before it can be shown
    setTimeout(() => {
      Promise.resolve().then(o.open).then(r => {
        // a game saved before the story was rewritten: show what will actually load
        if (!r || !r.state || (r.state.story || 1) >= FD.story) return r;
        const again = FD.restory(DB, r.state);
        if (!again) throw new Error('This game was saved before the story was rewritten, and it couldn\u2019t be brought up to date. Start a new game instead.');
        return Object.assign({}, r, { state: again, redone: true });
      }).then(r => {
        if (!live()) return;
        Object.assign(ui.modal, r, { status: 'ready' });
        schedule();
      }, e => {
        if (!live()) return;
        Object.assign(ui.modal, { status: 'error', error: (e && e.message) || 'That couldn\u2019t be opened.' });
        schedule();
      });
    }, 40);
  }
  function openCode(name) {
    openRecap({ title: `Resume \u201c${name}\u201d?`, from: 'code', name, msg: `Resumed \u201c${name}\u201d`, open: () => SV.loadCode(name).then(state => {
      const e = SV.findCode(name);
      return { state, source: e ? `Saved under \u201c${name}\u201d ${ago(e.savedAt)}.` : '' };
    }) });
  }
  function openTravel(d) {
    openRecap({ title: 'Follow this travel code?', from: 'travel', word: d.word, open: () => {
      const r = FD.replay(DB, d);
      if (!r.ok) throw new Error('That travel code couldn\u2019t be followed through the story. If you have a saved game or a log point, use that instead.');
      const st = JSON.parse(JSON.stringify(r.state));
      return { state: st, approx: r.approx, lost: r.lost, msg: `Back at ${shortWhen(st.clock)}`, source: `It goes back to a log point${d.word ? ` saved under \u201c${d.word}\u201d` : ''}: the story was played through again with your choices.` };
    } });
  }
  function codeResume() {
    const text = ui.codeIn.trim();
    ui.codeMsg = null;
    if (!text) { ui.codeMsg = { text: 'Type your code first.', bad: true }; return; }
    // a long exact code, pasted in
    const squeezed = text.replace(/\s+/g, '');
    if (/^FD[01]\./.test(squeezed)) {
      openRecap({ title: 'Load this long code?', from: 'long', msg: 'Loaded from the long code', open: () => SV.decode(squeezed).then(state => ({ state, source: 'A long code holds the whole game, exactly as it was.' })) });
      return;
    }
    const name = SV.normCode(text);
    if (SV.findCode(name)) { openCode(name); return; }
    // the player's own code is at most 24 letters long; a travel code is always longer
    if ([...name].length > 24) {
      let d = null;
      try { d = FD.travel.decode(DB, text); } catch (e) {
        ui.codeMsg = { text: e.message === 'newer' ? 'That travel code comes from a newer version of the game. Use it there, or in an up-to-date copy.' : 'That travel code doesn\u2019t check out: a letter may be wrong. Check it, and the code at its start, against what you wrote down.', bad: true };
        return;
      }
      openTravel(d);
      return;
    }
    const why = SV.codeProblem(text);
    if (why) { ui.codeMsg = { text: why, bad: true }; return; }
    // perhaps saved on another device: claude.ai may know it
    ui.busy = 'resume';
    SV.lookupCode(name).then(found => {
      ui.busy = '';
      if (found) openCode(name);
      else ui.codeMsg = { text: NOT_HERE, bad: true };
      schedule();
    }, () => { ui.busy = ''; ui.codeMsg = { text: NOT_HERE, bad: true }; schedule(); });
  }
  function codeSave() {
    if (!game || !game.s) return;
    const name = SV.normCode(ui.codeIn), why = SV.codeProblem(ui.codeIn);
    if (why) { ui.codeMsg = { text: why, bad: true }; return; }
    if (onceOpenAnywhere()) { ui.codeMsg = { text: 'You can\u2019t save while messages are about to be recalled.', bad: true }; return; }
    const e = SV.findCode(name);
    // saving again updates the code; only another game held under it needs a yes first
    if (e && e.gid && e.gid !== game.s.gid) { ui.modal = { kind: 'confirm-code', name, back: ui.modal }; return; }
    doSaveCode(name);
  }
  function doSaveCode(name) {
    if (!game || !game.s || onceOpenAnywhere()) return;
    game.sealLog();
    ui.busy = 'save';
    ui.codeMsg = null;
    SV.saveCode(name, game.s).then(() => {
      settings.codeWord = name;
      SV.setSettings(settings);
      ui.codeIn = name;
      ui.codeMsg = { text: `Saved under \u201c${name}\u201d. Type it here any time to carry on from this moment.` };
      toast(`Saved under \u201c${name}\u201d`);
    }, e => { ui.codeMsg = { text: (e && e.message) || 'That didn\u2019t save.', bad: true }; })
      .then(() => { ui.busy = ''; schedule(); });
  }

  /* ---------- messages that get recalled ---------- */
  function autoOnce() {
    const tid = viewedThread();
    if (!tid || game.s.cards.length || ui.modal || document.visibilityState === 'hidden') return;
    msgs(tid).forEach(m => { if (m.once && game.s.once[m.once] === 'sealed') setTimeout(() => startOnce(m.once), 0); });
  }
  function startOnce(id) {
    if (!game || !game.openOnce(id)) return;
    clearInterval(onceTimer);
    onceTimer = null;
    const secs = settings.onceSecs;
    if (secs) {
      ui.onceEnd = Date.now() + secs * 1000;
      onceTimer = setInterval(() => {
        const left = Math.max(0, Math.ceil((ui.onceEnd - Date.now()) / 1000));
        const a = document.getElementById('ro-left'), b = document.getElementById('ro-bar');
        if (a) a.textContent = left;
        if (b) b.style.width = Math.round(100 * left / secs) + '%';
        if (Date.now() >= ui.onceEnd) closeOnce(id);
      }, 250);
    }
    schedule();
  }
  function closeOnce(id) {
    clearInterval(onceTimer);
    onceTimer = null;
    if (ui.menu) ui.menu = null;
    if (game) game.closeOnce(id);
    if (ui.pendingLog) { const p = ui.pendingLog; ui.pendingLog = null; takeLogpoint(p); }
    schedule();
  }

  /* ---------- banners and toasts ---------- */
  function banner(o) {
    const box = document.getElementById('banners');
    if (!box) return;
    const b = document.createElement('button');
    b.className = 'banner';
    b.dataset.act = o.act;
    if (o.id) b.dataset.id = o.id;
    b.innerHTML = `${o.icon || ''}<div class="main"><div class="bn-app"><span>${esc(o.app)}</span><time>${esc(t('now'))}</time></div><b>${esc(o.title)}</b><span class="bn-t">${esc(o.text)}</span></div>`;
    // one banner per source: a newer message replaces the older one
    for (const old of box.querySelectorAll('.banner')) if (old.dataset.act === o.act && (old.dataset.id || '') === (o.id || '')) old.remove();
    box.prepend(b);
    while (box.children.length > 3) box.lastChild.remove();
    setTimeout(() => b.remove(), 5200);
  }
  function clearBanners(act, id) {
    const box = document.getElementById('banners');
    if (box) for (const b of box.querySelectorAll('.banner')) if (b.dataset.act === act && (!id || b.dataset.id === id)) b.remove();
  }
  let toastTimer = null;
  function toast(text, ms) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.innerHTML = `<div class="toast" role="status">${esc(text)}</div>`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.innerHTML = ''; }, ms || 1900);
  }

  /* ---------- the game's events ---------- */
  function onEvent(kind, data) {
    if (kind === 'change') { saveSoon(); schedule(); return; }
    if (kind === 'thought') { pulseUntil = Date.now() + 1200; return; }
    if (kind === 'pinned') { toast('Pinned to the case board'); return; }
    if (kind === 'logpoint') { setTimeout(() => takeLogpoint(data), 0); return; }
    if (kind === 'sync') { banner({ app: 'Daisy\u2019s iPad', icon: `<span class="aic aic-sync">${icon('sync')}</span>`, title: 'iCloud', text: `${data} new item${data === 1 ? '' : 's'} synced from her account`, act: 'banner-ipad' }); return; }
    if (kind === 'signout') { banner({ app: 'Daisy\u2019s iPad', icon: `<span class="aic aic-sync">${icon('lock')}</span>`, title: 'Signed out', text: 'Her account was removed from the iPad remotely', act: 'banner-ipad' }); return; }
    if (kind === 'notify') {
      const it = item(data.thread), m = data.msg;
      if (it && it.def.kind === 'call') {
        // a call takes over the phone
        ui.show = 'phone';
        Object.assign(ui.phone, { app: 'phone', call: data.thread, mail: null, note: null, hist: null });
        game.open(data.thread);
        return;
      }
      // the chat app doesn't announce most of its own grey lines
      if (m.who === 'sys' && !['request', 'pat'].includes(m.wx)) return;
      if (viewedThread() === data.thread) return;
      const text = m.wx === 'request' ? t('request', { n: nickOf(it.def.with) }) : preview(m, data.thread);
      banner({ app: t('ninan'), icon: appIcon('ninan'), title: it ? it.def.name : who(m.who), text: trunc(text, 90), act: 'thread', id: data.thread });
    }
  }
  function takeLogpoint(data) {
    if (!game || !game.s) return;
    if (onceOpenAnywhere()) { ui.pendingLog = data; return; }
    game.sealLog();
    SV.logpoint(game.s, data.label, data.kind).catch(e => console.warn('[Finding Daisy] log point not saved', e));
  }
  function saveSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { if (game && game.s) SV.saveCurrent(game.s); }, 300);
  }
  function makeGame(save) {
    const g = new FD.Game(DB, save || null, { speed: settings.speed });
    g.on(onEvent);
    if (!g.s) g.newGame(); else g.resume();
    if (save && g.migrated) setTimeout(() => toast(g.migrated === 'story' ? rewrittenNote(g.s.ch) : 'The story has changed since this game was saved, so it picks up at the start of the chapter.', g.migrated === 'story' ? 8000 : 5000), 400);
    SV.running = true;
    return g;
  }
  function stopGame() {
    if (!game) return;
    if (game.s) { SV.saveCurrent(game.s); SV.flush(); }
    game.stop();
    game = null;
    clearInterval(onceTimer);
    onceTimer = null;
    lastViewed = null;
    SV.running = false;
  }
  function startFrom(state, msg) {
    if (game && game.s) SV.logpoint(game.s, 'Before loading', 'auto').catch(() => {});
    stopGame();
    ui = Object.assign(freshUI(), { screen: 'game' });
    game = makeGame(state);
    SV.saveCurrent(game.s);
    if (msg) toast(msg);
    schedule();
  }
  function startNew() {
    const prev = game && game.s ? game.s : SV.current();
    if (prev) SV.logpoint(prev, 'Before a new game', 'auto').catch(() => {});
    stopGame();
    SV.clearCurrent();
    ui = Object.assign(freshUI(), { screen: 'game' });
    game = makeGame(null);
  }
  function openSaves() {
    ui.modal = { kind: 'saves', back: ui.modal && ui.modal.kind === 'settings' ? ui.modal : null };
    ui.longCode = ''; ui.showLong = false; ui.codeMsg = null; ui.showTravel = null;
    if (!ui.codeIn) ui.codeIn = settings.codeWord || '';
    if (game && game.s) SV.encode(game.s).then(c => { ui.longCode = c; schedule(); }, () => {});
  }

  /* ---------- input ---------- */
  function back(devName) {
    if (devName === 'phone') {
      const p = ui.phone;
      ui.menu = null;
      if (p.app === 'ninan' && p.stack.length) p.stack.pop();
      else if (p.app === 'phone' && p.call) p.call = null;
      else if (p.mail) p.mail = null;
      else if (p.note) p.note = null;
      else if (p.hist) p.hist = null;
      else p.app = null;
    } else {
      const p = ui.ipad;
      if (p.mail) p.mail = null;
      else if (p.hist) p.hist = null;
      else if (p.photo) p.photo = null;
      else if (p.note) p.note = null;
      else p.app = null;
    }
    ui.code = ''; ui.codeFor = null;
  }
  function pushView(v) {
    const st = ui.phone.stack, top = st[st.length - 1];
    if (top && top.kind === v.kind && top.id === v.id && top.pid === v.pid) return;
    // going back to a view already in the stack pops to it instead of piling up
    const i = st.findIndex(x => x.kind === v.kind && x.id === v.id && x.pid === v.pid);
    if (i >= 0) st.splice(i + 1);
    else st.push(v);
    if (st.length > 10) st.shift();
  }
  function goPhone() { ui.show = 'phone'; ui.menu = null; }
  function openThread(id) {
    goPhone();
    const inNinan = ui.phone.app === 'ninan';
    ui.phone.app = 'ninan';
    if (!inNinan) { ui.phone.stack = []; ui.phone.tab = 'chats'; }
    pushView({ kind: 'thread', id });
    game.open(id);
  }
  function pressKey(target, k) {
    if (ui.codeFor !== target) { ui.codeFor = target; ui.code = ''; }
    if (k === 'del') ui.code = ui.code.slice(0, -1);
    else if (ui.code.length < 4) ui.code += k;
    if (ui.code.length === 4) {
      const res = game.unlock(target, ui.code);
      if (res.ok) { ui.code = ''; ui.codeFor = null; if (target !== 'ipad') game.see(target); }
      else {
        ui.shake = true;
        setTimeout(() => { ui.shake = false; ui.code = ''; schedule(); }, 450);
      }
    }
    schedule();
  }
  function copyText(text, ta) {
    const done = () => toast('Copied');
    const fallback = () => { if (ta) { ta.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Select the text and copy it'); } } else toast('Copying isn\u2019t allowed here'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  }
  function act(a, b) {
    const id = b.dataset.id;
    switch (a) {
      case 'new': startNew(); break;
      case 'continue': {
        const cur = SV.current();
        ui.screen = 'game';
        game = makeGame(cur ? JSON.parse(JSON.stringify(cur)) : null);
        break;
      }
      case 'to-title': stopGame(); ui = freshUI(); break;
      case 'reset': ui.modal = { kind: 'confirm-reset' }; break;
      case 'reset-yes': startNew(); break;
      case 'settings': ui.modal = { kind: 'settings' }; break;
      case 'saves': openSaves(); break;
      case 'set': {
        const k = b.dataset.k, raw = b.dataset.v;
        settings[k] = raw === 'true' ? true : raw === 'false' ? false : /^[\d.]+$/.test(raw) ? +raw : raw;
        SV.setSettings(settings);
        if (game) game.opts.speed = settings.speed;
        break;
      }
      case 'close':
        ui.modal = ui.modal && ui.modal.back ? ui.modal.back : null;
        break;
      case 'hint': ui.modal = { kind: 'hint', text: game.hint() }; saveSoon(); break;
      case 'thoughts': ui.modal = { kind: 'thoughts' }; break;
      case 'term': ui.modal = { kind: 'term', term: b.dataset.term, back: ui.modal && ui.modal.kind !== 'term' ? ui.modal : null }; break;
      case 'dict-open': ui.modal = null; goPhone(); Object.assign(ui.phone, { app: 'dict' }); ui.dict = b.dataset.term; break;
      case 'show': ui.show = b.dataset.d; ui.menu = null; break;
      case 'home': ui.menu = null; ui.phone = Object.assign(freshUI().phone, { tab: ui.phone.tab, stack: ui.phone.stack }); break;
      case 'papp':
        goPhone();
        // like a real phone, WeeChat opens where it was left
        ui.phone = Object.assign(freshUI().phone, { app: b.dataset.app, tab: ui.phone.tab, stack: ui.phone.stack });
        if (b.dataset.app === 'dict') ui.dict = '';
        ui.modal = null;
        break;
      case 'pback': back('phone'); break;
      case 'tab': ui.phone.tab = b.dataset.tab; ui.phone.stack = []; break;
      case 'thread': case 'banner-thread':
        openThread(id);
        clearBanners('thread', id);
        break;
      case 'profile': {
        const pid = b.dataset.pid;
        if (!pid || pid === 'sys') break;
        ui.modal = null;
        goPhone();
        if (ui.phone.app !== 'ninan') { ui.phone.app = 'ninan'; ui.phone.stack = []; }
        pushView({ kind: 'profile', pid });
        break;
      }
      case 'moments': {
        const pid = b.dataset.pid || null;
        goPhone();
        if (ui.phone.app !== 'ninan') { ui.phone.app = 'ninan'; ui.phone.stack = []; }
        pushView({ kind: 'moments', pid });
        break;
      }
      case 'call': Object.assign(ui.phone, { app: 'phone', call: id }); game.open(id); break;
      case 'ihome': ui.ipad = { app: null, mail: null, photo: null, note: null, hist: null }; break;
      case 'iapp': ui.ipad = { app: b.dataset.app, mail: null, photo: null, note: null, hist: null }; break;
      case 'iback': back('ipad'); break;
      case 'banner-ipad': ui.show = 'ipad'; clearBanners('banner-ipad'); break;
      case 'choose': ui.menu = null; game.choose(b.dataset.t, +b.dataset.k); break;
      case 'pin': game.pin(id); game.see(id); break;
      case 'unpin': game.unpin(id); break;
      case 'mail':
        if (b.dataset.dev === 'phone') ui.phone.mail = id; else ui.ipad.mail = id;
        game.see(id);
        break;
      case 'note':
        if (b.dataset.dev === 'phone') ui.phone.note = id; else ui.ipad.note = id;
        game.see(id);
        break;
      case 'hist':
        if (b.dataset.dev === 'phone') ui.phone.hist = id; else ui.ipad.hist = id;
        game.see(id);
        break;
      case 'photo': ui.ipad.photo = id; game.see(id); break;
      case 'view': ui.menu = null; ui.modal = { kind: 'item', id }; if (item(id) && ['photo', 'shot', 'moment'].includes(item(id).type)) game.see(id); break;
      case 'key': pressKey(b.dataset.target, b.dataset.k); break;
      /* the message menu */
      case 'menu': openMenu(b); return;
      case 'vt': {
        const k = b.dataset.k;
        if (!game.s.vt[k]) { game.s.vt[k] = true; game.changed(); }
        break;
      }
      case 'm-vt': { const k = b.dataset.k; game.s.vt[k] = !game.s.vt[k]; ui.menu = null; game.changed(); break; }
      case 'm-tr': { const key = b.dataset.seg != null ? `${b.dataset.k}.${b.dataset.seg}` : b.dataset.k; ui.tr[key] = !trOn(key); ui.menu = null; break; }
      case 'm-copy': {
        const m = findMsg(b.dataset.t, b.dataset.k);
        ui.menu = null;
        if (m) copyText(b.dataset.seg != null ? item(m.once).def.segs[+b.dataset.seg] : m.wx === 'accepted' ? acceptedText(m.who) : m.text);
        break;
      }
      case 'm-fav': {
        const m = findMsg(b.dataset.t, b.dataset.k), pinId = m && (m.pin || m.photo || m.shot);
        ui.menu = null;
        if (pinId) game.pin(pinId);
        break;
      }
      case 'keep': ui.menu = null; game.pinOnce(id, +(b.dataset.segK != null ? b.dataset.segK : b.dataset.k)); break;
      case 'dismiss': game.dismiss(); break;
      case 'answer': {
        const q = b.dataset.q, a2 = ui.answers[q] = ui.answers[q] || {};
        a2.res = game.answer(q, a2.opt, a2.proof);
        saveSoon();
        break;
      }
      /* saves */
      case 'code-save': codeSave(); break;
      case 'code-save-yes': { const name = ui.modal && ui.modal.name; ui.modal = ui.modal && ui.modal.back ? ui.modal.back : null; if (name) doSaveCode(name); break; }
      case 'code-resume': codeResume(); break;
      case 'code-open': openCode(id); return;
      case 'load': {
        const slot = /^slot[123]$/.test(id), e = slot ? SV.slots()[+id.slice(4) - 1] : SV.logs().find(x => x.id === id);
        openRecap({ title: slot ? `Load slot ${id.slice(4)}?` : 'Load this log point?', from: slot ? 'slot' : 'log', where: e && !slot ? e.label : null, msg: 'Loaded',
          open: () => SV.load(id).then(state => ({ state, source: e ? `${slot ? 'Saved' : 'Kept'} ${ago(e.savedAt)}.` : '' })) });
        return;
      }
      case 'copy-travel': {
        const e = SV.codes().concat(SV.logs(), SV.slots().filter(Boolean)).find(x => x.id === id);
        if (!e) return;
        const text = travelOf(e, e.name != null ? e.name : settings.codeWord || '');
        // the code stays on show under a log point too, in case copying isn't allowed here
        if (e.name == null) ui.showTravel = id;
        copyTravel(text);
        break;
      }
      case 'del-ask': ui.modal = { kind: 'confirm-del', what: b.dataset.kind, id, back: ui.modal }; break;
      case 'del-yes': {
        const m = ui.modal;
        ui.modal = m && m.back ? m.back : null;
        if (m && m.what === 'code') SV.deleteCode(m.id); else if (m) SV.deleteSlot(+m.id);
        toast('Deleted');
        break;
      }
      case 'long-copy': if (ui.longCode) copyText(ui.longCode, document.getElementById('code-out')); return;
      case 'long-show': ui.showLong = !ui.showLong; break;
      case 'recap-cancel': recapSeq++; ui.modal = ui.modal && ui.modal.back ? ui.modal.back : null; break;
      case 'recap-load': {
        const m = ui.modal;
        if (!m || m.kind !== 'recap' || m.status !== 'ready') return;
        // remember the code: it fills in next time
        const word = m.from === 'code' ? m.name : m.from === 'travel' && m.word && !SV.codeProblem(m.word) ? m.word : null;
        if (word) { settings.codeWord = word; SV.setSettings(settings); }
        startFrom(m.state, m.msg);
        return;
      }
      case 'copy': {
        const ta = document.getElementById('pt');
        copyText(ta ? ta.value : playtestText(), ta);
        return;
      }
      default:
        if (a.startsWith('dev-')) devAct(a, b);
    }
    schedule();
  }

  // a photo's height is only known once it has loaded: keep a chat that was at its newest message there
  document.addEventListener('load', e => {
    const img = e.target;
    if (!img || img.tagName !== 'IMG') return;
    const sc = img.closest('[data-stick]');
    if (sc && sc.scrollHeight - sc.scrollTop - sc.clientHeight - img.offsetHeight < 80) sc.scrollTop = sc.scrollHeight;
  }, true);
  /* On a touch screen, holding a message opens its menu, as in the apps WeeChat is modelled on.
     Safari on the iPhone never sends contextmenu for a held finger, so the hold is timed here.
     Opening the menu repaints the chat, which detaches the node under the finger, and the rest
     of that touch then goes only to that node: so its listeners sit on the node itself. */
  let held = false;      // a hold has just opened the menu: the tap its lift may send is not a tap
  let holding = false;   // and the finger that held is still down
  document.addEventListener('touchstart', e => {
    held = false;
    const node = e.target, b = e.touches.length === 1 && node.closest && node.closest('[data-act="menu"]');
    if (!b) return;
    const x0 = e.touches[0].clientX, y0 = e.touches[0].clientY;
    const timer = setTimeout(() => {
      const now = b.isConnected ? b : (document.elementFromPoint(x0, y0) || document.body).closest('[data-act="menu"]');
      if (!now || now.dataset.t !== b.dataset.t || now.dataset.k !== b.dataset.k || now.dataset.seg !== b.dataset.seg) return;
      held = holding = true;
      openMenu(now);
    }, 450);
    const done = ev => {
      clearTimeout(timer);
      if (holding) {
        if (ev.type === 'touchend' && ev.cancelable) ev.preventDefault();
        setTimeout(() => { held = false; }, 600);
      }
      holding = false;
      node.removeEventListener('touchmove', move);
      node.removeEventListener('touchend', done);
      node.removeEventListener('touchcancel', done);
    };
    const move = ev => {
      const t = ev.touches[0];
      if (!holding && t && Math.hypot(t.clientX - x0, t.clientY - y0) > 10) done(ev);
    };
    node.addEventListener('touchmove', move, { passive: true });
    node.addEventListener('touchend', done);
    node.addEventListener('touchcancel', done);
  }, { passive: true });
  document.addEventListener('click', e => {
    if (held && e.target.closest('[data-act="menu"]')) { held = false; return; }
    const b = e.target.closest('[data-act]');
    // a tap anywhere outside an open message menu closes it
    if (ui.menu && !e.target.closest('.pmenu')) {
      ui.menu = null;
      schedule();
      if (!b || b.dataset.act === 'menu') return;
    }
    if (!b || !document.getElementById('app').contains(b)) return;
    const a = b.dataset.act;
    if (a === 'opt' || a === 'proof') return;
    if (b.disabled) return;
    if (b.classList.contains('banner')) b.remove();
    if (a === 'thread' && b.classList.contains('banner')) return act('banner-thread', b);
    act(a, b);
  });
  document.addEventListener('contextmenu', e => {
    const b = e.target.closest('[data-act="menu"]');
    if (!b) return;
    e.preventDefault();
    openMenu(b);
  });
  ['wheel', 'touchmove'].forEach(ev => document.addEventListener(ev, e => { if (ui.menu && !holding && !e.target.closest('.pmenu')) { ui.menu = null; schedule(); } }, { passive: true }));
  document.addEventListener('change', e => {
    const tg = e.target, a = tg.dataset && tg.dataset.act;
    if (a !== 'opt' && a !== 'proof') return;
    const q = tg.dataset.q, ans = ui.answers[q] = ui.answers[q] || {};
    if (a === 'opt') ans.opt = +tg.value; else ans.proof = tg.value;
    delete ans.res;
    schedule();
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'dict-q') { ui.dict = e.target.value; schedule(); }
    if (e.target.id === 'own-code') {
      ui.codeIn = e.target.value;
      // the box keeps its own text: only an old message under it needs the window drawn again
      if (ui.codeMsg && !ui.busy) { ui.codeMsg = null; schedule(); }
    }
  });
  // Chinese and Japanese input methods put words together before they reach the box
  document.addEventListener('compositionstart', () => { composing = true; });
  document.addEventListener('compositionend', e => {
    composing = false;
    if (e.target.id === 'own-code') ui.codeIn = e.target.value;
    schedule();
  });
  document.addEventListener('keydown', e => {
    // Enter in the code box resumes (a recap comes first, so nothing is lost by it)
    if (e.key === 'Enter' && e.target.id === 'own-code' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); act('code-resume', e.target); return; }
    if (e.key === 'Escape') {
      if (ui.menu) { ui.menu = null; schedule(); return; }
      if (ui.modal) { ui.modal = ui.modal.back || null; schedule(); }
      return;
    }
    if (!game || (game.s && game.s.cards.length) || ui.modal) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (/^[0-9]$/.test(e.key) || e.key === 'Backspace') {
      const tg = visibleKeypad();
      if (tg) { e.preventDefault(); pressKey(tg, e.key === 'Backspace' ? 'del' : e.key); }
    }
  });
  function visibleKeypad() {
    const pads = [...document.querySelectorAll('.lock .keys [data-target]')].filter(x => x.offsetParent);
    return pads.length ? pads[0].dataset.target : null;
  }
  window.addEventListener('resize', schedule);
  window.addEventListener('hashchange', () => { dev = location.hash === '#dev'; schedule(); });
  window.addEventListener('pagehide', () => { if (game && game.s) { SV.saveCurrent(game.s); SV.flush(); } });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && game && game.s) { SV.saveCurrent(game.s); SV.flush(); } else schedule(); });
  SV.onChange(schedule);

  /* ---------- dev panel (add #dev to the address) ---------- */
  function devHTML() {
    return `<div class="dev"><h3>Dev panel</h3>
      <div>${DB.chapters.map(c => `<button class="btn" data-act="dev-jump" data-ch="${c.id}">Jump to ${esc(c.kicker)}</button>`).join('')}</div>
      <div><button class="btn" data-act="dev-restart">Restart chapter</button><button class="btn" data-act="dev-solve">Solve chapter</button><button class="btn" data-act="dev-reveal">Reveal all</button></div>
      <div><button class="btn" data-act="dev-sim">Run playthroughs</button><button class="btn" data-act="dev-fast">${settings.speed === 0 ? 'Normal speed' : 'Instant text'}</button><button class="btn danger" data-act="dev-clear">Clear the running game</button></div>
      <pre>${esc(ui.devOut || `chapter ${game.s.ch} · ${game.s.pinned.length} pinned · ${Object.keys(game.s.facts).length} facts · storage: ${SV.status()}`)}</pre></div>`;
  }
  function devAct(a, b) {
    if (a === 'dev-jump') {
      const target = b.dataset.ch, first = DB.chapters[0].id;
      stopGame();
      ui = Object.assign(freshUI(), { screen: 'game' });
      if (target === first) { game = makeGame(null); return; }
      const r = FD.simulate(DB, { strategy: 'last', stopAt: 'chapter:' + target });
      game = makeGame(JSON.parse(JSON.stringify(r.game.s)));
      ui.devOut = `Jumped to ${target} after ${r.rounds} simulated steps.`;
    } else if (a === 'dev-restart') {
      game.restart(game.s.ch);
    } else if (a === 'dev-solve') {
      DB.questions.filter(q => q.ch === game.s.ch && !game.s.solved[q.id]).forEach(q => {
        const p = q.proof[0];
        if (!game.pinned(p)) game.pin(p);
        game.answer(q.id, q.answer, p);
      });
    } else if (a === 'dev-reveal') {
      Object.values(DB.items).forEach(it => { if (game.reached(it.ch) && it.type !== 'question') game.reveal(it.id); });
    } else if (a === 'dev-sim') {
      const out = ['first', 'last'].map(st => { const r = FD.simulate(DB, { strategy: st }); return `${st}: ${r.ok ? 'reached the end' : 'STUCK in ' + r.ch} (${r.rounds} steps)`; });
      const c = FD.check(DB);
      ui.devOut = out.join('\n') + `\ncheck: ${c.errors.length} errors, ${c.warnings.length} warnings` + (c.errors.length ? '\n' + c.errors.join('\n') : '');
    } else if (a === 'dev-fast') {
      settings.speed = settings.speed === 0 ? 1 : 0;
      SV.setSettings(settings);
      game.opts.speed = settings.speed;
    } else if (a === 'dev-clear') {
      stopGame();
      SV.clearCurrent();
      ui = freshUI();
    }
  }

  /* ---------- start, with hot reload when the host offers it ---------- */
  const hot = window.claude && window.claude.hot;
  if (hot && typeof hot.snapshot === 'function') {
    hot.snapshot(() => ({ save: game && game.s, ui: { screen: ui.screen, show: ui.show, phone: ui.phone, ipad: ui.ipad } }));
  }
  function start(data) {
    data = data || {};
    if (data.save && data.ui && data.ui.screen === 'game') {
      ui = Object.assign(freshUI(), data.ui, { phone: normPhone(data.ui.phone) });
      game = makeGame(data.save);
    }
    render();
  }
  if (hot && typeof hot.ready === 'function') hot.ready(start);
  else start((hot && hot.data) || {});
})();

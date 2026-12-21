/* Finding Daisy · Chapter 1: Home visit
   All of this chapter's words live here. See docs/how-to-edit.md for the script format.
   Times are London time unless a photo says otherwise. Guangzhou is 8 hours ahead, Melbourne 11.
   Lines marked "# REVIEW" are Cantonese, Sichuanese or Chongqing for a native speaker to check. */
FD.chapter({
  id: 'ch1',
  kicker: 'Chapter 1',
  title: 'Home visit',
  when: 'Tuesday 1 December 2026, 07:12 · London',
  start: { clock: '2026-12-01 07:12', run: 'c1_open' },
  endText: 'Daisy is in Guangzhou: broke, cut off by her parents, and back with Mandy, who wants money from anyone who will pay. Then the iPad went dark. The last thing it showed was a search for a flat to rent in Yulin.',

  /* lang: zh means their phone writes its automatic lines ("I've accepted your friend request") in Chinese */
  people: {
    carl: { name: 'Carl', nick: 'Carl 手机壳', nickTr: 'Carl Phone Cases', wxid: 'carl_cases', region: 'Guangzhou, Guangdong', regionZh: '广东 广州', sign: '手机壳 批发零售 代发 ok la', signTr: 'Phone cases, wholesale and retail, posted direct. OK la', avatar: 'case', moments: 'all', lang: 'zh' },
    mum: { name: 'Daisy\u2019s mum', nick: '岁月静好', nickTr: 'Quiet, peaceful years', wxid: 'wxid_lq83kz2m0p', region: 'Guangzhou, Guangdong', regionZh: '广东 广州', sign: '家和万事兴', signTr: 'A harmonious home makes everything prosper.', avatar: 'peony', moments: 'all', lang: 'zh' },
    mandy: { name: 'Mandy', nick: 'Mandy', wxid: 'gen_1112', region: 'Chengdu, Sichuan', regionZh: '四川 成都', sign: '巴适', signTr: 'Sichuanese: nice and easy, just right', avatar: 'chilli', moments: '3d', lang: 'zh' }
  },

  threads: [
    {
      id: 'mum', with: 'mum', name: 'Daisy\u2019s mum',
      history: `
mum: 你好，我是黛黛的妈妈。今天谢谢你。照片可以发给我吗？ {at 2022-07-15 19:40} {tr Hello, this is Daisy's mum. Thank you for today. Could you send me the photos?}
sandy: 阿姨好！好的，我整理好就发给您 {at 2022-07-15 20:02} {tr Hello, Auntie! Of course, I'll send them once I've sorted them out.}
mum: 谢谢。黛黛在伦敦，麻烦你多照顾她。 {at 2022-07-15 20:05} {tr Thank you. Daisy is in London; please look out for her.}
`
    },
    { id: 'carl', with: 'carl', name: 'Carl', sub: 'Guin\u2019s cousin, Guangzhou', hidden: true },
    { id: 'mandy', with: 'mandy', name: 'Mandy', hidden: true }
  ],

  mail: [
    {
      id: 's-letter-rego', owner: 'sandy', letter: true, hidden: true,
      from: 'Vehicle Licensing Office', to: 'The registered keeper, LIN GUODONG (redirected with Daisy\u2019s post)', date: '2026-12-01 14:05',
      subject: 'Your vehicle has been declared off the road',
      body: `Vehicle: white hatchback, registration LN19 DZY
Registered keeper: LIN GUODONG

We have received a Statutory Off Road Notification (SORN) for this vehicle, starting 14 November 2026. Its vehicle tax ran out on 31 October 2026 and has not been renewed.

A vehicle with a SORN must be kept off the public road, in a garage, on a drive or on private land. It must not be driven or parked on a road until it is taxed again.

If you have sold this vehicle, or no longer keep it, you must tell us.

Vehicle Licensing Office`,
      think: 'Her dad\u2019s car, the one she drove all through uni. The tax ran out in October, and on 14 November they declared it off the road. They\u2019ve stopped paying for anything here.'
    },
    {
      id: 'd-mail-cashcrane', owner: 'daisy', hidden: true, from: 'CashCrane', to: 'Daisy', date: '2026-12-01 21:03',
      subject: 'Your repayment is 12 days overdue',
      body: `Hi Daisy,

Your repayment of A$1,850.00 was due on 20 November 2026. It is now 12 days overdue, and a late fee is being added every day.

Pay now in the app to stop your account being passed to a debt collector.

CashCrane`,
      think: 'A loan, overdue since before she even flew.'
    },
    {
      id: 'd-mail-kestrel-2', owner: 'daisy', hidden: true, from: 'Kestrel Trade', to: 'Daisy Lin', date: '2026-12-01 23:40',
      subject: 'Your November statement is ready',
      body: `Account ••2291

Opening balance (1 November): A$1,903.55
Closing balance (30 November): A$412.06

Holdings: QLXS, 178 shares
Cash: A$0.88`,
      think: 'A$31,200 in June. Four hundred and twelve dollars now, and 88 cents in cash.'
    },
    {
      id: 'd-mail-pocketbridge', owner: 'daisy', hidden: true, from: 'PocketBridge', to: 'Daisy', date: '2026-12-02 02:17',
      subject: 'Final reminder before collections',
      body: `Daisy,

You still owe A$640.00 on your PocketBridge advance. This is your final reminder.

If we don't hear from you within 48 hours, we will contact the references you gave us.

PocketBridge`,
      think: '"The references you gave us." Whose names did she give them?'
    }
  ],

  history: [
    { id: 'hist-loan', at: '2026-12-01 16:12', title: 'loan app no credit check fast approval', site: 'Wayfinder Search', hidden: true },
    {
      id: 'hist-bet', at: '2026-12-01 17:05', title: '潮汐体育 注册', tr: 'Tidewater Sports: sign up', site: 'Tidewater 潮汐', hidden: true,
      page: `潮汐体育 · 新用户注册送 ¥88
邀请码：YIFAN0318
首充翻倍 · 提现秒到账`,
      pageTr: `Tidewater Sports · New users get ¥88 free
Referral code: YIFAN0318
First deposit doubled · Withdrawals paid instantly`,
      think: 'A betting app, at one in the morning her time. With a referral code already filled in: YIFAN0318.'
    },
    { id: 'hist-threat', at: '2026-12-01 17:40', title: '有人威胁发私密视频 可以报警吗', tr: 'Someone is threatening to share a private video. Can I go to the police?', site: 'Wayfinder Search', hidden: true, loose: true, think: 'Someone is threatening her. With a video.' },
    {
      id: 'hist-eraser-2', at: '2026-12-01 18:02', title: '日本代购 KIERU 白色橡皮 3块', tr: 'Japan buying service: KIERU white eraser, 3 pieces', site: 'Pebble Market', hidden: true, loose: true,
      page: `日本代购 · KIERU 白色橡皮 · 3块
¥8,640
大阪直邮 · 同城面交
擦得干净，什么都不留。懂的来`,
      pageTr: `Japan buying service · KIERU white eraser · 3 pieces
¥8,640
Posted direct from Osaka · Collect in person, same city
Rubs out clean, leaves nothing behind. If you know, you know.`,
      think: 'Three this time. Eight thousand six hundred and forty yuan. Nobody pays that for erasers, and Daisy hasn\u2019t got it.'
    },
    {
      id: 'hist-forum', at: '2026-12-01 18:30', title: '【有偿】英国永居 担保配偶签证 价格面议', tr: '[Paid] UK settled status, will sponsor a spouse visa. Price negotiable.', site: 'Albion Square 英伦广场', hidden: true,
      page: `【有偿】英国永居 担保配偶签证 价格面议
雏菊_1029 · 2026-10-20

本人英国永居，可以担保配偶签证。全程配合准备材料，价格面议。诚心的私信。

回复（4）
多少钱？
担保人要年收入两万九英镑，你有吗？
私信你了
举报了，这是违法的`,
      pageTr: `[Paid] UK settled status, will sponsor a spouse visa. Price negotiable.
雏菊_1029 · 20 October 2026

I have UK settled status and can sponsor a spouse visa. I'll help with all the paperwork. Price negotiable. Serious enquiries by private message only.

Replies (4)
How much?
A sponsor needs an income of £29,000 a year. Have you got that?
Messaged you.
Reported. This is illegal.`,
      think: '雏菊 is "daisy". 1029 is her birthday. She\u2019s selling a marriage on the strength of her settled status, and I check spouse visa files for a living. She doesn\u2019t earn anything like £29,000.'
    },
    { id: 'hist-yulin', at: '2026-12-03 21:41', title: '玉林 租房', tr: 'Yulin: flats to rent', site: 'Wayfinder Search', hidden: true, think: 'A flat to rent, at twenty to six in the morning her time. She isn\u2019t planning to come back.' }
  ],

  photos: [
    { id: 'd-photo-bar', owner: 'daisy', hidden: true, src: 'art/bar.svg', taken: '2026-12-01 23:58', tz: 'UTC+8', place: 'Yuexiu District, Guangzhou', caption: '', alt: 'A small table under an orange neon sign reading 老蓉. In front, a hand with a thin daisy ring holds a glass. Across the table, a woman whose face is hidden by her hair rests her arm on the table, a small chilli tattooed on her wrist.', think: 'Her ring: that\u2019s Daisy\u2019s hand. A bar called 老蓉, at midnight. And across the table, a wrist with a chilli tattoo.' },
    { id: 'c-photo-gate', owner: 'carl', hidden: true, src: 'art/gate.svg', taken: '2026-12-02 18:22', tz: 'UTC+8', place: 'Ginkgo Court, Tianhe District, Guangzhou', from: 'Carl', caption: '', alt: 'The gate of a Guangzhou housing estate at night. On the notice board, an agent\u2019s notice: 已售 (sold), building 7, flat 2101, 安居地产.', think: 'Sold. The flat she grew up in.' }
  ],

  shots: [
    {
      id: 'shot-mum-oct', title: 'From "Daisy\u2019s mom", 12 October', sub: 'A screenshot from Genny\u2019s phone', contact: 'Daisy\u2019s mom',
      lines: [
        { at: 'Monday 12 October 2026, 21:04', text: 'Hello Genny, this is Daisy\u2019s mum. I am sorry to message you like this.' },
        { text: 'Daisy is very lonely in Melbourne. She has no friends there. She cries on the phone to me every week.' },
        { text: 'I know you two had a fight. Please message her. Don\u2019t tell her I asked.' }
      ]
    },
    {
      id: 'shot-mum-nov', title: 'From "Daisy\u2019s mom", 3 November', sub: 'A screenshot from Genny\u2019s phone', contact: 'Daisy\u2019s mom',
      lines: [
        { at: 'Tuesday 3 November 2026, 22:31', text: 'Genny, it is Daisy\u2019s mum again. She is going to Tokyo with Sandy in December.' },
        { text: 'Honestly, I think she wants to see you before she goes. She misses you more than she will ever say.' },
        { text: 'Please, for her.' }
      ]
    }
  ],

  moments: [
    {
      id: 'm-mum-nyc-2026', who: 'mum', at: '2026-11-25 13:10',
      text: '女儿在墨尔本读研，学业繁忙，一切都好。为她骄傲。',
      tr: 'Our daughter is doing her master\u2019s in Melbourne. Busy with her studies, and all is well. So proud of her.',
      photos: [{ src: 'art/melbourne-window.svg', alt: 'A rainy early morning through a window: a river, and a line of towers beyond it.' }],
      likes: ['daisy'],
      think: 'That\u2019s Daisy\u2019s photo from her first morning in Melbourne, sixteen months ago. And Daisy liked it, four days after she went off grid.'
    },
    {
      id: 'm-mum-nyc-2025', who: 'mum', at: '2025-07-21 03:30',
      text: '女儿到墨尔本了，开学快乐！',
      tr: 'Our daughter has arrived in Melbourne. Happy first day of term!',
      photos: [{ src: 'art/melbourne-window.svg', alt: 'A rainy early morning through a window: a river, and a line of towers beyond it.' }],
      likes: ['daisy']
    },
    {
      id: 'm-mum-grad-2022', who: 'mum', at: '2022-07-15 21:30',
      text: '女儿本科毕业了。感谢伦敦的老师和同学们。',
      tr: 'Our daughter has graduated. Thank you to her teachers and classmates in London.',
      photos: [{ src: 'art/grad.svg', alt: 'Two graduates in gowns and caps, seen from behind, arm in arm under a plane tree in front of a pale stone portico.' }],
      likes: ['daisy', 'sandy'],
      comments: [{ who: 'daisy', text: '谢谢妈妈', tr: 'Thank you, Mum.' }]
    },
    {
      id: 'm-carl-cases', who: 'carl', at: '2026-11-29 06:05',
      text: '新款到货，手机壳批发零售，一件代发。私聊 ok la',
      tr: 'New stock in. Phone cases, wholesale and retail, single items posted direct. Message me, ok la.',
      photos: [{ src: 'art/cases.svg', alt: 'Rows of brightly coloured phone cases laid out on a white table under a ring light, with a handwritten price list taped beside them.' }]
    },
    {
      id: 'm-carl-laorong', who: 'carl', at: '2026-03-15 17:50',
      text: '老地方',
      tr: 'The usual place.',
      photos: [{ src: 'art/carl-laorong.svg', alt: 'An orange neon sign reading 老蓉 glowing above a dark doorway at night, two glasses on a ledge below it.' }],
      think: 'Lao Rong again. His "usual place". Back in March: ten to two in the morning, his time.'
    },
    {
      id: 'm-mandy-back', who: 'mandy', at: '2026-11-29 17:20',
      text: '有些人走了又回来，有些人回来了就不走了',
      tr: 'Some people leave and come back. Some come back and stay.',
      likes: ['daisy'],
      think: 'Daisy liked it. She can like Mandy\u2019s posts. She can\u2019t answer me.'
    }
  ],

  questions: [
    {
      id: 'q1-parents', q: 'Why aren\u2019t Daisy\u2019s parents looking for her?',
      options: ['They don\u2019t know she\u2019s missing.', 'They\u2019ve cut her off and want it kept quiet.', 'They\u2019re looking for her privately.'],
      answer: 1,
      proof: ['mum-reply', 'd-mail-mum', 's-letter-rego', 'carl-gate', 'm-mum-nyc-2026'],
      wrongs: { 0: 'Her mum answered me within a day: "She\u2019s fine." They know something.', 2: 'Selling the flat and deleting me isn\u2019t looking.' },
      weak: 'That\u2019s about Daisy, not about her parents.',
      right: 'They cut her off in August, sold the flat in September, took the car off the road in November, and told me to stop. And her mum still tells everyone she\u2019s studying in Melbourne. They know, and they want it quiet.'
    },
    {
      id: 'q1-woman', q: 'Who is the woman in the bar photo?',
      options: ['Genny', 'Guin', 'Mandy, "Miss Sichuan"', 'A stranger'],
      answer: 2,
      proof: ['d-photo-beach', 'carl-bar'],
      wrongs: { 0: 'Genny\u2019s on a placement in the Kimberley, not in a bar in Guangzhou.', 1: 'Guin\u2019s in London. I\u2019ve been messaging her all day.', 3: 'A stranger with the same chilli tattoo as Daisy\u2019s ex? No.' },
      weak: 'That shows the woman. It doesn\u2019t show who she is.',
      right: 'The same chilli tattoo as in the 2019 photo by the river, "w/ miss sichuan". Her name is Mandy.'
    },
    {
      id: 'q1-money', q: 'How far would Daisy go for money?',
      options: ['Borrow from friends', 'Sell her things', 'Sell a marriage on the strength of her UK settled status'],
      answer: 2,
      proof: ['hist-forum'],
      wrongs: { 0: 'She did that: my £590. It\u2019s worse than that.', 1: 'She sold the camera and the bag. That was only the start.' },
      weak: 'That shows she needed money. Not how far she would go.',
      right: '雏菊_1029: Daisy, and her birthday. She offered to sponsor a stranger\u2019s spouse visa for cash. That\u2019s a sham marriage, and she knows it.'
    }
  ],

  hints: [
    { when: '!scene:c1_guin', text: 'I need to ask Guin about that message. Carefully.' },
    { when: 'scene:c1_noaddr !seen:d-mail-courier', text: 'Carl needs her parents\u2019 address. Did Daisy ever send them anything? Her mail on the iPad.' },
    { when: '!scene:mum_1', text: 'Her mum. She added me at graduation. She\u2019s in my chats.' },
    { when: '!scene:c1_addr', text: 'Carl is waiting for the address.' },
    { when: '!moments:mum', text: 'Her mum won\u2019t answer. Her Moments might say more: tap her name at the top of our chat.' },
    { when: 'reveal:d-photo-bar !seen:d-photo-bar', text: 'The iPad synced overnight. New photos?' },
    { when: 'reveal:hist-forum !seen:hist-forum', text: 'What was she looking at last night, her time? Her browser history.' },
    { when: '!scene:genny_shots', text: 'Genny wants to show me something.' },
    { when: '!scene:carl_2', text: 'Carl is going to the estate after work, Guangzhou time. While I wait, I should go through everything that synced.' },
    { when: '!scene:carl_bar', text: 'The bar in the photo: 老蓉. Carl knows Guangzhou.' },
    { when: '!scene:mandy_1', text: 'Carl sent me Mandy\u2019s contact card. I can add her from it.' },
    { when: '!scene:guin_mandy', text: 'Guin will want to know.' },
    { when: '!solved:q1-parents', text: 'Why aren\u2019t her parents looking? Her mum\u2019s reply. The letter about the car. The flat.' },
    { when: '!solved:q1-woman', text: 'The woman in the bar: that tattoo. Have I seen it before? Daisy\u2019s old photos.' },
    { when: '!solved:q1-money', text: 'How far would she go for money? Her history from last night.' },
    { when: '!scene:c1_final', text: 'I\u2019ve done what I can for today.' }
  ],

  dictionary: [
    { term: '帮手', reading: 'bong1 sau2', lang: 'Cantonese', gloss: 'to help (= 帮忙)' },
    { term: '搞掂', reading: 'gaau2 dim6', lang: 'Cantonese', gloss: 'done, sorted' },
    { term: '唔想', reading: 'm4 soeng2', lang: 'Cantonese', gloss: 'doesn\u2019t want to (= 不想)' },
    { term: '同你讲', reading: 'tung4 nei5 gong2', lang: 'Cantonese', gloss: 'to talk to you (= 跟你说)' },
    { term: '你是哪个', reading: 'nǐ sì lǎ gè', lang: 'Sichuanese', gloss: 'who are you? (= 你是谁)' },
    { term: '莫担心', reading: 'mó dān xīn', lang: 'Sichuanese', gloss: 'don\u2019t worry (= 别担心)' },
    { term: '等到', reading: 'děng dào', lang: 'Sichuanese', gloss: '"you wait", "just you wait" (= 等着)' },
    { term: '川妹子', reading: 'chuān mèi zi', lang: 'Mandarin', gloss: '"Sichuan girl": a nickname for a woman from Sichuan' },
    { term: '老蓉', reading: 'Lǎo Róng', lang: 'Place', gloss: '"Old Rong", a bar on Yanjiang Road. 蓉 is a nickname for Chengdu, "the hibiscus city".' },
    { term: '沿江路', reading: 'Yánjiāng Lù', lang: 'Place', gloss: 'Yanjiang Road, a riverside street of bars in Yuexiu District, Guangzhou' },
    { term: '玉林', reading: 'Yùlín', lang: 'Place', gloss: 'Yulin, a city in Guangxi, the region west of Guangdong. (Several places share the name.)' },
    { term: '租房', reading: 'zū fáng', lang: 'Mandarin', gloss: 'to rent a flat' },
    { term: '已售', reading: 'yǐ shòu', lang: 'Mandarin', gloss: 'sold' },
    { term: '保安', reading: 'bǎo ān', lang: 'Mandarin', gloss: 'security guard' },
    { term: '加班', reading: 'jiā bān', lang: 'Mandarin', gloss: 'to work late, to do overtime' },
    { term: '雏菊', reading: 'chú jú', lang: 'Mandarin', gloss: 'daisy (the flower)' },
    { term: '有偿', reading: 'yǒu cháng', lang: 'Mandarin', gloss: 'paid, for a fee' },
    { term: '英国永居', reading: 'Yīngguó yǒng jū', lang: 'Mandarin', gloss: '"UK permanent residence": settled status (Indefinite Leave to Remain)' },
    { term: '配偶签证', reading: 'pèi\u2019ǒu qiān zhèng', lang: 'Mandarin', gloss: 'a spouse visa' },
    { term: '面议', reading: 'miàn yì', lang: 'Mandarin', gloss: 'price to be agreed in private' },
    { term: '潮汐', reading: 'cháo xī', lang: 'Mandarin', gloss: 'the tide; here, the name of a betting app, "Tidewater"' },
    { term: '邀请码', reading: 'yāo qǐng mǎ', lang: 'Mandarin', gloss: 'an invitation or referral code: whoever shares it earns from your sign-up' },
    { term: '收到', reading: 'shōu dào', lang: 'Mandarin', gloss: '"got it", "received"' },
    { term: '名片', reading: 'míng piàn', lang: 'Mandarin', gloss: 'a business card; in a chat app, a contact card you can add someone from' },
    { term: '推', reading: 'tuī', lang: 'Mandarin', gloss: 'to push; in a chat app, to send someone a contact card' },
    { term: '读研', reading: 'dú yán', lang: 'Mandarin', gloss: 'to do a postgraduate degree' },
    { term: '老地方', reading: 'lǎo dì fang', lang: 'Mandarin', gloss: '"the usual place"' },
    { term: '巴适', reading: 'bā shì', lang: 'Sichuanese', gloss: 'comfortable, just right, great' },
    { term: '岁月静好', reading: 'suì yuè jìng hǎo', lang: 'Mandarin', gloss: '"quiet, peaceful years": a favourite phrase for a calm, comfortable life' },
    { term: '家和万事兴', reading: 'jiā hé wàn shì xīng', lang: 'Mandarin', gloss: '"a harmonious family makes everything prosper": a saying often hung in homes' }
  ],

  evidence: {
    'mum-reply': { label: 'Daisy\u2019s mum: "她很好。请你不要再联系我们了。"', tr: 'She\u2019s fine. Please don\u2019t contact us again.' },
    'carl-gate': { label: 'Carl: the flat was sold in September; Daisy cried at the gate around 22 November' },
    'carl-bar': { label: 'Carl: the bar staff know the woman in the photo as Mandy, from Sichuan' },
    'carl-nojob': { label: 'Carl: Mandy doesn\u2019t work, but she drinks at Lao Rong every night' },
    'carl-card': { label: 'Mandy\u2019s contact card, passed on by the bartender at Lao Rong' },
    'mandy-best': { label: 'Mandy: "晓得不 我才是对佢最好的人"', tr: 'Don\u2019t you know? I\u2019m the best thing that ever happened to her.' }
  },

  triggers: [
    { when: 'scene:c1_guin', delay: 5, do: 'run mum_1' },
    { when: 'scene:c1_noaddr seen:d-mail-courier', delay: 1, do: 'run c1_addr' },
    { when: 'scene:c1_addr scene:mum_1 moments:mum', delay: 4, do: 'clock 2026-12-02 06:40; card Wednesday 2 December, 06:40 | Sandy barely slept. The iPad synced overnight.; reveal d-photo-bar d-mail-cashcrane d-mail-kestrel-2 d-mail-pocketbridge hist-loan hist-bet hist-threat hist-eraser-2 hist-forum s-letter-rego; run mum_2' },
    { when: 'scene:mum_2', delay: 20, do: 'run genny_shots' },
    { when: 'seen:d-photo-bar seen:hist-forum scene:genny_shots', delay: 6, do: 'clock 2026-12-02 11:05; card Wednesday 2 December, 11:05 | At her desk. In Guangzhou it\u2019s seven in the evening, and Carl has been to Ginkgo Court.; run carl_2' },
    { when: 'scene:carl_bar', delay: 3, do: 'run mandy_1' },
    { when: 'scene:mandy_1', delay: 4, do: 'run guin_mandy' },
    { when: 'solved:ch1 scene:guin_mandy', delay: 4, do: 'clock 2026-12-03 21:41; card Thursday 3 December, 21:41 | One more sync. In Guangzhou it\u2019s not yet six in the morning.; run c1_final' }
  ],

  script: `
# ---------- Tuesday morning ----------
=== c1_open
~ Four hours of sleep. Three lines, recalled before I'd finished reading them, and then the account deleted me.
~ I kept one line of it. {if pin:ro1.1|pin:ro1.2|pin:ro1.3}
~ I didn't even keep a line of it. {if !pin:ro1.1 !pin:ro1.2 !pin:ro1.3}
~ Cantonese, then Sichuanese. Guin is from Chongqing, and she speaks Cantonese. I have to ask her. Carefully.
! run c1_guin

=== c1_guin @guin
? Guin, did you add me from a +86 number last night? {set c1_accuse}
? Guin, a stranger added me last night and sent me something. In Chinese. {set c1_ask}
guin: Me? Gosh, no! I was tucked up in bed by eleven. {if c1_accuse}
guin: Oh dear. What sort of something? {if c1_ask}
guin: What did it say?
? It said: 唔好再搵佢喇。 {if pin:ro1.1}
? It said: 佢冇事。 {if pin:ro1.2}
? It said: 你再搞下去，对哪个都莫得好处，晓得不？ {if pin:ro1.3}
? They recalled it before I could keep any of it. Cantonese, then Sichuanese. {if !pin:ro1.1 !pin:ro1.2 !pin:ro1.3}
guin: "Stop looking for her." That's Cantonese. {if pin:ro1.1}
guin: "She's fine." Cantonese. That one's almost kind, isn't it? {if pin:ro1.2}
# REVIEW: Guin's comment on 莫得 and 晓得不
guin: 莫得, 晓得不. That's Sichuanese. People in Chongqing say it too, before you ask! {if pin:ro1.3}
guin: Cantonese and Sichuanese in one message? How peculiar. {if !pin:ro1.1 !pin:ro1.2 !pin:ro1.3}
guin: So: someone who grew up around Sichuan and has lived in Guangdong long enough to text in Cantonese.
guin: Or someone who wants you to think so!
~ Or someone from Chongqing who speaks Cantonese. Like Guin.
? You fit that description, you know. {set c1_suspect}
? Who would want me to stop looking?
guin: Ha! I know. But if I wanted you to stop, I'd hardly have told you to charge the iPad, would I? {if c1_suspect}
guin: Someone close to her, who knows you're looking. That's a short list.
guin: Right: my cousin Carl's in Guangzhou. Tianhe, even. If Daisy's gone home, he can pop round and have a look.
# REVIEW: Cantonese
guin: 我叫佢帮手。 {tr I'll get him to help.}
guin: I've sent him your card. He'll add you. Chin up!
! reveal carl
! run c1_carl

# ---------- Carl, in Guangzhou ----------
=== c1_carl @carl
sys: Guin叫我加你 {wx request} {tr Guin told me to add you.}
? [Accept the friend request.]
sys: {wx added}
carl: hi Sandy, Guin's cousin here. Carl
carl: 她说你朋友可能回广州了？ {tr She says your friend might be back in Guangzhou?}
carl: 有地址吗？我可以过去看下 {tr Got an address? I can go and have a look.}
? Her parents live in Tianhe. I've got the address. {if seen:d-mail-courier} -> c1_addr
? I don't have it yet. Let me look. {if !seen:d-mail-courier} -> c1_noaddr

=== c1_noaddr @carl
carl: ok no rush. 有了发我 {tr OK, no rush. Send it when you have it.}
~ Her parents' address. Daisy must have sent them something once. Her mail.

=== c1_addr @carl
? [Send Carl the address from the courier email.]
sandy: 广州市天河区银杏苑7栋2101 {tr Flat 2101, Building 7, Ginkgo Court, Tianhe District, Guangzhou}
carl: 收到 {tr Got it.}
carl: 银杏苑 ok 离我公司不远。今晚加班，明天下班过去 {tr Ginkgo Court, OK, it's not far from my work. I'm working late tonight; I'll go tomorrow after work.}
carl: 有她照片吗 {tr Got a photo of her?}
? [Send Carl the graduation photo.]
sandy: {photo d-photo-grad}
# REVIEW: Cantonese 搞掂
carl: ok 搞掂。晚点同你讲 {tr OK, sorted. I'll let you know.}

# ---------- Daisy's mum ----------
=== mum_1 @mum
~ Her mum added me at graduation so I could send her the photos. I don't think I ever did.
? 阿姨您好，我是Sandy，黛黛在伦敦的朋友。她九天没有消息了。她回家了吗？ {tr Hello, Auntie, it's Sandy, Daisy's friend in London. She hasn't been in touch for nine days. Has she come home?} {set m_soft}
? 阿姨，我是Sandy。黛黛的学校取消了她的注册，签证也报上去了。她现在在广州吗？ {tr Auntie, it's Sandy. Daisy's uni has cancelled her enrolment and reported her visa. Is she in Guangzhou now?} {set m_hard}
~ No reply. On here I can't even tell whether she's read it.
~ Her Moments might tell me more than she will.

=== mum_2 @mum
mum: 她很好。请你不要再联系我们了。 {pin mum-reply} {tr She's fine. Please don't contact us again.}
! block mum
? 阿姨，求您了，我只想知道她平安。 {tr Auntie, please. I only want to know she's safe.} {bounce}
sys: {wx deleted}
~ She's deleted me.
~ "She's fine." Word for word what the message said. 佢冇事.

# ---------- "Genny" ----------
=== genny_shots @genny
genny: fine. look at these
genny: daisy's mom messaged me. once in october, once in november. i didn't answer
genny: {shot shot-mum-oct}
genny: {shot shot-mum-nov}
~ Lonely? No friends? On 29 October she told me everyone there loved her.
~ And her mum, writing to Genny in English like that?
? Is this how you knew about Tokyo? {set gs_tokyo}
? Why are you showing me this now? {set gs_why}
genny: yeah. obviously {if gs_tokyo}
genny: because you're actually looking. nobody else is {if gs_why}
genny: i didn't answer her. i'm not the one who disappeared

# ---------- Wednesday: Carl at the gate ----------
=== carl_2 @carl
carl: bro 我去了银杏苑 {tr Bro, I went to Ginkgo Court.}
carl: {photo c-photo-gate}
carl: 2101 已经卖了。九月卖的 {tr 2101's been sold. It sold in September.}
carl: 保安说那家人早就搬走了 {tr The security guard says the family moved out a while ago.}
carl: 但是上个月22号左右有个女孩来过，在门口哭，说找爸爸妈妈 {pin carl-gate} {tr But around the 22nd of last month a girl came and cried at the gate, saying she was looking for her mum and dad.}
carl: 保安看了照片，说就是她。很瘦 {tr The guard looked at the photo and says it was her. Very thin.}
~ The flat's gone. Her parents sold it from under her, and she found out at the gate.
? Did she leave with anyone? {set c2_who}
? Thank you, Carl. Really.
carl: 后来一个女的打车来接她走了 {tr Then a woman came in a taxi and took her away.}
carl: 保安说那个女的比她大好多，四川口音 {tr The guard says the woman was a lot older than her, with a Sichuan accent.}
~ Older. From Sichuan.
? Do you know a bar called 老蓉? It's in a photo from her iPad. {if seen:d-photo-bar} -> carl_bar

=== carl_bar @carl
sandy: {photo d-photo-bar}
carl: 老蓉 我知道，沿江路那边 {tr Lao Rong, I know it. Over on Yanjiang Road.}
carl: 我现在过去问下 {tr I'll go over and ask now.}
! clock +95
carl: 问到了 {tr Found out.}
carl: 酒吧的人认识照片里那个女的，叫 Mandy，四川人，在那边混了好多年 {pin carl-bar} {tr The bar staff know the woman in the photo. She's called Mandy, from Sichuan, been hanging around there for years.}
carl: 她们都叫她 川妹子 lol {tr They all call her 川妹子, "Sichuan girl".}
carl: 说她也不上班，天天来喝，也不知道钱哪来的 {pin carl-nojob} {tr They say she doesn't work, but she's in drinking every night. Nobody knows where the money comes from.}
carl: 她的名片，酒保推给我的 {tr Her contact card. The bartender sent it over.}
carl: {card mandy} {pin carl-card}
~ Miss Sichuan. Mandy.
~ That was fast.
~ Her card's right there. One tap on it and I could add her.

# ---------- Mandy ----------
=== mandy_1 @mandy
? [Send Mandy a friend request.]
~ Now she gets to look at my profile and decide.
mandy: {wx accepted} {wait 10}
? 你好，我是Sandy，黛黛在伦敦的朋友。她和你在一起吗？ {tr Hi, I'm Sandy, Daisy's friend from London. Is she with you?}
? 我知道那条信息是你发的。黛黛在哪里？ {tr I know you sent that message. Where's Daisy?}
# REVIEW: Mandy's whole conversation (Sichuanese and Cantonese mixed)
mandy: 你是哪个？ {wait 8} {tr Who are you?}
mandy: sandy……哦。伦敦那个 {tr Sandy... oh. The London one.}
mandy: 佢好好 莫担心 {tr She's fine, don't worry.}
mandy: 佢唔想同你讲 {tr She doesn't want to talk to you.}
? 让她自己跟我说。 {tr Let her tell me herself.}
? 我只想知道她安全。 {tr I just want to know she's safe.}
mandy: 要钱。两千 pounds {tr Money. Two thousand pounds.}
mandy: 你转过来 我就叫佢同你讲 {tr Send it, and I'll get her to talk to you.}
? 我不会给你钱。 {tr I'm not giving you money.} {set md_no}
? 先给我证据，让我跟她说话。 {tr Proof first. Let me talk to her.} {set md_proof}
mandy: 你好有意思 {if md_no} {tr You're funny.}
mandy: 证据？你等到嘛 {if md_proof} {tr Proof? You just wait.}
mandy: 晓得不 我才是对佢最好的人 {pin mandy-best} {tr Don't you know? I'm the best thing that ever happened to her.}
mandy: bye baby
! block mandy
? 等一下！ {tr Wait!} {bounce}
sys: {wx rejected}
~ Blocked. And 晓得不, again.

=== guin_mandy @guin
guin: Carl says he found someone! Are you all right?
? She's the woman in the bar photo. Mandy. She wants two thousand pounds.
? It's Daisy's ex. She's asking me for money.
guin: Oh, Sandy. Did she write like the message?
? Cantonese and Sichuanese. And 晓得不 again.
# REVIEW: Guin on how Mandy writes
guin: Then I think you've found who sent it. Chengdu-born, years in Guangzhou: she writes 佢 like someone who picked up Cantonese at work, not at home.
guin: Sorry I'm not as exciting a suspect!
~ Mandy sent it. I think.

# ---------- Thursday night: the last sync ----------
=== c1_final
~ One more search, synced from somewhere in Guangzhou.
! reveal hist-yulin
~ 玉林 租房. A flat to rent in Yulin.
~ Yulin. The dictionary says it's a city in Guangxi. Why would she go there?
! clock 21:47
! signout
~ The iPad just signed itself out. Someone knows I've been watching.
! end
`
});

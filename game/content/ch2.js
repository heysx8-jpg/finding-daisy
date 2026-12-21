/* Finding Daisy · Chapter 2: Yulin
   All of this chapter's words live here. See docs/how-to-edit.md for the script format.
   Times are London time unless a photo says otherwise. Guangzhou is 8 hours ahead.
   The iPad is signed out from the start, so Daisy's own things are only on the board if Sandy pinned them:
   every question here can also be answered from Sandy's own phone. */
FD.chapter({
  id: 'ch2',
  kicker: 'Chapter 2',
  title: 'Yulin',
  when: 'Friday 4 December 2026, 07:30 · London',
  start: { clock: '2026-12-04 07:30', run: 'c2_open' },
  endText: 'The Yulin in Daisy\u2019s last search is almost certainly the neighbourhood in Chengdu, Mandy\u2019s city, not the city in Guangxi that Carl keeps pointing to. The white eraser is a drug sold as stationery, and someone Carl calls S pays for Mandy\u2019s. The tips that ate Daisy\u2019s tuition came from one promoter with a sailboat logo, three days after a "chance" meeting at Lao Rong that Carl was at. Her father guaranteed a loan that went bad, and the family has sold everything to pay it while telling the world she is studying in Melbourne. On 12 December, someone holding Daisy\u2019s phone patted Sandy.',

  mail: [
    {
      id: 's-mail-checkin', owner: 'sandy', hidden: true, from: 'Heron Airways', to: 'Sandy', date: '2026-12-10 16:40',
      subject: 'Check-in is open: London Heathrow to Tokyo Haneda',
      body: `Hi Sandy,

Check-in is now open for your flight.

HN 7   London (LHR) to Tokyo (HND)
Friday 11 December 2026, 16:40
Booking reference: R4M8TN
Passengers: 1

Online check-in closes 90 minutes before departure.

Thank you for flying Heron Airways.`,
      think: 'I booked it the week she found the house. One seat. She was always going to book her own.'
    }
  ],

  /* Sandy's own searches: they appear in a Browser app on her phone */
  history: [
    {
      id: 's-hist-yulin-gx', owner: 'sandy', hidden: true, at: '2026-12-04 07:24', title: '玉林 租房 一室一厅', tr: 'Yulin: one-bedroom flats to rent', site: 'Wayfinder Search',
      page: `广西 玉林 · 一室一厅 · 月租 ¥900
近高铁站 · 拎包入住 · 可短租
房东直租，不收中介费`,
      pageTr: `Yulin, Guangxi · One bedroom · ¥900 a month
Near the high-speed rail station · Move straight in · Short lets OK
Let by the owner, no agent\u2019s fee`,
      img: 'art/guangxi-listing.svg', imgAlt: 'A rental listing photo of a bare flat: white floor tiles, a bed frame with no mattress, and a barred window looking out at green, steep-sided hills and new tower blocks in the haze.',
      think: 'Nine hundred yuan a month, in a city she has never once mentioned.'
    },
    {
      id: 's-hist-yulin-cd', owner: 'sandy', hidden: true, at: '2026-12-04 09:12', title: '成都 玉林 租房', tr: 'Chengdu, Yulin: flats to rent', site: 'Wayfinder Search',
      page: `成都 · 武侯区 · 玉林
一室 · 月租 ¥2,300 · 玉林路附近
老小区，楼下就是小酒馆和面馆。可月付`,
      pageTr: `Chengdu · Wuhou District · Yulin
One room · ¥2,300 a month · Near Yulin Road
An older estate, with little bars and noodle shops downstairs. Monthly rent OK.`,
      img: 'art/yulin-chengdu.svg', imgAlt: 'A narrow street at night under plane trees: low buildings with small bars and noodle shops, warm windows, scooters parked along the kerb. The shop signs are too blurred to read.',
      think: 'Little bars and noodle shops, in Mandy\u2019s home city.'
    },
    {
      id: 's-hist-eraser-forum', owner: 'sandy', hidden: true, at: '2026-12-05 01:22', title: '白色橡皮 懂的来 是什么意思', tr: '"White eraser, if you know you know": what does it mean?', site: 'Lantern Q&A 灯笼问答',
      page: `【求问】白色橡皮 懂的来 是什么意思？
匿名用户 · 2026-11-30

二手平台上好多“日本代购 白色橡皮”，一块两三千，只同城面交。是我想的那样吗？

回复（5）
蹦迪用的。白色，一小块。懂的都懂
不是蹦迪那种。是迷药，放进别人酒里的，喝了断片，第二天什么都不记得
楼上别乱说，就是贵一点的文具
文具两千八？还同城面交？
举报了`,
      pageTr: `[Question] "White eraser, if you know you know": what does it mean?
Anonymous · 30 November 2026

The second-hand sites are full of "Japan buying service: white eraser", two or three thousand yuan a piece, collect in person only. Is it what I think it is?

Replies (5)
It\u2019s for clubbing. White, a small piece. If you know, you know.
Not the clubbing kind. It\u2019s a knockout drug, the kind people put in someone else\u2019s drink. You black out, and the next day you don\u2019t remember a thing.
Don\u2019t spread rumours. It\u2019s just pricey stationery.
Stationery for 2,800? Collect in person?
Reported.`,
      think: 'Two answers, and both of them are drugs.'
    },
    {
      id: 's-hist-eraser-shop', owner: 'sandy', hidden: true, at: '2026-12-05 01:31', title: 'KIERU 白色橡皮 · 店铺', tr: 'KIERU white eraser · the shop', site: 'Pebble Market',
      page: `KIERU（消える）白色橡皮 · 日本代购
店铺所在地：广东 广州
已售 212 · 好评率 100%
大阪直邮 · 同城面交 · 不退不换`,
      pageTr: `KIERU (消える, "to vanish") white eraser · Japan buying service
Shop location: Guangzhou, Guangdong
212 sold · 100% positive reviews
Posted direct from Osaka · Collect in person, same city · No returns, no exchanges`,
      img: 'art/eraser.svg', imgAlt: 'A seller\u2019s product photo: a small white block half out of a blue paper sleeve printed KIERU and 消しゴム, on a plain white background.',
      think: '"Posted from Osaka", by a shop in Guangzhou. Two hundred and twelve sold. And 消える, the dictionary says, means "to vanish".'
    },
    {
      id: 's-hist-yifan', owner: 'sandy', hidden: true, at: '2026-12-05 11:20', title: 'YIFAN0318', site: 'Wayfinder Search',
      page: `一帆 · 财经内参 · 体育
邀请码 YIFAN0318 · 首次使用：2026-03-18

· 量子芯片概念股 QLXS：下一只十倍股？（3月18日）
· 潮汐体育：新用户注册送 ¥88（3月18日）
· 爆仓了怎么办？加群一对一指导（9月10日）`,
      pageTr: `Yi Fan · Market tips · Sport
Referral code YIFAN0318 · First used: 18 March 2026

· Quantum chip stock QLXS: the next ten-bagger? (18 March)
· Tidewater Sports: new users get ¥88 free (18 March)
· Wiped out by a margin call? Join the group for one-to-one help (10 September)`,
      img: 'art/sailboat.svg', imgAlt: 'The promoter\u2019s logo: a small white sailboat on a deep blue circle, over two curling waves, with a gold sun behind the sail.',
      think: 'The same code, everywhere. One account behind all of it.'
    },
    {
      id: 's-hist-court', owner: 'sandy', hidden: true, at: '2026-12-07 12:44', title: '林国栋 被执行人', tr: 'Lin Guodong: person subject to enforcement', site: 'Enforcement Records Search 执行信息查询',
      page: `被执行人：林国栋
身份：保证人
案由：保证合同纠纷
立案日期：2026-07-08
执行标的：¥3,860,000
状态：限制高消费`,
      pageTr: `Person subject to enforcement: Lin Guodong
Role: guarantor
Cause: dispute over a guarantee contract
Filed: 8 July 2026
Amount to be enforced: ¥3,860,000
Status: restricted from high spending (no flights, no luxury travel, no big purchases)`,
      think: 'A court record, with her dad\u2019s name on it.'
    }
  ],

  photos: [
    { id: 's-photo-sailboat', owner: 'sandy', hidden: true, src: 'art/sailboat.svg', taken: '2026-12-06 20:04', tz: 'UTC+0', place: '', screenshot: true, caption: '', alt: 'A screenshot of the promoter\u2019s logo: a small white sailboat on a deep blue circle, over two curling waves.', think: 'The little sailboat, cropped out of the promoter\u2019s page.' }
  ],

  moments: [
    {
      id: 'm-guin-rain', who: 'guin', at: '2026-12-06 22:40',
      text: 'Three days of rain. My sister says Guangzhou has been sunny all week. Rude!',
      likes: ['carl', 'genny']
    },
    {
      id: 'm-carl-sale', who: 'carl', at: '2026-12-09 03:00',
      text: '双十二 全场八折，一件代发 ok la',
      tr: 'Double Twelve sale: 20 per cent off everything, single items posted direct. OK la.'
    }
  ],

  /* questions with no answer yet: they sit on the board until a later chapter */
  loose: [
    { id: 'lq-1408', when: 'scene:c2_genny_1', q: 'Whose birthday is 12 November?', note: 'Genny says the cake was hers. The one in the photo isn\u2019t lopsided at all.' },
    { id: 'lq-mum', when: 'scene:c2_lins_after', q: 'Who really wrote the "mum" messages to Genny?', note: '"Honestly, I think she wants to see you before she goes." Her real mum writes formal Chinese. "Honestly" is Daisy\u2019s word.' },
    { id: 'lq-s', when: 'scene:c2_carl_after', q: 'Who is "Sister S"?', note: 'In Carl\u2019s recalled message, someone he calls S decides how much Mandy gets.' }
  ],

  questions: [
    {
      id: 'q2-yulin', q: 'Which Yulin was Daisy looking at?',
      options: ['Yulin, a city in Guangxi', 'Yulin (榆林), a city in Shaanxi', 'Yulin, a neighbourhood in Chengdu'],
      answer: 2,
      proof: ['s-hist-yulin-cd', 'carl-card', 'hist-chengdu'],
      wrongs: { 0: 'That\u2019s the dictionary\u2019s answer, and Carl\u2019s. Nothing else points to Guangxi.', 1: 'That\u2019s 榆林, with a different first character. Her search said 玉林.' },
      weak: 'That doesn\u2019t say anything about where she meant.',
      right: 'Yulin in Chengdu: little bars and noodle shops in Wuhou District. Mandy is from Chengdu, and back in November Daisy was asking whether Chengdu is cold in winter. She was never going to Guangxi.'
    },
    {
      id: 'q2-eraser', q: 'What is the white eraser?',
      options: ['Japanese stationery, sold at a mark-up', 'A drug, sold as stationery', 'A code for something Daisy was selling'],
      answer: 1,
      proof: ['s-hist-eraser-forum', 's-hist-eraser-shop'],
      wrongs: { 0: 'Stationery doesn\u2019t cost ¥2,880, and nobody posts it from Osaka to hand over in Guangzhou.', 2: 'She wasn\u2019t selling. She was buying: one, then three.' },
      weak: 'That\u2019s the listing. It doesn\u2019t say what\u2019s in it.',
      right: 'A drug, sold as stationery so the listings stay up. "Rubs out clean, leaves nothing behind." Some say it\u2019s for parties. Some say it\u2019s the kind someone slips into your drink.'
    },
    {
      id: 'q2-tips', q: 'How did Daisy end up gambling her tuition?',
      options: ['She found QLXS and the betting app herself', 'Mandy talked her into it', 'A promoter fed them to her, from the week after the reunion'],
      answer: 2,
      proof: ['s-hist-yifan', 'hist-bet', 'hist-qlxs-forum'],
      wrongs: { 0: 'The same code was waiting for her on both. She didn\u2019t find it. It found her.', 1: 'Mandy wants money from her, not trades. The tips came from somewhere else.' },
      weak: 'That shows she lost money. Not how she got into it.',
      right: 'One promoter, one code: YIFAN0318, live from 18 March, on the QLXS tips and on the betting app. Her bets out of the tuition account started the next day. And the day after her margin call, the same account was offering "one-to-one help". Someone was feeding her this, and watching.'
    },
    {
      id: 'q2-chance', q: 'Did Daisy run into Mandy by chance in March?',
      options: ['Yes. Old flames bump into each other.', 'No. Someone set it up.'],
      answer: 1,
      proof: ['m-carl-laorong'],
      wrongs: { 0: 'At Lao Rong, Carl\u2019s "usual place", on a night Carl was there?' },
      weak: 'That shows they met. Not whether someone arranged it.',
      right: 'Daisy "ran into someone" at 17:14 on 15 March. At 17:50, Carl posted Lao Rong\u2019s sign: "the usual place". He was there that night, and three days later the tips started. The same Carl who had to ask a bartender who Mandy was.'
    },
    {
      id: 'q2-flat', q: 'Why did the Lins sell the flat?',
      options: ['To punish Daisy', 'To move somewhere smaller', 'To pay a debt Mr Lin had guaranteed'],
      answer: 2,
      proof: ['s-hist-court'],
      wrongs: { 0: 'They cut her off, but nobody sells their home to make a point.', 1: 'Nobody downsizes, cuts off their daughter and takes the car off the road in the same few months.' },
      weak: 'That shows they sold it. Not why.',
      right: 'Mr Lin guaranteed someone else\u2019s loan, and it went bad: ¥3,860,000, filed in July. Then her mum\u2019s email, the flat, the car. And he can\u2019t even board a plane.'
    },
    {
      id: 'q2-paid', q: 'Who paid for the three erasers?',
      options: ['Daisy, with the last of her money', 'Mandy, out of her own pocket', 'Someone else, through Carl'],
      answer: 2,
      proof: ['ro2.1', 'ro2.2', 'ro2.3', 'carl-wrong-chat'],
      wrongs: { 0: 'Daisy is broke, with loan apps chasing her. Eight thousand six hundred yuan? No.', 1: 'The bar says Mandy hasn\u2019t worked in years. And somebody sent her the money.' },
      weak: 'That shows the erasers. Not who paid for them.',
      right: 'Carl sent Mandy the money for "the three she wanted", and someone he calls S decides how much she gets. Then he said it was for a group. Carl, who had to ask a bartender who Mandy was.'
    }
  ],

  hints: [
    { when: '!scene:c2_guin_1', text: 'Guin should know the iPad\u2019s gone dark.' },
    { when: '!scene:c2_carl_1', text: 'Carl said he\u2019d keep looking. He might know Yulin.' },
    { when: 'scene:c2_guin_1 !profile:mandy', text: '"A few Yulins." Mandy\u2019s from Sichuan, but where? Her profile still opens even though she blocked me: tap her name at the top of our chat.' },
    { when: '!scene:c2_genny_1', text: 'Genny. I want to ask her about "my person".' },
    { when: 'reveal:s-hist-eraser-forum !seen:s-hist-eraser-forum', text: 'What I found about the eraser is in my browser.' },
    { when: 'reveal:s-hist-eraser-shop !seen:s-hist-eraser-shop', text: 'The shop that sells the eraser. It\u2019s in my browser.' },
    { when: 'scene:c2_eraser_fear !scene:c2_guin_2', text: 'Guin is still up. She\u2019ll know how people talk about these things.' },
    { when: 'reveal:s-hist-yifan !seen:s-hist-yifan', text: 'I searched the code. It\u2019s in my browser.' },
    { when: 'scene:c2_money_after !scene:c2_march', text: 'Lao Rong was on Carl\u2019s Moments, back in March. Which night? Tap his name at the top of our chat.' },
    { when: 'reveal:s-hist-court !seen:s-hist-court', text: 'Her dad\u2019s record is in my browser.' },
    { when: '!solved:q2-yulin', text: 'Which Yulin? Mandy\u2019s profile, the search I did myself, Daisy asking whether Chengdu is cold.' },
    { when: 'reveal:s-hist-eraser-forum !solved:q2-eraser', text: 'The white eraser: the forum, and the shop.' },
    { when: 'reveal:s-hist-yifan !solved:q2-tips', text: 'How did she get into QLXS and the betting? The code I searched.' },
    { when: 'scene:c2_march !solved:q2-chance', text: 'A chance meeting? Carl\u2019s post from Lao Rong, thirty-six minutes after her message.' },
    { when: 'reveal:s-hist-court !solved:q2-flat', text: 'Why sell the flat? Her dad\u2019s record.' },
    { when: 'scene:c2_carl_after !solved:q2-paid', text: 'Who paid for the erasers? The line I kept from Carl\u2019s message, or what he said after it.' },
    { when: 'scene:c2_guin_sail !scene:c2_rain', text: 'Guin says she fell asleep on the sofa. Her Moments might say otherwise.' },
    { when: '!scene:c2_carl_2', text: 'Carl\u2019s mate is still asking around. And I still have questions on the board.' },
    { when: '!scene:c2_final', text: 'Nothing to do now but wait.' }
  ],

  dictionary: [
    { term: '玉林路', reading: 'Yùlín Lù', lang: 'Place', gloss: 'Yulin Road, Chengdu: the heart of the Yulin neighbourhood, known for little bars and noodle shops' },
    { term: '武侯区', reading: 'Wǔhóu Qū', lang: 'Place', gloss: 'Wuhou District, Chengdu' },
    { term: '榆林', reading: 'Yúlín', lang: 'Place', gloss: 'Yulin with a different first character: a city in Shaanxi, in the north' },
    { term: '广西', reading: 'Guǎngxī', lang: 'Place', gloss: 'Guangxi, the region west of Guangdong. Its Yulin is a city of millions.' },
    { term: '一室一厅', reading: 'yí shì yì tīng', lang: 'Mandarin', gloss: 'one bedroom and one living room' },
    { term: '中介', reading: 'zhōng jiè', lang: 'Mandarin', gloss: 'an agent, especially a letting agent' },
    { term: '兄弟', reading: 'xiōng di', lang: 'Mandarin', gloss: '"brother": a close male friend, a mate' },
    { term: '躲债', reading: 'duǒ zhài', lang: 'Mandarin', gloss: 'to hide from the people you owe money' },
    { term: '迷药', reading: 'mí yào', lang: 'Mandarin', gloss: 'a drug that knocks someone out or leaves them confused, often slipped into a drink' },
    { term: '断片', reading: 'duàn piàn', lang: 'Mandarin', gloss: 'to black out: to remember nothing afterwards' },
    { term: '懂的都懂', reading: 'dǒng de dōu dǒng', lang: 'Mandarin', gloss: '"those who know, know": written when the real word would get a post taken down' },
    { term: '蹦迪', reading: 'bèng dí', lang: 'Mandarin', gloss: 'to go clubbing' },
    { term: '消しゴム', reading: 'keshigomu', lang: 'Japanese', gloss: 'eraser, rubber' },
    { term: '消える', reading: 'kieru', lang: 'Japanese', gloss: 'to vanish, to disappear' },
    { term: '一帆风顺', reading: 'yì fān fēng shùn', lang: 'Mandarin', gloss: '"smooth sailing" (literally "one sail, a fair wind"). 一帆, "one sail", is a common name online.' },
    { term: '内参', reading: 'nèi cān', lang: 'Mandarin', gloss: '"internal reference": tips sold as inside information' },
    { term: '爆仓', reading: 'bào cāng', lang: 'Mandarin', gloss: 'to be wiped out when a broker closes a margin account' },
    { term: '姐', reading: 'jiě', lang: 'Mandarin', gloss: 'older sister; also a respectful way to address an older woman, as in "S姐", "Sister S"' },
    { term: '嘴巴紧', reading: 'zuǐ ba jǐn', lang: 'Mandarin', gloss: 'tight-lipped: to keep your mouth shut' },
    { term: '发错了', reading: 'fā cuò le', lang: 'Mandarin', gloss: '"sent it to the wrong person"' },
    { term: '担保', reading: 'dān bǎo', lang: 'Mandarin', gloss: 'to guarantee someone else\u2019s loan, or to sponsor someone\u2019s visa: either way, if it goes wrong, it\u2019s on you' },
    { term: '保证人', reading: 'bǎo zhèng rén', lang: 'Mandarin', gloss: 'a guarantor' },
    { term: '被执行人', reading: 'bèi zhí xíng rén', lang: 'Mandarin', gloss: 'a person a court is enforcing a judgment against' },
    { term: '保证合同纠纷', reading: 'bǎo zhèng hé tong jiū fēn', lang: 'Mandarin', gloss: 'a dispute over a guarantee contract' },
    { term: '限制高消费', reading: 'xiàn zhì gāo xiāo fèi', lang: 'Mandarin', gloss: '"restricted from high spending": a court order that bars a debtor from flying, luxury travel and big purchases' },
    { term: '双十二', reading: 'shuāng shí\u2019èr', lang: 'Mandarin', gloss: '"Double Twelve": the online shopping festival on 12 December' }
  ],

  evidence: {
    'carl-dd': { label: 'Carl calls her 黛黛, the name only her family uses', tr: 'Don\u2019t worry too much. 黛黛 will be fine.' },
    'carl-sure': { label: 'Carl: "Yulin\u2019s definitely the one in Guangxi"', tr: 'She doesn\u2019t know anyone in Chengdu. Yulin\u2019s definitely the one in Guangxi.' },
    'genny-cake': { label: 'Genny on the 12 November cake: "lol yes. the lopsided one"' },
    'carl-wrong-chat': { label: 'Carl recalled a message about Mandy and money: "wrong chat, bro"', tr: 'Wrong chat, bro. It was meant for a group. Never mind.' }
  },

  triggers: [
    { when: 'scene:c2_guin_1', delay: 25, do: 'run c2_genny_1' },
    { when: 'scene:c2_guin_1 profile:mandy', delay: 2, do: 'run c2_mandy_profile' },
    { when: 'scene:c2_carl_1 scene:c2_mandy_profile scene:c2_genny_1', delay: 6, do: 'clock 2026-12-05 01:30; card Saturday 5 December, 01:30 | Sandy can\u2019t sleep.; run c2_eraser' },
    { when: 'seen:s-hist-eraser-forum seen:s-hist-eraser-shop', delay: 2, do: 'run c2_eraser_fear' },
    { when: 'scene:c2_eraser_fear', delay: 4, do: 'run c2_guin_2' },
    { when: 'scene:c2_guin_2', delay: 5, do: 'clock 2026-12-05 11:15; card Saturday 5 December, 11:15 | Everyone asks where Daisy is. Sandy asks where her money went.; run c2_money' },
    { when: 'seen:s-hist-yifan', delay: 2, do: 'run c2_money_after' },
    { when: 'scene:c2_money_after moments:carl', delay: 1.5, do: 'run c2_march' },
    { when: 'scene:c2_march', delay: 6, do: 'clock 2026-12-06 20:02; card Sunday 6 December, 20:02 | Sandy can\u2019t leave the sailboat alone.; run c2_guin_sail' },
    { when: 'scene:c2_guin_sail seen:m-guin-rain', delay: 2, do: 'run c2_rain' },
    { when: 'scene:c2_guin_sail', delay: 8, do: 'clock 2026-12-07 12:40; card Monday 7 December, 12:40 | Lunch at her desk. Sandy looks up Daisy\u2019s father.; run c2_lins' },
    { when: 'seen:s-hist-court', delay: 2, do: 'run c2_lins_after' },
    { when: 'scene:c2_lins_after', delay: 8, do: 'clock 2026-12-07 14:05; run c2_carl_2' },
    { when: 'scene:c2_carl_2', delay: 20, do: 'run c2_carl_slip' },
    { when: 'once-gone:ro2', delay: 1.5, do: 'run c2_carl_after' },
    { when: 'solved:ch2 scene:c2_carl_after', delay: 4, do: 'clock 2026-12-10 23:20; card Thursday 10 December, 23:20 | Sandy\u2019s flight to Tokyo leaves tomorrow at 16:40.; reveal s-mail-checkin; run c2_tokyo' },
    { when: 'scene:c2_tokyo', delay: 5, do: 'clock 2026-12-12 07:40; card Saturday 12 December, 07:40 | In Tokyo, it\u2019s twenty to five.; run c2_final' }
  ],

  script: `
# ---------- Friday morning: the iPad is dark ----------
=== c2_open
# Sandy opened Mandy's profile in Chapter 1 to add her; this chapter wants her to look at it again
! unset profile:mandy
~ Friday. The iPad still says it's signed out. Whatever Daisy does now, I won't see it.
~ What I have: my phone, what I pinned, and her last search. 玉林 租房. A flat to rent in Yulin.
~ The dictionary says Yulin is a city in Guangxi, so I searched it myself before work.
! reveal s-hist-yulin-gx
! run c2_guin_1
! run c2_carl_1

# ---------- Guin ----------
=== c2_guin_1 @guin
? Guin, the iPad signed itself out last night. Right after her last search.
? Someone signed Daisy's iPad out last night. I think they know I was watching.
guin: Oh no! What was the last thing on it?
? 玉林 租房. A flat to rent in Yulin. The dictionary says it's in Guangxi.
guin: There are a few Yulins, you know. Don't let the dictionary decide for you!
guin: Two different characters, even: 玉林 and 榆林. And the name turns up as a neighbourhood in more than one city.
~ More than one Yulin.
? Can you ask Carl to look into it? {set cg_carl}
? I'll work it out. Thank you. {set cg_self}
guin: He's already on it, apparently! He messaged me before I was even up. {if cg_carl}
guin: I know you will! {if cg_self}
guin: One thing. My sister's in Guangzhou too, and she says I should stop playing detective.
? Your sister?
? Does she know something?
guin: She's older, and frightfully bossy, and she thinks none of this is any of my business.
guin: She's probably right. I'm still going to help you, though!
~ Mandy's from Sichuan, the bar said. Where in Sichuan?

# ---------- Carl ----------
=== c2_carl_1 @carl
? Carl, the last thing Daisy searched was 玉林 租房. A flat to rent in Yulin.
? Carl, does Yulin mean anything to you? She was looking for a flat there.
# REVIEW: Carl's Mandarin with Cantonese and English slang: does it sound like a young man raised in Guangzhou? Would he call Daisy 黛黛?
carl: 玉林？广西那个？ {tr Yulin? The one in Guangxi?}
carl: 巧了，我有个兄弟就在玉林 {tr What luck, I've got a mate right there in Yulin.}
carl: 我让他去中介那边问问 {tr I'll get him to ask round the letting agents.}
carl: 你别太担心，黛黛应该没事的 {pin carl-dd} {tr Don't worry too much. 黛黛 will be fine.}
~ 黛黛. Only her family calls her that.
? 黛黛? Where did you hear that name? {set cd_ask}
? [Let it go.]
carl: 啊？你们不都这么叫她吗 {if cd_ask} {tr Huh? Isn't that what you all call her?}
carl: 有消息我告诉你 bro {tr I'll tell you if I hear anything, bro.}

=== c2_mandy_profile
~ Mandy's profile still opens, even though she's blocked me. Just not her Moments.
~ Region: Chengdu, Sichuan.
~ "There are a few Yulins."
! reveal s-hist-yulin-cd
~ There's a Yulin in Chengdu. Not a city: a neighbourhood. Little bars and noodle shops.
~ Mandy's city. Daisy's search didn't say which Yulin. She didn't need to.

# ---------- "Genny" ----------
=== c2_genny_1 @genny
~ "My person." Daisy locked that note with the date on Genny's cake. I want to hear Genny's side of it.
? [Call Genny.]
sandy: {call declined}
genny: can't talk. text {wait 6}
~ She used to send voice messages for everything. Now it's text or nothing.
? Daisy locked a note with your birthday. She called you "my person".
? Daisy's note says "my person". The code was 12 November. Your birthday.
genny: she called me that? lol {wait 5}
? Do you remember the cake she made you that year?
genny: lol yes. the lopsided one. way too much frosting {pin genny-cake}
genny: she made me blow the candles out twice for the photo
~ Lopsided? It's the neatest cake I've ever seen. Five candles, dead straight.
? Genny, was it really your birthday? {set gc_doubt}
? [Leave it.]
genny: what kind of question is that {if gc_doubt}
genny: gotta go. clinic

# ---------- Saturday, 01:30: the eraser ----------
=== c2_eraser
~ I can't stop thinking about the eraser. Two thousand eight hundred and eighty yuan for one. Then three.
~ So I looked it up.
! reveal s-hist-eraser-forum s-hist-eraser-shop
~ It's all in my browser now. I'm not sure I want to read it.

=== c2_eraser_fear
~ A drug, sold as stationery so the listings stay up.
~ One reply says it's for parties. Another says it's the kind someone slips into your drink, and you wake up remembering nothing.
~ On the 1st she searched what to do when someone threatens to share a private video. {if seen:hist-threat}
~ And Mandy wanted money from me, for the privilege of talking to her. {if scene:mandy_1}
~ What if Daisy wasn't buying it for herself? What if someone used it on her?

=== c2_guin_2 @guin
? Guin, are you up? I think I know what the white eraser is.
? Guin, sorry, it's late. Have you ever seen 白色橡皮 on a forum? The eraser.
guin: Still up! Subtitling a cooking channel, don't ask.
guin: I've seen it. It isn't stationery. {wait 6}
# REVIEW: Is Guin right about how people talk about drugs online (懂的都懂, 擦得干净，什么都不留)?
guin: People write 懂的都懂 when the real word would get the post taken down. And 擦得干净，什么都不留, "rubs out clean, leaves nothing behind": nobody sells an eraser like that.
? Someone was threatening her with a video. What if they used it on her? {set ge_fear}
? Do you think she's taking it herself? {set ge_take}
guin: Then that's a crime, and none of it is her fault. {if ge_fear}
guin: Maybe. Nobody buys three of anything for one night. {if ge_take}
guin: Either way, do be careful who you ask about this. There and here.
? When's Genny's birthday, by the way? {set gb_ask}
? [Say goodnight.]
guin: March! The third. Why? {if gb_ask}
? No reason. Something Daisy wrote. {if gb_ask}
~ March. Then whose cake was it? {if gb_ask}
guin: Get some sleep, Sandy. Night night!

# ---------- Saturday morning: following the money ----------
=== c2_money
~ Everyone keeps asking where Daisy is. Nobody's asking where her money went.
~ The QLXS thread she kept going back to had a pinned post: a tips group, and a code to join. YIFAN0318.
~ The betting app she opened on the 1st, at one in the morning her time, had a code filled in too. The same one. {if seen:hist-bet}
~ So I searched the code.
! reveal s-hist-yifan

=== c2_money_after
~ 一帆: "one sail". A little sailboat on every post.
~ The QLXS tips and the betting app, both live on 18 March. Three days after she "ran into someone".
~ Her bank wrote to her about the betting the very next week: four payments out of the tuition account. {if seen:d-mail-gamble}
~ And on 10 September, the day after her margin call, the same account was offering "one-to-one help" to people who'd been wiped out.
~ Somebody was feeding her this. Somebody who knew when she was down.
~ "Ran into someone." Lao Rong was on Carl's Moments, back in March. Which night was that?
! unset moments:carl

=== c2_march
~ There. Lao Rong's sign, posted at 17:50 on 15 March, London time.
~ Daisy messaged me at 17:14 the same evening: "ran into someone i haven't seen in years".
~ Thirty-six minutes. Carl was at Lao Rong the night Daisy ran into Mandy there.
~ The same Carl who had to ask a bartender who Mandy was.

# ---------- Sunday night: the sailboat ----------
=== c2_guin_sail @guin
~ Guin knows the internet. She subtitles half of it.
? [Send Guin the promoter's logo.]
sandy: {photo s-photo-sailboat}
? Guin, have you ever seen this logo? It's on the tips that got Daisy into QLXS, and on a betting app. Same code on both.
~ Delivered. Nothing.
! clock +219
guin: Sorry. Fell asleep on the sofa. {wait 4}
guin: No, I don't think so. Those promo accounts are everywhere.
guin: I wouldn't go poking at them, Sandy. Some of those people aren't very nice.
? Do you know who runs it? {set gs_who}
? OK. Sleep well.
guin: No. How would I? {if gs_who}
guin: Night.
~ Three and a half hours. Guin answers everything within a minute.
~ No exclamation marks. No "bless her". Just "night".

=== c2_rain
~ Guin's Moments, at 22:40: "Three days of rain. My sister says Guangzhou has been sunny all week."
~ Asleep on the sofa? She was posting about the weather while my message sat there.
~ "My sister says." So tonight, after I sent her the sailboat, she talked to her sister. Her sister in Guangzhou.

# ---------- Monday: the Lins ----------
=== c2_lins
~ Her dad's name was on the courier slip and on the car: 林国栋.
~ A family doesn't sell its flat, cut off its only daughter and take a car off the road in the same few months for no reason. I check people's paperwork for a living. So I looked him up.
! reveal s-hist-court

=== c2_lins_after
~ A guarantor. Somebody else's loan went bad, and her dad had signed for it. Three point eight six million yuan.
~ Filed on 8 July. Seven weeks later, her mum's email: sort out the tuition yourself, don't call again.
~ They sold the flat to pay it. They took the car off the road.
~ And her mum told everyone her daughter was doing a master's in Melbourne. {if seen:m-mum-nyc-2026}
~ He can't even fly. If they wanted to come and find her, he couldn't board a plane.
~ Money when she did well, nothing when she didn't, and a good face for the neighbours the whole time.
~ That's how Daisy treats people too. That's how she treated me.
~ And the messages Genny got from "Daisy's mum", in English: "Honestly, I think she wants to see you before she goes."
~ Her real mum writes to me in formal Chinese. "Honestly" is Daisy's word. She says it right before she tells you something that isn't true.

# ---------- Monday afternoon: Carl ----------
=== c2_carl_2 @carl
# REVIEW: Carl again (躲债, 猜的嘛 bro)
carl: bro 我兄弟在玉林问了一圈 {tr Bro, my mate's asked all round Yulin.}
carl: 中介都说没见过她 {tr The letting agents all say they've never seen her.}
? Carl, there's a Yulin in Chengdu too. Mandy's from Chengdu.
? What if she meant the Yulin in Chengdu?
carl: 成都？不会吧 {tr Chengdu? No way.}
carl: 她又不认识成都的人。玉林肯定是广西那个 {pin carl-sure} {tr She doesn't know anyone in Chengdu. Yulin's definitely the one in Guangxi.}
carl: 那边房子便宜，好多人跑过去躲债 {tr Flats are cheap there. Loads of people go there to get away from debts.}
~ He's very sure.
? How do you know who she knows? {set cc_push}
? [Leave it.]
carl: 猜的嘛 bro，别想太多 {if cc_push} {tr Just a guess, bro. Don't overthink it.}
carl: 我让兄弟再问问 {tr I'll get my mate to ask around again.}

=== c2_carl_slip @carl
# REVIEW: Carl's message meant for someone else
carl: Mandy要的那三个，钱转她了 | 叫她嘴巴紧点 | S姐说这礼拜就这样 {once ro2} {tr The three Mandy wanted: I've sent her the money. | Tell her to keep her mouth shut. | Sister S says that's it for this week.}

=== c2_carl_after @carl
~ Recalled. Whatever that was, it wasn't meant for me.
carl: 发错了 bro。群里的，别管哈 {pin carl-wrong-chat} {tr Wrong chat, bro. It was meant for a group. Never mind.}
~ I kept one line of it. {if pin:ro2.1|pin:ro2.2|pin:ro2.3}
~ I didn't keep a line of it. But I read it. {if !pin:ro2.1 !pin:ro2.2 !pin:ro2.3}
~ "The three Mandy wanted." Three erasers, on the 1st. Eight thousand six hundred and forty yuan.
~ Daisy is broke. Her trading account had 88 cents in it. {if seen:d-mail-kestrel-2}
~ And the bar says Mandy hasn't worked in years. So who's paying? And why is Carl the one sending the money?
~ "Sister S." Daisy writes S for me. Whoever this S is, it isn't me.
? What group, Carl? {set cs_ask}
? [Say nothing.]
carl: 生意群 bro 手机壳的 lol {if cs_ask} {tr A business group, bro. Phone cases, lol.}

# ---------- Thursday 10 December: the flight ----------
=== c2_tokyo @daisy
~ My flight to Tokyo leaves tomorrow at 16:40. Online check-in closes at 15:10.
~ The house is cancelled. Daisy isn't coming. She never was.
~ I could still go: a week in Tokyo on my own, on what's left of my savings. Or I could stay here and keep looking.
? Daisy, I'm still getting on that plane tomorrow. If you want to find me, I'll be in Tokyo {set tokyo_go}
? Daisy, I'm not going to Tokyo. I'm staying right here until I find you {set tokyo_stay}
~ Still no red exclamation mark. She's still letting me in.

# ---------- Saturday 12 December ----------
=== c2_final @daisy
~ Haneda. We landed an hour ago and I'm still in the queue for immigration, staring at our chat. {if tokyo_go}
~ The flight I didn't take landed an hour ago. I watched it on the tracker anyway. {if tokyo_stay}
sys: {wx pat} {wait 3}
~ "Daisy" patted me.
~ You pat someone by double-tapping their picture, and it's almost always by accident. Someone is holding her phone, looking at our chat.
? Daisy?? Are you there?
? I know someone's there. Please. Just one word
~ Nothing. Just that grey line, and my message under it.
! end
`
});

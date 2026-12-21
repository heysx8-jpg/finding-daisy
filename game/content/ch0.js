/* Finding Daisy · Chapter 0: Delivered
   All of this chapter's words live here. See docs/how-to-edit.md for the script format.
   Times are London time unless a photo says otherwise.
   Ids are internal and never shown; some keep their first-draft names (New York, Sydney, Shenzhen), because saves and the tests use them.
   Lines marked "# REVIEW" are Cantonese, Sichuanese or Chongqing for a native speaker to check. */
FD.chapter({
  id: 'ch0',
  kicker: 'Chapter 0',
  title: 'Delivered',
  when: 'Monday 30 November 2026, 21:47 · London',
  start: { clock: '2026-11-30 21:47', run: 'c0_open' },
  endText: 'Daisy left Melbourne on 22 November and went home to Guangzhou, by a ferry that never touched Hong Kong. She planned it, and she took Sandy\u2019s money with her. Nobody official is looking for her. Someone in Guangzhou wants Sandy to stop.',

  /* name is what Sandy saved them as; nick is the name they chose. Avatars are objects, never faces.
     moments: how far back friends can see their posts (3d, 1m, 6m or all). */
  people: {
    sandy: { name: 'Sandy', me: true, wxid: 'sandy_ldn', region: 'London, United Kingdom', regionZh: '英国 伦敦', avatar: 'brolly' },
    daisy: { name: 'Daisy', nick: '雏菊', wxid: 'chuju_1029', region: 'Melbourne, Australia', regionZh: '澳大利亚 墨尔本', sign: 'just a goldfish in a slightly bigger bowl', avatar: 'daisy', moments: '3d' },
    genny: { name: 'Genny', nick: 'genny', wxid: 'genny_pt', region: 'London, United Kingdom', regionZh: '英国 伦敦', sign: 'physio, not physics. no, i won\u2019t look at your back', avatar: 'kettlebell', moments: '6m' },
    guin: { name: 'Guin', nick: 'Guin', wxid: 'guin_says', region: 'Chongqing, China', regionZh: '中国 重庆', sign: 'Colour me delighted.', avatar: 'quote', moments: '6m' },
    josh: { name: 'Josh' },
    officer: { name: 'Officer' },
    unknown: { name: '+86 ··· ···· 2077', nick: '+86 ··· ···· 2077', region: 'Guangzhou, Guangdong', regionZh: '广东 广州', avatar: 'blank', moments: '3d' }
  },

  devices: [
    {
      id: 'ipad', name: 'Daisy\u2019s iPad', hidden: true,
      lock: {
        hint: 'Her birthday',
        codes: ['1029', '2910'],
        wrong: {
          '*': 'Not that. She uses her birthday for everything.',
          stuck: 'Her birthday. I wished her happy birthday in October: it\u2019s in our chat.'
        }
      },
      think: 'It\u2019s still signed in. Her wallpaper, her apps, and a little spinning wheel: it\u2019s syncing.'
    }
  ],

  threads: [
    {
      id: 'daisy', with: 'daisy', name: 'Daisy',
      history: `
daisy: home for a week!! mum's dragging me to a banquet tonight {at 2026-03-13 10:02}
daisy: wish me luck, i have to be the perfect daughter all night. you'd be so much better at it than me honestly
sandy: Good luck! Eat everything. Isn't it the middle of term? {at 2026-03-13 10:30}
daisy: week three. nothing happens in week three. you sound exactly like my dad. it's cute xx
daisy: ran into someone i haven't seen in years {at 2026-03-15 17:14} {pin daisy-ran-into}
daisy: tell you when i'm back
sandy: Who?? {at 2026-03-15 17:20}
daisy: no one you'd know babe. long story haha {at 2026-03-16 03:47}
daisy: tokyo. december. you and me. hear me out {at 2026-09-14 04:05}
daisy: i found a house in yanaka. old wooden one, tatami, a cat that comes with it
daisy: 12 to 19 dec. i fly in from melbourne, you fly in from london, we meet at the house
sandy: Are you serious? {at 2026-09-14 07:09}
sandy: What about your course?
daisy: it's summer break here, silly!! i've done the maths. we deserve this. well, you deserve it. you work so hard
sandy: Ok. Yes. Obviously yes {at 2026-09-14 07:40}
daisy: i'll book it. send me your half whenever xx
daisy: no pressure about the house btw!! {at 2026-10-08 23:10}
daisy: totally fine if it's tight for you right now. i can always ask someone else haha
sandy: Sent! £590 for my half of the house {at 2026-10-09 19:23}
sandy: Reference says tokyo house so you know it's not a mistake
daisy: you're the best. booked. it's real now {at 2026-10-10 02:51}
sandy: It's already the 29th where you are, so happy birthday from yesterday {at 2026-10-28 13:01}
sandy: How's Melbourne treating the birthday girl?
daisy: thank youuu {at 2026-10-29 10:14}
daisy: you're the only one who remembered on the actual day. everyone else is so busy, apparently
daisy: honestly uni is going so well. i'm killing it {pin daisy-killing-it}
daisy: everyone here is so smart and they actually like me haha. makes a nice change
sandy: Of course they do {at 2026-10-29 10:20}
daisy: proposal due soon so if i go quiet i'm drowning in readings
daisy: going off grid for a bit to finish the proposal {at 2026-11-21 11:30}
daisy: don't worry if i don't reply. i know you worry. it's sweet. tokyo soon xx {pin daisy-offgrid}
sandy: Good luck!! Drink water {at 2026-11-21 11:52}
sandy: How's the proposal going? {at 2026-11-23 20:05}
sandy: Hey, just checking in {at 2026-11-25 12:31}
sandy: {call noanswer} {at 2026-11-26 22:40}
sandy: I tried your Australian number too. It says it isn't in service?? {at 2026-11-26 22:48}
sandy: Two weeks till Tokyo!! Have you heard from Keiko? {at 2026-11-27 18:10}
sandy: I know you said off grid but you've never gone this long {at 2026-11-29 23:02}
sandy: Please just send a dot so I know you're ok
`
    },
    {
      id: 'genny', with: 'genny', name: 'Genny',
      history: `
genny: it's genny. daisy's friend. got your number off her {at 2024-10-12 18:03}
genny: surprise dinner for her birthday on the 29th. you in or not
sandy: Hi! Yes, of course {at 2024-10-12 18:10}
genny: k. the dumpling place on gerrard st she likes. 7pm
genny: table's under my name. told them it's a birthday so they'll bring out the long noodles. keep her busy till six forty-five. if i ask she'll smell it {voice 9}
sandy: On it
genny: she says her favorite color is yellow so yellow flowers. daisies obviously {at 2024-10-20 21:16}
sandy: "Favorite color". You're killing me haha {at 2024-10-20 21:30}
genny: my phone's set to US english. get over it {pin genny-us-english}
genny: she cried. good cry. thanks for coming i guess {at 2024-10-29 23:41}
sandy: She did. Thanks for organising it {at 2024-10-29 23:50}
`
    },
    { id: 'guin', with: 'guin', name: 'Guin', hidden: true },
    { id: 'call_uni', kind: 'call', name: 'University of the City of Melbourne', sub: 'Student Centre', hidden: true },
    { id: 'call_police', kind: 'call', name: 'Police non-emergency line', sub: 'Victoria, Australia', hidden: true },
    { id: 'unknown2077', with: 'unknown', name: '+86 ··· ···· 2077', hidden: true }
  ],

  mail: [
    {
      id: 's-mail-work', owner: 'sandy', from: 'Priya, Harbourline Immigration Solicitors', to: 'Sandy', date: '2026-11-30 17:58',
      subject: 'Tomorrow: the spouse visa file',
      body: `Hi Sandy,

Can you go through the relationship evidence for the spouse visa application before 10 tomorrow? Joint tenancy, bank statements, post to the same address, and the letters from friends.

The sponsor only just clears the £29,000 income requirement, so the caseworker will look hard at everything else.

Thanks!
Priya`,
      think: 'Spouse visas. I spend all day asking whether two people are really a couple.'
    },
    {
      id: 's-mail-transfer', owner: 'sandy', from: 'Linnet Bank', to: 'Sandy', date: '2026-10-09 19:22',
      subject: 'You sent £590.00',
      body: `Hi Sandy,

You sent £590.00 to DAISY LIN.

Reference: tokyo house
From: Current account ••3318
When: Friday 9 October 2026, 19:22

If you don't recognise this payment, call us straight away.

Linnet Bank`,
      think: 'My half of the house. I didn\u2019t even think twice.'
    },
    {
      id: 'd-mail-flight', owner: 'daisy', from: 'Pelican Pacific', to: 'LIN/DAISY MS', date: '2026-11-17 09:12',
      subject: 'Your itinerary has changed: KX7Q2D',
      body: `Booking reference: KX7Q2D
Passenger: LIN/DAISY MS

Cancelled
PP 21   Melbourne (MEL) to Tokyo (HND)
Saturday 12 December 2026, 09:05

New
PP 803   Melbourne (MEL) to Hong Kong (HKG)
Sunday 22 November 2026, 00:35
One way

Fare difference paid: A$212.40

Thank you for flying Pelican Pacific.`,
      think: 'Hong Kong. One way, just after midnight on the 22nd. She changed it on the 17th and never said a word.'
    },
    {
      id: 'd-mail-stay-cancel', owner: 'daisy', from: 'Lodgely', to: 'Daisy', date: '2026-11-17 10:03',
      subject: 'Your booking has been cancelled',
      body: `Hi Daisy,

Your booking for the wooden house in Yanaka (12–19 December) has been cancelled at your request.

Refund: ¥231,400 to card ending 4471. Refunds can take 5–10 business days.

We hope to see you again soon.
Lodgely`,
      think: 'Cancelled on the 17th. The refund went to her card. My half included.'
    },
    {
      id: 'd-mail-corvo', owner: 'daisy', from: 'Corvo Mobile', to: 'Daisy', date: '2026-11-22 02:05',
      subject: 'Your service has been disconnected',
      body: `Hi Daisy,

As requested, your service ending 7712 was disconnected on 22 November 2026.

Your final bill will be sent to this email address.

Thanks for being with Corvo Mobile.`,
      think: 'She cut the number herself, as soon as she landed.'
    },
    {
      id: 'd-mail-oiss', owner: 'daisy', from: 'International Student Services, University of the City of Melbourne', to: 'Daisy Lin', date: '2026-10-02 07:20',
      subject: 'Your enrolment has been cancelled',
      body: `Dear Daisy,

Because your fees for Semester 2, 2026 were not paid by the date in our notice of 3 September, your enrolment was cancelled on 2 October 2026.

As you hold a Student visa (subclass 500), we have cancelled your Confirmation of Enrolment (CoE) and reported this to the Department of Home Affairs, as the law requires. Your visa depends on you staying enrolled (condition 8202), and the Department may now cancel it.

You generally have 28 days to enrol with another provider, apply for a different visa, or make arrangements to leave Australia. Please contact us urgently.

Please do not reply to this email.

International Student Services
University of the City of Melbourne`,
      think: 'Cancelled on 2 October, and her visa reported. Whatever she was doing in Melbourne, it wasn\u2019t studying.'
    },
    {
      id: 'd-mail-bursar', owner: 'daisy', from: 'Student Fees, University of the City of Melbourne', to: 'Daisy Lin', date: '2026-09-03 09:10',
      subject: 'Notice of intention to cancel your enrolment: unpaid fees (Semester 2, 2026)',
      body: `Dear Daisy,

Our records show that your Semester 2, 2026 tuition fees of A$24,960.00 were due on 31 July 2026 and have not been paid.

If the full amount is not received by 2 October 2026, we intend to cancel your enrolment. Because you are an international student, this will also affect your Confirmation of Enrolment and your student visa.

If you are experiencing financial hardship, or wish to appeal, contact Student Services before 2 October.

Student Fees
University of the City of Melbourne`,
      think: 'A warning on 3 September. Cancelled a month later. On 29 October she told me she was killing it.'
    },
    {
      id: 'd-mail-kestrel', owner: 'daisy', from: 'Kestrel Trade', to: 'Daisy Lin', date: '2026-09-09 15:41',
      subject: 'Margin call: action required by 11 September',
      body: `Daisy,

Your account (••2291) has fallen below its maintenance requirement.

Margin call: A$6,804.12
Due: 11 September 2026
Largest position: QLXS (Quelix Systems Inc.)

If the call is not met, we may sell securities in your account without further notice.

Kestrel Trade`,
      think: 'A margin call. She borrowed money to buy more of whatever QLXS is.'
    },
    {
      id: 'd-mail-gamble', owner: 'daisy', from: 'Bowline Bank', to: 'Daisy Lin', date: '2026-03-25 08:30',
      subject: 'We noticed some payments from your savings',
      body: `Hi Daisy,

We noticed four payments this week from your savings account, TUITION – DO NOT TOUCH (••6610), to TIDEWATER EXCH. This business may offer gambling services.

19 March   A$1,500.00
21 March   A$2,000.00
22 March   A$2,500.00
24 March   A$4,000.00

If you made these payments, you don't need to do anything. If you'd like to stop payments like these, you can turn on our gambling block in the app at any time.

Bowline Bank`,
      think: 'Ten thousand dollars in a week, out of her tuition. The week after she went home for that banquet.'
    },
    {
      id: 'd-mail-mum', owner: 'daisy', from: '妈妈', to: '黛黛', date: '2026-08-28 16:36',
      subject: '(no subject)',
      body: `黛黛：

学费的事你自己想办法。爸爸的意思你也知道。家里的事你不要再管，也不要再打电话来。

你好自为之。

妈`,
      tr: `Daisy,

Sort out the tuition yourself. You know what your father thinks. Stay out of family matters, and don't call again.

You're on your own now.

Mum`,
      think: '好自为之. "Look after yourself." No mother means it kindly. It means: we\u2019re done with you.'
    },
    {
      id: 'd-mail-stay', owner: 'daisy', from: 'Lodgely', to: 'Daisy', date: '2026-10-10 02:47',
      subject: 'Booking confirmed: wooden house in Yanaka, 12–19 Dec',
      body: `Hi Daisy,

You're going to Tokyo!

Wooden house in Yanaka, hosted by Keiko
Check-in: Saturday 12 December 2026, 15:00
Check-out: Saturday 19 December 2026, 11:00
Guests: 2
Total: ¥231,400, paid with card ending 4471

A note from Keiko: "Mochi the cat visits most afternoons. Please do not feed him, whatever he tells you."`,
      think: 'She booked it the same night I paid her.'
    },
    {
      id: 'd-mail-bank', owner: 'daisy', from: 'Bowline Bank', to: 'Daisy Lin', date: '2026-06-03 14:18',
      subject: 'Your transfer is complete',
      body: `Hi Daisy,

Your transfer is complete.

From: TUITION – DO NOT TOUCH (Savings ••6610)
To: Kestrel Trade (••2291)
Amount: A$31,200.00
Date: 3 June 2026

Didn't make this transfer? Call us straight away on the number on the back of your card.

Bowline Bank`,
      think: '"Tuition: do not touch." She named the account herself. Then she touched it.'
    },
    {
      id: 'd-mail-courier', owner: 'daisy', from: 'Kite Express', to: 'Daisy', date: '2024-08-12 08:40',
      subject: 'Delivered: your parcel to Guangzhou',
      body: `Your parcel KE 3390 1852 CN has been delivered.

Recipient: 林国栋
Address: 广东省广州市天河区银杏苑7栋2101
Signed for by: 林国栋

Thank you for choosing Kite Express.`,
      tr: 'Recipient: Lin Guodong, her dad. Address: Flat 2101, Building 7, Ginkgo Court, Tianhe District, Guangzhou, Guangdong.',
      think: 'Her parents\u2019 flat in Guangzhou. Her dad signed for it himself.'
    }
  ],

  history: [
    { id: 'hist-police', at: '2026-11-21 09:40', title: 'can police look for an adult who left australia voluntarily', site: 'Wayfinder Search', think: 'She was checking whether anyone could come after her.' },
    { id: 'hist-sevis', at: '2026-11-21 09:52', title: 'coe cancelled student visa can i still fly out of australia', site: 'Wayfinder Search' },
    { id: 'hist-cancel-number', at: '2026-11-22 00:05', title: 'Cancel your service', site: 'Corvo Mobile: My account', think: 'Cancelled at five past midnight, my time. She\u2019d just landed in Hong Kong.' },
    {
      id: 'hist-skypier', at: '2026-11-22 00:31', title: 'Airport ferry to Shekou (Shenzhen): timetable and tickets', site: 'Pearl Delta Ferries',
      page: `Hong Kong International Airport to Shekou Port
First sailing 09:00. Journey about 30 minutes.
Transferring straight from your flight? You don't need to pass through Hong Kong immigration.`,
      think: 'The airport ferry to Shekou. Straight off the plane and over the border, without ever setting foot in Hong Kong.'
    },
    { id: 'hist-taxi-futian', at: '2026-11-22 01:40', title: '蛇口港 到 广州天河 怎么走', tr: 'Shekou Port to Tianhe, Guangzhou: how do I get there?', site: 'Wayfinder Search', think: 'Tianhe, in Guangzhou. That\u2019s where her parents live.' },
    {
      id: 'hist-qlxs-1', at: '2026-11-22 14:22', title: 'QLXS stock price', site: 'Wayfinder Finance',
      page: `Quelix Systems Inc. (QLXS)
4.12 USD   −0.73 (−15.05%) at Friday's close
6 months: −61.4%`
    },
    {
      id: 'hist-qlxs-forum', at: '2026-11-22 14:30', title: 'QLXS: is it over? (bagholders thread)', site: 'Tickerboard',
      page: `QLXS: is it over? (bagholders thread)
1,204 replies

Pinned: Quantum chips are the next ten-bagger. Daily tips in our group: join with code YIFAN0318

Latest: bought more at 4.12. averaging down. it's quantum, it HAS to come back`
    },
    {
      id: 'hist-eraser', at: '2026-11-23 16:05', title: '日本代购 KIERU 白色橡皮 1块', tr: 'Japan buying service: KIERU white eraser, 1 piece', site: 'Pebble Market', loose: true,
      page: `日本代购 · KIERU 白色橡皮 · 1块
¥2,880
大阪直邮 · 同城面交
擦得干净，什么都不留。懂的来`,
      pageTr: `Japan buying service · KIERU white eraser · 1 piece
¥2,880
Posted direct from Osaka · Collect in person, same city
Rubs out clean, leaves nothing behind. If you know, you know.`,
      think: 'Two thousand eight hundred and eighty yuan, for one eraser. Posted from Osaka, but collect in person, same city?'
    },
    { id: 'hist-partner-visa', at: '2026-11-25 04:40', title: 'uk spouse visa sponsor how long do you have to stay married', site: 'Wayfinder Search', think: 'A spouse visa. Daisy has settled status here, so she could sponsor someone. But she isn\u2019t with anyone. Is she?' },
    { id: 'hist-chengdu', at: '2026-11-27 11:10', title: '成都 冬天 冷吗', tr: 'Is Chengdu cold in winter?', site: 'Wayfinder Search', think: 'Chengdu? Why would she care about Chengdu?' },
    { id: 'hist-loves', at: '2026-11-27 15:30', title: 'how do you know if she really loves you', site: 'Wayfinder Search', think: 'Oh, Daisy.' },
    { id: 'hist-refund', at: '2026-11-29 00:48', title: 'lodgely refund how long does it take', site: 'Wayfinder Search', think: 'Still waiting on the refund. My refund.' }
  ],

  photos: [
    { id: 'd-photo-cheungfun', owner: 'daisy', src: 'art/cheungfun.svg', taken: '2026-11-23 22:41', tz: 'UTC+8', place: 'Tianhe District, Guangzhou', caption: '', alt: 'A plate of rice-noodle rolls on a steel table at a late-night stall.', think: 'Cheung fun, at 22:41 on the 23rd, in Tianhe. Two days after she "went off grid".' },
    { id: 'd-photo-chart', owner: 'daisy', src: 'art/chart.svg', taken: '2026-11-23 23:14', tz: 'UTC+8', place: '', screenshot: true, caption: '', alt: 'A screenshot of a stock chart: QLXS over six months, down 61.4 per cent.', think: 'A stock chart. Minus 61.4 per cent. So that\u2019s where the tuition went.' },
    { id: 'd-photo-nyc', owner: 'daisy', src: 'art/melbourne-window.svg', taken: '2025-07-20 07:48', tz: 'UTC+10', place: 'Melbourne', caption: 'new city new me', alt: 'A rainy early morning through a window: a river, and a line of towers beyond it.', think: 'Her first morning in Melbourne. She sent me this one too.' },
    { id: 'd-photo-grad', owner: 'daisy', src: 'art/grad.svg', taken: '2022-07-15 11:03', tz: 'UTC+1', place: 'Bloomsbury, London', caption: 'we did it!!', alt: 'Two graduates in gowns and caps, seen from behind, arm in arm under a plane tree in front of a pale stone portico. One cap has a small daisy tucked into it.', think: 'Graduation. She made us wait under the plane tree until the light was right. The daisy on her cap was my idea.' },
    { id: 'd-photo-cake', owner: 'daisy', src: 'art/cake.svg', taken: '2019-11-12 20:12', tz: 'UTC+0', place: 'Camden, London', caption: 'happy birthday to my person', alt: 'A home-made birthday cake on a table at night, fairy lights behind. Pink icing reads "Happy Birthday Gen!" and, below it, 12.11. Five slim candles are lit.', think: 'Gen. Genny\u2019s birthday cake, then: 12 November. Daisy baked it herself, in her first term in London.' },
    { id: 'd-photo-beach', owner: 'daisy', src: 'art/river.svg', taken: '2019-07-13 19:26', tz: 'UTC+8', place: 'Pearl River, Tianhe District, Guangzhou', caption: 'w/ miss sichuan', alt: 'Two ice creams raised in a toast by a river at dusk, a tall lit tower on the far bank. Daisy\u2019s hand wears her thin daisy ring; the other wrist has a small chilli tattoo.', think: '"Miss Sichuan." Daisy\u2019s ex, back in Guangzhou, much older than her. Daisy has known her since school and has never once told me her real name. That\u2019s her wrist, with the chilli tattoo.' }
  ],

  notes: [
    {
      id: 's-note-tokyo', owner: 'sandy', title: 'Tokyo', edited: '2026-11-20 21:14',
      body: `12–19 December

- Flight: Heathrow to Haneda, Friday 11th, 16:40. Lands Saturday 15:40. Booked.
- House in Yanaka: paid Daisy £590 for my half (9 Oct).
- Change some yen.
- Ask D whether the house has a washing machine.
- Knife street: present for Mum.`
    },
    {
      id: 's-note-looking', owner: 'sandy', title: 'Who is looking for Daisy?', edited: '2026-11-30 23:29', hidden: true,
      body: `- Her uni: won't even say whether she's a student. But her account's closed, and her own mail says the rest: warned on 3 September, enrolment cancelled on 2 October, visa reported.
- The police in Melbourne: no. "An adult who left of her own accord."
- Her parents: ?
- Genny: says no. Knows things she shouldn't.
- Me.`
    },
    {
      id: 'd-note-before', owner: 'daisy', title: 'before', edited: '2026-11-21 10:02',
      lock: {
        hint: 'my person',
        codes: ['1211', '1112'],
        wrong: {
          '1029': 'That\u2019s her own birthday. "My person" isn\u2019t Daisy.',
          '2910': 'That\u2019s her own birthday. "My person" isn\u2019t Daisy.',
          '*': 'Not that. "My person." Who did Daisy call her person?',
          stuck: '"My person." One of her photos says that, word for word: a birthday cake.'
        }
      },
      body: `things to do before

[x] sell the camera and the good bag
[x] move tuition to kestrel
[x] change MEL–HND to HKG, one way
[x] cancel the yanaka house, refund to my card. S still thinks we're doing tokyo. tell her later
[ ] tell S i'm going off grid
[ ] cancel the AU number AFTER landing
[ ] don't tell G. G will know anyway
[ ] M says she'll meet me at the station`,
      think: 'A list. She planned every step, and I was one of the steps.'
    },
    {
      id: 'd-note-tokyo', owner: 'daisy', title: 'TOKYO w/ S', edited: '2026-10-10 03:02',
      body: `12–19 dec

[x] house in yanaka (keiko + mochi the cat)
[x] S paid her half
[ ] onsen day trip?
[ ] knife street, S wants one for her mum
[ ] matching yukata photos, non negotiable`,
      think: 'She was excited. In October she was actually excited.'
    },
    {
      id: 'd-note-proposal', owner: 'daisy', title: 'proposal: why we stay', edited: '2026-05-11 07:20',
      body: `working title: "why we stay: intermittent reward in close relationships"

RQ: why do people stay with partners who are unreliable?
- intermittent reinforcement: the slot machine model of love
- you never know when the good version will show up, so you keep pulling
- trauma bonding (lit review!!)

TODO: email supervisor about the ethics form`,
      think: 'Last edited in May. So much for drowning in readings.'
    }
  ],

  /* Moments: Sandy sees a post only if its author is her friend, it falls inside the author's window,
     and only the likes and comments of people who are her friends too. "at" is London time. */
  moments: [
    {
      id: 'm-genny-kimberley', who: 'genny', at: '2026-09-20 19:40',
      text: 'off to the kimberley tomorrow. 12 weeks of placement at a remote clinic. no signal, so don\u2019t bother. back in december',
      photos: [{ src: 'art/kimberley.svg', alt: 'A packed duffel bag and a pair of work boots on a bedroom floor in lamplight. A lanyard with a blank ID card lies across the bag, and a boarding pass for Broome is tucked under one strap.' }],
      likes: ['guin'],
      comments: [{ who: 'guin', text: 'Go and be brilliant, you absolute star! I\u2019ll keep the basil alive, I promise.' }],
      think: 'The Kimberley. So that\u2019s where she\u2019s been since September.'
    },
    {
      id: 'm-genny-shift', who: 'genny', at: '2026-07-18 07:55',
      text: 'ward placement, week six. if one more patient asks if i do massages i\u2019m walking out. home. bed. don\u2019t call',
      likes: ['guin']
    },
    {
      id: 'm-guin-hotpot', who: 'guin', at: '2026-11-28 20:15', place: 'Chinatown, London',
      text: 'Proper Chongqing hotpot in Chinatown at last! Numbing, not just hot. Just look at the colour of that broth. Heavenly!',
      photos: [{ src: 'art/hotpot.svg', alt: 'A split hotpot bubbling on a table, seen from above: one side dark red with chillies and peppercorns, the other a pale broth. Chopsticks rest on a small dish beside plates of sliced vegetables.' }],
      likes: ['genny']
    },
    {
      id: 'm-guin-kettles', who: 'guin', at: '2026-11-10 23:30',
      text: 'Subtitled forty minutes of a man reviewing kettles today. Utterly delightful. Ask me anything about kettles!'
    }
  ],

  questions: [
    {
      id: 'q0-ny', q: 'Is Daisy in Melbourne?',
      options: ['Yes. She\u2019s just busy with her master\u2019s.', 'No. She has left Australia.', 'I can\u2019t tell yet.'],
      answer: 1,
      proof: ['d-mail-flight', 'd-photo-cheungfun', 'hist-skypier', 'hist-taxi-futian'],
      wrongs: { 0: 'She isn\u2019t even enrolled. Whatever is keeping her busy, it isn\u2019t the master\u2019s.', 2: 'I can tell. I just don\u2019t want to.' },
      weak: 'That\u2019s strange, but it doesn\u2019t show where she is.',
      right: 'She flew out of Melbourne just after midnight on 22 November, two hours after telling me she was going off grid.'
    },
    {
      id: 'q0-where', q: 'Where did she go?',
      options: ['Tokyo', 'Hong Kong', 'Shenzhen', 'Guangzhou', 'Chengdu'],
      answer: 3,
      proof: ['d-photo-cheungfun', 'hist-taxi-futian'],
      wrongs: { 0: 'Tokyo was the story she told me. Her ticket says otherwise.', 1: 'She landed in Hong Kong. She didn\u2019t stay there.', 2: 'The ferry went to Shekou, in Shenzhen. She didn\u2019t stop there.', 4: 'Chengdu keeps coming up, but nothing puts her there. Not yet.' },
      weak: 'That shows the way she went. It doesn\u2019t show where she ended up.',
      right: 'Guangzhou. She landed in Hong Kong, took the ferry over the border, then went up to Tianhe. Home, or what used to be home.'
    },
    {
      id: 'q0-plan', q: 'Did she plan to disappear?',
      options: ['No. Something happened to her.', 'Yes. She planned it.'],
      answer: 1,
      proof: ['d-note-before', 'd-mail-stay-cancel'],
      wrongs: { 0: 'Something may have happened since. But leaving wasn\u2019t an accident.' },
      weak: 'That\u2019s odd, but it could still have been a sudden decision.',
      right: 'She had a list. Move the money, change the ticket, cancel the house, tell me she was going off grid. I was on the list.'
    }
  ],

  hints: [
    { when: '!scene:c0_open', text: 'Daisy\u2019s chat. Nine days, no reply. I should open it.' },
    { when: '!scene:genny_3', text: 'Genny might know something. She\u2019s in my chats.' },
    { when: '!reveal:ipad', text: 'Guin asked me something. I should answer her.' },
    { when: '!unlocked:ipad', text: 'The iPad\u2019s passcode is her birthday. I wished her happy birthday in October: it\u2019s in our chat.' },
    { when: '!seen:d-mail-flight', text: 'Her mail. Did the airline write to her about Tokyo?' },
    { when: '!seen:d-mail-oiss', text: 'Her uni must have written to her. Something official, in October.' },
    { when: '!scene:call_police', text: 'Somebody official must be looking for her. Guin will know who to call.' },
    { when: '!solved:q0-ny', text: 'The case board. I pin what proves it (the yellow Pin, or press and hold a message), then choose it as evidence.' },
    { when: '!solved:q0-where', text: 'Where did she go? Photos keep their time zone and place. Her browser history keeps her searches.' },
    { when: '!unlocked:d-note-before', text: 'Her locked note: "my person". One of her photos has that exact caption.' },
    { when: '!solved:q0-plan', text: 'Did she plan it? Her locked note. Or what happened to our house in Tokyo.' },
    { when: '!once-open:ro1', text: 'A friend request from someone I don\u2019t know: 关于黛黛, "about Daisy".' },
    { when: 'once-open:ro1', text: 'Whoever sent that wants me to stop.' }
  ],

  dictionary: [
    { term: '唔好', reading: 'm4 hou2', lang: 'Cantonese', gloss: 'don\u2019t (= 不要)' },
    { term: '搵', reading: 'wan2', lang: 'Cantonese', gloss: 'to look for (= 找)' },
    { term: '佢', reading: 'keoi5', lang: 'Cantonese', gloss: 'he, she (= 他, 她)' },
    { term: '冇事', reading: 'mou5 si6', lang: 'Cantonese', gloss: 'fine, nothing wrong (= 没事)' },
    { term: '喇', reading: 'laa3', lang: 'Cantonese', gloss: 'end-of-sentence particle: "now", "any more"' },
    { term: '莫得', reading: 'mó dé', lang: 'Sichuanese', gloss: 'not have, there isn\u2019t (= 没有)' },
    { term: '晓得不', reading: 'xiǎo dé bù', lang: 'Sichuanese', gloss: '"got it?", "understand?": a question tag, often a warning' },
    { term: '哪个', reading: 'lǎ gè', lang: 'Sichuanese', gloss: 'who (= 谁). In standard Chinese it means "which one".' },
    { term: '搞', reading: 'gǎo', lang: 'Mandarin', gloss: 'to do, to mess about with' },
    { term: '加油', reading: 'jiā yóu', lang: 'Mandarin', gloss: '"keep going", "you can do it" (literally "add oil")' },
    { term: '好自为之', reading: 'hǎo zì wéi zhī', lang: 'Mandarin', gloss: '"look after yourself": said to someone you have given up on' },
    { term: '黛黛', reading: 'Dài dai', lang: 'Mandarin', gloss: 'Daisy\u2019s family pet name, from her Chinese name 林黛' },
    { term: '肠粉', reading: 'coeng4 fan2', lang: 'Cantonese', gloss: 'cheung fun: steamed rice-noodle rolls, a Guangzhou breakfast and late-night staple' },
    { term: '橡皮', reading: 'xiàng pí', lang: 'Mandarin', gloss: 'eraser, rubber' },
    { term: '代购', reading: 'dài gòu', lang: 'Mandarin', gloss: 'a personal buying service: someone abroad buys goods and sends them home to the buyer' },
    { term: '同城面交', reading: 'tóng chéng miàn jiāo', lang: 'Mandarin', gloss: '"same city, hand over in person": no post, you meet the seller' },
    { term: '关于', reading: 'guān yú', lang: 'Mandarin', gloss: 'about, concerning' },
    { term: '广州', reading: 'Guǎngzhōu', lang: 'Place', gloss: 'Guangzhou, the capital of Guangdong province, where Cantonese is spoken' },
    { term: '天河', reading: 'Tiānhé', lang: 'Place', gloss: 'Tianhe, Guangzhou\u2019s newest central district' },
    { term: '深圳', reading: 'Shēnzhèn', lang: 'Place', gloss: 'Shenzhen, the city across the border from Hong Kong' },
    { term: '蛇口', reading: 'Shékǒu', lang: 'Place', gloss: 'Shekou, a port in Shenzhen with ferries to Hong Kong airport' },
    { term: '银杏苑', reading: 'Yínxìng Yuàn', lang: 'Place', gloss: 'Ginkgo Court, a housing estate in Tianhe' },
    { term: '成都', reading: 'Chéngdū', lang: 'Place', gloss: 'Chengdu, the capital of Sichuan province' },
    { term: '重庆', reading: 'Chóngqìng', lang: 'Place', gloss: 'Chongqing, the huge city next to Sichuan. Its dialect is close to Sichuanese.' }
  ],

  evidence: {
    'daisy-killing-it': { label: 'Daisy, 29 October: "honestly uni is going so well. i\u2019m killing it"' },
    'daisy-offgrid': { label: 'Daisy, 21 November: going off grid, "tokyo soon xx"' },
    'daisy-ran-into': { label: 'Daisy, 15 March, 17:14: "ran into someone i haven\u2019t seen in years"' },
    'genny-number': { label: 'Genny knew Daisy\u2019s number was dead' },
    'genny-tokyo': { label: 'Genny knew about Tokyo' },
    'genny-us-english': { label: 'Genny\u2019s phone is set to US English' },
    'uni-not-enrolled': { label: 'The uni let slip that her student account is closed' },
    'police-adult': { label: 'The police: an adult who left; no sign of a crime' }
  },

  triggers: [
    { when: 'scene:genny_3', delay: 6, do: 'reveal guin; run guin_1' },
    { when: 'reveal:ipad', delay: 2.5, do: 'thought Her passcode used to be her birthday. She never changes anything.' },
    { when: 'unlocked:ipad', delay: 3, do: 'thought Pin anything that matters. The case board on my phone is where I put it together.' },
    { when: 'seen:d-mail-oiss', delay: 2, do: 'run guin_uni' },
    { when: 'scene:call_police solved:ch0', delay: 4, do: 'clock 02:14; run c0_cliff' },
    { when: 'once-gone:ro1', delay: 1.5, do: 'run c0_after' }
  ],

  script: `
# ---------- Monday night: nine days of silence ----------
=== c0_open @daisy
~ Nine days. No reply.
~ No red exclamation mark when I send, so she hasn't blocked me. She just isn't answering.
~ She's gone quiet before. Never this long, and never two weeks before Tokyo.
? Daisy, I'm actually worried now. Please just call me
? [Put the phone down and think.]
-> c0_who

=== c0_who
~ Who would actually know where she is?
~ Genny. They were inseparable until last year. Whatever happened between them, Genny would know something.
! run genny_1

# ---------- Genny (really Guin's agent; Sandy doesn't know) ----------
=== genny_1 @genny
? Hi Genny, it's Sandy. Sorry, random one: have you heard from Daisy lately?
? Genny, it's Sandy. Daisy's been silent for nine days. Do you know where she is?
genny: no. why would i {wait 5}
genny: we don't talk
? She's not answering anyone. I'm worried. -> genny_2
? Sorry. I know things got weird between you two. -> genny_2b

=== genny_2 @genny
genny: she does this. goes quiet, then turns up like nothing happened. not my problem anymore
-> genny_3

=== genny_2b @genny
genny: weird. sure. call it that
-> genny_3

=== genny_3 @genny
genny: her number's dead, isn't it {pin genny-number}
~ How does Genny know that? They don't even talk.
? How do you know her number's dead?
? [Say nothing. Wait.]
genny: people talk {wait 4}
genny: and aren't you two doing tokyo in december anyway {pin genny-tokyo}
~ I never told Genny about Tokyo. I've barely told anyone.
? Who told you about Tokyo?
? If you hear anything, will you tell me?
genny: i'm not getting dragged into whatever this is
genny: don't message me about her again

# ---------- Guin, Genny's flatmate ----------
=== guin_1 @guin
sys: Hiya! I'm Genny's flatmate, Guin. {wx request}
? [Accept the friend request.]
sys: {wx added}
guin: Hiya Sandy! So sorry to barge in. Genny showed me your messages.
guin: She's not in a brilliant place about Daisy at the moment, bless her. Please don't take it personally!
guin: I'm a teeny bit worried too, though. Daisy hasn't posted a thing in weeks.
? Thanks, Guin. Did Genny tell you anything? {set g_ask}
? Sorry, how did you find me? {set g_number}
guin: Only that they haven't spoken since last year. She clams up completely if I ask! {if g_ask}
guin: From Genny's phone, I'm afraid. I really should have asked her first. Sorry! {if g_number}
guin: Can I ask something a bit odd? Did Daisy leave anything with you before she went to Melbourne?
~ The box. Daisy's box is still at the top of my wardrobe.
? She left a box with me. -> guin_box
? Why do you ask? -> guin_why

=== guin_why @guin
guin: Because people who plan to go quiet leave things with the people they trust.
guin: And Daisy trusts you! She told Genny so once.
~ That's either very kind or very strange.
? She did leave a box with me. -> guin_box

=== guin_box @guin
guin: Ooh. Anything with a screen in it? Old phones and laptops often stay signed in.
~ Her old iPad. She said she'd never use it again.
? There's an old iPad.
? Clothes, books. And her old iPad.
guin: Charge it! If it's still signed in to her account, it might still be syncing.
guin: And if anything points to Guangzhou, do tell me. I'm from Chongqing, but I did my first degree in Guangzhou, so I speak Cantonese, and my cousin's still there.
guin: 加油！ {tr Hang in there!}
! reveal ipad
~ The charger is still in the box, wound round the iPad as if she knew I'd need it.

=== guin_uni @guin
? Guin, her uni cancelled her enrolment in October. They've even reported her visa.
guin: Oh no, poor Daisy! Then where on earth has she been going every day?
guin: Ring the Student Centre when their phones open. Ten o'clock in Melbourne, so eleven o'clock here.
guin: Ask what they've actually seen, not what the email says. You've got this!
? I will. Thank you.
! clock 2026-11-30 23:02
! card Monday 30 November, 23:02 | In Melbourne it's Tuesday morning, and the Student Centre's phones have just opened.
! reveal call_uni
! run call_uni

# ---------- Calls ----------
=== call_uni @call_uni
sys: Calling the Student Centre, University of the City of Melbourne {wait 2}
josh: Student Centre, Josh speaking.
? Hi. I'm calling about a student, Daisy Lin. I'm her friend, in London. Nobody's heard from her in nine days.
josh: Oh, that's awful, sorry. I can't discuss a student's records with anyone but the student, though.
? I don't need her records. Is she still enrolled?
? Has anyone seen her on campus?
josh: I can't even confirm whether someone's a student, sorry. Privacy.
josh: I could flag a message to her student email, if you like? Hang on. {wait 3}
josh: Ah. No, her account's been deactivated, so that won't... {pin uni-not-enrolled}
josh: Sorry. Forget I said that. I really can't tell you anything about her enrolment.
~ Deactivated. Nobody deactivates the account of a student who's "killing it".
? Then where has she been all this time?
? Is there anyone who'd know more?
josh: I honestly don't know. If you think she's in danger, call the police.
josh: I hope she's OK.
sys: Call ended, 4 min
-> uni_after

=== uni_after
~ He's right. The police.
! clock +6
! reveal call_police
! run call_police

=== call_police @call_police
sys: Calling the police non-emergency line, Victoria {wait 2}
officer: Police non-emergency line. What's happened?
? I'm calling from London. My friend lives in Melbourne, and nobody's heard from her in nine days.
officer: Right. What's her name?
? Daisy Lin.
officer: And when did anyone last hear from her?
? The 21st. She said she was going off grid to study. Then nothing.
officer: Do you know where she is now? Any reason to think she's at risk?
? I think she flew to Hong Kong. Her ticket was changed to one way. {if seen:d-mail-flight} {set p_flight}
? I don't know. Her uni's shut her account, and her number's been cut off.
officer: I'll be straight with you.
officer: If she got on a plane by herself, she isn't missing. She's left. {if p_flight}
officer: She's an adult. Adults are allowed to drop out of uni and go quiet. {if !p_flight}
officer: There's nothing to suggest a crime, and she may not even be in the country. {pin police-adult}
officer: If you're worried, try her family, or her consulate.
? Her family won't answer either.
? So nobody's going to look for her?
officer: I'm sorry. I can take a report if you want, but I can't promise anyone will act on it.
? [Thank the officer and hang up.]
sys: Call ended, 6 min
~ An adult who left of her own accord. Not missing. Just gone.
! reveal s-note-looking
~ I wrote it all down in my notes. Who is actually looking for Daisy?

# ---------- 02:14: a stranger adds Sandy, says three things and takes them back ----------
=== c0_cliff @unknown2077
sys: 关于黛黛 {wx request} {tr About Daisy.}
~ A friend request. No name, no photo. A +86 number and two words: about Daisy.
? [Accept the friend request.]
sys: {wx added}
# REVIEW: segments 1 and 2 are Cantonese; segment 3 is Sichuanese
unknown: 唔好再搵佢喇。| 佢冇事。| 你再搞下去，对哪个都莫得好处，晓得不？ {once ro1} {tr Stop looking for her. | She's fine. | Keep this up and it's no good for anyone, understand?}

=== c0_after @unknown2077
~ Recalled, all three. As if they were never there.
? 你是谁？ {tr Who is this?} {bounce}
sys: {wx deleted}
~ And now they've deleted me.
~ Cantonese first. Then 莫得, 晓得不: that's Sichuan. Or Chongqing.
~ Who do I know who's from Chongqing and speaks Cantonese?
~ Guin. No. She's the only one helping me.
! end
`
});

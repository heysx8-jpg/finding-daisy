/* Finding Daisy · Chapter 0: Delivered
   All of this chapter's words live here. See docs/how-to-edit.md for the script format.
   Times are Sydney time unless a photo says otherwise.
   Lines marked "# REVIEW" are Cantonese, Sichuanese or Chongqing for a native speaker to check. */
FD.chapter({
  id: 'ch0',
  kicker: 'Chapter 0',
  title: 'Delivered',
  when: 'Monday 30 November 2026, 21:47 · Sydney',
  start: { clock: '2026-11-30 21:47', run: 'c0_open' },
  endText: 'Daisy left New York on 21 November and crossed into Shenzhen. She planned it, and she took Sandy\u2019s money with her. Nobody official is looking for her. Someone in Shenzhen wants Sandy to stop.',

  /* name is what Sandy saved them as; nick is the name they chose. Avatars are objects, never faces.
     moments: how far back friends can see their posts (3d, 1m, 6m or all). */
  people: {
    sandy: { name: 'Sandy', me: true, wxid: 'sandy_syd', region: 'Sydney, Australia', regionZh: '澳大利亚 悉尼', avatar: 'jacaranda' },
    daisy: { name: 'Daisy', nick: '雏菊', wxid: 'chuju_1029', region: 'New York, United States', regionZh: '美国 纽约', sign: 'just a goldfish in a slightly bigger bowl', avatar: 'daisy', moments: '3d' },
    genny: { name: 'Genny', nick: 'genny', wxid: 'genny_rn', region: 'Sydney, Australia', regionZh: '澳大利亚 悉尼', sign: 'night shift brain. be nice', avatar: 'stetho', moments: '6m' },
    guin: { name: 'Guin', nick: 'Guin', wxid: 'guin_says', region: 'Chongqing, China', regionZh: '中国 重庆', sign: 'Colour me unbothered.', avatar: 'quote', moments: '6m' },
    marcus: { name: 'Marcus' },
    officer: { name: 'Officer' },
    unknown: { name: '+86 ··· ···· 2077', nick: '+86 ··· ···· 2077', region: 'Shenzhen, Guangdong', regionZh: '广东 深圳', avatar: 'blank', moments: '3d' }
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
daisy: home for spring break!! mum's dragging me to a banquet tonight {at 2026-03-13 18:02}
daisy: wish me luck, i have to be the new york daughter all night
sandy: good luck haha. eat everything {at 2026-03-13 18:30}
daisy: ran into someone i haven't seen in years {at 2026-03-15 02:14}
daisy: tell you when i'm back
sandy: who?? {at 2026-03-15 08:03}
daisy: no one. long story haha {at 2026-03-15 11:47}
daisy: tokyo. december. you and me. hear me out {at 2026-09-14 13:05}
daisy: i found a house in yanaka. old wooden one, tatami, a cat that comes with it
daisy: 12 to 19 dec. i fly in from new york, you fly in from sydney, we meet at the house
sandy: are you serious {at 2026-09-14 13:09}
sandy: what about your course
daisy: winter break!! i've done the maths. we deserve this
sandy: ok. yes. obviously yes {at 2026-09-14 13:40}
daisy: i'll book it. send me your half whenever xx
sandy: sent! 1,140 for my half of the house {at 2026-10-09 19:23}
sandy: reference says tokyo house so you know it's not a mistake
daisy: you're the best. booked. it's real now {at 2026-10-10 02:51}
sandy: it's already the 29th here so happy birthday from the future {at 2026-10-29 00:01}
sandy: how's new york treating the birthday girl
daisy: thank youuu {at 2026-10-30 09:14}
daisy: honestly the MA is going so well. i'm killing it {pin daisy-killing-it}
daisy: everyone here is so smart and they actually like me haha
sandy: of course they do {at 2026-10-30 09:20}
daisy: proposal due soon so if i go quiet i'm drowning in readings
daisy: going off grid for a bit to finish the proposal {at 2026-11-21 15:12}
daisy: don't worry if i don't reply. tokyo soon xx {pin daisy-offgrid}
sandy: good luck!! drink water {at 2026-11-21 15:40}
sandy: how's the proposal going {at 2026-11-23 20:05}
sandy: hey, just checking in {at 2026-11-25 12:31}
sandy: {call noanswer} {at 2026-11-26 22:40}
sandy: I tried your US number too. it says it isn't in service?? {at 2026-11-26 22:48}
sandy: two weeks till tokyo!! have you heard from keiko? {at 2026-11-27 18:10}
sandy: I know you said off grid but you've never gone this long {at 2026-11-29 23:02}
sandy: please just send a dot so I know you're ok
`
    },
    {
      id: 'genny', with: 'genny', name: 'Genny',
      history: `
genny: hey it's genny, daisy's friend. got your number from her {at 2024-10-12 18:03}
genny: i'm doing a surprise dinner for her birthday on the 29th. you in?
sandy: hi! yes, of course {at 2024-10-12 18:10}
genny: great. the dumpling place on dixon st she likes. 7pm
genny: ok so the table's under my name, i told them it's a birthday so they'll bring out the long noodles. can you keep her busy till quarter to seven? she'll smell it if i ask {voice 11}
sandy: on it
genny: she said her favorite color is yellow so i'm doing yellow flowers. daisies obviously {at 2024-10-20 21:16}
sandy: "favorite color". you're killing me haha {at 2024-10-20 21:30}
genny: my phone's set to US english, sue me {pin genny-us-english}
genny: thank you for tonight. she cried. good cry {at 2024-10-29 23:41}
sandy: she did. thanks for organising it {at 2024-10-29 23:50}
`
    },
    { id: 'guin', with: 'guin', name: 'Guin', hidden: true },
    { id: 'call_uni', kind: 'call', name: 'University of the City of New York', sub: 'Office of the Registrar', hidden: true },
    { id: 'call_police', kind: 'call', name: 'Police non-emergency line', sub: 'New York', hidden: true },
    { id: 'unknown2077', with: 'unknown', name: '+86 ··· ···· 2077', hidden: true }
  ],

  mail: [
    {
      id: 's-mail-work', owner: 'sandy', from: 'Priya, Harbourline Migration Lawyers', to: 'Sandy', date: '2026-11-30 17:58',
      subject: 'Tomorrow: the 820 file',
      body: `Hi Sandy,

Can you go through the relationship evidence for the 820 application before 10 tomorrow? Joint lease, bank statements, and the statutory declarations from friends. The case officer will look hard at this one.

Thanks!
Priya`,
      think: 'Partner visas. I spend all day asking whether two people are really a couple.'
    },
    {
      id: 's-mail-transfer', owner: 'sandy', from: 'Lyrebird Bank', to: 'Sandy', date: '2026-10-09 19:22',
      subject: 'You sent A$1,140.00',
      body: `Hi Sandy,

You sent A$1,140.00 to DAISY LIN.

Reference: tokyo house
From: Everyday account ••3318
When: Friday 9 October 2026, 19:22

If you don't recognise this payment, call us straight away.

Lyrebird Bank`,
      think: 'My half of the house. I didn\u2019t even think twice.'
    },
    {
      id: 'd-mail-flight', owner: 'daisy', from: 'Pelican Pacific', to: 'LIN/DAISY MS', date: '2026-11-17 04:12',
      subject: 'Your itinerary has changed: KX7Q2D',
      body: `Booking reference: KX7Q2D
Passenger: LIN/DAISY MS

Cancelled
PP 61   New York (JFK) to Tokyo (HND)
Friday 11 December 2026, 11:40

New
PP 841   New York (JFK) to Hong Kong (HKG)
Saturday 21 November 2026, 01:15
One way

Fare difference paid: US$212.40

Thank you for flying Pelican Pacific.`,
      think: 'Hong Kong. One way. She changed it on the 16th and never said a word.'
    },
    {
      id: 'd-mail-stay-cancel', owner: 'daisy', from: 'Lodgely', to: 'Daisy', date: '2026-11-17 05:03',
      subject: 'Your booking has been cancelled',
      body: `Hi Daisy,

Your booking for the wooden house in Yanaka (12–19 December) has been cancelled at your request.

Refund: ¥231,400 to card ending 4471. Refunds can take 5–10 business days.

We hope to see you again soon.
Lodgely`,
      think: 'Cancelled on the 17th. The refund went to her card. My half included.'
    },
    {
      id: 'd-mail-corvo', owner: 'daisy', from: 'Corvo Mobile', to: 'Daisy', date: '2026-11-23 02:05',
      subject: 'Your line has been disconnected',
      body: `Hi Daisy,

As you requested, your line ending 7712 was disconnected on November 22, 2026.

Your final bill will be sent to this email address.

Thanks for being with Corvo Mobile.`,
      think: 'She cut the number herself, the day after she flew.'
    },
    {
      id: 'd-mail-oiss', owner: 'daisy', from: 'Office of International Student Services, University of the City of New York', to: 'Daisy Lin', date: '2026-10-03 07:20',
      subject: 'Your SEVIS record has been terminated',
      body: `Dear Daisy,

Because you are not enrolled for the Fall 2026 term, we were required to terminate your SEVIS record on October 2, 2026. Reason: Failure to enroll.

This means your F-1 status has ended. There is no grace period after a termination for failure to enroll. You should depart the United States as soon as possible, or contact our office right away to discuss your options.

Please do not reply to this email.

Office of International Student Services
University of the City of New York`,
      think: 'No status since 2 October. Whatever she was doing in New York, it wasn\u2019t studying.'
    },
    {
      id: 'd-mail-bursar', owner: 'daisy', from: 'Office of the Bursar, University of the City of New York', to: 'Daisy Lin', date: '2026-09-04 23:10',
      subject: 'Enrollment canceled: nonpayment of tuition (Fall 2026)',
      body: `Dear Daisy,

Our records show that your Fall 2026 tuition balance of US$27,450.00 was not received by the payment deadline (August 31, 2026). As a result, your enrollment for the Fall 2026 term has been canceled.

If you believe this is an error, contact the Bursar's Office within 10 business days.

Office of the Bursar
University of the City of New York`,
      think: 'Canceled on 4 September. On 30 October she told me she was killing it.'
    },
    {
      id: 'd-mail-kestrel', owner: 'daisy', from: 'Kestrel Trade', to: 'Daisy Lin', date: '2026-09-10 00:41',
      subject: 'Margin call: action required by September 11',
      body: `Daisy,

Your account (••2291) has fallen below its maintenance requirement.

Margin call: US$6,804.12
Due: September 11, 2026
Largest position: QLXS (Quelix Systems Inc.)

If the call is not met, we may sell securities in your account without further notice.

Kestrel Trade`,
      think: 'A margin call. She borrowed money to buy more of whatever QLXS is.'
    },
    {
      id: 'd-mail-mum', owner: 'daisy', from: '妈妈', to: '黛黛', date: '2026-08-28 23:36',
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
      id: 'd-mail-bank', owner: 'daisy', from: 'Bowline Bank', to: 'Daisy Lin', date: '2026-06-04 01:18',
      subject: 'Your transfer is complete',
      body: `Hi Daisy,

Your transfer is complete.

From: TUITION – DO NOT TOUCH (Savings ••6610)
To: Kestrel Trade brokerage (••2291)
Amount: US$31,200.00
Date: June 3, 2026

Didn't make this transfer? Call us right away at the number on the back of your card.

Bowline Bank`,
      think: '"Tuition: do not touch." She named the account herself. Then she touched it.'
    },
    {
      id: 'd-mail-courier', owner: 'daisy', from: 'Kite Express', to: 'Daisy', date: '2024-08-12 16:40',
      subject: 'Delivered: your parcel to Shenzhen',
      body: `Your parcel KE 3390 1852 CN has been delivered.

Recipient: 林国栋
Address: 广东省深圳市福田区银杏苑7栋2101
Signed for by: 林国栋

Thank you for choosing Kite Express.`,
      tr: 'Recipient: Lin Guodong, her dad. Address: Flat 2101, Building 7, Ginkgo Court, Futian District, Shenzhen, Guangdong.',
      think: 'Her parents\u2019 flat in Shenzhen. Her dad signed for it himself.'
    }
  ],

  history: [
    { id: 'hist-police', at: '2026-11-21 09:40', title: 'can police look for an adult who left the us voluntarily', site: 'Wayfinder Search', think: 'She was checking whether anyone could come after her.' },
    { id: 'hist-sevis', at: '2026-11-21 09:52', title: 'sevis terminated failure to enroll can i still fly out', site: 'Wayfinder Search' },
    { id: 'hist-cancel-number', at: '2026-11-21 10:05', title: 'Cancel your line', site: 'Corvo Mobile: My account' },
    {
      id: 'hist-skypier', at: '2026-11-22 09:31', title: 'Airport ferry to Shekou (Shenzhen): timetable and tickets', site: 'Pearl Delta Ferries',
      page: `Hong Kong International Airport to Shekou Port
First sailing 09:00. Journey about 30 minutes.
Transferring straight from your flight? You don't need to pass through Hong Kong immigration.`,
      think: 'The airport ferry to Shekou. Straight off the plane and over to Shenzhen, without ever setting foot in Hong Kong.'
    },
    { id: 'hist-taxi-futian', at: '2026-11-22 13:15', title: '蛇口港 到 福田 打车 多少钱', tr: 'Taxi from Shekou Port to Futian: how much?', site: 'Wayfinder Search', think: 'Futian. That\u2019s where her parents live.' },
    {
      id: 'hist-qlxs-1', at: '2026-11-23 01:22', title: 'QLXS stock price', site: 'Wayfinder Finance',
      page: `Quelix Systems Inc. (QLXS)
4.12 USD   −0.73 (−15.05%) at Friday's close
6 months: −61.4%`
    },
    { id: 'hist-qlxs-forum', at: '2026-11-23 01:30', title: 'QLXS: is it over? (bagholders thread)', site: 'Tickerboard' },
    {
      id: 'hist-eraser', at: '2026-11-24 03:05', title: '日本代购 KIERU 白色橡皮 1块', tr: 'Japan buying service: KIERU white eraser, 1 piece', site: 'Pebble Market', loose: true,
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
    { id: 'hist-partner-visa', at: '2026-11-25 15:40', title: 'australia partner visa sponsor how long do you have to stay together', site: 'Wayfinder Search', think: 'A partner visa. Daisy has PR, so she could sponsor someone. But she isn\u2019t with anyone. Is she?' },
    { id: 'hist-chengdu', at: '2026-11-27 22:10', title: '成都 冬天 冷吗', tr: 'Is Chengdu cold in winter?', site: 'Wayfinder Search', think: 'Chengdu? Why would she care about Chengdu?' },
    { id: 'hist-loves', at: '2026-11-28 02:30', title: 'how do you know if she really loves you', site: 'Wayfinder Search', think: 'Oh, Daisy.' },
    { id: 'hist-refund', at: '2026-11-29 11:48', title: 'lodgely refund how long does it take', site: 'Wayfinder Search', think: 'Still waiting on the refund. My refund.' }
  ],

  photos: [
    { id: 'd-photo-cheungfun', owner: 'daisy', src: 'art/cheungfun.svg', taken: '2026-11-23 22:41', tz: 'UTC+8', place: 'Futian District, Shenzhen', caption: '', alt: 'A plate of rice-noodle rolls on a steel table at a late-night stall.', think: 'Cheung fun, at 22:41 on the 23rd, in Futian. Two days after she "went off grid".' },
    { id: 'd-photo-chart', owner: 'daisy', src: 'art/chart.svg', taken: '2026-11-23 23:14', tz: 'UTC+8', place: '', screenshot: true, caption: '', alt: 'A screenshot of a stock chart: QLXS over six months, down 61.4 per cent.', think: 'A stock chart. Minus 61.4 per cent. So that\u2019s where the tuition went.' },
    { id: 'd-photo-nyc', owner: 'daisy', src: 'art/nyc-window.svg', taken: '2025-09-01 07:48', tz: 'UTC−4', place: 'New York', caption: 'new york new me', alt: 'A New York skyline through a rainy window.', think: 'Her first morning in New York. She sent me this one too.' },
    { id: 'd-photo-grad', owner: 'daisy', src: 'art/grad.svg', taken: '2022-12-15 11:03', tz: 'UTC+11', place: 'Camperdown, Sydney', caption: 'we did it!!', alt: 'Two graduates in gowns and caps, seen from behind, arm in arm under a jacaranda in front of a sandstone building. One cap has a small daisy tucked into it.', think: 'Graduation. She made us wait under the jacaranda until the light was right. The daisy on her cap was my idea.' },
    { id: 'd-photo-cake', owner: 'daisy', src: 'art/cake.svg', taken: '2019-08-14 20:12', tz: 'UTC+10', place: 'Newtown, Sydney', caption: 'happy birthday to my person', alt: 'A home-made birthday cake on a table at night, fairy lights behind. Pink icing reads "Happy Birthday Gen!" and, below it, 14.08. Five slim candles are lit.', think: 'Gen. Genny\u2019s birthday cake, then: 14 August. Daisy baked it herself, that first winter in Sydney.' },
    { id: 'd-photo-beach', owner: 'daisy', src: 'art/beach.svg', taken: '2019-07-13 17:26', tz: 'UTC+8', place: 'Dameisha, Yantian District, Shenzhen', caption: 'w/ miss sichuan', alt: 'Two ice creams raised in a toast on a curved beach, green hills and tower blocks behind. Daisy\u2019s hand wears her thin daisy ring; the other wrist has a small chilli tattoo.', think: '"Miss Sichuan." Daisy\u2019s ex, back in Shenzhen, much older than her. Daisy has known her since school and has never once told me her real name. That\u2019s her wrist, with the chilli tattoo.' }
  ],

  notes: [
    {
      id: 's-note-tokyo', owner: 'sandy', title: 'Tokyo', edited: '2026-11-20 21:14',
      body: `12–19 December

- Flight: Sydney to Haneda, Saturday 12th, 07:55. Booked.
- House in Yanaka: paid Daisy A$1,140 for my half (9 Oct).
- Change some yen.
- Ask D whether the house has a washing machine.
- Knife street: present for Mum.`
    },
    {
      id: 's-note-looking', owner: 'sandy', title: 'Who is looking for Daisy?', edited: '2026-12-01 01:31', hidden: true,
      body: `- Her uni: no. Enrolment cancelled on 4 September for unpaid fees. Student record terminated on 2 October.
- The police in New York: no. "An adult who left of her own accord."
- Her parents: ?
- Genny: says no. Knows things she shouldn't.
- Me.`
    },
    {
      id: 'd-note-before', owner: 'daisy', title: 'before', edited: '2026-11-21 14:02',
      lock: {
        hint: 'my person',
        codes: ['1408', '0814'],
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
[x] change JFK–HND to HKG, one way
[x] cancel the yanaka house, refund to my card. S still thinks we're doing tokyo. tell her later
[ ] tell S i'm going off grid
[ ] cancel the US number AFTER landing
[ ] don't tell G. G will know anyway
[ ] M says she'll meet me at the pier`,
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
      id: 'd-note-proposal', owner: 'daisy', title: 'proposal: why we stay', edited: '2026-05-11 16:20',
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
     and only the likes and comments of people who are her friends too. "at" is Sydney time. */
  moments: [
    {
      id: 'm-genny-kimberley', who: 'genny', at: '2026-09-20 19:40',
      text: 'off to the kimberley tomorrow. 12 weeks at a remote clinic, no signal. be good everyone, see you in december',
      photos: [{ src: 'art/kimberley.svg', alt: 'A packed duffel bag and a pair of work boots on a bedroom floor in lamplight. A lanyard with a blank ID card lies across the bag, and a boarding pass for Broome is tucked under one strap.' }],
      likes: ['guin'],
      comments: [{ who: 'guin', text: 'Go and be brilliant. I\u2019ll keep the basil alive.' }],
      think: 'The Kimberley. So that\u2019s where she\u2019s been since September.'
    },
    {
      id: 'm-genny-shift', who: 'genny', at: '2026-07-18 07:55',
      text: 'first run of night shifts done. i have eaten nothing but vending machine crackers since tuesday. home. bed. goodbye',
      likes: ['guin']
    },
    {
      id: 'm-guin-hotpot', who: 'guin', at: '2026-11-28 20:15', place: 'Haymarket, Sydney',
      text: 'Proper Chongqing hotpot in Haymarket at last. Numbing, not just hot. The colour of that broth.',
      photos: [{ src: 'art/hotpot.svg', alt: 'A split hotpot bubbling on a table, seen from above: one side dark red with chillies and peppercorns, the other a pale broth. Chopsticks rest on a small dish beside plates of sliced vegetables.' }],
      likes: ['genny']
    },
    {
      id: 'm-guin-kettles', who: 'guin', at: '2026-11-10 23:30',
      text: 'Subtitled forty minutes of a man reviewing kettles today. Ask me anything about kettles.'
    }
  ],

  questions: [
    {
      id: 'q0-ny', q: 'Is Daisy in New York?',
      options: ['Yes. She\u2019s just busy with her MA.', 'No. She has left the United States.', 'I can\u2019t tell yet.'],
      answer: 1,
      proof: ['d-mail-flight', 'd-photo-cheungfun', 'hist-skypier', 'hist-taxi-futian'],
      wrongs: { 0: 'She isn\u2019t even enrolled. Whatever is keeping her busy, it isn\u2019t the MA.', 2: 'I can tell. I just don\u2019t want to.' },
      weak: 'That\u2019s strange, but it doesn\u2019t show where she is.',
      right: 'She flew out of New York on 21 November, a few hours after telling me she was going off grid.'
    },
    {
      id: 'q0-where', q: 'Where did she go?',
      options: ['Tokyo', 'Hong Kong', 'Shenzhen', 'Chengdu'],
      answer: 2,
      proof: ['d-photo-cheungfun', 'hist-skypier', 'hist-taxi-futian'],
      wrongs: { 0: 'Tokyo was the story she told me. Her ticket says otherwise.', 1: 'She landed in Hong Kong. She didn\u2019t stay there.', 3: 'Chengdu keeps coming up, but nothing puts her there. Not yet.' },
      weak: 'That shows she left. It doesn\u2019t show where she ended up.',
      right: 'Shenzhen. She landed in Hong Kong and took the ferry straight over the border. Home, or what used to be home.'
    },
    {
      id: 'q0-plan', q: 'Did she plan to disappear?',
      options: ['No. Something happened to her.', 'Yes. She planned it.'],
      answer: 1,
      proof: ['d-note-before', 'd-mail-stay-cancel'],
      wrongs: { 0: 'Something may have happened since. But leaving wasn\u2019t an accident.' },
      weak: 'That\u2019s odd, but it could still have been a sudden decision.',
      right: 'She had a list. Move the money, change the ticket, cancel the house, tell Sandy she\u2019s off grid. I was on the list.'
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
    { term: '肠粉', reading: 'coeng4 fan2', lang: 'Cantonese', gloss: 'cheung fun: steamed rice-noodle rolls' },
    { term: '橡皮', reading: 'xiàng pí', lang: 'Mandarin', gloss: 'eraser, rubber' },
    { term: '代购', reading: 'dài gòu', lang: 'Mandarin', gloss: 'a personal buying service: someone abroad buys goods and sends them home to the buyer' },
    { term: '同城面交', reading: 'tóng chéng miàn jiāo', lang: 'Mandarin', gloss: '"same city, hand over in person": no post, you meet the seller' },
    { term: '关于', reading: 'guān yú', lang: 'Mandarin', gloss: 'about, concerning' },
    { term: '深圳', reading: 'Shēnzhèn', lang: 'Place', gloss: 'Shenzhen, the city across the border from Hong Kong' },
    { term: '福田', reading: 'Fútián', lang: 'Place', gloss: 'Futian, Shenzhen\u2019s central district' },
    { term: '蛇口', reading: 'Shékǒu', lang: 'Place', gloss: 'Shekou, a port in Shenzhen with ferries to Hong Kong airport' },
    { term: '银杏苑', reading: 'Yínxìng Yuàn', lang: 'Place', gloss: 'Ginkgo Court, a housing estate in Futian' },
    { term: '成都', reading: 'Chéngdū', lang: 'Place', gloss: 'Chengdu, the capital of Sichuan province' },
    { term: '重庆', reading: 'Chóngqìng', lang: 'Place', gloss: 'Chongqing, the huge city next to Sichuan. Its dialect is close to Sichuanese.' }
  ],

  evidence: {
    'daisy-killing-it': { label: 'Daisy, 30 October: "honestly the MA is going so well. i\u2019m killing it"' },
    'daisy-offgrid': { label: 'Daisy, 21 November: going off grid, "tokyo soon xx"' },
    'genny-number': { label: 'Genny knew Daisy\u2019s number was dead' },
    'genny-tokyo': { label: 'Genny knew about Tokyo' },
    'genny-us-english': { label: 'Genny\u2019s phone is set to US English' },
    'uni-not-enrolled': { label: 'The registrar: not enrolled this fall' },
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
? daisy, I'm actually worried now. please just call me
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
genny: we don't really talk anymore
? She's not answering anyone. I'm worried. -> genny_2
? Sorry. I know things got weird between you two. -> genny_2b

=== genny_2 @genny
genny: she does this. goes quiet, then shows up like nothing happened
-> genny_3

=== genny_2b @genny
genny: weird is one word for it
-> genny_3

=== genny_3 @genny
genny: her number's dead, isn't it {pin genny-number}
~ How does Genny know that? They don't even talk.
? How do you know her number's dead?
? [Say nothing. Wait.]
genny: people talk {wait 4}
genny: and aren't you two going to tokyo in december anyway {pin genny-tokyo}
~ I never told Genny about Tokyo. I've barely told anyone.
? Who told you about Tokyo?
? If you hear anything, will you tell me?
genny: look. i'm not getting dragged into whatever this is
genny: good luck sandy

# ---------- Guin, Genny's flatmate ----------
=== guin_1 @guin
sys: I'm Genny's flatmate, Guin. {wx request}
? [Accept the friend request.]
sys: {wx added}
guin: Hi Sandy. Sorry, Genny showed me your messages.
guin: Genny isn't in a good place about Daisy. Please don't take it personally.
guin: But I'm a bit worried too. Daisy hasn't posted anything in weeks.
? Thanks, Guin. Did Genny tell you anything? {set g_ask}
? Sorry, how did you find me? {set g_number}
guin: Only that they haven't spoken since last year. She won't say more than that. {if g_ask}
guin: From Genny's phone. I should have asked her first, sorry. {if g_number}
guin: Can I ask something odd? Did Daisy leave anything with you before she went to New York?
~ The box. Daisy's box is still at the top of my wardrobe.
? She left a box with me. -> guin_box
? Why do you ask? -> guin_why

=== guin_why @guin
guin: Because people who plan to go quiet leave things with the people they trust.
guin: And Daisy trusts you. She told Genny that once.
~ That's either very kind or very strange.
? She did leave a box with me. -> guin_box

=== guin_box @guin
guin: Anything with a screen in it? Old phones and laptops often stay signed in.
~ Her old iPad. She said she'd never use it again.
? There's an old iPad.
? Clothes, books. And her old iPad.
guin: Charge it. If it's still signed in to her account, it might still be syncing.
guin: And if anything leads to Shenzhen, tell me. I'm from Chongqing, but I speak Cantonese, and I've got family in Shenzhen.
guin: 加油。 {tr Hang in there.}
! reveal ipad
~ The charger is still in the box, wound round the iPad as if she knew I'd need it.

=== guin_uni @guin
? Guin, her uni ended her student status in October. She isn't even enrolled.
guin: Oh no. Then where has she been going every day?
guin: Call the university when New York opens. Nine in the morning there is one in the morning here.
guin: Ask what they've actually seen, not what the email says.
? I will. Thank you.
! clock 2026-12-01 01:02
! card Tuesday 1 December, 01:02 | New York has just opened for the day.
! reveal call_uni
! run call_uni

# ---------- Calls ----------
=== call_uni @call_uni
sys: Calling the Office of the Registrar, University of the City of New York {wait 2}
marcus: Registrar's office, Marcus speaking.
? Hi. I'm calling about a student, Daisy Lin. I'm her friend, in Sydney. Nobody's heard from her in nine days.
marcus: I'm sorry to hear that. I can't discuss a student's records with anyone but the student.
? I don't need her records. Is she enrolled this semester?
? Has anyone seen her on campus?
marcus: Enrollment status is directory information, so I can tell you that much.
marcus: She isn't enrolled for the fall semester. That's really all I can say. {pin uni-not-enrolled}
~ Not enrolled. So what was she "killing"?
? Then where has she been all this time?
? Is there anyone who'd know more?
marcus: I don't know, ma'am. If you think she's in danger, you should call the police.
marcus: I hope she's OK.
sys: Call ended, 4 min
-> uni_after

=== uni_after
~ He's right. The police.
! clock +6
! reveal call_police
! run call_police

=== call_police @call_police
sys: Calling the police non-emergency line, New York {wait 2}
officer: Non-emergency line. How can I help?
? I'm calling from Sydney, Australia. My friend lives in New York, and nobody's heard from her in nine days.
officer: OK. What's her name?
? Daisy Lin.
officer: When did anyone last hear from her?
? The 21st. She said she was going off grid to study. Then nothing.
officer: Do you know where she is now? Any reason to think she's in danger?
? I think she flew to Hong Kong. Her ticket was changed to one way. {if seen:d-mail-flight} {set p_flight}
? I don't know. Her uni says she isn't enrolled, and her number's been cut off.
officer: Ma'am, I'm going to be straight with you.
officer: If she got on a plane by herself, she isn't missing. She left. {if p_flight}
officer: She's an adult. Adults are allowed to drop out and go quiet. {if !p_flight}
officer: There's no sign of a crime, and she may not even be in our jurisdiction. {pin police-adult}
officer: If you're worried, contact her family, or her consulate.
? Her family won't answer either.
? So nobody's going to look for her?
officer: I'm sorry, ma'am. I can take a report if you want. I can't promise anyone will act on it.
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

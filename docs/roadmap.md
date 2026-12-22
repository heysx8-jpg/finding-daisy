# Finding Daisy: roadmap

Where things stand on 22 December 2026, and the work left between Chapters 0 to 2 and the full game. The chapter outlines below are proposals for you to rewrite. The truth they build towards is in `story-bible.md`.

## Where the game is

| | Chapter 0, "Delivered" | Chapter 1, "Home visit" | Chapter 2, "Yulin" |
|---|---|---|---|
| Status | Playable, checked | Playable, checked | Playable, checked (deepened) |
| Words | About 4,300 English words, 230 Chinese characters | About 2,500 English words, 950 Chinese characters | About 3,550 English words, 660 Chinese characters |
| Scenes | 15 | 13 | 20 |
| Case-board questions | 3 | 3 | 6, plus three loose ends |
| Lines for native-speaker review | 1 | 5 | 4 |

- **Engine and interface:** done. Sandy's phone now runs **WeeChat**, a made-up chat app laid out like the ones people in China use: chat list, contacts, profiles, Moments, voice messages with Convert to text, contact cards, friend requests, recalled messages, pats, red "!" bounces, and a long-press menu. Dark screens by default, light screens and Chinese labels in Settings. Daisy's iPad has an iPadOS-style home screen, and its copy of the chat app is logged out. Also: locked notes, the case board with loose ends, hints, the dictionary, a dev panel.
- **Saves:** the game saves itself as you play. Players can make up a code of their own (such as `harbour`), save under it whenever they like, and type it again to carry on. Each saved code shows a travel code (about 86 characters in Chapter 2) that works in any browser and goes back to the latest log point. Log points are kept at each chapter start and time card (the last thirty), listed by chapter, and anything loaded first shows a recap of the story so far. On claude.ai, codes and saves are also kept in the player's private storage there. Games saved before the move to London start their chapter again, with the chapters before it played through for them.
- **Art:** sixteen drawings (the title image and fifteen in-game pictures), seven of them new for this version.
- **Offline copy:** `dist/finding-daisy-offline.html`, one file that plays with no internet. Rebuild it with `node tools/build-offline.js` after any change.
- **Tested:** the content check passes: both of its automatic playthroughs reach the end of Chapter 2, and every log point of eight playthroughs survives being turned into a travel code and back. `tools/test-codes.js` does the same for fourteen made-up players and refuses mistyped codes. `tools/browser-playthrough.js` plays all three chapters through the real screens, then tries the saves (codes of the player's own, travel codes, log points, long codes, an old slot), the light theme and a game saved by the pilot. It ran with no errors at 390 px (phone, with touch) and 1280 px wide, and from the offline file with the network switched off.

## Step 1: playtest Chapters 0 to 2 (now)

1. Send the link to 5–8 playtesters, ideally a mix: some who read Chinese, some who don't, at least one Cantonese or Sichuanese speaker, and someone who uses Chinese chat apps every day.
2. The finale card asks seven questions and fills in the play time, hints used and wrong answers. Ask testers to copy it back to you.
3. Things to watch for:
   - where people get stuck (the iPad passcode, the locked note, the address for Carl, adding Mandy from her contact card, and opening Mandy's profile in Chapter 2 are the likely spots);
   - whether players suspect Guin after the recalled messages, as intended;
   - whether players read the "Gen" cake as Genny's, and whether anyone links `gen_1112` to it before Chapter 3;
   - whether the Chapter 2 chain lands: the code `YIFAN0318` from Chapter 0 to Chapter 2, the 36 minutes between Daisy's message and Carl's post, and Carl's recalled message;
   - whether Guin's silence over the sailboat reads as a crack, and whether anyone guesses who "S" is;
   - whether the four voices (cold Genny, honeyed Daisy, cheerful Guin, plain Sandy) are easy to tell apart;
   - whether the Genny-is-Guin traces stay quiet enough (the cake that isn't lopsided, the missing voice messages, Genny liking a post with "no signal");
   - what players think the white eraser is;
   - whether the chat app feels like a real phone, and what breaks the spell;
   - how long a chapter takes (the plan was about 20 minutes each).
4. Get the lines marked `# REVIEW` and the other Chinese in `how-to-edit.md`, section 13, checked by a native speaker.

## Step 2: decisions only you can make

From the bible's "Material still to fill in", in the order the chapters need them:

| Decision | Needed for |
|---|---|
| How Carl knows the name 黛黛 (proposal: from Mandy, who knew the Lins well enough to be paid off by them) | Chapter 3 |
| How Guin's AI agent gives itself away, and a made-up name for the AI service | Chapters 3–4 |
| Sailor: her name, job, and why she plays the "game" | Chapter 3 |
| The Unicorn case: who, and what happened three years earlier | Chapter 3 |
| Mandy: how she knew Daisy during Daisy's school years, and whether 根 works for "Gen" (her real name, 跟弟, is only in the bible so far) | Chapter 3 |
| Genny: uni or school friend? (pilot: uni) | Chapter 4 |
| Guin: where she learned Cantonese (proposal: her first degree in Guangzhou) | Chapter 4 |
| Where Daisy overdoses (proposal: a hotel in Chengdu) | Chapter 4 |
| Sandy: home city, how much dialect she follows, her honest feelings about Daisy | All, and ending 5 |
| The rating and content warnings | Release |
| A Chinese-language version, or not | Release |

## Step 3: write Chapters 3 to 5

Each chapter is one content file (`game/content/ch3.js` and so on), about 20–25 minutes of play with three case-board questions, following `how-to-edit.md`. For each chapter:

1. Update the bible: timeline, clue map, cast.
2. Draft the script, items, questions, hints and dictionary.
3. Run the check until it's clean; play it through in the browser.
4. Mark dialect lines `# REVIEW` and send them for review.
5. Brief the illustrations (Step 5).

**Chapter 2, "Yulin"** (4 to 12 December), as written: the iPad is dark. Sandy searches Yulin in Guangxi herself; Mandy's profile (Chengdu) and Guin's "there are a few Yulins" point to the neighbourhood in Chengdu. Carl calls Daisy 黛黛, a name only her family uses, and keeps steering Sandy to Guangxi. "Genny" won't take a call, has stopped sending voice messages, and remembers the 12 November cake as lopsided when it isn't; Guin, asked straight, says Genny's birthday is 3 March. Sandy follows the money: one referral code, `YIFAN0318`, links the QLXS tips and the betting app to a promoter with a sailboat logo, live three days after the reunion, and Carl's post from Lao Rong went up 36 minutes after Daisy's "ran into someone". Shown the sailboat, Guin goes quiet for hours. Carl sends a message to the wrong chat: he pays for Mandy's erasers, and "S姐" decides how much. The white eraser turns out to be a drug sold as stationery (KIERU, 消える, "to vanish"), and Sandy fears Daisy was drugged. Daisy's father turns up in an enforcement record as the guarantor of a ¥3.86 million loan. Sandy chooses whether to fly to Tokyo, and on 12 December someone holding Daisy's phone pats her. (It is her mum: Chapter 3 can let that out.)

**Proposed outlines (yours to change):**

- **Chapter 3, "The game"**. The money trail leads past Daisy to Sailor: the quantum-stock hype and betting promotions in Daisy's feeds, and the affiliate links behind them. The Unicorn case shows it has happened before. Who 一帆 and "S姐" are, and Carl's part in the "chance" meeting with Mandy at Lao Rong. `gen_1112` and the cake: 12 November is Mandy's birthday, and "Gen" is what Daisy calls her. The eraser was Daisy's own habit, begun with Mandy. Guin works out that her sister is behind it and starts to pull away from Sandy. "Genny" slips into British spelling once (#23). Questions: Who is 一帆? Who is "S"? Whose birthday is 12 November? Who wrote the "mum" messages?
- **Chapter 4, "Yunnan"**. Mandy's account comes back to life (it's Guin now) and sends Sandy evidence that Daisy has died in Yunnan (#18). The slip is 哈儿 (Chongqing) where a Chengdu speaker would say 瓜娃子 (#24). The real Genny comes back from her placement and has sent none of it (#28). The Lins stay silent, and the 2021 payment to Mandy comes out. Questions: Is Daisy dead? Who sent the Yunnan evidence? What has "Genny" been all along?
- **Chapter 5, "Finding Daisy"**. Sandy traces Daisy to a private rehab in Yulin, Chengdu. The final case-board question, "Who is responsible for what happened to Daisy?", leads to one of the six endings in the bible.

## Step 4: engine work for the full game

Each item builds on what's there:

1. **Endings:** a final question that takes several answers (who is responsible), plus a running tally of Sandy's cold or self-interested choices for ending 5, then an epilogue card for each ending.
2. **New kinds of evidence:** a team account's usage dashboard for the AI service (with made-up branding), and a "Genny" message-time chart for the impossible-hours clue.
3. **Chapter select** after finishing. Log points cover part of this already.
4. **Accessibility pass:** screen-reader labels on every control, full keyboard play, a contrast check, a larger-text setting.
5. **Extend `tools/browser-playthrough.js`** with each new chapter, so the whole game can still be played automatically through the real screens before every release.

## Step 5: art

- About 6–8 new illustrations a chapter, in the same flat, warm night style: no faces, real brands or logos, and no readable real-world text.
- Done for this version: a rainy Melbourne window, the Pearl River at dusk, the promoter's sailboat logo, and graduation redrawn under a London plane tree; the cake now reads 12.11. Earlier: the Kimberley (Genny's placement), hotpot, Carl's phone cases, Lao Rong's neon, the KIERU eraser, a Yulin street in Chengdu and a Guangxi rental listing.
- Planned subjects: the AI dashboard, Sailor's promotion feed, the Unicorn case, the Yunnan "evidence", the rehab's gate, and an image for each ending.
- Optional: title art for each chapter.

## Step 6: audio (optional)

- Notification and typing sounds, a soft room tone for Sandy's flat at night, a different tone for each chapter.
- All original or properly licensed, with a mute setting, and nothing that plays by itself before the player has interacted.

## Step 7: before release

1. **Sensitivity read** for drugs, overdose, gambling, debt, blackmail, family estrangement and mental health, by someone with lived or professional experience.
2. **Support pointer:** check and add helpline details for the main audiences (for example the UK, Australia and mainland China) on the content note and the finale.
3. **Native-speaker review** of every Chinese line (Mandarin, Cantonese, Sichuanese, Chongqing dialect).
4. **Spelling pass:** British English everywhere except the characters' own voices (Genny's US spelling, and the Australian institutions' Australian English).
5. **Names pass:** every company, app and product made up and checked against real ones. In the pilot, the stock was renamed QLXS (Quelix Systems) because QLTS is a real ticker; the chat app was first called 呢喃 (Ninan), because 燕语 and 啾啾 are already the names of real apps, and on 22 December 2026 it was renamed WeeChat, a play on WeChat. WeeChat is also the name of an open-source chat program (an IRC client).
6. **Full playtest** of the whole game, both automatic playthroughs, and every ending reached at least once.
7. **Credits and licences:** fonts (Inter and Caveat, both under the SIL Open Font License), art and audio.
8. **Hosting:** the game is a private link, plus the offline file. Decide where the full game lives (a shared link, your own site or a games storefront) and who can see it. A copy on your own website could also install to a phone's home screen and work offline without extra apps, which claude.ai links can't do.

## Order of work

1. Playtest Chapters 0 to 2 and fix what testers find.
2. Make the Step 2 decisions for Chapter 3.
3. Build the endings engine (Step 4.1), so later chapters can track the choices that matter for the endings.
4. Write Chapters 3, 4 and 5, with their art.
5. Audio, the accessibility pass and the sensitivity read.
6. The release checks, then publish.

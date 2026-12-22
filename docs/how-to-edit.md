# How to edit Finding Daisy

Every word in the game lives in three files: `game/content/ch0.js` (Chapter 0, "Delivered"), `game/content/ch1.js` (Chapter 1, "Home visit") and `game/content/ch2.js` (Chapter 2, "Yulin"). You can rewrite any line in them without touching the engine. This guide covers the script format, the other parts of a chapter file, and how to check your changes.

## 1. Where things are

| Path | What it is | Edit it? |
|---|---|---|
| `game/content/ch0.js`, `ch1.js`, `ch2.js` | All the text: chats, profiles, Moments, mail, browser history, photos, notes, case board, hints, dictionary | Yes, this is where you write |
| `game/art/*.svg` | The drawn "photos" and the title image | Yes, in any vector editor (Inkscape, Figma, Illustrator) |
| `game/index.html` | Loads the files in order | Only to add a chapter (see section 14) |
| `game/engine.js`, `saves.js`, `ui.js`, `style.css` | The engine, the saves, the screens and the look | No need |
| `game/icon.svg`, `icon-180.png`, `icon-512.png`, `manifest.webmanifest` | The icon a phone shows when the game is added to its home screen (drawn in `icon.svg`, saved as the two PNGs), and the name and colours that go with it | Only to change the icon |
| `index.html` and `.nojekyll`, at the top of the project | The website's front door, which sends visitors to `game/`, and a blank file that tells GitHub Pages to serve every file exactly as it is | No: keep both |
| `tools/check-content.js` | Checks your writing for mistakes | Run it after every change |
| `tools/test-codes.js` | Tests travel codes more thoroughly than the content check does (section 3) | Run it after changing the engine or the saves |
| `tools/browser-playthrough.js` | Plays Chapters 0 to 2 through in a real browser, then tries the saves | Run it before sharing a new version |
| `tools/fixtures/pilot-save-ch1.json` | A game saved by the pilot, part-way through Chapter 1. The browser check loads it to make sure old saves still work | No |
| `tools/build-offline.js` | Builds `dist/finding-daisy-offline.html`, the one-file copy for playing without internet | Rebuild it after every change |
| `docs/story-bible.md` | The truth of the story | Keep it in step with the script |

## 2. Try your changes

- **Quickest:** double-click `game/index.html`. It runs straight from the folder, with no internet needed except for the fonts.
- **Like the published version:** in a terminal, run `python -m http.server 8765 --directory game` from the project folder, then open `http://127.0.0.1:8765/`.
- **Dev panel:** add `#dev` to the end of the address. It lets you jump to a chapter, restart or solve it, reveal everything, run two automatic playthroughs, switch to instant text and clear the running game.
- In **Settings** you can set the text speed to Instant while you test, switch the phone and iPad between dark and light screens, and show the chat app's own labels in Chinese.

**Saves.** The game saves itself as you play. Everything else is under the Saves button at the top, and the code box is also on the title screen.

- **Your own code.** The player makes up a code: 3 to 24 letters or numbers in any language, with hyphens allowed, such as `harbour`. Capitals and spaces around it don't matter. Save keeps the exact game at that moment, except while recalled messages are on screen. Typing the code again and choosing Resume carries on from that moment, in this browser or wherever the game is saved on claude.ai. Saving again under the same code updates it; the game asks first only if the code holds a different game. The last code used is filled in next time.
- **Travel code.** Each saved code shows a travel code: the player's code, then sixty or so letters and numbers in groups of five (a few more as the story grows), such as `harbour-XVD12-402XE-…`. It works in any browser, even one where nothing was saved, and goes back to the latest log point at or before that save. It holds the player's choices rather than the game itself, so the game plays the story through again to rebuild it. A mistyped letter is caught, and the player's code is part of the check. A travel code for any log point is under that log point's Copy code button.
- **Log points.** One at the start of each chapter, one at each time card, and one before anything else is loaded. The last thirty are kept. They are listed newest first under a heading for each chapter, with the time in the story, how many questions are solved, and how long ago they were made.
- **A recap before loading.** Loading anything first shows the story so far (the end of each finished chapter), where the game will be, the case board, and Sandy's last thought. The player can still cancel.
- **Older saves** still load. Slots from earlier versions are listed as "Slot 1" to "Slot 3", with Resume and Delete; new games are saved under codes instead. Long codes (starting `FD1.` or `FD0.`) go in the same box as the player's code. Saves still offers a long exact copy of the running game, for moving it between the online version and the offline copy.

After a big change, use Settings, then **Start again**; Start again keeps a log point first, so nothing is lost.

When you change a scene, a game saved in the middle of it can no longer pick up where it was. The game notices this when it loads, says so, and restarts that chapter from its beginning. Games saved anywhere else carry on as normal. Travel codes behave in a similar way. If a chapter has changed since the code was made, the game says so. That chapter's choices are taken as its first options, and a code for a log point in a changed chapter goes back to the start of that chapter. Travel codes reach as far as Chapter 15, with up to 31 time cards in a chapter; the content check says if a chapter goes beyond that.

After a rewrite big enough that older games no longer make sense (the move to London was one), raise `FD.story` near the top of `game/engine.js` by one. A game saved before that starts its chapter again, with the chapters before it played through again as the story is now (pinning only what proves an answer). It keeps its id, its play time and the hints used, and the recap and a message say what happened.

## 3. Check your changes

From the project folder, run:

```
node tools/check-content.js
```

It reports:

- **Errors** (the game would break): a jump or `! run` to a scene that doesn't exist, a `reveal` or proof that points at nothing, a message from someone who isn't in `people`, a date in the wrong format, a photo, Moments picture or web-page picture that's missing, an emoji anywhere.
- **Warnings** (worth a look): anything that looks like an age, a flag that is tested but never set, a scene that nothing starts, a dictionary word listed twice, a picture with no description.
- **Two automatic playthroughs.** One pins everything and always takes the first choice; the other pins only the proof and takes the last choice. Both must reach the end. If one gets stuck, it says where.
- **Travel codes.** Every log point of those two playthroughs, and of six made-up players who choose at random, is turned into a travel code. Each code is then typed into a new game and must rebuild the same game. `node tools/test-codes.js` does the same with twelve made-up players (`--seeds=40` for more). It also checks that a mistyped letter or a wrong code at the start is refused, and that a code from a changed chapter goes back to that chapter's start.
- **Word counts** for each chapter, and every line marked `# REVIEW` (section 13).

The last line reads `Result: OK` when there's nothing to fix.

**In a real browser too.** If Chrome or Edge is installed, serve the game (section 2), then run `node tools/browser-playthrough.js`. It plays Chapters 0 to 2 through the actual screens, taking every step a player would. Then it tries the saves. It saves the game under a code of its own twice, checking that the second save updates the first, and checks that saving a different game under it asks first. It starts a new game, types the code on the title screen and checks that every chat and the clock come back exactly. It refuses a mistyped travel code, a travel code with the wrong code at its start, and a code that was never saved. It types the travel code into a new game and checks the chapter, clock and case board. It also loads a log point, loads long codes old and new, and loads a slot from an earlier version, checking for a recap before each load. Then it switches to light screens and Chinese labels, and loads the pilot's saved game, which starts its chapter again because the story has been rewritten since. It reports anything that breaks or any error in the browser, and saves screenshots to `tools/playthrough-shots/`. Add `--phone` to test on a phone screen with touch, or give a width and height, for example `node tools/browser-playthrough.js http://127.0.0.1:8765/ 400 820`. To run two at once, give each its own `--port=N` (any free number from 9700 up), the port the script uses to drive the browser. The script follows the story's order of events, so if you move events around, update its steps to match.

## 4. The offline copy

**With internet, use the website instead:** https://heysx8-jpg.github.io/finding-daisy/ (GitHub Pages, served from the `main` branch). It updates a minute or two after each push. On an iPhone, open it in Safari; to play full screen, tap Share, then Add to Home Screen. A phone held sideways is asked to turn upright, because the game is a phone held upright.

For playing with no internet (on a flight, say), `node tools/build-offline.js` builds `dist/finding-daisy-offline.html`. It's one file of about 500 KB with the styles, scripts and drawings inside, and it never reaches the internet. It uses the phone's own fonts in place of the web fonts, so the handwriting looks a little different. **Rebuild it after every change**, as it doesn't update itself.

To check it, run `node tools/browser-playthrough.js file:///C:/path/to/finding_daisy/dist/finding-daisy-offline.html --phone --offline`, with the real path to the project folder in place of `C:/path/to`. That plays the whole file on an emulated phone with the network switched off, and fails if anything tries to go online.

**Getting it onto a phone:** send the file however is easiest (AirDrop, WhatsApp, email, a cloud drive).

- **iPhone:** the Files app's preview can't run games, and Safari won't open files saved on the phone. Install a free app that runs web pages, such as Documents by Readdle. Then touch and hold the file in Files, choose Share, and pick Documents.
- **Android:** open the file with Chrome. If it opens in a plain viewer that says the game needs JavaScript, use "Open with" and choose Chrome.
- **Before the flight:** turn on flight mode and play for a minute. Then close the app completely, open the file again, and check that Continue brings the game back. To move a game between the online version and the offline copy, type in the travel code (it goes back to the latest log point), or copy the long exact copy from Saves and paste it in (it keeps the game exactly).

## 5. The phone and WeeChat

Sandy's phone has a home screen with the Phone, WeeChat, Mail and Notes apps in the dock, plus the Dictionary, the case board and (once she has searched for something) a Browser. **WeeChat** is the chat app. It is made up, but it works like the messaging apps people in China use every day, so the details matter:

- Four tabs: **Chats** (newest first, with red unread counts), **Contacts** (A to Z), **Discover** (Moments) and **Me** (Sandy's card, Favourites, which is the case board, plus Saves and Settings).
- **No read receipts.** Sandy never knows whether a message was read. "Typing…" shows in the title bar while someone writes.
- **Avatars are objects, never faces:** an umbrella for Sandy, a daisy for Daisy, a kettlebell for Genny, and so on.
- Tap a name at the top of a chat, or an avatar, to open that person's **profile**: their own nickname, WeeChat ID, region, "What's Up" line and Moments.
- **Moments** are posts with photos, likes and comments. As in the real thing, Sandy only sees likes and comments from her own contacts, and each person chooses how far back friends can see (three days, a month, six months or everything).
- A **long press or right click** on a message opens a menu: Copy, Favourite (pins it to the case board), Translate (shows the English) and Convert to text (for voice messages).
- When someone blocks or deletes Sandy, her next message gets a red "!" and a grey line saying why.
- Calls happen in the Phone app.

## 6. The script

Each chapter has a `script` written between backticks. It's a list of **scenes**. Each scene plays out in one chat, line by line, with typing delays.

```
=== genny_1 @genny
sandy: hey. random q - have you heard from daisy?
genny: no. why would i {wait 4}
? She hasn't answered anyone in nine days. -> genny_worried
? Forget it. -> genny_cold
```

### Lines

| Line starts with | Meaning | Example |
|---|---|---|
| `=== id @thread` | A new scene, played in that chat. Leave out `@thread` for a scene of only thoughts and commands. | `=== carl_2 @carl` |
| `name:` | A message from that person. Use the ids in `people` (`sandy`, `genny`, `guin`, `carl`, `mandy`, `mum`...). | `carl: 收到 {tr Got it.}` |
| `sys:` | A grey system line in the chat. Use the `{wx}` tag (below) for the lines the app itself would write. | `sys: {wx deleted}` |
| `~` | One of Sandy's thoughts, shown in the bar under the clock and kept in Notes, then Thoughts. | `~ Older. From Sichuan.` |
| `?` | A choice for the player. Consecutive `?` lines form one set of options. | `? Did she leave with anyone?` |
| `? [ ... ]` | An action rather than words: Sandy sends nothing herself. The lines that follow can show what she sent. | `? [Send Carl the graduation photo.]` |
| `-> id` | Jump to another scene (`-> END` stops here). | `-> c1_addr` |
| `!` | A command (see below). | `! reveal carl` |
| `#` | A note to yourself; the game ignores it. | `# REVIEW: Cantonese` |

**Choices.** A choice with `-> scene` jumps there. A choice without one carries on with the lines after the set of choices, so short branches fold back in by themselves. Use `{set flag}` on a choice to remember it, and `{if flag}` on later lines to react to it:

```
? Is this how you knew about Tokyo? {set gs_tokyo}
? Why are you showing me this now? {set gs_why}
genny: yeah. that's how {if gs_tokyo}
genny: because you're actually looking. nobody else is {if gs_why}
genny: i didn't answer her. i'm not the one who disappeared
```

If every choice in a set is hidden by its `{if}`, the set is skipped.

**Choices in a hidden chat.** A scene can wait for a choice in a chat the player can't see yet, such as a friend request Sandy hasn't sent. The choice then appears as a button on that person's profile ("Add to Contacts"). Chapter 1 uses this for Mandy: Carl sends her contact card, and Sandy adds her from it.

### Tags

Tags go in curly brackets at the **end** of a line, after the text. A line can have several.

| Tag | What it does |
|---|---|
| `{tr English}` | The English rendering shown under a Chinese line (Sandy's reading). Players can turn these off in Settings, then show one at a time with Translate. |
| `{wait 8}` | Waits 8 seconds before this line, instead of the usual typing time. |
| `{pin id}` | The message can be pinned to the case board as evidence `id` (a Pin button, or Favourite in the menu). |
| `{photo id}` | The message is that photo. The text before the tag can be empty: `sandy: {photo d-photo-grad}`. |
| `{shot id}` | The message is a screenshot (from `shots`). |
| `{voice 11}` | A voice message 11 seconds long. The line's text is what was said: it stays hidden until the player taps Convert to text. |
| `{card mandy}` | The message is a contact card for that person. Tapping it opens their profile. |
| `{call noanswer}` | A call record in the chat: `noanswer`, `declined`, `cancelled`, or the length of the call, such as `{call 2:41}`. |
| `{wx kind}` | A line the app writes itself, worded by the game (and in Chinese when the phone is set to Chinese): `request` (a friend request card; the text before the tag is the request's message), `added` ("You added … You can start chatting now"), `accepted` ("I've accepted your friend request…", sent as a message by that person), `rejected` ("Message sent, but the receiver rejected it"), `deleted` (they have deleted Sandy), `recall` ("… recalled a message") and `pat` ("… patted me"). |
| `{bounce}` | The message didn't get through: a red "!" beside it. Follow it with `sys: {wx rejected}` or `sys: {wx deleted}`. |
| `{once id}` | Messages that will be **recalled**. Split them into lines with `\|`. They show while the chat is open, with a countdown, then each turns into "… recalled a message". The player can keep one line, pinned as `id.1`, `id.2` and so on. Give `{tr}` the same number of parts. |
| `{set a b}`, `{unset a}` | Set or clear flags when this line plays (or when this choice is picked). |
| `{if ...}` | Play this line, or offer this choice, only if the condition is true (section 7). |
| `{at 2026-12-01 07:58}` | Stamps the message with that date and time (used in chat histories). |

How long recalled messages stay is the player's choice in Settings: 15 seconds, 30 seconds, or until they leave the chat. They can't save the game while recalled messages are on screen, and a game reloaded at that moment comes back with the messages already recalled.

### Commands

| Command | What it does |
|---|---|
| `! reveal a b c` | Makes hidden things appear: a chat, a mail, a photo, a history entry, a note, the iPad. |
| `! run scene` | Starts another scene in its own chat, alongside this one. |
| `! set flag`, `! unset flag` | Sets or clears a flag (or a fact, such as `! unset profile:mandy` to make a hint ask for her profile again). |
| `! clock 2026-12-02 21:40`, `! clock 23:47`, `! clock +95` | Sets the game clock to a date and time; to a time of day (the next day if that time has passed); or forward by a number of minutes. |
| `! card Title \| line` | Shows a time card, such as "Wednesday 2 December, 06:40", and keeps a log point named after its line. |
| `! thought text` | Same as a `~` line. |
| `! block mum` | That person has blocked or deleted Sandy: their Moments disappear, and their profile says so. Mark Sandy's later messages to them with `{bounce}`. |
| `! signout` | Signs Daisy's iPad out (the end of Chapter 1). From then on, only what Sandy pinned from the iPad is left. |
| `! end` | Ends the chapter: the end card, then the next chapter or the finale. |

### Chat histories

Each chat in `threads` can have a `history`: messages that were already there before the chapter starts, in the same format, each with `{at ...}`:

```
history: `
daisy: going off grid for a bit to finish the proposal {at 2026-11-21 15:12}
daisy: don't worry if i don't reply. tokyo soon xx {at 2026-11-21 15:13} {pin daisy-offgrid}
`
```

## 7. Conditions

Used in `{if ...}`, in triggers, in hints and in loose ends.

- Words separated by spaces must **all** be true: `scene:c1_addr scene:mum_1`
- `!` means "not": `!seen:d-mail-courier`
- `|` means "or": `pin:ro1.1|pin:ro1.2|pin:ro1.3`
- A bare word is a flag you set yourself: `md_no`

| Fact | True when |
|---|---|
| `scene:id` | That scene has finished |
| `start:id` | That scene has started |
| `seen:id` | The player has opened that item |
| `pin:id` | The player has pinned it |
| `reveal:id` | It has been revealed |
| `open:thread` | The player has opened that chat |
| `profile:id` | The player has opened that person's profile |
| `moments:id` | The player has looked at that person's Moments, on their profile or in the feed |
| `blocked:id` | That person has blocked Sandy (`! block`) |
| `device:ipad` | The iPad is out of its box |
| `unlocked:id` | The iPad or a locked note has been unlocked |
| `solved:q-id` | That case-board question is solved; `solved:ch1` means all of the chapter's questions |
| `once-open:id`, `once-gone:id` | Recalled messages have appeared, or have been recalled |
| `chapter:ch1`, `ended:ch1` | That chapter has started, or ended |
| `ipad-signed-out` | The iPad has been signed out |

## 8. Triggers

Triggers make things happen when a condition becomes true. Each fires once.

```
{ when: 'scene:c1_addr scene:mum_1', delay: 4, do: 'clock 2026-12-02 06:40; card Wednesday 2 December, 06:40 | Sandy barely slept.; run mum_2' }
```

- `delay` is in seconds, scaled by the player's text speed.
- `do` holds commands without the `!`, separated by `;`. That means **a card or thought inside a trigger can't contain a `;`**: write it as a scene line instead, or use a full stop.

## 9. People

Each person in `people` looks like this:

```
mandy: { name: 'Mandy', nick: 'Mandy', wxid: 'gen_1112', region: 'Chengdu, Sichuan', regionZh: '四川 成都', sign: '巴适', signTr: 'Sichuanese: nice and easy, just right', avatar: 'chilli', moments: '3d', lang: 'zh' }
```

| Field | What it is |
|---|---|
| `name` | What Sandy has saved them as. It shows in chats and lists. |
| `nick`, `nickTr` | Their own WeeChat nickname (shown on the profile when it differs from `name`), and its English. |
| `wxid` | Their WeeChat ID. It can be a clue: Mandy's is `gen_1112`. |
| `region`, `regionZh` | Where their profile says they are, in English and in Chinese. |
| `sign`, `signTr` | Their "What's Up" line, and its English. |
| `avatar` | One of the drawn objects: `brolly`, `daisy`, `kettlebell`, `quote`, `case`, `peony`, `chilli` or `blank` (the grey default). New ones go in `ui.js`, as objects, never faces. |
| `moments` | How far back friends can see their Moments: `'3d'`, `'1m'`, `'6m'` or `'all'`. |
| `lang: 'zh'` | The lines the app writes for them, such as "I've accepted your friend request", are in Chinese. |
| `me: true` | Sandy. |

People who only appear in calls (`josh`, `officer`) need only a `name`.

## 10. Items

All items take `id` and an `owner`: `'daisy'` for things on her iPad, `'sandy'` for things on Sandy's phone. Add `hidden: true` to keep an item out of sight until a `reveal` command, and `think: '...'` for Sandy's thought the first time the player opens it.

| Section | Fields |
|---|---|
| `threads` | `id`, `with` (a person), `name`, `sub` (shown as the Description on their profile), `kind: 'call'` for phone calls, `history`, `hidden` |
| `mail` | `from`, `to`, `date`, `subject`, `body`; `tr` for an English version of a Chinese email; `letter: true` for paper post |
| `history` | `at`, `title`, `site`; `tr` (English title); `page` and `pageTr` (what the page shows); `img` and `imgAlt` (a picture on the page, and its description); `loose: true` puts it under Loose ends on the case board. With `owner: 'sandy'`, the page is one of Sandy's own searches, in the Browser on her phone. |
| `photos` | `src` (file in `art/`), `taken`, `tz`, `place`, `caption`, `alt` (a description for screen readers: keep it in step with the drawing), `from`, `screenshot: true` |
| `notes` | `title`, `edited`, `body` (lines starting `[x]` or `[ ]` become a checklist); `lock` (below) |
| `shots` | `title`, `sub`, `contact`, `lines: [{ at, text }]` |
| `moments` | `who`, `at`, `text`, `tr`, `photos: [{ src, alt }]`, `place`, `likes: ['daisy']`, `comments: [{ who, text, tr }]`, `think`. A post only shows once the clock has passed `at`, if its author is Sandy's contact and the post falls inside the author's `moments` window. |
| `loose` | `id`, `when`, `q`, `note`: a question Sandy can't answer yet. Once `when` is true it sits under Loose ends on the case board, marked "Still to work out", until a later chapter answers it. |

A **lock** (the iPad, or a note) looks like this:

```
lock: {
  hint: 'my person',
  codes: ['1211', '1112'],
  wrong: {
    '1029': 'That\u2019s her own birthday. "My person" isn\u2019t Daisy.',
    '*': 'Not that. "My person." Who did Daisy call her person?',
    stuck: 'Her person was Genny... there\u2019s a cake somewhere in her photos.'
  }
}
```

`wrong` gives Sandy's reaction to a particular code, to any other code (`'*'`), and after three wrong tries (`stuck`).

**Apostrophes.** Inside `'single quotes'`, write a curly apostrophe as `\u2019` (`'Daisy\u2019s iPad'`), or the string ends early. Inside the backtick script you can type `'` freely, but never a backtick.

## 11. The case board

```
{
  id: 'q1-woman', q: 'Who is the woman in the bar photo?',
  options: ['Genny', 'Guin', 'Mandy, "Miss Sichuan"', 'A stranger'],
  answer: 2,
  proof: ['d-photo-beach', 'carl-bar'],
  wrongs: { 0: 'Genny\u2019s on a placement in the Kimberley...', 3: '...' },
  weak: 'That shows the woman. It doesn\u2019t show who she is.',
  right: 'The same chilli tattoo as in the 2019 beach photo...'
}
```

- `answer` counts from 0, so `2` is the third option.
- `proof` lists the evidence that counts as proof: any one of them will do. Evidence is an item id or a pinned-message id.
- `wrongs` is what Sandy thinks of each wrong option; `weak` is for the right answer with the wrong evidence; `right` is her conclusion.
- `evidence` (another section) gives pinned messages a readable label on the board, with `tr` for Chinese.

## 12. Hints and the dictionary

**Hints** are what Sandy says when the player presses the light bulb. The game shows the **first** hint whose `when` is true, so keep them in story order:

```
{ when: 'scene:c1_noaddr !seen:d-mail-courier', text: 'Carl needs her parents\u2019 address. ...' }
```

**Dictionary** entries underline the word wherever it appears; tapping it shows the entry:

```
{ term: '搞掂', reading: 'gaau2 dim6', lang: 'Cantonese', gloss: 'done, sorted' }
```

## 13. House rules and language

- **No surnames**, except Daisy's family name, Lin (林).
- **No ages** anywhere, including birth years. Relative age ("much older") is fine. The check warns about anything that looks like an age.
- **No emojis** anywhere: text, art or file names. The check treats an emoji as an error. The chat app has no emoji button either.
- **No real brands.** Shops, airlines, banks, products and the art are all made up. The one exception is the chat app's name, WeeChat, a deliberate play on WeChat chosen on 22 December 2026. No logo or wording is copied from a real app.
- Everything the game itself says (menus, cards, Sandy's thoughts, the case board) is in **British English**, with dates as day month year.
- Characters keep **their own voices**, and they should sound nothing alike. Genny is curt and cold, in lower case with US spelling (a clue: never "correct" it). Daisy is lower case, sweet on the surface and passive-aggressive underneath, and says "honestly" just before she lies. Guin is relentlessly cheerful, with British spelling, proper capitals and exclamation marks. Sandy writes in sentence case. The Melbourne university, Daisy's bank and the loan apps write Australian English.
- Every Chinese line gets a `{tr ...}` rendering, and dialect words go in the dictionary.
- Mark Cantonese, Sichuanese and Chongqing lines with a `# REVIEW: ...` comment above them. The check lists them all, so they can go to a native speaker in one batch.

**Waiting for native-speaker review** (from the check, 22 December 2026):

| Where | Line | Why |
|---|---|---|
| ch0, `c0_cliff` | 唔好再搵佢喇。 / 佢冇事。 / 你再搞下去，对哪个都莫得好处，晓得不？ | Cantonese, then Sichuanese, from one sender |
| ch1, `c1_guin` | Guin: 莫得, 晓得不. That's Sichuanese. People in Chongqing say it too... | Is Guin's comment on usage accurate? |
| ch1, `c1_guin` | Guin: 我叫佢帮手。 | Natural Cantonese from someone from Chongqing? |
| ch1, `c1_addr` | Carl: ok 搞掂。晚点同你讲 | Mandarin with Cantonese mixed in |
| ch1, `mandy_1` | The whole of Mandy's conversation | Sichuanese and Cantonese mixed: does it sound like a Chengdu woman who has lived in Guangzhou for years? |
| ch1, `guin_mandy` | Guin on how Mandy writes 佢 | Is the observation plausible? |
| ch2, `c2_carl_1` and `c2_carl_2` | Carl's lines, including 黛黛, 躲债 and 猜的嘛 bro | Does he sound like a young man raised in Guangzhou? Would he call Daisy 黛黛? |
| ch2, `c2_carl_slip` and `c2_carl_after` | Carl's message sent to the wrong chat (Mandy要的那三个，钱转她了 / 叫她嘴巴紧点 / S姐说这礼拜就这样), then 发错了 bro。群里的，别管哈 and 生意群 bro 手机壳的 lol | Is this how someone would write to a group, and then cover for it? |
| ch1, `c1_addr` and `carl_bar` | Carl: 今晚加班，明天下班过去; 说她也不上班，天天来喝，也不知道钱哪来的 | Natural for a young man in Guangzhou? |
| ch1, history | The forum post 【有偿】英国永居 担保配偶签证 价格面议 and its replies; the betting app's page (潮汐体育, 邀请码, 首充翻倍) | Natural forum and promotion wording? Is 英国永居 what people call UK settlement? |
| ch2, history | The promoter's page (一帆 · 财经内参 · 体育, 量子芯片概念股, 爆仓了怎么办？加群一对一指导) | Natural wording for a tips account? |
| ch2, `c2_guin_2` | Guin on 懂的都懂 and 擦得干净，什么都不留 | Is this how people talk about drugs online? |
| ch2, history | The forum thread about 白色橡皮, the KIERU shop page, the enforcement record | Natural forum slang (蹦迪, 迷药, 断片)? Correct legal terms (被执行人, 保证人, 限制高消费)? |
| ch1 and ch2, profiles | Mum's nickname 岁月静好 and line 家和万事兴; Mandy's 巴适; Carl's 手机壳 批发零售 代发 ok la | Do they fit the people? |
| `ui.js` | The chat app's Chinese labels (Settings, then the phone's language) | Natural, without copying a real app's wording? |
| Story bible | Mandy's real given name 跟弟, and Daisy writing "Gen" as 根 | Does 根 read as a tender nickname for 跟弟? |

## 14. Adding a chapter

1. Copy `ch2.js` to `ch3.js` and empty it, keeping the shape: `FD.chapter({ id: 'ch3', ... })`.
2. Add `<script src="content/ch3.js"></script>` to `game/index.html`, after `ch2.js` and before `saves.js`.
3. End Chapter 2's last scene with `! end` as now: the game moves on to the next chapter in the order the files load. The finale only appears after the last chapter.
4. Write the new chapter's `start: { clock: '...', run: 'first_scene' }`, then run the check.
5. Add the new chapter's steps to `tools/browser-playthrough.js`.

## 15. Art

The photos are SVG drawings in `game/art/`. To change one, edit the file and keep the same name, or add a new file and point the photo's `src` at it. Keep the photo's `alt` text in step with what the drawing shows, and keep real brands, logos, faces and readable real-world text out of the art. Portrait (600 by 800) and landscape (800 by 600) both work: an opened photo shows whole, and a photo sent in a chat shows as a thumbnail cut to at most 260 pixels high.

# Finding Daisy

A found-phone mystery game. You play Sandy, in London, looking for her friend Daisy, who has gone silent in Melbourne. You have Sandy's phone, Daisy's old iPad, and a few people who may not be telling you everything. You chat in WeeChat, a made-up messaging app that works like the ones people in China use every day. You dig through mail, browser history, photos and Moments, and answer questions on a case board.

Chapters 0 to 2 are playable, about an hour in all. The game is plain HTML, CSS and JavaScript, with no build step and no packages.

**Content note:** a missing person, debt and gambling, drug use, the fear that someone was drugged without knowing, blackmail, and a family cutting someone off. Nothing is shown explicitly.

## Play it

**In a browser: https://heysx8-jpg.github.io/finding-daisy/**

It works on a computer, a tablet or a phone held upright, and every push to `main` updates it a minute or two later. On an iPhone, open the link in Safari. To play full screen with its own icon, tap Share, then Add to Home Screen, and play from the icon.

The game saves itself in the browser as you play. To keep a game, tap the save icon at the top, make up a code of your own (such as `harbour`) and save; type the code again later to carry on. Safari can clear a website's saves if you don't visit it for a week or so (a Home Screen icon keeps its own), so before a long break also write down the travel code shown under your code: it works in any browser, and takes you back to your latest log point.

Other ways to play:

- **From the folder:** open `game/index.html` in a browser. It needs the internet only for its fonts.
- **Served:** run `python -m http.server 8765 --directory game` from this folder, then open `http://127.0.0.1:8765/`.
- **Offline:** `dist/finding-daisy-offline.html` is the whole game in one file that never goes online, for a phone on a flight, say. `docs/how-to-edit.md` (section 4) explains how to get it onto a phone.

## Change it

Every word of the story is in `game/content/ch0.js`, `ch1.js` and `ch2.js`. `docs/how-to-edit.md` explains the script format. After a change:

```
node tools/check-content.js        # finds mistakes and plays the story through twice
node tools/browser-playthrough.js  # plays it through the real screens in Chrome or Edge (serve the game first)
node tools/build-offline.js        # rebuilds dist/finding-daisy-offline.html
```

The tools need Node 22 or later; the browser playthrough also needs Chrome or Edge.

## What's where

| Path | What it is |
|---|---|
| `game/` | The game: `index.html`, the engine, saves, screens and styles, the chapters in `content/`, the drawings in `art/`, and the home-screen icon |
| `index.html` | The website's front door: it sends visitors to `game/` |
| `tools/` | The content check, the browser playthrough, the offline builder, and a save from the pilot used by the tests |
| `dist/` | The one-file offline copy |
| `docs/how-to-edit.md` | How to write and check the story |
| `docs/roadmap.md` | Where the game stands, and what's next |
| `docs/story-bible.md` | The truth of the story. **It gives away the whole mystery.** |
| `Game-Daisy.md` | The original story notes (spoilers too) |

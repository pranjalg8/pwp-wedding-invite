# Pranjal & Paridhi: wedding invite site

A static, no-build website for GitHub Pages. 14 and 15 February 2027, Royal Pepper Hotels & Resorts, Kathuwas.

Everything here is public. Never add keys, PINs, guest lists, phone numbers or bills.

## Edit the content

All text lives in `config.js`: functions per day, dress hints, themes and venue map links.

- **Exact map pins:** Royal Pepper is pinned by its Google place ID (`place`), with `maps` and `embed` set in `config.js`; the planner's stay site carries the same link, so the programme's links match. For another place, open it in Google Maps, press Share, and paste the link as `maps` (and the embed `src` as `embed`). Without one, the buttons use a Google Maps search.
- **Timings:** come from the planner (Functions, "Show the time on the invite"). They follow the 1 Dec family schedule, which is later than the R20 card: Mehndi 11:30 am, Tilak 2 pm, Sangeet 6:30 pm and Sagai 7 pm on 14 Feb; Haldi 11:30 am and the wedding from 5:30 pm on 15 Feb. `config.js` keeps the same times as the copy shown until the planner answers. A time with no end shows as "From …", and the calendar file then books two hours.
- **Photos:** drop images in `photos/` and list them in `photos/manifest.json` as `{ "photos": [{ "src": "photos/one.jpg", "alt": "…" }] }`. Keep each under about 300 KB.
- **Look:** Papa's final card (R20, "Mor Jharokha"): a jharokha with bougainvillea, peacocks and a lotus pond, in cream, blush, maroon and gold. `art/` holds cuts of the card's own pages: the cover with its Hindi text cleared from the arch window (`cover-*.jpg`, the English names are set over it), the arch top and lotus pond of an inside page for the RSVP card and the peacocks and pond for the footer. Fonts: Great Vibes, Cinzel and Cormorant Garamond, in five sizes, nothing under 14px. Colours and sizes are at the top of `styles.css`.
- **After changing a `.js` or `.css` file:** run `node tools/stamp.mjs`. It puts each file's version on its link in every page (`app.js?v=…`), so a guest's browser never mixes an old and a new file after an update. The tests fail if a version is out of date.
- **Share preview:** `og.png` (1200 x 630). After the site URL is known, change `og:image` in `index.html` to the full URL, because WhatsApp needs an absolute link.

## The jharokha page

`jharokha/` is a second look for the same invite, built in December from two invites Paridhi liked. It is on the site since 17 December, and since that afternoon the planner's invite site address ends in `jharokha/`, so the personal links the planner makes open this page (`/jharokha/?code=…`). A link made before that still opens the page it was made for. With a personal link the page greets the household above the invitation line, in the planner's words ("Namaste Mohan ji", "Dear Kabir").

- **Three cards, three plain links:** a plain link (no household code) shows the two-day card. `/15feb/` shows the card for guests invited on 15 February only, and `/baraat/` the card for guests invited to the wedding that evening, from the Baraat: one day in the programme, no Sangeet dress (and no Haldi dress from the Baraat), "Monday, 15 February 2027" as the date, and a countdown to that day or to the Baraat. Those two are short pages that carry their own link preview (`og-15feb.png`, 15 February alone) and then open `/jharokha/?card=15feb` or `/jharokha/?card=baraat`; `seal-v3/` reads `?card=` the same way. A plain link never takes a reply and never asks about rooms. With a personal link the planner decides the card, and a household invited from the Baraat is asked for no room and no arriving or leaving dates.

- **Same content, same RSVP:** it loads `config.js`, `seal-v3/mode.js`, `seal-v3/strings.js`, `seal-v3/app.js` and `after.js` unchanged, so the programme, the times from the planner, the languages, the photos rule and the reply form are the live ones. Its own files are `jharokha/index.html`, `jharokha.css`, `scenes.js` (everything that moves) and `words.js` (its few extra labels, English and Hindi; the Hindi is a first draft for the family to check).
- **What is new:** an envelope with the wax seal that opens on a tap, petals over the jharokha, wine bands with scalloped edges, the date behind two shutters that slide open, a countdown, a small painted picture for each function, the dress themes as arches to swipe, the roka photos (one as a print, one framed) and the reply as a letter rising from an envelope. No library is used: plain HTML, CSS and JavaScript.
- **Music:** the note button in the bar, beside the language switch. It starts with the tap that opens the envelope and stops whenever the page is hidden, the phone is locked or the page is closed; it comes back only if it was on. Until a track is chosen it plays a stand-in made in the browser by `jharokha/tune.js`: a tanpura drone, a slow santoor-like melody of our own in Raag Yaman and a swarmandal sweep, with no sound file. To use a real track, add the file (for example `jharokha/music.mp3`, under about 1.5 MB, and only music we may publish) and name it in `data-track` on `<audio id="music">` in `jharokha/index.html`.
- **Designer review, 16 December:** nine of its twelve changes are built here. English numerals are lining figures everywhere (a `font:` shorthand had undone the live page's fix). The polka dots are gone: the envelope, the shutters and the wide-screen surround wear a jaali drawn in `jharokha.css`. There are two frame shapes only, the card's scalloped arch (the date window and the dress themes) and one gold-ruled panel (everything else). Every programme row starts from the left, with flat painted pictures in place of line icons. The phone bar is 44px tall and holds the music button. The date window and the dress arches are filled: a lotus, the weekdays, a larger date and larger names, sized against the arch in the page's own faces. The lines under each function are upright at body size. Hindi headings are set in Amita, already loaded for the names. The monogram stays on the seal and in the footer only. Not built: the date on the first screen (turned down), the guest's name on the envelope, and the photos (done earlier). The family names came on 17 December from the family's printed card: grandparents and parents under each name and the hosts' line, without the card's list of relatives or its phone numbers. `tests/jharokha.test.mjs` holds a check for each fix.
- **Less motion:** with "reduce motion" on, the envelope fades, nothing falls, the date is shown at once and the letter is already out.

## The full-screen envelope page (`utsav/`)

A third look, for review: a full-screen embossed envelope with our wax seal, gold dust, a moving palace scene, torn-paper bands, a strip to swipe off the date, confetti and a countdown, the painted functions, a dress rack, a photo stack and a reply letter that seals itself. Plain HTML, CSS and JavaScript.

- **Three cards, two families:** `/utsav/` shows both days, `?card=15feb` that day only, `?card=baraat` that evening only. Add `order=pranjal` for the Gupta family's invitation (his name first, the Baraat at 5 pm). Words, times and the reply service are the same as `next/invite-pwp-*`; change both together.
- **Replies:** on localhost nothing is sent. Add `?fail=1` there to see the failed-reply message.
- **Art:** `tools/utsav/make_envelope.py` draws the envelope and seal, `make_hero.py` films the palace painting (needs ffmpeg), and `make_assets.py` makes phone-sized copies of the pictures in `next/`. All need Python with numpy, opencv-python and Pillow.
- **Music:** "Indian Wedding" by India_Happy, Pixabay Content License (see `next/MUSIC-CREDITS.md`). It starts with the seal and stops when the page is hidden, locked or closed.

## Run locally

```bash
python3 -m http.server 8123
```

Open http://localhost:8123.

## RSVP

Each invited household gets a personal link from the planner (Guests > Replies). The form sends answers to the planner's `invite-rsvp` function. They wait in the planner until they are reviewed, and nothing reaches the guest list before that.

## Publish on GitHub Pages

1. Create a public repository named `pwp-wedding-invite` and push `main` to it.
2. In the repository, open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.
3. In the planner, open **Guests > Replies** and enter the invite site address. Personal links are that address with the household's code, so it also picks the page: `https://pranjalg8.github.io/pwp-wedding-invite/jharokha/` since 17 December.

The share preview in `index.html` uses that address. If the repository gets another name, update `og:url` and `og:image` too.

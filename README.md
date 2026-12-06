# Pranjal & Paridhi: wedding invite site

A static, no-build website for GitHub Pages. 14 and 15 February 2027, Royal Pepper Hotels & Resorts, Kathuwas.

Everything here is public. Never add keys, PINs, guest lists, phone numbers or bills.

## Edit the content

All text lives in `config.js`: functions per day, dress hints, stay options, themes and venue map links.

- **Exact map pins:** Royal Pepper is pinned by its Google place ID (`place`), with `maps` and `embed` set in `config.js`; the planner's stay site carries the same link, so the programme's links match. For another place, open it in Google Maps, press Share, and paste the link as `maps` (and the embed `src` as `embed`). Without one, the buttons use a Google Maps search.
- **Timings:** come from the planner (Functions, "Show the time on the invite"). They follow the 1 Dec family schedule, which is later than the R20 card: Mehndi 11:30 am, Tilak 2 pm, Sangeet 6:30 pm and Sagai 7 pm on 14 Feb; Haldi 11:30 am and the wedding from 5:30 pm on 15 Feb. `config.js` keeps the same times as the copy shown until the planner answers. A time with no end shows as "From …", and the calendar file then books two hours.
- **Photos:** drop images in `photos/` and list them in `photos/manifest.json` as `{ "photos": [{ "src": "photos/one.jpg", "alt": "…" }] }`. Keep each under about 300 KB.
- **Look:** Papa's final card (R20, "Mor Jharokha"): a jharokha with bougainvillea, peacocks and a lotus pond, in cream, blush, maroon and gold. `art/` holds cuts of the card's own pages: the cover with its Hindi text cleared from the arch window (`cover-*.jpg`, the English names are set over it), the arch top and lotus pond of an inside page for the RSVP card, a jharokha strip for Stay, and the peacocks and pond for the footer. Fonts: Great Vibes, Cinzel and Cormorant Garamond, in five sizes, nothing under 14px. Colours and sizes are at the top of `styles.css`.
- **The envelope and the invitation:** a household opening its personal link first sees the card in an envelope with a wax seal, once per visit; tapping the seal opens it. The invitation's words for each card (two days, 15 February, wedding only) are under `invitation` in `config.js`.
- **Preview a card:** add `?card=both`, `?card=day2` or `?card=wedding` to the site address to see that card, envelope included, with the reply form closed.
- **Share preview:** `og.png` (1200 x 630). After the site URL is known, change `og:image` in `index.html` to the full URL, because WhatsApp needs an absolute link.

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
3. In the planner, open **Guests > Replies** and enter `https://pranjalg8.github.io/pwp-wedding-invite/` as the invite site address.

The share preview in `index.html` uses that address. If the repository gets another name, update `og:url` and `og:image` too.

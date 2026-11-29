# Carhartt Guesser

Two daily guessing games for Carhartt workwear. Every day everyone gets the same
puzzle, with **six tries** to solve it.

## Modes

### Price (`index.html`)

Guess the US list price of today's product.

- **Within 5%** of the price is a win.
- **Within 25%** shows as *close*, with an arrow telling you to go higher or lower.
- Every miss unlocks another clue about the product.
- Stats, streaks and a guess distribution are saved in your browser, and you can
  share an emoji summary of your game (no spoilers).

### Jacket (`jacket.html`)

Name today's mystery jacket, or type its **style number** (e.g. `103828`,
`J131`). The search box suggests matches as you type. Each guess is compared to
the mystery jacket on seven attributes:

| Tile | Green | Yellow |
| --- | --- | --- |
| Line (Core, Montana, Full Swing…) | same | — |
| Shell | same | both are duck canvas |
| Lining, Hood, Fit | same | — |
| Warmth rating (1–4) | same | off by one (arrow points to the answer) |
| Price | same | within 20% (arrow points to the answer) |

The jacket starts as a silhouette and is revealed when the game ends. The
two modes have separate stats and streaks.

Both games change at midnight, your local time. Puzzle #1 is 2026-11-29.

## Photos

Products show an openly licensed photo when one exists, with the photographer's
credit and license, and fall back to an illustration otherwise. Every product
card has an **"Own this? Submit a photo"** link. It opens a prefilled GitHub
issue form (`.github/ISSUE_TEMPLATE/photo.yml`) where players upload their own
photo and license it under CC BY 4.0. Submitting needs a GitHub account. In
Jacket mode the link only appears after the game ends, because it names the
answer.

As of launch, no product has a photo. Wikimedia Commons has no Carhartt photos
that can be matched to a specific product. See [`photos/README.md`](photos/README.md)
for how to accept a submission.

## Running it

It's a static site with no build step. ES modules need to be served over HTTP,
so opening `index.html` straight from disk won't work:

```sh
npm start          # or: python3 -m http.server 8000
# open http://localhost:8000
```

Run the tests (Node 18+):

```sh
npm test
```

### Deploying to GitHub Pages

Settings → Pages → *Deploy from a branch* → pick your branch and `/ (root)`.
That's it; there's nothing to build.

## Practice / testing other days

Add `?day=N` to the URL to play puzzle #N, e.g. `/?day=12` or `/jacket.html?day=3`. Practice games are
saved separately and never count toward your stats or streak.

## Project layout

| File | What it does |
| --- | --- |
| `index.html`, `jacket.html`, `style.css` | The two game pages and shared styles (light and dark themes) |
| `js/data.js` | **Price-mode catalog**: names, prices, colors, clues |
| `js/jackets.js` | **Jacket-mode catalog**: style numbers and attributes |
| `js/daily.js` | Shared pure logic: daily pick, price grading, stats, share text |
| `js/jacket-logic.js` | Jacket-mode pure logic: attribute comparison, search, share text |
| `js/art.js` | Fallback SVG illustrations per product category, tinted to each colorway |
| `js/photos.js`, `js/config.js` | Photo display with attribution, submit-a-photo link, accepted licenses |
| `photos/` | Product photo files, plus how to add them |
| `js/ui.js` | Shared browser helpers: storage, toasts, dialogs, countdown, clipboard |
| `js/price.js`, `js/jacket.js` | Page controllers for each mode |
| `tests/` | `node --test` unit tests |

## Adding or updating products

Edit `js/data.js`. Each product needs a unique `id`, a `price`, a `color`, 3–5
`clues`, and an `art` key from `js/art.js` (`beanie`, `cap`, `jacket`, `coat`,
`vest`, `hoodie`, `tee`, `longsleeve`, `flannel`, `pants`, `pants-double`,
`shorts`, `bib`, `coverall`, `backpack`, `gloves`, `socks`, `boot`). Run
`npm test` afterwards; it checks every entry.

For jackets, edit `js/jackets.js`. Attribute values must come from the
vocabulary listed at the top of that file (the tests enforce it). No two jackets
may have identical tiles, or players couldn't tell them apart.

> **Note:** prices are approximate list prices and drift over time. Check them
> against carhartt.com before you rely on them. The 5% win window absorbs small
> differences.

In `js/jackets.js`, a comment on each entry says which facts were checked
against Carhartt and retailer listings and which are estimates.

The daily order is a seeded shuffle of the catalog, so **adding, removing or
reordering products reshuffles which product lands on which day**, past puzzles
included. Editing an entry in place (price, clues) is safe. If you want to grow
the catalog, do it before launch, or accept that the order changes once.

## Disclaimer

Fan-made and unofficial. Not affiliated with or endorsed by Carhartt, Inc.
"Carhartt" is a trademark of its owner. No brand artwork or product photography
is used; all illustrations are original.

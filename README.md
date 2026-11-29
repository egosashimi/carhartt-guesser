# Carhartt Guesser

A daily price-guessing game for Carhartt workwear. Every day everyone gets the
same product, and you have **six tries** to guess its US list price.

- **Within 5%** of the price is a win.
- **Within 25%** shows as *close*, with an arrow telling you to go higher or lower.
- Every miss unlocks another clue about the product.
- Stats, streaks and a guess distribution are saved in your browser, and you can
  share an emoji summary of your game (no spoilers).

The puzzle changes at midnight, your local time. Puzzle #1 is 2026-11-29.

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

Add `?day=N` to the URL to play puzzle #N, e.g. `/?day=12`. Practice games are
saved separately and never count toward your stats or streak.

## Project layout

| File | What it does |
| --- | --- |
| `index.html`, `style.css` | Page and styles (light and dark themes) |
| `js/data.js` | **Product catalog**: names, prices, colors, clues |
| `js/daily.js` | Pure game logic: daily product pick, grading, stats, share text |
| `js/art.js` | Original SVG illustrations per product category, tinted to each colorway |
| `js/main.js` | DOM wiring, storage, dialogs, sharing |
| `tests/` | `node --test` unit tests |

## Adding or updating products

Edit `js/data.js`. Each product needs a unique `id`, a `price`, a `color`, 3–5
`clues`, and an `art` key from `js/art.js` (`beanie`, `cap`, `jacket`, `coat`,
`vest`, `hoodie`, `tee`, `longsleeve`, `flannel`, `pants`, `pants-double`,
`shorts`, `bib`, `coverall`, `backpack`, `gloves`, `socks`, `boot`). Run
`npm test` afterwards; it checks every entry.

> **Note:** prices are approximate list prices and drift over time. Check them
> against carhartt.com before you rely on them. The 5% win window absorbs small
> differences.

The daily order is a seeded shuffle of the catalog, so **adding, removing or
reordering products reshuffles which product lands on which day**, past puzzles
included. Editing an entry in place (price, clues) is safe. If you want to grow
the catalog, do it before launch, or accept that the order changes once.

## Disclaimer

Fan-made and unofficial. Not affiliated with or endorsed by Carhartt, Inc.
"Carhartt" is a trademark of its owner. No brand artwork or product photography
is used; all illustrations are original.

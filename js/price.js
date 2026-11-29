// "Price" mode: guess today's product's list price.
import { PRODUCTS } from "./data.js";
import { renderProductImage, submitPhotoLink } from "./photos.js";
import {
  MAX_GUESSES, productIndexFor, grade, parseGuess, formatPrice,
  shareText, recordResult, liveStreak, emptyStats,
} from "./daily.js";
import {
  $, store, resolvePuzzle, toast, shake, copyText, startCountdown,
  renderStatsDialog, practiceNote, shareButton, wireChrome,
} from "./ui.js";

const { todayIndex, dayIndex, practice, puzzle } = resolvePuzzle();
const product = PRODUCTS[productIndexFor(dayIndex, PRODUCTS.length)];

const gameKey = `cg:${practice ? "practice" : "game"}:${dayIndex}`;
const game = store.get(gameKey, { guesses: [] });
let stats = { ...emptyStats(), ...store.get("cg:stats", {}) };

const isWon = () => game.guesses.some((g) => grade(g, product.price).result === "win");
const isOver = () => isWon() || game.guesses.length >= MAX_GUESSES;

// ---------- Rendering ----------
function renderProduct() {
  renderProductImage($("product-art"), product, { alt: product.name });
  $("photo-cta").append(submitPhotoLink(product.name, product));
  $("product-type").textContent = product.type;
  $("product-color").textContent = product.color.name;
  $("swatch-dot").style.background = product.color.hex;
  $("product-name").textContent = product.name;
  $("puzzle-label").textContent = practice ? `Practice · Puzzle #${puzzle}` : `Daily #${puzzle}`;
}

let shownClues = null;
function renderClues() {
  const misses = game.guesses.filter((g) => grade(g, product.price).result !== "win").length;
  const revealed = isOver() ? product.clues.length : Math.min(misses, product.clues.length);
  const list = $("clues");
  list.innerHTML = "";
  product.clues.forEach((clue, i) => {
    const li = document.createElement("li");
    const label = document.createElement("b");
    label.textContent = `Clue ${i + 1}`;
    li.append(label);
    if (i < revealed) {
      li.append(clue);
      if (shownClues !== null && i >= shownClues) li.classList.add("new");
    } else {
      li.classList.add("locked");
      li.append(`Unlocks after guess ${i + 1}`);
    }
    list.append(li);
  });
  shownClues = revealed;
}

let shownGuesses = null;
function renderBoard() {
  const list = $("guesses");
  list.innerHTML = "";
  for (let i = 0; i < MAX_GUESSES; i++) {
    const li = document.createElement("li");
    li.className = "row";
    const n = document.createElement("span");
    n.className = "n";
    n.textContent = i + 1;
    li.append(n);
    const g = game.guesses[i];
    if (g === undefined) {
      li.append(document.createElement("span"));
    } else {
      const { result, direction } = grade(g, product.price);
      li.classList.add("filled", result);
      if (shownGuesses !== null && i >= shownGuesses) li.classList.add("new");
      const amt = document.createElement("span");
      amt.className = "amt";
      amt.textContent = formatPrice(g);
      const pill = document.createElement("span");
      pill.className = `pill ${result}`;
      if (result === "win") {
        pill.textContent = "✓ Got it";
      } else {
        const arrow = direction === "higher" ? "⬆" : "⬇";
        pill.textContent = `${arrow} ${result === "close" ? "Close, " : ""}${direction}`;
      }
      li.append(amt, pill);
    }
    list.append(li);
  }
  shownGuesses = game.guesses.length;
}

function renderEnd() {
  const over = isOver();
  $("guess-form").hidden = over;
  $("result").hidden = !over;
  if (!over) return;
  const n = game.guesses.length;
  const cheers = ["Bullseye!", "Sharp eye!", "Nailed it!", "Solid work!", "Got there!", "Phew!"];
  $("result-title").textContent = isWon() ? cheers[n - 1] : "Out of guesses";
  $("result-price").textContent = formatPrice(product.price);
}

function openStats() {
  renderStatsDialog(stats, {
    streak: practice ? stats.currentStreak : liveStreak(stats, todayIndex),
    highlight: !practice && isWon() ? game.guesses.length - 1 : -1,
    footer: practice ? practiceNote() : isOver() ? shareButton(share) : null,
  });
  $("stats-dialog").showModal();
}

function render() {
  renderClues();
  renderBoard();
  renderEnd();
}

// ---------- Actions ----------
function submitGuess(e) {
  e.preventDefault();
  if (isOver()) return;
  const input = $("guess-input");
  const value = parseGuess(input.value);
  const reject = (msg) => { toast(msg); shake($("guess-form")); };
  if (value === null) return reject("Enter a price like 49.99");
  if (game.guesses.includes(value)) return reject("You already guessed that");

  game.guesses.push(value);
  store.set(gameKey, game);
  input.value = "";
  render();

  if (isOver()) {
    if (!practice) {
      stats = recordResult(stats, dayIndex, isWon(), game.guesses.length);
      store.set("cg:stats", stats);
    }
    setTimeout(openStats, 1100);
  } else {
    input.focus();
  }
}

function share() {
  const text = shareText({ puzzle, guesses: game.guesses, price: product.price, won: isWon() });
  copyText(`${text}\n${location.origin}${location.pathname}`);
}

// ---------- Boot ----------
renderProduct();
render();
startCountdown($("countdown"), { todayIndex, practice });
$("guess-form").addEventListener("submit", submitGuess);
$("share-btn").addEventListener("click", share);
wireChrome({ helpKey: "cg:seenHelp", onStats: openStats });

// "Jacket" mode: identify today's mystery jacket by name or style number.
import { JACKETS } from "./jackets.js";
import { renderProductImage, hasPhoto, submitPhotoLink } from "./photos.js";
import { productIndexFor, recordResult, liveStreak, emptyStats } from "./daily.js";
import {
  JACKET_MAX_GUESSES, JACKET_SEED, compareJackets, searchJackets, resolveGuess, jacketShareText,
} from "./jacket-logic.js";
import {
  $, store, resolvePuzzle, toast, shake, copyText, startCountdown,
  renderStatsDialog, practiceNote, shareButton, wireChrome,
} from "./ui.js";

const { todayIndex, dayIndex, practice, puzzle } = resolvePuzzle();
const answer = JACKETS[productIndexFor(dayIndex, JACKETS.length, JACKET_SEED)];
const bySku = new Map(JACKETS.map((j) => [j.sku, j]));

const gameKey = `cj:${practice ? "practice" : "game"}:${dayIndex}`;
// Saved games store SKUs; drop any that no longer exist in the catalog.
const game = store.get(gameKey, { guesses: [] });
game.guesses = game.guesses.filter((sku) => bySku.has(sku));
let stats = { ...emptyStats(), ...store.get("cj:stats", {}) };

const guessed = () => game.guesses.map((sku) => bySku.get(sku));
const isWon = () => game.guesses.includes(answer.sku);
const isOver = () => isWon() || game.guesses.length >= JACKET_MAX_GUESSES;

// ---------- Rendering ----------
function renderMystery() {
  const over = isOver();
  const art = $("jacket-art");
  renderProductImage(art, answer, { showSource: over, alt: over ? answer.name : "The mystery jacket" });
  // Illustrations start as a silhouette; photos start blurred and sharpen with each guess.
  art.classList.toggle("silhouette", !over && !hasPhoto(answer));
  art.dataset.blur = over || !hasPhoto(answer) ? "0" : String(JACKET_MAX_GUESSES - game.guesses.length);
  $("jacket-swatch").hidden = !over;
  $("jacket-sku").hidden = !over;
  if (over) {
    $("swatch-dot").style.background = answer.color.hex;
    $("jacket-color").textContent = answer.color.name;
    $("jacket-sku").textContent = `Style #${answer.sku}`;
    $("mystery-title").textContent = answer.name;
    $("mystery-hint").hidden = true;
    // Only offer the submit link once the answer is out: its URL names the jacket.
    const cta = $("photo-cta");
    cta.innerHTML = "";
    cta.append(submitPhotoLink(`${answer.name} (#${answer.sku})`, answer));
    cta.hidden = false;
  }
  $("puzzle-label").textContent = practice ? `Practice · Jacket #${puzzle}` : `Daily jacket #${puzzle}`;
}

const arrow = (d) => (d === "higher" ? "⬆" : d === "lower" ? "⬇" : "");

let shown = null;
function renderGuesses() {
  const list = $("guesses");
  list.innerHTML = "";
  const all = guessed();
  // Newest first so the latest feedback sits right under the input.
  all.slice().reverse().forEach((jacket, revIdx) => {
    const idx = all.length - 1 - revIdx;
    const li = document.createElement("li");
    li.className = "jguess";
    if (jacket.sku === answer.sku) li.classList.add("correct");
    if (shown !== null && idx >= shown) li.classList.add("new");

    const head = document.createElement("div");
    head.className = "jguess-head";
    const name = document.createElement("span");
    name.className = "jname";
    name.textContent = jacket.name;
    const sku = document.createElement("span");
    sku.className = `jsku${jacket.sku === answer.sku ? " match" : ""}`;
    sku.textContent = `#${jacket.sku}`;
    head.append(name, sku);

    const tiles = document.createElement("div");
    tiles.className = "tiles";
    compareJackets(jacket, answer).forEach((t, i) => {
      const tile = document.createElement("div");
      tile.className = `tile ${t.result}`;
      tile.style.animationDelay = `${i * 60}ms`;
      tile.innerHTML = `<small></small><b></b>`;
      tile.querySelector("small").textContent = t.label;
      tile.querySelector("b").textContent = `${t.value}${t.direction ? ` ${arrow(t.direction)}` : ""}`;
      if (t.direction) tile.title = `The mystery jacket is ${t.direction}`;
      tiles.append(tile);
    });

    li.append(head, tiles);
    list.append(li);
  });
  shown = all.length;
}

function renderEnd() {
  const over = isOver();
  $("guess-form").hidden = over;
  $("result").hidden = !over;
  const left = JACKET_MAX_GUESSES - game.guesses.length;
  $("guess-count").hidden = over;
  $("guess-count").textContent = `${left} ${left === 1 ? "guess" : "guesses"} left`;
  if (!over) return;
  const cheers = ["Legend!", "Sharp eye!", "Nailed it!", "Solid work!", "Got there!", "Phew!"];
  $("result-title").textContent = isWon() ? cheers[game.guesses.length - 1] : "Out of guesses";
  $("result-name").textContent = `${answer.name} (#${answer.sku})`;
}

function render() {
  renderMystery();
  renderGuesses();
  renderEnd();
}

function openStats() {
  renderStatsDialog(stats, {
    streak: practice ? stats.currentStreak : liveStreak(stats, todayIndex),
    highlight: !practice && isWon() ? game.guesses.length - 1 : -1,
    footer: practice ? practiceNote() : isOver() ? shareButton(share) : null,
  });
  $("stats-dialog").showModal();
}

// ---------- Autocomplete ----------
const input = $("guess-input");
const listbox = $("suggestions");
let options = [];
let active = -1;

function openSuggestions() {
  options = searchJackets(input.value, JACKETS, game.guesses);
  active = input.value.trim() && options.length ? 0 : -1;
  listbox.innerHTML = "";
  if (!options.length) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "No matching jacket";
    listbox.append(li);
  }
  options.forEach((j, i) => {
    const li = document.createElement("li");
    li.id = `opt-${i}`;
    li.setAttribute("role", "option");
    li.innerHTML = `<span></span><small></small>`;
    li.querySelector("span").textContent = j.name;
    li.querySelector("small").textContent = `#${j.sku}`;
    // mousedown (not click) so it fires before the input's blur closes the list
    li.addEventListener("mousedown", (e) => { e.preventDefault(); submit(j); });
    listbox.append(li);
  });
  listbox.hidden = false;
  input.setAttribute("aria-expanded", "true");
  highlight();
}

function closeSuggestions() {
  listbox.hidden = true;
  input.setAttribute("aria-expanded", "false");
  input.removeAttribute("aria-activedescendant");
  active = -1;
}

function highlight() {
  [...listbox.querySelectorAll("[role=option]")].forEach((li, i) => {
    li.setAttribute("aria-selected", String(i === active));
    if (i === active) li.scrollIntoView({ block: "nearest" });
  });
  if (active >= 0) input.setAttribute("aria-activedescendant", `opt-${active}`);
  else input.removeAttribute("aria-activedescendant");
}

input.addEventListener("input", openSuggestions);
input.addEventListener("focus", openSuggestions);
input.addEventListener("blur", closeSuggestions);
input.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    if (listbox.hidden) openSuggestions();
    if (!options.length) return;
    const step = e.key === "ArrowDown" ? 1 : -1;
    active = (active + step + options.length) % options.length;
    highlight();
  } else if (e.key === "Escape") {
    closeSuggestions();
  }
});

// ---------- Guessing ----------
function submit(jacket) {
  if (isOver() || !jacket) return;
  game.guesses.push(jacket.sku);
  store.set(gameKey, game);
  input.value = "";
  closeSuggestions();
  render();

  if (isOver()) {
    input.blur();
    if (!practice) {
      stats = recordResult(stats, dayIndex, isWon(), game.guesses.length);
      store.set("cj:stats", stats);
    }
    setTimeout(openStats, 1300);
  }
}

$("guess-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const pick = !listbox.hidden && active >= 0 ? options[active] : resolveGuess(input.value, JACKETS, game.guesses);
  if (pick) return submit(pick);
  const already = resolveGuess(input.value, JACKETS);
  toast(already && game.guesses.includes(already.sku) ? "You already guessed that one" : "Pick a jacket from the list");
  shake($("guess-form"));
});

function share() {
  const text = jacketShareText({ puzzle, guesses: guessed(), answer, won: isWon() });
  copyText(`${text}\n${location.origin}${location.pathname}`);
}

// ---------- Boot ----------
render();
startCountdown($("countdown"), { todayIndex, practice });
$("share-btn").addEventListener("click", share);
wireChrome({ helpKey: "cj:seenHelp", onStats: openStats });

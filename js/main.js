import { PRODUCTS } from "./data.js";
import { illustration } from "./art.js";
import {
  MAX_GUESSES, dayIndexFor, productIndexFor, grade, parseGuess, formatPrice,
  shareText, recordResult, liveStreak, emptyStats,
} from "./daily.js";

const $ = (id) => document.getElementById(id);

// ---------- Storage (wrapped: private mode / blocked storage must not break the game) ----------
const store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  },
};

// ---------- Which puzzle? ----------
// `?day=N` plays puzzle #N as practice: it never touches your stats or streak.
const params = new URLSearchParams(location.search);
const todayIndex = dayIndexFor();
const requested = Number.parseInt(params.get("day"), 10);
const practice = Number.isInteger(requested) && requested >= 1 && requested - 1 !== todayIndex;
const dayIndex = practice ? requested - 1 : todayIndex;
const puzzle = dayIndex + 1;
const product = PRODUCTS[productIndexFor(dayIndex, PRODUCTS.length)];

const gameKey = `cg:${practice ? "practice" : "game"}:${dayIndex}`;
const game = store.get(gameKey, { guesses: [] });
let stats = { ...emptyStats(), ...store.get("cg:stats", {}) };

const isWon = () => game.guesses.some((g) => grade(g, product.price).result === "win");
const isOver = () => isWon() || game.guesses.length >= MAX_GUESSES;

// ---------- Rendering ----------
function renderProduct() {
  $("product-art").innerHTML = illustration(product.art, product.color.hex);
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
  const won = isWon();
  const n = game.guesses.length;
  const cheers = ["Bullseye!", "Sharp eye!", "Nailed it!", "Solid work!", "Got there!", "Phew!"];
  $("result-title").textContent = won ? cheers[n - 1] : "Out of guesses";
  $("result-price").textContent = formatPrice(product.price);
}

function renderStats() {
  const streak = practice ? stats.currentStreak : liveStreak(stats, todayIndex);
  const winPct = stats.played ? Math.round((stats.wins / stats.played) * 100) : 0;
  $("stat-grid").innerHTML = [
    [stats.played, "Played"],
    [winPct, "Win %"],
    [streak, "Current streak"],
    [stats.maxStreak, "Max streak"],
  ].map(([v, l]) => `<div><strong>${v}</strong><span>${l}</span></div>`).join("");

  const max = Math.max(1, ...stats.distribution);
  const highlight = !practice && isWon() ? game.guesses.length - 1 : -1;
  $("dist").innerHTML = stats.distribution.map((count, i) => `
    <div class="dist-row"><span>${i + 1}</span>
      <span class="dist-bar${i === highlight ? " hl" : ""}" style="width:${Math.max(8, (count / max) * 100)}%">${count}</span>
    </div>`).join("");

  const footer = $("stats-footer");
  footer.innerHTML = "";
  if (practice) {
    footer.innerHTML = `<p class="muted">Practice games don't count toward stats. <a href="${location.pathname}">Play today's puzzle</a></p>`;
  } else if (isOver()) {
    const btn = document.createElement("button");
    btn.className = "primary";
    btn.type = "button";
    btn.textContent = "Share result";
    btn.addEventListener("click", share);
    footer.append(btn);
  }
}

function render() {
  renderClues();
  renderBoard();
  renderEnd();
}

// ---------- Actions ----------
let toastTimer;
function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2000);
}

function reject(msg) {
  toast(msg);
  const form = $("guess-form");
  form.classList.remove("shake");
  void form.offsetWidth; // restart animation
  form.classList.add("shake");
}

function submitGuess(e) {
  e.preventDefault();
  if (isOver()) return;
  const input = $("guess-input");
  const value = parseGuess(input.value);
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
    setTimeout(() => { renderStats(); $("stats-dialog").showModal(); }, 1100);
  } else {
    input.focus();
  }
}

async function share() {
  const text = `${shareText({ puzzle, guesses: game.guesses, price: product.price, won: isWon() })}\n${location.origin}${location.pathname}`;
  try {
    await navigator.clipboard.writeText(text);
    toast("Result copied to clipboard");
  } catch {
    // Clipboard API unavailable (http, older browsers): fall back to a hidden textarea.
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    toast(ok ? "Result copied to clipboard" : "Couldn't copy, sorry");
  }
}

function tickCountdown() {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const ms = next - now;
  if (!practice && dayIndexFor(now) !== todayIndex) return location.reload();
  const s = Math.floor(ms / 1000);
  const pad = (v) => String(v).padStart(2, "0");
  $("countdown").textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
}

// ---------- Boot ----------
renderProduct();
render();
tickCountdown();
setInterval(tickCountdown, 1000);

$("guess-form").addEventListener("submit", submitGuess);
$("share-btn").addEventListener("click", share);
$("help-btn").addEventListener("click", () => $("help-dialog").showModal());
$("stats-btn").addEventListener("click", () => { renderStats(); $("stats-dialog").showModal(); });
for (const d of document.querySelectorAll("dialog")) {
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); }); // click backdrop to close
}

if (!store.get("cg:seenHelp", false)) {
  store.set("cg:seenHelp", true);
  $("help-dialog").showModal();
}

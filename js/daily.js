// Pure game logic — no DOM, so it can be unit tested with `node --test`.

export const MAX_GUESSES = 6;
export const WIN_TOLERANCE = 0.05; // within 5% of the price wins
export const CLOSE_TOLERANCE = 0.25; // within 25% is "close"

// Puzzle #1 is the launch day. Days are counted in the player's local calendar
// so the puzzle rolls over at their midnight.
const LAUNCH = Date.UTC(2026, 10, 29); // 2026-11-29
const DAY_MS = 86_400_000;
export const SEED = 0xca77a7;

export function dayIndexFor(date = new Date()) {
  const local = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.max(0, Math.floor((local - LAUNCH) / DAY_MS));
}

// Small deterministic PRNG (mulberry32).
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffledOrder(n, seed) {
  const order = Array.from({ length: n }, (_, i) => i);
  const rand = rng(seed);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

// Walk through the catalog in a shuffled order; every full pass through the
// catalog ("cycle") uses a fresh shuffle so the sequence doesn't repeat.
// The first product of a new cycle is never the last product of the previous.
export function productIndexFor(dayIndex, count, seed = SEED) {
  const cycle = Math.floor(dayIndex / count);
  const pos = dayIndex % count;
  const order = shuffledOrder(count, seed + cycle);
  if (cycle > 0 && count > 1) {
    const prev = shuffledOrder(count, seed + cycle - 1);
    if (order[0] === prev[count - 1]) [order[0], order[1]] = [order[1], order[0]];
  }
  return order[pos];
}

// Grade a guess against the true price.
// Returns { result: "win" | "close" | "far", direction: "higher" | "lower" | null }
export function grade(guess, price) {
  const diff = (guess - price) / price;
  if (Math.abs(diff) <= WIN_TOLERANCE) return { result: "win", direction: null };
  const direction = guess < price ? "higher" : "lower";
  const result = Math.abs(diff) <= CLOSE_TOLERANCE ? "close" : "far";
  return { result, direction };
}

// Parse what the player typed ("$1,299.5", "45", "45.") into a number, or null.
export function parseGuess(raw) {
  const cleaned = String(raw).replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return null;
  const n = Number(cleaned);
  if (!(n > 0) || n > 100_000) return null;
  return n;
}

export function formatPrice(n) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export function shareText({ puzzle, guesses, price, won }) {
  const rows = guesses.map((g) => {
    const { result, direction } = grade(g, price);
    if (result === "win") return "🟩 ✅";
    const arrow = direction === "higher" ? "⬆️" : "⬇️";
    return `${result === "close" ? "🟨" : "🟥"} ${arrow}`;
  });
  const score = won ? guesses.length : "X";
  return [`Carhartt Guesser #${puzzle} ${score}/${MAX_GUESSES}`, ...rows].join("\n");
}

// Stats update after a finished game. `stats` is mutated and returned.
export function recordResult(stats, dayIndex, won, guessCount) {
  if (stats.lastPlayedDay === dayIndex) return stats; // already counted
  stats.played += 1;
  stats.lastPlayedDay = dayIndex;
  if (won) {
    stats.wins += 1;
    stats.distribution[guessCount - 1] += 1;
    stats.currentStreak = stats.lastWinDay === dayIndex - 1 ? stats.currentStreak + 1 : 1;
    stats.lastWinDay = dayIndex;
    stats.maxStreak = Math.max(stats.maxStreak, stats.currentStreak);
  } else {
    stats.currentStreak = 0;
  }
  return stats;
}

// A streak survives only if the player won yesterday or today.
export function liveStreak(stats, dayIndex) {
  if (stats.lastWinDay === dayIndex || stats.lastWinDay === dayIndex - 1) return stats.currentStreak;
  return 0;
}

export function emptyStats() {
  return {
    played: 0,
    wins: 0,
    currentStreak: 0,
    maxStreak: 0,
    distribution: Array(MAX_GUESSES).fill(0),
    lastPlayedDay: null,
    lastWinDay: null,
  };
}

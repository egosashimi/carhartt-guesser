// Pure logic for the Jacket Guesser mode — no DOM, unit tested.
import { formatPrice } from "./daily.js";

export const JACKET_MAX_GUESSES = 6;
export const JACKET_SEED = 0x1ac3e7;

export const ATTRIBUTES = [
  { key: "line", label: "Line" },
  { key: "shell", label: "Shell" },
  { key: "lining", label: "Lining" },
  { key: "hood", label: "Hood", format: (v) => (v ? "Yes" : "No") },
  { key: "fit", label: "Fit" },
  { key: "warmth", label: "Warmth", numeric: true, format: (v) => `${v} / 4` },
  { key: "price", label: "Price", numeric: true, format: (v) => formatPrice(v).replace(/\.00$/, "") },
];

const PRICE_CLOSE = 0.2; // within 20% is "close"

// Compare one attribute. Returns { result: "match" | "close" | "miss", direction }
// where direction ("higher" | "lower") says which way the answer lies, for numbers.
export function compareAttribute(key, guessValue, answerValue) {
  if (guessValue === answerValue) return { result: "match", direction: null };
  if (key === "warmth" || key === "price") {
    const direction = answerValue > guessValue ? "higher" : "lower";
    const close = key === "warmth"
      ? Math.abs(answerValue - guessValue) === 1
      : Math.abs(answerValue - guessValue) / answerValue <= PRICE_CLOSE;
    return { result: close ? "close" : "miss", direction };
  }
  // Any two duck canvases are in the same family.
  if (key === "shell" && /Duck/.test(guessValue) && /Duck/.test(answerValue)) {
    return { result: "close", direction: null };
  }
  return { result: "miss", direction: null };
}

export function compareJackets(guess, answer) {
  return ATTRIBUTES.map((attr) => ({
    key: attr.key,
    label: attr.label,
    value: attr.format ? attr.format(guess[attr.key]) : guess[attr.key],
    ...compareAttribute(attr.key, guess[attr.key], answer[attr.key]),
  }));
}

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

// Jackets matching what the player has typed so far: every word must appear in
// the name or style number. Excludes already-guessed SKUs.
export function searchJackets(query, jackets, exclude = []) {
  const words = norm(query).split(" ").filter(Boolean);
  return jackets.filter((j) => {
    if (exclude.includes(j.sku)) return false;
    const hay = `${norm(j.name)} ${j.sku.toLowerCase()}`;
    return words.every((w) => hay.includes(w));
  });
}

// Turn free text into a jacket: an exact style number or name, or the only match.
export function resolveGuess(text, jackets, exclude = []) {
  const q = norm(text);
  if (!q) return null;
  const exact = jackets.find((j) => j.sku.toLowerCase() === q || norm(j.name) === q);
  if (exact) return exclude.includes(exact.sku) ? null : exact;
  const matches = searchJackets(text, jackets, exclude);
  return matches.length === 1 ? matches[0] : null;
}

export function jacketShareText({ puzzle, guesses, answer, won }) {
  const emoji = { match: "🟩", close: "🟨", miss: "⬛" };
  const rows = guesses.map((g) => compareJackets(g, answer).map((t) => emoji[t.result]).join(""));
  const score = won ? guesses.length : "X";
  return [`Carhartt Jacket Guesser #${puzzle} ${score}/${JACKET_MAX_GUESSES}`, ...rows].join("\n");
}

import { test } from "node:test";
import assert from "node:assert/strict";
import { JACKETS } from "../js/jackets.js";
import { ART_KEYS } from "../js/art.js";
import { productIndexFor } from "../js/daily.js";
import {
  JACKET_SEED, ATTRIBUTES, compareAttribute, compareJackets,
  searchJackets, resolveGuess, jacketShareText,
} from "../js/jacket-logic.js";

const VOCAB = {
  line: ["Core", "Montana", "Full Swing", "Rain Defender", "Crafted Series"],
  shell: ["Firm Duck", "Washed Duck", "Quick Duck", "Nylon", "Softshell", "Denim"],
  lining: ["Blanket", "Thermal", "Sherpa", "Quilted Nylon", "Insulated", "Fleece"],
  fit: ["Loose", "Relaxed"],
};

test("jacket catalog is well-formed", () => {
  const skus = new Set();
  for (const j of JACKETS) {
    assert.ok(!skus.has(j.sku), `duplicate sku ${j.sku}`);
    skus.add(j.sku);
    assert.ok(ART_KEYS.includes(j.art), j.sku);
    for (const [k, allowed] of Object.entries(VOCAB)) assert.ok(allowed.includes(j[k]), `${j.sku}.${k}=${j[k]}`);
    assert.equal(typeof j.hood, "boolean", j.sku);
    assert.ok([1, 2, 3, 4].includes(j.warmth), j.sku);
    assert.ok(j.price > 0, j.sku);
  }
});

test("no two jackets are indistinguishable by their tiles", () => {
  for (const a of JACKETS) for (const b of JACKETS) {
    if (a === b) continue;
    const same = ATTRIBUTES.every(({ key }) => a[key] === b[key]);
    assert.ok(!same, `${a.sku} and ${b.sku} look identical`);
  }
});

test("jacket order differs from the price game's and covers the catalog", () => {
  const n = JACKETS.length;
  const seen = new Set();
  for (let d = 0; d < n; d++) seen.add(productIndexFor(d, n, JACKET_SEED));
  assert.equal(seen.size, n);
  for (let d = 1; d < n * 6; d++) assert.notEqual(productIndexFor(d, n, JACKET_SEED), productIndexFor(d - 1, n, JACKET_SEED));
});

test("attribute comparison", () => {
  assert.deepEqual(compareAttribute("fit", "Loose", "Loose"), { result: "match", direction: null });
  assert.deepEqual(compareAttribute("fit", "Loose", "Relaxed"), { result: "miss", direction: null });
  assert.deepEqual(compareAttribute("shell", "Firm Duck", "Washed Duck"), { result: "close", direction: null });
  assert.deepEqual(compareAttribute("shell", "Nylon", "Washed Duck"), { result: "miss", direction: null });
  assert.deepEqual(compareAttribute("warmth", 2, 3), { result: "close", direction: "higher" });
  assert.deepEqual(compareAttribute("warmth", 4, 1), { result: "miss", direction: "lower" });
  assert.deepEqual(compareAttribute("price", 120, 140), { result: "close", direction: "higher" });
  assert.deepEqual(compareAttribute("price", 189.99, 109.99), { result: "miss", direction: "lower" });
  assert.deepEqual(compareAttribute("hood", true, true), { result: "match", direction: null });
});

test("a correct guess is all green", () => {
  for (const j of JACKETS) assert.ok(compareJackets(j, j).every((t) => t.result === "match"));
});

test("search by name words or style number", () => {
  assert.deepEqual(searchJackets("103828", JACKETS).map((j) => j.sku), ["103828"]);
  assert.deepEqual(searchJackets("j131", JACKETS).map((j) => j.sku), ["J131"]);
  assert.ok(searchJackets("montana", JACKETS).length >= 3);
  assert.deepEqual(searchJackets("detroit blanket", JACKETS).map((j) => j.sku), ["103828"]);
  assert.deepEqual(searchJackets("detroit", JACKETS, ["103828"]), []);
});

test("resolving free-text guesses", () => {
  assert.equal(resolveGuess("103828", JACKETS).sku, "103828");
  assert.equal(resolveGuess("  Montana Loose Fit Insulated Jacket ", JACKETS).sku, "105474");
  assert.equal(resolveGuess("chore coat", JACKETS).sku, "103825");
  assert.equal(resolveGuess("montana", JACKETS), null, "ambiguous");
  assert.equal(resolveGuess("103828", JACKETS, ["103828"]), null, "already guessed");
  assert.equal(resolveGuess("", JACKETS), null);
});

test("share text has one emoji row per guess", () => {
  const [a, b] = JACKETS;
  const text = jacketShareText({ puzzle: 3, guesses: [b, a], answer: a, won: true });
  const lines = text.split("\n");
  assert.equal(lines[0], "Carhartt Jacket Guesser #3 2/6");
  assert.equal(lines[2], "🟩".repeat(7));
  assert.equal([...lines[1]].length, 7);
});

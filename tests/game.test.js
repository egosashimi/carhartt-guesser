import { test } from "node:test";
import assert from "node:assert/strict";
import { PRODUCTS } from "../js/data.js";
import { ART_KEYS, illustration } from "../js/art.js";
import {
  dayIndexFor, productIndexFor, grade, parseGuess, shareText,
  recordResult, liveStreak, emptyStats, MAX_GUESSES,
} from "../js/daily.js";

test("catalog entries are well-formed", () => {
  const ids = new Set();
  for (const p of PRODUCTS) {
    assert.ok(!ids.has(p.id), `duplicate id ${p.id}`);
    ids.add(p.id);
    assert.ok(p.name && p.type, p.id);
    assert.ok(ART_KEYS.includes(p.art), `${p.id}: unknown art "${p.art}"`);
    assert.match(p.color.hex, /^#[0-9a-f]{6}$/i, p.id);
    assert.ok(p.price > 0, p.id);
    assert.ok(p.clues.length >= 3 && p.clues.length <= MAX_GUESSES - 1, `${p.id}: clue count`);
    assert.ok(illustration(p.art, p.color.hex).startsWith("<svg"), p.id);
  }
});

test("day index counts local calendar days from launch", () => {
  assert.equal(dayIndexFor(new Date(2026, 10, 29, 0, 1)), 0);
  assert.equal(dayIndexFor(new Date(2026, 10, 29, 23, 59)), 0);
  assert.equal(dayIndexFor(new Date(2026, 10, 30, 0, 0)), 1);
  assert.equal(dayIndexFor(new Date(2027, 10, 29)), 365);
  assert.equal(dayIndexFor(new Date(2020, 0, 1)), 0, "clamps dates before launch");
});

test("each cycle uses every product exactly once", () => {
  const n = PRODUCTS.length;
  for (let cycle = 0; cycle < 4; cycle++) {
    const seen = new Set();
    for (let d = cycle * n; d < (cycle + 1) * n; d++) seen.add(productIndexFor(d, n));
    assert.equal(seen.size, n);
  }
});

test("no product repeats on consecutive days", () => {
  const n = PRODUCTS.length;
  for (let d = 1; d < n * 10; d++) {
    assert.notEqual(productIndexFor(d, n), productIndexFor(d - 1, n), `day ${d}`);
  }
});

test("grading thresholds", () => {
  assert.deepEqual(grade(100, 100), { result: "win", direction: null });
  assert.deepEqual(grade(95, 100), { result: "win", direction: null });
  assert.deepEqual(grade(105, 100), { result: "win", direction: null });
  assert.deepEqual(grade(94, 100), { result: "close", direction: "higher" });
  assert.deepEqual(grade(125, 100), { result: "close", direction: "lower" });
  assert.deepEqual(grade(74, 100), { result: "far", direction: "higher" });
  assert.deepEqual(grade(200, 100), { result: "far", direction: "lower" });
});

test("parsing guesses", () => {
  assert.equal(parseGuess("49.99"), 49.99);
  assert.equal(parseGuess("$1,299"), 1299);
  assert.equal(parseGuess(" 45. "), 45);
  for (const bad of ["", "abc", "-5", "0", "1.234", "1e3", "999999"]) {
    assert.equal(parseGuess(bad), null, bad);
  }
});

test("share text", () => {
  const text = shareText({ puzzle: 7, guesses: [50, 90, 101], price: 100, won: true });
  assert.equal(text, "Carhartt Guesser #7 3/6\n🟥 ⬆️\n🟨 ⬆️\n🟩 ✅");
  const lost = shareText({ puzzle: 7, guesses: [1, 2, 3, 4, 5, 6], price: 100, won: false });
  assert.match(lost, /^Carhartt Guesser #7 X\/6/);
});

test("stats and streaks", () => {
  const s = emptyStats();
  recordResult(s, 0, true, 3);
  recordResult(s, 0, true, 3); // replay of the same day is ignored
  recordResult(s, 1, true, 2);
  assert.equal(s.played, 2);
  assert.equal(s.currentStreak, 2);
  assert.deepEqual(s.distribution, [0, 1, 1, 0, 0, 0]);
  assert.equal(liveStreak(s, 2), 2, "still alive the next day");
  assert.equal(liveStreak(s, 3), 0, "broken after a skipped day");

  recordResult(s, 3, true, 1); // skipped day 2
  assert.equal(s.currentStreak, 1);
  recordResult(s, 4, false, 6);
  assert.equal(s.currentStreak, 0);
  assert.equal(s.maxStreak, 2);
  assert.equal(s.wins, 3);
  assert.equal(s.played, 4);
});

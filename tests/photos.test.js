import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { PRODUCTS } from "../js/data.js";
import { JACKETS } from "../js/jackets.js";
import { LICENSES, REPO } from "../js/config.js";
import { submitPhotoUrl, hasPhoto } from "../js/photos.js";

test("every photo has a file, credit and an accepted license", () => {
  for (const item of [...PRODUCTS, ...JACKETS]) {
    if (!item.photo) continue;
    const label = item.id ?? item.sku;
    assert.ok(hasPhoto(item), `${label}: photo.file missing`);
    assert.ok(existsSync(new URL(`../${item.photo.file}`, import.meta.url)), `${label}: ${item.photo.file} not found`);
    assert.ok(item.photo.credit?.trim(), `${label}: photo.credit missing`);
    assert.ok(item.photo.license in LICENSES, `${label}: license "${item.photo.license}" not accepted`);
  }
});

test("submit link opens the prefilled issue form", () => {
  const url = new URL(submitPhotoUrl("Knit Cuffed Beanie"));
  assert.equal(url.origin + url.pathname, `https://github.com/${REPO}/issues/new`);
  assert.equal(url.searchParams.get("template"), "photo.yml");
  assert.equal(url.searchParams.get("product"), "Knit Cuffed Beanie");
  assert.equal(url.searchParams.get("title"), "Photo: Knit Cuffed Beanie");
});

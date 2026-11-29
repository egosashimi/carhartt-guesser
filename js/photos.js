// Product photos: openly licensed images with attribution, falling back to the
// SVG illustration when a product has no photo yet. Also builds the "submit a
// photo" link that opens a prefilled GitHub issue form.
//
// A product's optional `photo` field looks like:
//   photo: {
//     file: "photos/k87-tee.jpg",          // path in this repo
//     credit: "Jane Doe",                  // photographer, as they want to be credited
//     license: "CC BY 4.0",                // a key of LICENSES in config.js
//     source: "https://github.com/…/issues/12", // where it came from (issue, Commons page…)
//   }
import { REPO, LICENSES } from "./config.js";
import { illustration } from "./art.js";

export function hasPhoto(item) {
  return Boolean(item.photo && item.photo.file);
}

// Renders the product image into `el`: a photo with an attribution caption, or
// the illustration with a "no photo yet" note. `showSource` controls whether
// the caption links to the source page (the jacket game hides it until the
// game is over, because a source URL can name the product).
export function renderProductImage(el, item, { showSource = true, alt = "" } = {}) {
  el.innerHTML = "";
  el.classList.toggle("has-photo", hasPhoto(item));
  if (!hasPhoto(item)) {
    el.insertAdjacentHTML("beforeend", illustration(item.art, item.color.hex));
    const note = document.createElement("span");
    note.className = "photo-note";
    note.textContent = "Illustration · no photo yet";
    el.append(note);
    return;
  }
  const img = document.createElement("img");
  img.src = item.photo.file;
  img.alt = alt;
  img.decoding = "async";
  // If the file is missing, fall back to the illustration rather than a broken image.
  img.addEventListener("error", () => renderProductImage(el, { ...item, photo: null }, { showSource, alt }), { once: true });
  el.append(img, photoCredit(item.photo, { showSource }));
}

export function photoCredit(photo, { showSource = true } = {}) {
  const cap = document.createElement("span");
  cap.className = "photo-credit";
  cap.append("Photo: ");
  if (showSource && photo.source) {
    const a = document.createElement("a");
    a.href = photo.source;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = photo.credit;
    cap.append(a);
  } else {
    cap.append(photo.credit);
  }
  cap.append(" · ");
  const lic = document.createElement("a");
  lic.href = LICENSES[photo.license] ?? "#";
  lic.target = "_blank";
  lic.rel = "noopener";
  lic.textContent = photo.license;
  cap.append(lic);
  return cap;
}

// Link to the photo-submission issue form, prefilled with the product.
export function submitPhotoUrl(productLabel) {
  const params = new URLSearchParams({
    template: "photo.yml",
    title: `Photo: ${productLabel}`,
    product: productLabel,
  });
  return `https://github.com/${REPO}/issues/new?${params}`;
}

export function submitPhotoLink(productLabel, item) {
  const a = document.createElement("a");
  a.className = "submit-photo";
  a.href = submitPhotoUrl(productLabel);
  a.target = "_blank";
  a.rel = "noopener";
  a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg><span></span>`;
  a.querySelector("span").textContent = hasPhoto(item) ? "Have a better photo? Submit yours" : "Own this? Submit a photo";
  return a;
}

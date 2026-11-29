// Jacket catalog for the "Jacket Guesser" mode.
//
// `sku` is Carhartt's style number. Each entry says which facts were checked
// against Carhartt / retailer listings (Nov 2026) and which are estimates —
// verify the estimates before relying on them.
//
// Attribute values are compared tile-by-tile in the game, so keep the
// vocabulary consistent:
//   line    "Core" | "Montana" | "Full Swing" | "Rain Defender" | "Crafted Series"
//   shell   "Firm Duck" | "Washed Duck" | "Quick Duck" | "Nylon" | "Softshell" | "Denim"
//   lining  "Blanket" | "Thermal" | "Sherpa" | "Quilted Nylon" | "Insulated" | "Fleece"
//   hood    true | false
//   fit     "Loose" | "Relaxed"
//   warmth  Carhartt warmth rating 1–4
//   price   US list price

export const JACKETS = [
  {
    // checked: sku, name, fit, warmth, price ($119.99–$129.99)
    sku: "103828",
    name: "Relaxed Fit Duck Blanket-Lined Detroit Jacket",
    art: "jacket",
    color: { name: "Carhartt Brown", hex: "#9c6531" },
    line: "Core", shell: "Firm Duck", lining: "Blanket", hood: false, fit: "Relaxed", warmth: 1, price: 129.99,
  },
  {
    // checked: sku, name, shell, lining, warmth, price ($129.99–$139.99); successor to J130
    sku: "104050",
    name: "Loose Fit Washed Duck Insulated Active Jac",
    art: "hoodie",
    color: { name: "Carhartt Brown", hex: "#9c6531" },
    line: "Core", shell: "Washed Duck", lining: "Quilted Nylon", hood: true, fit: "Loose", warmth: 3, price: 139.99,
  },
  {
    // checked: sku, name, warmth. estimate: price
    sku: "J131",
    name: "Loose Fit Firm Duck Thermal-Lined Active Jac",
    art: "hoodie",
    color: { name: "Black", hex: "#2e2b29" },
    line: "Core", shell: "Firm Duck", lining: "Thermal", hood: true, fit: "Loose", warmth: 1, price: 114.99,
  },
  {
    // checked: sku, name, fit. estimate: warmth, price
    sku: "103825",
    name: "Loose Fit Firm Duck Blanket-Lined Chore Coat",
    art: "coat",
    color: { name: "Carhartt Brown", hex: "#9c6531" },
    line: "Core", shell: "Firm Duck", lining: "Blanket", hood: false, fit: "Loose", warmth: 1, price: 139.99,
  },
  {
    // checked: sku, name. estimate: warmth, price
    sku: "103826",
    name: "Relaxed Fit Washed Duck Sherpa-Lined Utility Jacket",
    art: "jacket",
    color: { name: "Moss", hex: "#6c6c44" },
    line: "Core", shell: "Washed Duck", lining: "Sherpa", hood: false, fit: "Relaxed", warmth: 2, price: 149.99,
  },
  {
    // checked: sku, name (formerly the Ridge Coat). estimate: warmth, price
    sku: "104293",
    name: "Loose Fit Washed Duck Sherpa-Lined Coat",
    art: "coat",
    color: { name: "Dark Brown", hex: "#5a3a24" },
    line: "Core", shell: "Washed Duck", lining: "Sherpa", hood: false, fit: "Loose", warmth: 2, price: 159.99,
  },
  {
    // checked: sku, name, hood. estimate: warmth, price
    sku: "104392",
    name: "Loose Fit Washed Duck Sherpa-Lined Jacket",
    art: "hoodie",
    color: { name: "Gravel", hex: "#77736a" },
    line: "Core", shell: "Washed Duck", lining: "Sherpa", hood: true, fit: "Loose", warmth: 2, price: 149.99,
  },
  {
    // checked: sku, name, warmth, price ($149.99–$164.99). estimate: shell, hood
    sku: "105474",
    name: "Montana Loose Fit Insulated Jacket",
    art: "hoodie",
    color: { name: "Black", hex: "#2e2b29" },
    line: "Montana", shell: "Nylon", lining: "Insulated", hood: true, fit: "Loose", warmth: 4, price: 149.99,
  },
  {
    // checked: sku, name, warmth, price ($179.99–$199.99)
    sku: "106975",
    name: "Montana Loose Fit Duck Active Jacket",
    art: "hoodie",
    color: { name: "Carhartt Brown", hex: "#9c6531" },
    line: "Montana", shell: "Firm Duck", lining: "Insulated", hood: true, fit: "Loose", warmth: 3, price: 179.99,
  },
  {
    // checked: sku, name, warmth, price. estimate: hood
    sku: "106432",
    name: "Montana Rugged Flex Relaxed Fit Duck Insulated Jacket",
    art: "hoodie",
    color: { name: "Navy", hex: "#2d3a52" },
    line: "Montana", shell: "Firm Duck", lining: "Insulated", hood: true, fit: "Relaxed", warmth: 2, price: 144.99,
  },
  {
    // checked: sku, name, hood (sold as the "Cryder"), Thinsulate, list price $159.99. estimate: warmth
    sku: "102207",
    name: "Full Swing Loose Fit Quick Duck Insulated Jacket",
    art: "hoodie",
    color: { name: "Shadow", hex: "#3b3d3f" },
    line: "Full Swing", shell: "Quick Duck", lining: "Insulated", hood: true, fit: "Loose", warmth: 3, price: 159.99,
  },
  {
    // checked: sku, name. estimate: hood, warmth, price
    sku: "102208",
    name: "Rain Defender Relaxed Fit Lightweight Insulated Jacket",
    art: "hoodie",
    color: { name: "Moss", hex: "#6c6c44" },
    line: "Rain Defender", shell: "Nylon", lining: "Insulated", hood: true, fit: "Relaxed", warmth: 2, price: 109.99,
  },
  {
    // checked: sku, name. estimate: lining, hood, warmth, price
    sku: "102199",
    name: "Rain Defender Relaxed Fit Heavyweight Softshell Jacket",
    art: "hoodie",
    color: { name: "Black", hex: "#2e2b29" },
    line: "Rain Defender", shell: "Softshell", lining: "Fleece", hood: true, fit: "Relaxed", warmth: 1, price: 109.99,
  },
  {
    // checked: sku, name, price ($189.99–$209.99), shorter Detroit-style cut. estimate: fit, warmth
    sku: "107538",
    name: "Crafted Series Duck Sherpa-Lined Chore Jacket",
    art: "jacket",
    color: { name: "Carhartt Brown", hex: "#9c6531" },
    line: "Crafted Series", shell: "Firm Duck", lining: "Sherpa", hood: false, fit: "Relaxed", warmth: 2, price: 189.99,
  },
  {
    // checked: sku, name. estimate: fit, warmth, price
    sku: "107539",
    name: "Crafted Series Denim Sherpa-Lined Chore Jacket",
    art: "jacket",
    color: { name: "Indigo", hex: "#3b4f6e" },
    line: "Crafted Series", shell: "Denim", lining: "Sherpa", hood: false, fit: "Relaxed", warmth: 2, price: 189.99,
  },
];

const ICON_COUNT = 48;
const iconPath = (n) => `icons/icon_${String(n).padStart(2, "0")}.png`;

/* ---------- hero: living icon-field rendered with p5.js ---------- */
const heroIcons = [];
let heroCell = 30;
let heroCols = 0, heroRows = 0;
let mouseGX = -999, mouseGY = -999;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function preload() {
  for (let n = 1; n <= ICON_COUNT; n++) heroIcons.push(loadImage(iconPath(n)));
}

function setup() {
  const host = document.getElementById("hero-canvas");
  const cnv = createCanvas(1, 1).parent("hero-canvas");
  cnv.elt.style.width = "100%";
  cnv.elt.style.height = "100%";
  pixelDensity(1);
  noStroke();
  sizeHero();
  if (reduceMotion) noLoop();

  cnv.mouseMoved(() => {
    const r = cnv.elt.getBoundingClientRect();
    mouseGX = (mouseX / cnv.width) * heroCols;
    mouseGY = (mouseY / cnv.height) * heroRows;
  });
  cnv.mouseOut(() => { mouseGX = -999; mouseGY = -999; });
}

function sizeHero() {
  const host = document.getElementById("hero-canvas");
  const w = Math.max(host.clientWidth, 320);
  const h = Math.max(host.clientHeight, 320);
  heroCols = Math.ceil(w / heroCell);
  heroRows = Math.ceil(h / heroCell);
  resizeCanvas(heroCols * heroCell, heroRows * heroCell);
}

function windowResized() { sizeHero(); if (reduceMotion) redraw(); }

function draw() {
  background(255);
  const t = millis() * 0.001;
  for (let j = 0; j < heroRows; j++) {
    for (let i = 0; i < heroCols; i++) {
      const x = i * 0.32, y = j * 0.32;
      let v =
        Math.sin(x * 1.1 + t * 0.8) * 0.45 +
        Math.sin(y * 1.6 - t * 0.6) * 0.30 +
        Math.sin((x + y) * 0.8 + t * 1.1) * 0.35;
      const dx = i - mouseGX, dy = j - mouseGY;
      v += Math.exp(-(dx * dx + dy * dy) / 26) * 1.5;
      const b = 1 / (1 + Math.exp(-3.2 * v)); // 0..1, higher = brighter
      const idx = Math.min(ICON_COUNT - 1, Math.max(0, Math.floor((1 - b) * ICON_COUNT)));
      const img = heroIcons[idx];
      if (img) image(img, i * heroCell, j * heroCell, heroCell, heroCell);
    }
  }
}

/* Exact ink-density values from the DENSITIES table in ascii-webcam/sketch.js —
   the same numbers the webcam uses to order the ramp. */
const RAMP = {
  26: 0.1463, 42: 0.1468, 32: 0.1577, 24: 0.1669, 10: 0.1759, 5: 0.1849,
  39: 0.1885, 20: 0.1917, 48: 0.1932, 34: 0.1955, 47: 0.1968, 18: 0.1987,
  40: 0.2038, 33: 0.2041, 6: 0.2043, 23: 0.2137, 3: 0.2272, 46: 0.2273,
  2: 0.2279, 28: 0.2288, 12: 0.2305, 9: 0.2336, 29: 0.2373, 35: 0.2493,
  30: 0.2511, 7: 0.2535, 4: 0.2593, 44: 0.2599, 21: 0.2606, 36: 0.2626,
  22: 0.2649, 43: 0.2663, 31: 0.2688, 45: 0.2762, 14: 0.2846, 38: 0.287,
  1: 0.2938, 37: 0.2993, 25: 0.3083, 15: 0.3184, 41: 0.3401, 19: 0.344,
  13: 0.3653, 27: 0.3777, 8: 0.401, 17: 0.4069, 16: 0.4426, 11: 0.4619,
};

/* ---------- icon ramp gallery ---------- */
function buildGallery() {
  const grid = document.getElementById("icon-grid");
  const entries = Array.from({ length: ICON_COUNT }, (_, k) => k + 1)
    .map((n) => ({ n, ink: RAMP[n] }));

  const render = (mode) => {
    const ordered = [...entries].sort((a, b) =>
      mode === "density" ? a.ink - b.ink : a.n - b.n
    );
    grid.innerHTML = "";
    ordered.forEach(({ n, ink }, pos) => {
      const card = document.createElement("div");
      card.className = "icon-card";
      card.innerHTML =
        `<img src="${iconPath(n)}" alt="Susan Kare icon ${n}">` +
        `<div class="name">icon_${String(n).padStart(2, "0")}.png</div>` +
        `<div class="ink">${(ink * 100).toFixed(2)}% ink</div>` +
        (mode === "density" ? `<div class="rank">ramp #${pos + 1}</div>` : "");
      grid.appendChild(card);
    });
  };

  document.getElementById("sort-density").addEventListener("click", () => render("density"));
  document.getElementById("sort-original").addEventListener("click", () => render("original"));
  render("density");
}

/* ---------- marquee strip of icons ---------- */
function buildMarquee() {
  const track = document.getElementById("marquee-track");
  const seq = Array.from({ length: ICON_COUNT }, (_, k) => k + 1);
  for (const n of [...seq, ...seq]) {
    const img = document.createElement("img");
    img.src = iconPath(n);
    img.alt = "";
    track.appendChild(img);
  }
}

buildGallery();
buildMarquee();

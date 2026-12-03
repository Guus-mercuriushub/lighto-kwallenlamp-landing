/* Lighto kwallenlamp landingspagina
   Hero: scroll-gestuurde canvas-animatie volgens "How to Build $8K Website Scroll Animations":
   AI start- en eindframe -> AI-video -> genummerde WebP-frames -> alles vooraf laden -> GSAP ScrollTrigger pin + scrub.
   Mobiel en reduced motion: één statisch eindframe. */

// ---------- Instellingen ----------
const FRAME_DIR = "assets/frames/";
const FRAME_NAME = (i) => `f_${String(i).padStart(4, "0")}.webp`;
const FRAME_COUNT_FALLBACK = 145;
const SCROLL_LENGTH = "+=400%";
const LAMP_X = 0.68;                    // horizontale positie van de lamp in het videobeeld (0..1)
const PRODUCT_URL = "https://www.meerdanlicht.nl/lighto-lavalamp-mini-kwallenlamp-usb-c-of-batterijen";
const UTM = "utm_source=lighto-landing&utm_medium=referral&utm_campaign=schoolopdracht";
const PRICE = 19.95, OLD_PRICE = 34.95, FREE_SHIP = 30;

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = () => window.innerWidth < 768;
const staticHero = reduced || isMobile();
document.documentElement.classList.toggle("reduced", reduced);
document.documentElement.classList.toggle("is-static", staticHero);

gsap.registerPlugin(ScrollTrigger);

// ---------- CTA-links met UTM ----------
document.querySelectorAll(".js-cta").forEach((a) => {
  a.href = `${PRODUCT_URL}?${UTM}&utm_content=${a.dataset.cta || "cta"}`;
});

// ---------- Smooth scroll (desktop) ----------
let lenis = null;
if (!staticHero && window.Lenis) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
document.querySelectorAll('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    const el = id.length > 1 && document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el, { offset: -70 });
    else el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  })
);

// ---------- Loader ----------
const loader = document.getElementById("loader");
const loaderFill = document.getElementById("loaderFill");
const loaderPct = document.getElementById("loaderPct");
function setLoad(p) {
  loaderPct.textContent = Math.round(p * 100);
  loaderFill.setAttribute("y", String(64 - 60 * p));
}
function hideLoader() {
  setLoad(1);
  loader.classList.add("is-done");
  document.body.classList.remove("is-loading");
  ScrollTrigger.refresh();
}

// ---------- Hero sequentie ----------
const canvas = document.getElementById("seqCanvas");
const ctx = canvas.getContext("2d");
const frames = [];
let frameCount = FRAME_COUNT_FALLBACK;
let current = -1;

function sizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(canvas.clientWidth * dpr);
  canvas.height = Math.round(canvas.clientHeight * dpr);
  const keep = current; current = -1; draw(Math.max(keep, 0));
}

// "cover" tekenen, maar zo verschoven dat de lamp altijd rechts in beeld blijft
function draw(i) {
  i = Math.max(0, Math.min(frameCount - 1, i));
  if (i === current) return;
  const img = frames[i];
  if (!img || !img.complete || !img.naturalWidth) return;
  current = i;
  const cw = canvas.width, ch = canvas.height, iw = img.naturalWidth, ih = img.naturalHeight;
  const s = Math.max(cw / iw, ch / ih);
  const w = iw * s, h = ih * s;
  const target = cw * (cw / ch > 1.3 ? 0.7 : 0.62);
  let x = target - w * LAMP_X;
  x = Math.min(0, Math.max(cw - w, x));
  ctx.fillStyle = "#070a1c";
  ctx.fillRect(0, 0, cw, ch);
  ctx.drawImage(img, x, (ch - h) / 2, w, h);
}

async function getFrameCount() {
  try {
    const r = await fetch(FRAME_DIR + "count.txt", { cache: "no-store" });
    if (r.ok) { const n = parseInt(await r.text(), 10); if (n > 0) return n; }
  } catch (e) { /* fallback */ }
  return FRAME_COUNT_FALLBACK;
}

function preload() {
  return new Promise((resolve) => {
    let done = 0;
    const tick = () => { done++; setLoad(done / frameCount); if (done === frameCount) resolve(); };
    for (let i = 1; i <= frameCount; i++) {
      const img = new Image();
      img.decoding = "async";
      img.onload = tick;
      img.onerror = tick;
      img.src = FRAME_DIR + FRAME_NAME(i);
      frames.push(img);
    }
  });
}

function initSequence() {
  sizeCanvas();
  draw(0);
  const copies = gsap.utils.toArray(".seq__copy");
  const bar = document.getElementById("seqBar");
  const frameLabel = document.getElementById("seqFrame");
  const sw = document.getElementById("seqSwitch");
  document.getElementById("seqTotal").textContent = frameCount;
  gsap.set(copies, { yPercent: -50 });

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: "#seqStage",
      start: "top top",
      end: SCROLL_LENGTH,
      pin: true,
      scrub: true,
      anticipatePin: 1,
      onUpdate(self) {
        const p = self.progress;
        const f = Math.round(p * (frameCount - 1));
        draw(f);
        bar.style.transform = `scaleX(${p})`;
        frameLabel.textContent = String(f + 1).padStart(3, "0");
        sw.classList.toggle("is-on", p > 0.14);
      },
    },
  });
  tl.to(copies[0], { autoAlpha: 0, y: -60, duration: 0.1 }, 0.04)
    .fromTo(copies[1], { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.14)
    .to(copies[1], { autoAlpha: 0, y: -60, duration: 0.08 }, 0.34)
    .fromTo(copies[2], { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.44)
    .to(copies[2], { autoAlpha: 0, y: -60, duration: 0.08 }, 0.64)
    .fromTo(copies[3], { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.1 }, 0.76)
    .to({}, { duration: 0.14 }, 0.86);

  window.addEventListener("resize", () => { if (!isMobile()) sizeCanvas(); });
}

(async function boot() {
  if (staticHero) {
    loader.remove();
    document.body.classList.remove("is-loading");
    return;
  }
  document.body.classList.add("is-loading");
  frameCount = await getFrameCount();
  await preload();
  initSequence();
  ScrollTrigger.sort();
  hideLoader();
})();

// ---------- Navigatie + koopbalk ----------
const nav = document.getElementById("nav");
const buybar = document.getElementById("buybar");
ScrollTrigger.create({
  trigger: ".usps",
  start: "top 70px",
  onEnter: () => nav.classList.add("is-solid"),
  onLeaveBack: () => nav.classList.remove("is-solid"),
});
ScrollTrigger.create({
  trigger: ".usps",
  start: "top bottom",
  endTrigger: "#bestel",
  end: "top 80%",
  onToggle: (self) => buybar.classList.toggle("is-on", self.isActive),
});

// ---------- Reveal ----------
if (!reduced) {
  ScrollTrigger.batch(".reveal", {
    start: "top 88%",
    once: true,
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08 }),
  });
}

// ---------- Teller ----------
document.querySelectorAll(".count").forEach((el) => {
  const to = parseFloat(el.dataset.to);
  if (reduced) { el.textContent = to; return; }
  const o = { v: 0 };
  el.textContent = "0";
  ScrollTrigger.create({
    trigger: el, start: "top 90%", once: true,
    onEnter: () => gsap.to(o, { v: to, duration: 1.6, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v)) }),
  });
});

// ---------- Kleurenmodule ----------
(function colorPicker() {
  // Acht voorbeeldkleuren; de namen zijn onze eigen omschrijving
  const COLORS = [
    ["#5b6cff", "Oceaanblauw"],
    ["#a35dff", "Diepzeepaars"],
    ["#ff5fa8", "Koraalroze"],
    ["#ff5a4e", "Lavarood"],
    ["#ffb238", "Zonsondergang"],
    ["#4ee37a", "Zeewiergroen"],
    ["#35d6e8", "Lagunecyaan"],
    ["#f2f4ff", "Maanlicht"],
  ];
  const wrap = document.getElementById("swatches");
  const tank = document.getElementById("tank");
  const name = document.getElementById("colorName");
  const cycleBtn = document.getElementById("cycleBtn");
  const section = document.getElementById("kleuren");
  let idx = 0, timer = 0;

  COLORS.forEach(([c, n], i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "swatch";
    b.setAttribute("role", "radio");
    b.setAttribute("aria-label", n);
    b.setAttribute("aria-checked", String(i === 0));
    b.tabIndex = i === 0 ? 0 : -1;
    b.style.setProperty("--c", c);
    b.addEventListener("click", () => { stopCycle(); set(i); });
    wrap.appendChild(b);
  });
  const btns = [...wrap.children];

  function set(i, focus) {
    idx = (i + COLORS.length) % COLORS.length;
    const [c, n] = COLORS[idx];
    tank.style.setProperty("--tint", c);
    section.style.setProperty("--tint", c);
    name.textContent = n;
    btns.forEach((b, k) => { b.setAttribute("aria-checked", String(k === idx)); b.tabIndex = k === idx ? 0 : -1; });
    if (focus) btns[idx].focus();
  }
  wrap.addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault(); stopCycle(); set(idx + d, true);
  });
  function stopCycle() { clearInterval(timer); timer = 0; cycleBtn.setAttribute("aria-pressed", "false"); }
  cycleBtn.addEventListener("click", () => {
    if (timer) return stopCycle();
    cycleBtn.setAttribute("aria-pressed", "true");
    set(idx + 1);
    timer = setInterval(() => set(idx + 1), 1600);
  });
  set(0);
})();

// ---------- Formaatvergelijking ----------
(function sizeCompare() {
  const seg = document.getElementById("sizeSeg");
  const shape = document.getElementById("sizeShape");
  const label = document.getElementById("sizeLabel");
  const btns = [...seg.querySelectorAll("button")];
  function pick(b) {
    btns.forEach((x) => x.setAttribute("aria-checked", String(x === b)));
    shape.style.setProperty("--h", b.dataset.h);
    shape.style.setProperty("--w", b.dataset.w);
    shape.style.setProperty("--r", b.dataset.r);
    label.textContent = `${b.dataset.name} · ${b.dataset.h.replace(".", ",")} cm`;
  }
  seg.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) pick(b); });
  seg.addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
    const i = btns.findIndex((x) => x.getAttribute("aria-checked") === "true");
    const n = btns[(i + d + btns.length) % btns.length]; pick(n); n.focus();
  });
  pick(btns[0]);
})();

// ---------- USB-C / batterij ----------
(function powerTabs() {
  const wrap = document.querySelector(".power__toggle");
  const svg = document.getElementById("powerSvg");
  const tabs = [...wrap.querySelectorAll('[role="tab"]')];
  function select(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    const bat = tab.id === "tab-bat";
    wrap.classList.toggle("is-bat", bat);
    svg.classList.toggle("is-bat", bat);
    if (focus) tab.focus();
  }
  tabs.forEach((t) => t.addEventListener("click", () => select(t)));
  wrap.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
    select(tabs[(i + 1) % 2], true);
  });
})();

// ---------- Cadeau-calculator ----------
(function giftCalc() {
  const eur = (v) => `€ ${v.toFixed(2).replace(".", ",")}`;
  let qty = 2;
  const out = document.getElementById("qty");
  function render() {
    const sub = qty * PRICE;
    out.textContent = qty;
    document.getElementById("calcSub").textContent = eur(sub);
    const free = sub >= FREE_SHIP;
    document.getElementById("calcShip").textContent = free ? "Gratis" : "Zie winkelwagen";
    document.getElementById("calcMeter").style.width = `${Math.min(100, (sub / FREE_SHIP) * 100)}%`;
    document.getElementById("calcHint").innerHTML = free
      ? `Gratis verzending. Je bespaart <b>${eur(qty * (OLD_PRICE - PRICE))}</b> ten opzichte van de oude prijs.`
      : `Nog <b>${eur(FREE_SHIP - sub)}</b> tot gratis verzending. Met een tweede lamp zit je erboven.`;
  }
  document.getElementById("qtyMin").addEventListener("click", () => { qty = Math.max(1, qty - 1); render(); });
  document.getElementById("qtyPlus").addEventListener("click", () => { qty = Math.min(10, qty + 1); render(); });
  render();
})();

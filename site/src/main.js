import "./styles/index.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

// ── LENIS SCROLL SPINE ────────────────────
const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
let lenis = null;

if (!prefersReduced) {
  lenis = new Lenis({
    duration: 1.0,
    smoothWheel: true,
    syncTouch: false,
    wheelMultiplier: 0.9,
  });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const target = document.querySelector(a.getAttribute("href"));
    if (target) {
      e.preventDefault();
      lenis?.scrollTo(target, { offset: -80 });
      navToggle && navToggle.click();
    }
  });
});

// ── CUSTOM CURSOR ─────────────────────────
const cursor = document.getElementById("cursor");
if (cursor && window.matchMedia("(hover: hover)").matches) {
  let mx = 0, my = 0, cx = 0, cy = 0;
  document.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;
  });
  function tick() {
    cx += (mx - cx) * 0.15;
    cy += (my - cy) * 0.15;
    cursor.style.transform = `translate(${cx}px,${cy}px)`;
    requestAnimationFrame(tick);
  }
  tick();

  document.querySelectorAll("a, button, .btn").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      gsap.to(cursor, { scale: 2.5, duration: 0.2, ease: "expo.out" });
    });
    el.addEventListener("mouseleave", () => {
      gsap.to(cursor, { scale: 1, duration: 0.2, ease: "expo.out" });
    });
  });
}

// ── HEADER SCROLL STATE ───────────────────
const header = document.querySelector(".site-header");
ScrollTrigger.create({
  start: "top -60",
  onEnter: () => header?.classList.add("scrolled"),
  onLeaveBack: () => header?.classList.remove("scrolled"),
});

// ── MOBILE NAV TOGGLE ─────────────────────
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!expanded));
    navLinks.classList.toggle("open");
  });
  navLinks.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      navToggle.setAttribute("aria-expanded", "false");
      navLinks.classList.remove("open");
    });
  });
}

// ── STARFIELD CANVAS ──────────────────────
const canvas = document.getElementById("starfield");
if (canvas) {
  const ctx = canvas.getContext("2d");
  let stars = [];
  let animId;
  const DPR = () => Math.min(window.devicePixelRatio || 1, 1.5);
  const starCount = () => Math.floor((window.innerWidth * window.innerHeight) / 4000);

  function resize() {
    const dpr = DPR();
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.scale(dpr, dpr);
  }

  function createStars() {
    stars = Array.from({ length: starCount() }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.2 + 0.3,
      baseAlpha: Math.random() * 0.6 + 0.2,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
      twinkleOffset: Math.random() * Math.PI * 2,
    }));
  }

  function draw(t) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    const time = t * 0.001;
    stars.forEach((s) => {
      const alpha = s.baseAlpha * (0.6 + 0.4 * Math.sin(time * s.twinkleSpeed * 60 + s.twinkleOffset));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220, 210, 180, ${alpha})`;
      ctx.fill();
    });
    animId = requestAnimationFrame(draw);
  }

  resize();
  createStars();
  animId = requestAnimationFrame(draw);

  window.addEventListener("resize", () => {
    cancelAnimationFrame(animId);
    resize();
    createStars();
    animId = requestAnimationFrame(draw);
  });

  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) animId = requestAnimationFrame(draw);
    else cancelAnimationFrame(animId);
  }, { threshold: 0 });
  io.observe(canvas.parentElement);
}

// ── EPHEMERIS TICKER DATA ─────────────────
const planets = [
  { symbol: "&#x2609;", name: "Sun",    deg: 22.8 },
  { symbol: "&#x263D;", name: "Moon",   deg: 14.3 },
  { symbol: "&#x2640;", name: "Mercury", deg: 8.1 },
  { symbol: "&#x2641;", name: "Venus",  deg: 31.5 },
  { symbol: "&#x2642;", name: "Mars",   deg: 5.7 },
  { symbol: "&#x2643;", name: "Jupiter",deg: 19.2 },
  { symbol: "&#x2644;", name: "Saturn", deg: 33.6 },
  { symbol: "&#x2645;", name: "Rahu",   deg: 11.4 },
  { symbol: "&#x2646;", name: "Ketu",   deg: 29.8 },
];

const ephEl = document.getElementById("ephemeris");
if (ephEl) {
  const items = planets.map((p) => `
    <div class="ephemeris-item">
      <span class="ephemeris-symbol">${p.symbol}</span>
      <span>${p.name}</span>
      <span class="ephemeris-deg">${p.deg.toFixed(1)}&#xB0;</span>
    </div>
  `).join("");
  ephEl.innerHTML = items + items;
}

// ── HERO TITLE LINE MASK REVEAL ───────────
const heroLines = document.querySelectorAll(".hero-title .line");
if (heroLines.length) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    heroLines.forEach((l) => { l.style.clipPath = "inset(0 0 0 0)"; });
  } else {
    heroLines.forEach((line, i) => {
      line.style.clipPath = "inset(0 0 100% 0)";
      gsap.to(line, {
        clipPath: "inset(0 0 0% 0)",
        duration: 1.0,
        delay: 0.3 + i * 0.12,
        ease: "expo.out",
      });
    });
  }
}

// ── SCROLL REVEALS ────────────────────────
gsap.utils.toArray("[data-reveal]").forEach((el) => {
  gsap.fromTo(el,
    { opacity: 0, y: 28 },
    {
      opacity: 1, y: 0,
      duration: 0.9,
      ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    }
  );
});

// ── COUNTER ANIMATION ─────────────────────
document.querySelectorAll(".metric-number[data-count]").forEach((el) => {
  const target = parseInt(el.dataset.count, 10);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) { el.textContent = target; return; }
  ScrollTrigger.create({
    trigger: el,
    start: "top 90%",
    once: true,
    onEnter: () => {
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target,
        duration: 1.4,
        ease: "expo.out",
        onUpdate: () => { el.textContent = Math.round(obj.val); },
      });
    },
  });
});

// ── CHART SVG GENERATION ──────────────────
function buildChart() {
  const svg = document.querySelector(".chart-svg");
  if (!svg) return;
  const cx = 200, cy = 200, rOuter = 180, rInner = 100;

  const outerGroup = svg.querySelector(".chart-ring--outer");
  const innerGroup = svg.querySelector(".chart-ring--inner");
  if (outerGroup) outerGroup.innerHTML = `<circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="none" stroke="oklch(0.22 0.01 260)" stroke-width="1.5"/>`;
  if (innerGroup) innerGroup.innerHTML = `<circle cx="${cx}" cy="${cy}" r="${rInner}" fill="none" stroke="oklch(0.22 0.01 260)" stroke-width="0.75"/>`;

  const aspectsG = svg.querySelector(".chart-aspects");
  const planetsG = svg.querySelector(".chart-planets");
  if (!aspectsG || !planetsG) return;
  aspectsG.innerHTML = "";
  planetsG.innerHTML = "";
  const houseAngles = Array.from({ length: 12 }, (_, i) => (i * 30 - 90) * Math.PI / 180);

  // house lines
  houseAngles.forEach((a) => {
    const rMid = (rOuter + rInner) / 2;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", cx + rOuter * Math.cos(a));
    line.setAttribute("y1", cy + rOuter * Math.sin(a));
    line.setAttribute("x2", cx + rInner * Math.cos(a));
    line.setAttribute("y2", cy + rInner * Math.sin(a));
    line.setAttribute("stroke", "oklch(0.22 0.01 260)");
    line.setAttribute("stroke-width", "0.5");
    aspectsG.appendChild(line);
  });

  // aspect lines
  [[0, 5], [2, 8], [4, 10]].forEach(([i, j]) => {
    const a1 = houseAngles[i], a2 = houseAngles[j];
    const r = (rOuter + rInner) / 2;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", cx + r * Math.cos(a1));
    line.setAttribute("y1", cy + r * Math.sin(a1));
    line.setAttribute("x2", cx + r * Math.cos(a2));
    line.setAttribute("y2", cy + r * Math.sin(a2));
    line.setAttribute("stroke", "oklch(0.72 0.185 42)");
    line.setAttribute("stroke-opacity", "0.35");
    line.setAttribute("stroke-width", "0.6");
    aspectsG.appendChild(line);
  });

  // planet dots
  [0, 2, 4, 6, 8, 10].forEach((i) => {
    const a = houseAngles[i];
    const r = (rOuter + rInner) / 2;
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", cx + r * Math.cos(a));
    circle.setAttribute("cy", cy + r * Math.sin(a));
    circle.setAttribute("r", 4);
    circle.setAttribute("fill", "oklch(0.72 0.185 42)");
    planetsG.appendChild(circle);
  });

  // zodiac symbols
  const zod = ["&#x2648;", "&#x2649;", "&#x264A;", "&#x264B;", "&#x264C;", "&#x264D;",
               "&#x264E;", "&#x264F;", "&#x2650;", "&#x2651;", "&#x2652;", "&#x2653;"];
  zod.forEach((sym, i) => {
    const a = houseAngles[i] - Math.PI / 12;
    const r = rOuter + 18;
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", cx + r * Math.cos(a));
    text.setAttribute("y", cy + r * Math.sin(a));
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("dominant-baseline", "central");
    text.setAttribute("fill", "oklch(0.55 0.01 260)");
    text.setAttribute("font-size", "11");
    text.setAttribute("font-family", "system-ui");
    text.textContent = sym;
    svg.appendChild(text);
  });
}
buildChart();

// ── REFRESH SCROLLTRIGGER ON LOAD ─────────
document.fonts.ready.then(() => ScrollTrigger.refresh());
window.addEventListener("load", () => ScrollTrigger.refresh());

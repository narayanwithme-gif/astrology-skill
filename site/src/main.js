import "./styles/index.css";
import { translations } from "./i18n.js";
import * as THREE from "three";

// ── LANGUAGE SWITCHER ─────────────────────
let currentLang = localStorage.getItem("hermes_lang") || "en";

function updateLanguage(lang) {
  currentLang = lang;
  localStorage.setItem("hermes_lang", lang);

  const dict = translations[lang];
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });

  const btn = document.getElementById("lang-toggle");
  if (btn) {
    btn.textContent = dict.lang_btn;
  }
  document.documentElement.lang = lang;
}

document.addEventListener("DOMContentLoaded", () => {
  updateLanguage(currentLang);
  const btn = document.getElementById("lang-toggle");
  if (btn) {
    btn.addEventListener("click", () => {
      updateLanguage(currentLang === "en" ? "hi" : "en");
    });
  }
});

// ── THREE.JS BACKGROUND HERO ──────────────
const heroWrapper = document.querySelector(".hero-canvas-wrapper");
if (heroWrapper) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  heroWrapper.appendChild(renderer.domElement);

  // Stark geometric wireframe structure
  const geometry = new THREE.TorusKnotGeometry(3, 0.8, 128, 32);
  const material = new THREE.MeshBasicMaterial({
    color: 0xF3F4F6,
    wireframe: true,
    transparent: true,
    opacity: 0.12,
  });
  const torusKnot = new THREE.Mesh(geometry, material);
  scene.add(torusKnot);

  camera.position.z = 10;

  let clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getElapsedTime();
    torusKnot.rotation.x = delta * 0.08;
    torusKnot.rotation.y = delta * 0.12;
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

import "./styles/index.css";
import "./styles/spatial.css";
import gsap from "gsap";
import * as THREE from "three";

// ── SPATIAL ATLAS STATE ───────────────────
const world = document.createElement("div");
world.className = "spatial-world";
document.body.appendChild(world);

// Move sections into world container
document.querySelectorAll("main > section, .site-header, .site-footer").forEach(el => {
  world.appendChild(el);
});

let posX = 0, posY = 0, scale = 1;
let targetX = 0, targetY = 0, targetScale = 1;

// No scrollbar - pointer pan/zoom
window.addEventListener("wheel", (e) => {
  e.preventDefault();
  targetScale = Math.max(0.5, Math.min(2.5, targetScale - e.deltaY * 0.001));
}, { passive: false });

let isDragging = false;
let startX = 0, startY = 0;

window.addEventListener("mousedown", (e) => {
  if (e.target.closest("a, button")) return;
  isDragging = true;
  startX = e.clientX - targetX;
  startY = e.clientY - targetY;
});

window.addEventListener("mousemove", (e) => {
  if (!isDragging) return;
  targetX = e.clientX - startX;
  targetY = e.clientY - startY;
});

window.addEventListener("mouseup", () => { isDragging = false; });

// Touch support
window.addEventListener("touchstart", (e) => {
  if (e.target.closest("a, button")) return;
  if (e.touches.length === 1) {
    isDragging = true;
    startX = e.touches[0].clientX - targetX;
    startY = e.touches[0].clientY - targetY;
  }
});

window.addEventListener("touchmove", (e) => {
  if (!isDragging) return;
  targetX = e.touches[0].clientX - startX;
  targetY = e.touches[0].clientY - startY;
});

window.addEventListener("touchend", () => { isDragging = false; });

gsap.ticker.add(() => {
  posX += (targetX - posX) * 0.1;
  posY += (targetY - posY) * 0.1;
  scale += (targetScale - scale) * 0.1;
  world.style.transform = `translate(${posX}px, ${posY}px) scale(${scale})`;
});

// Waypoint navigation
document.querySelectorAll(".nav-links a[href^='#']").forEach(a => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    const id = a.getAttribute("href");
    const target = document.querySelector(id);
    if (target) {
      const rect = target.getBoundingClientRect();
      targetX = -rect.left + window.innerWidth / 2 - rect.width / 2;
      targetY = -rect.top + window.innerHeight / 2 - rect.height / 2;
      targetScale = 1;
    }
  });
});

// ── THREE.JS 3D CHART HERO ────────────────
const heroBg = document.querySelector(".hero-bg");
if (heroBg) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  heroBg.appendChild(renderer.domElement);

  // 3D Wireframe Astrological Sphere
  const geometry = new THREE.IcosahedronGeometry(2.5, 2);
  const material = new THREE.MeshBasicMaterial({
    color: 0xC8A44E,
    wireframe: true,
    transparent: true,
    opacity: 0.25,
  });
  const sphere = new THREE.Mesh(geometry, material);
  scene.add(sphere);

  // Orbiting nodes (Planets)
  const nodes = [];
  for (let i = 0; i < 9; i++) {
    const geom = new THREE.SphereGeometry(0.1, 16, 16);
    const mat = new THREE.MeshBasicMaterial({ color: i === 0 ? 0xFFD700 : 0x72B5E8 });
    const mesh = new THREE.Mesh(geom, mat);
    scene.add(mesh);
    nodes.push({ mesh, angle: (i / 9) * Math.PI * 2, dist: 3.5 + (i % 3) * 0.5 });
  }

  camera.position.z = 7;

  let clock = new THREE.Clock();
  function animate3D() {
    requestAnimationFrame(animate3D);
    const delta = clock.getElapsedTime();
    sphere.rotation.x = delta * 0.1;
    sphere.rotation.y = delta * 0.15;

    nodes.forEach(n => {
      n.angle += delta * 0.05;
      n.mesh.position.x = Math.cos(n.angle) * n.dist;
      n.mesh.position.z = Math.sin(n.angle) * n.dist;
    });

    renderer.render(scene, camera);
  }
  animate3D();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

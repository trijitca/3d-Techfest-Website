// ============================================
// TECHFEST — 3D Circuit Board Scene
// Three.js, procedural PCB, scroll-driven camera
// ============================================

import * as THREE from 'three';

// ---------- Setup ----------
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x06080a, 0.012);
scene.background = new THREE.Color(0x06080a);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 200);

// ---------- Lighting ----------
const ambient = new THREE.AmbientLight(0x0a4d3c, 1.4);
scene.add(ambient);

const keyLight = new THREE.PointLight(0x39ff88, 6, 60, 2);
keyLight.position.set(0, 12, 8);
scene.add(keyLight);

const amberLight = new THREE.PointLight(0xffb627, 3, 40, 2);
amberLight.position.set(-10, 6, -10);
scene.add(amberLight);

const rimLight = new THREE.DirectionalLight(0x39ff88, 0.5);
rimLight.position.set(5, 10, -5);
scene.add(rimLight);

// ---------- Materials ----------
const boardMat = new THREE.MeshStandardMaterial({
  color: 0x0a1410,
  roughness: 0.75,
  metalness: 0.15,
});
const traceMat = new THREE.MeshStandardMaterial({
  color: 0x39ff88,
  emissive: 0x39ff88,
  emissiveIntensity: 0.9,
  roughness: 0.3,
  metalness: 0.6,
});
const traceDimMat = new THREE.MeshStandardMaterial({
  color: 0x1f7a4c,
  emissive: 0x1f7a4c,
  emissiveIntensity: 0.35,
  roughness: 0.4,
  metalness: 0.5,
});
const padMat = new THREE.MeshStandardMaterial({
  color: 0xd9c178,
  roughness: 0.35,
  metalness: 0.85,
});
const amberMat = new THREE.MeshStandardMaterial({
  color: 0xffb627,
  emissive: 0xffb627,
  emissiveIntensity: 0.8,
  roughness: 0.3,
  metalness: 0.5,
});

// ---------- Base board ----------
const boardGeo = new THREE.BoxGeometry(60, 0.4, 160);
const board = new THREE.Mesh(boardGeo, boardMat);
board.position.set(0, -1, -40);
scene.add(board);

// Subtle grid texture via thin lines (silkscreen feel)
const gridGroup = new THREE.Group();
const gridLineMat = new THREE.LineBasicMaterial({ color: 0x1a2e26, transparent: true, opacity: 0.5 });
for (let i = -28; i <= 28; i += 4) {
  const points = [new THREE.Vector3(i, -0.78, 40), new THREE.Vector3(i, -0.78, -120)];
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  gridGroup.add(new THREE.Line(geo, gridLineMat));
}
for (let j = 40; j >= -120; j -= 4) {
  const points = [new THREE.Vector3(-28, -0.78, j), new THREE.Vector3(28, -0.78, j)];
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  gridGroup.add(new THREE.Line(geo, gridLineMat));
}
scene.add(gridGroup);

// ---------- Helper builders ----------
function addTraceSegment(x, y, z, length, width, rotY, material = traceMat) {
  const geo = new THREE.BoxGeometry(length, 0.12, width);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  scene.add(mesh);
  return mesh;
}

function addVia(x, y, z, radius = 0.35, material = traceMat) {
  const geo = new THREE.CylinderGeometry(radius, radius, 0.3, 16);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}

function addChip(x, y, z, w, d, h, material = padMat) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}

// ---------- Zone 1: HERO chip (z ~ 0) ----------
const heroGroup = new THREE.Group();
const heroChip = addChip(0, 0.6, -2, 5, 5, 1.1, padMat);
heroGroup.add(heroChip);

// pins around hero chip
const pulsingVias = [];
for (let i = -2; i <= 2; i++) {
  const v1 = addVia(i * 1.1, 0.2, -4.6, 0.22, traceMat);
  const v2 = addVia(i * 1.1, 0.2, 0.6, 0.22, traceMat);
  pulsingVias.push(v1, v2);
}
const heroRing = new THREE.Mesh(
  new THREE.TorusGeometry(4.2, 0.06, 12, 64),
  traceMat
);
heroRing.rotation.x = Math.PI / 2;
heroRing.position.set(0, 0.3, -2);
scene.add(heroRing);

// ---------- Zone 2: ABOUT readout traces (z ~ -28) ----------
const aboutGroup = new THREE.Group();
for (let i = 0; i < 6; i++) {
  const seg = addTraceSegment(-8 + i * 2.5, 0.1, -28 - (i % 2) * 2, 2.2, 0.5, 0, i % 3 === 0 ? amberMat : traceDimMat);
  aboutGroup.add(seg);
  addVia(-8 + i * 2.5 + 1.1, 0.15, -28 - (i % 2) * 2, 0.25, i % 3 === 0 ? amberMat : traceMat);
}
scene.add(aboutGroup);

// ---------- Zone 3: EVENTS — 4 raised component blocks (z ~ -58) ----------
const eventGroup = new THREE.Group();
const eventBlocks = [];
const eventPositions = [-9, -3, 3, 9];
eventPositions.forEach((x, i) => {
  const block = addChip(x, 0.9, -58, 3.4, 3.4, 1.6, padMat);
  eventBlocks.push(block);
  eventGroup.add(block);
  const via = addVia(x, 0.25, -58, 0.3, traceMat);
  pulsingVias.push(via);
  // connecting traces between blocks
  if (i > 0) {
    addTraceSegment((x + eventPositions[i - 1]) / 2, 0.08, -58, Math.abs(x - eventPositions[i - 1]), 0.3, 0, traceDimMat);
  }
});
scene.add(eventGroup);

// ---------- Zone 4: TIMELINE — single long trace path (z ~ -84) ----------
const timelineGroup = new THREE.Group();
const timelinePoints = [
  new THREE.Vector3(-14, 0.1, -76),
  new THREE.Vector3(-14, 0.1, -84),
  new THREE.Vector3(0, 0.1, -84),
  new THREE.Vector3(0, 0.1, -92),
  new THREE.Vector3(14, 0.1, -92),
];
const timelineCurve = new THREE.CatmullRomCurve3(timelinePoints, false, 'catmullrom', 0.1);
const tubeGeo = new THREE.TubeGeometry(timelineCurve, 64, 0.18, 8, false);
const timelineTube = new THREE.Mesh(tubeGeo, traceMat);
timelineGroup.add(timelineTube);
scene.add(timelineGroup);

// traveling pulse along timeline
const pulseGeo = new THREE.SphereGeometry(0.4, 16, 16);
const pulseMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x39ff88, emissiveIntensity: 2 });
const pulseDot = new THREE.Mesh(pulseGeo, pulseMat);
scene.add(pulseDot);

// timeline waypoint markers
[-76, -84, -92].forEach((z, i) => {
  const x = i === 0 ? -14 : i === 1 ? 0 : 14;
  addVia(x, 0.25, z, 0.35, amberMat);
});

// ---------- Zone 5: REGISTER — closing power node (z ~ -118) ----------
const registerGroup = new THREE.Group();
const powerNode = addChip(0, 1.2, -118, 6, 6, 0.5, padMat);
registerGroup.add(powerNode);
const powerRing1 = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.1, 12, 48), amberMat);
const powerRing2 = new THREE.Mesh(new THREE.TorusGeometry(4.0, 0.06, 12, 48), traceMat);
powerRing1.rotation.x = Math.PI / 2;
powerRing2.rotation.x = Math.PI / 2;
powerRing1.position.set(0, 1.5, -118);
powerRing2.position.set(0, 1.5, -118);
scene.add(powerRing1, powerRing2);

// radiating traces from power node
for (let a = 0; a < 8; a++) {
  const angle = (a / 8) * Math.PI * 2;
  const x = Math.cos(angle) * 5;
  const z = -118 + Math.sin(angle) * 5;
  addTraceSegment((x) / 2, 0.08, -118 + (z + 118) / 2, 5, 0.18, -angle, traceDimMat);
}

// ---------- Background floating dust (depth cue) ----------
const dustGeo = new THREE.BufferGeometry();
const dustCount = 200;
const dustPos = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount; i++) {
  dustPos[i * 3] = (Math.random() - 0.5) * 70;
  dustPos[i * 3 + 1] = Math.random() * 20 - 2;
  dustPos[i * 3 + 2] = (Math.random() - 0.5) * 170 - 40;
}
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustMat = new THREE.PointsMaterial({ color: 0x39ff88, size: 0.08, transparent: true, opacity: 0.4 });
const dust = new THREE.Points(dustGeo, dustMat);
scene.add(dust);

// ============================================
// Scroll-driven camera waypoints
// ============================================
// Each waypoint: { progress (0-1), pos: [x,y,z], lookAt: [x,y,z] }
const waypoints = [
  { progress: 0.0,  pos: [0, 7, 10],     lookAt: [0, 0.6, -2] },
  { progress: 0.2,  pos: [0, 5, -6],     lookAt: [0, 0.6, -16] },
  { progress: 0.4,  pos: [-6, 6, -22],   lookAt: [0, 0.3, -32] },
  { progress: 0.55, pos: [0, 9, -46],    lookAt: [0, 0.5, -58] },
  { progress: 0.72, pos: [10, 6, -66],   lookAt: [-2, 0.2, -82] },
  { progress: 0.85, pos: [-8, 5, -90],   lookAt: [10, 0.2, -96] },
  { progress: 1.0,  pos: [0, 8, -108],   lookAt: [0, 1.2, -118] },
];

function getScrollProgress() {
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  return max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
}

function lerpVec3(a, b, t) {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function getCameraTarget(progress) {
  // find surrounding waypoints
  let i = 0;
  while (i < waypoints.length - 2 && waypoints[i + 1].progress < progress) i++;
  const w0 = waypoints[i];
  const w1 = waypoints[i + 1];
  const range = w1.progress - w0.progress || 1;
  const localT = Math.min(Math.max((progress - w0.progress) / range, 0), 1);
  // smoothstep easing
  const eased = localT * localT * (3 - 2 * localT);
  return {
    pos: lerpVec3(w0.pos, w1.pos, eased),
    lookAt: lerpVec3(w0.lookAt, w1.lookAt, eased),
  };
}

// Smoothed camera state (for lerp-based easing on top of scroll)
const currentCamPos = new THREE.Vector3(0, 7, 10);
const currentLookAt = new THREE.Vector3(0, 0.6, -2);
const targetCamPos = new THREE.Vector3();
const targetLookAt = new THREE.Vector3();

// Mouse parallax
let mouseX = 0, mouseY = 0;
let targetMouseX = 0, targetMouseY = 0;
window.addEventListener('mousemove', (e) => {
  targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
  targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
});

// ---------- Scroll progress UI hooks ----------
const scrollFill = document.getElementById('scrollFill');
const scrollHint = document.getElementById('scrollHint');

function updateScrollUI(progress) {
  if (scrollFill) scrollFill.style.width = `${progress * 100}%`;
  if (scrollHint) {
    if (progress > 0.03) scrollHint.classList.add('faded');
    else scrollHint.classList.remove('faded');
  }
}

// ---------- Resize ----------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- Animate ----------
const clock = new THREE.Clock();
let animationStarted = false;

function startAnimation() {
  if (animationStarted) return;
  animationStarted = true;
  animate();
}

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();
  const progress = getScrollProgress();
  updateScrollUI(progress);

  // camera waypoint target
  const target = getCameraTarget(progress);
  targetCamPos.set(...target.pos);
  targetLookAt.set(...target.lookAt);

  // smooth mouse
  mouseX += (targetMouseX - mouseX) * 0.05;
  mouseY += (targetMouseY - mouseY) * 0.05;

  // ease camera toward target (creates smooth glide instead of scroll-jitter)
  currentCamPos.lerp(targetCamPos, 0.06);
  currentLookAt.lerp(targetLookAt, 0.08);

  camera.position.copy(currentCamPos);
  camera.position.x += mouseX * 1.2;
  camera.position.y += mouseY * 0.6;
  camera.lookAt(currentLookAt);

  // hero chip rotation
  heroChip.rotation.y = elapsed * 0.25;
  heroRing.rotation.z = elapsed * 0.4;

  // pulsing vias (breathing glow via emissive intensity)
  const pulse = Math.sin(elapsed * 2.5) * 0.4 + 0.9;
  traceMat.emissiveIntensity = pulse;
  amberMat.emissiveIntensity = Math.sin(elapsed * 2.5 + 1) * 0.3 + 0.7;

  // power rings on register zone
  powerRing1.rotation.z = elapsed * 0.3;
  powerRing2.rotation.z = -elapsed * 0.2;

  // traveling pulse dot along timeline curve (loops)
  const pulseT = (elapsed * 0.15) % 1;
  const pulsePos = timelineCurve.getPointAt(pulseT);
  pulseDot.position.copy(pulsePos);
  pulseDot.position.y += 0.3;

  // event blocks gentle hover bob
  eventBlocks.forEach((block, i) => {
    block.position.y = 0.9 + Math.sin(elapsed * 1.5 + i) * 0.08;
  });

  // dust drift
  dust.rotation.y = elapsed * 0.01;

  renderer.render(scene, camera);
}

// ---------- Loader sequencing ----------
const loader = document.getElementById('loader');
const loaderFill = document.getElementById('loaderFill');
const loaderPct = document.getElementById('loaderPct');

let loadProgress = 0;
const loadInterval = setInterval(() => {
  loadProgress += Math.random() * 18 + 8;
  if (loadProgress >= 100) {
    loadProgress = 100;
    clearInterval(loadInterval);
    setTimeout(() => {
      loader.classList.add('hidden');
      startAnimation();
    }, 300);
  }
  loaderFill.style.width = `${loadProgress}%`;
  loaderPct.textContent = `${Math.floor(loadProgress)}%`;
}, 120);

// Fallback: ensure animation starts even if something above fails silently
window.addEventListener('load', () => {
  setTimeout(() => {
    if (loader && !loader.classList.contains('hidden')) {
      loader.classList.add('hidden');
    }
    startAnimation();
  }, 2500);
});

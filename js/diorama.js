// EWS KALI PIRING — Diorama 3D Voxel (Three.js)
// Dimuat di index.html setelah Three.js & app.js
function initDiorama() {
  const canvas = document.getElementById('diorama-canvas');
  if (!canvas) return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xfdf7ec); // cream sky
  scene.fog = new THREE.Fog(0xfdf7ec, 24, 44);

  const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 6, 14);
  camera.lookAt(0, 1.5, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // ---------- PENCAHAYAAN (warm daylight) ----------
  const ambient = new THREE.AmbientLight(0xfff6e8, 0.9);
  scene.add(ambient);
  const sun = new THREE.DirectionalLight(0xfff2d5, 1.3);
  sun.position.set(6, 12, 4);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xcfe8ff, 0.4);
  fill.position.set(-6, 4, -6);
  scene.add(fill);

  // ---------- MATERIAL (Minecraft voxel + garis hitam tipis) ----------
  const mat = (color, opts = {}) =>
    new THREE.MeshLambertMaterial(Object.assign({ color }, opts));

  const root = new THREE.Group();
  scene.add(root);

  // helper box + outline
  function box(x, y, z, sx, sy, sz, material, group = root) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  }

  // ---------- TANAH & JALAN (Jl. Sri Sedani Style) ----------
  const groundMat = mat(0x7cc35b); // grass
  const roadMat = mat(0x4b5563); // asphalt road
  const stoneMat = mat(0x71717a); // stone embankment
  const fencePostMat = mat(0xffffff);
  const stripeMat = mat(0x2563eb); // blue stripe

  // Ground far out (grass banks)
  box(-12, -0.6, 0, 10, 0.8, 20, groundMat);
  box(12, -0.6, 0, 10, 0.8, 20, groundMat);

  // ROAD in front (Jl. Sri Sedani)
  box(0, -0.1, 7.5, 30, 0.2, 5, roadMat);

  // ROAD extensi ke kiri & kanan jembatan (sejalan sumbu x, sejajar dengan jembatan)
  // Sayap kiri & kanan sungai, dari z = -7.5 sampai 7.5
  // Lebar 3.0 (z: -1.5 s/d 1.5) agar pas dengan deck jembatan (z: -1 s/d 1)
  // x dari tepi tanggul (±4.5) sampai tepi diorama (±13)
  // Tinggi disamakan dengan deck jembatan (y=-0.09) agar MULUS nyambung
  box(-8.5, -0.09, 0, 8.5, 0.2, 3.0, roadMat);  // sayap kiri  (x: -12.75 s/d -4.25, nyambung ke ujung deck -4)
  box(8.5, -0.09, 0, 8.5, 0.2, 3.0, roadMat);    // sayap kanan (x: 4.25 s/d 12.75, nyambung ke ujung deck 4)

  // MARKA JALAN (garis putus-putus kuning di tengah jalan, sejalan x-axis)
  const laneMat = mat(0xffd43b);
  // Garis tengah di front road (z=7.5)
  for (let i = -13; i <= 13; i += 2.5) {
    box(i, -0.02, 7.5, 1.4, 0.03, 0.15, laneMat);
  }
  // Garis tengah di sayap kiri & kanan (sejalan dengan jembatan, z=0)
  for (let i = -12; i <= 12; i += 2.5) {
    // Abaikan area tengah yang sudah tertutup deck jembatan & sungai
    if (i > -4 && i < 4) continue;
    box(i, -0.06, 0, 1.4, 0.03, 0.15, laneMat);
  }

  // Stone river embankments
  box(-4.5, 0, 0, 1.5, 3.0, 15, stoneMat);
  box(4.5, 0, 0, 1.5, 3.0, 15, stoneMat);

  // ---------- TIANG LISTRIK (Utility Poles) ----------
  const poleMat = mat(0x374151);
  function pole(x, z) {
    const p = new THREE.Group();
    box(0, 2.0, 0, 0.15, 4.0, 0.15, poleMat, p); // vertical pole
    box(0, 3.8, 0, 0.8, 0.08, 0.08, poleMat, p); // cross bar
    p.position.set(x, 0, z);
    root.add(p);
  }
  pole(-8, 6.0);
  pole(8, 6.0);
  pole(-8, -4);
  pole(8, -4);

  // ---------- SUNGAI (biru mengalir - pas mengisi celah tanggul) ----------
  const riverMat = mat(0x4aa3e0, { transparent: true, opacity: 0.92 });
  box(0, -0.15, 0, 7.5, 0.4, 15, riverMat);
  // arus: strip terang bergerak
  const flowMat = mat(0x8fd0f0, { transparent: true, opacity: 0.55 });
  const strips = [];
  for (let i = 0; i < 6; i++) {
    const s = box(-2.5 + i * 1.0, -0.02, -5, 0.6, 0.05, 1.4, flowMat);
    s.userData.baseZ = s.position.z;
    s.userData.speed = 0.9 + i * 0.2;
    s.userData.offset = i * 1.1;
    strips.push(s);
  }

  // ---------- JEMBATAN (TRUSS BRIDGE - Jl. Sri Sedani Style) ----------
  const steelMat = mat(0x909090); // light gray metal
  const steelDark = mat(0x606060); // dark gray structure
  const concreteDark = mat(0xb8b8b0); // concrete pillar color

  // Pilar beton jembatan yang kokoh - abutment tepi + 4 pilar sungai
  // Tinggi disesuaikan agar DEK JEMBATAN SETARA DENGAN BADAN JALAN (y≈0)
  // sehingga sayap jalan di kiri & kanan benar-benar nyambung ke jembatan.
  const abutmentW = 0.6;
  box(-3.6, -0.1, 0, abutmentW, 1.6, 1.4, concreteDark); // abutment kiri
  box(3.6, -0.1, 0, abutmentW, 1.6, 1.4, concreteDark);  // abutment kanan
  // Pilar sungai (4 pier, menembus air sampai dek)
  box(-2.7, -0.05, 0, 0.75, 1.5, 0.9, concreteDark); // pier 1
  box(-0.9, -0.05, 0, 0.75, 1.5, 0.9, concreteDark); // pier 2
  box(0.9, -0.05, 0, 0.75, 1.5, 0.9, concreteDark);  // pier 3
  box(2.7, -0.05, 0, 0.75, 1.5, 0.9, concreteDark);   // pier 4

  // Bridge Main Structure (Truss)
  // Base deck -- disamakan tepat dengan level badan jalan (y=-0.08, top=0.02) agar MULUS nyambung
  box(0, -0.09, 0, 8.0, 0.2, 2.0, steelMat);

  // Truss verticals (left side) -- from deck bottom y=-0.1 to top rail y=0.1
  for (let i = -3; i <= 3; i++) {
    box(i, 0.1, 0.9, 0.15, 0.2, 0.15, steelDark);
  }
  // Lower diagonals (left side) -- from deck bottom y=-0.1 to mid y=0.05
  for (let i = -3; i < 3; i++) {
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.12), steelDark);
    d.position.set(i + 0.5, -0.1, 0.9);
    d.rotation.z = 0.3;
    root.add(d);
    // Upper diagonal
    const d2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.12), steelDark);
    d2.position.set(i + 0.5, 0.5, 0.9);
    d2.rotation.z = -0.3;
    root.add(d2);
  }
  // Top rail (left side) -- at deck level
  box(0, 0.1, 0.9, 8.0, 0.1, 0.1, steelDark);

  // Truss verticals (right side) -- from deck bottom y=-0.1 to top rail y=0.1
  for (let i = -3; i <= 3; i++) {
    box(i, 0.1, -0.9, 0.15, 0.2, 0.15, steelDark);
  }
  // Lower diagonals (right side) -- from deck bottom y=-0.1 to mid y=0.05
  for (let i = -3; i < 3; i++) {
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.12), steelDark);
    d.position.set(i + 0.5, -0.1, -0.9);
    d.rotation.z = -0.3;
    root.add(d);
    // Upper diagonal
    const d2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.12), steelDark);
    d2.position.set(i + 0.5, 0.5, -0.9);
    d2.rotation.z = 0.3;
    root.add(d2);
  }
  // Top rail (right side) -- at deck level
  box(0, 0.1, -0.9, 8.0, 0.1, 0.1, steelDark);

  // Perpanjangan jalan (aspal) sedikit melewati ujung dek supaya nyambung mulus ke sayap jalan
  box(-4.1, -0.09, 0, 0.5, 0.2, 2.0, roadMat);
  box(4.1, -0.09, 0, 0.5, 0.2, 2.0, roadMat);

  // ---------- PAGAR JALAN (Jl. Sri Sedani Style) ----------
  function roadFence(zOffset) {
    for (let i = -12; i <= 12; i += 2) {
      const p = box(i, 0.6, zOffset, 0.2, 1.2, 0.2, fencePostMat);
      // blue stripes
      box(i, 0.8, zOffset, 0.22, 0.15, 0.22, stripeMat);
      box(i, 1.1, zOffset, 0.22, 0.15, 0.22, stripeMat);
      // horizontal bar
      if (i < 12) {
        box(i + 1, 0.9, zOffset, 2.0, 0.08, 0.08, steelMat);
      }
    }
  }
  roadFence(4.5); // Fence along road
  roadFence(9.5); // Second fence row (far side of road)

  // ---------- MENARA MONITORING VOXEL ----------
  const towerMat = mat(0x9aa5b1);
  const towerDark = mat(0x7b8590);
  const g = new THREE.Group();
  // 4 kaki
  box(-0.8, 1.0, -0.8, 0.35, 2.0, 0.35, towerMat, g);
  box(0.8, 1.0, -0.8, 0.35, 2.0, 0.35, towerMat, g);
  box(-0.8, 1.0, 0.8, 0.35, 2.0, 0.35, towerMat, g);
  box(0.8, 1.0, 0.8, 0.35, 2.0, 0.35, towerMat, g);
  // platform
  box(0, 2.15, 0, 2.6, 0.35, 2.6, towerDark, g);
  // ruang sensor
  box(0, 2.75, 0, 1.8, 1.2, 1.8, towerMat, g);
  // kotak ESP32 putih (di sisi menghadap sungai)
  box(0, 2.75, 0.95, 0.9, 0.7, 0.25, mat(0xffffff), g);
  // sensor ultrasonik (hitam, menghadap air)
  box(0, 2.7, 1.12, 0.3, 0.3, 0.1, mat(0x1f2933), g);
  // antena
  box(0.25, 3.2, 0.5, 0.08, 0.9, 0.08, mat(0x374151), g);
  // balon beka hijau bercahaya
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x39ff14 })
  );
  beacon.position.set(-0.2, 3.6, 0.5);
  g.add(beacon);
  const beaconLight = new THREE.PointLight(0x39ff14, 0.8, 6);
  beaconLight.position.copy(beacon.position);
  g.add(beaconLight);

  g.position.set(3.6, 0, 2.4); // tepi kanan sungai, tidak menghalangi jembatan
  root.add(g);

// ---------- BACKGROUND (pepohonan rimbun & area sawah latar belakang) ----------
const leafMats = [mat(0x2f9e44), mat(0x37b24d), mat(0x40c057)];
const trunkMat = mat(0x8b5a2b);
const fieldMat = mat(0x5aa843);
const fieldWaterMat = mat(0x74c0fc);

// Barisan pohon rimbun di latar belakang (z = -10, jauh ke belakang)
for (let i = -14; i <= 14; i += 2.2) {
  // Abaikan area tengah agar tidak ada pohon masuk ke jalur sungai
  if (Math.abs(i) < 6.5) continue;
  const h = 1.6 + ((i * 3) % 4) * 0.4;
  // Batang
  box(i, h / 2, -10, 0.4, h, 0.4, trunkMat);
  // Daun (voxel berumpuk)
  const leafM = leafMats[Math.abs(Math.round(i)) % leafMats.length];
  box(i, h + 0.6, -10, 1.8, 1.2, 1.8, leafM);
  box(i, h + 1.4, -10, 1.2, 0.8, 1.2, leafM);
}

// Petak sawah terasering di latar belakang (z = -6, hanya di sisi kiri & kanan, bukan tengah sungai)
for (let i = -12; i <= 12; i += 4) {
  // Abaikan area tengah agar tidak ada sawah/air masuk ke jalur sungai
  if (Math.abs(i) < 6.5) continue;
  box(i, 0.1, -6, 3.6, 0.2, 2.0, fieldMat);
  // Sedikit air di petak sawah
  if (Math.abs(i) % 8 === 0) {
    box(i, 0.15, -6, 2.8, 0.1, 1.4, fieldWaterMat);
  }
}

// Awan putih lembut di langit
const cloudMat = mat(0xffffff, { transparent: true, opacity: 0.85 });
function cloud(x, y, z, s) {
  box(x, y, z, 2.4 * s, 0.5 * s, 1.4 * s, cloudMat);
  box(x - 0.9 * s, y + 0.35 * s, z, 1.0 * s, 0.5 * s, 1.1 * s, cloudMat);
  box(x + 0.8 * s, y + 0.3 * s, z, 1.1 * s, 0.45 * s, 1.1 * s, cloudMat);
}
cloud(-7, 6.5, -10, 1.0);
cloud(-1.5, 7.6, -11, 0.85);
cloud(6, 7.0, -10.5, 1.1);
cloud(11, 6.2, -9.5, 0.8);

  // ---------- ANIMASI ----------
  const clock = new THREE.Clock();
  let mouse = { x: 0, y: 0 };
  let visible = true;

  canvas.parentElement.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    mouse.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });

  const io = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
  }, { threshold: 0.05 });
  io.observe(canvas);

  function animate() {
    requestAnimationFrame(animate);
    if (!visible) return;
    const t = clock.getElapsedTime();

    // arus sungai
    strips.forEach((s) => {
      s.position.z = -6.5 + ((s.userData.baseZ + t * s.userData.speed + 6.5) % 13);
    });

    // balon berkedip
    const pulse = 0.6 + 0.4 * Math.sin(t * 4);
    beaconLight.intensity = 0.5 * pulse + 0.3;
    beacon.scale.setScalar(0.9 + 0.15 * pulse);

    // rotasi kamera halus mengikuti mouse
    const targetX = mouse.x * 1.5;
    const targetY = 6 - mouse.y * 1.5;
    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.position.y += (targetY - camera.position.y) * 0.04;
    camera.lookAt(0, 1.5, 0);

    renderer.render(scene, camera);
  }
  animate();

  // ---------- RESIZE ----------
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
}

// Jalankan setelah semua elemen siap
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  setTimeout(initDiorama, 60);
} else {
  window.addEventListener('DOMContentLoaded', () => setTimeout(initDiorama, 60));
}

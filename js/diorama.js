// EWS KALI PIRING — Diorama 3D Voxel (Three.js)
// Dimuat di index.html setelah Three.js & app.js
function initDiorama() {
  const canvas = document.getElementById('diorama-canvas');
  if (!canvas) return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xfdf7ec); // cream sky
  scene.fog = new THREE.Fog(0xfdf7ec, 24, 44);

  const camera = new THREE.PerspectiveCamera(38, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 11, 15);
  camera.lookAt(0, 0.5, 0);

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

  // helper box + outline
  function box(x, y, z, sx, sy, sz, material, group = root) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  }

  const root = new THREE.Group();
  scene.add(root);

  // ---------- TANAH (perahu hijau + pinggir) ----------
  // Dua sisi tanah dengan celah sungai di tengah
  const groundMat = mat(0x7cc35b);
  const groundDark = mat(0x5aa843);
  box(-5.5, -0.5, 4, 11, 1, 20, groundMat);
  box(5.5, -0.5, 4, 11, 1, 20, groundMat);
  // tepian bawah tanah
  box(-5.5, -1.0, 4, 11, 0.6, 20, groundDark);
  box(5.5, -1.0, 4, 11, 0.6, 20, groundDark);

  // ---------- SUNGAI (biru mengalir) ----------
  const riverMat = mat(0x4aa3e0, { transparent: true, opacity: 0.92 });
  const river = box(0, -0.15, 0, 4, 0.4, 13, riverMat);
  // arus: strip terang bergerak
  const flowMat = mat(0x8fd0f0, { transparent: true, opacity: 0.55 });
  const strips = [];
  for (let i = 0; i < 4; i++) {
    const s = box(-0.5 + i * 0.9, -0.02, -5, 0.5, 0.05, 1.4, flowMat);
    s.userData.baseZ = s.position.z;
    s.userData.speed = 0.9 + i * 0.25;
    s.userData.offset = i * 1.1;
    strips.push(s);
  }

  // ---------- JEMBATAN BETON ----------
  const concrete = mat(0xd8d8d0);
  const concreteDark = mat(0xb8b8b0);
  // dek
  box(0, 1.1, 0, 5.2, 0.4, 2.4, concrete);
  // pilar
  box(-2.4, 0.4, 0, 0.5, 1.6, 0.5, concreteDark);
  box(2.4, 0.4, 0, 0.5, 1.6, 0.5, concreteDark);
  // railing
  box(0, 1.55, 0.9, 5.2, 0.15, 0.15, concreteDark);
  box(0, 1.55, -0.9, 5.2, 0.15, 0.15, concreteDark);

  // ---------- PAPAN VOXEL POKOK ----------
  const leafMat = mat(0x2f9e44);
  const trunkMat = mat(0x8b5a2b);
  function tree(x, z, s = 1) {
    const g = new THREE.Group();
    box(0, 0.6 * s, 0, 0.5 * s, 1.2 * s, 0.5 * s, trunkMat, g);
    box(0, 1.5 * s, 0, 1.6 * s, 1.2 * s, 1.6 * s, leafMat, g);
    g.position.set(x, 0, z);
    root.add(g);
    return g;
  }

  // ---------- PAPAN KAMAR INDONESIA (atap terakota) ----------
  const wallMat = mat(0xf3f0e6);
  const roofMat = mat(0xc96a3f); // terakota
  function house(x, z, s = 1) {
    const g = new THREE.Group();
    box(0, 0.9 * s, 0, 1.8 * s, 1.8 * s, 1.8 * s, wallMat, g);
    // pintu
    box(0, 0.5 * s, 0.95 * s, 0.5 * s, 1.1 * s, 0.1 * s, mat(0x8b5a2b), g);
    // atap (kotak miring)
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.45 * s, 1.2 * s, 4), roofMat);
    roof.position.y = 2.2 * s;
    roof.rotation.y = Math.PI / 4;
    g.add(roof);
    g.position.set(x, 0, z);
    root.add(g);
    return g;
  }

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

  g.position.set(-3.6, 0, 2.4); // tepi kiri sungai
  root.add(g);

  // ---------- POSISI OBJEK ----------
  tree(-8.5, -3.5, 1.0);
  tree(-9, 4, 0.9);
  tree(8.5, -3, 1.1);
  tree(9, 3.5, 0.9);
  tree(8, 6, 0.8);
  tree(-8, 6, 0.85);

  house(-7, -5, 0.9);
  house(7.5, -5.5, 0.85);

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
      s.position.z = ((s.userData.baseZ + t * s.userData.speed + s.userData.offset + 13) % 13) - 6.5;
      s.position.z = -6.5 + ((s.userData.baseZ + t * s.userData.speed + 6.5) % 13);
    });

    // balon berkedip
    const pulse = 0.6 + 0.4 * Math.sin(t * 4);
    beaconLight.intensity = 0.5 * pulse + 0.3;
    beacon.scale.setScalar(0.9 + 0.15 * pulse);

    // rotasi kamera halus mengikuti mouse
    const targetX = mouse.x * 2.5;
    const targetY = 11 - mouse.y * 1.5;
    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.position.y += (targetY - camera.position.y) * 0.04;
    camera.lookAt(0, 0.5, 0);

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

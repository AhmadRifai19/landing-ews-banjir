// EWS KALI PIRING — Diorama 3D Voxel (Three.js)
// Dimuat di index.html setelah Three.js & app.js
function initDiorama() {
  const canvas = document.getElementById('diorama-canvas');
  if (!canvas) return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xfdf7ec); // cream sky
  scene.fog = new THREE.Fog(0xfdf7ec, 24, 44);

  const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
  const isPortrait = aspect < 0.85;
  const camera = new THREE.PerspectiveCamera(isPortrait ? 52 : 45, aspect, 0.1, 100);
  camera.position.set(0, isPortrait ? 5.8 : 5, isPortrait ? 19 : 14);
  camera.lookAt(0, 2.5, 0);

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

  // Ground far out (grass banks) -- diperpanjang sampai tepi depan (dekat kamera)
  box(-11, -0.5, 2, 12.5, 0.8, 24, groundMat);   // z: -10 .. 14
  box(11, -0.5, 2, 12.5, 0.8, 24, groundMat);

  // ROAD sayap kiri & kanan, sejalan sumbu x (poros jembatan)
  // Permukaan sayap disamakan dengan permukaan dek jembatan (y = 0) agar MULUS nyambung
  box(-9, -0.1, 0, 10, 0.2, 2.0, roadMat);   // x: -14 .. -4
  box(9, -0.1, 0, 10, 0.2, 2.0, roadMat);    // x:   4 .. 14

  // MARKA JALAN (garis putus-putus kuning) -- hanya di sayap jembatan
  const laneMat = mat(0xffd43b);
  for (let i = -13; i <= 13; i += 2.5) {
    if (Math.abs(i) > 4) box(i, 0.01, 0, 1.4, 0.03, 0.15, laneMat);
  }

  // Stone river embankments -- dinding tebing rendah
  box(-4.5, -0.9, 2, 1.5, 1.4, 24, stoneMat);
  box(4.5, -0.9, 2, 1.5, 1.4, 24, stoneMat);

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

  // ---------- SUNGAI (biru mengalir - membentang dari belakang sampai depan kamera) ----------
  const riverMat = mat(0x4aa3e0, { transparent: true, opacity: 0.92 });
  box(0, -0.3, 2, 7.5, 0.4, 24, riverMat);
  // arus: strip terang bergerak
  const flowMat = mat(0x8fd0f0, { transparent: true, opacity: 0.55 });
  const strips = [];
  for (let i = 0; i < 8; i++) {
    const s = box(-2.5 + (i % 5) * 1.2, -0.17, -8 + i * 2.5, 0.6, 0.05, 1.4, flowMat);
    s.userData.baseZ = s.position.z;
    s.userData.speed = 0.9 + (i % 3) * 0.2;
    s.userData.offset = i * 1.1;
    strips.push(s);
  }

  // ---------- DETAIL TEPI SUNGAI (Batu & Tanaman Air / Lily Pad) ----------
  const rockMat = mat(0x52525b);
  const lilyMat = mat(0x2b8a3e);
  const bushMat = mat(0x2f9e44);
  // Batu-batu di tepi tanggul
  [-3.8, 3.8, -4.0, 4.1].forEach((rx, idx) => {
    box(rx, -0.2, 4 + idx * 2.5, 0.6, 0.4, 0.5, rockMat);
  });
  // Daun teratai (lily pads) di permukaan air
  [-2.2, 2.5, -1.2, 1.8].forEach((lx, idx) => {
    box(lx, -0.28, 5 + idx * 3.0, 0.7, 0.04, 0.7, lilyMat);
  });
  // Semak-semak di tepi depan agar transisi mulus
  for (let bx = -10; bx <= 10; bx += 2.2) {
    if (Math.abs(bx) < 4.2) continue;
    box(bx, 0.2, 7.2, 1.6, 0.8, 1.2, bushMat);
  }
  // Semak-semak di sisi kiri dan kanan (menutup ujung samping)
  // Tidak menutupi jalan: hanya di luar area sayap jalan (x: -14..14, z: -1..1)
  [-13.5, 13.5].forEach(sx => {
    for (let sz = -6; sz <= 8; sz += 2.5) {
      // Skip area sayap jalan agar semak tidak menutupi jalan
      if (sz >= -1.5 && sz <= 1.5) continue;
      box(sx, 0.3, sz, 1.2, 1.0, 2.0, bushMat);
    }
  });

  // ---------- JEMBATAN (TRUSS BRIDGE - Jl. Sri Sedani Style) ----------
  const steelMat = mat(0x909090); // light gray metal
  const steelDark = mat(0x606060); // dark gray structure
  const concreteDark = mat(0xb8b8b0); // concrete pillar color

  // Pilar beton jembatan -- dari dasar sungai s/d bawah dek
  const abutmentW = 0.6;
  box(-3.6, -0.9, 0, abutmentW, 1.4, 1.4, concreteDark); // abutment kiri
  box(3.6, -0.9, 0, abutmentW, 1.4, 1.4, concreteDark);  // abutment kanan
  // Pilar sungai (4 pier, menembus air sampai bawah dek)
  [-2.7, -0.9, 0.9, 2.7].forEach((x) => {
    box(x, -0.9, 0, 0.75, 1.4, 0.9, concreteDark);
  });

  // Bridge Main Structure (Truss)
  // Dek jembatan sejajar permukaan jalan (top = 0) -> nyambung mulus dengan sayap jalan
  box(0, -0.1, 0, 8.0, 0.2, 2.0, steelMat);

  // Truss verticals (kiri & kanan, penuh dari dek y=0 sampai top rail y=0.9)
  for (let i = -3; i <= 3; i++) {
    box(i, 0.45, 0.9, 0.15, 0.9, 0.15, steelDark);
    box(i, 0.45, -0.9, 0.15, 0.9, 0.15, steelDark);
  }
  // Truss diagonals (kiri & kanan, tepat menyambung antar tiang dari y=0 ke y=0.9)
  const diagLen = Math.hypot(1.0, 0.9);
  const diagAng = Math.atan2(0.9, 1.0);
  for (let i = -3; i < 3; i++) {
    const mk = (z, rot) => {
      const d = new THREE.Mesh(new THREE.BoxGeometry(diagLen, 0.1, 0.1), steelDark);
      d.position.set(i + 0.5, 0.45, z);
      d.rotation.z = rot;
      root.add(d);
    };
    const dir = (i % 2 === 0) ? 1 : -1;
    mk(0.9, dir * diagAng);
    mk(-0.9, -dir * diagAng);
  }
  // Top rail (kiri & kanan)
  box(0, 0.9, 0.9, 8.0, 0.1, 0.1, steelDark);
  box(0, 0.9, -0.9, 8.0, 0.1, 0.1, steelDark);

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
  // roadFence(4.5); // Fence along road - removed per request
  // roadFence(9.5); // Second fence row (far side of road) - removed to clear bottom area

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

  // ---------- PERAHU PATROLI (voxel, melaju pelan di dalam jalur sungai) ----------
  const hullMat = mat(0xf59e0b);
  const cabinMat = mat(0xf8fafc);
  const boatG = new THREE.Group();
  // lambung
  box(0, 0.0, 0, 1.6, 0.22, 0.6, hullMat, boatG);
  // dek
  box(0, 0.16, 0, 1.4, 0.08, 0.5, hullMat, boatG);
  // kabin
  box(0.35, 0.42, 0, 0.55, 0.45, 0.5, cabinMat, boatG);
  // jendela kabin (kotak gelap)
  box(0.35, 0.46, 0.28, 0.35, 0.18, 0.02, mat(0x1f2933), boatG);
  // tiang radar kecil di belakang kabin
  box(-0.6, 0.3, 0, 0.06, 0.3, 0.06, mat(0x374151), boatG);
  // lampu hijau kecil di atas tiang
  const boatLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x39ff14 })
  );
  boatLight.position.set(-0.6, 0.5, 0);
  boatG.add(boatLight);
  const boatLight2 = new THREE.PointLight(0x39ff14, 0.6, 4);
  boatLight2.position.set(-0.6, 0.55, 0);
  boatG.add(boatLight2);
  root.add(boatG);

// ---------- BACKGROUND (pepohonan rimbun & area sawah latar belakang) ----------
const leafMats = [mat(0x2f9e44), mat(0x37b24d), mat(0x40c057)];
const trunkMat = mat(0x8b5a2b);

// Barisan pohon rimbun di latar belakang (z = -8)
for (let i = -14; i <= 14; i += 3.4) {
  // Geser sedikit agar tidak tepat di atas titik genap
  const px = i + (i % 2 === 0 ? 0.5 : 0);
  // Abaikan area tengah agar tidak ada pohon masuk ke jalur sungai
  if (Math.abs(px) < 4.5) continue;
  const h = 2.0 + ((i * 3) % 4) * 0.5;
  // Batang
  box(px, h / 2, -8, 0.35, h, 0.35, trunkMat);
  // Daun (voxel berumpuk, lebih lebar & berlayer agar terlihat seperti pohon, bukan kotak)
  const leafM = leafMats[Math.abs(Math.round(i)) % leafMats.length];
  box(px, h + 0.5, -8, 2.0, 1.4, 2.0, leafM);
  box(px, h + 1.5, -8, 1.4, 1.0, 1.4, leafM);
  box(px + 0.6, h + 2.0, -8, 0.9, 0.7, 0.9, leafM);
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

    // perahu patroli: melaju bolak-balik di ruas sungai terbuka (z 2.5..10.5), selaras bagian depan
    const pp = (t * 0.55) % 16;
    const boatZ = 2.5 + Math.min(pp, 16 - pp);
    const boatX = -1.8 + Math.sin(boatZ * 0.5) * 0.35;
    boatG.position.set(boatX, -0.2 + 0.04 * Math.sin(t * 2.1), boatZ);
    boatG.rotation.y = -Math.cos(boatZ * 0.5) * 0.12 * (pp < 8 ? 1 : -1);

    // balon berkedip
    const pulse = 0.6 + 0.4 * Math.sin(t * 4);
    beaconLight.intensity = 0.5 * pulse + 0.3;
    beacon.scale.setScalar(0.9 + 0.15 * pulse);

    // rotasi kamera halus mengikuti mouse
    const curAspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    const baseY = curAspect < 0.85 ? 5.8 : 5;
    const baseZ = curAspect < 0.85 ? 19 : 14;
    const targetX = mouse.x * 1.5;
    const targetY = baseY - mouse.y * 1.5;
    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.position.y += (targetY - camera.position.y) * 0.04;
    camera.position.z += (baseZ - camera.position.z) * 0.06;
    camera.lookAt(0, 2.5, 0);

    renderer.render(scene, camera);
  }
  animate();

  // ---------- RESIZE ----------
  function resize() {
    const w = canvas.clientWidth, h = Math.max(1, canvas.clientHeight);
    const asp = w / h;
    renderer.setSize(w, h, false);
    camera.fov = asp < 0.85 ? 52 : 45;
    camera.aspect = asp;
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

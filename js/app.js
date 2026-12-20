/* ===== APLIKASI LANDING PAGE ===== */

// ---------- LOADING SCREEN ----------
// Sembunyikan loader setelah halaman selesai dimuat + jeda minimal
(function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;

  const MIN_DELAY = 900; // minimal tampil 0.9 detik
  const start = performance.now();

  window.addEventListener('load', () => {
    const elapsed = performance.now() - start;
    const wait = Math.max(0, MIN_DELAY - elapsed);
    setTimeout(() => {
      loader.classList.add('hidden');
      // Hapus dari DOM setelah fade selesai
      setTimeout(() => loader.remove(), 700);
    }, wait);
  });

  // Fallback: kalau load event tidak terpicu (error resource), paksa hilang
  setTimeout(() => {
    if (document.contains(loader)) {
      loader.classList.add('hidden');
      setTimeout(() => loader.remove(), 700);
    }
  }, 4000);
})();

// ---------- LENIS SMOOTH SCROLL ----------
// Lenis ditambahkan via <script> di index.html. Jika CDN gagal,
// fallback ke scroll-behavior: smooth dari CSS.
(function initSmoothScroll() {
  if (typeof Lenis !== 'undefined') {
    const lenis = new Lenis({
      lerp: 0.1,        // makin kecil makin "berat"
      smoothWheel: true,
      wheelMultiplier: 1,
    });

    // Ikaitan lenis ke requestAnimationFrame
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Anchor link pakai lenis.scroll supaya ikut smooth
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', e => {
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -80 }); // dikit di bawah nav
          document.querySelector('.nav-menu')?.classList.remove('open');
        }
      });
    });

    // Kunci scroll saat mini-game fokus (opsional)
    window.__lenis = lenis;
  }
})();

// ---------- REVEAL ON SCROLL ----------
// Elemen dengan class .reveal muncul dengan fade + geser saat di-scroll
(function initReveal() {
  const targets = document.querySelectorAll('.hero-content, .chapter-content > *, .about-card, .misi-card, .cta-box, .game-wrapper');
  targets.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => observer.observe(el));
})();

// ---------- MOBILE NAV TOGGLE ----------
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');
navToggle?.addEventListener('click', () => {
  navMenu?.classList.toggle('open');
});

// ---------- PROGRAM TABS ----------
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.querySelector(`[data-panel="${target}"]`)?.classList.add('active');
  });
});

// ---------- TIMELINE DATA & RENDER ----------
// Ganti dengan data jadwal Anda
const timelineData = [
  { date: '2026-07-07', title: 'Pendaftaran Dibuka', desc: 'Pendaftaran anggota baru periode 2026/2027 dibuka.' },
  { date: '2026-08-01', title: 'Seleksi & Interview', desc: 'Wawancara anggota baru dan matching mentor.' },
  { date: '2026-08-15', title: 'Kelas Orientasi', desc: 'Kelas pertama: pengenalan teknologi & tooling.' },
  { date: '2026-09-10', title: 'Kickoff Tech League', desc: 'Turnamen internal dimulai, pembagian tim.' },
  { date: '2026-11-05', title: 'Semifinal Tech League', desc: 'Pertandingan antar tim, babak penyisihan selesai.' },
  { date: '2026-12-19', title: 'Final & Awwarding', desc: 'Final Tech League + apresiasi prestasi tahunan.' },
  { date: '2027-01-10', title: 'Catalyst Program', desc: 'Program proyek tim 3 bulan dimulai.' },
  { date: '2027-03-15', title: 'Demo Day & Showcase', desc: 'Pameran proyek, demo, dan networking dengan industri.' },
];

function renderTimeline() {
  const container = document.getElementById('timeline');
  if (!container) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  container.innerHTML = timelineData
    .map(item => {
      const d = new Date(item.date + 'T00:00:00');
      const isToday = d.getTime() === today.getTime();
      const isPast = d < today;
      const dateStr = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
      const badge = isToday
        ? '<span class="tl-badge">Hari ini</span>'
        : isPast
          ? '<span class="tl-badge" style="background:#ccc;color:#666">Lewat</span>'
          : '<span class="tl-badge" style="background:#ddd;color:#666">Secepatnya</span>';

      return `
        <div class="timeline-item ${isToday ? 'today' : ''}">
          <p class="tl-date">${dateStr}</p>
          <div class="tl-title">${item.title} ${badge}</div>
          <p class="tl-desc">${item.desc}</p>
        </div>
      `;
    })
    .join('');

  // Intersection observer untuk animasi masuk
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  container.querySelectorAll('.timeline-item').forEach(el => observer.observe(el));
}
renderTimeline();

// ---------- MINI-GAME (CHROME DINO STYLE) ----------
(function initGame() {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  let score = 0;
  let speed = 4;
  let dino = { x: 60, y: H - 40, w: 32, h: 40, vy: 0, jumping: false };
  let cactus = { x: W + 100, w: 20, h: 40 };
  let clouds = [];
  let running = true;
  let animFrame;

  // Inisialisasi awan
  for (let i = 0; i < 3; i++) {
    clouds.push({ x: Math.random() * W, y: 30 + Math.random() * 50, speed: 1 + Math.random() });
  }

  function jump() {
    if (!dino.jumping) {
      dino.vy = -13;
      dino.jumping = true;
    }
  }

  document.addEventListener('keydown', e => {
    if (e.code === 'Space') {
      e.preventDefault();
      jump();
    }
  });

  canvas.addEventListener('click', jump);
  canvas.addEventListener('touchstart', e => {
    e.preventDefault();
    jump();
  });

  function drawGround() {
    ctx.strokeStyle = '#172d43';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, H - 20);
    ctx.lineTo(W, H - 20);
    ctx.stroke();
  }

  function drawDino() {
    ctx.fillStyle = '#172d43';
    ctx.fillRect(dino.x, dino.y, dino.w, dino.h);
    // Mata
    ctx.fillStyle = '#faf9f2';
    ctx.fillRect(dino.x + 18, dino.y + 8, 8, 8);
    ctx.fillStyle = '#172d43';
    ctx.fillRect(dino.x + 20, dino.y + 10, 4, 4);
    // Ekor
    ctx.fillStyle = '#172d43';
    ctx.fillRect(dino.x - 8, dino.y + 20, 8, 8);
  }

  function drawCactus() {
    ctx.fillStyle = '#2f5f8f';
    ctx.fillRect(cactus.x, H - 20 - cactus.h, cactus.w, cactus.h);
    // Duri
    ctx.fillStyle = '#2f5f8f';
    ctx.fillRect(cactus.x - 5, H - 20 - cactus.h + 10, 5, 8);
    ctx.fillRect(cactus.x + cactus.w, H - 20 - cactus.h + 15, 5, 8);
  }

  function drawClouds() {
    ctx.fillStyle = 'rgba(23,45,67,0.15)';
    clouds.forEach(c => {
      ctx.beginPath();
      ctx.arc(c.x, c.y, 10, 0, Math.PI * 2);
      ctx.arc(c.x + 12, c.y - 4, 12, 0, Math.PI * 2);
      ctx.arc(c.x + 24, c.y, 10, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function resetCactus() {
    cactus.x = W + 50 + Math.random() * 200;
    cactus.h = 30 + Math.random() * 20;
    speed = Math.min(speed + 0.3, 8);
  }

  function gameOver() {
    running = false;
    ctx.fillStyle = 'rgba(250,249,242,0.9)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#172d43';
    ctx.font = '28px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', W / 2, H / 2 - 20);
    ctx.font = '16px Poppins, sans-serif';
    ctx.fillText(`Skor: ${score} — Tekan SPASI untuk coba lagi`, W / 2, H / 2 + 12);
  }

  function loop() {
    if (running) {
      ctx.clearRect(0, 0, W, H);

      // Gravitasi
      dino.vy += 0.7;
      dino.y += dino.vy;
      if (dino.y + dino.h >= H - 20) {
        dino.y = H - 20 - dino.h;
        dino.vy = 0;
        dino.jumping = false;
      }

      // Gerak kaktus
      cactus.x -= speed;
      if (cactus.x < -cactus.w) resetCactus();

      // Gerak awan
      clouds.forEach(c => {
        c.x -= c.speed;
        if (c.x < -30) c.x = W + 20;
      });

      // Deteksi tabrakan
      const dinoTop = dino.y;
      const dinoBottom = dino.y + dino.h;
      const cactusTop = H - 20 - cactus.h;
      const cactusBottom = H - 20;
      if (
        dino.x + dino.w > cactus.x &&
        dino.x < cactus.x + cactus.w &&
        dinoBottom > cactusTop
      ) {
        gameOver();
      } else {
        score += 1;
        document.getElementById('gameScore').textContent = score;
      }

      // Gambar
      drawGround();
      drawClouds();
      drawCactus();
      drawDino();
    }

    animFrame = requestAnimationFrame(loop);
  }

  // Saat game over, space untuk restart
  document.addEventListener('keydown', e => {
    if (!running && e.code === 'Space') {
      e.preventDefault();
      score = 0;
      speed = 4;
      dino = { x: 60, y: H - 40, w: 32, h: 40, vy: 0, jumping: false };
      cactus = { x: W + 100, w: 20, h: 40 };
      document.getElementById('gameScore').textContent = '0';
      running = true;
    }
  });

  loop();
})();

// ---------- NAV SCROLL EFFECT & SCROLL CAR ----------
let lastScrollY = 0;
const scrollCar = document.getElementById('scrollCar');
const trackPath = document.querySelector('.scroll-track-line');
const trackSvg = document.querySelector('.scroll-track-svg');

let pathLength = 0;
let OFFSET_Y = 0;
let usableH = 0;

// Jalur serpentine menelusuri seluruh halaman dari section 'tentang' sampai bawah
function initScrollCar() {
  if (!trackPath || !scrollCar) return;

  const w = window.innerWidth;
  const docH = document.documentElement.scrollHeight;
  
  // Ambil posisi top dari section 'tentang'
  const tentangSec = document.getElementById('tentang');
  OFFSET_Y = tentangSec ? tentangSec.offsetTop : 800; 
  usableH = docH - OFFSET_Y;

  // Update tinggi container
  const trackContainer = document.querySelector('.scroll-track');
  if (trackContainer) trackContainer.style.height = docH + 'px';
  if (trackSvg) trackSvg.style.height = docH + 'px';

  const marginL = w * 0.10;
  const marginR = w * 0.90;
  const centerX = (marginL + marginR) / 2;
  const segments = 80;
  const turns = 3; // Kurangi jumlah gelombang agar lebih lambat

  const points = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const y = OFFSET_Y + (t * usableH); 
    // Zig-zag halus: 3 gelombang penuh dari atas ke bawah
    const xOffset = Math.sin(t * Math.PI * 2 * turns) * (w * 0.28);
    const x = centerX + xOffset;
    points.push(`${x},${y}`);
  }

  const pathD = `M${points[0]} ` + points.slice(1).map(p => `L${p}`).join(' ');
  trackPath.setAttribute('d', pathD);
  trackPath.style.stroke = 'rgba(23,45,67,0.18)';
  trackPath.style.strokeWidth = '6';
  trackPath.style.strokeLinecap = 'round';
  trackPath.style.fill = 'none';
  pathLength = trackPath.getTotalLength();
}

// Jalankan lebih dulu agar pathLength > 0 sebelum initCarUpdate jalan
initScrollCar();

window.addEventListener('scroll', () => {
  const nav = document.getElementById('nav');
  const y = window.scrollY;
  
  // Nav background
  if (y > 100) {
    nav.style.background = 'rgba(250,249,242,0.98)';
    nav.style.boxShadow = '0 2px 20px rgba(23,45,67,0.08)';
  } else {
    nav.style.background = 'rgba(250,249,242,0.92)';
    nav.style.boxShadow = 'none';
  }
});

// Update posisi mobil di tiap frame (posisi absolute di dokumen)
(function initCarUpdate() {
  let lastScrollY = -1;

  function update() {
    if (scrollCar && trackPath && pathLength > 0) {
      const y = window.scrollY;
      const viewportH = window.innerHeight;
      const docH = document.documentElement.scrollHeight;
      const totalScroll = docH - viewportH;
      const scrollProgress = totalScroll > 0 ? Math.min(Math.max(y / totalScroll, 0), 1) : 0;

      // Offset viewport membesar dengan lebih lembut agar mobil sampai ujung secara natural
      const offset = viewportH * (0.45 + 0.45 * scrollProgress);
      const targetDocY = y + offset;

      // Hitung posisi di jalur
      const t = Math.min(Math.max((targetDocY - OFFSET_Y) / usableH, 0), 1);
      const dist = t * pathLength;
      const point = trackPath.getPointAtLength(dist);
      const nextPoint = trackPath.getPointAtLength(Math.min(dist + 5, pathLength));
      const angle = Math.atan2(nextPoint.y - point.y, nextPoint.x - point.x) * (180 / Math.PI);
      const x = point.x - 22;
      const yPos = point.y - 14;

      scrollCar.style.left = x + 'px';
      scrollCar.style.top = yPos + 'px';
      scrollCar.style.transform = `rotate(${angle}deg)`;

      // --- FADE-IN halus dari section 'tentang' ---
      const fadeStart = OFFSET_Y - 120;
      const fadeAmount = Math.min(Math.max((targetDocY - fadeStart) / 160, 0), 1);
      scrollCar.style.opacity = fadeAmount;
    }
    requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
})();

window.addEventListener('resize', initScrollCar);

// ---------- SECTION INDICATOR (bar di kanan layar) ----------
// Meniru GDGoC IPB: baris horizontal yang aktif sesuai section yang sedang dilihat
(function initSectionIndicator() {
  const sections = [
    { id: 'tentang', label: 'Tentang' },
    { id: 'misi', label: 'Misi' },
    { id: 'program', label: 'Program' },
    { id: 'jadwal', label: 'Jadwal' },
    { id: 'game', label: 'Game' },
    { id: 'bergabung', label: 'Bergabung' },
  ];
  
  const container = document.createElement('div');
  container.className = 'section-indicator';
  container.setAttribute('aria-hidden', 'true');
  
  sections.forEach(sec => {
    const bar = document.createElement('div');
    bar.className = `section-indicator-bar bar-${sec.id}`;
    bar.dataset.section = sec.id;
    container.appendChild(bar);
  });
  
  document.body.appendChild(container);
  
  // Klik bar → scroll ke section
  container.querySelectorAll('.section-indicator-bar').forEach(bar => {
    bar.addEventListener('click', () => {
      const target = document.getElementById(bar.dataset.section);
      if (target) {
        if (window.__lenis) {
          window.__lenis.scrollTo(target, { offset: -80 });
        } else {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });
  
  // Aktifkan bar sesuai section yang sedang di viewport
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const bar = container.querySelector(`[data-section="${entry.target.id}"]`);
      if (bar) bar.classList.toggle('active', entry.isIntersecting);
    });
  }, { threshold: 0.4 });
  
  sections.forEach(sec => {
    const el = document.getElementById(sec.id);
    if (el) observer.observe(el);
  });
})();

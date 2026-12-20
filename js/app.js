// ---------- EWS BANJIR KALI PIRING: SCROLL CAR ANIMATION ----------

const scrollCar = document.getElementById('scrollCar');
const trackPath = document.querySelector('.scroll-track-line');
const trackSvg = document.querySelector('.scroll-track-svg');

let pathLength = 0;
let OFFSET_Y = 800;
let usableH = 0;

function initScrollCar() {
  if (!trackPath || !scrollCar) return;

  const w = window.innerWidth;
  const docH = document.documentElement.scrollHeight;
  
  const tentangSec = document.getElementById('tentang');
  OFFSET_Y = tentangSec ? tentangSec.offsetTop : 800; 
  usableH = docH - OFFSET_Y;

  const trackContainer = document.querySelector('.scroll-track');
  if (trackContainer) trackContainer.style.height = docH + 'px';
  if (trackSvg) trackSvg.style.height = docH + 'px';

  const marginL = w * 0.10;
  const marginR = w * 0.90;
  const centerX = (marginL + marginR) / 2;
  const segments = 80;
  const turns = 3;

  const points = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const y = OFFSET_Y + (t * usableH); 
    const xOffset = Math.sin(t * Math.PI * 2 * turns) * (w * 0.28);
    const x = centerX + xOffset;
    points.push(`${x},${y}`);
  }

  const pathD = `M${points[0]} ` + points.slice(1).map(p => `L${p}`).join(' ');
  trackPath.setAttribute('d', pathD);
  pathLength = trackPath.getTotalLength();
}

initScrollCar();
window.addEventListener('resize', initScrollCar);

(function initCarUpdate() {
  function update() {
    if (scrollCar && trackPath && pathLength > 0) {
      const y = window.scrollY;
      const viewportH = window.innerHeight;
      const docH = document.documentElement.scrollHeight;
      const totalScroll = docH - viewportH;
      const scrollProgress = totalScroll > 0 ? Math.min(Math.max(y / totalScroll, 0), 1) : 0;

      const offset = viewportH * (0.45 + 0.45 * scrollProgress);
      const targetDocY = y + offset;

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

      const fadeStart = OFFSET_Y - 120;
      const fadeAmount = Math.min(Math.max((targetDocY - fadeStart) / 160, 0), 1);
      scrollCar.style.opacity = fadeAmount;
    }
    requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
})();

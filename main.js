const menuBtn = document.getElementById('menuBtn');
const menu = document.getElementById('menu');

function setMenu(open) {
  menu.classList.toggle('is-open', open);
  menu.setAttribute('aria-hidden', String(!open));
  menuBtn.setAttribute('aria-expanded', String(open));
}
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Torus of points that tilts toward the cursor
const canvas = document.getElementById('orb');
const ctx = canvas.getContext('2d');
const stage = canvas.parentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const R = 1, r = 0.42, U = 120, V = 34;
const points = [];
for (let i = 0; i < U; i++) {
  for (let j = 0; j < V; j++) {
    const u = (i / U) * Math.PI * 2 + (j % 2) * (Math.PI / U);
    const v = (j / V) * Math.PI * 2;
    points.push({
      x: (R + r * Math.cos(v)) * Math.cos(u),
      y: (R + r * Math.cos(v)) * Math.sin(u),
      z: r * Math.sin(v),
      nx: Math.cos(v) * Math.cos(u),
      ny: Math.cos(v) * Math.sin(u),
      nz: Math.sin(v),
      grain: Math.random(),
    });
  }
}

let w = 0, h = 0, dpr = 1;
function resize() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  w = stage.clientWidth; h = stage.clientHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener('resize', resize);
resize();

const target = { x: 0, y: 0 }, tilt = { x: 0, y: 0 };
stage.addEventListener('pointermove', e => {
  const b = stage.getBoundingClientRect();
  target.x = ((e.clientX - b.left) / b.width - 0.5) * 2;
  target.y = ((e.clientY - b.top) / b.height - 0.5) * 2;
});
stage.addEventListener('pointerleave', () => { target.x = 0; target.y = 0; });

let spin = 0, running = !reduced;
const light = normalize([-0.5, -0.7, 0.9]);
function normalize([x, y, z]) { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; }

function frame() {
  tilt.x += (target.x - tilt.x) * 0.06;
  tilt.y += (target.y - tilt.y) * 0.06;
  if (running) spin += 0.004;

  const ax = 1.05 + tilt.y * 0.5, ay = tilt.x * 0.7, az = spin;
  const [sx, cx] = [Math.sin(ax), Math.cos(ax)];
  const [sy, cy] = [Math.sin(ay), Math.cos(ay)];
  const [sz, cz] = [Math.sin(az), Math.cos(az)];
  const rot = (x, y, z) => {
    let x1 = x * cz - y * sz, y1 = x * sz + y * cz;
    let y2 = y1 * cx - z * sx, z2 = y1 * sx + z * cx;
    return [x1 * cy + z2 * sy, y2, -x1 * sy + z2 * cy];
  };

  const breath = running ? 1 + Math.sin(performance.now() / 1400) * 0.04 : 1;
  const scale = Math.min(w, h) * 0.27 * breath;
  const ox = w * 0.5 + tilt.x * 14, oy = h * 0.62 + tilt.y * 10;

  const proj = points.map(p => {
    const [x, y, z] = rot(p.x, p.y, p.z);
    const [nx, ny, nz] = rot(p.nx, p.ny, p.nz);
    const diff = Math.max(0, nx * light[0] + ny * light[1] + nz * light[2]);
    const rim = Math.pow(1 - Math.abs(nz), 3);
    return { x, y, z, diff, rim, g: p.grain };
  }).sort((a, b) => a.z - b.z);

  ctx.clearRect(0, 0, w, h);
  for (const p of proj) {
    const persp = 3 / (3 - p.z);
    const px = ox + p.x * scale * persp, py = oy + p.y * scale * persp;
    const l = Math.min(1, 0.12 + p.diff * 0.85 + p.g * 0.08);
    const mix = (a, b, t) => a + (b - a) * t;
    let cr = mix(52, 245, l), cg = mix(72, 241, l), cb = mix(60, 232, l);
    cr = mix(cr, 190, p.rim * 0.6); cg = mix(cg, 120, p.rim * 0.6); cb = mix(cb, 135, p.rim * 0.6);
    ctx.fillStyle = `rgb(${cr | 0},${cg | 0},${cb | 0})`;
    const s = (1.6 + p.g * 1.2) * persp;
    ctx.fillRect(px - s / 2, py - s / 2, s, s);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

const toggle = document.getElementById('themeDot');
toggle.addEventListener('click', () => {
  running = !running;
  toggle.setAttribute('aria-pressed', String(!running));
});

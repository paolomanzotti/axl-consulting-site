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

const card = document.querySelector('.stage__card');
const photo = document.querySelector('.stage__photo');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  card.addEventListener('pointermove', e => {
    const b = card.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5;
    const y = (e.clientY - b.top) / b.height - 0.5;
    photo.style.setProperty('--px', `${(-x * 2).toFixed(2)}%`);
    photo.style.setProperty('--py', `${(-y * 2).toFixed(2)}%`);
  });
  card.addEventListener('pointerleave', () => {
    photo.style.setProperty('--px', '0');
    photo.style.setProperty('--py', '0');
  });
}

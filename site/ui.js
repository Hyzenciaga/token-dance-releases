export const $ = selector => document.querySelector(selector);
export const $$ = selector => Array.from(document.querySelectorAll(selector));
export const t = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en;
export const icon = name => `<svg class="icon" aria-hidden="true"><use href="site/media/icons.svg?v=2#${name}"/></svg>`;
export const pad = n => String(n).padStart(2, '0');
export const wrap = (n, length) => ((n % length) + length) % length;
export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const animate = (element, frames, duration = 360) => {
  if (reduced.matches) return;
  element.animate(frames, {duration, easing: 'cubic-bezier(.2,.74,.26,1)'});
};
export function press(container, index) {
  Array.from(container.children).forEach((b, i) => b.setAttribute('aria-pressed', i === index));
}
export function controls(id, step) {
  const dialog = $(id);
  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      step(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  let origin;
  dialog.addEventListener('touchstart', e => {
    if (e.target.closest('.rotate-medal, .medal-strip') || e.touches.length !== 1) origin = null;
    else origin = e.touches[0];
  }, {passive:true});
  dialog.addEventListener('touchend', e => {
    if (!origin) return;
    const dx = e.changedTouches[0].clientX - origin.clientX;
    const dy = e.changedTouches[0].clientY - origin.clientY;
    if (Math.abs(dx) > Math.max(42, 1.6 * Math.abs(dy))) step(Math.sign(-dx));
    origin = null;
  }, {passive:true});
}
export function centerInRail(node, smooth = true) {
  const rail = node.parentElement;
  const left = node.offsetParent === rail
    ? node.offsetLeft
    : rail.scrollLeft + node.getBoundingClientRect().left - rail.getBoundingClientRect().left;
  rail.scrollTo({left:left - (rail.clientWidth - node.offsetWidth) / 2,
    behavior: smooth && !reduced.matches ? 'smooth' : 'instant'});
}

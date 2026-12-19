import { $, t, pad, wrap, animate, centerInRail, controls } from './ui.js?v=2';
import { medals, series, die } from './content/medals.js';
import { medallion } from './medallion.js?v=4';

// One specimen per series. These are demonstration stamps, never personal data.
const featured = {
  vendors: ['v_5', 0, ['Model crew', '模型小队'], '2026.01.05', '14:09'],
  peak: ['h_peak100m', 0, ['Mountains', '群山'], '2026.02.02', '13:10'],
  tokens: ['s_5b', 1, ['In orbit', '飞向星海'], '2026.04.07', '16:58'],
  streak: ['h_s7', 1, ['Moon phases', '月相'], '2026.01.08', '22:17'],
  cache: ['c_read1b', 2, ['Library', '藏书'], '2026.03.06', '09:16']
};
const showcase = Object.entries(featured).map(([track, [id, scene, chapter, date, time]]) => ({
  ...medals.find(m => m.track === track && m.id === id), scene, chapter, date, time
}));
const shelf = $('#spotlights');
const viewer = $('#medal-viewer');
const rotor = $('.rotate-medal');
const strip = $('.medal-strip');
const coin = medallion(rotor, setSide);
const src = m => 'site/media/medals/' + m.id + '.svg';
const count = showcase.length;
let center = showcase.findIndex(m => m.id === 's_5b');
let current, night, flipped, entryWidth;
let initial = true;

function goal(m) {
  const n = m.target;
  const amountZh = n >= 1e12 ? n / 1e12 + ' 万亿' : n >= 1e8 ? n / 1e8 + ' 亿' : n / 1e4 + ' 万';
  return {
    tokens: t('Use ' + m.label + ' tokens in total', '累计使用 ' + amountZh + ' Token'),
    peak: t('Use ' + m.label + ' tokens in one day', '单日使用 ' + amountZh + ' Token'),
    streak: t('Be active for ' + n + ' consecutive days', '连续活跃 ' + n + ' 天'),
    vendors: t('Use models from ' + n + ' makers', '使用 ' + n + ' 家厂商的模型'),
    cache: t('Read ' + m.label + ' tokens from cache', '累计从缓存读取 ' + amountZh + ' Token')
  }[m.track];
}

function reverse(m, number) {
  const back = die.replace('_SERIES_', m.time)
    .replace('_EARNED_', t('FIRST EARNED', '获得时间'))
    .replace('_DATE_', m.date)
    .replace('_NO_', number);
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(back);
}

function medalButton(m, i, tiny = false) {
  const b = document.createElement('button');
  const name = t(...m.name);
  b.innerHTML = '<img alt="" loading="lazy" width="208" height="228" draggable="false" src="' + src(m) + '">' +
    (tiny ? '' : '<span>' + name + '</span>');
  b.setAttribute('aria-label', tiny ? name : name + ' · ' + goal(m));
  if (!tiny) b.setAttribute('aria-haspopup', 'dialog');
  b.onclick = () => show(i);
  return b;
}

function place() {
  const middle = Math.floor(count / 2);
  Array.from(shelf.children).forEach((b, i) => {
    const distance = wrap(i - center + middle, count) - middle;
    b.style.setProperty('--step', distance);
    b.style.setProperty('--dist', Math.abs(distance));
    b.dataset.distance = Math.abs(distance);
    b.hidden = Math.abs(distance) > 2;
  });
}
function move(step) {
  center = wrap(center + step, count);
  place();
}
$('#prev-shelf').onclick = () => move(-1);
$('#next-shelf').onclick = () => move(1);
$('#browse-medals').onclick = () => show(center);
let shelfStart;
shelf.ontouchstart = e => { shelfStart = e.touches[0] };
shelf.ontouchend = e => {
  const end = e.changedTouches[0];
  const dx = end.clientX - shelfStart.clientX;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY - shelfStart.clientY)) move(Math.sign(-dx));
};

function scene() {
  const dark = night ?? showcase[current].scene > 0;
  viewer.dataset.night = dark;
  viewer.dataset.scene = showcase[current].scene;
  $('#medal-theme').setAttribute('aria-label', dark ? t('Light scene','浅色场景') : t('Dark scene','深色场景'));
  $('#medal-theme use').setAttribute('href','site/media/icons.svg?v=4#' + (dark ? 'Sun' : 'MoonStars'));
}
$('#medal-theme').onclick = () => {
  night = viewer.dataset.night !== 'true';
  scene();
};

function updateLink(open) {
  const url = new URL(location.href);
  if (open) {
    url.searchParams.set('medal', showcase[current].id);
    url.hash = 'medals';
  } else url.searchParams.delete('medal');
  if (open && flipped) url.searchParams.set('side', 'back');
  else url.searchParams.delete('side');
  if (location.href !== url.href) history.replaceState(history.state, '', url);
}

function setSide(back) {
  flipped = back;
  const m = showcase[current];
  const stamp = m.date + ' ' + m.time;
  viewer.dataset.side = back ? 'back' : 'front';
  $('#medal-rule').textContent = back
    ? t('Earned ' + stamp + ' · Example', '获得于 ' + stamp + ' · 演示时间') : goal(m);
  rotor.setAttribute('aria-label', back ? t('Show front','查看正面') : t('Show back','查看背面'));
  rotor.setAttribute('aria-pressed', back);
  $('#flip span').textContent = back ? t('Show front','查看正面') : t('View date earned','查看获得时间');
  updateLink(true);
}

function show(i, back = false, fromLink = false) {
  const m = showcase[i];
  const opening = !viewer.open;
  const origin = opening && !fromLink && shelf.children[i].querySelector('img').getBoundingClientRect();
  current = i;
  const number = pad(i + 1) + ' / ' + pad(count);
  $('#medal-series').textContent = m.track === 'tokens' ? t('Four seasons','四时纪行') : t(...series[m.track]);
  $('#medal-chapter').textContent = t(...m.chapter);
  $('#medal-name').textContent = t(...m.name);
  $('#medal-number').textContent = 'Nº ' + number;
  if (opening) {
    entryWidth = fromLink ? null : innerWidth;
    night = undefined;
    if (!strip.childElementCount) {
      strip.replaceChildren(...showcase.map((entry, index) => medalButton(entry, index, true)));
    }
    if (!$('#medal-stars').childElementCount) {
      $('#medal-stars').innerHTML = Array.from({ length:118 }, (_, n) =>
        '<circle cx="' + (n * 31.297 % 100) + '%" cy="' + ((n * n * 11.87 + 17) % 93) +
        '%" r="' + (n % 7 ? .85 : 1.65) + '" fill="currentColor" opacity="' + (.25 + n % 5 * .14) + '"/>'
      ).join('');
    }
  }
  scene();
  setSide(back);
  if (opening) viewer.showModal();
  else animate($('#medal-name'), [{opacity:0, transform:'translateY(8px)'},{opacity:1, transform:'none'}]);
  coin.show(src(m), reverse(m, number), back, origin);
  Array.from(strip.children).forEach((node, n) => node.setAttribute('aria-current', n === i));
  centerInRail(strip.children[i], !opening);
}

function step(delta) { show(wrap(current + delta, count)) }
$('#prev-medal').onclick = () => step(-1);
$('#next-medal').onclick = () => step(1);
$('#flip').onclick = coin.flip;
controls('#medal-viewer', step);
viewer.addEventListener('keydown', e => {
  if (e.code !== 'Space' && e.key.toLowerCase() !== 'f') return;
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  e.preventDefault();
  if (!e.repeat) coin.flip();
});
viewer.addEventListener('close', () => {
  if (viewer.open) return;
  coin.dispose();
  updateLink(false);
  center = current;
  place();
  // A deep link or a change of orientation can leave the shelf off screen.
  if (entryWidth !== innerWidth) {
    const compact = innerHeight <= 510;
    $(compact ? '.showcase' : '#medals').scrollIntoView({
      block: compact ? 'center' : 'start', behavior: 'instant'
    });
  }
  if (shelf.contains(document.activeElement)) shelf.children[center].focus({ preventScroll:true });
});

export function renderMedals() {
  shelf.replaceChildren(...showcase.map((m, i) => medalButton(m, i)));
  strip.replaceChildren();
  place();
  if (!initial) return;
  initial = false;
  const params = new URLSearchParams(location.search);
  const i = showcase.findIndex(m => m.id === params.get('medal'));
  if (i !== -1) show(i, params.get('side') === 'back', true);
}

import { $, $$, t, pad, wrap, animate, centerInRail, controls, reduced } from './ui.js?v=2';
import { medals, series, die } from './content/medals.js';

const standouts = ['s_10m', 'v_5', 'h_s7', 'h_peak100m', 's_5b', 'c_read1b', 's_8t'];
const showcase = standouts.map(id => medals.find(item => item.id === id));
const shelf = $('#spotlights');
const chooser = $('#series');
const grid = $('#all-medals');
const viewer = $('#medal-viewer');
const rotor = $('.rotate-medal');
const strip = $('.medal-strip');
const src = item => 'site/media/medals/' + item.id + '.svg';
let group = 'all';
let center = 3;
let item, list, angle = 0;

function goal(m) {
  const n = m.target;
  const amountZh = n >= 1e12 ? n / 1e12 + ' 万亿' : n >= 1e8 ? n / 1e8 + ' 亿' : n / 1e4 + ' 万';
  return {
    tokens: t('Use ' + m.label + ' tokens in total', '累计使用 ' + amountZh + ' Token'),
    peak: t('Use ' + m.label + ' tokens in one day', '单日使用 ' + amountZh + ' Token'),
    streak: t('Be active for ' + n + ' consecutive days', '连续活跃 ' + n + ' 天'),
    vendors: t(n === 1 ? 'Use your first model' : 'Use models from ' + n + ' makers', '使用 ' + n + ' 家厂商的模型'),
    cache: t('Read ' + m.label + ' tokens from cache', '累计从缓存读取 ' + amountZh + ' Token')
  }[m.track];
}

function reverse(m) {
  // Illustration dates are monotonic within each medal series.
  const date = new Date(Date.UTC(2026, 11, 17) - (m.size - 1 - m.index) * 86400000 * 8);
  const back = die.replace('_SERIES_', t(...series[m.track]))
    .replace('_EARNED_', t('FIRST EARNED', '首次达成'))
    .replace('_DATE_', date.toISOString().slice(0,10).replaceAll('-', '.'))
    .replace('_NO_', pad(m.index + 1) + ' / ' + pad(m.size));
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(back);
}

function medalButton(m, pool, tiny = false) {
  const b = document.createElement('button');
  b.innerHTML = '<img alt="" loading="lazy" width="208" height="228" draggable="false" src="' + src(m) + '">' +
    (tiny ? '' : '<span>' + t(...m.name) + '</span>');
  b.setAttribute('aria-label', t(...m.name) + ' · ' + goal(m));
  if (!tiny) b.setAttribute('aria-haspopup', 'dialog');
  b.onclick = () => show(m, pool);
  return b;
}
function place() {
  Array.from(shelf.children).forEach((b, i) => {
    const distance = wrap(i - center + 3, 7) - 3;
    b.style.setProperty('--step', distance);
    b.style.setProperty('--dist', Math.abs(distance));
    b.dataset.distance = Math.abs(distance);
  });
}
function move(step) {
  center = wrap(center + step, showcase.length);
  place();
}
$('#prev-shelf').onclick = () => move(-1);
$('#next-shelf').onclick = () => move(1);
let shelfStart;
shelf.ontouchstart = e => { shelfStart = e.touches[0] };
shelf.ontouchend = e => {
  const end = e.changedTouches[0];
  const dx = end.clientX - shelfStart.clientX;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY - shelfStart.clientY)) move(Math.sign(-dx));
};

function displayGrid() {
  const pool = group === 'all' ? medals : medals.filter(m => m.track === group);
  $$('#series button').forEach(b => b.setAttribute('aria-pressed', b.dataset.group === group));
  grid.replaceChildren(...pool.map(m => medalButton(m, pool)));
}
$('#browse-medals').onclick = () => {
  const cabinet = $('#cabinet');
  cabinet.hidden = !cabinet.hidden;
  $('#browse-medals').setAttribute('aria-expanded', !cabinet.hidden);
  $('#browse-medals span').textContent = cabinet.hidden ? t('Explore all 79 medals','查看全部 79 枚勋章') : t('Close collection','收起勋章馆');
  if (cabinet.hidden) return;
  displayGrid();
  $('#browse-medals').scrollIntoView({block:'start',behavior:reduced.matches ? 'instant' : 'smooth'});
};

function syncAngle() {
  const back = Math.abs(angle % 360) === 180;
  const action = back ? t('Show front','查看正面') : t('Flip medal','翻到背面');
  rotor.style.setProperty('--angle', angle + 'deg');
  rotor.setAttribute('aria-label', action);
  $('#flip span').textContent = action;
  $('#flip').setAttribute('aria-pressed', back);
}
function show(m, pool) {
  item = m;
  if (!viewer.open) viewer.showModal();
  if (list !== pool) {
    list = pool;
    strip.replaceChildren(...list.map(entry => medalButton(entry, pool, true)));
  }
  angle = 0;
  rotor.classList.add('held');
  syncAngle();
  rotor.firstElementChild.offsetHeight;
  rotor.classList.remove('held');
  const [front, back] = rotor.querySelectorAll('img');
  front.src = src(m);
  back.src = reverse(m);
  $('#medal-name').textContent = t(...m.name);
  $('#medal-rule').textContent = goal(m);
  $('#medal-series').textContent = t(...series[m.track]) + '　' + pad(m.index + 1) + ' / ' + pad(m.size);
  Array.from(strip.children).forEach((node,i) => node.setAttribute('aria-pressed', list[i] === m));
  centerInRail(strip.children[list.indexOf(m)]);
  animate(rotor, [{transform:'scale(.82) rotate(-7deg)',opacity:.32},{transform:'none',opacity:1}],400);
}
function flip(direction = 1) { angle += 180 * direction; syncAngle() }
function step(delta) { show(list[wrap(list.indexOf(item) + delta, list.length)], list) }
$('#prev-medal').onclick = () => step(-1);
$('#next-medal').onclick = () => step(1);
$('#flip').onclick = () => flip();
controls('#medal-viewer', step);
viewer.addEventListener('keydown', e => {
  if (e.code !== 'Space') return;
  e.preventDefault();
  if (!e.repeat) flip();
});

let start, drag = 0, moved = false;
rotor.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return;
  rotor.setPointerCapture(e.pointerId);
  start = e.clientX;
  moved = false;
  drag = 0;
};
rotor.onpointermove = e => {
  if (!rotor.hasPointerCapture(e.pointerId)) return;
  drag = (e.clientX - start) / rotor.offsetWidth;
  if (Math.abs(drag) < .03 && !moved) return;
  moved = true;
  rotor.classList.add('held');
  rotor.style.setProperty('--angle', angle + Math.max(-1, Math.min(1, drag * 1.35)) * 180 + 'deg');
};
rotor.onpointerup = () => {
  rotor.classList.remove('held');
  if (Math.abs(drag) > .2) flip(Math.sign(drag));
  else syncAngle();
};
rotor.onpointercancel = () => { rotor.classList.remove('held'); syncAngle() };
rotor.onclick = e => { if (!moved || e.detail === 0) flip(); moved = false };

export function renderMedals() {
  shelf.replaceChildren(...showcase.map(m => medalButton(m, showcase)));
  place();
  const groups = {all:['All','全部'], ...series};
  chooser.replaceChildren(...Object.entries(groups).map(([id, labels]) => {
    const b = document.createElement('button');
    b.textContent = t(...labels) + ' ' + (id === 'all' ? medals.length : medals.filter(m => m.track === id).length);
    b.dataset.group = id;
    b.onclick = () => { group = id; displayGrid() };
    return b;
  }));
  if (!$('#cabinet').hidden) {
    $('#browse-medals span').textContent = t('Close collection','收起勋章馆');
    displayGrid();
  }
}

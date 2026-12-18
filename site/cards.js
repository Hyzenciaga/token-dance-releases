import { $, t, icon, pad, wrap, centerInRail, controls, animate, press } from './ui.js?v=2';
import { stories } from './content/stories.js';

const order = ['coffee','tower','night','tent','books','volcano','mouse','torch','piggy','calendar',
  'clock','radio','receipt','writer','inbox','wallet','target','podium','orbit'];
const titles = [['Usage','总用量'],['Models','常用模型'],['Daily peak','单日峰值'],['Cache','缓存读取'],['Activity','连续活跃'],['Summary','年度总览']];

function storyContent(index) {
  const id = order[index];
  const { label, title, number, unit, caption } = t(...stories[id]);
  return `<div class="story-artwork" data-art="${id}">
    <div class="story-kicker">${icon('Sparkle')} Token Dance <span>№ ${pad(index + 1)}</span></div>
    <img loading="lazy" src="site/media/stories/${id}.svg" draggable="false" width="330" height="312" alt="">
    <div class="story-data"><span>${label}</span><strong>${number} <em>${unit}</em></strong>
    <p>${title ? title + ' ' : ''}${caption}</p></div></div>`;
}

// Both galleries scroll natively, with a single full-size viewer and keyboard controls.
const viewer = $('#card-viewer');
let activeRail;
function rail(name, container, current, length) {
  let entries = [];
  let index = current;
  let raf;
  const region = $(container);
  let anchor = null;
  function update(i) {
    index = i;
    $('#' + name + '-n').textContent = pad(i + 1);
    if (name === 'story') press($('#story-dots'), i);
    Array.from(region.children).forEach((b, k) => b.classList.toggle('in-focus', i === k));
  }
  function go(i, smooth = true) {
    i = wrap(i, length);
    if (!region.children[i]) return;
    anchor = i;
    centerInRail(region.children[i], smooth);
    update(i);
  }
  function expand(i) {
    activeRail = api;
    if (!viewer.open) viewer.showModal();
    viewer.dataset.kind = name;
    viewer.setAttribute('aria-label', entries[i].label);
    $('#enlarged').innerHTML = entries[i].html;
    $('#card-index').textContent = pad(i + 1) + ' / ' + pad(length);
    animate($('#enlarged'), [{transform:'translateY(10px) scale(.975)',opacity:.55}, {transform:'none',opacity:1}]);
    go(i, false);
  }
  function paint(cards) {
    entries = cards;
    region.replaceChildren(...entries.map(({label,html},i) => {
      const el = document.createElement('button');
      el.setAttribute('aria-label', t('Enlarge ','放大查看') + label);
      el.setAttribute('aria-haspopup','dialog');
      el.innerHTML = html;
      el.onclick = () => expand(i);
      el.onfocus = () => { if (el.matches(':focus-visible')) go(i) };
      return el;
    }));
    go(index,false);
  }
  region.onscroll = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const offset = region.scrollLeft + region.clientWidth / 2;
      let nearest = 0, distance = Infinity;
      Array.from(region.children).forEach((b, i) => {
        const dx = Math.abs(b.offsetLeft + b.offsetWidth / 2 - offset);
        if (dx < distance) { distance = dx; nearest = i }
      });
      if (distance < 2 && nearest === anchor) anchor = null;
      if (anchor !== null) return;
      if (nearest !== index) update(nearest);
    });
  };
  region.onkeydown = event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const target = wrap(index + (event.key === 'ArrowLeft' ? -1 : 1), length);
    region.children[target].focus({preventScroll:true});
  };
  for (const event of ['pointerdown','wheel','touchstart']) {
    region.addEventListener(event, () => { anchor = null }, {passive:true});
  }
  let resizeFrame;
  const resize = new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => go(index, false));
  });
  resize.observe(region);
  $('#' + name + '-prev').onclick = () => go(index - 1);
  $('#' + name + '-next').onclick = () => go(index + 1);
  const api = {paint,go,expand,advance: delta => expand(wrap(index + delta,length)),get index() {return index}};
  return api;
}
const initial = window.innerWidth < 760 ? 0 : 1;
const storyRail = rail('story','#cards',initial,order.length);
const reports = rail('report','#report-rail',initial,6);
$('#prev-card').onclick = () => activeRail.advance(-1);
$('#next-card').onclick = () => activeRail.advance(1);
controls('#card-viewer', step => activeRail.advance(step));
let deck = [];
$('#draw').onclick = () => {
  if (!deck.length) deck = order.map((_,i) => i).filter(i => i !== storyRail.index);
  const [chosen] = deck.splice(Math.floor(Math.random() * deck.length),1);
  storyRail.expand(chosen);
};

let artwork;
let period = 1;
let receiptIndex = 0;
const periods = ['today','week','month','year','all'];
const stage = $('.ticket-stage');
const paper = $('.ticket-grip');
function print() {
  if (!artwork) return;
  press($('#receipt-period'),receiptIndex);
  stage.dataset.torn = false;
  paper.style.removeProperty('transform');
  paper.setAttribute('aria-label', t('Tear off receipt', '撕下小票'));
  paper.innerHTML = artwork.receipts[periods[receiptIndex]];
  paper.firstElementChild.classList.add('ticket-feed');
  $('#ticket-status').textContent = t('Drag down or tap the receipt','向下拉或点一下小票');
}
function tear() {
  paper.style.removeProperty('transform');
  const torn = stage.dataset.torn !== 'true';
  stage.dataset.torn = torn;
  const text = torn ? t('Tap to put it back','点一下放回小票') : t('Drag down or tap the receipt','向下拉或点一下小票');
  $('#ticket-status').textContent = text;
  paper.setAttribute('aria-label', text);
}
let dragStart, pull = 0, consumed = false;
paper.onpointerdown = event => {
  if (!event.isPrimary || event.button !== 0) return;
  paper.setPointerCapture(event.pointerId);
  pull = 0;
  consumed = false;
  dragStart = event.clientY;
};
paper.onpointermove = e => {
  if (!paper.hasPointerCapture(e.pointerId)) return;
  pull = e.clientY - dragStart;
  if (Math.abs(pull) < 5) return;
  consumed = true;
  paper.dataset.dragging = '';
  paper.style.transform = 'translateY(' + Math.max(-4,Math.min(73,pull * .66)) + 'px) rotate(' + Math.min(6,pull*.028) + 'deg)';
};
paper.onlostpointercapture = () => {
  paper.style.removeProperty('transform');
  delete paper.dataset.dragging;
  if ((pull >= 38 && stage.dataset.torn !== 'true') || (pull <= -36 && stage.dataset.torn === 'true')) tear();
};
paper.onclick = event => { if (!consumed || !event.detail) tear(); consumed = false };
paper.onkeydown = event => {
  if (['Enter',' '].includes(event.key)) {event.preventDefault(); tear()}
};
$('#reprint').onclick = print;
function updateReport() {
  if (!artwork) return;
  press($('#report-period'), period);
  const data = artwork.reports[period ? 'year' : 'month'];
  reports.paint(data.map((html, i) => ({
    label:i === 5 && !period ? t('Monthly overview','月度总览') : t(...titles[i]),
    html:html.replace('@dots@',artwork.dots)
  })));
}
Array.from($('#report-period').children).forEach((el,i) => {
  el.onclick = () => {period = i; updateReport()};
});
let lang;
export async function renderCards() {
  $('#story-dots').replaceChildren(...order.map((id,i) => {
    const el = document.createElement('button');
    el.setAttribute('aria-label', t(...stories[id]).label);
    el.onclick = () => storyRail.go(i);
    return el;
  }));
  storyRail.paint(order.map((id,i) => ({label:t(...stories[id]).label,html:storyContent(i)})));
  const labels = [['Today','今天'],['Week','本周'],['Month','本月'],['Year','今年'],['All','全部']];
  $('#receipt-period').replaceChildren(...labels.map(([en,zh],i) => {
    const b = document.createElement('button');
    b.textContent = t(en,zh);
    b.onclick = () => {receiptIndex = i; print()};
    return b;
  }));
  const request = lang = t('en','zh');
  const data = await import('./content/prints-' + request + '.js');
  if (lang !== request) return;
  artwork = data;
  print();
  updateReport();
}

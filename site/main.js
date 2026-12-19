import { initDeck } from './deck.js?v=3';
import { renderMedals } from './medals.js?v=4';
import { renderProfile } from './profile.js?v=2';
import { renderCards } from './cards.js?v=2';
import { renderFlow } from './flow.js?v=2';
import { controls, centerInRail, animate } from './ui.js?v=2';

const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);
const repo = 'https://github.com/Hyzenciaga/token-dance-releases';
const flag = new URL(location.href).searchParams.get('lang');
let zh = (flag || navigator.language).toLowerCase().startsWith('zh');
const t = (en, cn) => zh ? cn : en;
const icons = 'site/media/icons.svg?v=2#';
const icon = name => `<svg class="icon" aria-hidden="true"><use href="${icons + name}"/></svg>`;

function label(selector, en, cn) {
  $$(selector).forEach(node => node.setAttribute('aria-label', t(en, cn)));
}

// Mobile navigation
function menu(open) {
  $('#menu').setAttribute('aria-expanded', open);
  $('#menu use').setAttribute('href', icons + (open ? 'X' : 'List'));
  $('#navigation').classList.toggle('open', open);
}
$('#menu').onclick = () => menu(!$('#navigation').classList.contains('open'));
document.addEventListener('click', event => {
  if (!event.target.closest('#menu')) menu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#navigation').classList.contains('open')) {
    menu(false);
    $('#menu').focus();
  }
});
$('header').addEventListener('focusout', event => {
  if (event.relatedTarget && !$('header').contains(event.relatedTarget)) menu(false);
});

// Dialogs use native Escape, focus trapping and focus restoration.
$$('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const { left, top, right, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right ||
        event.clientY < top || event.clientY > bottom) dialog.close();
  });
});
$$('[data-install]').forEach(button => {
  button.onclick = () => {
    $('#copied').textContent = '';
    $('#install').showModal();
  };
});
$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('#prompt').textContent);
    $('#copied').textContent = t('Copied. Paste it into your coding assistant.', '已复制，粘贴到你的编程助手即可。');
  } catch {
    const range = document.createRange();
    range.selectNodeContents($('#prompt'));
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    $('#copied').textContent = t('The prompt is selected. Use Copy to continue.', '提示词已选中，请手动复制。');
  }
};

// Product detail windows use the same localized artwork as the release repository.
const gallery = {
  flow: ['token-flow','Token flow and Today','用量流向和今日面板'],
  overview: ['token-dance-overview','Product overview','功能全景'],
  menu: ['menu-bar','Menu bar and settings','菜单栏和设置'],
  milestones: ['milestones','Medals and achievement details','勋章正反面和成就等级'],
  profile: ['ai-profile','Questionnaire, profile and directory','协作问卷、画像与图鉴'],
  receipt: ['usage-receipt','Usage receipt','用量小票'],
  reports: ['report-cards','Monthly and yearly reports','月报与年报'],
  privacy: ['project-privacy','Project privacy','隐藏项目名']
};
const files = Object.keys(gallery);
const path = key => 'images/' + gallery[key][0] + '-' + t('en','zh-CN') + '.jpg';
const title = key => t(gallery[key][1],gallery[key][2]);
const lightbox = $('#lightbox');
let slide = 0;
function zoom(inward) {
  const view = $('.viewport');
  view.classList.toggle('zoomed', inward);
  $('#magnify span').textContent = inward ? t('Fit', '适应窗口') : t('Zoom in', '放大');
  $('#magnify').setAttribute('aria-label', $('#magnify span').textContent);
  view.scrollTop = 0;
  view.scrollLeft = 0;
}
function showSlide(key) {
  if (!lightbox.open) lightbox.showModal();
  slide = files.indexOf(key);
  $('#large-shot').src = path(key);
  $('#large-shot').alt = title(key);
  $('#shot-name').textContent = (slide + 1) + ' / ' + files.length + '　' + title(key);
  zoom(false);
}
function turn(step) { showSlide(files[(slide + step + files.length) % files.length]) }
$$('[data-view]').forEach(btn => btn.onclick = () => showSlide(btn.dataset.view));
$('#back-shot').onclick = () => turn(-1);
$('#next-shot').onclick = () => turn(1);
$('#magnify').onclick = $('.viewport').onclick = () => zoom(!$('.viewport').classList.contains('zoomed'));
controls('#lightbox', step => { if (!$('.viewport').classList.contains('zoomed')) turn(step) });

// Rectangles use the same coordinate system as each source screenshot.
const details = [
  ['flow',[820,575,16,229,410], ['Today at a glance','今日面板'],
    ['Check tokens, estimated cost and cache hits together. Find the busiest hour and see the projects you switched between.', '用量、预估费用和缓存命中放在一起。沿着时段曲线找到高峰，再看那一刻切过几个项目。']],
  ['overview',[820,615,99,181,147],['Model costs','模型费用'],
    ['Compare input, output and estimated spend by model. Switch to projects to see which one ran up the bill.', '同样的 Token 数，用不同模型要花多少钱？按模型比较消耗和预估费用，再切到项目核对。']],
  ['overview',[820,615,258,181,88],['Activity map','活动热力图'],
    ['Switch between 2D and 3D views in the app. Pick a busy day to see the models behind it.', '在应用里切换 2D 和 3D 热力图。选中最忙的那一天，回看那天用了哪些模型。']],
  ['menu',[840,30,253,400,388],['Menu bar and goals','菜单栏与目标'],
    ['A star shows today’s tokens. A medal announces a new achievement. Set a monthly goal for a reminder when you reach it.', '平时看今日用量，解锁成就时星标变成勋章。在设置里定一个月度目标，达成时收到提醒。']]
];
function crop(box, file, [width,x,y,w,h]) {
  box.style.aspectRatio = w + ' / ' + h;
  const img = box.querySelector('img');
  img.style.width = 100 * width / w + '%';
  img.style.left = -100 * x / w + '%';
  img.style.top = -100 * y / h + '%';
  img.src = path(file);
  img.alt = title(file);
}
let detailIndex = 0;
function focusOn(n) {
  detailIndex = n;
  $$('#detail-list button').forEach((el,i) => el.setAttribute('aria-expanded', n === i));
  const [file,rect,caption] = details[n];
  const btn = $('#detail-shot');
  btn.setAttribute('aria-label',t('Enlarge ','放大查看') + t(...caption));
  btn.dataset.shot = n;
  btn.onclick = () => showSlide(file);
  crop(btn.querySelector('.crop'), file, rect);
  animate(btn.querySelector('.crop'),[{transform:'translateY(12px) scale(.95)',opacity:.5},{transform:'none',opacity:1}]);
}
function detailsGallery() {
  $('#detail-list').replaceChildren(...details.map(([, , name, description],i) => {
    const button = document.createElement('button');
    button.setAttribute('aria-controls','detail-shot');
    button.innerHTML = '<span>' + t(...name) + icon('CaretDown') + '</span><p>' + t(...description) + '</p>';
    button.onclick = () => focusOn(i);
    return button;
  }));
  focusOn(detailIndex);
  const profileViews = [
    [[840,50,43,220,292],['01　Situations','01　情境问卷']],
    [[840,289,77,262,225],['02　Your reading','02　个人解读']],
    [[840,597,34,221,310],['03　All 16 types','03　16 型图鉴']]
  ];
  $('.profile-crops').replaceChildren(...profileViews.map(([rect,name]) => {
    const b = document.createElement('button');
    b.innerHTML = '<span class="crop"><img loading="lazy" alt=""></span><span class="crop-title">' + t(...name) + icon('ArrowsOutSimple') + '</span>';
    b.setAttribute('aria-haspopup','dialog');
    crop(b.querySelector('.crop'),'profile',rect);
    b.onclick = () => showSlide('profile');
    return b;
  }));
}

const links = Array.from($$('#chapters a'));
const sections = links.map(el => $(el.hash));
let chapter;
function onScroll() {
  const active = sections.findLastIndex(s => s.getBoundingClientRect().top < innerHeight * .3);
  if (active === chapter) return;
  chapter = active;
  links.forEach((a,i) => {
    if (i === active) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
  if (active >= 0) centerInRail(links[active]);
}
window.addEventListener('scroll', onScroll, {passive:true});
window.addEventListener('resize', onScroll);
const deck = initDeck(t);
const bilingual = Array.from($$('[data-zh]'), node => [node, node.textContent]);
function translate() {
  document.documentElement.lang = t('en', 'zh-CN');
  bilingual.forEach(([node, en]) => { node.textContent = t(en, node.dataset.zh) });
  $$('[data-guide]').forEach(link => {
    link.href = repo + '/blob/main/' + t('INSTALL.md#first-launch', 'INSTALL.zh-CN.md#首次打开');
  });
  label('#language', '切换到中文', 'Switch to English');
  label('#menu', 'Menu', '菜单');
  label('#navigation', 'Navigation', '导航');
  label('.github', 'GitHub', 'GitHub');
  label('.close', 'Close', '关闭');
  label('.up', 'Back to top', '回到顶部');
  label('.supported', 'Supported apps', '支持的工具');
  label('#lightbox', 'Product screenshots', '应用截图');
  label('#back-shot', 'Previous screenshot', '上一张截图');
  label('#next-shot', 'Next screenshot', '下一张截图');
  label('#chapters', 'Product tour','产品目录');
  label('#period, #receipt-period, #report-period', 'Period','时间范围');
  label('#cards', 'Story cards','故事卡片');
  label('#report-rail', 'Report cards','报告卡片');
  label('.medal-strip', 'Switch medals', '切换勋章');
  label('#survey','AI collaboration profile','AI 协作画像');
  label('[data-arrow=left]', 'Previous','上一个');
  label('[data-arrow=right]', 'Next','下一个');
  label('#prev-shelf', 'Previous medal on display', '展示上一枚');
  label('#next-shelf', 'Next medal on display', '展示下一枚');
  label('#prev-medal','Previous medal','上一枚勋章');
  label('#next-medal','Next medal','下一枚勋章');
  detailsGallery();
  renderMedals();
  renderProfile();
  const printsReady = renderCards();
  renderFlow();
  onScroll();
  deck.translate();
  return printsReady;
}
$('#language').onclick = () => {
  zh = !zh;
  const url = new URL(location.href);
  url.searchParams.set('lang', t('en', 'zh'));
  history.replaceState(null, '', url);
  translate();
};
// The two galleries and their localized content change the document height.
// Restore a shared section link after its measurements have settled.
const initialHash = location.hash;
const anchor = sections.find(section => '#' + section.id === initialHash);
const ready = translate();
if (anchor) {
  Promise.all([ready, document.fonts.ready]).then(() => {
    if (location.hash === initialHash) anchor.scrollIntoView({behavior:'instant'});
  });
}

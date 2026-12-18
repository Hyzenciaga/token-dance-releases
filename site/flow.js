import { $, $$, icon, t, press } from './ui.js?v=2';
import { buildFlow, layoutFlow, traceFlow } from './content/flow.js';

// Hand-picked example routes. The last three numbers are the daily, weekly and
// monthly volumes in thousands. Each route keeps its own cache and output split.
const routes = [
  ['Codex','token-dance','gpt-5.4',.989,.012,84100,90900,98800],
  ['Codex','studio-a','gpt-5.4-mini',.90,.017,4200,6500,14200],
  ['Codex','Lighthouse','gpt-5.4',.83,.036,1000,3700,13900],
  ['Codex','Paperplane','gpt-5.4-mini',.81,.018,0,1900,3300],
  ['Codex','Canvas','gpt-5.4',.68,.02,2700,6700,10800],
  ['Antigravity','studio-a','gemini-3-pro',.81,.021,7300,11900,15900],
  ['Antigravity','token-dance','gemini-3-pro',.84,.034,1100,2100,3900],
  ['Antigravity','Atlas','gemini-3-flash',.68,.044,0,2300,4500],
  ['WorkBuddy','Atlas','deepseek-v3',.76,.023,9400,10800,11800],
  ['Claude Code','Canvas','Opus 4.6',.70,.023,0,6100,8000],
  ['Claude Code','Paperplane','Opus 4.6',.737,.03,0,4100,12600],
  ['Qoder','Atlas','gpt-5.4-mini',.51,.025,0,0,4900]
];
const logos = { Codex:'codex.svg',Antigravity:'antigravity.png',WorkBuddy:'workbuddy.png','Claude Code':'claude.png',Qoder:'qoder.png' };
const type = {
  total:['Total tokens','Token 总量'], read:['Cache read','缓存读取'], fresh:['Uncached','非缓存输入'],
  output:['Output','输出'], input:['Input','输入']
};
const number = k => k >= 1000 ? (k/1000).toFixed(1)+'M' : Math.round(k)+'K';
const colors = ['#5169ce','#a55a16','#7551c3','#6348be','#3084a4','#4298c5'];
const tint = n => ({'Antigravity':'#199261','Claude Code':'#d46036','output':'#b58119','read':'#188477'}[n.key] || colors[n.column]);
let period = 2;
let selection;
let hidden = false;
let graph;
const diagram = $('#diagram');
const hint = $('#flow-hint');
const label = node => hidden && node.column === 1 ? '••••••••' : type[node.key] ? t(...type[node.key]) : node.key;
const match = n => selection && n.column === selection.column && n.key === selection.key;

function updateGraph() {
  const paths = routes.map(([provider,project,model,hit,out,...totals]) => {
    const tokens = totals[period];
    const output = Math.round(tokens*out);
    const read = Math.round((tokens-output)*(period === 0 ? 1-(1-hit)*.72 : hit));
    return {provider,project,model,tokens,parts:{read,fresh:tokens-read-output,output}};
  }).filter(p => p.tokens > 0);
  graph = buildFlow(paths);
  const total = graph.total;
  const value = name => graph.layers.flat().find(n => n.key === name)?.value || 0;
  const ratio = (100*value('read')/value('input')).toFixed(1)+'%';
  const metrics = [
    [t('Tokens','总用量'),number(total)], [t('Input','输入'),number(value('input'))],
    [t('Output','输出'),number(value('output'))], [t('Cache hit','缓存读占比'),ratio]
  ];
  $('.flow-stats').innerHTML = metrics.map(([name,value]) => '<div><span>' + name + '</span><b>' + value + '</b></div>').join('');
  draw();
}
function draw() {
  if (!graph || diagram.clientWidth === 0) return;
  const width = diagram.clientWidth;
  const height = diagram.clientHeight - 42;
  const { boxes, ribbon, colX, scale } = layoutFlow(graph,width,height);
  const heads = t(['App','Project','Model','Total','Input / Out','Input type'],['软件','项目','模型','总量','输入 / 输出','输入构成']);
  const heading = heads.map((text,i) => '<b class="flow-heading" style="left:' + colX[i] + 'px">' + text + '</b>');
  // These paths and the hover overlay are laid out by the app’s Sankey renderer.
  const ids = l => 'stream-' + l.source.id + '-' + l.target.id;
  const gradients = graph.links.map(l => `<linearGradient id="${ids(l)}">
    <stop stop-color="${tint(l.source)}"/><stop offset="1" stop-color="${tint(l.target)}"/></linearGradient>`);
  const paths = graph.links.map(l => `<g fill="url(#${ids(l)})"><path d="${ribbon(l)}" ${l.value*scale < 7 ? 'stroke="transparent" stroke-width="7"' : ''}/><path pointer-events="none"/></g>`);
  diagram.innerHTML = heading.join('') + `<svg aria-hidden="true" width="${width}" height="${height}"><defs>${gradients.join('')}</defs>${paths.join('')}</svg>`;

  const links = Array.from(diagram.querySelectorAll('svg g'));
  const nodes = graph.layers.flat();
  const buttons = nodes.map(node => {
    const {x,y,h} = boxes.get(node);
    const btn = document.createElement('button');
    const w = (colX[node.column+1] ?? width) - x - 6;
    btn.style.cssText = `left:${x}px;top:${y+h/2+42}px;width:${w}px;--size:${Math.max(3,h)}px;--tint:${tint(node)}`;
    const logo = logos[node.key] ? '<img alt="" src="site/media/apps/'+logos[node.key]+'">' : '';
    btn.innerHTML = `<span>${logo}${label(node)}</span><small>${number(node.value)}</small>`;
    btn.title = label(node);
    btn.onpointerenter = e => { if (e.pointerType === 'mouse') focus(node) };
    btn.onpointerleave = () => focus();
    btn.onfocus = () => {if (btn.matches(':focus-visible')) focus(node)};
    btn.onblur = () => focus();
    btn.onclick = () => {
      selection = match(node) ? null : node;
      focus();
    };
    diagram.append(btn);
    return btn;
  });
  function focus(hover) {
    const hit = hover ?? nodes.find(match);
    const trace = hit && traceFlow(graph,hit);
    buttons.forEach((btn,i) => {
      const n = nodes[i];
      btn.setAttribute('aria-pressed', !!match(n));
      btn.classList.toggle('dim', !!trace && !trace.has(n));
      btn.lastElementChild.textContent = number(trace?.get(n) ?? n.value);
    });
    links.forEach((group,i) => {
      const l = graph.links[i];
      const count = trace?.get(l);
      group.firstElementChild.setAttribute('fill-opacity', trace ? '.043' : '.225');
      group.lastElementChild.setAttribute('fill-opacity','.49');
      group.lastElementChild.setAttribute('d', count ? ribbon(l,count) : '');
    });
    const name = !hit ? '' : 'id' in hit ? label(hit) : label(hit.source) + ' → ' + label(hit.target);
    hint.textContent = hit ? name + '　' + number(hit.value) + ' · ' + (100*hit.value/graph.total).toFixed(1) + '%' :
      t('Select a label or hover over a connection.', '点击名称追踪流向，悬停连线查看用量。');
    $('#reset-flow').disabled = !selection && !hidden && period === 2;
  }
  links.forEach((group,i) => {
    group.onpointerenter = () => focus(graph.links[i]);
    group.onpointerleave = () => focus();
    group.onclick = () => { selection = graph.links[i].target; focus() };
  });
  focus();
}
const observer = new ResizeObserver(draw);
observer.observe(diagram);
$$('#period button').forEach((button,i) => button.onclick = () => {
  period = i;
  selection = null;
  renderFlow();
});
$('#reset-flow').onclick = () => {
  selection = null;
  hidden = false;
  period = 2;
  $('.flow-scroll').scrollLeft = 0;
  renderFlow();
};
$('.blur-toggle').onclick = () => {hidden = !hidden; renderFlow()};
export function renderFlow() {
  press($('#period'),period);
  const eye = $('.blur-toggle');
  eye.innerHTML = icon(hidden ? 'EyeSlash':'Eye');
  eye.setAttribute('aria-pressed', hidden);
  eye.setAttribute('aria-label', hidden ? t('Show project names','显示项目名') : t('Hide project names','隐藏项目名'));
  updateGraph();
}

import { $, $$, icon, t, pad, wrap, animate, controls } from './ui.js?v=2';
import { axes, roleIds, roles, readings, englishRoles, englishClans, clans, questions,
  englishQuestion, scale, scoreSurvey } from './content/persona.js';
import { avatars } from './content/portraits.js';

// Pair the studio's illustrated characters with the public profile examples.
const artwork = [14,15,13,12,10,7,5,11,6,1,3,0,9,4,2,8];
const character = id => avatars[artwork[roleIds.indexOf(id)]];
const persona = id => t(englishRoles[id], {...roles[id],...readings[id]});
const family = id => t(englishClans,clans)[id.slice(0,2)];
const english = [['Explore options','Go deeper'],['Build it up','Challenge it'],['I start','AI starts'],['I finish','AI finishes']];
const title = ['Direction','Feedback','First idea','Final edit'];
const sideName = (i,j) => t(english[i][j],axes[i].sides[j].name);
let current = 'WIND';
const stage = $('#roles');
const detail = $('#role-viewer');
function select(id) {
  current = id;
  const who = persona(id);
  stage.dataset.clan = id.slice(0,2);
  $('#portrait').innerHTML = character(id);
  $('#role-family').textContent = family(id).name;
  $('#role-name').textContent = who.name;
  $('#role-code').textContent = id;
  $('#role-quote').textContent = '“' + who.line + '”';
  $('#role-story').textContent = who.story;
  $$('.role-grid button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
  $$('#switches button').forEach(b => b.setAttribute('aria-pressed', id.includes(b.dataset.letter)));
  animate($('#portrait .rg-art'), [
    {transform:'rotate(-7deg) translateY(13px) scale(.92)',opacity:.15},
    {transform:'rotate(2deg) translateY(-2px) scale(1.04)',opacity:1, offset:.68},
    {transform:'none',opacity:1}
  ],470);
}
function openDetail() {
  const r = persona(current);
  detail.dataset.clan = current.slice(0,2);
  const rows = [
    [t('Strength','你的长处'),r.strength], [t('Watch out for','容易踩的坑'),r.trap],
    [t('Try asking AI','下次可以这样问 AI'),r.tip], [t('From your AI','AI 内心戏'),r.aside]
  ];
  $('#role-content').innerHTML = `<div class="who">${character(current)}<div>
      <strong>${current}　·　${family(current).name}</strong>
      <h3 id="full-type">${r.name}</h3><p>${r.line}</p></div></div>
    ${rows.map(([k,v]) => '<div class="reading"><b>' + k + '</b><p>' + v + '</p></div>').join('')}`;
  $('#type-index').textContent = pad(roleIds.indexOf(current)+1) + ' / 16';
  if (!detail.open) detail.showModal();
  detail.scrollTop = 0;
}
function nextRole(step) {
  select(roleIds[wrap(roleIds.indexOf(current)+step,16)]);
  openDetail();
}
$('#read-role').onclick = openDetail;
$('#prev-role').onclick = () => nextRole(-1);
$('#next-role').onclick = () => nextRole(1);
controls('#role-viewer',nextRole);

const survey = $('#survey');
const body = $('#survey-body');
let index = 0;
let answers = [];
function present() {
  if (index === questions.length) return result();
  const q = t(englishQuestion(questions[index].context),questions[index]);
  const labels = t(['Strong A','Prefer A','Lean A','Both','Lean B','Prefer B','Strong B'],
    ['完全 A','比较 A','略偏 A','一样','略偏 B','比较 B','完全 B']);
  body.innerHTML = `<div class="survey-index">${pad(index+1)} / 20　 ·　${q.context}</div>
    <progress max="20" value="${index+1}"></progress>
    <h3 tabindex="-1">${q.title}</h3>
    <div class="response"><b>A</b>${q.top}</div>
    <div class="response"><b>B</b>${q.bottom}</div>
    <div id="choices" role="group" aria-label="${t('Preference','偏好程度')}">
      ${scale.map((n,j) => `<button aria-pressed="${answers[index] === n}" style="--weight:${Math.abs(n)}"><i></i>${labels[j]}</button>`).join('')}
    </div>
    <div class="survey-nav">
      <button class="pill" id="back-question" ${!index ? 'disabled' : ''}>${icon('ArrowLeft')}${t('Back','上一题')}</button>
      <button class="pill black" id="forward-question" ${answers[index] == null ? 'disabled' : ''}>
        ${index === 19 ? t('My result','查看结果') : t('Next','下一题')}${icon('ArrowRight')}</button>
    </div>
    <small>${t('Answers stay in this tab. Refreshing clears them.','答案只保留在当前页面，刷新即清空。')}</small>`;
  $$('#choices button').forEach((btn,i) => {
    btn.onclick = () => {
      answers[index] = scale[i];
      $$('#choices button').forEach(b => b.setAttribute('aria-pressed',b === btn));
      $('#forward-question').disabled = false;
    };
  });
  $('#back-question').onclick = () => { index--; present() };
  $('#forward-question').onclick = () => { index++; present() };
  body.querySelector('h3').focus({preventScroll:true});
  survey.scrollTop = 0;
}
function result() {
  const {role, code, scores, matches} = scoreSurvey(answers);
  body.innerHTML = `<div class="survey-index">${t('Your preferences','你的协作偏好')}</div>
    <h3 tabindex="-1">${code}　${role ? persona(role).name : t('Balanced','双向均衡')}</h3>
    <p>${role ? persona(role).story : t('An X means an even split. Explore any matching profile below.','X 代表这一项两边持平。你可以打开下方几种匹配的画像，看看更像哪一个。')}</p>
    <div class="scores">${scores.map(({left},i) => `<div>
       <div><b>${sideName(i,0)} · ${left}%</b><b>${100-left}% · ${sideName(i,1)}</b></div>
       <span><i style="width:${left}%"></i></span></div>`).join('')}</div>
    <div id="matches">${matches.map(id => `<button class="pill" data-id="${id}">${id} · ${persona(id).name}${icon('ArrowUpRight')}</button>`).join('')}</div>
    <div class="survey-nav"><button id="revise">${t('Revise answers','修改答案')}</button><button id="retry">${t('Start again','重新测试')}</button></div>`;
  if (role) select(role);
  $$('#matches button').forEach(b => b.onclick = () => { select(b.dataset.id); survey.close(); openDetail() });
  $('#revise').onclick = () => {index = 19; present()};
  $('#retry').onclick = () => {answers = []; index = 0; present()};
  body.querySelector('h3').focus({preventScroll:true});
  survey.scrollTop = 0;
}
$('.start-survey').onclick = () => { survey.showModal(); present() };

export function renderProfile() {
  $('.role-grid').replaceChildren(...roleIds.map(id => {
    const btn = document.createElement('button');
    btn.dataset.id = id;
    btn.setAttribute('aria-label', id + ' · ' + persona(id).name);
    btn.title = persona(id).name;
    btn.innerHTML = character(id) + '<b>' + id + '</b>';
    btn.onclick = () => select(id);
    return btn;
  }));
  $('#switches').innerHTML = axes.map((axis,i) =>
    `<div><span>${t(title[i],axis.name)}</span>
      ${axis.sides.map(({letter},j) => `<button data-i="${i}" data-letter="${letter}"><b>${letter}</b> ${sideName(i,j)}</button>`).join('')}
    </div>`).join('');
  $$('#switches button').forEach(b => b.onclick = () => {
    const code = current.split('');
    code[Number(b.dataset.i)] = b.dataset.letter;
    select(code.join(''));
  });
  select(current);
}

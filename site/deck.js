import { createTapeAudio, tracks } from './score.js?v=3';

export function initDeck(t) {
  const $ = selector => document.querySelector(selector);
  const deck = $('.deck');
  const tape = $('#tape');
  const seek = $('#seek');
  const player = createTapeAudio(() => {
    $('#audio-error').textContent = t('Couldn’t load this track. Press play to retry.', '载入失败，请点播放重试。');
    syncControls();
  });
  const bars = Array.from({ length: 72 }, () => document.createElement('span'));
  const playlist = $('#playlist');
  const media = track => 'site/media/tape-' + track.side + '.webp';
  const icon = name => 'site/media/icons.svg?v=2#' + name;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const count = (k) => k >= 1000 ? (k / 1000).toFixed(2) + 'M' : k + 'K';
  const word = $('#tagline i');
  const lyric = $('#lyric');
  const lyrics = $('#lyrics');
  const requested = new URL(location.href).searchParams.get('track');
  let index = Math.max(0, tracks.findIndex(track => track.id === requested));
  let lastLine;
  let wordAnimation;
  let lineAnimation;
  let raf;
  let lastBar;
  let pointer;

  $('#bars').replaceChildren(...bars);
  function syncControls() {
    const playing = player.playing;
    deck.classList.toggle('playing', playing);
    const action = playing ? t('Pause', '暂停') : t('Play', '播放');
    $('#play use').setAttribute('href', icon(playing ? 'Pause' : 'Play'));
    $('#play').setAttribute('aria-label', action);
    tape.setAttribute('aria-label', action + ' ' + tracks[index].title + ' · ' + tracks[index].genre);
    Array.from(playlist.children).forEach((button, i) => {
      button.setAttribute('aria-current', i === index);
      button.setAttribute('aria-pressed', i === index && playing);
      button.querySelector('use').setAttribute('href', icon(i === index && playing ? 'Pause' : 'Play'));
    });
  }
  function atHour(seconds) {
    const hour = Math.min(23, Math.max(0, Math.floor(seconds)));
    return String(hour).padStart(2, '0') + ':00 · ' + count(tracks[index].counts[hour]) + ' tokens';
  }
  function point(time) {
    $('.wave').style.setProperty('--pct', time / 24 * 100 + '%');
    $('#hour').textContent = atHour(time);
  }
  function updateLyric(now) {
    const cue = tracks[index].lyrics.findLast(([time]) => time <= now);
    if (lastLine === cue) return;
    lastLine = cue;
    lyric.textContent = cue?.[1] || '';
    for (const button of lyrics.children) {
      if (Number(button.dataset.time) === cue?.[0]) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    }
    if (lyric.textContent && !reduceMotion.matches) {
      lineAnimation?.cancel();
      lineAnimation = lyric.animate([
        { opacity: 0, translate: '0 4px' }, { opacity: 1, translate: '0 0' }
      ], { duration: 170, easing: 'ease-out' });
      if (player.playing && lyric.textContent.toLowerCase().includes(word.textContent + ' of your ai')) {
        wordAnimation?.cancel();
        wordAnimation = word.animate([
          { scale: 1, translate: '0 0' },
          { scale: 1.035, translate: '0 -.032em', offset: .35 },
          { scale: 1, translate: '0 0' }
        ], { duration: 90000 / tracks[index].bpm, easing: 'ease-in-out' });
      }
    }
  }
  function render() {
    cancelAnimationFrame(raf);
    const now = player.time;
    updateLyric(now);
    const bar = Math.floor(now * 3);
    if (lastBar !== bar) {
      lastBar = bar;
      seek.value = now;
      seek.setAttribute('aria-valuetext', atHour(now));
      $('#elapsed').textContent = '0:' + String(Math.floor(now)).padStart(2, '0');
      bars.forEach((node, i) => node.classList.toggle('active', i <= bar));
      if (!pointer) point(now);
    }
    if (player.playing) raf = requestAnimationFrame(render);
    else syncControls();
  }
  function updateTitle() {
    document.title = t('Token Dance — The ' + word.textContent + ' of your AI', 'Token Dance · Mac 菜单栏 AI 用量统计');
  }
  function paintTrack() {
    const track = tracks[index];
    word.textContent = track.title.toLowerCase();
    updateTitle();
    $('#song').textContent = '0' + (index + 1) + '. ' + track.title + ' · ' + track.genre;
    $('#lyric-title').textContent = track.title;
    lyrics.replaceChildren(...track.lyrics.filter(([, line]) => line).map(([time, line]) => {
      const button = document.createElement('button');
      button.dataset.time = time;
      const stamp = document.createElement('span');
      stamp.textContent = '0:' + String(Math.floor(time)).padStart(2, '0');
      button.append(stamp, line);
      button.onclick = () => {
        // Start on the selected word, even when the previous track has ended.
        lastBar = -1;
        player.seek(time);
        if (!player.playing) toggle();
        else render();
      };
      return button;
    }));
    deck.style.setProperty('--beat', 60 / track.bpm + 's');
    deck.dataset.side = track.side;
    $('#sleeve').dataset.side = track.side;
    tape.querySelectorAll('img').forEach(img => { img.src = media(track) });
    const peak = Math.max(...track.counts);
    bars.forEach((node, i) => {
      const hour = Math.floor(i / 3);
      const energy = Math.sqrt(track.counts[hour] / peak);
      const offbeat = i % 3 === 1 ? 1 : .45 + .4 * (Math.sin(i * 31) + 1) / 2;
      node.style.height = (10 + energy * 90 * offbeat) + '%';
    });
    lastBar = -1;
    syncControls();
    render();
  }
  function toggle() {
    $('#audio-error').textContent = '';
    deck.classList.add('touched');
    if (player.playing) player.pause();
    else player.play(tracks[index]);
    syncControls();
    render();
  }
  function select(next, play = player.playing) {
    $('#audio-error').textContent = '';
    player.pause();
    player.seek(0);
    index = (next + tracks.length) % tracks.length;
    const url = new URL(location.href);
    url.searchParams.set('track', tracks[index].id);
    history.replaceState(null, '', url);
    if (!reduceMotion.matches) {
      wordAnimation?.cancel();
      wordAnimation = word.animate([
        { opacity: .15, translate: '0 .16em' }, { opacity: 1, translate: '0 0' }
      ], { duration: 330, easing: 'cubic-bezier(.18,.74,.25,1)' });
      tape.animate([
        { transform: 'rotateZ(9deg) translateY(-16px) rotateY(25deg)', opacity: .52 },
        { transform: 'rotateZ(9deg) rotateY(0)', opacity: 1 }
      ], { duration: 390, easing: 'cubic-bezier(.19,.68,.3,1)' });
    }
    if (play) {
      deck.classList.add('touched');
      player.play(tracks[index]);
    }
    paintTrack();
  }

  playlist.replaceChildren(...tracks.map((track, i) => {
    const button = document.createElement('button');
    const total = track.counts.reduce((a, b) => a + b);
    button.dataset.side = track.side;
    button.innerHTML = `<img width="70" height="47" loading="lazy" src="${media(track)}" alt="">
      <span>The <i>${track.title.toLowerCase()}</i> of your AI<small>${track.genre} · ${track.bpm} BPM · ${count(total)} tokens</small></span>
      <svg class="icon"><use href="${icon('Play')}"/></svg>`;
    button.onclick = () => {
      if (index === i) toggle();
      else select(i, true);
      $('#music').close();
    };
    return button;
  }));

  $('#credits').onclick = () => $('#music').showModal();
  $('#play').onclick = toggle;
  $('#previous').onclick = () => select(index - 1);
  $('#next').onclick = () => select(index + 1);
  seek.oninput = () => {
    deck.classList.add('touched');
    player.seek(seek.valueAsNumber);
    lastBar = -1;
    point(seek.valueAsNumber);
    render();
  };
  seek.onpointermove = event => {
    pointer = true;
    const bounds = seek.getBoundingClientRect();
    point(24 * (event.clientX - bounds.left) / bounds.width);
  };
  seek.onpointerleave = () => {
    pointer = false;
    point(player.time);
  };
  tape.onpointermove = event => {
    if (event.pointerType !== 'mouse' || reduceMotion.matches) return;
    const rect = tape.getBoundingClientRect();
    tape.style.setProperty('--ry', ((event.clientX - rect.left) / rect.width - .5) * 14 + 'deg');
    tape.style.setProperty('--rx', (.5 - (event.clientY - rect.top) / rect.height) * 14 + 'deg');
  };
  tape.onpointerleave = () => {
    tape.style.removeProperty('--rx');
    tape.style.removeProperty('--ry');
  };
  let touchStart;
  let swiped = false;
  tape.ontouchstart = event => {
    swiped = false;
    touchStart = event.touches[0].clientX;
  };
  tape.ontouchend = event => {
    const distance = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(distance) > 44) {
      select(index + (distance > 0 ? -1 : 1));
      swiped = true;
    }
  };
  tape.onclick = event => {
    if (!swiped || event.detail === 0) toggle();
    swiped = false;
  };
  window.addEventListener('pagehide', () => {
    if (player.playing) toggle();
  });
  paintTrack();

  return {
    translate() {
      updateTitle();
      $('#previous').setAttribute('aria-label', t('Previous track', '上一曲'));
      $('#next').setAttribute('aria-label', t('Next track', '下一曲'));
      $('#credits').setAttribute('aria-label', t('How the mixtape works and track list', '磁带玩法与曲目列表'));
      seek.setAttribute('aria-label', t('Seek through the day', '拖动播放进度'));
      syncControls();
    }
  };
}

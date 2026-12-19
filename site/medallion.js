import { reduced } from './ui.js?v=2';

const pi = Math.PI;
const onBack = yaw => Math.abs(Math.round(yaw / pi)) % 2 === 1;

// Join the SVG faces with real side facets while WebGL starts or if it is unavailable.
// The path is the same die as the textures, in 208 × 228 artwork coordinates.
function buildRim(solid) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M-88 46V-16A88 88 0 0 1 88-16V46Q88 80 0 108Q-88 80-88 46Z');
  const length = path.getTotalLength();
  let a = path.getPointAtLength(0);
  const sides = document.createDocumentFragment();
  for (let i = 1; i <= 96; i++) {
    const b = path.getPointAtLength(length * i / 96);
    const dx = b.x - a.x, dy = b.y - a.y;
    const facet = document.createElement('i');
    const angle = Math.atan2(dy, dx);
    facet.style.left = 50 + (a.x + b.x) * 50 / 208 + '%';
    facet.style.top = 50 + (a.y + b.y) * 50 / 228 + '%';
    facet.style.width = 'calc(' + Math.hypot(dx, dy) * 100 / 208 + '% + 1px)';
    facet.style.transform = 'translate(-50%, -50%) rotateZ(' + angle + 'rad) rotateX(90deg)';
    facet.style.filter = 'brightness(' + (1 + .2 * Math.cos(angle + .7)) + ')';
    sides.append(facet);
    a = b;
  }
  solid.append(sides);
}

export function medallion(button, onSide) {
  const solid = button.querySelector('.medal-solid');
  const [front, back] = solid.querySelectorAll('img');
  let renderer, drag, arrival, skipClick;
  let generation = 0;
  let yaw = 0, pitch = 0, target = 0, tilt = 0, speed = 0, frame = 0;

  function paint() {
    if (button.dataset.render === '3d') renderer.turn(yaw, pitch);
    else solid.style.transform = 'rotateX(' + pitch + 'rad) rotateY(' + yaw + 'rad)';
  }

  // Critically damped spring, evaluated in seconds across different refresh rates.
  function settle() {
    if (frame || drag) return;
    let last = performance.now();
    function tick(now) {
      const dt = Math.min(.034, Math.max(0, now - last) / 1000);
      last = now;
      const decay = Math.exp(-13 * dt);
      const diff = yaw - target;
      const rate = speed + 13 * diff;
      yaw = target + (diff + rate * dt) * decay;
      speed = (speed - 13 * rate * dt) * decay;
      pitch += (tilt - pitch) * (1 - decay);
      if (reduced.matches || Math.abs(diff) + Math.abs(tilt - pitch) + Math.abs(speed) < .002) {
        pitch = tilt;
        yaw = target;
        speed = frame = 0;
      } else frame = requestAnimationFrame(tick);
      paint();
    }
    frame = requestAnimationFrame(tick);
  }

  function resetMotion() {
    cancelAnimationFrame(frame);
    frame = speed = tilt = 0;
    drag = null;
    skipClick = false;
    arrival?.cancel();
  }

  async function mount(id) {
    try {
      const { createMedal } = await import('./medal-renderer.js?v=4');
      if (id !== generation) return;
      if (!renderer) {
        const canvas = button.querySelector('canvas');
        renderer = createMedal(canvas);
        if (!renderer) return;
        canvas.addEventListener('webglcontextlost', () => {
          if (canvas.isConnected) {
            button.dataset.render = 'css';
            paint();
          }
        });
      }
      if (await renderer.setFaces(front.src, back.src) && id === generation) {
        button.dataset.render = '3d';
        paint();
      }
    } catch {
      // The shield remains usable if the module or texture cannot load.
      if (id === generation) {
        button.dataset.render = 'css';
        paint();
      }
    }
  }

  function show(frontURL, backURL, flipped, origin) {
    resetMotion();
    if (!solid.querySelector('i')) buildRim(solid);
    button.dataset.render = 'css';
    front.src = frontURL;
    back.src = backURL;
    target = flipped ? pi : 0;
    yaw = target - (reduced.matches ? 0 : .96);
    pitch = reduced.matches ? 0 : -.2;
    paint();
    settle();
    mount(++generation);

    if (origin?.width && !reduced.matches) {
      const rect = button.getBoundingClientRect();
      const x = origin.x + origin.width / 2 - rect.x - rect.width / 2;
      const y = origin.y + origin.height / 2 - rect.y - rect.height / 2;
      const from = 'translate(' + x + 'px,' + y + 'px) scale(' + origin.width / rect.width + ')';
      arrival = button.animate([{ transform: from }, { transform:'scale(1.035)', offset:.78 }, { transform:'none' }],
        { duration:640, easing:'cubic-bezier(.2,.82,.2,1)' });
    }
  }

  function flip() {
    if (drag) return;
    target = (Math.round(target / pi) + 1) * pi;
    tilt = 0;
    onSide(onBack(target));
    settle();
  }
  button.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    resetMotion();
    drag = { id:e.pointerId, x:e.clientX, y:e.clientY, yaw, moved:false };
    button.setPointerCapture(e.pointerId);
  };
  button.onpointermove = e => {
    if (!drag) {
      if (e.pointerType !== 'mouse' || reduced.matches) return;
      const rect = button.getBoundingClientRect();
      tilt = ((e.clientY - rect.top) / rect.height - .5) * .32;
      target = Math.round(target / pi) * pi + ((e.clientX - rect.left) / rect.width - .5) * .48;
      settle();
    } else if (e.pointerId === drag.id) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 5) return;
      drag.moved = true;
      yaw = drag.yaw + dx / Math.min(255, button.clientWidth * .73) * pi;
      pitch = Math.max(-1, Math.min(1, dy / 180)) * .65;
      paint();
    }
  };
  button.onpointerup = button.onpointercancel = button.onlostpointercapture = e => {
    if (drag?.id !== e.pointerId) return;
    skipClick = drag.moved;
    drag = null;
    if (skipClick) {
      target = Math.round(yaw / pi) * pi;
      onSide(onBack(target));
    }
    tilt = 0;
    settle();
  };
  button.onpointerleave = () => {
    if (drag) return;
    target = Math.round(target / pi) * pi;
    tilt = 0;
    settle();
  };
  button.onclick = e => {
    if (!skipClick || e.detail === 0) flip();
    skipClick = false;
  };

  function dispose() {
    ++generation;
    resetMotion();
    button.dataset.render = 'css';
    renderer?.dispose();
    renderer = null;
    // A canvas whose GPU context was released cannot be used for a fresh viewer.
    const canvas = button.querySelector('canvas');
    canvas.replaceWith(canvas.cloneNode(false));
  }
  return { show, flip, dispose };
}

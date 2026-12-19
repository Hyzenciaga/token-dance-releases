import {
  AmbientLight, CanvasTexture, DirectionalLight, ExtrudeGeometry, Group, Mesh, MeshPhongMaterial,
  PerspectiveCamera, Scene, Shape, ShapeGeometry, SRGBColorSpace, WebGLRenderer,
} from './media/vendor/three-0.180.0/three.module.min.js';

// The die follows the original medal path in its 208 × 228 viewBox, with SVG's Y axis inverted.
function shield() {
  const shape = new Shape();
  shape.moveTo(-88, -46);
  shape.lineTo(-88, 16);
  shape.absarc(0, 16, 88, Math.PI, 0, true);
  shape.lineTo(88, -46);
  shape.quadraticCurveTo(88, -80, 0, -108);
  shape.quadraticCurveTo(-88, -80, -88, -46);
  return shape;
}

// Decode the same standalone vectors as the shelf, at five times the die size.
async function imprint(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const texture = document.createElement('canvas');
  texture.width = 1040;
  texture.height = 1140;
  texture.getContext('2d').drawImage(image, 0, 0, texture.width, texture.height);
  return texture;
}

export function createMedal(canvas) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return null;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 208 / 228, 1, 1000);
  camera.position.z = 546;
  const medal = new Group();
  const shape = shield();
  scene.add(medal, new AmbientLight(0xfffcfc, 2.05));
  function light(x, y, z, color, intensity) {
    const lamp = new DirectionalLight(color, intensity);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  }
  light(-4, 5, 6, 0xfff8ec, 1.35);
  light(6, 1, 2, 0xfffafa, .95);
  light(0, -4, -2, 0xffdb9b, 1.3);

  // A polished bevel and a recessed line around the edge remain visible when turned sideways.
  const edge = new ExtrudeGeometry(shape, {
    depth: 9, bevelSize: 2, bevelThickness: 2.2, bevelSegments: 5, curveSegments: 48,
  });
  edge.translate(0, 0, -4.5);
  const gold = new MeshPhongMaterial({ color: 0xe8a843, specular: 0xffeabe, shininess: 19 });
  medal.add(new Mesh(edge, gold));
  const band = new ExtrudeGeometry(shape, { depth: 1.4, bevelEnabled: false, curveSegments: 48 });
  band.scale(1.025, 1.025, 1);
  band.translate(0, 0, -.7);
  const trim = new MeshPhongMaterial({ color: 0xa45c24, specular: 0xffc863, shininess: 26 });
  medal.add(new Mesh(band, trim));
  const face = new ShapeGeometry(shape, 48);
  const { uv, position } = face.attributes;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, .5 + position.getX(i) / 208, .5 + position.getY(i) / 228);
  const front = new MeshPhongMaterial({ specular: 0x3a342d, shininess: 56 });
  const reverse = new MeshPhongMaterial({ specular: 0x836748, shininess: 38, bumpScale: .45 });
  const enamel = new Mesh(face, front);
  enamel.position.z = 6.82;
  const brass = new Mesh(face, reverse);
  brass.rotation.y = Math.PI;
  brass.position.z = -6.82;
  medal.add(enamel, brass);
  let generation = 0;
  const draw = () => renderer.render(scene, camera);
  function resize() {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    const scale = Math.min(Math.max(devicePixelRatio, 1.5), 2.5, 1040 / Math.max(1, canvas.clientWidth));
    renderer.setSize(canvas.clientWidth * scale, canvas.clientHeight * scale, false);
    if (front.map) draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  return {
    async setFaces(frontURL, backURL) {
      const id = ++generation;
      const images = await Promise.all([imprint(frontURL), imprint(backURL)]);
      if (id !== generation || context.isContextLost()) return false;
      [front, reverse].forEach((material, i) => {
        const texture = new CanvasTexture(images[i]);
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
        material.map?.dispose();
        material.map = texture;
        if (i === 1) material.bumpMap = texture;
        material.needsUpdate = true;
      });
      draw();
      return true;
    },
    turn(yaw, pitch) {
      medal.rotation.set(pitch, yaw, 0, 'XYZ');
      if (front.map) draw();
    },
    dispose() {
      ++generation;
      observer.disconnect();
      front.map?.dispose();
      reverse.map?.dispose();
      for (const resource of [edge, band, face, trim, gold, front, reverse]) resource.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

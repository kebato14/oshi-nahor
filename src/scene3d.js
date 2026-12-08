// Объёмные национальные орнаменты: Three.js / WebGL
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Shape, Path, ExtrudeGeometry,
  MeshStandardMaterial, MeshPhysicalMaterial, Mesh, PMREMGenerator, DirectionalLight,
  AmbientLight, SRGBColorSpace, ACESFilmicToneMapping, MathUtils, Color,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { star8Points } from './ornaments.js';

function shapeFromPts(pts) {
  const s = new Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, -y) : s.moveTo(x, -y)));
  s.closePath();
  return s;
}
function holeFromPts(pts) {
  const p = new Path();
  [...pts].reverse().forEach(([x, y], i) => (i ? p.lineTo(x, -y) : p.moveTo(x, -y)));
  p.closePath();
  return p;
}
function lobedPts(R, lobes = 8, depth = 0.16, steps = 96) {
  const pts = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = R * (1 - depth + depth * Math.abs(Math.cos((a * lobes) / 2)));
    pts.push([r * Math.cos(a), r * Math.sin(a)]);
  }
  return pts;
}

function buildGeometries() {
  const ext = (shape, depth, bevel = 0.035) =>
    new ExtrudeGeometry(shape, {
      depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10,
    }).center();

  // 1. Хатам — сплошная 8-конечная звезда
  const star = ext(shapeFromPts(star8Points(1)), 0.12);
  // 2. Хатам-рамка (звезда с прорезью)
  const frameShape = shapeFromPts(star8Points(1));
  frameShape.holes.push(holeFromPts(star8Points(0.66, 0, 0, Math.PI / 8)));
  const starFrame = ext(frameShape, 0.1, 0.025);
  // 3. Лепестковая розетта с отверстием-звездой
  const ros = shapeFromPts(lobedPts(1, 8, 0.18));
  ros.holes.push(holeFromPts(star8Points(0.42)));
  const rosette = ext(ros, 0.09, 0.03);
  // 4. Восьмиугольная изразцовая плитка
  const oct = [];
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + Math.PI / 8; oct.push([Math.cos(a), Math.sin(a)]); }
  const octShape = shapeFromPts(oct);
  octShape.holes.push(holeFromPts(star8Points(0.55)));
  const tile = ext(octShape, 0.08, 0.03);
  return { star, starFrame, rosette, tile };
}

export function createScene(canvas, { lowPower = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: !lowPower, powerPreference: 'high-performance' });
  let dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.75);
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  const key = new DirectionalLight(new Color('#ffe7c2'), 2.2); key.position.set(-4, 6, 8);
  const rim = new DirectionalLight(new Color('#9fe3d8'), 0.8); rim.position.set(5, -2, -3);
  scene.add(key, rim, new AmbientLight(0xffffff, 0.25));

  const M = {
    gold: new MeshStandardMaterial({ color: '#c8a366', metalness: 1, roughness: 0.34 }),
    goldMatte: new MeshStandardMaterial({ color: '#b89257', metalness: 0.85, roughness: 0.55 }),
    emerald: new MeshPhysicalMaterial({ color: '#0e5242', metalness: 0.1, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12 }),
    turq: new MeshPhysicalMaterial({ color: '#2c9a94', metalness: 0.05, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15 }),
    ivory: new MeshPhysicalMaterial({ color: '#f1e7d6', metalness: 0, roughness: 0.45, clearcoat: 0.6 }),
  };
  const G = buildGeometries();

  const world = new Group();
  scene.add(world);

  // Раскладка объектов: y — в «экранах» (0 = заставка), x — доля полуширины, z — глубина
  const layout = [
    // заставка
    ['rosette', 'gold', 0.52, -0.95, 0.2, 0.5],
    ['star', 'turq', 0.66, 0.97, 1.6, 0.3],
    ['starFrame', 'gold', 0.88, -0.9, 2.2, 0.26],
    ['tile', 'emerald', 0.36, 0.98, -1.5, 0.45],
    ['star', 'gold', 0.95, 0.86, -3.2, 0.36],
    // страница
    ['starFrame', 'gold', 1.25, 0.92, 0.6, 0.48],
    ['star', 'emerald', 1.75, -0.95, 1.8, 0.3],
    ['rosette', 'turq', 2.35, 1.02, -1.2, 0.6],
    ['star', 'gold', 2.9, -0.85, 2.4, 0.26],
    ['tile', 'ivory', 3.4, 0.9, 0.3, 0.42],
    ['starFrame', 'turq', 4.0, -1.0, -0.8, 0.55],
    ['star', 'gold', 4.5, 0.86, 2.0, 0.3],
    ['rosette', 'gold', 5.1, -0.92, 0.4, 0.5],
    ['star', 'emerald', 5.7, 0.95, 1.4, 0.32],
    ['starFrame', 'gold', 6.3, -0.9, -1.4, 0.6],
    ['tile', 'turq', 6.9, 0.92, 0.8, 0.4],
    ['star', 'gold', 7.5, -0.8, 2.2, 0.28],
  ];
  const items = layout.map(([g, m, y, x, z, s], i) => {
    const mesh = new Mesh(G[g], M[m]);
    mesh.userData = {
      y, x, z, s, base: s,
      spin: (0.12 + (i % 5) * 0.05) * (i % 2 ? 1 : -1),
      phase: i * 1.7, tiltX: MathUtils.randFloatSpread(0.8), tiltY: MathUtils.randFloatSpread(1.2),
    };
    mesh.rotation.set(mesh.userData.tiltX, mesh.userData.tiltY, i);
    world.add(mesh);
    return mesh;
  });

  // Размер видимой области на глубине z
  const viewAt = (z) => {
    const dist = camera.position.z - z;
    const h = 2 * dist * Math.tan(MathUtils.degToRad(camera.fov / 2));
    return { h, w: h * camera.aspect };
  };

  let W = 0, H = 0;
  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // на узких экранах камера чуть дальше, чтобы орнаменты оставались по краям
    camera.position.z = camera.aspect < 0.8 ? 11.5 : 10;
    camera.updateProjectionMatrix();
    const mobile = camera.aspect < 0.8;
    items.forEach((m) => {
      const u = m.userData;
      const v = viewAt(u.z);
      u.px = u.x * (v.w / 2) * (mobile ? 1.06 : 0.86);
      m.position.x = u.px;
      const sc = u.base * (mobile ? 0.78 : 1) * Math.min(1.25, Math.max(0.8, v.h / 6.3));
      m.scale.setScalar(sc);
      u.s = sc;
    });
  }
  resize();

  const state = { scroll: 0, targetScroll: 0, px: 0, py: 0, tx: 0, ty: 0, vel: 0, dolly: 0, intro: 1, running: true, opacity: 1 };

  // fps-контроль: при просадке понижаем качество
  let frames = 0, acc = 0, degraded = false, onSlow = null;

  let last = performance.now();
  function frame(now) {
    if (!state.running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    frames++; acc += dt;
    if (acc > 2.5) {
      const fps = frames / acc; frames = 0; acc = 0;
      if (fps < 42 && !degraded) { degraded = true; dpr = 1; renderer.setPixelRatio(1); resize(); }
      else if (fps < 24 && degraded && onSlow) onSlow();
    }

    state.px += (state.tx - state.px) * 0.05;
    state.py += (state.ty - state.py) * 0.05;
    state.scroll += (state.targetScroll - state.scroll) * 0.14;

    const t = now / 1000;
    const vh = viewAt(0).h; // высота экрана в мировых единицах
    camera.position.y = -state.scroll * vh;
    camera.position.x = state.px * 0.35;
    camera.lookAt(state.px * 0.1, camera.position.y - state.py * 0.15, 0);

    world.rotation.y = state.px * 0.08;
    world.rotation.x = state.py * 0.05;

    const spinBoost = 1 + Math.min(6, Math.abs(state.vel) * 0.02);
    items.forEach((m) => {
      const u = m.userData;
      const dv = viewAt(u.z).h;
      const isIntro = u.y < 1;
      if (isIntro && state.dolly >= 1) { m.visible = false; return; }
      const dl = isIntro ? state.dolly : 0;
      m.position.y = -u.y * dv * 0.98 + Math.sin(t * 0.6 + u.phase) * 0.08;
      m.position.x = u.px * (1 + dl * 1.6);
      m.position.z = u.z + dl * 4;
      m.rotation.z += u.spin * dt * spinBoost * 0.6;
      m.rotation.y = u.tiltY + Math.sin(t * 0.35 + u.phase) * 0.35 + state.px * 0.25;
      m.rotation.x = u.tiltX + Math.cos(t * 0.3 + u.phase) * 0.2 + state.py * 0.15;
      m.scale.setScalar(u.s * (isIntro ? state.intro : 1));
    });
    state.vel *= 0.9;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  let raf = requestAnimationFrame(frame);

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { state.running = false; cancelAnimationFrame(raf); }
    else if (!state.running) { state.running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  });

  return {
    state,
    setScroll(screens, velocity = 0) { state.targetScroll = screens; state.vel = velocity; },
    setPointer(x, y) { state.tx = x; state.ty = y; },
    onSlow(fn) { onSlow = fn; },
    renderOnce() { renderer.render(scene, camera); },
    stop() { state.running = false; cancelAnimationFrame(raf); },
  };
}

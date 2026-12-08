import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/600.css';
import './style.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cornerSVG, rosetteSVG, starSVG, ruleSVG, girihTile, star8Path, C } from './ornaments.js';
import { T, detectLang } from './i18n.js';

gsap.registerPlugin(ScrollTrigger);
// не «замораживаем» анимации при редких кадрах (слабые телефоны, фоновые вкладки)
gsap.ticker.lagSmoothing(0);

/* ───────── Данные события ───────── */
const EVENT = {
  start: Date.UTC(2026, 11, 13, 3, 0, 0), // 08:00 Душанбе (UTC+5)
  end: Date.UTC(2026, 11, 13, 5, 0, 0),   // 10:00 Душанбе
  lat: 38.582662, lon: 68.768733,
};
const CREDITS = [
  ['Эраҷ Амон', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Бинои_умумии_Кохи_Наврӯз.jpg'],
  ['Шухрат Саъдиев', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Здания_города_Душанбе_(6).jpg'],
  ['Нурмуҳаммад Шамс', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Кохи_Наврӯз.jpg'],
  ['Zosya95', 'CC0', 'https://commons.wikimedia.org/wiki/File:%22Guliston%22_hall,_Navruz_Palace.jpg'],
  ['Шухрат Саъдиев', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Наврузгох.jpg'],
  ['Adam Harangozó', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Kokhi_Navruz.jpg'],
  ['Устад Гада Мохаммад', null, 'https://commons.wikimedia.org/wiki/File:Ustad_Gada_Mohammad_-_Rababa.ogg'],
];
let lang = detectLang();
let L = T[lang];

/* ───────── Возможности устройства ───────── */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = window.matchMedia('(pointer: coarse)').matches;
const cores = navigator.hardwareConcurrency || 4;
const mem = navigator.deviceMemory || 4;
const saveData = navigator.connection && navigator.connection.saveData;
function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}
const LITE = reduceMotion || saveData || !hasWebGL() || mem <= 2 || cores <= 2;
document.documentElement.classList.toggle('lite', LITE);
document.documentElement.classList.toggle('rm', reduceMotion);

/* ───────── Орнаменты в DOM ───────── */
document.querySelectorAll('.corner').forEach((el) => (el.innerHTML = cornerSVG()));
document.querySelectorAll('.rule-star').forEach((el) => (el.innerHTML = ruleSVG(C.gold)));
document.querySelectorAll('.orn-star').forEach((el) => (el.innerHTML = starSVG(C.gold)));
document.querySelector('.finale__rosette').innerHTML = rosetteSVG({ size: 520, palette: 'gold' });
document.documentElement.style.setProperty('--girih', girihTile(C.gold, 0.13));
document.documentElement.style.setProperty('--girih-light', girihTile('#e9d7b0', 0.12));
document.getElementById('veilStar').setAttribute('d', star8Path(46));

/* ───────── Ссылки ───────── */
const ll = `${EVENT.lat},${EVENT.lon}`;
document.getElementById('mapBtn').href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ll)}`;
document.getElementById('routeBtn').href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ll)}`;
const z = (t) => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const calBtn = document.getElementById('calBtn');
const icsLink = document.getElementById('icsLink');
const icsBase = calBtn.getAttribute('href'); // ./oshi-nahor.ics или ../oshi-nahor.ics на странице /tj/
const isAndroid = /android/i.test(navigator.userAgent);
function applyLinks() {
  const gcal = new URL('https://calendar.google.com/calendar/render');
  gcal.search = new URLSearchParams({
    action: 'TEMPLATE', text: L.calTitle, dates: `${z(EVENT.start)}/${z(EVENT.end)}`, details: L.calDetails, location: L.calPlace,
  }).toString();
  document.getElementById('gcalLink').href = gcal.toString();
  const ics = icsBase.replace('oshi-nahor.ics', L.ics);
  icsLink.href = ics; icsLink.setAttribute('download', L.ics);
  // На Android основная кнопка ведёт в Google Календарь, на остальных — файл .ics
  if (isAndroid) { calBtn.href = gcal.toString(); calBtn.removeAttribute('download'); calBtn.target = '_blank'; calBtn.rel = 'noopener'; }
  else { calBtn.href = ics; calBtn.setAttribute('download', L.ics); }
  document.getElementById('credits').innerHTML = CREDITS.map(([who, lic, url], i) =>
    `<li>${L.cr[i]} — ${who}, <a href="${url}" target="_blank" rel="noopener">${lic || L.pd}</a>, Wikimedia Commons</li>`).join('');
}

/* ───────── Язык ───────── */
function applyLang(next, save) {
  lang = next; L = T[lang];
  document.documentElement.lang = L.htmlLang;
  document.title = L.title;
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = L[el.dataset.i18n]; });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = L[el.dataset.i18nHtml]; });
  document.querySelectorAll('#calDow span').forEach((el, i) => { el.textContent = L.dow[i]; });
  document.querySelector('.cal').setAttribute('aria-label', L.calAria);
  document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  applyLinks();
  if (typeof setMusicUI === 'function') setMusicUI(playing);
  if (typeof tick === 'function') tick(true);
  if (save) { try { localStorage.setItem('lang', lang); } catch {} }
  ScrollTrigger.refresh();
}
document.querySelectorAll('.lang button').forEach((b) =>
  b.addEventListener('click', () => { if (b.dataset.lang !== lang) applyLang(b.dataset.lang, true); }));

/* ───────── Календарь ───────── */
(function buildCalendar() {
  const box = document.getElementById('calDays');
  const first = new Date(Date.UTC(2026, 11, 1)).getUTCDay(); // 0 = Вс
  const offset = (first + 6) % 7;
  let html = '';
  for (let i = 0; i < offset; i++) html += '<span class="e"></span>';
  for (let d = 1; d <= 31; d++) {
    const dow = (offset + d - 1) % 7;
    html += d === 13
      ? `<span class="day is-event"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" pathLength="1"/></svg><b>${d}</b></span>`
      : `<span class="day${dow >= 5 ? ' we' : ''}">${d}</span>`;
  }
  box.innerHTML = html;
})();

/* ───────── Обратный отсчёт ───────── */
const plural = (n, [one, few, many]) => {
  const a = n % 10, b = n % 100;
  if (a === 1 && b !== 11) return one;
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return few;
  return many;
};
function tick() {
  const now = Date.now();
  const row = document.getElementById('countRow');
  const label = document.getElementById('countLabel');
  const msg = document.getElementById('countMsg');
  if (now < EVENT.start) {
    let s = Math.floor((EVENT.start - now) / 1000);
    const v = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
    for (const k in v) {
      const n = document.querySelector(`[data-u="${k}"]`);
      const txt = k === 'd' ? String(v[k]) : String(v[k]).padStart(2, '0');
      if (n.textContent !== txt) n.textContent = txt;
      document.querySelector(`[data-l="${k}"]`).textContent = plural(v[k], L.units[k]);
    }
    return;
  }
  row.hidden = true; msg.hidden = false;
  if (now < EVENT.end) {
    label.textContent = L.duringL;
    msg.textContent = L.duringM;
  } else {
    label.textContent = L.afterL;
    msg.textContent = L.afterM;
  }
}
setInterval(tick, 1000);

/* ───────── Музыка ───────── */
const audio = document.getElementById('bgm');
const mBtn = document.getElementById('musicBtn');
var playing = false;
function setMusicUI(on) {
  playing = on;
  mBtn.classList.toggle('is-on', on);
  mBtn.setAttribute('aria-pressed', String(on));
  mBtn.setAttribute('aria-label', on ? L.musicOff : L.musicOn);
}
function playMusic() {
  audio.volume = 0;
  const p = audio.play();
  if (p && p.then) {
    p.then(() => { setMusicUI(true); gsap.to(audio, { volume: 0.55, duration: 3, ease: 'sine.out' }); })
     .catch(() => setMusicUI(false));
  }
}
function stopMusic() {
  gsap.to(audio, { volume: 0, duration: 0.6, onComplete: () => audio.pause() });
  setMusicUI(false);
}
mBtn.addEventListener('click', () => (playing ? stopMusic() : playMusic()));
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing) audio.pause();
  else if (!document.hidden && playing) audio.play().catch(() => setMusicUI(false));
});

applyLang(lang, false);

/* ───────── 3D-сцена (лениво) ───────── */
let scene3d = null;
const canvas = document.getElementById('gl');
async function init3D() {
  if (LITE) { canvas.remove(); return; }
  try {
    const { createScene } = await import('./scene3d.js');
    scene3d = createScene(canvas, { lowPower: coarse && cores <= 4 });
    scene3d.onSlow(() => { // слабое устройство — переходим в облегчённый режим
      scene3d.stop(); canvas.style.opacity = 0;
      document.documentElement.classList.add('lite');
    });
    gsap.fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 1.6, delay: 0.3 });
    if (scene3d) gsap.fromTo(scene3d.state, { intro: 0 }, { intro: 1, duration: 2.4, ease: 'expo.out', delay: 0.4 });
  } catch (e) {
    canvas.remove();
    document.documentElement.classList.add('lite');
  }
}

/* ───────── Параллакс курсора ───────── */
const depthEls = [...document.querySelectorAll('#intro [data-depth]')];
let pX = 0, pY = 0;
function onPointer(x, y) {
  pX = x; pY = y;
  if (scene3d) scene3d.setPointer(x, y);
}
if (!reduceMotion) {
  window.addEventListener('pointermove', (e) => {
    onPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  }, { passive: true });
  const setters = depthEls.map((el) => ({
    d: parseFloat(el.dataset.depth),
    x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3.out' }),
    y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3.out' }),
  }));
  gsap.ticker.add((time) => {
    if (introDone) return;
    // на телефонах — мягкий «дыхательный» дрейф вместо курсора
    const ax = coarse ? Math.sin(time * 0.35) * 0.5 : pX;
    const ay = coarse ? Math.cos(time * 0.28) * 0.35 : pY;
    if (coarse && scene3d) scene3d.setPointer(ax, ay);
    setters.forEach((s) => { s.x(-ax * 14 * s.d); s.y(-ay * 10 * s.d); });
  });
}

/* ───────── Заставка ───────── */
let introDone = false;
const intro = document.getElementById('intro');
const main = document.getElementById('main');
const q = (s) => intro.querySelector(s);

// Заголовок — по буквам
q('.intro__title').querySelectorAll('.t-line').forEach((line) => {
  line.innerHTML = [...line.textContent].map((ch) => `<span class="ch">${ch}</span>`).join('');
});

function playIntro() {
  if (reduceMotion) {
    gsap.set('.intro__veil', { autoAlpha: 0 });
    gsap.set(['.intro__photo', '.corner', '.intro__head', '.intro__card'], { autoAlpha: 1 });
    return;
  }
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.fromTo('#veilStar', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' }, 0.1)
    .to('.veil-star', { scale: 0.6, rotate: 45, autoAlpha: 0, duration: 0.9, ease: 'power2.in' }, 1.1)
    .to('.intro__veil', { autoAlpha: 0, duration: 1.2, ease: 'power2.inOut' }, 1.35)
    .fromTo('.intro__photo img', { scale: 1.32, filter: 'blur(6px) saturate(.7)' }, { scale: 1.06, filter: 'blur(0px) saturate(1)', duration: 6.5, ease: 'power2.out' }, 1.2)
    .fromTo('.corner--l', { xPercent: -60, rotateY: -50, autoAlpha: 0 }, { xPercent: 0, rotateY: 0, autoAlpha: 1, duration: 2.4 }, 2.0)
    .fromTo('.corner--r', { xPercent: 60, rotateY: 50, autoAlpha: 0 }, { xPercent: 0, rotateY: 0, autoAlpha: 1, duration: 2.4 }, 2.0)
    .fromTo('.intro__kicker', { autoAlpha: 0, letterSpacing: '0.9em' }, { autoAlpha: 1, letterSpacing: '0.42em', duration: 2.2 }, 2.1)
    .fromTo('.intro__title .ch', { yPercent: 70, autoAlpha: 0, rotateX: -70, filter: 'blur(8px)' },
      { yPercent: 0, autoAlpha: 1, rotateX: 0, filter: 'blur(0px)', duration: 1.8, stagger: 0.07 }, 2.2)
    .fromTo('.intro__head .rule-star', { scaleX: 0, autoAlpha: 0 }, { scaleX: 1, autoAlpha: 1, duration: 1.6 }, 2.9)
    .fromTo('.intro__card', { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 2 }, 2.7)
    .fromTo(['.intro__from', '.intro__names > *', '.intro__invite'], { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.6, stagger: 0.14 }, 3.0)
    .fromTo(['.intro__date', '.intro__city'], { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.4, stagger: 0.12 }, 3.5)
    .fromTo('.intro__btn', { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.4 }, 3.8);
  // мягкая «дышащая» камера после появления
  gsap.to('.intro__photo img', { scale: 1.1, duration: 14, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 7.7 });
}

function openInvitation() {
  if (introDone) return;
  playMusic(); // запуск только по действию пользователя
  const btn = document.getElementById('openBtn');
  btn.disabled = true;

  const finish = () => {
    introDone = true;
    intro.remove();
    document.body.classList.remove('is-locked');
    main.removeAttribute('aria-hidden');
    window.scrollTo(0, 0);
    initPage();
  };

  if (reduceMotion) { gsap.to(intro, { autoAlpha: 0, duration: 0.4, onComplete: finish }); gsap.set(main, { autoAlpha: 1 }); return; }

  const tl = gsap.timeline({ defaults: { ease: 'expo.inOut' }, onComplete: finish });
  tl.to('.intro__btn', { autoAlpha: 0, y: 10, duration: 0.5, ease: 'power2.in' }, 0)
    .to('.intro__head', { yPercent: -60, autoAlpha: 0, duration: 1.4 }, 0.1)
    .to('.corner--l', { xPercent: -120, rotateY: -70, autoAlpha: 0, duration: 1.5 }, 0.1)
    .to('.corner--r', { xPercent: 120, rotateY: 70, autoAlpha: 0, duration: 1.5 }, 0.1)
    .to('.intro__photo img', { scale: 1.6, filter: 'blur(10px)', duration: 1.8 }, 0.05)
    .to('.intro__card', { yPercent: -18, scale: 1.25, duration: 1.4 }, 0.2)
    .to('.intro__card .mihrab__body > *', { autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, 0.2)
    .to(intro, { autoAlpha: 0, duration: 0.9, ease: 'power2.inOut' }, 1.0)
    .fromTo(main, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.0, ease: 'power2.out' }, 1.05);
  if (scene3d) tl.to(scene3d.state, { dolly: 1, duration: 1.9, ease: 'expo.in' }, 0);
}
document.getElementById('openBtn').addEventListener('click', openInvitation);

/* ───────── Основная страница ───────── */
let lenis = null;
async function initPage() {
  if (!reduceMotion && !coarse) {
    try {
      const { default: Lenis } = await import('lenis');
      lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } catch {}
  }

  const onScroll = () => {
    if (scene3d) scene3d.setScroll(window.scrollY / innerHeight, lenis ? lenis.velocity : 0);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (reduceMotion) {
    document.querySelectorAll('.cal .is-event circle').forEach((c) => (c.style.strokeDashoffset = 0));
    return;
  }

  // Плавное появление текста
  gsap.utils.toArray('.r-up').forEach((el) => {
    gsap.from(el, { y: 36, autoAlpha: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  gsap.utils.toArray('.r-name').forEach((el, i) => {
    gsap.from(el, { yPercent: 40, autoAlpha: 0, filter: 'blur(6px)', duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  gsap.from('.invite__card .mihrab', { yPercent: 12, autoAlpha: 0, duration: 1.6, ease: 'expo.out', delay: 0.15 });

  // Раскрытие фото «аркой»
  gsap.utils.toArray('.reveal-clip').forEach((el) => {
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 0 0)' },
      { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 0 0)', duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
    const img = el.querySelector('img');
    gsap.fromTo(img, { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Многослойная глубина в блоке места
  gsap.utils.toArray('[data-speed]').forEach((el) => {
    const sp = parseFloat(el.dataset.speed);
    gsap.fromTo(el, { y: () => (1 - sp) * -160 }, {
      y: () => (1 - sp) * 160, ease: 'none',
      scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    });
  });
  gsap.utils.toArray('.arch-stack .ph').forEach((el, i) => {
    gsap.fromTo(el, { autoAlpha: 0, rotateX: 18, rotateY: i % 2 ? -14 : 14, z: -220 },
      { autoAlpha: 1, rotateX: 0, rotateY: 0, z: 0, duration: 1.8, ease: 'expo.out', delay: i * 0.12,
        scrollTrigger: { trigger: '#archStack', start: 'top 80%' } });
  });

  // Календарь: обводим дату
  gsap.fromTo('.cal .is-event circle', { strokeDashoffset: 1 }, {
    strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: '.cal', start: 'top 75%' },
  });
  gsap.from('.cal__days > span', { autoAlpha: 0, y: 8, duration: 0.6, stagger: 0.012, ease: 'power2.out', scrollTrigger: { trigger: '.cal', start: 'top 80%' } });

  // Финал
  gsap.fromTo('.finale__rosette', { rotate: -40, scale: 0.8 }, { rotate: 40, scale: 1.05, ease: 'none', scrollTrigger: { trigger: '#finale', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.r-plaque', { scale: 0.9, autoAlpha: 0, rotateX: 25, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: '.r-plaque', start: 'top 85%' } });

  // 3D-наклон фото под курсором
  if (!coarse) {
    document.querySelectorAll('.tilt').forEach((el) => {
      const rx = gsap.quickTo(el, 'rotateX', { duration: 0.8, ease: 'power3.out' });
      const ry = gsap.quickTo(el, 'rotateY', { duration: 0.8, ease: 'power3.out' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 10);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
      });
      el.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  }
  ScrollTrigger.refresh();
}

/* ───────── Старт ───────── */
window.scrollTo(0, 0);
playIntro();
// 3D подгружаем после первого кадра, чтобы не задерживать заставку
requestAnimationFrame(() => setTimeout(init3D, 120));

// Только для локальной проверки (в сборку не попадает): ?open — авто-открытие, ?scroll=N — прокрутка
if (import.meta.env.DEV && /[?&]open/.test(location.search)) {
  setTimeout(() => { openInvitation(); const m = location.search.match(/scroll=(\d+)/); if (m) setTimeout(() => window.scrollTo(0, +m[1]), 3000); }, 5000);
}

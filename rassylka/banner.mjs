// Генерирует HTML баннера 1080×1920 (Instagram Stories) и рендерит его в PNG через Chrome.
// Запуск: node rassylka/banner.mjs
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { cornerSVG, ruleSVG, girihTile, C } from '../src/ornaments.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const F = `${root}/node_modules/@fontsource`;
const fontFace = (fam, file, style = 'normal', weight = 400) => ['cyrillic-ext', 'cyrillic', 'latin']
  .map((sub) => `@font-face{font-family:${fam};font-style:${style};font-weight:${weight};src:url(file://${F}/${file.replace('SUB', sub)})}`).join('\n');

const icon = {
  cal: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
};

const html = `<!doctype html><html lang="tg"><head><meta charset="utf-8"><style>
${fontFace('Cor', 'cormorant-garamond/files/cormorant-garamond-SUB-600-normal.woff2', 'normal', 600)}
${fontFace('Cor', 'cormorant-garamond/files/cormorant-garamond-SUB-500-normal.woff2', 'normal', 500)}
${fontFace('Cor', 'cormorant-garamond/files/cormorant-garamond-SUB-500-italic.woff2', 'italic', 500)}
${fontFace('Man', 'manrope/files/manrope-SUB-600-normal.woff2', 'normal', 600)}
${fontFace('Man', 'manrope/files/manrope-SUB-400-normal.woff2', 'normal', 400)}
*{box-sizing:border-box}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:${C.ivory}}
.ph{position:absolute;left:0;right:0;top:0;height:1240px;background:url(file://${root}/public/img/hero-m-1100.webp) 50% 30%/cover}
.ph::after{content:'';position:absolute;inset:0;background:
 linear-gradient(180deg,rgba(246,239,227,.92) 0%,rgba(246,239,227,.45) 22%,rgba(246,239,227,0) 36%),
 radial-gradient(70% 40% at 30% 40%,rgba(255,232,190,.35),transparent 70%)}
.corner{position:absolute;top:0;width:300px;height:300px;filter:drop-shadow(0 18px 30px rgba(0,0,0,.28))}
.corner svg{width:100%;height:100%}
.cl{left:0}.cr{right:0}.cr svg{transform:scaleX(-1)}
.head{position:absolute;top:250px;left:0;right:0;text-align:center}
.k{font:600 24px Man;letter-spacing:.42em;color:${C.emerald};text-transform:uppercase}
.t{margin:14px 0 0;font:600 132px/0.95 Cor;white-space:nowrap;letter-spacing:.02em;background:linear-gradient(180deg,#1d5a4a,#0c3a2f 55%,#0a2f27);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 rgba(255,246,228,.7))}
.rule{width:380px;margin:18px auto 0}.rule svg{width:100%;display:block}
.card{position:absolute;left:60px;right:60px;top:760px;bottom:0;filter:drop-shadow(0 30px 50px rgba(30,24,10,.25))}
.top{display:block;width:100%;height:190px;margin-bottom:-1px}
.body{background:${C.ivory};height:calc(100% - 189px);text-align:center;padding:10px 64px 0;position:relative}
.body::before{content:'';position:absolute;inset:0 16px 0;border:2px solid ${C.gold};border-top:0;border-bottom:0}
.from{font:600 24px Man;letter-spacing:.42em;color:${C.gold};text-transform:uppercase;margin:0}
.fam{font:italic 500 100px/1 Cor;color:#123d33;margin:14px 0 0}
.amp{font:italic 500 84px/1 Cor;background:linear-gradient(100deg,#9c7740,#d9bd85 38%,#b08b50 60%,#e6cf9c 82%,#a7814a);-webkit-background-clip:text;color:transparent;display:block;margin:6px 0}
.inv{font:italic 500 46px/1.25 Cor;color:${C.emerald};margin:30px auto 0;max-width:820px}
.facts{display:grid;grid-template-columns:1fr 1fr 1fr;margin:46px 0 0}
.f{position:relative;padding:0 10px}
.f+.f::before{content:'';position:absolute;left:0;top:8%;bottom:8%;width:2px;background:linear-gradient(transparent,${C.gold},transparent)}
.f svg{width:46px;height:46px;fill:none;stroke:${C.gold};stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round;display:block;margin:0 auto 14px}
.fb{font:600 40px/1.1 Cor;color:#123d33;white-space:nowrap}
.fs{font:400 22px/1.35 Man;color:#6b6658;margin-top:8px}
.plaque{margin:60px auto 0;width:820px;padding:8px;background:linear-gradient(135deg,#9c7740,#e6cf9c 30%,#a7814a 55%,#dcc08a 80%,#9c7740);clip-path:polygon(6% 0,94% 0,100% 24%,100% 76%,94% 100%,6% 100%,0 76%,0 24%)}
.pi{clip-path:polygon(6% 0,94% 0,100% 24%,100% 76%,94% 100%,6% 100%,0 76%,0 24%);background:radial-gradient(120% 140% at 50% 0%,#17604e,${C.emerald} 45%,${C.emeraldDeep});padding:34px 40px;position:relative}
.pi::after{content:'';position:absolute;inset:0;background-image:${girihTile('#e9d7b0', 0.14)};background-size:64px}
.pk{position:relative;z-index:1;font:italic 500 36px Cor;color:${C.goldLight}}
.pt{position:relative;z-index:1;font:500 44px/1.15 Cor;color:${C.ivory};margin-top:4px}
.link{margin:50px auto 0;display:inline-block;padding:22px 44px;border-radius:999px;color:#f8f1e2;border:2px solid #c9a86c;background:radial-gradient(120% 140% at 50% 0%,#17604e,${C.emerald} 45%,${C.emeraldDeep});box-shadow:inset 0 0 0 5px ${C.emeraldDeep},inset 0 0 0 7px rgba(220,192,138,.6)}
.lk{font:600 20px Man;letter-spacing:.3em;text-transform:uppercase;color:${C.goldLight}}
.lu{font:600 30px Man;letter-spacing:.04em;margin-top:6px}
</style></head><body>
<div class="ph"></div>
<div class="corner cl">${cornerSVG()}</div><div class="corner cr">${cornerSVG()}</div>
<div class="head"><div class="k">Даъватнома</div><div class="t">ОШИ НАҲОР</div><div class="rule">${ruleSVG(C.gold)}</div></div>
<div class="card">
 <svg class="top" viewBox="0 0 400 120" preserveAspectRatio="none">
  <path fill="${C.ivory}" d="M0 120V96A26 26 0 0 1 52 84A30 30 0 0 1 108 64A34 34 0 0 1 162 40C180 34 192 20 200 0C208 20 220 34 238 40A34 34 0 0 1 292 64A30 30 0 0 1 348 84A26 26 0 0 1 400 96V120Z"/>
  <path fill="none" stroke="${C.gold}" stroke-width="2" vector-effect="non-scaling-stroke" d="M10 120V104A24 24 0 0 1 58 93A28 28 0 0 1 112 74A32 32 0 0 1 164 51C181 45 192 32 200 14C208 32 219 45 236 51A32 32 0 0 1 288 74A28 28 0 0 1 342 93A24 24 0 0 1 390 104V120"/>
 </svg>
 <div class="body">
  <p class="from">Оилаҳои</p>
  <p class="fam">Алиакбаровҳо<span class="amp">&amp;</span>Ҳикматовҳо</p>
  <p class="inv">бо камоли хурсандӣ Шуморо ба оши&nbsp;наҳори анъанавӣ даъват менамоянд</p>
  <div class="facts">
   <div class="f">${icon.cal}<div class="fb">13 декабри</div><div class="fs">соли 2026<br>якшанбе</div></div>
   <div class="f">${icon.clock}<div class="fb">08:00–10:00</div><div class="fs">соати<br>Душанбе</div></div>
   <div class="f">${icon.pin}<div class="fb">Кохи Наврӯз</div><div class="fs">чойхонаи миллӣ<br>ш. Душанбе</div></div>
  </div>
  <div class="link"><div class="lk">Даъватнома ва харита</div><div class="lu">kebato14.github.io/oshi-nahor/tj</div></div>
 </div>
</div>
</body></html>`;

const htmlPath = path.join(here, 'banner-tj.html');
writeFileSync(htmlPath, html);
const png = path.join(here, 'banner-tj.png');
execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', '--window-size=1080,1920',
  '--virtual-time-budget=4000', `--screenshot=${png}`, `file://${htmlPath}`,
], { stdio: 'ignore' });
console.log('ok', png);

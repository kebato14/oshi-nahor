// После сборки: создаёт dist/tj/index.html — таджикская версия с отдельной обложкой ссылки
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const src = readFileSync('dist/index.html', 'utf8');
let h = src
  .replace('<html lang="ru">', '<html lang="tg">')
  .replace(/(src|href|srcset)="\.\//g, '$1="../')
  .replace(/, \.\/img\//g, ', ../img/')
  .replace(/<title>[^<]*<\/title>/, '<title>Оши наҳор · оилаҳои Алиакбаровҳо ва Ҳикматовҳо</title>')
  .replace(/<meta name="description" content="[^"]*"/, '<meta name="description" content="Оилаҳои Алиакбаровҳо ва Ҳикматовҳо Шуморо ба оши наҳори анъанавӣ даъват менамоянд. 13 декабри 2026, 08:00–10:00. Чойхонаи миллии «Кохи Наврӯз», Душанбе."')
  .replace(/<meta property="og:locale" content="[^"]*"/, '<meta property="og:locale" content="tg_TJ"')
  .replace(/<meta property="og:title" content="[^"]*"/, '<meta property="og:title" content="Оши наҳор · оилаҳои Алиакбаровҳо ва Ҳикматовҳо"')
  .replace(/<meta property="og:description" content="[^"]*"/, '<meta property="og:description" content="13 декабри 2026 · 08:00–10:00 · «Кохи Наврӯз», Душанбе. Шуморо ба оши наҳор даъват менамоем."')
  .replace(/(<meta property="og:url" content="[^"]*)"/, '$1tj/"')
  .replace(/og\.jpg"/g, 'og-tj.jpg"')
  .replace(/<meta property="og:image:alt" content="[^"]*"/, '<meta property="og:image:alt" content="Оши наҳор — оилаҳои Алиакбаровҳо ва Ҳикматовҳо, 13 декабри 2026, Кохи Наврӯз"')
  .replace('<script>', "<script>window.__LANG='tj';");
mkdirSync('dist/tj', { recursive: true });
writeFileSync('dist/tj/index.html', h);
console.log('dist/tj/index.html ok');

// One app. Localized metadata and relative asset paths preserve existing links.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const output = fileURLToPath(new URL('../link/', import.meta.url))
const base = 'https://seal-lab-ai.github.io/sealgrowth/'
function save(path, contents) {
  const name = resolve(output, path)
  mkdirSync(dirname(name), { recursive: true })
  writeFileSync(name, contents.trim() + '\n')
}
const icons = {
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M6 6l12 12M6 18L18 6"/>',
  target: '<circle cx="12" cy="12" r="8.75"/><circle cx="12" cy="12" r="4.5"/><circle fill="currentColor" stroke="none" cx="12" cy="12" r="1.8"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  right: '<path d="M4 12h16M14 6l6 6-6 6"/>',
  previous: '<path d="m15 6-6 6 6 6"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
  jump: '<path d="M5 19 19 5M5 5h14v14"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M4 16H3V5a2 2 0 0 1 2-2h11v1"/>'
}
function icon(key) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`
}
function home(zh) {
  const t = (en,cn) => zh ? cn : en
  const root = zh ? '../' : './'
  const path = zh ? 'zh/' : ''
  const title = t('Link · Worldline simulator — SEAL LAB','Link · 世界线模拟器 — SEAL LAB')
  const summary = t('Explore local partners and resources across six cities, add a district to your worldlines and compare the steps toward your goal.', '从六座城市的重点区寻找本地伙伴与资源，把选中的区加入世界线，比较实现目标的不同路线。')
  return `<!doctype html>
<html lang="${zh ? 'zh-CN' : 'en'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#ffffff">
  <meta name="color-scheme" content="light">
  <title>${title}</title>
  <meta name="description" content="${summary}">
  <link rel="canonical" href="${base + path}">
  <link rel="alternate" hreflang="zh-CN" href="${base}zh/">
  <link rel="alternate" hreflang="en" href="${base}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${summary}">
  <meta property="og:url" content="${base + path}">
  <meta property="og:image" content="${base}assets/share${zh?'-zh':''}.png?v=4">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${root}assets/seal.png">
  <link rel="stylesheet" href="${root}assets/link.css?v=4">
  <script type="module" src="${root}assets/link.mjs?v=4"></script>
</head>
<body>
  <header>
    <div class="top wrap">
      <div class="brand"><img src="${root}assets/seal.png" alt="" width="38" height="38">SEAL LAB <i>/</i> Link</div>
      <nav id="nav" aria-label="${t('Views','视图')}"></nav>
      <div class="tools">
        <a id="language" href="${zh?'../':'./zh/'}" hreflang="${zh?'en':'zh-CN'}">${t('中文','EN')}</a>
        <button class="solid" data-act="goal">${icon('plus')}${t('New goal','新建目标')}</button>
      </div>
    </div>
  </header>
  <main class="wrap">
    <noscript>${t('Enable JavaScript for the interactive map.','请启用 JavaScript 使用互动地图。')}</noscript>
    <div id="mast"></div>
    <div id="work">
      <section id="desk">
        <div id="bar"></div>
        <div id="stage">
          <div id="surface" tabindex="0" role="group" aria-label="${t('Drag to pan, use + or − to zoom','拖动平移，按加减号缩放')}">
            <canvas aria-hidden="true"></canvas><div id="nodes"></div>
          </div>
          <div id="zoom"></div>
          <div id="legend"></div>
          <div id="region" hidden></div>
        </div>
        <div id="panel" hidden></div>
        <div id="strip"></div>
      </section>
      <aside id="play"></aside>
    </div>
    <footer id="foot"></footer>
  </main>
  <div id="toast" role="status" aria-live="polite" hidden></div>
  <dialog id="modal" aria-labelledby="heading"></dialog>
  <dialog id="invite" aria-labelledby="invite-heading">
    <form method="dialog"><button class="close" aria-label="${t('Close','关闭')}">${icon('close')}</button></form>
    <p class="eyebrow">SEAL LAB · Link</p>
    <h2 id="invite-heading"></h2>
    <form id="edit">
      <label class="field">${t('What would you like to do together?', '想一起做什么？')}<textarea rows="2" id="ask" required maxlength="160"></textarea></label>
      <label class="field">${t('What can you bring?', '你能带来什么？')}<textarea rows="2" id="offer" maxlength="120" required></textarea></label>
      <label class="field">${t('When and where', '时间和地点')}<input id="meet" required maxlength="80" placeholder="${t('e.g. Saturday afternoon, Nanshan','例如，周六下午，深圳南山')}"></label>
      <p class="hint">${t('Anyone with the link can read these details. Leave out private addresses and contact information.','看到链接的人都能读到这些内容。请省略私人住址和联系方式。')}</p>
      <button type="submit" class="primary wide">${t('Preview invite','预览邀约')}${icon('right')}</button>
    </form>
    <section id="preview" hidden>
      <div id="letter"></div>
      <p id="prompt" class="hint"></p>
      <label id="share-field" class="field">${t('Invitation link','邀约链接')}<input id="invite-url" readonly></label>
      <label id="reply-field" class="field" hidden>${t('Your reply','你的回复')}<textarea id="reply" rows="3" maxlength="350"></textarea></label>
      <div class="actions">
        <button class="secondary" id="change"></button>
        <button class="primary" id="copy">${icon('copy')}<span></span></button>
      </div>
      <p id="feedback" role="status"></p>
    </section>
  </dialog>
</body>
</html>`
}

save('index.html', home(false))
save('zh/index.html', home(true))
for (const path of ['lab/index.html','advisory.html','method.html','review.html','open/index.html','open/review-offline.html','zh/advisory.html','link/index.html','zh/link/index.html']) {
  const zh = path.startsWith('zh/') || path === 'lab/index.html'
  const prefix = '../'.repeat(path.split('/').length - 1) || './'
  const dest = prefix + (zh ? 'zh/' : '')
  save(path,`<!doctype html>
<html lang="${zh ? 'zh-CN' : 'en'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="theme-color" content="#ffffff">
  <meta name="robots" content="noindex,follow">
  <link rel="canonical" href="${base}${zh ? 'zh/' : ''}">
  <link rel="icon" href="${prefix}assets/seal.png">
  <noscript><meta http-equiv="refresh" content="0;url=${dest}"></noscript>
  <title>Link — SEAL LAB</title>
  <script src="${prefix}assets/entry.js" defer></script>
</head>
<body><a rel="home" href="${dest}">SEAL LAB · Link</a></body>
</html>`)
}

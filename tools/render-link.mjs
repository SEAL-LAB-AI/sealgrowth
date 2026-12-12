// Generate the two static home pages and preserve existing public entry URLs.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const output = fileURLToPath(new URL('../link/', import.meta.url))
const base = 'https://openclaw-d.github.io/sealgrowth/'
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
  const title = t('Link — SEAL Lab', 'Link 意图连接网络 — SEAL Lab')
  const summary = t('Choose a task and a city. See who can help, what you can offer back and how to invite someone to meet.', '选一件要做的事和见面城市，看看谁愿意帮忙、自己能回馈什么，再写一份可以转发的邀约。')
  const steps = [
    ['tree', 'Pick one task', '把目标拆成一步', '“Build a device” is a goal. Testing whether a board can recognise a sound offline is a task someone can join.', '做一台设备是目标。拿一块板子试试能否离线识别声音，别人就知道可以怎样参与。', 'Goal tree','目标树'],
    ['sphere', 'Find a willing partner', '看对方愿意做什么', 'A link appears when someone in the meeting city offers the help you chose. A shared interest alone is not enough.', '对方愿意在同城见面，还明确愿意做你选的这件事，图上才会连线。共同兴趣只帮助排序。','Connection map','连接球'],
    ['inbox', 'Agree on a result', '把交换写进邀约', 'Suggest a time and say what each person will bring. After you meet, record what worked and what still needs testing.', '说清时间和双方各带什么。对方同意后再约见面，见过之后把结果和待验证的问题记下来。','Invitations','邀约']
  ]
  const lab = [
    ['world','Timeline','世界线','Compare paths to one goal','比较达成目标的几条路线'],
    ['tree','Goal tree','目标树','Break a goal into actions','把目标拆成可执行的行动'],
    ['graph','Preferences','六维图','Set interests and boundaries','选择话题与见面意愿'],
    ['sphere','Connection map','连接球','Explore both sides of a match','看一条连接的双方供需'],
    ['inbox','Invitations','邀约','Try both sides of a meeting','切换双方视角，模拟约见'],
    ['me','Profile','我的名片','Edit what you need and offer','写下可以提供和需要的帮助']
  ]
  const link = (tab) => `${root}lab/?tab=${tab}&amp;lang=${t('en','zh')}`
  return `<!doctype html>
<html lang="${t('en','zh-CN')}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f9faf8">
  <meta name="description" content="${summary}">
  <title>${title}</title>
  <link rel="canonical" href="${base}${path}">
  <link rel="alternate" hreflang="en" href="${base}">
  <link rel="alternate" hreflang="zh-CN" href="${base}zh/">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${summary}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${base}${path}">
  <meta property="og:image" content="${base}assets/${t('share.png','share-zh.png')}">
  <meta property="og:image:alt" content="${t('SEAL Lab Link network with four fictional profiles','SEAL Lab Link 连接图与四张示例名片')}">
  <link rel="icon" type="image/png" href="${root}assets/seal.png">
  <link rel="stylesheet" href="${root}assets/link.css">
  <script type="module" src="${root}assets/link.mjs"></script>
</head>
<body>
  <a class="skip" href="#network">${t('Skip to the network','直接进入连接图')}</a>
  <header class="mast" id="top">
    <div class="wrap toolbar">
      <a class="wordmark" href="./" aria-label="SEAL Lab"><img src="${root}assets/seal.png" width="47" height="47" alt="">SEAL Lab</a>
      <nav aria-label="${t('Explore Link','主要导航')}">
        <a href="#network">${t('Network','连接网络')}</a>
        <a href="#how">${t('How it works','连接原理')}</a>
        <a href="#playground">${t('Playground','原型体验')}</a>
      </nav>
      <div class="tools">
        <a id="language" href="${t('zh/','../')}" lang="${t('zh-CN','en')}">${icon('globe')}${t('中文','EN')}</a>
        <button type="button" class="primary new-invite" data-compose>${icon('plus')}${t('Create invite','创建邀约')}</button>
      </div>
    </div>
  </header>
  <main>
    <div class="wrap hero" id="network">
      <div class="intro">
        <h1>Link<span>.</span></h1>
        <p>${t('Find someone to build with.', '找到能和你一起做事的人。')}</p>
        <div class="filters">
          <label>${icon('target')}<select id="task" aria-label="${t('Choose your next task','选择下一步行动')}"></select>${icon('down')}</label>
          <label>${icon('pin')}<select id="city" aria-label="${t('Meeting city','见面城市')}"></select>${icon('down')}</label>
        </div>
        <noscript><p>${summary}</p><p>${t('Enable JavaScript to try the map.','启用 JavaScript 体验连接图。')}</p></noscript>
      </div>
      <figure class="map" aria-label="${t('Interactive network with fictional people','虚构人物交互连接图')}">
        <div class="visual">
          <canvas aria-hidden="true" id="fibres"></canvas>
          <canvas aria-hidden="true" id="paths"></canvas>
          <div id="people"></div>
          <button class="origin" aria-label="${t('See your example profile','查看我的示例名片')}">${t('You','我')}</button>
        </div>
        <figcaption><span class="legend yes">${t('Can help','愿意帮这一步')}</span><span class="legend">${t('Other profiles','其他名片')}</span><span class="example">${t('Fictional profiles','虚构名片演示')}</span></figcaption>
      </figure>
      <section class="result" aria-label="${t('Connection details','连接详情')}">
        <div class="row summary">
          <span id="count"></span>
          <div class="arrows">
            <button id="previous" aria-label="${t('Previous match','上一位匹配者')}">${icon('previous')}</button>
            <button id="next" aria-label="${t('Next match','下一位匹配者')}">${icon('next')}</button>
          </div>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <div class="profile"><strong id="who"></strong><span id="where"></span></div>
          <dl id="exchange"></dl>
        </div>
        <button id="explain" class="text-button"></button>
      </section>
    </div>
    <section id="how" class="block">
      <div class="wrap">
        <h2>${t('How a link forms', '一条连接是怎样产生的？')}</h2>
        <div class="steps">${steps.map(([tab,en,cn,copy,zhCopy,action,zhAction]) => `
          <article>
            <h3>${t(en,cn)}</h3><p>${t(copy,zhCopy)}</p>
            <a class="text-button" href="${link(tab)}" data-tab="${tab}">${t(action,zhAction)}${icon('jump')}</a>
          </article>`).join('')}
        </div>
      </div>
    </section>
    <section id="playground" class="block wrap playground">
      <div>
        <h2>${t('Link playground','体验完整原型')}</h2>
        <p>${t('Explore the original Super Intent Link prototype in Chinese. Switch roles, try an invitation and trace what happens after a meeting. The simulation stays in this browser.','在 Super Intent Link 原型里切换双方视角，从目标推演到发出邀约，再到记录见面的结果。模拟操作保存在当前浏览器。')}</p>
      </div>
      <div class="lab-pages">${lab.map(([tab,en,cn,copy,zhCopy])=>`
        <a href="${link(tab)}" data-tab="${tab}"><strong>${t(en,cn)}</strong><span>${t(copy,zhCopy)}</span>${icon('jump')}</a>`).join('')}
      </div>
    </section>
  </main>
  <footer><div class="wrap"><a class="wordmark" href="#top">SEAL Lab</a><p>${t('AI, hardware and human collaboration in Shenzhen.','在深圳，探索 AI、硬件与人与人之间的协作。')}</p><a href="#top">${t('Back to top ↑','回到顶部 ↑')}</a></div></footer>

  <dialog id="details" aria-labelledby="detail-title">
    <form method="dialog"><button class="close" aria-label="${t('Close','关闭')}">${icon('close')}</button></form>
    <p class="eyebrow">${t('Example connection','示例连接')}</p>
    <h2 id="detail-title"></h2>
    <div id="rationale"></div>
    <button class="primary wide" data-compose>${t('Draft an invite','起草一份邀约')}${icon('right')}</button>
  </dialog>
  <dialog id="profile" aria-labelledby="profile-heading">
    <form method="dialog"><button class="close" aria-label="${t('Close','关闭')}">${icon('close')}</button></form>
    <p class="eyebrow">${t('Your example profile','我的示例名片')}</p>
    <h2 id="profile-heading">${t('He · Prototype builder','小禾 · 原型开发')}</h2>
    <div class="note">
      <b>${t('What you bring','你能提供什么')}</b>
      <p>${t('You can build a prototype or try someone else’s device and give feedback.','你可以和别人一起搭建原型，也愿意试用别人的设备，给出反馈。')}</p>
    </div>
    <p class="hint">${t('The blue lines follow your selected task. If someone also needs what you offer, the map shows the exchange. Edit a practice profile in the Chinese playground to try different offers.','蓝线指向愿意帮你完成当前行动的人。如果对方恰好需要你的帮助，左侧还会显示你能回馈什么。进入原型后可以试着修改名片。')}</p>
    <a class="primary wide" href="${link('me')}" data-tab="me">${t('Try the profile editor','体验编辑名片')}${icon('right')}</a>
  </dialog>

  <dialog id="invite" aria-labelledby="invite-heading">
    <form method="dialog"><button class="close" aria-label="${t('Close','关闭')}">${icon('close')}</button></form>
    <p class="eyebrow">SEAL Lab · Link</p>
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
for (const path of ['advisory.html','method.html','review.html','open/index.html','open/review-offline.html','zh/advisory.html','link/index.html','zh/link/index.html']) {
  const zh = path.startsWith('zh/')
  const prefix = '../'.repeat(path.split('/').length - 1) || './'
  const dest = prefix + (zh ? 'zh/' : '')
  save(path,`<!doctype html>
<html lang="${zh ? 'zh-CN' : 'en'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,follow">
  <link rel="canonical" href="${base}${zh ? 'zh/' : ''}">
  <link rel="icon" href="${prefix}assets/seal.png">
  <noscript><meta http-equiv="refresh" content="0;url=${dest}"></noscript>
  <title>Link — SEAL Lab</title>
  <script src="${prefix}assets/entry.js" defer></script>
</head>
<body><a rel="home" href="${dest}">SEAL Lab · Link</a></body>
</html>`)
}

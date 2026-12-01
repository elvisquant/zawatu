/**
 * Renders the social sharing images (public/og-image.png, og-image-fr.png).
 * Optional tooling: npm i -D puppeteer-core, then
 *   CHROME_PATH=/path/to/chrome node scripts/og-image.mjs
 */
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer-core'
const WEB = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '')
const logo = fs.readFileSync(`${WEB}/src/components/Logo.tsx`, 'utf8')
const SYMBOL = /const SYMBOL =\s*'([^']+)'/.exec(logo)[1]
const WORDMARK = /const WORDMARK =\s*'([^']+)'/.exec(logo)[1]
const font = fs.readFileSync(`${WEB}/node_modules/@fontsource-variable/urbanist/files/urbanist-latin-wght-normal.woff2`).toString('base64')
const inter = fs.readFileSync(`${WEB}/node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2`).toString('base64')
const COPY = {
  en: { lines: ['Clear architecture.', 'Dependable data.'], accent: 'Systems that work.', sub: 'Systems architecture · Data platforms · The ZAF library', tag: 'Engineering consulting · Burundi', kicker: 'ZAF LIBRARY', books: 'Books I–VIII' },
  fr: { lines: ['Architecture claire.', 'Données fiables.'], accent: 'Systèmes utiles.', sub: 'Architecture des systèmes · Données · La bibliothèque ZAF', tag: 'Conseil en ingénierie · Burundi', kicker: 'BIBLIOTHÈQUE ZAF', books: 'Livres I–VIII' },
}
const cells = [15, 15, 15, 12, 12, 12, 12, 12].map((n, r) => `<div class="row">${Array.from({ length: n }, (_, i) => `<i class="${r === 0 && i < 4 ? 'on' : ''}"></i>`).join('')}</div>`).join('')
const html = (c) => `<!doctype html><html><head><style>
@font-face{font-family:U;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}
@font-face{font-family:I;src:url(data:font/woff2;base64,${inter}) format('woff2');font-weight:100 900}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;font-family:I;background:#fafaf8;position:relative}
.band{position:absolute;left:0;right:0;top:-120px;height:640px;transform:skewY(-9deg);transform-origin:0 0;
background:radial-gradient(40% 55% at 70% 30%,#a9c47f,transparent 70%),radial-gradient(35% 50% at 92% 55%,#ffb27a,transparent 70%),radial-gradient(45% 60% at 50% 75%,#76885b,transparent 70%),linear-gradient(115deg,#e9efd9,#a9c47f 50%,#ffb27a);
-webkit-mask-image:linear-gradient(100deg,rgba(0,0,0,.18) 0%,rgba(0,0,0,.45) 35%,#000 62%)}
.copy{position:absolute;left:72px;top:64px;width:640px}
.logo{color:#1a1a18;height:40px}
h1{font-family:U;font-weight:700;font-size:70px;line-height:1.04;letter-spacing:-.03em;color:#1a1a18;margin-top:58px}
h1 em{font-style:normal;color:#627254;display:block}
p.sub{margin-top:26px;font-size:24px;color:#3d3d3a}
.foot{position:absolute;left:72px;bottom:54px;display:flex;gap:14px;align-items:center;font-size:20px;color:#5a5a5a}
.foot b{color:#1a1a18;font-weight:600}
.card{position:absolute;right:64px;top:150px;width:380px;background:#fff;border-radius:16px;box-shadow:0 50px 100px -20px rgba(40,45,35,.35),0 30px 60px -30px rgba(0,0,0,.35);overflow:hidden}
.bar{display:flex;gap:7px;align-items:center;padding:12px 16px;background:#f6f6f3;border-bottom:1px solid #ececea}
.bar i{width:10px;height:10px;border-radius:50%;background:#dddddb}
.bar span{flex:1;margin-left:10px;background:#fff;border:1px solid #ececea;border-radius:6px;text-align:center;font:13px monospace;color:#7d7d7a;padding:3px}
.in{padding:22px}
.k{font:600 13px monospace;color:#627254;letter-spacing:.04em}
.t{font-family:U;font-weight:700;font-size:24px;color:#2a2a2a;margin:6px 0 16px}
.row{display:grid;grid-template-columns:repeat(15,1fr);gap:4px;margin-bottom:5px}
.row i{height:16px;border-radius:3px;background:#f1f3ec;border:1px solid #e3e6dc}
.row i.on{background:#76885b;border-color:#627254}
</style></head><body>
<div class="band"></div>
<div class="copy">
<svg class="logo" viewBox="0 0 406.76 84" height="40"><g fill="currentColor"><path transform="translate(4 5) scale(.17)" d="${SYMBOL}"/><path transform="translate(100 66) scale(0.037275064267352186 -0.037275064267352186)" d="${WORDMARK}"/></g></svg>
<h1>${c.lines.join('<br>')}<em>${c.accent}</em></h1>
<p class="sub">${c.sub}</p>
</div>
<div class="foot"><b>zawatu.com</b><span>·</span><span>${c.tag}</span></div>
<div class="card"><div class="bar"><i></i><i></i><i></i><span>zawatu.com/zaf</span></div><div class="in"><div class="k">${c.kicker}</div><div class="t">${c.books}</div>${cells}</div></div>
</body></html>`
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] })
const page = await browser.newPage()
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 })
for (const [lang, file] of [['en', 'og-image.png'], ['fr', 'og-image-fr.png']]) {
  await page.setContent(html(COPY[lang]), { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  const buf = await page.screenshot({ type: 'png' })
  fs.writeFileSync(`${WEB}/public/${file}`, buf)
  console.log(file, buf.length, 'bytes')
}
await browser.close()

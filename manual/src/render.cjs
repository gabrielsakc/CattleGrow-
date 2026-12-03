// Renders manual.html to PDF with Playwright (Chromium). Two passes: the first PDF is
// scanned (pdftotext) for each chapter opener's "CAPÍTULO NN" to get its page; build.py
// then writes those numbers into the table of contents and the PDF is rendered again.
const { chromium } = require('/home/user/marketing-platform/node_modules/playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const DIR = __dirname;
const OUT = process.argv[2] || path.join(DIR, '..', 'Manual-de-uso-JAGU.pdf');

async function render(file) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + path.join(DIR, 'manual.html'), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  await page.pdf({ path: file, format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: false, tagged: true, outline: true });
  await browser.close();
}
function chapterPages(file) {
  const txt = execFileSync('pdftotext', ['-layout', file, '-'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const pages = txt.split('\f');
  const map = {};
  pages.forEach((p, i) => { for (const m of p.matchAll(/CAPÍTULO (\d\d)/g)) if (!map[m[1]]) map[m[1]] = String(i + 1); });
  return { map, count: pages.filter((p) => p.trim()).length };
}
(async () => {
  const tmp = path.join(DIR, '.pass1.pdf');
  execFileSync('python3', [path.join(DIR, 'build.py')], { stdio: 'inherit' });
  await render(tmp);
  const { map } = chapterPages(tmp);
  fs.writeFileSync(path.join(DIR, 'toc-pages.json'), JSON.stringify(map, null, 1));
  execFileSync('python3', [path.join(DIR, 'build.py')], { stdio: 'inherit' });
  await render(OUT);
  const again = chapterPages(OUT).map;
  const drift = Object.keys(map).filter((k) => map[k] !== again[k]);
  fs.unlinkSync(tmp);
  console.log('chapters at pages', JSON.stringify(again), drift.length ? 'DRIFT: ' + drift : 'toc stable');
})();

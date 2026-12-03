const { chromium } = require('/home/user/marketing-platform/node_modules/playwright');
const fs = require('fs');
const BASE = 'http://localhost:3555';
const SHOTS = '/home/user/CattleGrow-/manual/src/shots';
const STATE = __dirname + '/state.json';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
async function open(fresh = false) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, userAgent: UA, locale: 'es-ES', timezoneId: 'Europe/Madrid', ...(fresh || !fs.existsSync(STATE) ? {} : { storageState: STATE }) });
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  const save = () => ctx.storageState({ path: STATE });
  const shot = async (name, opts = {}) => {
    await page.waitForTimeout(opts.wait ?? 500);
    if (opts.full) {
      const h = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight, ...[...document.querySelectorAll('main, main *')].slice(0, 1).map(e => e.scrollHeight + e.getBoundingClientRect().top)));
      await page.setViewportSize({ width: 1440, height: Math.min(Math.max(900, h), opts.max ?? 2600) });
      await page.waitForTimeout(400);
    }
    if (opts.el) await page.locator(opts.el).first().screenshot({ path: `${SHOTS}/${name}.png` });
    else await page.screenshot({ path: `${SHOTS}/${name}.png`, ...(opts.clip ? { clip: opts.clip } : {}) });
    if (opts.full) await page.setViewportSize({ width: 1440, height: 900 });
    console.log('shot', name);
  };
  const dshot = async (name) => {
    await page.waitForTimeout(600);
    await page.addStyleTag({ content: 'dialog[open] .max-h-\\[75vh\\]{max-height:none!important;overflow:visible!important}' });
    const h = await page.evaluate(() => document.querySelector('dialog[open]').scrollHeight);
    await page.setViewportSize({ width: 1440, height: Math.min(Math.max(900, h + 80), 3000) });
    await page.waitForTimeout(400);
    await page.locator('dialog[open]').screenshot({ path: `${SHOTS}/${name}.png` });
    await page.setViewportSize({ width: 1440, height: 900 });
    console.log('dshot', name);
  };
  const op = (name, input = {}) => page.evaluate(async ([n, i]) => { const r = await fetch('/api/ops/' + n, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(i) }); return r.json(); }, [name, input]);
  const go = async (p) => { await page.goto(BASE + p); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(600); };
  return { browser, ctx, page, save, shot, dshot, op, go };
}
module.exports = { open, BASE };

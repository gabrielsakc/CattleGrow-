const { open } = require('./lib.cjs');
const SH = '/home/user/CattleGrow-/manual/src/shots/';
(async () => {
  const { browser, page } = await open();
  await page.goto('http://localhost:3556/app/hunt'); await page.waitForLoadState('networkidle'); await page.waitForTimeout(1500);
  console.log(page.url());
  await page.screenshot({ path: SH + '74-hunt-needs-setup.png' });
  await browser.close();
})();

const { open } = require('./lib.cjs');
(async () => {
  const { browser, page, save, shot, go } = await open(true);
  await go('/signup?lang=es');
  console.log('url', page.url());
  await save();
  await shot('01-onboarding-web');
  console.log((await page.locator('body').innerText()).slice(0, 1500));
  await browser.close();
})();

const { open } = require('./lib.cjs');
(async () => {
  const { browser, page, save, shot, go } = await open();
  await go('/app/hunt');
  const ta = page.getByLabel('¿A quién quieres encontrar?');
  await ta.fill('cafeterías y hoteles a 5 km de Valencia que sirvan desayunos con pan artesano');
  await shot('41-hunt-composer');
  await page.getByRole('button', { name: 'Preparar los criterios' }).click();
  await page.waitForURL(/\/app\/hunt\/[0-9a-f-]{36}/, { timeout: 60000 });
  await page.waitForTimeout(2000);
  console.log(page.url());
  await save();
  await shot('42-hunt-criteria', { full: true, max: 3000 });
  console.log((await page.locator('main').innerText()).slice(0, 3000));
  await browser.close();
})();

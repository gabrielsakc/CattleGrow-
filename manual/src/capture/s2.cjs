const { open } = require('./lib.cjs');
(async () => {
  const { browser, page, save, shot, go } = await open();
  await go('/app/onboarding');
  await page.getByLabel('Nombre de la marca (opcional)').fill('Panadería Candela');
  await page.getByLabel('Idioma del contenido').selectOption({ label: 'Español (España)' });
  await shot('02-onboarding-filled');
  await page.getByRole('button', { name: 'No tengo web: configurar a mano' }).click();
  await page.waitForTimeout(2500);
  console.log('url', page.url());
  await shot('03-onboarding-review', { full: true });
  console.log((await page.locator('main').innerText()).slice(0, 3000));
  await save();
  await browser.close();
})();

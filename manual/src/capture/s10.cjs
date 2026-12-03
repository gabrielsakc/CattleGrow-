const { open } = require('./lib.cjs');
const HUNT = process.argv[2];
const SH = '/home/user/CattleGrow-/manual/src/shots/';
(async () => {
  const { browser, page, save, shot, go } = await open();
  await go('/app/hunt/' + HUNT);
  await page.getByRole('button', { name: 'Abrir Café Alborada' }).click();
  await page.waitForTimeout(2000);
  await shot('47-hunt-drawer-view');
  const h = await page.evaluate(() => document.querySelector('dialog[open] .flex-1').scrollHeight + 90);
  await page.setViewportSize({ width: 1440, height: h });
  await page.waitForTimeout(600);
  await page.locator('dialog[open]').screenshot({ path: SH + '48-hunt-drawer-full.png' });
  console.log((await page.locator('dialog[open]').innerText()).slice(0, 4000));
  // status + note
  await page.locator('dialog[open]').getByRole('radio', { name: 'Contactada' }).click();
  await page.waitForTimeout(800);
  await page.locator('dialog[open]').getByLabel('Añadir una nota').fill('Llamar el martes a media mañana. Le interesa probar la hogaza.');
  await page.locator('dialog[open]').getByRole('button', { name: 'Añadir nota' }).click();
  await page.waitForTimeout(1000);
  await page.locator('dialog[open]').getByRole('button', { name: 'Añadir a contactos de Email' }).click().catch(e => console.log('add', e.message.slice(0, 80)));
  await page.waitForTimeout(1500);
  const h2 = await page.evaluate(() => document.querySelector('dialog[open] .flex-1').scrollHeight + 90);
  await page.setViewportSize({ width: 1440, height: h2 });
  await page.waitForTimeout(600);
  await page.locator('dialog[open]').screenshot({ path: SH + '49-hunt-drawer-after.png' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(800);
  // bulk add
  await page.getByLabel('Seleccionar todas las visibles').check();
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Añadir a contactos de Email' }).click();
  await page.waitForTimeout(800);
  await shot('50-hunt-bulk-add');
  const dlg = page.locator('dialog[open]');
  if (await dlg.count()) { await dlg.screenshot({ path: SH + '50b-hunt-bulk-dialog.png' }); await dlg.getByRole('button', { name: 'Añadir como prospectos' }).click(); }
  else await page.getByRole('button', { name: 'Añadir como prospectos' }).click();
  await page.waitForTimeout(2000);
  await shot('51-hunt-bulk-added');
  await save();
  await browser.close();
})();

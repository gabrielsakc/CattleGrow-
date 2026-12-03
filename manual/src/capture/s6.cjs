const { open } = require('./lib.cjs');
(async () => {
  const { browser, page, save, shot, dshot, go } = await open();
  await go('/app/library');
  await page.waitForTimeout(1500);
  
  // open first image asset
  const btns = page.getByRole('button', { name: /^Abrir / });
  console.log('assets', await btns.count());
  for (let i = 0; i < await btns.count(); i++) console.log(i, await btns.nth(i).getAttribute('aria-label'));
  const img = page.getByRole('button', { name: /^Abrir Descubre Hogaza/ }).first();
  await img.click();
  await page.waitForTimeout(1500);
  await shot('18-library-asset');
  const dlg = page.locator('dialog[open]');
  await dshot('18b-library-asset-dialog');
  await page.locator('#edit-instr').fill('titular: Reserva tu hogaza del sábado');
  await dlg.getByRole('button', { name: 'Vista previa' }).click();
  await page.waitForTimeout(1500);
  await dshot('19-library-edit-preview');
  await dlg.getByRole('button', { name: /Crear versión/ }).click();
  await page.waitForTimeout(8000);
  await dshot('20-library-new-version');
  await dlg.getByRole('button', { name: 'Aprobar' }).click().catch(e => console.log('approve', e.message.slice(0, 80)));
  await page.waitForTimeout(1500);
  await dshot('21-library-approved');
  console.log((await dlg.innerText()).slice(0, 1500));
  await save();
  await browser.close();
})();

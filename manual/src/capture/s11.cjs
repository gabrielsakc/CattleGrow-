const { open } = require('./lib.cjs');
const SH = '/home/user/CattleGrow-/manual/src/shots/';
(async () => {
  const { browser, page, save, shot, dshot, go } = await open();
  const step = async (name, fn) => { try { await fn(); } catch (e) { console.log('FAIL', name, e.message.split('\n')[0].slice(0, 160)); await page.keyboard.press('Escape').catch(() => {}); } };
  await step('calendar', async () => {
    await go('/app/calendar');
    await page.getByRole('button', { name: /^instagram: Producto: Harinas/ }).first().click();
    await page.waitForTimeout(1200);
    await dshot('52-calendar-item');
    const d = page.locator('dialog[open]');
    await d.getByRole('button', { name: /Crear este contenido/ }).click();
    await page.waitForTimeout(600);
    await dshot('53-calendar-item-confirm');
    await d.getByRole('group', { name: 'Confirmar gasto de créditos' }).getByRole('button', { name: 'Confirmar' }).click();
    await page.waitForTimeout(8000);
    await dshot('54-calendar-item-created');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);
    await page.getByRole('button', { name: 'Añadir pieza el 18' }).first().click().catch(async () => { await page.getByRole('button', { name: /^Añadir pieza el/ }).nth(17).click(); });
    await page.waitForTimeout(800);
    await dshot('55-calendar-add');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: /^Nuevo plan/ }).click();
    await page.waitForTimeout(800);
    await dshot('56-calendar-newplan');
    await page.keyboard.press('Escape');
  });
  await step('chat', async () => {
    await go('/app/chat');
    const box = page.getByLabel('Mensaje');
    await box.fill('¿Cuántos créditos tengo?'); await page.getByRole('button', { name: 'Enviar' }).click(); await page.waitForTimeout(3000);
    await box.fill('Crea 2 imágenes cuadradas para Hogaza de masa madre'); await page.getByRole('button', { name: 'Enviar' }).click(); await page.waitForTimeout(4000);
    await shot('57-chat', { full: true, max: 2200 });
  });
  await step('email', async () => {
    await go('/app/email');
    await page.getByRole('button', { name: /Nuevo email/ }).click();
    await page.waitForTimeout(9000);
    await go('/app/email');
    await page.locator('ul.space-y-1 button').first().click();
    await page.waitForTimeout(2500);
    await shot('58-email-editor', { full: true, max: 3400 });
  });
  await step('contacts', async () => {
    await go('/app/email/contacts');
    await page.waitForTimeout(1000);
    console.log((await page.locator('main').innerText()).slice(0, 600));
  });
  await step('seo', async () => {
    await go('/app/seo');
    await page.getByRole('button', { name: 'Sugerir temas' }).click();
    await page.waitForTimeout(4000);
    await page.getByRole('button', { name: /^Escribir/ }).first().click();
    await page.waitForTimeout(12000);
    await go('/app/seo');
    await shot('59-seo', { full: true, max: 3000 });
    await page.getByRole('button', { name: 'Editar y publicar' }).first().click();
    await page.waitForTimeout(1500);
    await dshot('60-seo-editor');
    await page.keyboard.press('Escape');
  });
  await step('competitors', async () => {
    await go('/app/competitors');
    await page.getByLabel('Nombre').fill('Forn de la Plaça');
    await page.getByLabel('Sitio web').fill('https://fornplaca-ejemplo.es');
    await page.getByRole('button', { name: 'Añadir', exact: true }).click();
    await page.waitForTimeout(1500);
    const lab = page.getByLabel(/Guarda un anuncio o publicación/).first();
    await lab.fill('¡Nuevo! Pan de espelta y centeno, horneado cada mañana. 2x1 los martes en barras de masa madre. Pásate antes de que se acabe.');
    await page.getByRole('button', { name: 'Guardar inspiración' }).click();
    await page.waitForTimeout(1500);
    await page.getByRole('button', { name: 'Analizar ángulos' }).click();
    await page.waitForTimeout(5000);
    await shot('61-competitors', { full: true, max: 2600 });
  });
  await step('autopilot', async () => {
    await go('/app/autopilot');
    await page.getByRole('button', { name: 'Buscar oportunidades ahora' }).click();
    await page.waitForTimeout(4000);
    await shot('62-autopilot', { full: true, max: 3000 });
  });
  await step('socials', async () => {
    await go('/app/socials');
    await page.getByRole('button', { name: 'Nueva publicación de texto' }).click();
    await page.waitForTimeout(1500);
    await dshot('63-socials-composer');
    await page.keyboard.press('Escape');
  });
  await step('ads', async () => {
    await go('/app/ads');
    await page.getByRole('button', { name: 'Nueva campaña' }).click();
    await page.waitForTimeout(1500);
    await dshot('64-ads-new');
    await page.keyboard.press('Escape');
  });
  await step('team', async () => {
    await go('/app/team');
    await shot('65-team', { full: true });
  });
  await save();
  await browser.close();
})();

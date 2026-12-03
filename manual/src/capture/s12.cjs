const { open } = require('./lib.cjs');
const SH = '/home/user/CattleGrow-/manual/src/shots/';
(async () => {
  const { browser, page, save, shot, dshot, go } = await open();
  const step = async (name, fn) => { try { await fn(); } catch (e) { console.log('FAIL', name, e.message.split('\n')[0].slice(0, 160)); await page.keyboard.press('Escape').catch(() => {}); } };
  await step('contacts', async () => {
    await go('/app/email/contacts');
    const imp = page.locator('form', { has: page.getByRole('button', { name: 'Importar' }) });
    await imp.getByLabel('…o pega las filas').fill('email,nombre,etiquetas,ultima_compra\nmarta.gil@correo-ejemplo.es,Marta Gil,clientas;vip,2026-11-21\njordi.pons@correo-ejemplo.es,Jordi Pons,clientes,2026-10-02\nelena.vidal@correo-ejemplo.es,Elena Vidal,clientes,2026-08-15\nraul.mora@correo-ejemplo.es,Raúl Mora,boletín,');
    await imp.getByLabel('¿Dónde dieron su consentimiento?').fill('Formulario del boletín en la tienda');
    await imp.getByLabel(/Etiquetas para todos/).fill('clientes tienda');
    await shot('66-contacts-import-form', { full: true, max: 3600 });
    await imp.getByRole('button', { name: 'Importar' }).click();
    await page.waitForTimeout(2500);
    const add = page.locator('form', { has: page.getByRole('button', { name: 'Añadir contacto' }) });
    await add.getByLabel('Email').fill('hola@cafealborada-ejemplo.es').catch(()=>{});
    await page.reload(); await page.waitForTimeout(2000);
    await page.getByLabel('Empezar con un modelo').selectOption({ label: 'Compradores de los últimos 90 días' });
    await page.waitForTimeout(1500);
    await shot('67-contacts', { full: true, max: 3600 });
  });
  await step('sequences', async () => {
    await go('/app/email/sequences');
    await page.getByRole('button', { name: 'Usar esta plantilla' }).first().click();
    await page.waitForTimeout(2500);
    await shot('68-sequence-editor', { full: true, max: 3600 });
  });
  await step('socials', async () => {
    await go('/app/socials');
    await page.getByRole('button', { name: 'Nueva publicación de texto' }).click();
    await page.waitForTimeout(1500);
    await shot('69-socials-composer', { full: true });
  });
  await step('calendar-add', async () => {
    await go('/app/calendar');
    await page.getByRole('button', { name: /^Añadir pieza el/ }).nth(18).click();
    await page.waitForTimeout(800);
    await dshot('55-calendar-add');
  });
  await step('usermenu', async () => {
    await go('/app');
    await page.getByTitle('Tu cuenta').click();
    await page.waitForTimeout(600);
    await shot('70-user-menu', { clip: { x: 900, y: 0, width: 540, height: 420 } });
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: /^Notificaciones/ }).first().click().catch(() => {});
    await page.waitForTimeout(600);
    await shot('71-bell', { clip: { x: 800, y: 0, width: 640, height: 420 } });
  });
  await step('save', async () => {
    await go('/auth/save');
    await shot('72-save-account');
  });
  await step('login', async () => {
    await go('/login?account=1');
    await shot('73-login-account');
  });
  await step('settings', async () => {
    await go('/app/settings');
    await shot('39-settings', { full: true, max: 5200 });
  });
  await step('analytics', async () => {
    await go('/app/analytics');
    await page.getByLabel('Comparar con el periodo anterior').check().catch(() => {});
    await page.waitForTimeout(1500);
    await shot('35-analytics', { full: true });
  });
  await save();
  await browser.close();
})();

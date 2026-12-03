const { open } = require('./lib.cjs');
async function gen(page, shot, kind, opts, name) {
  await page.getByLabel('Qué quieres crear').selectOption({ label: kind });
  await page.waitForTimeout(600);
  if (opts.brief) await page.getByLabel('Indicaciones').fill(opts.brief);
  if (opts.product) await page.getByLabel('Producto (usa sus fotos reales)').selectOption({ label: opts.product }).catch(e => console.log('prod', e.message.slice(0, 80)));
  if (opts.qty) await page.getByLabel('Variantes').fill(String(opts.qty));
  if (opts.ar) await page.getByLabel('Relación de aspecto').selectOption({ label: opts.ar }).catch(e => console.log('ar', e.message.slice(0, 80)));
  if (opts.dur) await page.getByLabel('Duración (segundos)').fill(String(opts.dur));
  if (opts.slides) await page.getByLabel('Diapositivas').fill(String(opts.slides));
  if (opts.keyword) await page.getByLabel('Palabra clave objetivo').fill(opts.keyword);
  await page.waitForTimeout(1200);
  if (opts.shotForm) await shot(opts.shotForm, { full: true });
  await page.getByRole('button', { name: /^Generar/ }).click();
  await page.waitForTimeout(500);
  if (opts.shotConfirm) await shot(opts.shotConfirm);
  await page.getByRole('group', { name: 'Confirmar gasto' }).getByRole('button', { name: 'Confirmar' }).click();
  await page.getByText(/^listo$/).first().waitFor({ timeout: 180000 }).catch(e => console.log('wait', e.message.slice(0, 80)));
  await page.waitForTimeout(2500);
  if (name) await shot(name, { full: true });
}
(async () => {
  const { browser, page, save, shot, go } = await open();
  await go('/app/studio');
  await shot('11-studio-empty', { full: true });
  console.log(await page.getByLabel('Qué quieres crear').innerText());
  console.log(await page.getByLabel('Relación de aspecto').innerText().catch(() => ''));
  await gen(page, shot, 'Anuncio estático / imagen', { brief: 'Hogaza de masa madre recién salida del horno. Reserva la tuya para el fin de semana.', product: 'Hogaza de masa madre', qty: 2, shotForm: '12-studio-form', shotConfirm: '13-studio-confirm' }, '14-studio-results');
  await go('/app/studio');
  await gen(page, shot, 'Carrusel', { brief: 'Por qué nuestro pan dura más: masa madre, 48 horas y harina ecológica.', slides: 4 }, '15-studio-carousel');
  await go('/app/studio');
  await gen(page, shot, 'Video corto (fotos y tus clips)', { brief: 'Del horno a tu mesa: croissants de mantequilla cada mañana a las 6.', product: 'Croissant de mantequilla', dur: 10 }, '16-studio-video');
  await go('/app/studio');
  await gen(page, shot, 'Texto para redes sociales', { brief: 'Ya tenemos roscón de Reyes por encargo.' }, null);
  await go('/app/studio');
  await gen(page, shot, 'Texto de anuncio', { brief: 'Pan para cafeterías con reparto antes de las 7:30.' }, null);
  await save();
  await browser.close();
})();

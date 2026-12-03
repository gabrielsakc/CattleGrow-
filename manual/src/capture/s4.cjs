const { open } = require('./lib.cjs');
const P = [
  ['Hogaza de masa madre', '4,80 €', 'Hogaza de 1 kg con 48 horas de fermentación y harina ecológica de molino valenciano.', 'http://panaderiacandela.es/img/hogaza.jpg'],
  ['Croissant de mantequilla', '1,90 €', 'Hojaldre de mantequilla francesa, horneado cada mañana a las 6.', 'http://panaderiacandela.es/img/croissant.jpg'],
  ['Pack hostelería (20 piezas)', '38,00 €', 'Pan y bollería del día con reparto antes de las 7:30 a cafeterías y hoteles del centro.', 'http://panaderiacandela.es/img/obrador.jpg'],
];
(async () => {
  const { browser, page, save, shot, go } = await open();
  await go('/app');
  await shot('07-dashboard', { full: true });
  await go('/app/brand');
  await shot('08-brand-dna', { full: true, max: 1800 });
  await page.getByRole('tab', { name: /Productos/ }).click();
  for (const [n, pr, d, img] of P) {
    await page.getByLabel('Nombre', { exact: true }).fill(n);
    await page.getByLabel('Precio').fill(pr);
    await page.getByLabel('URL de la imagen (se importa a tu biblioteca)').fill(img);
    await page.getByLabel('Descripción').fill(d);
    await page.getByRole('button', { name: 'Añadir', exact: true }).click();
    await page.waitForTimeout(2500);
  }
  await page.waitForTimeout(2000);
  await shot('09-brand-products', { full: true });
  await page.getByRole('tab', { name: 'Configuración' }).click();
  await page.getByLabel('Zona horaria').fill('Europe/Madrid');
  await page.getByRole('button', { name: 'Guardar' }).first().click();
  await page.waitForTimeout(1000);
  await shot('10-brand-settings', { full: true });
  await save();
  await browser.close();
})();

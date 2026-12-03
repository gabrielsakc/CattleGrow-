const { open } = require('./lib.cjs');
const F = {
  'companyName': 'Panadería Candela',
  'tagline': 'Pan de masa madre, horneado cada mañana en Ruzafa',
  'description': 'Obrador de barrio en Ruzafa (València). Hogazas de masa madre con 48 horas de fermentación, bollería de mantequilla y reparto diario a cafeterías y hoteles del centro.',
  'industry': 'Panadería artesana y obrador',
  'audiences': 'Vecinos de Ruzafa y el Ensanche\nCafeterías y hoteles que sirven desayunos\nAmantes del pan de masa madre',
  'valuePropositions': 'Masa madre propia y 48 horas de fermentación\nHarinas ecológicas de molinos valencianos\nReparto a hostelería antes de las 7:30',
  'voice': 'cercana\nartesana\nhonesta',
  'callsToAction': 'Reserva tu hogaza\nPide para tu cafetería',
  'colors': '#7a3b16, #f3e4c8, #e39b3d',
  'socialLinks': 'https://www.instagram.com/panaderiacandela',
};
(async () => {
  const { browser, page, save, shot, go } = await open(true);
  await go('/signup?lang=es');
  await save();
  await page.getByLabel('Nombre de la marca (opcional)').fill('Panadería Candela');
  await page.getByLabel('Idioma del contenido').selectOption({ label: 'Español (España)' });
  await shot('02-onboarding-filled');
  await page.getByRole('button', { name: 'No tengo web: configurar a mano' }).click();
  await page.waitForTimeout(2500);
  await shot('03-onboarding-review', { full: true });
  for (const [label, val] of Object.entries(F)) {
    const field = page.locator('#bf-' + label);
    await field.fill(val);
    await page.locator('div.panel', { has: field }).getByRole('button', { name: 'Guardar' }).click();
    await page.waitForTimeout(500);
  }
  await page.locator('#logo-url').fill('http://panaderiacandela.es/img/hogaza.jpg');
  await page.getByRole('button', { name: 'Usar URL' }).click();
  await page.waitForTimeout(3000);
  await shot('03b-review-filled', { full: true });
  await page.getByRole('button', { name: 'Todo bien: continuar' }).click();
  await page.waitForTimeout(1500);
  await page.getByText('Vender productos').first().click().catch(e=>console.log('goal',e.message.slice(0,100)));
  await page.getByLabel('¿Algo concreto? (opcional)').fill('Que más cafeterías del barrio nos pidan pan cada mañana').catch(e=>console.log('detail',e.message.slice(0,100)));
  await shot('04-onboarding-goal', { full: true });
  await page.getByRole('button', { name: /Crear mi estrategia/ }).click();
  await page.waitForTimeout(1000);
  await shot('05-onboarding-building');
  await page.getByText('Pilares de contenido').first().waitFor({ timeout: 90000 });
  await page.waitForTimeout(1500);
  await shot('06-onboarding-plan', { full: true });
  await save();
  console.log((await page.locator('main').innerText()).slice(0, 2500));
  await save();
  await browser.close();
})();

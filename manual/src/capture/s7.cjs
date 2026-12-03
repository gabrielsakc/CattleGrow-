const { open } = require('./lib.cjs');
const pages = [['17-library','/app/library'],['22-calendar','/app/calendar'],['23-strategy','/app/calendar/strategy'],['24-chat','/app/chat'],['25-socials','/app/socials'],['26-ads','/app/ads'],['27-seo','/app/seo'],['28-email','/app/email'],['29-email-contacts','/app/email/contacts'],['30-email-sequences','/app/email/sequences'],['31-email-settings','/app/email/settings'],['32-hunt','/app/hunt'],['33-competitors','/app/competitors'],['34-autopilot','/app/autopilot'],['35-analytics','/app/analytics'],['36-integrations','/app/integrations'],['37-team','/app/team'],['38-billing','/app/billing'],['39-settings','/app/settings'],['40-notifications','/app/notifications']];
(async () => {
  const { browser, page, shot, go } = await open();
  for (const [n, p] of pages) { await go(p); await page.waitForTimeout(1200); await shot(n, { full: true, max: 3000 }); }
  await browser.close();
})();

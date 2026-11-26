import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
await page.screenshot({ path: '/tmp/shots/hero.png' });
const metrics = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h: document.documentElement.scrollHeight }));
console.log('SITE METRICS', metrics);
for (const [name, sel] of [['problem','#problem'],['how','#how-it-works'],['scenarios','#scenarios'],['platform','#platform'],['tech','#technology'],['privacy','#privacy'],['faq','#faq']]) {
  await page.locator(sel).scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `/tmp/shots/${name}.png` });
}
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(800);
await page.screenshot({ path: '/tmp/shots/footer.png' });
await page.evaluate(() => window.scrollTo(0, 0));
await page.getByRole('button', { name: /experience live demo/i }).first().click();
await page.waitForTimeout(900);
await page.screenshot({ path: '/tmp/shots/dash-overview.png' });
const dashMetrics = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h: document.documentElement.scrollHeight }));
console.log('DASH METRICS', dashMetrics);
for (const [name, label] of [['live','Live Monitor'],['simulator','Scenario Simulator'],['incidents','Incident History'],['settings','Privacy & Settings']]) {
  await page.getByRole('button', { name: label, exact: true }).first().click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `/tmp/shots/dash-${name}.png` });
}
await page.getByRole('button', { name: 'View all', exact: true }).count().catch(()=>{});
await page.getByRole('button', { name: /open inc-2418/i }).first().click().catch(async () => {
  await page.getByRole('button', { name: 'Incident History', exact: true }).first().click();
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: /open inc-2418/i }).first().click();
});
await page.waitForTimeout(700);
await page.screenshot({ path: '/tmp/shots/dash-incident-detail.png' });
// mobile
const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
await m.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await m.waitForTimeout(1000);
await m.screenshot({ path: '/tmp/shots/m-hero.png' });
const mm = await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h: document.documentElement.scrollHeight }));
console.log('MOBILE METRICS', mm);
await m.locator('#scenarios').scrollIntoViewIfNeeded();
await m.waitForTimeout(700);
await m.screenshot({ path: '/tmp/shots/m-scenarios.png' });
await m.getByRole('button', { name: /open menu/i }).click();
await m.waitForTimeout(500);
await m.screenshot({ path: '/tmp/shots/m-menu.png' });
await m.getByRole('button', { name: /experience live demo/i }).first().click();
await m.waitForTimeout(800);
await m.screenshot({ path: '/tmp/shots/m-dash.png' });
await m.getByRole('button', { name: /open navigation/i }).click();
await m.waitForTimeout(400);
await m.getByRole('button', { name: 'Live Monitor', exact: true }).click();
await m.waitForTimeout(700);
await m.screenshot({ path: '/tmp/shots/m-live.png' });
const mdm = await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
console.log('MOBILE DASH METRICS', mdm);
console.log('ERRORS', errors);
await browser.close();

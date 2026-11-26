import { chromium } from 'playwright';
const browser = await chromium.launch();
const errors = [];
const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
m.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
await m.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await m.waitForTimeout(900);
await m.screenshot({ path: 'qa-shots/m-hero.png' });
console.log('MOBILE', await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })));
for (const [n, sel] of [['m-problem','#problem'],['m-how','#how-it-works'],['m-scenarios','#scenarios'],['m-platform','#platform'],['m-privacy','#privacy']]) {
  await m.locator(sel).scrollIntoViewIfNeeded(); await m.waitForTimeout(600); await m.screenshot({ path: `qa-shots/${n}.png` });
}
await m.getByRole('button', { name: /open menu/i }).click(); await m.waitForTimeout(400); await m.screenshot({ path: 'qa-shots/m-menu.png' });
await m.getByRole('button', { name: /experience live demo/i }).first().click(); await m.waitForTimeout(700);
await m.screenshot({ path: 'qa-shots/m-dash.png' });
await m.getByRole('button', { name: /open navigation/i }).click(); await m.waitForTimeout(500);
await m.getByRole('button', { name: /Live Monitor/i }).first().click(); await m.waitForTimeout(700);
await m.screenshot({ path: 'qa-shots/m-live.png' });
console.log('MOBILE DASH', await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })));
// desktop nav
const d = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
d.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
await d.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await d.getByRole('button', { name: /open dashboard/i }).click(); await d.waitForTimeout(600);
await d.screenshot({ path: 'qa-shots/dash-overview2.png' });
for (const [n, sel] of [['live','Live Monitor'],['sim','Scenario Simulator'],['inc','Incident History'],['set','Privacy & Settings']]) {
  await d.getByRole('button', { name: new RegExp(sel, 'i') }).first().click(); await d.waitForTimeout(700); await d.screenshot({ path: `qa-shots/dash-${n}.png` });
}
await d.getByRole('button', { name: /Incident History/i }).first().click(); await d.waitForTimeout(500);
await d.getByRole('button', { name: /open inc-2418/i }).first().click(); await d.waitForTimeout(600);
await d.screenshot({ path: 'qa-shots/dash-detail.png' });
console.log('ERRORS', errors);
await browser.close();

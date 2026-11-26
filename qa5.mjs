import { chromium } from 'playwright';
const browser = await chromium.launch();
const errors=[];
const d = await browser.newPage({ viewport:{width:1440,height:1000} });
d.on('pageerror', e=>errors.push(e.message));
await d.goto('http://localhost:4173/',{waitUntil:'networkidle'});
await d.waitForTimeout(1000);
await d.screenshot({path:'qa-shots/f-hero.png'});
await d.evaluate(()=>window.scrollTo(0,580)); await d.waitForTimeout(900);
await d.screenshot({path:'qa-shots/f-product.png'});
await d.locator('#technology').scrollIntoViewIfNeeded(); await d.waitForTimeout(700);
await d.screenshot({path:'qa-shots/f-tech.png'});
// full-scenario play on landing
await d.locator('#scenarios').scrollIntoViewIfNeeded(); await d.waitForTimeout(500);
for (let i=0;i<4;i++){ await d.getByRole('button',{name:'Next turn'}).click(); await d.waitForTimeout(300); }
await d.mouse.wheel(0,500); await d.waitForTimeout(700);
await d.screenshot({path:'qa-shots/f-scenario-alert.png'});
// dashboard live alert
await d.getByRole('button',{name:'Open dashboard'}).click(); await d.waitForTimeout(500);
await d.getByRole('button',{name:/Live Monitor/i}).first().click(); await d.waitForTimeout(600);
await d.getByRole('button',{name:/Pause monitoring/i}).count().then(c=>console.log('pause count',c));
await d.getByRole('button',{name:/Scenario Simulator/i}).first().click(); await d.waitForTimeout(500);
await d.screenshot({path:'qa-shots/f-sim.png'});
// mobile
const m = await browser.newPage({viewport:{width:390,height:844}});
await m.goto('http://localhost:4173/',{waitUntil:'networkidle'}); await m.waitForTimeout(800);
await m.screenshot({path:'qa-shots/f-m-hero.png'});
await m.evaluate(()=>window.scrollTo(0,1500)); await m.waitForTimeout(700);
await m.screenshot({path:'qa-shots/f-m-product.png'});
await m.evaluate(()=>window.scrollTo(0,4200)); await m.waitForTimeout(700);
await m.screenshot({path:'qa-shots/f-m-scen.png'});
console.log('MOBILE W', await m.evaluate(()=>[document.documentElement.scrollWidth, document.documentElement.clientWidth]));
console.log('ERRORS',errors);
await browser.close();

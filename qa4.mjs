import { chromium } from 'playwright';
const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
await p.goto('http://localhost:4173/', {waitUntil:'networkidle'});
await p.evaluate(()=>document.getElementById('scenarios').scrollIntoView());
await p.waitForTimeout(700);
await p.screenshot({path:'qa-shots/m-scen-tabs.png'});
const info = await p.evaluate(() => {
  const el = document.querySelector('#scenarios .no-scrollbar');
  if (!el) return 'none';
  const btns = [...el.querySelectorAll('button')].map(b=>({t:b.innerText, w:b.getBoundingClientRect().width, top:b.getBoundingClientRect().top}));
  return {w: el.getBoundingClientRect().width, sw: el.scrollWidth, btns};
});
console.log(JSON.stringify(info,null,1));
await browser.close();

import { chromium } from '@playwright/test';
import fs from 'node:fs';
fs.mkdirSync('artifacts', { recursive: true });
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
await page.goto('http://127.0.0.1:5174', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1200);
for (let i = 0; i < 6; i++) {
  const y = await page.evaluate((i) => {
    const cards = document.querySelectorAll('[data-deck-card]');
    const c = cards[i];
    const topDoc = c.getBoundingClientRect().top + scrollY;
    return topDoc - (98 + i * 20) + 60;
  }, i);
  await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y);
  await page.waitForTimeout(450);
  await page.screenshot({ path: `artifacts/deck-${i + 1}.png` });
  const r = await page.evaluate((i) => {
    const c = document.querySelectorAll('[data-deck-card]')[i];
    const b = c.getBoundingClientRect();
    return { i, top: Math.round(b.top), bottom: Math.round(b.bottom), scale: c.style.getPropertyValue('--deck-scale'), dim: c.style.getPropertyValue('--deck-dim'), title: c.querySelector('h3')?.textContent };
  }, i);
  console.log(JSON.stringify(r));
}
// deck end: scroll so last card sits at sticky top
const endY = await page.evaluate(() => {
  const c = document.querySelectorAll('[data-deck-card]')[5];
  return c.getBoundingClientRect().top + scrollY - 198;
});
await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), endY);
await page.waitForTimeout(500);
await page.screenshot({ path: 'artifacts/deck-end.png' });
console.log('end', await page.evaluate(() => ({ y: scrollY, max: document.documentElement.scrollHeight - innerHeight })));
await browser.close();

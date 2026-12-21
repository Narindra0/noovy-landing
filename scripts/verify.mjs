import { chromium } from '@playwright/test';
import fs from 'node:fs';

fs.mkdirSync('artifacts', { recursive: true });

// Contenu servi par l'API (JSON distant validé, cache 5 min)
const api = await (await fetch('http://127.0.0.1:5173/api/content')).json();
const counts = {
  settings: api.settings.length,
  projects: api.projects.length,
  team: api.team.length,
  testimonials: api.testimonials.length,
  offers: api.offers.length,
  stats: api.stats.length,
};
console.log('API content:', JSON.stringify(counts));

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1200);
await page.screenshot({ path: 'artifacts/desktop.png' });
console.log('3D canvas:', await page.locator('.orbit-canvas canvas').count());
console.log('Dark default:', (await page.locator('html').getAttribute('class')).includes('dark'));
console.log('Overflow desktop:', await page.evaluate(() => document.documentElement.scrollWidth > innerWidth));

// Sections affichées uniquement quand le contenu n'est pas vide
console.log('Projects section matches API:', (await page.locator('#realisations').count() > 0) === (counts.projects > 0));
console.log('Testimonials section matches API:', (await page.locator('#temoignages').count() > 0) === (counts.testimonials > 0));
console.log('Team members matches API:', (await page.locator('#equipe article').count()) === counts.team);
console.log('Team names:', (await page.locator('#equipe h3').allInnerTexts()).join(' | ') || '(aucun)');
console.log('Offers section matches API:', (await page.locator('#offres').count() > 0) === (counts.offers > 0));
console.log('Trust metrics matches API:', (await page.locator('dl dd').count()) === counts.stats * 2);
if (counts.offers > 0) {
  const offersText = (await page.locator('#offres article').allInnerTexts()).join('\n');
  const flatOffers = offersText.replace(/[\s\u00a0\u202f]+/g, ' ');
  console.log('Offers cards:', await page.locator('#offres article').count());
  console.log('Offers text:\n' + offersText);
  console.log('Offers MGA prices:', ['2 200 000 Ar', '4 500 000 Ar', '6 000 000 Ar'].filter((v) => !flatOffers.includes(v)).length === 0);
  console.log('Offers has « From » only for Application:', (offersText.match(/À partir de/g) || []).length);
  console.log('Offers duration shown:', offersText.includes('2 à 3 semaines') && offersText.includes('4 à 6 semaines') && offersText.includes('8 semaines'));
  console.log('Offers invalid « Sur devis » text:', /Sur devis/.test(offersText));
  console.log('Offers features list count:', await page.locator('#offres article').first().locator('li').count());
  await page.locator('#offres').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'artifacts/offres.png' });
  if (await page.locator('#offres .mt-14').count()) {
    console.log('Quote preview shown');
  } else {
    console.log('Quote preview hidden (no quote lines)');
  }
}
if (counts.projects > 0) {
  await page.locator('#realisations').scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  const deckText = await page.locator('#realisations').innerText();
  console.log('Project deck shows city/result:', deckText.includes('Antananarivo') && deckText.includes('Près de 500 artistes utilisateurs'));
  await page.locator('.deck-cta').click();
  await page.waitForTimeout(400);
  const modal = page.locator('[role="dialog"]');
  const modalText = await modal.innerText();
  console.log('Project modal text:\n' + modalText);
  console.log('Project modal year/city/result:', modalText.includes('2026') && modalText.includes('Antananarivo') && modalText.includes('Près de 500 artistes utilisateurs'));
  console.log('Project modal deliverables:', await modal.locator('ul.space-y-2 li').count());
  console.log('Project modal stack:', await modal.locator('ul.flex.flex-wrap li').count());
  const extLink = modal.getByRole('link', { name: 'Voir le projet' });
  console.log('Project external link:', await extLink.count(), await extLink.first().getAttribute('href'));
  await page.screenshot({ path: 'artifacts/projet.png' });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  console.log('Project modal closed:', await page.locator('[role="dialog"]').count() === 0);
}
console.log('No placeholder phone/email:', !(await page.locator('body').innerText()).includes('0000'));

// Thèmes et animations
await page.getByRole('button', { name: 'Activer le thème clair' }).click();
await page.waitForTimeout(300);
console.log('Light toggle:', !(await page.locator('html').getAttribute('class')).includes('dark'));
await page.getByRole('button', { name: 'Activer le thème sombre' }).click();
await page.getByRole('button', { name: 'Mettre les animations en pause' }).click();
console.log('Motion paused:', await page.locator('html').getAttribute('data-motion'));
await page.getByRole('button', { name: 'Activer les animations' }).click();

// Méthode : épinglage
await page.locator('#methode').scrollIntoViewIfNeeded();
const methodInfo = await page.evaluate(() => {
  const pin = document.querySelector('.method-pin');
  const sticky = document.querySelector('.method-sticky');
  const rail = document.querySelector('.method-rail');
  return { pinned: rail.classList.contains('is-pinned'), pinH: pin.offsetHeight, stickyH: sticky.offsetHeight };
});
console.log('Method pinned:', methodInfo.pinned, '| pinH > stickyH:', methodInfo.pinH > methodInfo.stickyH);

// Expertises + FAQ
await page.locator('#services').scrollIntoViewIfNeeded();
await page.locator('.service-toggle').first().click();
console.log('Service expanded:', await page.locator('.service-toggle').first().getAttribute('aria-expanded'));
await page.locator('#faq').scrollIntoViewIfNeeded();
await page.locator('#faq-trigger-prix').click();
console.log('FAQ opened:', await page.locator('#faq-trigger-prix').getAttribute('aria-expanded'));

// Formulaire
await page.locator('#contact').scrollIntoViewIfNeeded();
await page.getByRole('button', { name: 'Une boutique', exact: true }).click();
console.log('Contact shortcut:', await page.locator('#contact-besoin').inputValue());
await page.locator('#contact-nom').fill('Camille Laurent');
await page.locator('#contact-email').fill('camille@example.fr');
await page.locator('#contact-message').fill('Je souhaite une boutique en ligne pour mes produits artisanaux.');
await page.getByRole('button', { name: 'Donnons vie à votre idée' }).click();
console.log('Brief ready:', await page.locator('.contact-success h3').innerText());
await page.waitForTimeout(500);

// Équipe : capture si présente
if (counts.team > 0) {
  await page.locator('#equipe').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'artifacts/equipe.png' });
}

// Mentions légales
const legal = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await legal.goto('http://127.0.0.1:5173/mentions-legales', { waitUntil: 'networkidle' });
console.log('Legal page title:', await legal.locator('h1').innerText());
console.log('Legal host:', (await legal.locator('body').innerText()).includes('Netlify'));
await legal.close();

// Mobile
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
mobile.on('pageerror', (error) => errors.push(error.message));
await mobile.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
await mobile.evaluate(() => document.fonts.ready);
await mobile.waitForTimeout(700);
await mobile.screenshot({ path: 'artifacts/mobile.png' });
console.log('Overflow mobile:', await mobile.evaluate(() => document.documentElement.scrollWidth > innerWidth));
await mobile.getByRole('button', { name: 'Ouvrir le menu de navigation' }).click();
console.log('Mobile nav:', await mobile.locator('#mobile-navigation').isVisible());
console.log('Console errors:', JSON.stringify(errors));
await browser.close();
if (errors.length) process.exit(1);

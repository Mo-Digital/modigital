// Sektions-Screenshots (Desktop 1440 / Mobil 390). Erwartet laufenden Server auf BASE.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
const BASE = process.env.BASE || 'http://localhost:4322';
const only = process.argv[2];
const views = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
];
const sections = ['.hero', '.manifesto', '#leistungen', '#haltung', '#ablauf', '#ergebnisse', '#faq', '#kontakt', 'footer'];
await mkdir('screenshots', { recursive: true });
const browser = await chromium.launch();
for (const v of views) {
  if (only && only !== v.name) continue;
  const ctx = await browser.newContext({ viewport: { width: v.width, height: v.height }, isMobile: v.isMobile, hasTouch: v.hasTouch, deviceScaleFactor: v.deviceScaleFactor || 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3200);
  for (const [i, sel] of sections.entries()) {
    const el = await page.$(sel);
    if (!el) continue;
    if (i > 0) {
      await page.evaluate((s) => {
        const e = document.querySelector(s);
        const y = e.getBoundingClientRect().top + window.scrollY - 60;
        window.scrollTo(0, y);
      }, sel);
      await page.waitForTimeout(1800);
    }
    await page.screenshot({ path: `screenshots/${v.name}-${String(i + 1).padStart(2, '0')}-${sel.replace(/[#.]/g, '')}.png` });
  }
  for (const p of ['kontakt', 'impressum', 'datenschutz']) {
    await page.goto(`${BASE}/${p}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1800);
    await page.screenshot({ path: `screenshots/${v.name}-page-${p}.png` });
  }
  console.log(v.name, errors.length ? errors : 'keine Konsolenfehler');
  await ctx.close();
}
await browser.close();

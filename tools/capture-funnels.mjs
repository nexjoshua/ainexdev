/* =========================================================
   capture-funnels.mjs — screenshots every landing page in
   SITE.funnels (data.js) at desktop and phone size.

   Run once from the ainexdev-main folder:
     npm i -D playwright
     npx playwright install chromium
     node tools/capture-funnels.mjs            (all funnels)
     node tools/capture-funnels.mjs deanrae    (just one, by id)

   Saves to assets/funnels/<id>-desktop.jpg and <id>-mobile.jpg,
   which the site picks up automatically.
   ========================================================= */
import { chromium, devices } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
import vm from 'node:vm';

const ctx = { window: {} };
vm.runInNewContext(readFileSync('./data.js', 'utf8'), ctx);
const only = process.argv[2];
const list = (ctx.window.SITE.funnels || []).filter(f => !only || f.id === only);
if (!list.length) { console.log('No funnels found' + (only ? ` with id "${only}"` : '')); process.exit(1); }

const OUT = './assets/funnels';
mkdirSync(OUT, { recursive: true });

const SIZES = [
  { name: 'desktop', opts: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } },
  { name: 'mobile', opts: { ...devices['iPhone 13'] } },          // 390 × 844, retina
];

// let entrance animations finish and lazy images load before the shot
const settle = async page => {
  await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
  await page.evaluate(async () => {
    window.scrollTo(0, 600); await new Promise(r => setTimeout(r, 400)); window.scrollTo(0, 0);
  });
  await page.waitForTimeout(2500);
};

const browser = await chromium.launch();
for (const f of list) {
  for (const s of SIZES) {
    const context = await browser.newContext(s.opts);
    const page = await context.newPage();
    const file = `${OUT}/${f.id}-${s.name}.jpg`;
    try {
      await page.goto(f.url, { waitUntil: 'load', timeout: 45000 });
      await settle(page);
      await page.screenshot({ path: file, type: 'jpeg', quality: 80 });
      console.log('✓', file);
    } catch (e) {
      console.log('✗', f.id, s.name, '-', e.message.split('\n')[0]);
    }
    await context.close();
  }
}
await browser.close();

// Responsive + a11y sweep across the required breakpoints and every route.
import { chromium } from 'playwright';

const WIDTHS = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
const ROUTES = [
  '/home', '/discover', '/discover?tab=feed', '/discover?tab=adopt',
  '/pets/1', '/messages', '/messages?tab=received', '/notifications',
  '/services', '/services/1', '/services/1/book',
  '/shop', '/shop/1', '/cart', '/checkout',
  '/pet', '/pet/edit', '/profile', '/profile/settings/notifications',
  '/profile/settings/privacy', '/profile/settings/help',
  '/activity/orders', '/activity/bookings', '/activity/adoptions',
  '/adopt/10/request', '/adopt/listings/new', '/posts/new', '/search?q=grooming',
  '/nope-this-does-not-exist',
];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

const consoleErrors = [];
page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 200)); });
page.on('pageerror', e => consoleErrors.push('PAGEERROR: ' + String(e).slice(0, 200)));

// Authenticate the same way the demo sign-in does.
await page.goto('http://localhost:5173/welcome');
await page.evaluate(() => localStorage.setItem('noah.session.v1', JSON.stringify({ authenticated: true, onboardedAt: new Date().toISOString() })));

const problems = [];

for (const route of ROUTES) {
  await page.goto('http://localhost:5173' + route, { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(120);

  const title = await page.title();
  if (!title || title === 'Noah — Discover. Match. Meet.') problems.push(`${route}: document title not set (${title})`);

  // Heading structure: exactly one h1 per page
  const h1s = await page.$$eval('h1', els => els.map(e => e.textContent.trim()).filter(Boolean));
  if (h1s.length !== 1) problems.push(`${route}: expected 1 <h1>, found ${h1s.length} [${h1s.slice(0,3)}]`);

  // Images must carry alt (empty alt is fine for decorative)
  const noAlt = await page.$$eval('img:not([alt])', els => els.length);
  if (noAlt) problems.push(`${route}: ${noAlt} <img> without alt`);

  // Icon-only controls must have an accessible name
  const unnamed = await page.$$eval('button, a[href]', els =>
    els.filter(e => {
      const text = (e.textContent || '').trim();
      let label = e.getAttribute('aria-label') || e.getAttribute('title');
      const lb = e.getAttribute('aria-labelledby');
      if (!label && lb) label = lb.split(/\s+/).map(id => document.getElementById(id)?.textContent || '').join(' ').trim();
      return !text && !label && e.getBoundingClientRect().width > 0;
    }).map(e => (e.tagName + '.' + e.className).slice(0, 70))
  );
  if (unnamed.length) problems.push(`${route}: ${unnamed.length} unnamed control(s): ${unnamed.slice(0,3)}`);

  // Every form control needs a label
  const unlabelled = await page.$$eval('input:not([type=hidden]), select, textarea', els =>
    els.filter(e => {
      if (e.getAttribute('aria-label') || e.getAttribute('aria-labelledby')) return false;
      return !(e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`));
    }).map(e => (e.tagName + '#' + e.id).slice(0, 60))
  );
  if (unlabelled.length) problems.push(`${route}: ${unlabelled.length} unlabelled field(s): ${unlabelled.slice(0,3)}`);

  for (const w of WIDTHS) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.waitForTimeout(70);
    const of = await page.evaluate(() => {
      const de = document.documentElement;
      const over = de.scrollWidth - de.clientWidth;
      let culprit = null;
      if (over > 1) {
        const el = [...document.querySelectorAll('body *')]
          .find(e => { const r = e.getBoundingClientRect(); return r.right > de.clientWidth + 1 && getComputedStyle(e).position !== 'fixed'; });
        culprit = el ? (el.tagName + '.' + el.className).slice(0, 70) : 'unknown';
      }
      return { over, culprit };
    });
    if (of.over > 1) problems.push(`${route} @${w}px: horizontal overflow ${of.over}px — ${of.culprit}`);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
}

console.log('=== CONSOLE ERRORS ===');
console.log(consoleErrors.length ? [...new Set(consoleErrors)].join('\n') : '(none)');
console.log('\n=== PROBLEMS ===');
console.log(problems.length ? problems.join('\n') : '(none)');
console.log(`\nroutes=${ROUTES.length} widths=${WIDTHS.length} problems=${problems.length}`);

await browser.close();
process.exit(problems.length ? 1 : 0);

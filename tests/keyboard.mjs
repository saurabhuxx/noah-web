import { chromium } from 'playwright';
const base = 'http://localhost:5173';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const out = [];
const check = (n, ok, d='') => out.push(`${ok?'PASS':'FAIL'}  ${n}${d?' — '+d:''}`);

await page.goto(base + '/welcome');
await page.evaluate(() => localStorage.setItem('noah.session.v1', JSON.stringify({authenticated:true,onboardedAt:new Date().toISOString()})));

// ── Skip link is the first tab stop and works ────────────────────────────────
await page.goto(base + '/home', { waitUntil:'networkidle' });
await page.keyboard.press('Tab');
const first = await page.evaluate(() => document.activeElement.className);
check('skip link is first tab stop', first.includes('skip-link'), first);
await page.keyboard.press('Enter');
await page.waitForTimeout(200);
check('skip link targets main', await page.evaluate(() => location.hash === '#main'));

// ── Visible focus ring on every focusable ────────────────────────────────────
const noRing = await page.evaluate(() => {
  const els = [...document.querySelectorAll('a[href],button:not([disabled]),input,select,textarea')]
    .filter(e => e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().height > 0)
    .slice(0, 40);
  const bad = [];
  for (const el of els) {
    el.focus();
    const cs = getComputedStyle(el);
    const hasOutline = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0;
    const hasShadow = cs.boxShadow && cs.boxShadow !== 'none';
    if (!hasOutline && !hasShadow) bad.push((el.tagName + '.' + el.className).slice(0,50));
  }
  return bad;
});
check('all focusables show a focus indicator', noRing.length === 0, noRing.slice(0,4).join(', '));

// ── Dialog: focus trap, Escape, focus restore ────────────────────────────────
await page.goto(base + '/discover', { waitUntil:'networkidle' });
await page.getByRole('button', { name: 'Create' }).click();
await page.waitForTimeout(250);
check('dialog opens with role=dialog + aria-modal', await page.locator('[role=dialog][aria-modal=true]').isVisible());
const insideAfterOpen = await page.evaluate(() => document.querySelector('[role=dialog]').contains(document.activeElement));
check('focus moves into the dialog', insideAfterOpen);
// Tab many times; focus must never escape the dialog
let escaped = false;
for (let i = 0; i < 12; i++) {
  await page.keyboard.press('Tab');
  const inside = await page.evaluate(() => { const d = document.querySelector('[role=dialog]'); return d ? d.contains(document.activeElement) : true; });
  if (!inside) { escaped = true; break; }
}
check('focus stays trapped in the dialog', !escaped);
await page.keyboard.press('Escape');
await page.waitForTimeout(250);
check('Escape closes the dialog', !(await page.locator('[role=dialog]').count()));
const restored = await page.evaluate(() => document.activeElement.textContent.includes('Create'));
check('focus returns to the trigger', restored);

// ── Background scroll locked while dialog open ───────────────────────────────
await page.getByRole('button', { name: 'Create' }).click();
await page.waitForTimeout(200);
check('background scroll locked', await page.evaluate(() => getComputedStyle(document.body).overflow === 'hidden'));
await page.keyboard.press('Escape');
await page.waitForTimeout(200);
check('scroll lock released', await page.evaluate(() => getComputedStyle(document.body).overflow !== 'hidden'));

// ── Tabs: arrow-key navigation ───────────────────────────────────────────────
await page.goto(base + '/messages', { waitUntil:'networkidle' });
await page.getByRole('tab', { name: /Received/ }).click();
await page.waitForTimeout(200);
await page.getByRole('tab', { name: /Received/ }).focus();
await page.keyboard.press('ArrowRight');
await page.waitForTimeout(200);
const selected = await page.evaluate(() => document.querySelector('[role=tab][aria-selected=true]').textContent);
check('arrow keys move between tabs', /Sent/.test(selected), selected);
await page.keyboard.press('End');
await page.waitForTimeout(200);
check('End jumps to last tab', /Chats/.test(await page.evaluate(() => document.querySelector('[role=tab][aria-selected=true]').textContent)));

// ── Menu: arrow navigation + Escape ──────────────────────────────────────────
await page.goto(base + '/profile', { waitUntil:'networkidle' });
await page.getByRole('button', { name: /Actions for/ }).first().click();
await page.waitForTimeout(250);
check('menu opens with role=menu', await page.locator('[role=menu]').isVisible());
check('first menu item focused', await page.evaluate(() => document.activeElement.getAttribute('role') === 'menuitem'));
await page.keyboard.press('ArrowDown');
await page.waitForTimeout(120);
check('ArrowDown moves within menu', await page.evaluate(() => document.activeElement.textContent.includes('Remove')));
await page.keyboard.press('Escape');
await page.waitForTimeout(200);
check('Escape closes menu', !(await page.locator('[role=menu]').count()));

// ── Deck keyboard shortcuts ──────────────────────────────────────────────────
await page.goto(base + '/discover', { waitUntil:'networkidle' });
const nameBefore = await page.locator('.deck__name').textContent();
await page.getByRole('button', { name: /Not interested/ }).focus();
await page.keyboard.press('ArrowLeft');
await page.waitForTimeout(700);
const nameAfter = await page.locator('.deck__name').textContent();
check('ArrowLeft passes on a pet without a mouse', nameBefore !== nameAfter, `${nameBefore.trim()} → ${nameAfter.trim()}`);

// ── Reduced motion honoured ──────────────────────────────────────────────────
const rm = await b.newContext({ viewport:{width:1280,height:800}, reducedMotion:'reduce' });
const rmPage = await rm.newPage();
await rmPage.goto(base + '/welcome');
await rmPage.evaluate(() => localStorage.setItem('noah.session.v1', JSON.stringify({authenticated:true,onboardedAt:new Date().toISOString()})));
await rmPage.goto(base + '/home', { waitUntil:'networkidle' });
const dur = await rmPage.evaluate(() => {
  const el = document.querySelector('.btn');
  return getComputedStyle(el).transitionDuration;
});
check('prefers-reduced-motion collapses transitions', parseFloat(dur) < 0.05, dur);

console.log(out.join('\n'));
const failed = out.filter(r => r.startsWith('FAIL')).length;
console.log(`\n${out.length - failed}/${out.length} checks passed`);
await b.close();

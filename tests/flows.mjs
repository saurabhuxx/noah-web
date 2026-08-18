import { chromium } from 'playwright';
const base = 'http://localhost:5173';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push('PAGEERROR ' + e));
page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE ' + m.text().slice(0,150)); });

const results = [];
const check = (name, ok, detail = '') => results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);

// ── 1. Signup + onboarding wizard ────────────────────────────────────────────
await page.goto(base + '/signup');
await page.getByLabel('Full name').fill('Sam Rivera');
await page.getByLabel('Email').fill('sam@example.com');
await page.getByLabel('Password').fill('short');
await page.getByRole('button', { name: 'Create account' }).click();
check('signup blocks weak password', await page.getByText('Use at least 8 characters').isVisible());
await page.getByLabel('Password').fill('supersecret123');
await page.getByRole('button', { name: 'Create account' }).click();
await page.waitForURL('**/onboarding/pet');
check('signup → onboarding', page.url().includes('/onboarding/pet'));

// step 1 validation
await page.getByRole('button', { name: 'Continue' }).click();
check('wizard step 1 validates', await page.getByText("Enter your pet's name").isVisible());
await page.getByLabel("Pet's name").fill('Pepper');
await page.getByLabel('Location').fill('Koramangala, Bangalore');
await page.getByRole('button', { name: 'Continue' }).click();
await page.getByRole('radio', { name: 'Dog' }).click();
await page.getByRole('radio', { name: '♀ Female' }).click();
await page.getByRole('button', { name: 'Continue' }).click();
await page.getByLabel('Breed').fill('Beagle');
await page.getByRole('button', { name: 'Register my pet' }).click();
await page.waitForURL('**/onboarding/gpid');
check('wizard completes → GPID', await page.getByText('Pepper is registered!').isVisible());
const gpidShown = await page.getByText(/GPID-\d{4}/).first().isVisible();
check('GPID badge rendered', gpidShown);

// ── 2. Persistence across reload ─────────────────────────────────────────────
await page.goto(base + '/pet');
await page.reload({ waitUntil: 'networkidle' });
check('profile persists across reload', (await page.locator('h1').first().textContent()).includes('Pepper'));

// ── 3. Match flow: send paw → auto-accept → celebration → chat ───────────────
await page.goto(base + '/discover?view=grid');
await page.getByRole('button', { name: /Send a paw/ }).first().click();
await page.waitForURL('**/match', { timeout: 8000 });
check('paw → match celebration route', page.url().includes('/match'));
await page.getByText(/like each other/).waitFor({ timeout: 10000 });
check('celebration shows both pets', await page.getByText(/like each other/).isVisible());
await page.getByRole('button', { name: 'Send a message' }).click();
await page.waitForURL('**/messages/**');
check('celebration → chat', page.url().includes('/messages/'));
await page.locator('#chat-input').fill('Hi! Want to meet at the park?');
await page.keyboard.press('Enter');
await page.waitForTimeout(1600);
const bubbles = await page.locator('.bubble').count();
check('chat sends + receives reply', bubbles >= 3, `${bubbles} bubbles`);

// ── 4. Chat locked before match ──────────────────────────────────────────────
// Pick a real pet that has not been matched yet.
await page.goto(base + '/discover?view=grid', { waitUntil: 'networkidle' });
const unmatchedHref = await page.locator('a[href^="/pets/"]').first().getAttribute('href');
const unmatchedId = unmatchedHref.split('/').pop();
await page.goto(base + '/messages/' + unmatchedId, { waitUntil: 'networkidle' });
check('chat locked without a match', await page.getByText('Chat unlocks after a match').isVisible());
await page.goto(base + '/messages/99999', { waitUntil: 'networkidle' });
check('unknown conversation shows a recovery state', await page.getByText("We couldn't find that conversation").isVisible());

// ── 5. Received request accept ───────────────────────────────────────────────
await page.goto(base + '/messages?tab=received');
const beforeAccept = await page.locator('.card').count();
await page.getByRole('button', { name: 'Accept' }).first().click();
await page.waitForTimeout(300);
check('accepting a request creates a match', await page.getByText(/You matched with/).first().isVisible());

// ── 6. Shop → cart → checkout → order ────────────────────────────────────────
await page.goto(base + '/shop/1');
await page.getByRole('button', { name: 'Increase quantity' }).click();
await page.getByRole('button', { name: /^Add to cart/ }).first().click();
await page.goto(base + '/cart');
const qty = await page.locator('.qty__value').first().textContent();
check('cart reflects chosen quantity', qty.trim() === '2', `qty=${qty.trim()}`);
await page.getByRole('link', { name: /Checkout/ }).click();
await page.waitForURL('**/checkout');
await page.getByLabel('Delivery address').fill('short');
await page.getByRole('button', { name: /Place order/ }).click();
check('checkout validates address', await page.getByText('Enter a complete delivery address').isVisible());
await page.getByLabel('Delivery address').fill('12 MG Road, Bangalore 560001');
await page.getByRole('radio', { name: /Cash on delivery/ }).click();
await page.getByRole('button', { name: /Place order/ }).click();
await page.waitForURL('**/orders/**', { timeout: 10000 });
await page.getByText('Order placed!').waitFor({ timeout: 10000 });
check('order placed → confirmation', true);
await page.goto(base + '/cart', { waitUntil: 'networkidle' });
check('cart emptied after order', await page.getByText('Your cart is empty').isVisible());

// ── 7. Service booking ───────────────────────────────────────────────────────
await page.goto(base + '/services/1/book');
await page.getByRole('button', { name: /Select a time to continue/ }).click({ force: true });
check('booking blocks without a time', await page.getByText('Choose a time slot to continue').isVisible());
await page.getByRole('radio', { name: '10:00 AM' }).click();
await page.getByRole('button', { name: 'Confirm booking' }).click();
await page.waitForURL('**/bookings/**', { timeout: 10000 });
await page.getByText('Booking confirmed!').waitFor({ timeout: 10000 });
check('booking confirmed', true);
await page.goto(base + '/activity/bookings', { waitUntil: 'networkidle' });
const bookingCount = await page.locator('.record-card').count();
check('booking appears in activity', bookingCount >= 4, `${bookingCount} bookings`);

// ── 8. Adoption request validation ───────────────────────────────────────────
await page.goto(base + '/adopt/10/request');
const submit = page.getByRole('button', { name: /Complete 3 more fields/ });
check('adoption submit blocked until complete', await submit.getAttribute('aria-disabled') === 'true');
await page.getByLabel(/great fit for your home/).fill('We have a large garden and years of experience.');
await page.getByRole('button', { name: 'Apartment' }).click();
await page.getByRole('button', { name: '3–7 years' }).click();
await page.getByRole('button', { name: /Submit adoption request/ }).click({ force: true });
check('adoption request submitted', await page.getByText('Request submitted!').isVisible());
await page.goto(base + '/activity/adoptions', { waitUntil: 'networkidle' });
const adoptCount = await page.getByText('PAWS Mumbai').count();
check('adoption request tracked', adoptCount >= 1, `${adoptCount} found`);

// ── 9. URL state: filters survive reload & back ──────────────────────────────
await page.goto(base + '/shop');
await page.getByRole('button', { name: /Toys/ }).click();
await page.waitForTimeout(200);
const shopUrl = page.url();
check('category filter writes to URL', shopUrl.includes('category=toys'), shopUrl);
await page.reload({ waitUntil: 'networkidle' });
check('filter survives reload', await page.getByRole('button', { name: /Toys/ }).getAttribute('aria-pressed') === 'true');

await page.goto(base + '/discover');
await page.getByRole('tab', { name: /Feed/ }).click();
await page.waitForTimeout(200);
check('tab writes to URL', page.url().includes('tab=feed'));
await page.goBack();
await page.waitForTimeout(300);
check('browser back returns to previous tab', !page.url().includes('tab=feed'), page.url());

// ── 10. Auth guard + deep-link return ────────────────────────────────────────
await ctx.clearCookies();
await page.goto(base + '/home');
await page.evaluate(() => localStorage.removeItem('noah.session.v1'));
await page.goto(base + '/shop/3');
await page.waitForTimeout(300);
check('protected route redirects guests', page.url().includes('/welcome'), page.url());
await page.getByRole('button', { name: 'Sign in to the demo account' }).click();
await page.waitForTimeout(800);
check('sign-in returns to intended page', page.url().includes('/shop/3'), page.url());

console.log(results.join('\n'));
console.log('\nERRORS:', errors.length ? [...new Set(errors)].join('\n') : '(none)');
const failed = results.filter(r => r.startsWith('FAIL')).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
await browser.close();
process.exit(failed ? 1 : 0);

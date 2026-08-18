import { chromium } from 'playwright';
const base = 'http://localhost:5173';
const ROUTES = ['/home','/discover','/services','/services/1','/shop','/shop/1','/cart','/messages','/pet','/profile','/activity/adoptions'];
const b = await chromium.launch();
const results = [];

for (const scheme of ['light','dark']) {
  const ctx = await b.newContext({ viewport:{width:1440,height:900}, colorScheme: scheme });
  const page = await ctx.newPage();
  await page.goto(base + '/welcome');
  await page.evaluate(() => localStorage.setItem('noah.session.v1', JSON.stringify({authenticated:true,onboardedAt:new Date().toISOString()})));
  await page.evaluate(s => localStorage.setItem('noah.theme', s), scheme);

  for (const route of ROUTES) {
    await page.goto(base + route, { waitUntil:'networkidle' });
    await page.waitForTimeout(150);
    const bad = await page.evaluate(() => {
      const lum = (r,g,b2) => { const f=c=>{c/=255; return c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4);}; return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b2); };
      const parse = c => { const m=c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/); return m ? {r:+m[1],g:+m[2],b:+m[3],a:m[4]===undefined?1:+m[4]} : null; };
      // Walk up for the first opaque background behind an element.
      // Composite the stack of (possibly translucent) backgrounds. For a
      // translucent layer over an unknown photo, assume the worst case (white).
      const bgOf = el => {
        const layers = [];
        let n = el;
        while (n && n !== document.documentElement) {
          const cs = getComputedStyle(n);
          let c = parse(cs.backgroundColor);
          const bi = cs.backgroundImage;
          if ((!c || c.a === 0) && bi && bi.includes('gradient')) {
            c = parse((bi.match(/rgba?\([^)]+\)/) || [''])[0]);
          }
          if (c && c.a > 0) {
            layers.push(c);
            if (c.a >= 0.999) break;
          }
          n = n.parentElement;
        }
        let out = { r:255, g:255, b:255 };
        for (let i = layers.length - 1; i >= 0; i--) {
          const l = layers[i];
          out = {
            r: l.r * l.a + out.r * (1 - l.a),
            g: l.g * l.a + out.g * (1 - l.a),
            b: l.b * l.a + out.b * (1 - l.a),
          };
        }
        return out;
      };
      const ratio = (f,bg) => {
        const L1 = lum(f.r,f.g,f.b), L2 = lum(bg.r,bg.g,bg.b);
        return (Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
      };
      const out = [];
      const nodes = [...document.querySelectorAll('body *')].filter(el => {
        if (!el.childNodes.length) return false;
        const hasText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
        if (!hasText) return false;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) return false;
        const cs = getComputedStyle(el);
        return cs.visibility !== 'hidden' && cs.opacity !== '0' && !el.closest('.sr-only');
      });
      for (const el of nodes) {
        const cs = getComputedStyle(el);
        const fg = parse(cs.color);
        if (!fg || fg.a < 0.6) continue;
        // Text over a photo can't be measured this way; those use scrims.
        if (el.closest('.media, .hero, .celebrate, .adopt-hero, .app-sidebar, .app-drawer, .app-tabbar, .post__text, .gpid-card, .deck, .cover, .auth__aside')) continue;
        const bg = bgOf(el);
        const size = parseFloat(cs.fontSize);
        const bold = parseInt(cs.fontWeight,10) >= 700;
        const large = size >= 24 || (size >= 18.66 && bold);
        const need = large ? 3 : 4.5;
        const r = ratio(fg,bg);
        if (r < need) out.push({ t: el.textContent.trim().slice(0,32), cls: el.className.toString().slice(0,40), r: +r.toFixed(2), need, size });
      }
      return out;
    });
    for (const x of bad) results.push(`${scheme} ${route}: ${x.r}:1 (need ${x.need}) "${x.t}" .${x.cls}`);
  }
  await ctx.close();
}
console.log(results.length ? [...new Set(results)].join('\n') : 'No contrast failures found.');
console.log('\ntotal failures:', results.length);
await b.close();
process.exit(results.length ? 1 : 0);

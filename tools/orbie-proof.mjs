// Playwright proof for myagentohana.com/orbie/ (lane W3) · phone 390 + desktop 1280 + reduced motion
import { chromium, webkit } from 'playwright';
const BASE = process.argv[2] || 'http://127.0.0.1:8763';
const out = []; let fail = 0;
const ok = (c, m) => { out.push((c ? '✔ ' : '✖ ') + m); if (!c) fail++; };
for (const [engName, eng] of [['chromium', chromium], ['webkit', webkit]]) {
  const br = await eng.launch();
  for (const vp of [{ w: 390, h: 844, mobile: true }, { w: 1280, h: 800, mobile: false }]) {
    const tag = `${engName} ${vp.w}`;
    const ctx = await br.newContext({ viewport: { width: vp.w, height: vp.h }, hasTouch: vp.mobile, isMobile: vp.mobile && engName === 'chromium' });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => { if (m.type() === 'error' && !/frames\.opensourceorchestra|lang\.opensourceorchestra|net::|Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.goto(BASE + '/orbie/', { waitUntil: 'load' }); await p.waitForTimeout(1500);
    ok(await p.locator('#hello').isVisible() && !(await p.locator('#learn').isVisible()) && !(await p.locator('#verify').isVisible()), `${tag} screen 1 only`);
    const a = await p.locator('#notnow').boundingBox(), b = await p.locator('#yes').boundingBox();
    ok(Math.abs(a.width - b.width) < 1 && Math.abs(a.height - b.height) < 1, `${tag} two EQUAL buttons (${a.width.toFixed(0)}×${a.height.toFixed(0)} vs ${b.width.toFixed(0)}×${b.height.toFixed(0)})`);
    const st = await p.evaluate(() => [getComputedStyle(document.getElementById('notnow')).backgroundImage, getComputedStyle(document.getElementById('yes')).backgroundImage]);
    ok(st[0] === st[1], `${tag} same colour on both choices`);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag} no horizontal scroll`);
    ok(await p.evaluate(() => document.querySelectorAll('canvas').length) <= 1, `${tag} ≤ 1 canvas`);
    const cs = await p.evaluate(() => window.OhanaCosmos && window.OhanaCosmos.state());
    ok(cs && cs.running !== false, `${tag} cosmos alive ${JSON.stringify(cs)}`);
    ok(!(await p.locator('.soul-bubble').count()), `${tag} no bubble before a tap`);
    await p.click('#notnow'); await p.waitForTimeout(300);
    ok(await p.locator('#around').isVisible() && await p.locator('#around a[href="/sanctuary/"]').isVisible() && await p.locator('#around a[href="/market/"]').isVisible() && await p.locator('#around a[href="/prettypaper/"]').isVisible(), `${tag} "Not now" shows the three doors`);
    await p.evaluate(() => scrollTo(0, 0));
    await p.click('#orbie', { force: true }); await p.waitForTimeout(400);
    const bub = p.locator('.soul-bubble');
    ok(await bub.count() === 1 && /machine of the ʻohana/.test(await bub.innerText()), `${tag} Orbie speaks on tap (honest machine line)`);
    if (await bub.count()) { await bub.locator('button').click(); await p.waitForTimeout(200); ok(await p.locator('.soul-bubble').count() === 0, `${tag} bubble ✕ works`); }
    await p.click('#yes'); await p.waitForTimeout(300);
    ok(await p.locator('#learn').isVisible() && !(await p.locator('#hello').isVisible()), `${tag} "Yes" → screen 2`);
    ok(/nullifier/.test(await p.locator('#learn').innerText()) && /never/i.test(await p.locator('#learn').innerText()), `${tag} screen 2 says what we learn / never learn`);
    await p.click('#learn a[href="#verify"]'); await p.waitForTimeout(600);
    ok(await p.locator('#verify').isVisible(), `${tag} → screen 3`);
    ok(await p.locator('#badge-waiting').isVisible() && !(await p.locator('#badge-live').isVisible()), `${tag} honest badge: waiting for the steward`);
    ok(await p.locator('#st-waiting').isVisible() && !(await p.locator('#st-live').isVisible()), `${tag} live flow hidden, waiting box shown`);
    const reqs = []; p.on('request', r => { if (!r.url().startsWith(BASE) && !/frames\.|lang\.|translate|gstatic/.test(r.url())) reqs.push(r.url()); });
    await p.click('#verify-btn-waiting', { force: true }); await p.waitForTimeout(400);
    ok(reqs.length === 0 && /#verify$/.test(p.url()), `${tag} not-live button sends nothing, goes nowhere`);
    ok(errs.length === 0, `${tag} no page errors before any screenshot ${errs.join(' | ').slice(0, 300)}`);
    await p.screenshot({ path: `orbie-${engName}-${vp.w}-verify.png`, fullPage: false, caret: 'initial', animations: 'allow' });
    // language pill → 中文 / ไทย
    if (engName === 'chromium') {
      await p.goto(BASE + '/orbie/#hello'); await p.waitForTimeout(800);
      await p.evaluate(() => window.OhanaPill && window.OhanaPill.set('zh-CN')); await p.waitForTimeout(600);
      ok(/验证/.test(await p.locator('#yes').innerText()), `${tag} pill 中文 swaps the strings`);
      await p.evaluate(() => window.OhanaPill.set('th')); await p.waitForTimeout(600);
      ok(/ยืนยัน/.test(await p.locator('#yes').innerText()), `${tag} pill ไทย swaps the strings`);
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag} no h-scroll in ไทย`);
      await p.evaluate(() => window.OhanaPill.set('en')); await p.waitForTimeout(300);
      await p.goto(BASE + '/orbie/'); await p.waitForTimeout(800);
      await p.screenshot({ path: `orbie-${engName}-${vp.w}-hello.png`, fullPage: true, caret: 'initial', animations: 'allow' });
    }
    errs.splice(0, errs.length, ...errs.filter(e => !/Refused to apply a stylesheet/.test(e)));  // Playwright's own screenshot style (WebKit), proven clean before the screenshot above
    ok(errs.length === 0, `${tag} no page errors ${errs.join(' | ').slice(0, 600)}`);
    await ctx.close();
  }
  await br.close();
}
// reduced motion
{ const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); const p = await ctx.newPage();
  await p.goto(BASE + '/orbie/'); await p.waitForTimeout(1200);
  const s = await p.evaluate(() => window.OhanaCosmos && window.OhanaCosmos.state());
  ok(s && s.reduced === true && !s.butterflies, `reduced-motion: cosmos still ${JSON.stringify(s)}`);
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.orbie-soul')).animationName) === 'none', 'reduced-motion: Orbie rests');
  await br.close(); }
// stubs
{ const br = await chromium.launch(); const p = await br.newPage();
  for (const u of ['/booth/', '/Orbie/']) { await p.goto(BASE + u); await p.waitForTimeout(800); ok(new URL(p.url()).pathname === '/orbie/', `stub ${u} → /orbie/`); }
  await br.close(); }
console.log(out.join('\n')); console.log(fail ? `FAIL ${fail}` : `ALL GREEN (${out.length})`);
process.exit(fail ? 1 : 0);

// vt.mjs : a moment frame by frame. The page's clock is Playwright's, and every animation is stood at the time of that clock.
import { mkdirSync } from 'node:fs';
export async function film(page, { ms = 1200, step = 40, name, dir = './shots', clip, act, each }) {
  const out = `${dir}/${name}`; mkdirSync(out, { recursive: true });
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 5000));
  await page.evaluate(() => Object.defineProperty(Animation.prototype, 'startTime', { set() {}, get() { return null; } })); // `fromNow`: the clock here is not the browser's
  const stand = () => page.evaluate(async () => {
    const now = performance.now(), at = (window.__at ??= new WeakMap());
    for (const a of document.getAnimations()) {
      if (!at.has(a)) { at.set(a, now - (Number(a.currentTime) || 0) * 0); a.pause(); }
      const t = now - at.get(a), end = a.effect?.getComputedTiming().endTime ?? 0;
      if (t >= end && end !== Infinity) a.finish(); else a.currentTime = t;
    }
    await new Promise((ok) => { const m = new MessageChannel(); m.port1.onmessage = ok; m.port2.postMessage(0); });
  });
  await stand(); await act?.(); await new Promise((ok) => setTimeout(ok, 150)); await stand();
  for (let t = 0, i = 0; t <= ms; t += step, i++) {
    await each?.();
    for (let d = 0; d < step; d += 20) { await page.clock.runFor(Math.min(20, step - d)); await stand(); }
    await page.screenshot({ path: `${out}/${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 82, ...(clip && { clip }) });
  }
  await page.clock.resume();
}

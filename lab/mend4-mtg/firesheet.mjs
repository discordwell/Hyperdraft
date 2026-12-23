// firesheet.mjs : the fire and the rip by themselves, picture after picture, into /tmp/fire.png
import { open } from '~/tools/browse.mjs'; import { readFileSync } from 'node:fs';
const { page, close } = await open({ size: 'desk' });
await page.setContent('<body style="margin:0;background:#5a2430"><canvas id=c width=1720 height=900></canvas>');
await page.addScriptTag({ content: readFileSync('/tmp/fire.js', 'utf8') });
await page.evaluate(() => {
  const c = document.getElementById('c').getContext('2d'), all = window.F.blaze({ x: 0, y: 0, size: 1.6, wide: 95, lands: 0 }), rip = window.F.rip({ x: 0, y: 0, wide: 820, after: 0, reaches: 170 });
  const at = (bits, t, x, y) => { for (const b of [...bits].sort((a, b) => !!a.over - !!b.over)) { const s = t - b.after; if (s < 0 || s > b.lives) continue; c.setTransform(1, 0, 0, 1, x, y); c.globalAlpha = 1; c.lineCap = c.lineJoin = 'round'; b.draw(c, s, 1 - s / b.lives); } };
  [40, 90, 140, 190, 240, 290, 340, 390, 440, 490, 540, 600].forEach((t, i) => at(all, t, 150 + (i % 6) * 285, 270 + Math.floor(i / 6) * 270));
  [40, 120, 220, 420].forEach((t, i) => at(rip, t, 430 + (i % 2) * 860, 660 + Math.floor(i / 2) * 120));
});
await page.screenshot({ path: '/tmp/fire.png', clip: { x: 0, y: 0, width: 1720, height: 900 } }); await close();

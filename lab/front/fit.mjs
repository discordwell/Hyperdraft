import { open } from '~/tools/browse.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const S = '~/wt/evening-frame/frontend/src/shelf/pictures/', b = (f) => readFileSync(f).toString('base64');
const { page, close } = await open({ size: 'desk' });
await page.goto('https://hyperdraft.discordwell.com/draft'); await page.waitForTimeout(800);
const out = await page.evaluate(async ({ full, ph, laid }) => {
  const pic = async (u) => createImageBitmap(await (await fetch(u)).blob()), W = 520, H = 325;
  const F = await pic(`data:image/png;base64,${full}`), P = await pic(`data:image/webp;base64,${ph}`), A = {};
  for (const c of laid) A[c.art] ??= await pic(`/api/pic/${c.art.split('/').map(encodeURIComponent).join('/')}?w=640`);
  const sheet = () => new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true });
  const t = sheet(), cw = 0.62 * F.width; t.filter = 'blur(2px)'; t.drawImage(F, 0.2 * F.width, 0, cw, cw * 0.625, 0, 0, W, H);
  const holes = sheet(); holes.drawImage(P, 0, 0, W, H); const hole = holes.getImageData(0, 0, W, H).data, T = t.getImageData(0, 0, W, H).data;
  const made = (filter, blur = 'blur(2px)') => {
    const u = sheet(); u.fillStyle = '#8f97a3'; u.fillRect(0, 0, W, H);
    for (const c of laid) { const p = A[c.art], w = c.w * W, h = w * p.height / p.width, x = c.x * W - w / 2, y = c.y * H - h / 2, [a, r, d, l] = c.cut ?? [0, 0, 0, 0]; u.save(); u.beginPath(); u.rect(x + l * w, y + a * h, w * (1 - l - r), h * (1 - a - d)); u.clip(); u.filter = filter; u.drawImage(p, x, y, w, h); u.restore(); }
    u.drawImage(P, 0, 0, W, H); const v = sheet(); v.filter = blur; v.drawImage(u.canvas, 0, 0); return v;
  };
  const err = (filter) => { const D = made(filter).getImageData(0, 0, W, H).data; let e = 0, n = 0; for (let i = 0; i < D.length; i += 4) if (hole[i + 3] < 150) { e += Math.abs(D[i] - T[i]) + Math.abs(D[i + 1] - T[i + 1]) + Math.abs(D[i + 2] - T[i + 2]); n += 3; } return e / n; };
  const res = [];
  for (const s of [1, 1.2, 1.4, 1.6, 1.9]) for (const l of [1, 1.15, 1.3, 1.45, 1.6, 1.8]) res.push([err(`brightness(${l}) saturate(${s})`), `brightness(${l}) saturate(${s})`]);
  res.sort((a, b) => a[0] - b[0]);
  const all = new OffscreenCanvas(W * 3, H), z = all.getContext('2d'); z.drawImage(F, 0.2 * F.width, 0, cw, cw * 0.625, 0, 0, W, H); z.drawImage(made('none', 'none').canvas, W, 0); z.drawImage(made(res[0][1], 'none').canvas, W * 2, 0);
  return { now: err('none'), best: res.slice(0, 5), png: [...new Uint8Array(await (await all.convertToBlob()).arrayBuffer())] };
}, { full: b('/tmp/looks/mtg-turn3.png'), ph: b(S + 'mtg.webp'), laid: JSON.parse(readFileSync(S + 'laid.json')).mtg });
writeFileSync('/tmp/fit.png', Buffer.from(out.png)); console.log(out.now, JSON.stringify(out.best)); await close();

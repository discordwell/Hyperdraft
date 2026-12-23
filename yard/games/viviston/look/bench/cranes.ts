// Her five cranes without the game: as they are painted, drawn in, reaching out, and with a container each.
import { picture } from '../art.ts';
import { BODY } from '../body/sperm.ts';
import { type Arm, cranes, EDGE, type End, HER, JIBS, rests, stance } from '../cranes.ts';
import { boom } from '../jib.ts';
const on = await cranes(), her = await picture(BODY.picture);
const ROWS: readonly { readonly beside: number | null; readonly down: number; readonly end: End }[] = [{ beside: null, down: 0, end: 'open' }, { beside: 52, down: 40, end: 'open' }, { beside: 98, down: 80, end: 'grips' }, { beside: 144, down: 60, end: 'grips' }, { beside: -90, down: 40, end: 'open' }, { beside: 14, down: 40, end: 'open' }, { beside: 260, down: -330, end: 'grips' }, { beside: -200, down: -330, end: 'grips' }];
const many = new URLSearchParams(location.search), rows = many.has('row') ? [ROWS[Number(many.get('row'))]!] : ROWS, k = Number(many.get('k') ?? 1), high = many.has('high') ? Number(many.get('high')) : 440, from = 550 - high;
const c = document.body.appendChild(document.createElement('canvas')); c.width = 1100 * k; c.height = high * k * rows.length; const g = c.getContext('2d')!;
rows.forEach(({ beside, down, end }, n) => {
  g.setTransform(k, 0, 0, k, -230 * k, (n * high - from) * k); g.save(); g.beginPath(); g.rect(230, from, 1100, high); g.clip();
  g.drawImage(her, -HER.x / HER.k, -HER.y / HER.k, BODY.w / HER.k, BODY.h / HER.k);
  const all = JIBS.flatMap((j, i) => many.has('of') && Number(many.get('of')) !== i ? [] : [i]).map((i) => [JIBS[i]!, i] as const).map(([j, i]) => ({ ...stance(i, beside === null ? rests(i) : { x: j.post.x + beside, y: rests(i).y + down }), end }));
  if (many.has('along')) { const u = 1 / HER.k * 1.8; for (const [i, x, y, ex, ey, foot] of [[0, 304, 379.7, 250, 190, 'post'], [1, 501.5, 366.2, 470, 180, 'post'], [2, 689.2, 362.6, 760, 170, 'post'], [3, 878, 355.7, 960, 200, 'post'], [4, 1069.8, 343.6, 1010, 180, 'post'], [1, 262, 392, 330, 250, 'hide'], [3, 1290, 330, 1200, 200, 'hide']] as const) { const { line, bend } = boom({ x, y: y + 8 * u }, { x: 0, y: -1 }, { x: ex, y: ey }, { x: Math.sign(ex - x) * 0.12, y: -0.993 }, 60, u); on.along(g, { i, id: `${i}${foot}`, line, bend, wrist: 14 * u * 0.56, foot, under: 8 * u, spent: i === 3 ? 1 : 0 } satisfies Arm); } g.restore(); return; }
  on.draw(g, all, () => { if (end === 'grips') for (const { wrist } of all) { g.fillStyle = '#7a4a2c'; g.fillRect(wrist.x - 34, wrist.y + EDGE, 68, 40); } }); g.restore();
});
document.body.dataset.ready = '1';

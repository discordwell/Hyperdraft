// Her five cranes without the game: as they are painted, drawn in, reaching out, and with a container each.
import { picture } from '../art.ts';
import { BODY } from '../body/sperm.ts';
import { cranes, EDGE, type End, HER, JIBS, rests, stance } from '../cranes.ts';
const on = await cranes(), her = await picture(BODY.picture);
const ROWS: readonly { readonly beside: number | null; readonly down: number; readonly end: End }[] = [{ beside: null, down: 0, end: 'open' }, { beside: 52, down: 40, end: 'open' }, { beside: 98, down: 80, end: 'grips' }, { beside: 144, down: 60, end: 'grips' }];
const many = new URLSearchParams(location.search), rows = many.has('row') ? [ROWS[Number(many.get('row'))]!] : ROWS, k = Number(many.get('k') ?? 1), high = 440;
const c = document.body.appendChild(document.createElement('canvas')); c.width = 1100 * k; c.height = high * k * rows.length; const g = c.getContext('2d')!;
rows.forEach(({ beside, down, end }, n) => {
  g.setTransform(k, 0, 0, k, -230 * k, (n * high - 110) * k); g.save(); g.beginPath(); g.rect(230, 110, 1100, high); g.clip();
  g.drawImage(her, -HER.x / HER.k, -HER.y / HER.k, BODY.w / HER.k, BODY.h / HER.k);
  const all = JIBS.map((j, i) => ({ ...stance(i, beside === null ? rests(i) : { x: j.post.x + beside, y: rests(i).y + down }), end }));
  on.draw(g, all, () => { if (end === 'grips') for (const { wrist } of all) { g.fillStyle = '#7a4a2c'; g.fillRect(wrist.x - 34, wrist.y + EDGE, 68, 40); } }); g.restore();
});
document.body.dataset.ready = '1';

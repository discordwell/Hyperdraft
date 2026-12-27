import { it } from 'vitest';
import { layoutOf } from '~/wt/mend2-cats/frontend/src/table/games/cats/layout';
it('x', () => { for (const [w, h] of [[1728, 894], [390, 800]] as const) { const at = layoutOf(w, h); for (const to of ['you', 'foe'] as const) for (const p of ['couch', 'sunbeam', 'bowl'] as const) { const t = at[to].touch[p], x = t.x + t.w / 2, y = t.y + t.h * 0.7; console.log(w, to, p, (['you', 'foe'] as const).map((f) => Math.round(Math.min(720, 380 + 0.4 * Math.hypot(at.stand[f].x - x, at.stand[f].y - y))))) } } });

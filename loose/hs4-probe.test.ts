import { it } from 'vitest';
import { beds, layout } from '~/wt/mend2-hearthstone/frontend/src/table/games/hearthstone/layout';
it('probe', () => {
  for (const [w, h] of [[1440, 900], [1280, 720], [1920, 1080], [1024, 700], [1366, 640], [900, 800]] as const) {
    const l = layout(w, h), { hand, card: [cw, high], trough, u } = l as any, low = Math.max(...beds(trough.you, 9).map(([, y]: any) => trough.you.y + y)), bed = trough.you.bed;
    const top = (down: number, s: number) => Math.round(hand.y + hand.h + (down / 100 - s) * high);
    console.log(w, h, 'u', u, 'phone', l.phone, 'hand', JSON.stringify(hand), 'card', cw, high, 'stone middle', Math.round(low), 'bed', bed, 'top now', top(-12, 1.28), 'top 4% 1.14', top(4, 1.14), 'rest', top(0, 1));
  }
});

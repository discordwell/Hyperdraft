/**
 * What clears the whole table: the engine lets go its steam, a white wall of it rolls over the cloth from the window's one end to the other, and whoever dies of it is torn as it goes over them.
 * Until 2026-12-29 four creatures were torn by nothing at all, and a card for two mana darkened the table.
 */
import type { Bit } from './bits';
import type { MagicBoard } from './shape';

/** ms the front of it needs from one side of the table to the other. */
export const PASSES = 380;
/** ms until it comes: it is heard first, and the light goes. */
export const STEAMS = 200;
const stand = (board: MagicBoard): string[] => [...board.you.creatures, ...board.foe.creatures];
/** Whether what has just happened was aimed at nobody and cost two creatures or more their lives. */
export function clears(before: MagicBoard, now: MagicBoard): boolean {
  const top = before.stack[0];
  return !!top && !top.targets.length && !now.stack.some((it) => it.id === top.id) && stand(before).filter((id) => now.you.graveyard.includes(id) || now.foe.graveyard.includes(id) || !(id in now.cards)).length > 1;
}
const PUFFS = 30, LONG = 0.42; // of the table's width: so long is the cloud behind its front
/** When its front has reached `x` of `wide`, ms after it began. */
export const passes = (x: number, wide: number): number => Math.max(0, Math.min(1, x / Math.max(1, wide))) * PASSES;

/** The wall of steam over a table so wide and so high, `after` ms from now. Flat clouds with a shadow under each, no gradient: they are drawn anew in every picture. */
export function steam(wide: number, high: number, after: number): Bit[] {
  const big = Math.max(70, high * 0.17), lives = PASSES + 420;
  return Array.from({ length: PUFFS }, (_, i): Bit => {
    const lane = (i * 0.618034) % 1, behind = ((i * 0.381966) % 1) * LONG, size = big * (0.7 + ((i * 0.27) % 1) * 0.7), turn = (i % 7) - 3;
    return {
      after, lives, over: true,
      draw(c, t) {
        const goes = t / PASSES, x = (goes * (1 + LONG) - behind) * wide, y = lane * high * 1.04 - high * 0.02 - goes * 26 + Math.sin(goes * 5 + i) * 8, thin = Math.max(0, 1 - Math.max(0, goes - 0.75 - behind * 0.6) * 1.5), r = size * (0.75 + 0.45 * Math.min(1.4, goes));
        if (x < -r * 2 || x > wide + r * 2 || thin <= 0) return;
        c.globalAlpha = thin * 0.9;
        for (const [colour, dx, dy] of [['#b9bfe0', 0, r * 0.16], ['#fffdf4', 0, 0]] as const) {
          c.fillStyle = colour;
          c.beginPath();
          for (const [px, py, pr] of [[0, 0, 1], [-0.75, 0.2 + turn * 0.05, 0.68], [0.7, 0.24, 0.62], [0.1 + turn * 0.08, -0.55, 0.6]] as const) {
            c.moveTo(x + dx + (px + pr) * r, y + dy + py * r);
            c.arc(x + dx + px * r, y + dy + py * r, pr * r, 0, Math.PI * 2);
          }
          c.fill();
        }
      },
    };
  });
}

// An arm of a kind of its own, after a great ship is broken: twice as strong as the others, and always at what it does (asked for so, 2026-12-23). `content/arms.ts` says what that is.
import type { Reach, Spot } from '../client/fight/arms-types.ts';
import { calm, her } from '../client/her-layer.tsx';
import type { DesignBox } from '../../../packages/shell/src/game.ts';

/** What each does with nobody in it: a fist that closes once more, a hand that lies round something, one that has a container up. */
type Deed = 'squeezes' | 'closes' | 'lifts' | 'open';
const DEEDS: Readonly<Record<string, Deed>> = { nightWatch: 'squeezes', shyOne: 'closes', davit: 'closes', crane: 'lifts', backDoor: 'open', redArm: 'open' };
export const deedOf = (kind: string): Deed => DEEDS[kind] ?? 'open';

/** The arm on the screen, `at` where its hand is on the page. */
export function greatReach(kind: string, id: string, at: { readonly side: 1 | -1; readonly palm: Spot; readonly size: number }, box: Pick<DesignBox, 'scale' | 'offset'>, t: number): readonly Reach[] {
  const ship = her(), k = box.scale, bow = ship?.place('rib:0') ?? null, stern = ship?.place('rib:4') ?? null; if (ship === null || bow === null || stern === null) return [];
  const long = bow.x - stern.x, root = ship.under(at.side < 0 ? stern.x - 0.06 * long : bow.x - 0.27 * long); if (root === null) return [];
  const deed = deedOf(kind), still = calm(), sway = still ? 0 : Math.sin(t / 1.6 + at.side), beat = still || deed !== 'squeezes' ? 0 : Math.max(0, Math.sin(t * 1.5)) ** 6;
  const /* the fingers of an open hand hang lower */ palm = { x: box.offset.x + (at.palm.x - (deed === 'open' ? 0.5 * at.side * at.size : 0)) * k, y: box.offset.y + (at.palm.y - (deed === 'open' ? 1.05 * at.size : 0)) * k + sway * 4 * k };
  return [{ id, looks: 'plain', metal: false, root: { x: root.x, y: root.y }, out: { x: 0, y: -1 }, palm, on: null, size: at.size * k * (1 - 0.08 * beat), shut: 0, tremble: 0, tired: 0, limp: 0, lit: deed === 'open' ? 1 : 0, ...(deed === 'squeezes' ? { fist: true } : {}) }];
}

// SCP-1471 in the room (2026-12-24; mechanics/cage/foes/scp_1471.ts): where it stands by the steps it still has to go, the
// two signs over its head, and what a card brings down on him where that is its last step.

import type { Intent } from "../../../packages/shell/src/game.ts";
import { FAR } from "../mechanics/cage/foes/scp_1471.ts";
import type { CageThing, PlayPreview, ThingAfter } from "./shape.tsx";

/** What stands on the stage: its feet, its height, and the foot of the sign over its head. */
type Stood = { readonly feet: { readonly x: number; readonly y: number }; readonly height: number; readonly intent: { readonly x: number; readonly y: number } };

/** The steps a thing still has to go to be right behind him, loose; null for any other. */
export const stepsOf = (x: Pick<CageThing, "foe" | "inCage"> | null): number | null => (x === null || x.inCage ? null : (x.foe?.away ?? null));

/** How tall it is and how far up the floor it stands with all its steps to go, and how tall it is right behind him, in his heights. */
const AWAY = { tall: 0.3, up: 0.43 }, BEHIND_HIM = { tall: 1.38, up: 0.02 };
/** Its skull's middle, and how far it reaches to the left and the right of its feet, in its own heights. */
export const SKULL = { up: 0.91, left: 0.12, right: 0.14 } as const;

/** The room it comes near in: no part of it stands over `top`, its skull keeps right of `clear` and its sign (`w` by `h`) right of `left`. */
export type NearRoom = { readonly top: number; readonly clear: number; readonly left: number; readonly sign: { readonly w: number; readonly h: number } };

/**
 * Where it stands with `steps` to go: from over its plate at the far end of the room to right behind him, larger with each
 * by the same share, as a thing that comes nearer is. Its sign stands over its head, and beside it once no room is left there.
 */
export function stoodAt<S extends Stood>(steps: number, home: S, hero: Stood, room: NearRoom): S {
  const near = Math.min(1, Math.max(0, (FAR - steps) / (FAR - 1)));
  const most = Math.min(BEHIND_HIM.tall * hero.height, hero.feet.y - BEHIND_HIM.up * hero.height - room.top), least = AWAY.tall * hero.height;
  const height = least * (most / least) ** near;
  // Its way over the floor goes with its size, so it comes straight at him.
  const way = (height - least) / (most - least);
  const last = Math.max(hero.feet.x, room.clear + SKULL.left * most);
  const x = home.feet.x + (last - home.feet.x) * (0.45 * near + 0.55 * way);
  const y = hero.feet.y - hero.height * (AWAY.up + (BEHIND_HIM.up - AWAY.up) * way);
  const { w, h } = room.sign, over = y - height - 12, beside = over - h < room.top;
  const sign = beside ? { x: x + SKULL.right * height + 12 + w / 2, y: y - SKULL.up * height + h / 2 } : { x, y: over };
  return { ...home, feet: { ...home.feet, x, y }, height, intent: { ...home.intent, x: Math.max(sign.x, room.left + w / 2), y: sign.y } };
}

/** What the steps are, in words, for their sign. As asked (2026-12-24): the end of the turn is named too. */
export const stepsSay = (steps: number): string => `${steps === 1 ? "1 step to go: the next card you play brings the blow." : `${steps} steps to go, one for each card you play.`} The end of your turn is a step as well.`;

/** Its sign with the steps it still has to go beside what it hits for: as it stands, or as a card held leaves it (`after`). */
export function withSteps(i: Intent | null, x: Pick<CageThing, "foe" | "inCage"> | null, after: Pick<ThingAfter, "away" | "inCage"> | null): Intent | null {
  const now = stepsOf(x);
  if (i === null || i.unread || now === null || after?.inCage === true) return i;
  const steps = after?.away ?? now;
  return { ...i, chips: [...i.chips, { glyph: "steps", n: steps, times: 1, tip: stepsSay(steps) }] };
}

/** What reaches him past his Block if a card is played now, where every way to play it is its last step; null where one is not. */
export function blowOf(plays: readonly (Pick<PlayPreview, "strikes"> | null)[]): number | null {
  const all = plays.map((p) => p?.strikes?.left ?? null);
  return all.length === 0 || all.includes(null) ? null : Math.max(...(all as number[]));
}

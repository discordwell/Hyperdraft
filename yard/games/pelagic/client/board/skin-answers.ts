// What a strike that reaches Maren sets off in hers, seen while she gives orders: a quiet dotted line for each that does
// something because of it (turn.tsx `Answer`), read off the played out turn. Each that strikes back (Stargazer) has one to
// where that strike lands; and from there one runs to an arm of hers, that is hit whenever she is (It Grows Back). Its dots
// go the way the blow does. And where the card in the hand would have an arm go, that arm has one to the place it will have.

import { p as C } from "../../skin/palette.ts";
import { FIG } from "../shape.tsx";
import type { Pt } from "./measure.ts";
import { along, clamp } from "./measure.ts";
import type { Scene } from "./scene.ts";
import type { G } from "./skin-paint.ts";
import { LOSS, TAKES, dots } from "./skin-paint.ts";
import { ghostsAt } from "./stand.ts";

/** How far before its end a strike is met by them, and how small the dots of those that strike back are: with five that wait and four strikes there are twenty lines. */
const MET = 26;
const SMALL = 0.62;

export function paintAnswers(g: G, s: Scene): void {
  const { board: b, m } = s;
  const M = s.actor(FIG.hero);
  if (b.playing || M === undefined) return;
  const pale = ghostsAt(b, s.spots, m);
  const at = (id: number): (Pt & { readonly r: number }) | null => {
    const a = s.actor(FIG.follower(id));
    if (a !== undefined) return { x: a.x, y: a.y, r: a.w * 0.44 };
    const q = pale.get(id);
    return q === undefined ? null : { ...q, r: 44 };
  };
  for (const l of s.lanes.values()) for (const x of l.way.lane.answers) {
    const who = at(x.follower);
    if (who === null || s.hand?.id === x.follower) continue;
    const lands = along(l.way.way, l.way.way.len - MET);
    const side = { x: who.x + Math.sign(lands.x - who.x) * who.r, y: who.y };
    const alpha = clamp(l.open);
    if (x.does === "hit") dots(g, lands, side, 30, s.clock, LOSS, 0.85 * alpha);
    // One that does not find that foe strikes all the same, and nothing comes of it.
    else dots(g, side, lands, 30, s.clock, C.foam, (x.n === 0 ? 0.3 : 0.75) * alpha, SMALL);
  }
  const to = b.maren.gives ? b.ghosts.map((x) => pale.get(x.id)).find((q) => q !== undefined) : undefined;
  if (to !== undefined) dots(g, { x: M.x - M.w * 0.42, y: M.y + M.h * 0.12 }, { x: to.x + 48, y: to.y }, 26, s.clock, TAKES, 0.95);
}

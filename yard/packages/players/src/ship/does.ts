// What each order of a fight would do now (`--does`): it is done on copies in which all that the page hides is dealt anew, and what is
// said is what comes the same in every one of them. So nothing in it hangs on a card or a swing that nobody knows.
// As the game is now the page foretells a whole End turn and no order draws a card, so all of them say the same.

import { inCommon } from "../../../core/src/engine/public-sample.ts";
import { ponderous } from "../../../sim/src/doors/broadside.ts";
import type { Fight as Dealt } from "../../../sim/src/doors/broadside.ts";
import { comesOf, turnOf, withFire } from "./foretold.ts";
import type { Turn } from "./foretold.ts";
import { inFight, stays } from "./game.ts";
import type { Fight, Run, Ship } from "./game.ts";
import { happened } from "./happened.ts";
import type { ShipPage } from "./page.ts";
import { UNDO } from "./store.ts";
import type { Kept } from "./store.ts";
import { offersOn } from "./words.ts";

/** Copies for an order that shows something hidden: of two things that are as likely, all would show the same one time in 30,000. */
const DEALS = 16;

/** The page with what each order of its fight brings at once, where it brings something, and with what the turn comes to for those too that the text does not list; as it is where there is no fight. */
export async function withDoes(g: Ship, kept: Kept, page: ShipPage): Promise<ShipPage> {
  const run = kept.run, f = inFight(run);
  if (f === null) return page;
  const { door } = await ponderous(), deals = Array.from({ length: DEALS }, (_, n): Run => ({ ...run, fight: door.might(f as unknown as Dealt, n) as unknown as Fight }));
  const would = (key: string): readonly string[] => {
    const ways: (readonly string[])[] = [];
    for (const from of deals) {
      const { state, events } = g.run.step(from, key);
      ways.push(happened(g, from, state, key, events, null, []));
      // What can be taken back has shown nothing, and comes the same in every deal.
      if (!stays(g, from, state, key, events)) break;
    }
    const sure = inCommon(ways);
    return [...sure, ...(ways.some((w) => w.length > sure.length) ? ["What else comes hangs on what nobody knows yet."] : [])];
  };
  const base = turnOf(g, f, false), marked = new Map(g.fight.worth(f).map((w) => [w.key, w.why])), of = new Map(offersOn(g, kept).map((o) => [o.id, o]));
  let burnt: Turn | null = null;
  const fired = (): Turn => (burnt ??= withFire(g, base));
  const acts = page.acts.map((a) => { const o = of.get(a.id); return o === undefined || o.key === UNDO ? a : { ...a, ...(a.comes === undefined ? comesOf(g, base, fired, o, marked) : {}), ...((does) => (does.length === 0 ? {} : { does }))(would(o.key)) }; });
  return JSON.parse(JSON.stringify({ ...page, acts }).replaceAll("\u00a0", " ")) as ShipPage;
}

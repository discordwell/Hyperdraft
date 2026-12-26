// What each act of a fight would do now (`--does`): it is done on copies in which all that the page hides is dealt anew, and what
// is said is what comes the same in every one of them. So nothing in it hangs on a card or a die that nobody knows. Beside what
// happens it says what is otherwise on the board then: a hand that takes hold of a ship may catch it, and no event has that.

import { inCommon } from "../../../core/src/engine/public-sample.ts";
import { openDoor } from "../../../sim/src/doors/hold.ts";
import { inFight } from "./game.ts";
import type { Fight, Hold, RunState } from "./game.ts";
import { changed, happened } from "./happened.ts";
import type { HoldPage } from "./page.ts";
import { idOf, offersOn } from "./words.ts";

/** Copies for an act that shows something hidden: of two things that are as likely, all would show the same one time in 30,000. */
const DEALS = 16;

/** The page with what each act of its fight would do now; as it is where there is no fight. */
export async function withDoes(h: Hold, state: RunState, page: HoldPage): Promise<HoldPage> {
  const fight = inFight(state);
  if (fight === null) return page;
  const { door } = await openDoor(), deal = (f: Fight, n: number): Fight => door.might(f as unknown as Parameters<typeof door.might>[0], n) as unknown as Fight, { since } = state.place;
  const deals = Array.from({ length: DEALS }, (_, n): RunState => ({ ...state, dice: { ...state.dice, seed: n }, place: { ...state.place, fight: deal(fight, n), ...(since === undefined ? {} : { since: { ...since, from: deal(since.from, n) } }) } }));
  const would = (key: string): readonly string[] => {
    const ways: (readonly string[])[] = [];
    let shows = false;
    for (const from of deals) {
      const r = h.run.step(from, key);
      if (!r.ok) return [`It would be refused: ${r.why}.`];
      // The next turn, or the next fight, is another board.
      const was = inFight(from), is = inFight(r.state), same = key !== "f:end" && was !== null && is !== null && r.state.place.group === from.place.group;
      ways.push([...new Set([...happened(h, from, r.state, r.events, key), ...(same ? changed(h, was, is, key) : [])])]);
      shows = r.reveals && same;
      if (!r.reveals) break;
    }
    const sure = inCommon(ways);
    return [...(sure.length > 0 ? sure : !shows && ways.every((w) => w.length === 0) ? ["Nothing more than it says."] : []), ...(ways.some((w) => w.length > sure.length) ? ["What else comes hangs on what nobody knows yet."] : []), ...(shows ? ["It shows something hidden, so it can't be taken back."] : [])];
  };
  const does = new Map(offersOn(h, state).map(({ key }) => [idOf(key), would(key)]));
  return { ...page, acts: page.acts.map((a) => ((its) => (its === undefined ? a : { ...a, does: its }))(does.get(a.id))) };
}

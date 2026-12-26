// What each act of a fight would do now (`--does`): it is done on copies in which all that the page hides is dealt anew, and what is said
// is what comes the same in every one of them. So nothing in it hangs on a key of the pile, on a die, or on what somebody wants whose number
// the page does not have yet. Who comes as this turn ends, by a door or with the lift, and where he gets on, is not hidden (page.ts `EndNow.comes`).

import { inCommon } from "../../../core/src/engine/public-sample.ts";
import { pidDoor } from "../../../sim/src/doors/put-it-down.ts";
import type { Fight as Dealt } from "../../../sim/src/doors/put-it-down.ts";
import { openKit } from "./fights.ts";
import { inFight } from "./game.ts";
import type { Pid } from "./game.ts";
import { happened } from "./happened.ts";
import { endingOf } from "./page-fight.ts";
import type { PidPage } from "./page.ts";
import { stateOf } from "./store.ts";
import type { Way } from "./store.ts";
import { offersOn } from "./words.ts";

/** Copies for an act that shows something hidden: of two things that are as likely, all would show the same one time in 30,000. */
const DEALS = 16;

/** The page with what each act of its fight would do now; as it is where there is no fight. */
export async function withDoes(p: Pid, way: Way, page: PidPage): Promise<PidPage> {
  const state = stateOf(way), { place } = state, f = inFight(p, state);
  if (f === null || place.at !== "fight") return page;
  const door = pidDoor((await openKit(p)).rules), come = f.waits.length - endingOf(p, f).end.waits.length;
  // The door reckons what those want who come after the next one, and is 1 off at times: told as sure, that was wrong (2026-12-26).
  const unseen = page.at.place === "fight" && page.at.behind?.after?.some((w) => "hidden" in w) === true;
  const deals = Array.from({ length: DEALS }, (_, n) => {
    const { waits, rules, ...rest } = door.might(place.fight as Dealt, n), hits = rules["foeHits"]!;
    // Those who come up with the lift want it by this number and by nothing else; which side of 1 it is on makes the difficulty.
    const others = { ...rules, foeHits: hits * (hits < 1 ? 1 - n / 100 : 1 + n / 100) };
    return { ...state, dice: { ...state.dice, seed: n }, place: { ...place, fight: { ...rest, rules: others, waits: waits.map((w, i) => ({ ...w, ...(i < come ? { side: f.waits[i]!.side } : {}), ...(unseen && i > 0 ? { want: w.want + n } : {}) })) } } } as typeof state;
  });
  const would = (key: string): readonly string[] => {
    const ways: (readonly string[])[] = [];
    for (const from of deals) {
      const r = p.run.step(from, key);
      if (!r.ok) return [`It would be refused: ${r.why}.`];
      ways.push(happened(p, p.client.engine.observe(from), r, p.client.engine.observe(r.state), key));
      if (!r.reveals && key !== "f:end") break;
    }
    const sure = inCommon(ways);
    return [...(sure.length > 0 ? sure : ways.every((w) => w.length === 0) ? ["Nothing more than it says."] : []), ...(ways.some((w) => w.length > sure.length) ? ["What else comes hangs on what nobody knows yet."] : [])];
  };
  const does = new Map(offersOn(p, way).flatMap(({ id, key }) => (key.startsWith("f:") ? [[id, would(key)] as const] : [])));
  return { ...page, acts: page.acts.map((a) => ((its) => (its === undefined ? a : { ...a, does: its }))(does.get(a.id))) };
}

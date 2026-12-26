// Another truth behind the same page of a run of PONDEROUS: for whoever may know the page and nothing else (broadside-session.test.ts, broadside-tools.test.ts).

import type { Fight as DoorFight } from "../../sim/src/doors/broadside.ts";
import { twin } from "../../sim/test/broadside-twin.ts";
import type { Fight, Run } from "../src/ship/game.ts";

/** What the page hides, laid another way: the captain's cards and his sealed swing, every pile and all dice, and of the run what is still to be drawn. */
export const behind = (s: Run): Run => ({ ...s, seed: s.seed + 77, fight: s.fight === null ? null : (twin(s.fight as unknown as DoorFight) as unknown as Fight), ...(s.here?.finds !== undefined && { here: { ...s.here, finds: s.here.finds.map((f, i) => (i < s.here!.shown! ? f : { steel: 99 })) } }) });
/** The same with her used cards as they went: the page names them in that order, and it is no secret. */
export const behindPage = (s: Run): Run => { const o = behind(s); return o.fight === null ? o : { ...o, fight: { ...o.fight, pile: s.fight!["pile"] } as Fight }; };

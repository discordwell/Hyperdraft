// The Climber of Shell and Climber (2026-12-24, as asked: "If the two can do something together that is seen (the Climber
// behind the Shell), that is better than a larger number"). It climbs onto the Shell-Beast's back as the fight opens, and
// the Work that fells the Shell-Beast brings it down on her. A deck that felled both before either had struck paid nothing
// there, and one that did not lost a Snap and a Grab in one turn: so up there it only Scratches, and as it comes down it
// asks which of the two she struck first. Once it is down it is the Ravine Climber of every other room (climber.ts).
//
// On Hard it sits up there as the fight opens and Grabs from turn one, past her walls, for what its jump lands for, in every Work
// that has not hit it; the Shell-Beast only stands up that turn (2026-12-24, as asked: "a question that spreads it is worth more
// than a harder one"). Of 32 recorded fights 18 had cost at most 5 health and two their run. Played again with this, seven cost at most 5.

import { rulesBlow } from "../../../content/hard.ts";
import { climber } from "./climber.ts";
import { type Foe, type FoeCtx, inHerWork, ranOff } from "./foe.ts";

/** What it jumps at her for, Regular and Hard: its Scratch's number, past her walls. On Hard its Grab from up there lands for as much. */
export const JUMP = rulesBlow(8, 14);

/** Whom it rides. */
const MOUNT = "delve_shell";
/** The move it opens on (content/act2/fights.ts `turnOne`), by name: it strikes nobody. */
const MOUNTS = "Climb On";

const jump = (hard: boolean): number => JUMP[hard ? 1 : 0];

/** What it knows of her Work: the turn of the last one, whose turn to activate it is or who struck last, by its uid (-1 for none), and the last turns something hit it in and it jumped in. */
type Own = { readonly work?: number; readonly by?: number; readonly hit?: number; readonly jumped?: number; /** On Regular its arm stays up there: the wiki's check reads it (wiki/readings.ts). */ readonly holds?: true };
const own = (x: FoeCtx): Own => (x.me.own as Own | undefined) ?? {};
const knows = (x: FoeCtx, more: Own): void => void (x.me.own = { ...own(x), ...more });

export const rider: Foe = {
  says: (hard, n = jump(hard)) =>
    hard
      ? `It rides the Shell-Beast. Until something of yours has hit it this Work, it Grabs at you for ${n}, past your walls. Fell the Shell-Beast under it before that, and it jumps at you for ${n}, past your walls, there and then.`
      : `It rides the Shell-Beast and only Scratches. Fell the Shell-Beast under it, and it jumps at you for ${n}, past your walls, unless something of yours has hit it this Work.`,
  beside: { n: JUMP, flags: ["reach"] },
  brief: (hard, n = jump(hard)) =>
    hard
      ? `Until something of yours has hit it this Work, it Grabs at you past your walls. Fell the Shell-Beast before that, and it jumps at you for ${n}, past your walls.`
      : `Fell the Shell-Beast under it, and it jumps at you for ${n}, past your walls, unless something of yours has hit it this Work.`,
  more: [
    `On Regular it makes ${MOUNTS} as the fight opens, and strikes nobody that turn. On Hard it sits up there already, and Grabs from turn one.`,
    "It jumps the moment the Shell-Beast falls. A hit on it before that counts, and so does one blow on every foe that fells the Shell-Beast; one after it doesn't. Cracks are no hit. The Guard you have by then meets the jump.",
    "It doesn't jump when it has lost its move, or when the Shell-Beast falls outside your Work or drops down a hole. In a turn it has jumped in, it only Scratches.",
    "From your next turn on, it Grabs and Scratches as it does in any other room.",
  ],
  readies: (x) => {
    if (!x.es.enc.enemies.some((e) => e.enemy === MOUNT)) {
      // It is down, and asks its own kind's question from here on.
      delete x.me.as;
      climber.readies!(x);
      return;
    }
    if (!x.hard) knows(x, { holds: true });
    if (x.move !== null && x.move !== MOUNTS) x.show(x.hard ? "Grab" : "Scratch");
  },
  starts: (x) => knows(x, { work: x.es.enc.turn }),
  before: (x, { card }) => knows(x, { by: card ?? -1 }),
  // It stops nothing: it hears here who strikes, whichever foe is struck. A blow on every foe strikes the Shell-Beast first and is on its way to it.
  stops: (x, { card, sweeps }) => {
    knows(x, { by: card, ...(sweeps === true ? { hit: x.es.enc.turn } : {}) });
    return false;
  },
  landed: (x) => {
    knows(x, { hit: x.es.enc.turn });
    if (x.move !== MOUNTS) x.show("Scratch");
  },
  // From up there its arm is as long as its jump.
  blow: (x, as) => (x.move === "Grab" ? { amount: jump(x.hard), times: as.times } : null),
  sees: (x, { was }) => {
    const { by = -1, hit, work } = own(x), { turn } = x.es.enc;
    // What strikes as her next turn starts (Get Behind the Wall) is no Work of that turn yet, and what strikes back in the foes' is none at all.
    // One she drops down a hole (See You Downstairs, 2026-12-24) is not felled: the Climber stands where it stood, and doesn't jump.
    if (was.enemy !== MOUNT || ranOff(x.es) || !inHerWork(x) || work !== turn || hit === turn) return;
    x.strike("jumps", by < 0 ? { foe: x.foe } : { card: by });
    knows(x, { jumped: turn });
    if (x.move !== MOUNTS) x.show("Scratch");
  },
};

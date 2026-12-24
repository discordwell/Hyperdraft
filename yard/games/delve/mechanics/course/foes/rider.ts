// The Climber of Shell and Climber (2026-12-24, as asked: "If the two can do something together that is seen (the Climber
// behind the Shell), that is better than a larger number"). It climbs onto the Shell-Beast's back as the fight opens, and
// the Work that fells the Shell-Beast brings it down on her. A deck that felled both before either had struck paid nothing
// there, and one that did not lost a Snap and a Grab in one turn: so up there it only Scratches, and as it comes down it
// asks which of the two she struck first. Once it is down it is the Ravine Climber of every other room (climber.ts).

import { climber } from "./climber.ts";
import { type Foe, type FoeCtx, inHerWork } from "./foe.ts";

/** What it jumps at her for, Regular and Hard: its Scratch's number, past her walls. */
export const JUMP = [8, 14] as const;

/** Whom it rides. */
const MOUNT = "delve_shell";
/** The move it opens on (content/act2/fights.ts `turnOne`), by name: it strikes nobody. */
const MOUNTS = "Climb On";

const jump = (hard: boolean): number => JUMP[hard ? 1 : 0];

/** What it knows of her Work: the turn of the last one, whose turn to activate it is or who struck last, by its uid (-1 for none), and the last turn something hit it in. */
type Own = { readonly work?: number; readonly by?: number; readonly hit?: number };
const own = (x: FoeCtx): Own => (x.me.own as Own | undefined) ?? {};
const knows = (x: FoeCtx, more: Own): void => void (x.me.own = { ...own(x), ...more });

export const rider: Foe = {
  says: (hard, n = jump(hard)) => `It rides the Shell-Beast and only Scratches. Fell the Shell-Beast under it, and it jumps at you for ${n}, past your walls, unless something of yours has hit it this Work.`,
  strikesFor: true,
  brief: (hard, n = jump(hard)) => `Fell the Shell-Beast under it, and it jumps at you for ${n}, past your walls, unless something of yours has hit it this Work.`,
  more: [
    `It makes ${MOUNTS} as the fight opens, and strikes nobody that turn.`,
    "It jumps the moment the Shell-Beast falls. A hit on it before that counts, and so does one blow on every foe that fells the Shell-Beast; one after it doesn't. Cracks are no hit. The Guard you have by then meets the jump.",
    "It doesn't jump when it has lost its move, or when the Shell-Beast falls outside your Work.",
    "From your next turn on, it Grabs and Scratches as it does in any other room.",
  ],
  enters: (x) => void (x.me.n = jump(x.hard)),
  readies: (x) => {
    if (!x.es.enc.enemies.some((e) => e.enemy === MOUNT)) {
      // It is down, and asks its own kind's question from here on.
      delete x.me.as;
      delete x.me.n;
      climber.readies!(x);
      return;
    }
    x.me.n = jump(x.hard);
    if (x.move !== null && x.move !== MOUNTS) x.show("Scratch");
  },
  starts: (x) => knows(x, { work: x.es.enc.turn }),
  before: (x, { card }) => knows(x, { by: card ?? -1 }),
  // It stops nothing: it hears here who strikes, whichever foe is struck. A blow on every foe strikes the Shell-Beast first and is on its way to it.
  stops: (x, { card, sweeps }) => {
    knows(x, { by: card, ...(sweeps === true ? { hit: x.es.enc.turn } : {}) });
    return false;
  },
  landed: (x) => knows(x, { hit: x.es.enc.turn }),
  sees: (x, { was }) => {
    const { by = -1, hit, work } = own(x), { turn } = x.es.enc;
    // What strikes as her next turn starts (Get Behind the Wall) is no Work of that turn yet, and what strikes back in the foes' is none at all.
    if (was.enemy !== MOUNT || !inHerWork(x) || work !== turn || hit === turn) return;
    x.sign("jumps", by < 0 ? { foe: x.foe } : { card: by }, x.lands(jump(x.hard)));
    x.strike(jump(x.hard), ["reach"]);
  },
};

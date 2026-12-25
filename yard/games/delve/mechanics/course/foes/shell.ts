// The Coiled Shell-Beast (2026-12-22): of the cards laid, the first to strike it each Work gets in with all its hits
// and shuts the shell to every other until the foes act. What was not laid this Work strikes it freely until it is
// shut, and never shuts it: a Struck Lode that struck first each Work shut the shell on her. As its move is made it grows
// two rings, each more on its blow, and every card or thing the shut shell stops breaks one: one striker and the rest of
// the row on Guard held it for five turns and cost nothing, so what it stopped had to be worth laying.

import type { Foe, FoeCtx } from "./foe.ts";

/** What each ring adds to its blow, Regular and Hard: shared over the hits of a blow of three, so a number three goes into. */
export const RING = [3, 6] as const;
/** The rings it grows as its move is made, and the most it has. */
const GROWS = 2;
const MOST = 6;

const ringsOn = ({ me }: FoeCtx): number => me.n ?? 0;

/** Wren's turn is under way, and nothing has shut the shell. */
const open = (x: FoeCtx): void => {
  x.me.own = { turn: x.es.enc.turn };
};

/** No card's uid: it was shut before any was laid. */
const NOBODY = -9;
/** The card that shut it, by its uid; undefined while it is open, as it is in the foes' turn and as her next turn starts. */
const shutBy = ({ es, me }: FoeCtx) => (es.enc.phase !== "player" ? undefined : me.closed === true ? NOBODY : me.own?.["turn"] === es.enc.turn ? me.own["first"] : undefined);

export const shell: Foe = {
  says: (hard) => `Only the first card laid to strike it each Work gets in. Every other breaks a ring: ${RING[hard ? 1 : 0]} off its blow.`,
  brief: (hard) => `Only the first card laid to strike it each Work gets in; every other breaks a ring, ${RING[hard ? 1 : 0]} off its blow.`,
  more: [
    "That card gets in with all its hits, however often it activates, and also if a hit only strikes off its Guard. It shuts the shell until the foes act.",
    "A thing that stands from an earlier Work strikes it freely until the shell is shut, and never shuts it. So does a card that strikes from your hand.",
    "Once it is shut every other hit on it is stopped: it takes no health and no Guard, and what comes with the hit is lost. The card still counts as laid. Burst the Vein strikes after the Work, so any laid striker before it shuts it out.",
    `As its move is made it grows ${GROWS === 2 ? "two" : GROWS} rings, up to ${MOST === 6 ? "six" : MOST}. Each card or thing the shut shell stops breaks one, once each Work.`,
    "Alone in its room on Hard, it is shut from the start in each turn it makes its Spines: no card gets in, and what stands doesn't either.",
    "Cracks bite through the shell. It is open when the foes act, for every Bounce Back that hits back.",
  ],
  enters: open,
  readies: open,
  lets: (x, hit) => {
    const first = shutBy(x);
    if (first === undefined && hit.laid) x.me.own = { ...x.me.own, first: hit.card };
    if (first === undefined || first === hit.card) return hit.amount;
    // Said once for a card, however often it strikes.
    const out = (x.me.own?.["out"] ?? []) as readonly number[];
    if (out.includes(hit.card)) return 0;
    x.me.own = { ...x.me.own, out: [...out, hit.card] };
    if (ringsOn(x) === 0) x.sign("stops", { card: hit.card }, 0);
    else {
      x.me.n = ringsOn(x) - 1;
      x.sign("ring", { card: hit.card }, RING[x.hard ? 1 : 0]);
    }
    return 0;
  },
  blow: (x, as) => (ringsOn(x) === 0 ? null : { amount: as.amount + (RING[x.hard ? 1 : 0] * ringsOn(x)) / as.times, times: as.times }),
  after: (x) => void (x.me.n = Math.min(MOST, ringsOn(x) + GROWS)),
  blows: (x) => RING[x.hard ? 1 : 0] * ringsOn(x),
};

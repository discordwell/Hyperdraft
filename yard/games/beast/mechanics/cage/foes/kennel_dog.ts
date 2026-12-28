// The Foxhound (2026-12-22): it barks along with his noise, so everything that hears him takes more of it while it is about,
// and the last of a pack stays out for the night.
// No room deals it since 2026-12-24 (SCP-3097 stands there with a rule of its own); it is here for the runs saved with it in them.

import type { ThingView } from "../../types.ts";
import type { Foe, FoeSelf } from "./foe.ts";
import { waitsADay } from "./tomorrow.ts";

/** What each dog adds to what a noise does to each thing that hears it. */
const BARK = { regular: 1, hard: 2 } as const;
const bark = (hard: boolean): number => (hard ? BARK.hard : BARK.regular);
/** The dogs not yet shut in, loose or in the cage. */
const dogs = ({ s, me }: Pick<FoeSelf, "s" | "me">): number => Object.values(s.foes ?? {}).filter((f) => f.ask === me.ask).length;

/** Whether it is the last of its pack: another dog has run in, none is loose beside it, and nothing is still to come. */
function last({ s, me, uid }: FoeSelf, row: readonly ThingView[]): boolean {
  const kind = row.find((th) => th.uid === uid)?.enemy;
  const others = row.filter((th) => th.uid !== uid && s.foes?.[th.uid]?.ask === me.ask);
  const shut = s.cells.reduce((n, cell) => n + cell.kinds.length, 0);
  return others.every((th) => s.inCage.includes(th.uid)) && (others.length > 0 || s.cells.some((cell) => cell.kinds.some((k) => k === kind))) && shut + row.length >= s.written;
}
const day = waitsADay(last);

export const kennelDog: Foe = {
  says: (hard) => `Your noise lands ${bark(hard)} harder on everything. The last of a pack waits until your next turn to run in.`,
  more: [
    // 2026-12-22, the players' boards: a loud deck shut the pack in on turn one, and Loose Dogs cost nothing in 47 of 100 and
    // The Kennels in 37. On the same boards they cost 12 health each on Hard now, where they cost 10 and 6.
    // 2026-12-22, later: The Kennels cost those players 18, much of it at the last door, for the noise that ran one dog in was
    // panic on the one that waits. With none on it (tomorrow.ts) a cheap search loses 10 there for 14 (31 of their boards),
    // and 9 since one of its second pair growls first (content/act3 `then`). At Loose Dogs it loses 5 for 6.
    "The last dog out waits once it breaks, when another has run in and nothing more is to come. A dog that came alone waits for nothing.",
    "It runs in as your next turn's first card is done, whatever the card is. Until then it makes its moves, and no Fright adds to its push.",
    "Each Foxhound not yet shut in adds its own, in the cage as well as loose.",
    // 2026-12-22, the foes' critic: added to the card's Loud, it made every small noise a big one, and a loud deck won on turn 1.
    "Your card's own Loud number stays as it is, so whatever counts loud cards or this turn's Loud doesn't count the barking.",
    "Louder! and Jumpy don't double the barking. A quiet card gets none.",
  ],
  waits: day.waits,
  passes: day.passes,
  at: {
    ...day.at,
    hears: (x, { n }) => (n > 0 ? n + bark(x.hard) : 0),
    // Said once for all of them, by the front one.
    afterNoise: (x, { card, landed, heard }) => {
      if (x.nth === 0 && landed > 0 && card !== null) x.sign("barks", { card: card.uid }, dogs(x) * bark(x.hard), heard);
    },
  },
};

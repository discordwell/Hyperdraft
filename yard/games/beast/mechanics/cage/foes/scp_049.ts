// SCP-049, the Plague Doctor (2026-12-23): he prescribes. He holds out a slip with four signs in a row, each quiet or
// Loud, and cards played one straight after another that fit it have him writing instead of moving, so his turn asks in
// what order the hand goes. Each turn he holds out a new one, and nothing filled stays overnight: who looks must find his
// row in the hand he has. Before, he asked nothing of his own: only his patients did.
//
// Why four signs. Counted on 24 doors of real Hard runs at 45 health or more, each turn played twice from the same place,
// by one who minds the slip and by the same player with no slip there, his hits 4 more than they were:
//   signs                     can be filled   another order   filled only by looking   minds it loses   never looks loses
//   three, kept overnight     78 of 100       45              33                       5.8              16.4
//   three, new each turn      76              43              31                       7.6              19.5
//   four, new each turn       45              28              22                       11.3             23.5
// The room lost 14.5 before he had a slip. Two signs are filled by most hands whatever comes first.
//
// The slip is rolled on a stream of its own (`port.calls`), so nothing else in the fight moves it.

import type { FoeState, Slip } from "../../types.ts";
import type { Foe } from "./foe.ts";

const [Q, L] = ["quiet", "loud"] as const;
/** How many signs a slip has. */
export const SIGNS = 4;
/** Every slip there is, and none with its signs all alike, which would ask for no order. */
export const SLIPS: readonly Slip["signs"][] = Array.from({ length: 2 ** SIGNS - 2 }, (_, k) => Array.from({ length: SIGNS }, (_, i) => (((k + 1) >> i) & 1 ? L : Q)));

/** He puts the slip away: he is in the cage. The count of those he has held out stays. */
const putAway = (me: FoeState): void => void delete me.slip;

export const scp049: Foe = {
  says: () => "Play four cards in a row that fit his slip, and he writes it down and makes no move.",
  more: [
    "Each sign on the slip is quiet or Loud, and never all four the same. A card is Loud here if it makes any noise as you play it.",
    "A card that doesn't fit does all it says, and the slip starts again from its first sign.",
    "He holds out a new slip as each of your turns starts, and nothing filled on the last one stays.",
    "It stops only his move. His patients make theirs.",
  ],
  starts: (x) => {
    delete x.me.lostBy;
    if (x.inside) return putAway(x.me);
    const round = x.me.own?.["slips"] ?? 0;
    x.me.own = { slips: round + 1 };
    x.me.slip = { signs: x.port.calls(round, SLIPS), filled: 0 };
  },
  done: (x, { card, landed }) => {
    const slip = x.me.slip;
    if (slip === undefined || card === null) return;
    if (x.inside) return putAway(x.me);
    if (slip.filled === slip.signs.length) return;
    const fits = slip.signs[slip.filled] === (landed > 0 ? L : Q);
    const filled = fits ? slip.filled + 1 : 0;
    x.me.slip = { ...slip, filled };
    if (!fits) return slip.filled === 0 ? undefined : x.sign("blots", { thing: x.uid });
    if (filled < slip.signs.length) return x.sign("ticks", { thing: x.uid }, filled);
    if (x.port.hesitate(x.uid)) x.me.lostBy = "writes";
    x.sign("fills", { thing: x.uid });
  },
};

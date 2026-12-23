// SCP-049, the Plague Doctor (2026-12-23): he prescribes. He holds out a slip with three signs in a row, each quiet or
// Loud, and cards played one straight after another that fit it have him writing instead of moving, so his turn asks in
// what order the hand goes. Before, he asked nothing of his own: only his patients did. Counted on 24 doors of real Hard
// runs at 45 health or more, each turn played twice from the same place, by one who minds the slip and by the same player
// with no slip there: the hand could fill it in 78 turns of a hundred and in 77 had the choice, the order laid was another
// in 45, and in 33 it filled what would have stayed open. With two signs most hands filled it whatever came first.
//
// The slip is rolled on a stream of its own (`port.calls`), so nothing else in the fight moves it.

import type { FoeState, Slip } from "../../types.ts";
import type { Foe } from "./foe.ts";

const [Q, L] = ["quiet", "loud"] as const;
/** Every slip there is: three signs, and never three alike, which would ask for no order. */
export const SLIPS: readonly Slip["signs"][] = [[Q, Q, L], [Q, L, Q], [Q, L, L], [L, Q, Q], [L, Q, L], [L, L, Q]];

/** He puts the slip away: he is in the cage. The count of those he has held out stays. */
const putAway = (me: FoeState): void => void delete me.slip;

export const scp049: Foe = {
  says: () => "Play three cards in a row that fit his slip, and he writes it down and makes no move.",
  more: [
    "Each sign on the slip is quiet or Loud, and never all three the same. A card is Loud here if it makes any noise as you play it.",
    "A card that doesn't fit does all it says, and the slip starts again from its first sign.",
    "What you have filled stays for your next turn. He fills one slip a turn, and holds out a new one as your next turn starts.",
    "It stops only his move. His patients make theirs.",
  ],
  starts: (x) => {
    delete x.me.lostBy;
    if (x.inside) return putAway(x.me);
    if (x.me.slip !== undefined && x.me.slip.filled < x.me.slip.signs.length) return;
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

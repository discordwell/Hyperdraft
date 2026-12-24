// The Mender, and the elder one beside the Shield-bearer (2026-12-22): each turn he gets up the foe that has lain
// longest, as good as new, each once, never himself or another Mender, and then he makes his move. (He raised in place
// of his move at first, so felling one Miner a turn bought off his Hammer.)

import type { EnemyState, FallenFoe } from "../../../../../packages/core/src/index.ts";
import { raiseFallen } from "../../../../../packages/core/src/index.ts";
import type { Foe, FoeCtx } from "./foe.ts";
import { ranOff } from "./foe.ts";

const MENDERS: readonly string[] = ["delve_tender", "delve_tender2"];

/** The foes that lie fallen for him, longest first, and the uids of those he has got up. */
type Own = { readonly lying: readonly FallenFoe[]; readonly raised: readonly number[] };
const own = (x: FoeCtx): Own => (x.me.own as unknown as Own | undefined) ?? { lying: [], raised: [] };

/** Whether he may get a foe up, standing now or lying. */
const his = (x: FoeCtx, e: EnemyState): boolean => !MENDERS.includes(e.enemy) && !own(x).raised.includes(e.uid);

/** Every foe he may still get up: those lying that nobody else has got up, longest first, and those standing. */
const lying = (x: FoeCtx): readonly FallenFoe[] => own(x).lying.filter((f) => !x.es.enc.enemies.some((e) => e.uid === f.was.uid));
const all = (x: FoeCtx): readonly EnemyState[] => [...lying(x).map((f) => f.was), ...x.es.enc.enemies.filter((e) => his(x, e))];

function keep(x: FoeCtx, now: Own): void {
  x.me.own = now as never;
  x.me.lying = now.lying.map((f) => f.was.uid);
  x.me.n = all(x).length;
}

function raise(x: FoeCtx, fallen: FallenFoe): void {
  raiseFallen(x.es, fallen);
  x.sign("raises", { foe: fallen.was.uid });
}

export const tender: Foe = {
  says: () => "Each turn he gets a fallen foe up again, as good as new, once each, and strikes as well.",
  more: [
    "He does it on his turn, before his move, one foe a turn. Of two fallen he gets up the one that has lain longest.",
    "It gets up where it lay, at full health, with no Guard, Rise or Cracks and with nothing it had taken. It makes no move that turn.",
    "He gets each foe up once, and never himself or another Mender. If he has fallen or loses his move, nobody gets up.",
    "If every foe is down as your Work ends, the room is cleared and nobody gets up. Those of a cleared room stay down when more foes come.",
  ],
  has: (me) => (!me.lying?.length ? null : me.lying.length === 1 ? "One lies fallen for him to get up." : `${me.lying.length} lie fallen for him to get up.`),
  readies: (x) => keep(x, own(x)),
  sees: (x, fallen) => {
    // One that left lies nowhere (See You Downstairs, 2026-12-24).
    if (ranOff(x.es)) return;
    if (his(x, fallen.was)) keep(x, { lying: [...lying(x), fallen], raised: own(x).raised });
  },
  acts: (x) => {
    const [next, ...rest] = lying(x);
    if (next === undefined) return;
    raise(x, next);
    keep(x, { lying: rest, raised: [...own(x).raised, next.was.uid] });
  },
  raises: (x) => all(x).reduce((sum, e) => sum + e.maxHp, 0),
};

/**
 * The elder Mender, beside the Shield-bearer. On Hard he gets each foe up the moment it falls to her Work (2026-12-24, as
 * asked: "one who gets up again"): the strongest test player had both down by his second Work in 12 of the 17 fights there
 * that cost him nothing. So she fells the one behind first, or brings enough for the front twice.
 */
export const elder: Foe = {
  ...tender,
  says: (hard) => (hard ? "He gets a fallen foe up again at once, in your Work, as good as new, once each, and strikes as well." : tender.says(hard)),
  more: [...tender.more!, "On Hard this one is quicker: a foe that falls in your Work he gets up at once, if he still stands himself, and your next hit meets it whole. It makes no move that turn."],
  sees: (x, fallen) => {
    if (!x.hard || ranOff(x.es) || x.es.enc.phase !== "player" || !his(x, fallen.was)) return tender.sees!(x, fallen);
    raise(x, fallen);
    keep(x, { lying: lying(x), raised: [...own(x).raised, fallen.was.uid] });
  },
};

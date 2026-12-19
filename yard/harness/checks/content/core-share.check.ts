// A core mechanic is what a large share of the pool acts on (BRIEF 5.33; row LN177): the owner sent the third game back
// with "the mechanics kind of need more cards and more depth ... Look at the Silent. Look at how many cards involve poison
// interactions. How many relics ... Look at ratios." The reference is counted in docs/yard/research/reference-mechanic-
// share.md; its section 8 proposes the floors this check holds (targets.ts `share.*`), each beside its source.
//
// A game's core mechanics are the names its modules' counts give (core `CountDef.mechanic`). Each card's and trophy's
// role on each count is found by the engine (sim share.ts): makes, pays (and both), multiplies, converts, cashes in.
// For each core mechanic:
// - **strict** (makes, pays or both, on any of its counts) at least `share.strict` of the card kinds and never fewer than
//   its cards, each starter kind once and junk left out;
// - **trophies**: at least `share.relics` act on it, one of which makes or spends it;
// - **all together**, a card once: at least `share.together` strict;
// - **wide** (strict, and the leans and bears the plan states) at least `share.wide`: listed, never failed, since what
//   leans is a reader's judgement.
// A game may overrule a floor for one mechanic in its plan (`plan.shareFloors`), with its reason; the check prints both.
//
// What it cannot see: a card that acts on a count only in a state the probe fights never reach (a power read at a later
// turn), a trophy that acts only at such a moment, and whether a card's role is the reason it is in the pool. A count
// that stood on no probe (none held it and its `set` builds none, as the second game's Cairns) has its payers unread:
// the check says so beside the share it fails, so a game is not sent to add payers the probe could not see.

import type { ShareReading } from "../../../packages/sim/src/index.ts";
import type { Check, Fault, Game, Plan, Verdict } from "../types.ts";
import { TARGETS } from "../../targets.ts";
import { readings } from "./counts-read.ts";

const ROW = "LN177";

/** One core mechanic's share, counted. */
export type MechanicShare = {
  readonly mechanic: string;
  readonly counts: readonly string[];
  readonly kinds: number;
  readonly strict: readonly string[];
  readonly makes: readonly string[];
  readonly pays: readonly string[];
  readonly multiplies: readonly string[];
  readonly converts: readonly string[];
  readonly cashes: readonly string[];
  readonly wide: readonly string[];
  readonly relics: readonly string[];
  readonly relicsMake: readonly string[];
};

/** Each core mechanic's share of the pool, from the probes. */
export function shares(game: Game, share: ShareReading, plan: Plan): MechanicShare[] {
  const byMechanic = new Map<string, string[]>();
  for (const m of [game.rules.mechanics.defining, game.rules.mechanics.risk])
    for (const c of m?.counts ?? []) if (c.mechanic !== undefined) byMechanic.set(c.mechanic, [...(byMechanic.get(c.mechanic) ?? []), `${m!.id}.${c.id}`]);
  const kinds = Object.values(game.content.cards).filter((d) => d.type !== "junk").length;
  const out: MechanicShare[] = [];
  for (const [mechanic, keys] of byMechanic) {
    const with_ = (role: string) => Object.entries(share.cards).filter(([, r]) => keys.some((k) => (r[k] ?? []).includes(role as never))).map(([id]) => id).sort();
    const makes = with_("makes");
    const pays = with_("pays");
    const strict = [...new Set([...makes, ...pays])].sort();
    const relics = Object.entries(share.relics).filter(([, r]) => keys.some((k) => (r[k] ?? []).length > 0)).map(([id]) => id).sort();
    const relicsMake = Object.entries(share.relics).filter(([, r]) => keys.some((k) => (r[k] ?? []).some((x) => x === "makes" || x === "pays"))).map(([id]) => id).sort();
    out.push({ mechanic, counts: keys, kinds, strict, makes, pays, multiplies: with_("multiplies"), converts: with_("converts"), cashes: with_("cashes"), wide: [...new Set([...strict, ...(plan.leans?.[mechanic] ?? [])])].sort(), relics, relicsMake });
  }
  return out;
}

const pct = (n: number, of: number): string => `${of === 0 ? 0 : ((100 * n) / of).toFixed(1)}%`;

const check: Check = {
  id: "content.core-share",
  rows: [ROW],
  level: "engine",
  cls: "band",
  holds: { stage: false, why: "a pool's share of its mechanic" },
  target: "share.strict",
  stages: ["A3", "A4", "A6", "F1"],
  plants: ["content.share-thin"],
  needs: "Each count a module declares (core yard/packages/core/src/mechanic.ts `CountDef`) names the core mechanic it belongs to in `mechanic`; a floor the game sets apart goes in `plan.shareFloors` with its reason, and the cards a reader judges lean on a mechanic in `plan.leans`.",
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const { share } = await readings(game);
    const all = shares(game, share, ctx.plan);
    const strictPct = TARGETS["share.strict"].value;
    const widePct = TARGETS["share.wide"].value;
    const relicFloor = TARGETS["share.relics"].value;
    const togetherPct = TARGETS["share.together"].value;
    const faults: Fault[] = [];
    const lines: string[] = [];
    const kinds = all[0]?.kinds ?? Object.values(game.content.cards).filter((d) => d.type !== "junk").length;
    const relicCount = Object.keys(game.content.relics).length;
    for (const m of all) {
      const own = ctx.plan.shareFloors?.[m.mechanic];
      const floorPct = own?.strict ?? strictPct;
      const floorCards = own?.cards ?? Math.max(5, Math.ceil((floorPct / 100) * m.kinds));
      const floorRelics = own?.relics ?? relicFloor;
      const because = own === undefined ? "" : ` (the plan's floor: ${own.because})`;
      const cardsBecause = own?.strict === undefined && own?.cards === undefined ? "" : because;
      const relicsBecause = own?.relics === undefined ? "" : because;
      const roles = `makes ${m.makes.length}, pays ${m.pays.length} (multiplies ${m.multiplies.length}, converts ${m.converts.length}, cashes in ${m.cashes.length})`;
      const unstood = m.counts.filter((k) => share.unstood.includes(k));
      const unread = unstood.length === 0 ? null : `${unstood.join(", ")} stood on no card's or trophy's probe (none held it and its count's set builds none), so nothing could be seen to pay it`;
      const readFirst = unread === null ? "" : "its payers are the probe's to read first (sim share.ts stands a count by its set alone): count what pays it by play before adding any; then ";
      lines.push(`${m.mechanic} (${m.counts.join(", ")}): strict ${m.strict.length} of ${m.kinds} card kinds (${pct(m.strict.length, m.kinds)}), ${roles}; wide ${m.wide.length} (${pct(m.wide.length, m.kinds)})${m.wide.length * 100 < widePct * m.kinds ? `, under ${widePct}%` : ""}; trophies ${m.relics.length} of ${relicCount}, ${m.relicsMake.length} making or spending it${unread === null ? "" : `; its payers unread: ${unread}`}`);
      if (m.strict.length < floorCards || m.strict.length * 100 < floorPct * m.kinds)
        faults.push({
          code: "content.share-thin",
          path: `mechanic ${m.mechanic}`,
          message: `${m.mechanic}: ${m.strict.length} of ${m.kinds} card kinds make or pay it (${pct(m.strict.length, m.kinds)}; ${roles}), under ${floorCards} cards and ${floorPct}%${cardsBecause}. Its cards: ${m.strict.join(", ") || "none"}${unread === null ? "" : `. Its payers are unread, not none: ${unread}`}`,
          row: ROW,
          fix: `${readFirst}give it more cards that make it in shapes of their own and cards that pay, multiply, convert or cash it in (the share document's section 6: each maker grows its own way, one multiplier multiplies them all), or set its own floor in plan.shareFloors with the reason`,
        });
      if (floorRelics > 0 && (m.relics.length < floorRelics || m.relicsMake.length < 1))
        faults.push({
          code: "content.share-relics",
          path: `mechanic ${m.mechanic}`,
          message: `${m.mechanic}: ${m.relics.length} trophies act on it (${m.relics.join(", ") || "none"}), ${m.relicsMake.length} of them making or spending it; at least ${floorRelics}, one making or spending it${relicsBecause}${unread === null ? "" : `. Its payers are unread, not none: ${unread}`}`,
          row: ROW,
          fix: `${readFirst}give it trophies that change how it plays: which maker is best, when to cash it in, what counts as its fuel`,
        });
    }
    const together = new Set(all.flatMap((m) => m.strict));
    if (all.length > 0 && together.size * 100 < togetherPct * kinds)
      faults.push({ code: "content.share-together", path: "content cards", message: `all ${all.length} core mechanics together: ${together.size} of ${kinds} card kinds (${pct(together.size, kinds)}), under ${togetherPct}%`, row: ROW, fix: "more of the pool acts on the core mechanics" });
    if (all.length === 0)
      faults.push({ code: "content.share-no-core", path: "mechanic", message: "no declared count names a core mechanic (core mechanic.ts CountDef.mechanic)", row: ROW, fix: "name the core mechanic each count belongs to" });
    return {
      check: check.id,
      state: faults.length > 0 ? "fail" : "pass",
      value: all.reduce((m, x) => Math.min(m, (100 * x.strict.length) / Math.max(1, x.kinds)), 100),
      examined: Object.keys(share.cards).length + share.unplayed.length,
      stamp: { ...ctx.stamp, player: "the share probes (sim share.ts)", difficulty: "hard", acts: "all", seeds: `${share.probes} probe states` },
      faults,
      evidence: `${kinds} card kinds (${share.unplayed.length} never playable on a probe: ${share.unplayed.join(", ") || "none"}), ${relicCount} trophies; ${lines.join("; ")}; all together ${together.size} (${pct(together.size, kinds)})`,
    };
  },
};

export default check;

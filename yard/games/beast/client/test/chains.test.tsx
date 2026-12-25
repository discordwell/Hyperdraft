// The Doorman at the Chains on the page (2026-12-24): what each end of the turn says of SCP-2317 is what the press then does,
// and it stands in the cage and nowhere in the row (client/chained.tsx, client/turn.tsx `offerOf`).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { cageIn, edit, putIn, read } from "../../test/helpers/cage-fixture.ts";
import { GATES } from "../../content/act3/index.ts";
import { game as pack } from "../../content/index.ts";
import { CHAINS } from "../../mechanics/cage/foes/scp_2317.ts";
import { costTip, endLine } from "../cage.tsx";
import { turnOf } from "../turn.tsx";

const deck = Array.from({ length: 6 }, () => ({ card: "beast_duck", upgraded: false, tier: 0 as const }));
type Setup = { readonly block?: number; readonly bars?: number; readonly hp?: number; readonly him?: true | undefined; readonly off?: number };
const given = (s: GameState, x: Setup): GameState =>
  edit(s, (es, cage) => {
    es.run.hp = x.hp ?? es.run.maxHp;
    es.enc.player.block = x.block ?? 0;
    if (x.him === true) putIn(es, cage, es.enc.enemies[0]!.uid);
    cage.bars = x.bars ?? 0;
    if (x.off !== undefined) cage.foes![String(es.enc.enemies[1]!.uid)]!.chains = { ...CHAINS, off: x.off };
  }, pack);
const end = (s: GameState, payload = "press"): GameState => {
  const r = step(pack, s, { t: "endTurn", payload }, { events: false });
  if (!r.ok) throw new Error("refused");
  return r.state;
};
const first = encounterState(pack, { caseId: GATES.chains, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 } as never, 1);
/** The first turn of his second form, on which he winds up, and the one after it, on which he hits. */
const calm = end(given(first, { him: true, bars: 200 }));
const hits = end(given(calm, { block: 300, bars: 60 }));

const { of, each } = CHAINS;
const SCENES: readonly (readonly [string, Setup])[] = [
  ["the bars hold", { off: 3, bars: 14 }],
  ["just enough", { off: 3, bars: 9 }],
  ["too few", { off: 3, bars: 5 }],
  ["too few, and Block", { off: 3, bars: 5, block: 3 }],
  ["none", { off: 2 }],
  ["all its chains off", { off: of, bars: 2 }],
  ["him in there too, and too few", { off: 3, bars: 5, him: true }],
  ["him in there too, and enough", { off: 2, bars: 90, him: true }],
];

describe("an end of the turn with SCP-2317 in the cage", () => {
  const ends = SCENES.flatMap(([name, x]) => ([["he winds up", calm], ["he hits", hits]] as const).map(([when, s]) => [`${name}, ${when}`, given(s, x)] as const));
  it.each(ends)("says what the press then does: %s", (_, s) => {
    for (const o of turnOf(pack, s)!.ends) {
      const then = end(s, o.payload);
      expect([o.payload, o.costs]).toEqual([o.payload, s.run.hp - then.run.hp]);
      if (o.does !== "shut") expect([o.payload, o.barsLeft]).toEqual([o.payload, cageIn(then, pack).bars]);
      if (o.does === "holds") expect(o.stays!.breaks).toBe(cageIn(s, pack).bars - o.barsLeft);
      // The chain the turn starts with, and the one it tears off.
      const off = (x: GameState): number => (read(x, pack).enc.enemies.length < 2 ? 0 : cageIn(x, pack).foes![String(read(x, pack).enc.enemies[1]!.uid)]!.chains!.off);
      if (o.does !== "shut") expect(off(then)).toBe(Math.min(of, off(s) + 1 + Number(o.stays!.loosens)));
      // No number of his health is said twice.
      for (const words of [endLine(o), costTip(o).line]) expect(words.split("hits you").length + words.split("hit you").length - 2, words).toBeLessThanOrEqual(1);
    }
  });
});


// SCP-2006 (mechanics/cage/foes/scp_2006.ts): a card it has seen before in the fight frightens it half as much, and the card
// in the hand says what it gives.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KIND_KEYS, kindId } from "../../mechanics/cage/cards.ts";
import { cageAmounts } from "../../mechanics/cage/words.ts";
import { cageIn, edit, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, moveOf, playIn, press, viewOf } from "../helpers/foe-fight.ts";

/** The Fright on it, and what of it is panic. */
const fright = (f: FoeFight): number => lineOf(f, 0).fright + lineOf(f, 0).panic;
/** A hand card's words, as every screen reads them. */
function face(f: FoeFight, card: number): string {
  const { screen } = observe(f.game, f.s);
  return screen.view === "encounter" ? screen.hand.find((c) => c.uid === f.hand[card])!.text : "";
}
/** The same fight with these cards seen before. */
const knowing = (f: FoeFight, ...kinds: readonly KindKey[]): FoeFight => ({ ...f, s: edit(f.s, (_es, c) => void (c.foes![f.things[0]!]!.own = Object.fromEntries(kinds.map((k) => [kindId(k), 1]))), f.game) as GameState });
const fight = (hand: Parameters<typeof foeFight>[1], opts: FoeFightOpts = {}, put: Parameters<typeof foeFight>[0][0] = "scp_2006"): FoeFight => foeFight([put], hand, opts);

describe("explore", () => {
  it("sums", () => {
    const off: string[] = [];
    for (const k of KIND_KEYS)
      for (const tier of [0, 1]) {
        try {
          const f = knowing(fight([[k, tier], "duck", "duck"], { bars: 6, pile: ["duck", "duck", "duck", "duck", "duck", "duck"], before: (_es, c) => { c.hype = 5; c.noise = 7; c.drawn = 2; } }), k);
          const es = read(f.s, f.game);
          const def = f.game.content.cards[kindId(k)]!;
          if (def.type === "junk") continue;
          const amounts = cageAmounts(es, f.hand[0]!);
          const ops = (tier > 0 ? def.upgraded : def.base).effect;
          const again = ops.filter((o) => o.op === "mech" && o.ev === "aimAgain").length;
          const first = ops.findIndex((o) => o.op === "mech" && o.ev === "aimAgain");
          const shown = amounts.filter((a) => { const o = ops[a.op]!; return o.op === "mech" && (/^scare|^reveal|^rattle|^double(Fright)|premiere|mosh|aimByNoise/.test(o.ev)) && (first < 0 || a.op < first); }).reduce((n, a) => n + a.n, 0) * (again + 1);
          const loudOp = ops.findIndex((o) => o.op === "mech" && o.ev === "loud");
          const printed = loudOp < 0 ? 0 : (ops[loudOp] as unknown as { n: number }).n;
          const loud = amounts.find((a) => a.op === loudOp)?.n ?? printed;
          const g = playIn(f, 0, def.type === "attack" ? 0 : null);
          const got = fright(g) - fright(f);
          if (got !== shown + loud) off.push(`${k}${tier > 0 ? "+" : ""}: shown ${shown}+${loud}, got ${got} :: ${face(f, 0)}`);
        } catch (e) {
          off.push(`${k}${tier}: ${String(e).slice(0, 120)}`);
        }
      }
    expect(off).toEqual([]);
  });
});

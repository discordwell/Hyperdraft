// T5 r9 p0 (beast's probes, round 9, a look-fix round): one test for each defect this round's lookers found that the
// game's own paths mend (results/T5/r9/p0/looker-rules.md 1; looker-screen.md S1 to S6; looker-first-timer.md F1 to F6),
// played on the pack through the engine and read as the text game narrates it. Each fails on the lane's head b7bf2483c
// for the reason its name gives.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { caseId, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { narrate, renderObservation } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { PREFIX, trophyId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { edit, read } from "./helpers/cage-fixture.ts";

/** A fight of the pack: the case by its key (content/fights.ts), the deck these kinds in order, trophies, at full health. */
function packFight(deck: readonly KindKey[], o: { readonly fight?: string; readonly relics?: readonly TrophyKey[] } = {}): GameState {
  return encounterState(
    pack,
    { caseId: caseId(`${PREFIX}${o.fight ?? "moths"}`), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: (o.relics ?? []).map(trophyId), flags: [], hp: pack.content.economy.maxHp },
    1,
  );
}

const ed = (s: GameState, f: Parameters<typeof edit>[1]): GameState => edit(s, f, pack);

/** The hand made of these kinds' first copies, every other card in the draw pile. */
const handOf = (s: GameState, kinds: readonly KindKey[]): GameState =>
  ed(s, (es) => {
    const p = es.enc.piles;
    const all = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard];
    const want: number[] = [];
    for (const k of kinds) want.push(all.find((u) => s.run.deck[u]!.card === kindId(k) && !want.includes(u))!);
    p.hand = want.map((uid) => ({ uid: uid as never, paired: false }));
    p.unseen = all.filter((u) => !want.includes(u));
    p.window = [];
    p.discard = [];
  });

/** The legal action whose key `pick` takes, stepped: its state and the text game's lines for it. */
function told(s: GameState, pick: (key: string) => boolean): { readonly state: GameState; readonly lines: readonly string[] } {
  const obs = observe(pack, s);
  const l = legalActions(pack, s).find((x) => pick(x.key));
  if (l === undefined) throw new Error(`no such action among ${legalActions(pack, s).map((x) => x.key).join(", ")}`);
  const r = step(pack, s, l.action, { events: true });
  if (!r.ok) throw new Error(`refused: ${l.key}`);
  return { state: r.state, lines: narrate(r.events, obs, observe(pack, r.state)) };
}

/** The uid of the first card of a kind in his hand. */
const inHand = (s: GameState, k: KindKey): number => read(s, pack).enc.piles.hand.find((h) => s.run.deck[h.uid]!.card === kindId(k))!.uid;

/** The first card of a kind in his hand, played (on the first loose thing where it is aimed). */
const playKind = (s: GameState, k: KindKey) => {
  const uid = inHand(s, k);
  return told(s, (key) => key === `play:${uid}` || key.startsWith(`play:${uid}:`));
};

/** The screen's lines. */
const screen = (s: GameState): readonly string[] => renderObservation(observe(pack, s)).split("\n");

/** A card's words at a tier, as the cage words it. */
const words = (k: KindKey, tier = 0): string => pack.rules.mechanics.defining.cardText?.(pack, pack.content.cards[kindId(k)]!, tier) ?? "";

describe("T5 r9: the defects this round's lookers found", () => {
  // Looker-rules 2 (LN297, LN139): Party Popper's lead over The Perfect Lock was the kept Hello, Everybody! (Loud 4, a big
  // card every deck holds): +9.0 points of runs won with no card taken, -10.5 with Popper deaf to it. The kept card is
  // now under the big line, so no trophy that reads a Loud of 3 or more pays for it.
  it("R2: the kept Hello, Everybody! is under Loud 3, and Party Popper draws nothing from it", () => {
    // The Surprise! before it takes the card a fight's first loud one draws (2026-12-23).
    const s = playKind(handOf(packFight([...STARTER, "air_horn"], { relics: ["popper"], fight: "monitor" }), ["surprise", "hello", "air_horn"]), "surprise").state;
    const after = playKind(s, "hello");
    expect(after.lines.filter((l) => l.startsWith("Party Popper"))).toEqual([]);
    expect(read(after.state, pack).enc.piles.hand.length).toBe(read(s, pack).enc.piles.hand.length - 1);
    expect(screen(after.state)).toContain("  Loud this turn: 3, the numbers on the cards you played, added up.");
    // Its better face too since 2026-12-22: it grows with the room, not with its noise.
    expect(words("hello", 0)).toBe("Frighten every loose thing 4. Loud 2.");
    expect(words("hello", 1)).toBe("Frighten every loose thing 4, +1 for each loose thing. Loud 2.");
  });
});

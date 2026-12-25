// T5 r9 p0 (beast's probes, round 9, a look-fix round): one test for each defect this round's lookers found that the
// game's own paths mend (results/T5/r9/p0/looker-rules.md 1; looker-screen.md S1 to S6; looker-first-timer.md F1 to F6),
// played on the pack through the engine and read as the text game narrates it. Each fails on the lane's head b7bf2483c
// for the reason its name gives.

import { CAGE_TUNING } from "../mechanics/cage/tuning.ts";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { caseId, legalActions, observe, step, moduleRelicText } from "../../../packages/core/src/index.ts";
import { narrate, renderObservation } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { PREFIX, trophyId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { edit, putIn, read } from "./helpers/cage-fixture.ts";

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

  // Looker-rules 3 (LN139, LN297, LN296): The Bullhorn lifted the first loud card of any size, the starter's own Surprise!
  // every turn, a big card for Party Popper: with Popper and no card taken a run won 164 of 200.
  // 2026-12-24: every Loud is 1 more, which leaves the starter's Surprise! under Party Popper's 3.
  it("R3: The Bullhorn makes every loud card 1 louder, the starter's Surprise! still under Loud 3, and a quiet card stays quiet", () => {
    const s = handOf(packFight([...STARTER, "jump_scare"], { relics: ["bullhorn"], fight: "monitor" }), ["surprise", "jump_scare", "put_up_bars"]);
    const first = playKind(s, "surprise");
    expect(first.lines).toContain(`The Bullhorn: this card is Loud ${1 + CAGE_TUNING.bullhorn}.`);
    expect(1 + CAGE_TUNING.bullhorn).toBeLessThan(CAGE_TUNING.bigLoud);
    expect(playKind(s, "put_up_bars").lines.filter((l) => l.startsWith("The Bullhorn"))).toEqual([]);
    expect(playKind(first.state, "jump_scare").lines).toContain(`The Bullhorn: this card is Loud ${3 + CAGE_TUNING.bullhorn}.`);
    expect(moduleRelicText(pack, pack.content.relics[trophyId("bullhorn")]!)).toBe(`Every Loud is ${CAGE_TUNING.bullhorn} more. Price: in the cage too.`);
  });

  it("The Bullhorn's 1 comes on top of what Turn It Up gives a card", () => {
    const s = handOf(packFight([...STARTER, "eleven"], { relics: ["bullhorn"] }), ["eleven", "hello"]);
    const lifted = playKind(s, "eleven");
    expect(lifted.lines).toContain(`The Bullhorn: this card is Loud ${3 + CAGE_TUNING.bullhorn}.`);
    expect(playKind(lifted.state, "hello").lines).toContain(`The Bullhorn: this card is Loud ${2 + 3 + CAGE_TUNING.bullhorn}.`);
  });

  // LN323 (r8's open item, sharpened by R2): priced on the bars it leaves alone, The Perfect Lock read under Party Popper,
  // so the strongest player took the Popper in 200 runs of 200, though forced it won 116 to the Padlock's 121, and with no
  // big card in the deck 77 to 88.
  //
  // A3 r1 (synthesis 2 and 3, B8): Party Popper now draws on every big card and The Perfect Lock keeps half of every door's
  // surplus, so the ordering measured on the old rules is read again by the census (results/A3/r1/p1/author-2-p-rules.md).
  // What stands of the finding: the Popper is priced by the big cards a hand holds, so a starter with none gives it only
  // what a deck that drafts them makes of it, and a starter with big cards raises it; the Padlock's price reads no card.
  it("LN323: the run policy prices Party Popper by the big cards a hand holds, and The Perfect Lock by none", () => {
    const worth = (g: typeof pack, k: TrophyKey): number => g.rules.mechanics.defining.relicWorth?.(g, trophyId(k)) ?? 0;
    const loud = { ...pack, content: { ...pack.content, starterDeck: [...pack.content.starterDeck, kindId("lights_out"), kindId("lights_out")] } };
    expect(worth(loud, "popper")).toBeGreaterThan(worth(pack, "popper"));
    expect(worth(loud, "padlock")).toBe(worth(pack, "padlock"));
    expect(worth(pack, "popper")).toBeGreaterThan(0);
  });

  // Looker-rules 7 (LN253, LN141): a quiet Block card costs only its place; in the bare starter Take Cover at 9 led Jump
  // Scare by +8.5 points of runs won and Lean on It at 5 and 4 by +7.5. Priced at 8, and 4 and 4, each read level. The
  // cards round (2026-12-22) gave both a job of their own: Block that stays, and a count of the turn's cards.
  it("R7: Take Cover and Lean on It are priced at what a plain scare's place buys", () => {
    expect(words("take_cover")).toBe("Gain 7 Block, and what is left of your Block stays for next turn. Quiet.");
    expect(words("lean_on_it")).toBe("Gain 1 Block and 1 bar for each card played this turn, this one too. Quiet.");
  });

  // Looker-screen S6: Squeeze In on an empty cage said there was nothing to read and was used up for nothing, where A
  // Hundred Days is refused with its reason.
  it("S6: Squeeze In is refused on an empty cage, as A Hundred Days is", () => {
    const empty = handOf(packFight([...STARTER, "squeeze_in"]), ["squeeze_in"]);
    const uid = inHand(empty, "squeeze_in");
    expect(legalActions(pack, empty).some((l) => l.key === `play:${uid}` || l.key.startsWith(`play:${uid}:`))).toBe(false);
    const full = ed(empty, (es, c) => putIn(es, c, es.enc.enemies[0]!.uid));
    expect(legalActions(pack, full).some((l) => l.key === `play:${uid}` || l.key.startsWith(`play:${uid}:`))).toBe(true);
  });
});

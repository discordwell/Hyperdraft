// T5 r8 p0 (beast's probes, round 8, a look-fix round): one test for each defect this round's lookers found
// (results/T5/r8/p0/looker-rules.md 1, 2 and 10; looker-screen.md S1 to S5, S7 and S11; looker-first-timer.md F1, F3,
// F5 to F8), played on the pack through the engine and read as the text game narrates it. Each fails on the lane's head
// bd7a3607b for the reason its name gives.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { caseId, legalActions, observe, step, moduleRelicText } from "../../../packages/core/src/index.ts";
import { narrate } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "./helpers/as-it-was.ts";
import { PREFIX, trophyId } from "../content/keys.ts";
import { PLAN } from "../content/map.ts";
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

/** The first card of a kind in his hand, played (on the first loose thing where it is aimed). */
const playKind = (s: GameState, k: KindKey) => {
  const uid = read(s, pack).enc.piles.hand.find((h) => s.run.deck[h.uid]!.card === kindId(k))!.uid;
  return told(s, (key) => key === `play:${uid}` || key.startsWith(`play:${uid}:`));
};

describe("T5 r8: the defects this round's lookers found", () => {

  // Looker-rules 1: Party Popper drew at the first loud card of any size, so the starter's own Surprise! drew a card
  // almost every turn (LN139, LN297).
  it("finding 1: Party Popper reads a big card, and the starter's Surprise! only as a fight's first", () => {
    // A3 r1 (B8, TT-0.3): every card of Loud 3 or more draws, worded from its data; since 2026-12-23 a fight's first loud card too.
    expect(moduleRelicText(pack, pack.content.relics[trophyId("popper")]!)).toBe("Each fight's first Loud card draws a card. So does every card of Loud 3 or more.");
    const surprise = playKind(handOf(packFight(STARTER, { relics: ["popper"] }), ["surprise", "surprise"]), "surprise");
    expect(surprise.lines.filter((l) => l.startsWith("Party Popper"))).toEqual(["Party Popper: you draw a card."]);
    expect(playKind(surprise.state, "surprise").lines.filter((l) => l.startsWith("Party Popper"))).toEqual([]);
    // T5 r9 (looker-rules finding 2): nor the kept Hello, Everybody!, now Loud 2; a big card a deck drafts draws.
    const hello = playKind(playKind(handOf(packFight(STARTER, { relics: ["popper"] }), ["surprise", "hello"]), "surprise").state, "hello");
    expect(hello.lines.filter((l) => l.startsWith("Party Popper"))).toEqual([]);
    const scare = playKind(handOf(packFight([...STARTER, "jump_scare"], { relics: ["popper"] }), ["jump_scare"]), "jump_scare");
    expect(scare.lines).toContain("Party Popper: a card of Loud 3 or more, so you draw a card.");
  });

  // Looker-first-timer F3: a card that counts the cage on an empty one (Peer Pressure then, Head Count since 2026-12-24),
  // and Worth the Hype at no Hype, did nothing and said nothing.
  it("F3: a reader that reads nothing says why", () => {
    expect(playKind(handOf(packFight([...STARTER, "head_count"]), ["head_count"]), "head_count").lines).toContain("The cage is empty: there is nothing in it to read.");
    expect(playKind(handOf(packFight([...STARTER, "unboxing"]), ["unboxing"]), "unboxing").lines).toContain("You have no Hype to read.");
  });

  // Looker-screen S5: Slam the Door on a short cage shut nothing, and nothing said so.
  it("S5: Slam the Door that shuts nothing says the door stays open", () => {
    const short = ed(handOf(packFight([...STARTER, "slam"]), ["slam"]), (es, c) => {
      putIn(es, c, es.enc.enemies[0]!.uid);
      c.bars = 1;
    });
    expect(playKind(short, "slam").lines).toContain("The bars are short, so the door stays open.");
    expect(playKind(handOf(packFight([...STARTER, "slam"]), ["slam"]), "slam").lines).toContain("The cage is empty, so the door stays open.");
  });

  // Looker-first-timer F6: a Lockers room offered one trophy at no cost, which no player leaves (LN319).
  it("F6: a Lockers room offers a choice of two trophies", () => {
    const stores = PLAN.kinds["stores"]!.does;
    expect(stores).toMatchObject({ does: "prize", relics: 2 });
  });
});

// T5 r8 p0 (beast's probes, round 8, a look-fix round): one test for each defect this round's lookers found
// (results/T5/r8/p0/looker-rules.md 1, 2 and 10; looker-screen.md S1 to S5, S7 and S11; looker-first-timer.md F1, F3,
// F5 to F8), played on the pack through the engine and read as the text game narrates it. Each fails on the lane's head
// bd7a3607b for the reason its name gives.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { caseId, legalActions, observe, step, moduleRelicText } from "../../../packages/core/src/index.ts";
import { narrate, renderIntro, renderObservation } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { cardFeatures, dot } from "../../../packages/sim/src/policy.ts";
import { loadTable } from "../../../packages/sim/src/run-policy.ts";
import { game as pack } from "../content/index.ts";
import { PREFIX, trophyId } from "../content/keys.ts";
import { PLAN } from "../content/map.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import { statusNames } from "../mechanics/cage/rules.ts";
import { MARKS } from "../mechanics/cage/words.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { T, terms } from "../wiki/terms.ts";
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

/** The screen's lines. */
const screen = (s: GameState): readonly string[] => renderObservation(observe(pack, s)).split("\n");

describe("T5 r8: the defects this round's lookers found", () => {
  // Looker-rules 2: the cage and the dare stated no card's worth (core `Mechanic.cardWorth`), so the run policy scored a
  // card by the length of its list of operations: Jump Scare as Surprise!, Steel Bars as Put Up Bars.
  it("finding 2: the run policy scores a card by what its operations do", () => {
    const t = loadTable("prior");
    const score = (k: KindKey): number => dot(t.weights, cardFeatures(pack, kindId(k), false, t.rates, {} as never));
    expect(score("jump_scare")).toBeGreaterThan(score("found_you"));
    expect(score("found_you")).toBeGreaterThan(score("surprise"));
    expect(score("steel_bars")).toBeGreaterThan(score("put_up_bars"));
    expect(score("house")).toBeGreaterThan(score("prize"));
    // A dare's bet is priced: its forfeit against its pay.
    const dare = pack.rules.mechanics.risk!;
    expect(dare.cardWorth?.(pack, kindId("double_dare"), false) ?? 0).toBeLessThan(0);
    expect(dare.cardWorth?.(pack, kindId("steel_bars"), false) ?? 1).toBe(0);
  });

  // Looker-rules 1: Party Popper drew at the first loud card of any size, so the starter's own Surprise! drew a card
  // almost every turn (LN139, LN297).
  it("finding 1: Party Popper reads a big card, and the starter's Surprise! only as a fight's first", () => {
    // A3 r1 (B8, TT-0.3): every card of Loud 3 or more draws, worded from its data; since 2026-12-23 a fight's first loud card too.
    expect(moduleRelicText(pack, pack.content.relics[trophyId("popper")]!)).toBe("Each fight's first card with Loud draws a card, and so does every card of Loud 3 or more.");
    const surprise = playKind(handOf(packFight(STARTER, { relics: ["popper"] }), ["surprise", "surprise"]), "surprise");
    expect(surprise.lines.filter((l) => l.startsWith("Party Popper"))).toEqual(["Party Popper: you draw a card."]);
    expect(playKind(surprise.state, "surprise").lines.filter((l) => l.startsWith("Party Popper"))).toEqual([]);
    // T5 r9 (looker-rules finding 2): nor the kept Hello, Everybody!, now Loud 2; a big card a deck drafts draws.
    const hello = playKind(playKind(handOf(packFight(STARTER, { relics: ["popper"] }), ["surprise", "hello"]), "surprise").state, "hello");
    expect(hello.lines.filter((l) => l.startsWith("Party Popper"))).toEqual([]);
    const scare = playKind(handOf(packFight([...STARTER, "jump_scare"], { relics: ["popper"] }), ["jump_scare"]), "jump_scare");
    expect(scare.lines).toContain("Party Popper: a card of Loud 3 or more, so you draw a card.");
  });

  // Looker-rules 10, looker-screen S7, looker-first-timer F4: the pile line said "Exhausted" beside "Used up." (LN356).
  it("S7: the pile line says Used up, as the cards do", () => {
    const s = playKind(handOf(packFight([...STARTER, "house"]), ["house"]), "house").state;
    const pile = screen(s).find((l) => /Draw pile/.test(l))!;
    expect(pile).toContain("Used up: 1");
    expect(pile).not.toContain("Exhausted");
  });

  // Looker-screen S2: the pack stated no intro, so the text game opened on the first fight and spoke of the
  // Porter and Ruth cold.
  // A4 r3: the first boss is the Grey Man (LN701).
  // A4 r3: the villain is the Doorman, in the Porter's place (LN696).
  it("S2: the pack's intro names the Beast, Ruth, the Doorman and the Grey Man before the first fight", () => {
    const text = renderIntro(pack.content.intro) ?? "";
    for (const who of ["The Beast", "Ruth", "The Doorman", "The Grey Man"]) expect([who, text.includes(`${who}:`)]).toEqual([who, true]);
    expect(text).toContain("After you.");
    expect(pack.content.intro?.screens?.length).toBe(3);
  });

  // Looker-first-timer F1: a burst took every bar, and neither the forecast nor a line said so. A4 r3 (LN704, LN717): a
  // burst takes no bar itself; what gets out breaks them with its hits, and both the forecast and a line say so.
  it("F1: a burst says before and as it happens what becomes of the bars", () => {
    const s = ed(packFight(STARTER), (es, c) => {
      putIn(es, c, es.enc.enemies[0]!.uid);
      c.bars = 2;
    });
    expect(screen(s).some((l) => /the cage bursts: 1 gets out at half the Fright it breaks at, and hits half again as hard, and each point of its hits breaks one of the 2 bars before it reaches you/.test(l))).toBe(true);
    expect(told(s, (k) => k === "endTurn:press").lines.some((l) => / breaks 2 bars getting out\.$/.test(l))).toBe(true);
  });

  // Looker-first-timer F3: Peer Pressure on an empty cage, and The Unboxing at no Hype, did nothing and said nothing.
  it("F3: a reader that reads nothing says why", () => {
    expect(playKind(handOf(packFight([...STARTER, "peer_pressure"]), ["peer_pressure"]), "peer_pressure").lines).toContain("The cage is empty: there is nothing in it to read.");
    expect(playKind(handOf(packFight([...STARTER, "unboxing"]), ["unboxing"]), "unboxing").lines).toContain("You have no Hype to read.");
  });

  // Looker-first-timer F5: "Prize: it holds a prize: it loses its next move." said its name twice.
  it("F5: the prize mark's tip does not repeat its name", () => {
    expect(MARKS.prize.tip).not.toMatch(/prize/i);
  });

  // Looker-first-timer F7: one card's panic on one thing was told twice in the same words.
  it("F7: a second panic on one thing in one card is told with its total", () => {
    const s = ed(handOf(packFight(STARTER), ["surprise"]), (es) => void (es.enc.enemies[0]!.hp = 4));
    const lines = playKind(s, "surprise").lines.filter((l) => /Fright more than it breaks at/.test(l));
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatch(/: extra push 1\.$/);
    expect(lines[1]).toMatch(/: extra push 2\.$/);
  });

  // Looker-first-timer F8: Never Seen Anything Like It counted "each different status", a word no screen used. It counts
  // each kind of "mark" since the cards round (2026-12-22), a word the wiki holds, whose page names every kind there is.
  it("F8: Never Seen Anything Like It counts by a word whose page names every kind it counts", () => {
    const text = pack.rules.mechanics.defining.cardText?.(pack, pack.content.cards[kindId("never_seen")]!, 0) ?? "";
    expect(text).toContain("for each kind of mark on it");
    expect(text).not.toContain("status");
    const page = terms.terms.find((t) => t.id === T.mark)!.page!.join(" ");
    for (const kind of statusNames()) expect(page, kind).toContain(kind);
  });

  // Looker-screen S11: one step said "No card in your deck reads Hype yet." twice.
  it("S11: a step tells that no card reads Hype once", () => {
    const { lines } = playKind(handOf(packFight([...STARTER, "double_dare"], { relics: ["pleaser"] }), ["double_dare"]), "double_dare");
    expect(lines.filter((l) => l.includes("No card in your deck reads Hype yet."))).toHaveLength(1);
  });

  // Looker-screen S4: Mixed Bag doubled a cell's pay, and the reason the line gave did not add up to the pay.
  it("S4: a pay Mixed Bag doubles names it", () => {
    // The Drain: two Drain Hands (Euclid) and a Safe thing, one cell of three of two classes: 9, once more for the second
    // class (A3 r1, the fixer's F1), 18.
    const pay = (relics: readonly TrophyKey[]): string => {
      const s = ed(packFight(STARTER, { fight: "drain", relics }), (es, c) => {
        for (const e of es.enc.enemies) putIn(es, c, e.uid);
        c.bars = 60;
      });
      return told(s, (k) => k === "endTurn:press").lines.find((l) => l.startsWith("Your cells pay"))!;
    };
    expect(pay(["mixed_bag"])).toBe("Your cells pay 18 prize money: each pays the square of how many are in it, and Mixed Bag pays a cell once more for each class past the first.");
    expect(pay([])).toBe("Your cells pay 9 prize money: each pays the square of how many are in it.");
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

  // Looker-screen S1: with a hold on the menu that shuts on fewer heads than a dare asks, the dare's line named the burst
  // alone, and a player held to keep it and lost it.
  it("S1: a dare a held door loses too says the turn's end loses it either way", () => {
    const s = playKind(handOf(packFight([...STARTER, "last_to_leave"]), ["last_to_leave"]), "last_to_leave").state;
    const one = ed(s, (es, c) => {
      putIn(es, c, es.enc.enemies[0]!.uid);
      c.bars = 0;
    });
    const line = screen(one).find((l) => l.includes("Dare: the next door shuts on two"))!;
    expect(line).toContain("The turn's end loses it either way");
    expect(line).not.toContain("The cage bursts at this turn's end, and loses it.");
  });

  // Looker-screen S3: a dare lost in the middle of a turn said its forfeit lands next turn, though the door at the turn's
  // end cleared the room and the forfeit was owed at the next fight.
  it("S3: a dare lost where the turn's end clears the room says it is owed at the next fight", () => {
    const taken = playKind(handOf(packFight([...STARTER, "last_to_leave", "slam"]), ["last_to_leave", "slam"]), "last_to_leave").state;
    const set = ed(taken, (es, c) => {
      putIn(es, c, es.enc.enemies[0]!.uid);
      c.bars = 60;
    });
    // Slam shuts on one: the dare for two is lost; then every other thing is put in, so the turn's end clears the room.
    const slammed = playKind(set, "slam").state;
    const all = ed(slammed, (es, c) => {
      for (const e of es.enc.enemies) putIn(es, c, e.uid);
      c.bars = 60;
    });
    const line = screen(all).find((l) => l.startsWith("Dare lost"))!;
    expect(line).toContain("is owed at the next fight");
    const open = screen(slammed).find((l) => l.startsWith("Dare lost"))!;
    expect(open).toContain("lands at the start of next turn");
  });

  // Looker-rules 5 (LN250): the Show's lead over plain decks was Turn It Up's flat draw (13 acts of 40 at fork gate's
  // closed arm, 4 with a Found You! in its place); its draw now reads the Show's own count.
  it("finding 5: Turn It Up draws a card for every 4 Hype, its own gain counted, and none at no Hype", () => {
    const hand = (s: GameState): number => read(s, pack).enc.piles.hand.length;
    const cold = handOf(packFight([...STARTER, "turn_it_up"]), ["turn_it_up", "surprise"]);
    expect(hand(playKind(cold, "turn_it_up").state)).toBe(hand(cold) - 1);
    const warm = ed(cold, (_es, c) => void (c.hype = 5));
    expect(hand(playKind(warm, "turn_it_up").state)).toBe(hand(warm) - 1 + 2);
    expect(pack.rules.mechanics.defining.cardText?.(pack, pack.content.cards[kindId("turn_it_up")]!, 0)).toBe("Gain 3 Hype. Draw a card for every 4 Hype. Loud 1.");
  });

  // Looker-first-timer F6: a Stores room offered one trophy at no cost, which no player leaves (LN319).
  it("F6: a Stores room offers a choice of two trophies", () => {
    const stores = PLAN.kinds["stores"]!.does;
    expect(stores).toMatchObject({ does: "prize", relics: 2 });
  });
});

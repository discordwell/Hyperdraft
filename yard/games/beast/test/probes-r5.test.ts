// T5 r5 p1 triage (beast's probes, round 5, the cage pack): one test for each defect this round's six players found,
// merged and named once in the run's results/T5/r5/p1/triage.md (findings F1 to F11). Each fails on the lane's head
// 2fee7ea33 for the reason its name gives and passes once the fixer mends it. Where a finding has two mends (the rule
// follows the words, or the words follow the rule), the test holds the words as the card prints them; the fixer who
// takes the other mend says so in the finding and changes the test with it.

import { describe, expect, it } from "vitest";
import type { GameState, MapState } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, fenceActions, initialRun, legalActions, makeMap, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/seeds.ts";
import { game as pack } from "../content/index.ts";
import { fightId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, KIND_KEYS, STARTER, kindId } from "../mechanics/cage/cards.ts";
import { corneredStacks } from "../mechanics/cage/rules.ts";
import { CAGE_TUNING } from "../mechanics/cage/tuning.ts";
import { cageNarrate, cageObserve } from "../mechanics/cage/words.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import { cageIn, edit, fightOf, fixture, putIn, read, thingAt, toHand } from "./helpers/cage-fixture.ts";
import * as D from "./helpers/dare-fixture.ts";
import { ctxOf, fakeRoom, playKind } from "./helpers/fake-room.ts";

/** A turn's end typed into the text game as `play:session` reads it: the state it leads to, or "refused". */
function typedEnd(s: GameState, typed: string): GameState | "refused" {
  const obs = observe(fixture, s);
  const parsed = parseCommand(typed, actionNames(obs), obs, fixture);
  if (!parsed.ok) return "refused";
  const r = step(fixture, s, parsed.legal.action);
  return r.ok ? r.state : "refused";
}

/** The cage's lines in the text game for a fight of the fixture, as it stands. */
const cageLines = (s: GameState): readonly string[] => cageNarrate(cageObserve(read(s), cageIn(s)), { ...CHASSIS_WORDS, ...fixture.words });

/** A fight of the pack's cold open (three D-Class), the deck these kinds in order, at full health. */
const packFight = (deck: readonly KindKey[]): GameState =>
  encounterState(pack, { caseId: fightId("moths"), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: pack.content.economy.maxHp }, 1);

/** Takes a legal action of the pack on the state and returns its state and its narrated lines. */
function told(s: GameState, pick: (key: string) => boolean): { readonly state: GameState; readonly lines: readonly string[] } {
  const obs = observe(pack, s);
  const l = legalActions(pack, s).find((x) => pick(x.key));
  if (l === undefined) throw new Error("no such action");
  const r = step(pack, s, l.action, { events: true });
  if (!r.ok) throw new Error(`refused: ${l.key}`);
  return { state: r.state, lines: narrate(r.events, obs, observe(pack, r.state)) };
}

describe("T5 r5 triage: the cage pack's defects the players found", () => {
  // F1 (models a, b, d): `endTurn.read` maps any typed "shut ..." to press, and press bursts a short cage or passes a
  // turn on an empty one. model-b [2:96], model-d run1 line 12 and run3 line 36.
  it("F1: a typed shut is refused when the end of the turn would not shut the door", () => {
    const s0 = fightOf("moths");
    const shortCage = edit(s0, (es, c) => {
      c.bars = 0;
      putIn(es, c, thingAt(s0, 0));
    });
    expect(typedEnd(shortCage, "End turn: shut the door on one"), "the cage is short: press bursts it").toBe("refused");
    const empty = edit(s0, (_es, c) => void (c.bars = 6));
    expect(typedEnd(empty, "End turn: shut the door on one"), "the cage is empty: press shuts nothing").toBe("refused");
    expect(typedEnd(empty, "End turn"), "a plain end of the turn still ends it").not.toBe("refused");
  });

  // F2 (model-c [124], model-d run1 line 145, first-timer-a F1): a dare lost as the room clears is owed at the next
  // fight, so in the run's last fight it is never paid: "owes a forfeit: 7" on the last screen, and the dare card's
  // bars and Loud were free.
  // Till 2026-12-24 its forfeit was paid there and then. Once the run is won nothing costs anything any more.
  it("F2: a dare lost as the run's last fight clears costs nothing, then or later", () => {
    const start = D.edit(D.fight("last"), (es) => void es.enc.enemies.splice(1));
    const dared = D.turn(D.herd(D.withHand(start, [D.LAST_TO_LEAVE, D.BIG_BARS]), 1), [D.LAST_TO_LEAVE], "press");
    const plain = D.turn(D.herd(D.withHand(start, [D.BIG_BARS, D.DUCK]), 1), [D.BIG_BARS], "press");
    expect(dared.state.screen.screen, "the scaffold's boss is the run's last fight").toBe("over");
    expect(plain.state.screen.screen).toBe("over");
    expect(D.owedIn(dared.state).owed, "nothing is left owed when no fight follows").toEqual([]);
    expect(dared.state.run.hp, "no forfeit is paid").toBe(plain.state.run.hp);
  });

  // F3 (model-a run1 lines 89 and 97): The Bullhorn says "Your first loud card each turn is Loud 3 more", but the turn's
  // noise read the printed Loud: Found You! at Loud 5 added 0 while Encore at 6 added 6 (rules.ts `noise`).
  // T5 r9: The Bullhorn lifts the first card that is big as printed (looker-rules finding 3), so its card is Jump Scare's.
  it("F3: The Bullhorn's card counts in this turn's Loud at the Loud it now has", () => {
    const room = fakeRoom([{ nerve: 30, push: 4 }], { ctx: ctxOf({}, ["bullhorn"]) });
    playKind(room, "jump_scare", 1);
    const loud = KINDS.jump_scare.base.loud + CAGE_TUNING.bullhorn;
    expect(loud).toBeGreaterThanOrEqual(CAGE_TUNING.bigLoud);
    expect(room.s.noise).toBe(loud);
  });

  // F4 (model-a run1 line 102, first-timer-a F4): Ruth's page offers Double Up+ and A Hundred Days+, whose faces are
  // their base's (cards.ts: neither has a first number for `up` to raise), so a Rest's pick can buy nothing.
  it("F4: every card's better face is not its base face", () => {
    const same = KIND_KEYS.filter((k) => JSON.stringify(KINDS[k].base) === JSON.stringify(KINDS[k].upgraded));
    expect(same).toEqual([]);
  });

  // F5 (all six players): the row under the stair is three or four Rest stops, each reached from the last guard post and
  // each the only way on to the boss: a chooser with one choice (content/map.ts `beforeLast`, width 3 to 4).
  it("F5: no stop leads to two or more stops of one kind that are each only the way on to the boss", () => {
    for (const n of seedsOf("dev", 40)) {
      const map: MapState = makeMap(pack, initialRun(pack, { seed: seed(n), difficulty: "hard" }), 1);
      const boss = map.stops.at(-1)!;
      const of = (id: string) => map.stops.find((x) => x.id === id)!;
      for (const from of map.stops.filter((s) => s.to.length > 1 && s.to.every((t) => of(t).to.length === 1 && of(t).to[0] === boss.id))) {
        const kinds = new Set(from.to.map((t) => of(t).kind));
        expect(kinds.size, `seed ${n}: ${from.to.length} stops of one kind, each only on to the boss`).toBeGreaterThan(1);
      }
    }
  });

  // F6 (model-a, model-c [102] and [121], first-timer-a F7): "A Hundred Days would shut X in a cell of its own." shows
  // while the card is in the draw pile or used up, read as a play he has now (promise 10).
  it("F6: the cage names what A Hundred Days would shut only while it is in his hand", () => {
    const s0 = fightOf("moths", [...STARTER, "hundred_days"]);
    const ahd = edit(s0, (es, c: CageState) => {
      const uid = Object.values(es.run.deck).find((x) => x.card === kindId("hundred_days"))!.uid;
      es.enc.piles.hand = es.enc.piles.hand.filter((h) => h.uid !== uid);
      if (!(es.enc.piles.unseen as number[]).includes(uid)) (es.enc.piles.unseen as number[]).push(uid);
      putIn(es, c, thingAt(s0, 0));
    });
    const said = /A Hundred Days would shut/;
    expect(cageLines(ahd).some((l) => said.test(l)), "in the draw pile").toBe(false);
    const inHand = edit(ahd, (es) => toHand(es, Object.values(es.run.deck).find((x) => x.card === kindId("hundred_days"))!.uid));
    expect(cageLines(inHand).some((l) => said.test(l)), "in his hand").toBe(true);
  });

  // F7 (model-b [1:140]): Cool Down says "spend all your Hype: gain 3 Block for each Hype spent"; under Confetti Cannon
  // it spent 5 of 11 and gave 33, Block for the Hype kept as well as the Hype spent (rules.ts `spendHype` reads all).
  it("F7: Cool Down under Confetti Cannon gives its Block for each Hype it spends, as it says", () => {
    const ops = KINDS.cool_down.base.ops as readonly { readonly cage?: string; readonly n?: number; readonly block?: number }[];
    const per = ops.find((o) => o.cage === "cooldown")!.n!;
    // A3 r1 (the fixer's F2): its floor of Block first, then Block for each Hype it spends.
    const floor = ops.reduce((n, o) => n + (o.block ?? 0), 0);
    const room = fakeRoom([{ nerve: 8, push: 4 }], { s: { hype: 11 }, ctx: ctxOf({}, ["confetti"]) });
    playKind(room, "cool_down");
    const spent = 11 - room.s.hype;
    expect(spent).toBeGreaterThan(0);
    expect(room.hero.block).toBe(floor + per * spent);
  });

  // F8 (gate band content.counts-explained: "Hype stood in 137 fights ... and showed what it does in 0"; first-timer-a
  // F6, model-b [1:41]): The Biscuit Tin puts Hype on the screen of a deck no card of which names it, against the
  // view's own rule (words.ts: "Hype once a card in the deck names it").
  it("F8: Hype is not on the screen while no card of the deck names it", () => {
    const s = fightOf("moths", STARTER, { trophies: ["biscuit"] });
    expect(cageIn(s).hype, "the Tin's Hype").toBe(CAGE_TUNING.tin);
    const view = cageObserve(read(s), cageIn(s)) as unknown as { readonly hype: number | null };
    expect(view.hype).toBeNull();
    // The fixer (T5 r5 p1): a maker alone names it and nothing reads it, so it does nothing there either.
    const maker = fightOf("moths", [...STARTER, "hype_man"], { trophies: ["biscuit"] });
    expect((cageObserve(read(maker), cageIn(maker)) as unknown as { readonly hype: number | null }).hype).toBeNull();
    const reader = fightOf("moths", [...STARTER, "hype_man", "unboxing"], { trophies: ["biscuit"] });
    expect((cageObserve(read(reader), cageIn(reader)) as unknown as { readonly hype: number | null }).hype).toBe(CAGE_TUNING.tin);
  });

  // F9 (model-d run2 line 96): a thing that got out is Cornered by a share of its shown hit, rounded down, so a hit of 1
  // carries 0 stacks: the status falls off ("SCP-610 2's Cornered ends.") while the thing is still Cornered.
  it("F9: a thing that got out keeps a Cornered stack whatever its next hit", () => {
    const room = fakeRoom([{ nerve: 8, push: 4, hit: 1 }]);
    const th = room.port.things()[0]!;
    expect(corneredStacks(th, 1, room.ctx)).toBeGreaterThan(0);
    // The same class (the fixer): a move with no hit, or a prize's lost move, left none either.
    expect(corneredStacks({ ...th, hit: 0 }, 1, room.ctx)).toBeGreaterThan(0);
  });

  // F10 (model-a run1 line 19; model-b [2:96], model-d run1 line 12): the narration tells one event twice ("D-Class 2
  // loses its next move. / D-Class 2 takes the prize, and loses its next move.") and tells a burst's fall to half the
  // nerve as healing ("D-Class 2 mends 4, to 4.").
  it("F10: a prize's lost move is told once a thing", () => {
    const h0 = packFight(["house", "duck", "duck", "duck", "duck"]);
    const houseUid = Object.values(h0.run.deck).find((x) => x.card === kindId("house"))!.uid;
    const house = told(h0, (k) => k === `play:${houseUid}`);
    const moves = house.lines.join("\n").match(/loses its next move/g) ?? [];
    expect(moves.length, house.lines.join("\n")).toBeLessThanOrEqual(3);
  });

  // The same class (the fixer, T5 r5 p1): the count's rise was told by the chassis's status line and the cage's own.
  it("F10: the Counting Man's count is told once a turn", () => {
    const deck = ["duck", "duck", "duck", "duck", "duck"].map((k) => ({ card: kindId(k as KindKey), upgraded: false }));
    const b0 = encounterState(pack, { caseId: fightId("boss"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: pack.content.economy.maxHp }, 1);
    const turn2 = told(b0, (k) => k.startsWith("endTurn:"));
    const said = turn2.lines.join("\n");
    expect(said, said).toMatch(/growing hits/);
    expect([/has growing hits/, /counts on/].filter((re) => re.test(said)).length, said).toBe(1);
  });

  it("F10: a burst's fall to half the nerve is not told as mending", () => {
    const s0 = packFight(["duck", "duck", "duck", "duck", "duck"]);
    const shortCage = edit(s0, (es, c) => {
      c.bars = 0;
      putIn(es, c, es.enc.enemies[0]!.uid);
    }, pack);
    const burst = told(shortCage, (k) => k === "endTurn:press");
    expect(burst.lines.filter((l) => /\bmends\b/.test(l))).toEqual([]);
    expect(burst.lines.join("\n"), "the fall is said as the nerve it gets back").toMatch(/gets back \d+ Fright to break, to \d+\./);
  });

  // F11 (LN255, the triage's pick; models a and d, first-timer-a and -b): Put Up Bars, Duck and Hello, Everybody! are
  // kept by kind, so the remover thins only the four Surprise!, the starter's one aimed scare. One copy of each kept kind
  // stays kept, so a calm is in every deck (LN153), Duck's halfway one since
  // 2026-12-21 (LN743), and the rest can go. The fixer's reading (T5 r5 p1): the shop
  // removes one card a visit, so every copy is offered while another of it stays, as each Surprise! is, and the last
  // copy never is.
  it("F11: the remover may take any copy of a kept kind but its last", () => {
    const s = newRun(pack, { seed: seed(1), difficulty: "regular" });
    const shop = (st: GameState) => ({ ...st, run: { ...st.run, gold: 999 }, screen: { screen: "fence", stock: { cards: [], relics: [], removalUsed: false, removalPrice: 0 } } }) as unknown as GameState;
    const out = (at: GameState) => fenceActions(pack, at).flatMap((a) => (a.t === "removeCard" ? [at.run.deck[a.card as never]!.card] : []));
    const at = shop(s);
    for (const k of ["put_up_bars", "duck"] as const) {
      const copies = STARTER.filter((x) => x === k).length;
      expect(copies, k).toBeGreaterThan(1);
      expect([k, out(at).filter((c) => c === kindId(k)).length]).toEqual([k, copies]);
    }
    expect(out(at).filter((c) => c === kindId("hello")).length, "one Hello, Everybody!: its last copy").toBe(0);
    const ducks = Object.values(s.run.deck).filter((c) => c.card === kindId("duck"));
    const deck = Object.fromEntries(Object.entries(s.run.deck).filter(([, c]) => c.uid !== ducks[0]!.uid));
    expect(out(shop({ ...s, run: { ...s.run, deck } } as GameState)).filter((c) => c === kindId("duck")).length, "the last Duck").toBe(0);
  });
});

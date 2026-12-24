// The number a count makes now, on a card's face (the cards round, 2026-12-22; mechanics/cage/now.ts): what the card in
// the hand says is what playing it then gives, for every card of the pack at both faces; it says no number off the hand,
// or where the count adds none to the amount printed. A card's Fright is held to its play in lands.test.ts.

import { describe, expect, it } from "vitest";
import type { CardDef, CardUid, EnemyUid, GameState, Op } from "../../../packages/core/src/index.ts";
import { cardTextAt, observe, partsNow, toExhausted } from "../../../packages/core/src/index.ts";
import { mayUse } from "../mechanics/cage/box.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KIND_KEYS, kindId } from "../mechanics/cage/cards.ts";
import type { AmountNow } from "../mechanics/cage/now.ts";
import { FRIGHTENS } from "../mechanics/cage/now.ts";
import { cagePort } from "../mechanics/cage/port.ts";
import { applyCardEv, frightOf, kitOf, pullOf } from "../mechanics/cage/rules.ts";
import { ruleCtx } from "../mechanics/cage/data.ts";
import { cageAmounts, cageCardText } from "../mechanics/cage/words.ts";
import { famOf } from "../mechanics/cage/ops/index.ts";
import { build } from "../mechanics/cage/ops/build.ts";
import { turn } from "../mechanics/cage/ops/turn.ts";
import { trophyId } from "../content/keys.ts";
import { PLAIN } from "../content/relics.ts";
import type { CageCardEv, CageState, TrophyKey } from "../mechanics/types.ts";
import { CAGE, TROPHY_KEYS } from "../mechanics/types.ts";
import { edit, fightOf, fixture, inHand, play, putIn, read, thingAt, toHand } from "./helpers/cage-fixture.ts";
import type { Entry } from "./helpers/cage-fixture.ts";

/** A fight with these cards in the hand, its cage as `set` makes it. */
function opening(key: string, deck: readonly Entry[], set: Parameters<typeof edit>[1] = () => undefined, trophies: readonly TrophyKey[] = []): GameState {
  return edit(fightOf(key, deck, { trophies }), (es, c) => {
    for (const uid of Object.keys(es.run.deck).map(Number) as CardUid[]) toHand(es, uid);
    set(es, c);
  });
}

/** A hand card's words as every screen reads them. */
function face(s: GameState, k: KindKey): string {
  const enc = observe(fixture, s).screen;
  if (enc.view !== "encounter") throw new Error("no fight");
  return enc.hand.find((c) => c.uid === inHand(s, k)[0])!.text;
}

describe("the number a count makes now is on the card's face", () => {
  it("Go Viral says the Hype it gives now, and playing it gives that", () => {
    const s = opening("eyes_alone", ["go_viral"], (_es, c) => void (c.hype = 6));
    expect(face(s, "go_viral")).toContain("Double your Hype (6 now).");
    const after = play(s, inHand(s, "go_viral")[0]!).state;
    expect((read(after).enc.mech![CAGE] as unknown as CageState).hype).toBe(12);
  });

  it("a count of none says 0 where nothing else is printed, and nothing beside a floor", () => {
    expect(face(opening("eyes_alone", ["go_viral"]), "go_viral")).toContain("Double your Hype (0 now).");
    expect(face(opening("eyes_alone", ["unboxing"]), "unboxing")).not.toContain("now)");
    expect(face(opening("eyes_alone", ["unboxing"], (_es, c) => void (c.hype = 2)), "unboxing")).toMatch(/for each Hype \(\d+ now\)\./);
  });

  // 2026-12-22: Double or Nothing's twice is in the number, and in what the card gives, from 10 Hype on.
  it("under Double or Nothing, Go Viral says and gives twice the Hype from 10 on, and its own under 10", () => {
    for (const [has, gives] of [[9, 9], [10, 20]] as const) {
      const s = opening("eyes_alone", ["go_viral"], (_es, c) => void (c.hype = has), ["double"]);
      expect(face(s, "go_viral")).toContain(`Double your Hype (${gives} now).`);
      const after = play(s, inHand(s, "go_viral")[0]!).state;
      expect((read(after).enc.mech![CAGE] as unknown as CageState).hype).toBe(has + gives);
    }
  });

  it("off the hand it says its rule alone: the deck's page and a card as printed", () => {
    const s = opening("eyes_alone", ["thumbnail"], (_es, c) => void (c.hype = 6));
    const deck = observe(fixture, s).run.deck.find((c) => c.card === kindId("thumbnail"))!;
    expect(deck.text).not.toContain("now)");
    expect(cardTextAt({ game: fixture, combat: null }, fixture.content.cards[kindId("thumbnail")]!, 0)).not.toContain("now)");
  });
});

describe("off the fight a card says what it prints", () => {
  // Regression (2026-12-24): on an offer and in the shop Lights Down Low read "Gain 2 Hype (2 now)" and Lean In Hard "Put
  // up 6 bars (6 now)": bars and Hype with no count were read there as a count.
  it.each([["no trophy", []], ...TROPHY_KEYS.map((k) => [k, [k]] as const), ["every trophy", TROPHY_KEYS]] as readonly (readonly [string, readonly TrophyKey[]])[])("with no number in brackets behind one it prints itself: %s", (_name, trophies) => {
    const es = read(opening("eyes_alone", ["surprise"], () => undefined, trophies)), held = trophies.map(trophyId);
    // Eleven shut in before this fight, for the one card that counts the run.
    const run = { ...es.run, mech: { ...es.run.mech, [CAGE]: { cells: [{ heads: 11, kinds: Array.from({ length: 11 }, () => "x"), classes: ["safe"], row: 1 }] } } } as unknown as typeof es.run;
    const twice: string[] = [], counts = new Set<string>();
    for (const k of KIND_KEYS)
      for (const tier of [0, 1])
        for (const fight of [null, es]) {
          const text = cageCardText(fixture, fixture.content.cards[kindId(k)]!, tier, held, { run, fight, inHand: null });
          for (const [, clause, n] of text?.matchAll(/([^.]*?)\((\d+)(?: and \d+)? now\)/g) ?? []) {
            counts.add(k);
            if (new RegExp(`(?<!\\d)${n}(?!\\d)`).test(clause!)) twice.push(`${k}${tier > 0 ? "+" : ""}: ${text}`);
          }
        }
    expect(twice).toEqual([]);
    expect([...counts]).toEqual(["tally_marks"]);
  });
});

/** A room where every count stands: a caged thing past its nerve, two loose, Hype, bars, noise, Block, a card used up, two drawn, the third turn with two cards played and four quiet ones, Creeped Out, a cell of A Hundred Days's. */
function rich(entry: Entry, trophies: readonly TrophyKey[] = []): GameState {
  return opening(
    "mixed",
    [entry, ...Array.from({ length: 30 }, () => "surprise" as const)],
    (es, c) => {
      const p = es.enc.piles;
      while (p.hand.length > 6) p.unseen.push(p.hand.pop()!.uid);
      p.exhausted.push(p.unseen.pop()!, p.unseen.pop()!);
      famOf(c, "giveaway").heard = 2;
      putIn(es, c, es.enc.enemies[2]!.uid, 9);
      c.hype = 7;
      c.bars = 11;
      c.noise = 8;
      c.drawn = 2;
      // 2026-12-22: a loud card before it (Encore).
      c.loudest = 6;
      Object.assign(famOf(c, "turn"), { turn: 3, plays: 2, quiet: 4 });
      es.enc.player.block = 9;
      // A card came before it this turn: its number is its own work, and Creeped Out has landed.
      es.enc.turnState.played = 1;
      for (const th of es.enc.enemies.slice(0, 2)) famOf(c, "dread").creep[`${th.uid}`] = { "-1": 4 };
      c.cells.push({ heads: 1, kinds: [es.enc.enemies[0]!.enemy], classes: ["safe"], row: 1, hundred: true });
    },
    trophies,
  );
}

const cageOf = (es: ReturnType<typeof read>): CageState => es.enc.mech![CAGE] as unknown as CageState;

const faceOps = (def: CardDef, tier: number): readonly Op[] => (def.type === "junk" ? [] : (tier > 0 ? def.upgraded : def.base).effect);

/** What a clause of a hand card gives, its operations played on the fight as its floor starts: how far each thing it can change moved. */
function given(s: GameState, uid: CardUid, a: AmountNow, aimed: boolean): number[] {
  const es = partsNow(read(s), uid)(a.floor ?? a.op);
  const effect = es.game.content.cards[s.run.deck[uid]!.card]!;
  if (effect.type === "junk") throw new Error("junk");
  const ops = (s.run.deck[uid]!.tier > 0 ? effect.upgraded : effect.base).effect;
  const target = aimed ? (es.enc.enemies[0]!.uid as number) : null;
  const port = cagePort(es, uid);
  const c = cageOf(es);
  const ctx = ruleCtx(es);
  // The card it may use up before it is used up (Bury the Tape).
  for (let k = mayUse(es); k > 0; k--) toExhausted(es, es.enc.piles.hand[0]!.uid);
  const now = () => [port.health(), c.bars, pullOf(c, port, ctx), c.hype, es.enc.player.block, es.enc.piles.hand.length, es.enc.enemies.length, frightOf(c, port.things()[0]!), famOf(c, "dread").creep[`${es.enc.enemies[0]!.uid}`]?.["-1"] ?? 0, Object.values(famOf(c, "dread").creep[`${es.enc.enemies[0]!.uid}`] ?? {}).reduce((x, y) => x + y, 0)];
  // Read with no target, the parts before it made no guest of the thing it is aimed at.
  for (const op of ops) if (aimed && op.op === "mech" && op.ev === "guest") applyCardEv(c, port, "guest", op.n as number, target, ctx);
  // The door is kept open before who waits behind it is counted (Foot in the Door).
  for (const op of ops) if (op.op === "mech" && op.ev === "ajar") applyCardEv(c, port, "ajar", op.n as number, target, ctx);
  const before = now();
  for (const i of [a.floor, a.op]) {
    if (i === null) continue;
    const op = ops[i]!;
    if (op.op === "block") es.enc.player.block += op.amount as number;
    else if (op.op === "mech") applyCardEv(c, port, op.ev as CageCardEv, op.n as number, target, ctx);
  }
  // What the clause pays after the card, a calm's cards and bars, is paid as the card is done.
  if (c.calming !== undefined) applyCardEv(c, port, "loud", 0, null, ctx);
  // And what waits for the turn's end (Wait For It), as it ends.
  turn.at.turnEnd!({ s: c, port, ctx, kit: kitOf(c, port, ctx), payload: "press" });
  // And what those who waited put up, as the next turn starts.
  if (c.fam?.build?.ajar === true) build.at.turnStart!({ s: c, port, ctx, kit: kitOf(c, port, ctx), turn: es.enc.turn + 1 });
  return now().map((x, i) => Math.abs(x - before[i]!));
}

describe("every card's number is what playing it gives", () => {
  const said = new Set<string>();
  for (const trophies of [[], ["second_camera", "must_go"], ["confetti"], ["clicker"]] as readonly (readonly TrophyKey[])[])
    for (const k of KIND_KEYS)
      for (const tier of [0, 1]) {
        const s = rich([k, tier], trophies);
        const uid = inHand(s, k)[0]!;
        const def = fixture.content.cards[kindId(k)]!;
        const counts = ({ op, was }: AmountNow): boolean => was === undefined && !((o) => o?.op === "mech" && FRIGHTENS.has(o.ev))(faceOps(def, tier)[op]);
        const amounts = cageAmounts(read(s), uid).filter(counts);
        for (const a of amounts) {
          said.add(k);
          it(`${def.name}${tier > 0 ? "+" : ""}${trophies.length > 0 ? ` under ${trophies.join(" and ")}` : ""}: ${a.n}`, () => {
            // Lean on It's two counts are said together: "(3 and 3 now)".
            expect(face(s, k)).toMatch(new RegExp(`\\((\\d+ and )?${a.n}( and \\d+)? now\\)`));
            // Stage Dive's number is what it would do to a thing that can take it: its nerve is the most the target takes.
            const target = read(s).enc.enemies[0]!;
            const capped = def.type === "attack" && faceOps(def, tier).some((o) => o.op === "mech" && o.ev === "stopAtNerve");
            // What runs in under Confetti Cannon frightens the rest a little more: the trophy's own, and no card's number.
            const n = capped ? Math.min(a.n, target.hp) : a.n, moved = given(s, uid, a, def.type === "attack");
            expect(trophies.includes("confetti") ? moved.flatMap((x) => [x, x - PLAIN.confetti.fright]) : moved).toContain(n);
          });
        }
      }
  it("the cards that read Hype, noise, heads, panic and this turn all say one", () => {
    expect([...said]).toEqual(expect.arrayContaining(["lean_on_it", "wait_for_it", "cold_spot", "wall_of_sound", "head_count", "reaction_shot", "go_viral", "turn_it_up"]));
  });
});

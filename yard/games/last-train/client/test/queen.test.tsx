// The Riverboat Queen on the page: at each notch of the lever her sign shows the damage dealt towards her bet and her bet, lit
// where that notch meets it, and the hit beside it only where one lands; what it says of the next bet is the next bet; from two
// thirds of her health on it is another sign, with the Block that stands; her chips are those of the bet that stands, on an earlier page
// too; and a bet is seen settled: met, her chips go over onto her and her health after them, and not met, they go with her blow;
// and called off, they go back over onto her deck and one of the other kind is set down.

import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { flat } from "../../../../packages/sim/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { HARD } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import { card, fight } from "../../content/keys.ts";
import type { CardKey } from "../../content/keys.ts";
import { changesAt } from "../../mechanics/train/foe-words/bets.ts";
import { at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { shownAhead } from "../ahead.tsx";
import { cues } from "../beats.tsx";
import { client } from "../index.tsx";
import type { Pots } from "../rail/pot.ts";
import { sceneOf } from "../scene.tsx";
import { aspectOf } from "../art.tsx";
import { barMarkOf, endsOf, enemyPlate } from "../table.tsx";
import type { Lever, LtState, Model, Shape } from "../shape.tsx";
import { FIG } from "../shape.tsx";
import { boxAt } from "./page-at.tsx";

const DESK = boxAt({ w: 1728, h: 934 }, "desk");
const KEY = { end: "endTurn", highball: "highball", wide: "wide" } as const;
const { hp: HP, data: { bets } } = HARD.riverboat_queen;
const { first: BET, step: STEP } = bets!;
const HER = FIG.foe(1);

/** The health she changes her game at. */
const THERE = changesAt(HP);

/** Her fight on Hard with `cars` cards of a kind coupled, and this much damage dealt her in the turn; `from`: the health she had before that, where it is not all of it; and Daisy's Block. */
function river(cars: number, dealt = 0, kind: CardKey = "headbutt", { from = HP, block = 0 }: { readonly from?: number; readonly block?: number } = {}): LtState {
  const s = fightStart(game, { caseId: fight("a1_queen"), deck: Array.from({ length: 24 }, () => ({ card: card(kind), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty: "hard" });
  const inner = edit(s, (es, t) => {
    const on = es.enc.piles.unseen.splice(0, cars);
    es.enc.piles.exhausted.push(...on);
    t.cars = Object.fromEntries(on.map((uid, i) => [at(i + 1), uid]));
    t.order = [...on];
    es.enc.enemies[0]!.hp = from - dealt;
    t.fight.notes["betMark:1"] = from;
    es.enc.player.block = block;
  }, game);
  return { inner, seam: [] };
}
function modelOf(s: LtState): Model {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  return store.getSnapshot().model as Model;
}
const encounter = (m: Model) => {
  const { screen } = m.obs!.inner;
  if (screen.view !== "encounter") throw new Error("no fight");
  return screen;
};
/** The signs over her with the pointer on a notch. */
function signsAt(s: LtState, notch: Lever) {
  const m = modelOf(s);
  const screen = encounter(m);
  const said = shownAhead(m, { on: "lever", notch, turn: screen.turn }, null);
  return enemyPlate(screen.enemies[0]!, null, false, [], said, null, m.obs!.fight!.train.bets).intent!.chips;
}
const step = (s: LtState, key: string) => {
  const r = client.engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r;
};
const betOn = (s: LtState) => modelOf(s).obs!.fight!.train.bets[0]!;

describe("the Riverboat Queen's signs", () => {
  it("say at each notch of the lever how much of her bet there is, the hit that lands and the bet that comes next, in both her games", () => {
    const seen = { bet: 0, "bet-block": 0, met: 0, missed: 0 };
    const near = { from: THERE + 7 };
    for (const [cars, dealt, more] of [[0, 0], [3, 0], [4, BET - 8], [2, BET - 1], [0, BET], [5, 0], [2, 2, near], [2, 2, { ...near, block: BET + STEP }], [1, 2, { ...near, block: 4 }], [3, 6, near]] as const) {
      const s = river(cars, dealt, "headbutt", more);
      for (const notch of ["end", "highball", "wide"] as const) {
        const key = endsOf(modelOf(s).legal)[KEY[notch]];
        if (key === null) continue;
        const signs = signsAt(s, notch);
        const { log, state } = step(s, key);
        const events = flat(log as never) as readonly GameEvent[];
        const blow = events.some((e) => e.e === "hit" && e.target.unit === "player");
        const [bet, hit] = [signs.find((c) => c.glyph.startsWith("bet"))!, signs.find((c) => c.glyph === "hit")];
        const next = betOn(state);
        const where = `${cars} carriages, ${dealt} dealt, ${JSON.stringify(more ?? {})}, ${notch}`;
        const off = events.some((e) => e.e === "mech" && e.ev === "newGame") && bet.glyph === "bet-block";
        seen[bet.glyph as "bet" | "bet-block"]++;
        // Called off as the turn ends, she hits nobody, and the bet she makes in its place stands alone: it is the one that lies there next turn.
        if (off) {
          expect([bet.of, bet.n, hit, blow, next.on, next.n], where).toEqual([undefined, BET + STEP, undefined, false, "block", BET + STEP]);
          expect(bet.tip, where).toBe(`This turn brings her to two thirds of her health, so her bet of ${BET} is off and she doesn't hit you.\nNext turn she bets ${next.n} on your Block instead.`);
          continue;
        }
        expect([bet.of, hit?.n ?? null], where).toEqual([BET, blow ? BET : null]);
        expect(bet.n! >= BET, where).toBe(!blow);
        expect(bet.tip, where).toContain(`bets ${next.n}${next.on === "block" ? " on your Block" : ""} next`);
        seen[blow ? "missed" : "met"]++;
      }
    }
    expect(Math.min(...Object.values(seen))).toBeGreaterThan(3);
  });

  // Regression (three readers who knew nothing of her, 2026-12-24): said only where it could come before the bet was met, it
  // was not said to the one whose bet was met first, and a bet on Block lay there without a word.
  it("say on every bet on damage where she changes her game and what she bets on from there, and how much more damage that takes where it comes before the bet is met", () => {
    const says = (from: number, dealt: number) => signsAt(river(0, dealt, "headbutt", { from }), "end").find((c) => c.glyph === "bet")!.tip!.split("\n").at(-1);
    expect(says(THERE + 7, 2)).toBe(`5 more damage brings her to two thirds of her health, and she bets ${BET + STEP} on your Block instead.`);
    expect(new Set([says(HP, 0), says(HP, BET), says(THERE + BET, 0), says(THERE + BET + 1, BET)])).toEqual(new Set(["Once she is down to two thirds of her health, she bets on your Block instead."]));
  });

  // Regression (a stranger's look, 2026-12-24): what the train dealt after her move met her new bet and took her past the
  // place at once. The bet still stood, and her box said what she would do "once she is down to" where she was already.
  it("say of a bet met that has taken her there that it is her last on damage, and the next one is on Block", () => {
    // Six carriages deal 12 as the next turn starts: all of the bet she has just made, and the last of it brings her there.
    const before = river(6, 0, "headbutt", { from: THERE + 12 });
    const s = step(before, endsOf(modelOf(before).legal).endTurn!).state;
    expect(betOn(s)).toMatchObject({ on: "damage", n: BET + STEP, count: 12, turns: 0 });
    const [bet, ...more] = signsAt(s, "end");
    expect([bet!.glyph, more, bet!.tip!.split("\n").at(-1)]).toEqual(["bet", [], "At two thirds of her health she bets on your Block, so this is her last bet on your damage."]);
    expect(bet!.tip).toContain(`bets ${BET + 2 * STEP} on your Block next`);
    expect(betOn(step(s, endsOf(modelOf(s).legal).endTurn!).state)).toMatchObject({ on: "block", n: BET + 2 * STEP });
  });

  // Regression (a stranger's look, 2026-12-24): she has one move in her order, so her plate said "It does the same every
  // turn: Double or Nothing.", under the mark on that same bar that says she changes.
  it("are beside a plate that says what she bets on each turn, and where that changes for as long as it will", () => {
    const plate = (s: LtState) => { const m = modelOf(s); return enemyPlate(encounter(m).enemies[0]!, null, false, [], m.obs!.fight!.end, null, m.obs!.fight!.train.bets).tip!.split("\n").at(-1); };
    expect(plate(river(0))).toBe("Each turn she bets on your damage. Once she is down to two thirds of her health, she bets on your Block instead.");
    const paid = river(0, BET, "headbutt", { from: THERE + BET });
    expect(plate(paid)).toBe("Each turn she bets on your damage. At two thirds of her health she bets on your Block, so this is her last bet on your damage.");
    expect(plate(step(paid, endsOf(modelOf(paid).legal).endTurn!).state)).toBe("Each turn she bets on your Block.");
  });

  it("stand on her bar at two thirds for as long as she bets on damage", () => {
    const at = (s: LtState) => { const m = modelOf(s), e = encounter(m).enemies[0]!; return barMarkOf(m.obs!.fight!.foes[String(e.enemy)], e.maxHp, m.view, m.obs!.fight!.train.bets[0]); };
    expect(at(river(0))).toMatchObject({ hp: THERE, glyph: "bet-block", n: null });
    const s = river(0, 1, "headbutt", { from: THERE + 2 });
    expect([betOn(step(s, endsOf(modelOf(s).legal).endTurn!).state).on]).toEqual(["damage"]);
    const paid = river(0, BET, "headbutt", { from: THERE + BET });
    expect(at(step(paid, endsOf(modelOf(paid).legal).endTurn!).state)).toBeNull();
  });
});

describe("her chips", () => {
  const potOf = (m: Model): Pots => JSON.parse((sceneOf(m, DESK, aspectOf)!.scenery as { readonly pot?: string }).pot!) as Pots;
  it("are one at a start and twice as many for each bet met, and back to one", () => {
    let s = river(0);
    const chips = [potOf(modelOf(s))[HER]!.chips];
    for (const met of [true, true, false]) {
      const { n } = betOn(s);
      const dealt = { ...s, inner: edit(s.inner, (es) => void (es.enc.enemies[0]!.hp -= met ? n : 0), game) };
      s = step(dealt, endsOf(modelOf(dealt).legal).endTurn!).state;
      chips.push(potOf(modelOf(s))[HER]!.chips);
    }
    expect(chips).toEqual([1, 2, 4, 1]);
  });
});

/** What the page plays as `key` is pressed, each beat with when; what it is told of her words and her fall; and the bets on her rake, as they come. */
function played(s: LtState, key: string) {
  const { engine } = client;
  const [before, r] = [engine.observe(s), step(s, key)];
  const after = engine.observe(r.state);
  const shown = engine.shown(r.log, before, after);
  const { cues: laid } = layoutReplay<Shape>(engine.present(s), { shown, panels: [] }, { engine, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal");
  const told = (flat(shown as never) as readonly { readonly e: string; readonly text?: string }[]).filter((e) => e.e === "words" || e.e === "defeated").map((e) => e.text ?? e.e);
  const lots = laid.map((c) => c.view.bets[0]).filter((b, i, all) => b !== undefined && b.nth !== all[i - 1]?.nth).map((b) => `${b!.on} ${b!.chips}`);
  expect(engine.differ(laid.at(-1)!.view, engine.present(r.state))).toBeNull();
  return { beats: laid.flatMap((c) => c.beats.map((b) => ({ at: c.at, b }))), told, lots };
}
const pays = (x: { readonly b: { readonly beat: string } }): boolean => x.b.beat === "scenery" && (x.b as unknown as { readonly cue: string }).cue === "pays";

describe("a bet settled, played", () => {
  it("met: her chips go over onto her, and when they land she has lost as much, with no blow on the train", () => {
    const s = river(0, BET);
    const { beats } = played(s, endsOf(modelOf(s).legal).endTurn!);
    const [goes, hit] = [beats.find(pays)!, beats.find(({ b }) => b.beat === "hit" && b.who === HER)!];
    expect(hit.b).toMatchObject({ amount: BET, blocked: false });
    expect(hit.at - goes.at).toBeGreaterThanOrEqual((goes.b as { readonly ms: number }).ms);
    expect(beats.filter(({ b }) => b.beat === "attack" && b.who === HER)).toEqual([]);
  });

  it("not met: she strikes, and nothing of hers falls on her", () => {
    const s = river(0);
    const { beats } = played(s, endsOf(modelOf(s).legal).endTurn!);
    expect(beats.filter(pays)).toEqual([]);
    expect(beats.filter(({ b }) => b.beat === "attack" && b.who === HER)).toHaveLength(1);
    expect(beats.find(({ b }) => b.beat === "hit" && b.who !== HER)!.b).toMatchObject({ amount: BET });
  });

  it("called off at two thirds of her health: her chips go back over onto her deck while she laughs, one of the other kind is set down, and it lies there as the next turn starts, whatever Block there was", () => {
    const off = (x: { readonly b: { readonly beat: string } }): boolean => x.b.beat === "scenery" && (x.b as unknown as { readonly cue: string }).cue === "newGame";
    for (const block of [0, BET + STEP]) {
      const s = river(3, 2, "headbutt", { from: THERE + 7, block });
      const { beats, lots } = played(s, endsOf(modelOf(s).legal).highball!);
      const [goes, laughs] = [beats.find(off)!, beats.find(({ b }) => b.beat === "pose" && b.who === HER && b.pose === "attack")!];
      expect(beats.filter(off)).toHaveLength(1);
      expect(laughs.at).toBe(goes.at);
      // The rest of the turn waits for her.
      const next = beats.find(({ at: when, b }) => when > goes.at && b.beat === "attack")!;
      expect(next.at - goes.at).toBeGreaterThanOrEqual((goes.b as { readonly ms: number }).ms);
      expect(lots).toEqual(["damage 1", "block 1"]);
      // She has done her part of the turn: no chips go over, and no blow comes.
      expect([beats.filter(pays), beats.filter(({ b }) => b.beat === "attack" && b.who === HER)]).toEqual([[], []]);
    }
  });

  // Regression (a stranger's film, 2026-12-24): she hung there for 2 s, her hat and her cards in the air, until her line had been read.
  it("her last: she says what she says and goes down under it, within a second of the blow, by a bet she can't pay or by a carriage", () => {
    // `left`: the health she has once `dealt` was dealt her.
    const at1 = (cars: number, dealt: number, left: number): LtState => ({ inner: edit(river(cars).inner, (es, t) => {
      es.enc.enemies[0]!.hp = left;
      t.fight.notes["betMark:1"] = left + dealt;
    }, game), seam: [] });
    for (const s of [at1(0, BET, BET), at1(1, 0, 1)]) {
      const { beats, told } = played(s, endsOf(modelOf(s).legal)[betOn(s).last ? "endTurn" : "highball"]!);
      // 2026-12-24: her last line, as given.
      expect(told).toEqual(["I'm broke.", "defeated"]);
      const falls = beats.find(({ b }) => b.beat === "defeat")!;
      const blow = beats.filter(({ at: when, b }) => when < falls.at && b.beat === "hit" && b.who === HER).at(-1)!;
      expect(falls.at - blow.at).toBeGreaterThan(400);
      expect(falls.at - blow.at).toBeLessThan(1000);
    }
    expect(HP).toBeGreaterThan(BET);
  });
});

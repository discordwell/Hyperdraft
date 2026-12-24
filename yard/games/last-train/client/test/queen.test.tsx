// The Riverboat Queen on the page: at each notch of the lever her sign shows the damage dealt towards her bet and her bet, lit
// where that notch meets it, and the hit beside it only where one lands; what it says of the next bet is the next bet; her chips
// are those of the bet that stands, on an earlier page too; and a bet is seen settled: met, her chips go over onto her and her
// health after them, and not met, they go with her blow.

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
import { at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { shownAhead } from "../ahead.tsx";
import { cues } from "../beats.tsx";
import { client } from "../index.tsx";
import type { Pots } from "../rail/pot.ts";
import { sceneOf } from "../scene.tsx";
import { aspectOf } from "../art.tsx";
import { endsOf, enemyPlate } from "../table.tsx";
import type { Lever, LtState, Model, Shape } from "../shape.tsx";
import { FIG } from "../shape.tsx";
import { boxAt } from "./page-at.tsx";

const DESK = boxAt({ w: 1728, h: 934 }, "desk");
const KEY = { end: "endTurn", highball: "highball", wide: "wide" } as const;
const { hp: HP, data: { bets } } = HARD.riverboat_queen;
const { first: BET, step: STEP } = bets!;
const HER = FIG.foe(1);

/** Her fight on Hard with `cars` cards of a kind coupled, and this much damage dealt her in the turn. */
function river(cars: number, dealt = 0, kind: CardKey = "headbutt"): LtState {
  const s = fightStart(game, { caseId: fight("a1_queen"), deck: Array.from({ length: 24 }, () => ({ card: card(kind), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty: "hard" });
  const inner = edit(s, (es, t) => {
    const on = es.enc.piles.unseen.splice(0, cars);
    es.enc.piles.exhausted.push(...on);
    t.cars = Object.fromEntries(on.map((uid, i) => [at(i + 1), uid]));
    t.order = [...on];
    es.enc.enemies[0]!.hp -= dealt;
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
  it("say at each notch of the lever what is dealt towards her bet, the hit that lands and the bet that comes next", () => {
    const seen = { met: 0, missed: 0 };
    for (const [cars, dealt] of [[0, 0], [3, 0], [4, BET - 8], [2, BET - 1], [0, BET], [5, 0]] as const) {
      const s = river(cars, dealt);
      for (const notch of ["end", "highball", "wide"] as const) {
        const key = endsOf(modelOf(s).legal)[KEY[notch]];
        if (key === null) continue;
        const signs = signsAt(s, notch);
        const { log, state } = step(s, key);
        const events = flat(log as never) as readonly GameEvent[];
        const lands = events.flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
        const [bet, hit] = [signs.find((c) => c.glyph === "bet")!, signs.find((c) => c.glyph === "hit")];
        const where = `${cars} carriages, ${dealt} dealt, ${notch}`;
        expect([bet.of, hit === undefined ? [] : [hit.n]], where).toEqual([BET, lands]);
        expect(bet.n! >= BET, where).toBe(lands.length === 0);
        const next = betOn(state).n;
        expect(next, where).toBe(lands.length === 0 ? 2 * BET : BET + STEP);
        expect(bet.tip, where).toContain(`bets ${next} next`);
        seen[lands.length === 0 ? "met" : "missed"]++;
      }
    }
    expect(Math.min(seen.met, seen.missed)).toBeGreaterThan(3);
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

/** What the page plays as `key` is pressed, each beat with when; and what it is told of her words and her fall. */
function played(s: LtState, key: string) {
  const { engine } = client;
  const [before, r] = [engine.observe(s), step(s, key)];
  const after = engine.observe(r.state);
  const shown = engine.shown(r.log, before, after);
  const { cues: laid } = layoutReplay<Shape>(engine.present(s), { shown, panels: [] }, { engine, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal");
  const told = (flat(shown as never) as readonly { readonly e: string; readonly text?: string }[]).filter((e) => e.e === "words" || e.e === "defeated").map((e) => e.text ?? e.e);
  return { beats: laid.flatMap((c) => c.beats.map((b) => ({ at: c.at, b }))), told };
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

  it("her last: she says what she says to its end, by a bet she can't pay or by a carriage, and then she falls", () => {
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
      const says = beats.filter(({ at: when, b }) => when < falls.at && b.beat === "hold").at(-1)!;
      expect(falls.at - says.at).toBeGreaterThanOrEqual((says.b as { readonly ms: number }).ms);
      expect((says.b as { readonly ms: number }).ms).toBeGreaterThan(1200);
    }
    expect(HP).toBeGreaterThan(BET);
  });
});

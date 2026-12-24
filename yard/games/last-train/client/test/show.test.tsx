// Doctor Sulfur on the page: he comes down the road in his wagon; his signs say what lands, with none, some and all of his
// bottles drunk, and each bottle what it gives; one flies out of his hand into hers; he bows for one she drinks, and throws
// his head back for those she leaves; and the page stands through the turn that hands her a new one.

import { describe, expect, it } from "vitest";
import type { CardUid, GameEvent } from "../../../../packages/core/src/index.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { flat } from "../../../../packages/sim/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { HARD } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import { BOTTLES, HIRED, bottle, card, fight } from "../../content/keys.ts";
import { fightStart } from "../../players/record.ts";
import { idleOf, shownAhead } from "../ahead.tsx";
import { comingOf } from "../arrival.ts";
import { stage } from "../art.tsx";
import { cues } from "../beats.tsx";
import { givesOf } from "../gives.ts";
import { client } from "../index.tsx";
import type { LtState, Model, Shape } from "../shape.tsx";
import { FIG, ZONE, keptDeck } from "../shape.tsx";
import { endsOf, enemyPlate } from "../table.tsx";

const { cycle, data } = HARD.medicine_show;
const BY_TURN = data.bottles!;
/** The first turn he hands out one of each. */
const BOTH = BY_TURN.findIndex((b) => b.length === 2) + 1;
const STRONG = cycle[0]!.does.flatMap((d) => ("hit" in d ? [d.hit] : []))[0]!;
const HIM = FIG.foe(1);

const opens = (): LtState => ({ inner: fightStart(game, { caseId: fight("a1_show"), deck: Array.from({ length: 20 }, () => ({ card: card("brace"), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty: "hard" }), seam: [] });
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
const step = (s: LtState, key: string) => {
  const r = client.engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r;
};
const ends = (s: LtState): string => endsOf(modelOf(s).legal).endTurn!;
/** The bottles in her hand, and his fight on its `turn`th turn with nothing drunk before. */
const bottles = (s: LtState): readonly CardUid[] => encounter(modelOf(s)).hand.filter((h) => String(h.card) in BOTTLES).map((h) => h.uid);
const onTurn = (turn: number): LtState => Array.from({ length: turn - 1 }).reduce<LtState>((s) => step(s, ends(s)).state, opens());
const drinks = (s: LtState, n: number): LtState => bottles(s).slice(0, n).reduce((x, uid) => step(x, `play:${uid}`).state, s);

/** What the page plays as `key` is pressed: every beat, in order. */
function played(s: LtState, key: string) {
  const { engine } = client;
  const [before, r] = [engine.observe(s), step(s, key)];
  const after = engine.observe(r.state);
  const { cues: laid } = layoutReplay<Shape>(engine.present(s), { shown: engine.shown(r.log, before, after), panels: [] }, { engine, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal");
  expect(engine.differ(laid.at(-1)!.view, engine.present(r.state))).toBeNull();
  return { beats: laid.flatMap((c) => c.beats.map((b) => ("b" in b ? (b as { readonly b: Record<string, unknown> }).b : (b as unknown as Record<string, unknown>)))), state: r.state };
}

describe("Doctor Sulfur on the page", () => {
  it("comes down the road in his wagon", () => {
    const { case: it, enemies } = encounter(modelOf(opens()));
    expect(comingOf({ case: it, enemies }, { motion: "full", speed: "normal" }, false)?.how).toBe("wagon");
  });

  it("says by his signs how often he does his act and what Strength he gets, with none, some and all drunk", () => {
    for (const turn of [1, 4, 7]) {
      const s = onTurn(turn), had = bottles(s).length;
      expect(had, `turn ${turn}`).toBe(BY_TURN[Math.min(BY_TURN.length, turn) - 1]!.length);
      for (let n = 0; n <= had; n++) {
        const now = drinks(s, n), m = modelOf(now), screen = encounter(m);
        const chips = enemyPlate(screen.enemies[0]!, null, false, [], shownAhead(m, { on: "lever", notch: "end", turn: screen.turn }, null), null, m.obs!.fight!.train.bets).intent!.chips;
        const [hit, bottle] = [chips.find((c) => c.glyph === "hit")!, chips.find((c) => c.glyph === "bottle")!];
        const { log } = step(now, ends(now));
        const landed = (flat(log as never) as readonly GameEvent[]).filter((e) => e.e === "hit" && e.target.unit === "player");
        expect([landed.length, hit.times ?? 1, bottle.n, bottle.idle === true], `turn ${turn}, ${n} drunk`).toEqual([1 + n, 1 + n, had - n, n === had]);
        expect(hit.n).toBeGreaterThanOrEqual(STRONG);
      }
    }
  });

  it("shows on each bottle in the hand what it gives, as an icon and its number", () => {
    const s = onTurn(BOTH);
    const shown = encounter(modelOf(s)).hand.filter((h) => bottles(s).includes(h.uid)).map((h) => givesOf(h.text)[0].signs);
    expect(shown).toEqual([[{ glyph: "energy", text: String(BOTTLES.horsepower.played[0][0].n) }], [{ glyph: "draw", text: String(BOTTLES.eye_opener.played[0][0].n) }]]);
  });

  it("hands a bottle over out of his own hand, bows for one she drinks, and drinks what she leaves", () => {
    const s = opens(), [first] = bottles(s);
    const drunk = played(s, `play:${first}`);
    expect(drunk.beats.filter((b) => b["beat"] === "scenery" && b["cue"] === "bows")).toMatchObject([{ who: HIM }]);
    const leaves = played(s, ends(s)), [next] = bottles(leaves.state);
    expect(leaves.beats.filter((b) => b["beat"] === "pose" && b["pose"] === "drink")).toMatchObject([{ who: HIM }]);
    expect(stage.poses("enemy/medicine_show")).toContain("drink");
    expect(leaves.beats.filter((b) => b["beat"] === "card" && b["uid"] === next)).toMatchObject([{ from: ZONE.foe(1) }]);
    expect(played(drunk.state, ends(drunk.state)).beats.some((b) => b["pose"] === "drink")).toBe(false);
  });

  // Regression (a stranger's look, 2026-12-24): what she left was gone from the hand before anybody moved, and 1.2 s later he
  // drank out of the bottle he always holds.
  it("takes what she leaves out of her hand once his act is over, one after another, and only then drinks", () => {
    const s = onTurn(BOTH), left = bottles(s);
    const { beats } = played(s, ends(s));
    const nth = (is: (b: Record<string, unknown>) => boolean): number[] => beats.flatMap((b, i) => (is(b) ? [i] : []));
    const taken = nth((b) => b["beat"] === "card" && b["to"] === ZONE.foe(1));
    expect(taken.map((i) => beats[i])).toMatchObject(left.map((uid) => ({ uid, from: ZONE.hand })));
    expect(nth((b) => b["beat"] === "card" && left.includes(b["uid"] as CardUid))).toEqual(taken);
    expect(taken[0]!).toBeGreaterThan(nth((b) => b["beat"] === "hit").at(-1)!);
    expect(taken.at(-1)!).toBeLessThan(nth((b) => b["pose"] === "drink")[0]!);
  });

  // Regression (a stranger's look, 2026-12-24): the Strong Man and the Juggler both hit a green bottle with a mallet, and the
  // Miracle Cure was no more than its number.
  it("does each of his acts another way: a weight, bottles kept in the air, and his organ", () => {
    const scenery = (turn: number, drunk = 0): string[] => {
      const s = drinks(onTurn(turn), drunk);
      return played(s, ends(s)).beats.filter((b) => b["beat"] === "scenery" && b["who"] === HIM).map((b) => `${String(b["cue"]).replace(/:\d+/, "")}${b["cue"] === "cures" || b["cue"] === "juggles" ? ` ${b["n"]}` : ""}`);
    };
    // His mallet is the Strong Man's: the shell puts him in the picture with it for every blow his attack owes.
    const owed = (turn: number): unknown[] => ((s) => played(s, ends(s)).beats.flatMap((b) => (b["beat"] === "attack" && b["who"] === HIM ? [b["hits"]] : [])))(onTurn(turn));
    expect([owed(1), owed(2)]).toEqual([[1], [0]]);
    const [weight, juggled] = [scenery(1), scenery(2)];
    expect(weight.filter((c) => c.endsWith(":weight"))).toHaveLength(1);
    expect(juggled.filter((c) => c === "juggles 3" || c.endsWith(":juggles"))).toEqual(["juggles 3", "drives:juggles", "throws:juggles", "throws:juggles"]);
    expect([scenery(3), scenery(3, 1)].map((cs) => cs.filter((c) => c.startsWith("cures")))).toEqual([["cures 1"], ["cures 2"]]);
  });

  // Regression (a stranger's look, 2026-12-24): the deck's number said 27 for a deck of 18, with every bottle he had handed out.
  it("counts no bottle and no hired hand as a card of her deck", () => {
    const { run } = modelOf(onTurn(BOTH)).obs!.inner;
    expect(run.deck.length).toBeGreaterThan(20);
    expect(keptDeck(run.deck)).toHaveLength(20);
    const [one] = run.deck;
    expect(keptDeck([one!, { ...one!, card: card(HIRED) }, { ...one!, card: bottle("eye_opener") }])).toEqual([one]);
  });

  // Regression (played, 2026-12-24): as his second turn began the page had the new bottle in the hand and the fight that ended
  // behind it, asked that fight why the card would do nothing, and stopped.
  it("has nothing to say yet of a bottle the fight it shows was never handed", () => {
    const s = opens(), [next] = bottles(step(s, ends(s)).state);
    expect(idleOf(modelOf(s).obs!.fight, next as unknown as number)).toBeNull();
  });
});

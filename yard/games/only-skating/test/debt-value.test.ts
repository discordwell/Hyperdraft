// The debt's worth at a search's leaf, and its cards' and parts' (unit debt-hub; mechanics/debt/value.ts; synthesis
// 9.2): a debt owed priced by what it will cost her, by the weighing's own terms, at `runWorth`.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { cardId, relicId } from "../../../packages/core/src/index.ts";
import { PART_KEYS, STARTER } from "../content/keys.ts";
import { SIGN_HERE_DEF } from "../mechanics/debt/fight.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { debtCardWorth, debtRelicWorth, debtValue } from "../mechanics/debt/value.ts";
import { bailiffHit } from "../mechanics/debt/weigh.ts";
import type { DebtRun, DebtState } from "../mechanics/types.ts";
import { DEBT } from "../mechanics/types.ts";
import { debtIn, edit, fightOf, read } from "./helpers/fight.ts";
import { FX, fixture, withContent, withTuning } from "./helpers/fixture.ts";

const SPIN = [...STARTER, "five_forty", "five_forty", "three_sixty", "three_sixty", "nine_hundred", "frontside_180", "kick_turn", "carve"];

/** The Carver's Frenzy owed from Act 1's stash. */
const owingFrenzy = (r: DebtRun): DebtRun => ({ ...r, blessings: [{ id: "frenzy", god: "spin", act: 1, debt: 1, awake: false }], owed: [{ id: 1, god: "spin", blessing: "frenzy", act: 1, from: "stash" }], nextId: 2 });

/** A fight of the fixture with the debt's run state set, and its value. */
const fight = (game: Game, debt?: (r: DebtRun) => DebtRun, deck: readonly string[] = SPIN): GameState => fightOf(game, FX.rail, deck, debt === undefined ? {} : { debt: (r) => debt(r) });
const valueOf = (game: Game, s: GameState, runWorth = 1): number => debtValue(read(game, s), debtIn(game, s), runWorth);
/** The fight's debt state changed (a planted state). */
const plant = (game: Game, s: GameState, change: (d: DebtState) => void): GameState => edit(game, s, (es) => change(es.enc.mech![DEBT] as unknown as DebtState));

describe("the debt's value at the leaf", () => {
  it("reads its state and writes nothing, and is a finite number", () => {
    const s = fight(fixture, owingFrenzy);
    const before = JSON.stringify(s);
    const v = valueOf(fixture, s);
    expect(Number.isFinite(v)).toBe(true);
    expect(JSON.stringify(s)).toBe(before);
    expect(valueOf(fixture, fight(fixture))).toBe(0);
  });

  it("prices a debt owed below owing nothing, and two below one", () => {
    const none = valueOf(fixture, fight(fixture));
    const one = valueOf(fixture, fight(fixture, owingFrenzy));
    const two = valueOf(
      fixture,
      fight(fixture, (r) => {
        const o = owingFrenzy(r);
        return { ...o, blessings: [...o.blessings, { id: "callus", god: "grind", act: 1, debt: 2, awake: false }], owed: [...o.owed, { id: 2, god: "grind", blessing: "callus", act: 1, from: "stash" }], nextId: 3 };
      }),
    );
    expect(one).toBeLessThan(none);
    expect(two).toBeLessThan(one);
  });

  it("a landing that lets a debt go raises the value, its debt gone and its blessing awake for good", () => {
    const owing = fight(fixture, owingFrenzy);
    const paid = plant(fixture, owing, (d) => {
      d.owed = [];
      d.letGo = [1];
      d.blessings = d.blessings.map((b) => ({ ...b, awake: true }));
    });
    expect(valueOf(fixture, paid)).toBeGreaterThan(valueOf(fixture, owing));
    expect(valueOf(fixture, paid)).toBeGreaterThan(0);
  });

  it("prices a debt the deck cannot pay far below one it can: what the debt will cost her", () => {
    const starter = valueOf(fixture, fight(fixture, owingFrenzy, STARTER));
    const spin = valueOf(fixture, fight(fixture, owingFrenzy, SPIN));
    expect(starter).toBeLessThan(spin);
  });

  it("codex: a blessing held works at once and is priced as hers", () => {
    const codex = withTuning({ bargain: "codex" }, fixture, { bargain: "codex" });
    const held = fight(codex, (r) => ({ ...owingFrenzy(r), blessings: [{ id: "frenzy", god: "spin", act: 1, debt: 1, awake: true }] }));
    expect(valueOf(codex, held)).toBeGreaterThan(0);
  });

  it("multiplies its terms by runWorth and nothing else", () => {
    const s = fight(fixture, owingFrenzy);
    expect(valueOf(fixture, s, 2.5)).toBeCloseTo(2.5 * valueOf(fixture, s), 9);
    expect(valueOf(fixture, s, 0)).toBeCloseTo(0, 9);
  });

  it("is the same in a fight whose map stands elsewhere only by the fights ahead: a debt costs more with more of the run to go", () => {
    const short = withContent((c) => ({ ...c, acts: [c.acts[0]] }), fixture);
    const long = withContent((c) => ({ ...c, acts: [c.acts[0], { ...c.acts[0], act: 2 }, { ...c.acts[0], act: 3 }] }), fixture);
    expect(valueOf(long, fight(long, owingFrenzy, STARTER))).toBeLessThan(valueOf(short, fight(short, owingFrenzy, STARTER)));
  });
});

describe("the debt's cards and parts", () => {
  it("prices a card that calls a Bailiff at his hits for the fight, negative, and every other card at nothing", () => {
    const game: Game = withContent((c) => ({ ...c, cards: { ...c.cards, [SIGN_HERE_DEF.id]: SIGN_HERE_DEF } }), fixture);
    const t = debtTuning(game);
    const h = bailiffHit(t, 1, 0, "grind");
    // His hits for the turns the weighing says he stands (`weigh.bailiffTurns`), doubling.
    const hits = Array.from({ length: t.weigh.bailiffTurns }, (_, k) => h * t.bailiff.times ** k).reduce((a, b) => a + b, 0);
    expect(debtCardWorth(game, SIGN_HERE_DEF.id, false)).toBeCloseTo(-hits, 9);
    for (const k of ["ollie", "five_forty", "boardslide", "owe_it"]) expect(debtCardWorth(game, cardId(k), false), k).toBe(0);
  });

  it("prices no part: the parts that count blessings are the line's", () => {
    for (const k of PART_KEYS) expect(debtRelicWorth(fixture, relicId(k)), k).toBe(0);
  });
});

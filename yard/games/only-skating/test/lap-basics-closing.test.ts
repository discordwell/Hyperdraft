// Lap of Honour, Back to Basics and Any Second Now, each played on a real fight: what a ride gives with no ride, the plain
// cards with the multiplier on them, and the next closing-in hit as a part of it.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { cardTextAt, legalActions, observe } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import type { CardKey, PartKey } from "../content/keys.ts";
import { STARTER, card, part } from "../content/keys.ts";
import { landingOf } from "../mechanics/line/landing.ts";
import type { Landing, LineState, LineView } from "../mechanics/types.ts";
import { LINE, LINE_EV } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, inHand, lineIn, mechEvents, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";
import { testFight, withTestFoes } from "./helpers/foes.ts";

const game: Game = withTestFoes(pack);

/** Cards a test puts in her hand later on. */
const SPARE: readonly CardKey[] = ["lap_of_honour", "any_second_now"];
type Set = { readonly fixed?: readonly CardKey[]; readonly parts?: readonly PartKey[]; readonly foe?: string };
/** These cards in hand and energy for all of them, against foes of 999 health. */
const at = (keys: readonly CardKey[], { fixed = [], parts = [], foe = "dummy" }: Set = {}): GameState =>
  edit(game, plantHand(game, fightOf(game, testFight(foe), [...STARTER, ...keys, ...SPARE]), keys, 20), (es) => {
    for (const c of Object.values(es.run.deck)) if (fixed.includes(c.card as string as CardKey)) Object.assign(c, { tier: 1 });
    for (const e of es.enc.enemies) Object.assign(e, { hp: 999, maxHp: 999 });
    es.run.relics = parts.map((k) => part(k));
  });
const cast = (s: GameState, k: CardKey, on?: number): ReturnType<typeof play> => play(game, s, inHand(game, s, k)[0]!, on);
const all = (s: GameState, keys: readonly CardKey[]): GameState => keys.reduce((x, k) => cast(x, k, k === "stomp" ? foes(x)[0] : undefined).state, s);
const played = (keys: readonly CardKey[], set?: Set): GameState => all(at(keys, set), keys);
const line = (s: GameState): LineState => lineIn(game, s);
const foes = (s: GameState): readonly number[] => read(game, s).enc.enemies.map((e) => e.uid as number);
const landing = (s: GameState): Landing => landingOf(read(game, s), line(s), foes(s)[0]!);
const ride = (s: GameState): GameState => endTurn(game, s, "ride").state;
const land = (s: GameState): GameState => endTurn(game, s, `land:${foes(s)[0]!}`).state;
const hp = (s: GameState): number => read(game, s).run.hp;
const viewed = (s: GameState) => {
  const o = observe(game, s).screen;
  if (o.view !== "encounter") throw new Error("no fight");
  return o;
};
const seen = (s: GameState): LineView => viewed(s).mech![LINE] as unknown as LineView;
const handText = (s: GameState, k: CardKey): string => viewed(s).hand.find((c) => c.card === card(k))!.text;
const text = (k: CardKey, tier = 0): string => cardTextAt({ game, combat: null }, game.content.cards[card(k)]!, tier);
const points = (s: GameState, k: CardKey): number => line(s).cards.find((c) => c.key === k)!.points;
const part_ = (s: GameState, what: string): number => landing(s).parts.find((p) => p.what === what)?.adds ?? 0;

describe("their words", () => {
  it("say what happens in a turn", () => {
    expect((["lap_of_honour", "back_to_basics", "any_second_now"] as const).map((k) => [text(k), text(k, 1)])).toMatchInlineSnapshot(`
      [
        [
          "Everything in your line that says Ride happens now. They close in, and your turn goes on.",
          "Everything in your line that says Ride happens twice now. They close in, and your turn goes on.",
        ],
        [
          "+8 damage. In the line: the damage of your plain cards is multiplied too.",
          "+8 damage. In the line: the damage of your plain cards is multiplied too, and each adds 1 to the multiplier.",
        ],
        [
          "+2 to the line. A flip. In the line: the next closing-in hit is added to the multiplier.",
          "+2 to the line. A flip. In the line: twice the next closing-in hit is added to the multiplier.",
        ],
      ]
    `);
  });
});

describe("Lap of Honour", () => {
  it("does what her line says of a ride, takes one closing-in hit and leaves her turn to her", () => {
    const s = played(["slow_grind", "ollie_180"]);
    const bare = edit(game, plantHand(game, s, ["lap_of_honour"], 3), (es) => void (es.enc.player.block = 0));
    const { state, events } = cast(bare, "lap_of_honour");
    expect([points(bare, "slow_grind"), points(state, "slow_grind")]).toEqual([4, 12]);
    expect(hp(bare) - hp(state)).toBe(2);
    expect(mechEvents(events).filter((e) => e.ev === LINE_EV.lapped || e.ev === LINE_EV.rode).map((e) => [e.ev, e.n])).toEqual([[LINE_EV.lapped, 1], [LINE_EV.rode, 2]]);
    const [was, is] = [read(game, bare).enc, read(game, state).enc];
    expect([is.turn, is.player.energy, is.enemies.map((e) => e.intent)]).toEqual([was.turn, was.player.energy, was.enemies.map((e) => e.intent)]);
    expect([line(state).bar, line(state).grip, line(state).rides, line(state).ridden]).toEqual([line(bare).bar, line(bare).grip, line(bare).rides, line(bare).ridden]);
    expect(seen(state).closing.next).toBe(4);
  });

  it("does it twice when it is fixed, and they still close in once", () => {
    const s = played(["slow_grind", "lap_of_honour"], { fixed: ["lap_of_honour"] });
    expect([points(s, "slow_grind"), line(s).closing]).toEqual([36, 1]);
  });

  it("ends by the hit that doubles: three of them, fixed, beside a Slow Grind", () => {
    const three: readonly CardKey[] = ["lap_of_honour", "lap_of_honour", "lap_of_honour"];
    const s = played(["slow_grind", ...three], { fixed: ["lap_of_honour"] });
    expect([points(s, "slow_grind"), seen(s).closing.next]).toEqual([4 * 9 ** 3, 16]);
  });

  it("gives the Block a ride gives before they close in", () => {
    const s = played(["handrail", "lap_of_honour"]);
    expect([hp(s), read(game, s).enc.player.block]).toEqual([hp(at(["handrail"])), read(game, played(["handrail"])).enc.player.block + 8 - 2]);
  });

  it("is a ride to whatever counts the rides of a line, and to nothing else", () => {
    expect(line(played(["let_it_ride", "lap_of_honour", "lap_of_honour"])).mult).toBe(1 + 2);
    const trench = played(["ollie", "lap_of_honour"], { parts: ["trench_wheels"] });
    expect(landing(trench).items.find((i) => i.by === "trench_wheels")!.n).toBeGreaterThan(landing(played(["ollie"], { parts: ["trench_wheels"] })).items.find((i) => i.by === "trench_wheels")!.n);
    // A Style that waits for her to ride on does not hear it, and the Velvet Rope is still up for the ride she takes.
    const rot = played(["rot", "ollie_180", "lap_of_honour"], { parts: ["velvet_rope"] });
    expect(read(game, rot).enc.enemies.map((e) => e.hp)).toEqual(read(game, rot).enc.enemies.map(() => 999));
    const rode = ride(rot);
    expect(hp(rot) - hp(ride(edit(game, rot, (es) => void (es.run.relics = []))))).toBeGreaterThan(hp(rot) - hp(rode));
    expect(line(land(rot)).laps).toBeUndefined();
  });

  it("cannot be played with nothing in the line, and says why", () => {
    const s = at(["lap_of_honour"]);
    expect(legalActions(game, s).some((l) => l.action.t === "play" && l.action.card === inHand(game, s, "lap_of_honour")[0])).toBe(false);
    expect(viewed(s).hand.find((c) => c.card === card("lap_of_honour"))!.why).toBe("Your line is empty.");
  });

  it("costs nothing after a landing in the middle of the turn", () => {
    const s = played(["kickflip", "stomp", "slow_grind", "lap_of_honour"]);
    expect([hp(s), line(s).closing]).toEqual([hp(at(["kickflip"])), 0]);
  });

  // Regression: a lap and then the ride asked for the Grip twice, for foes who sat out already.
  it("lets Chicken be paid for once: nobody has a second turn to lose", () => {
    const s = edit(game, played(["chicken"]), (es) => void ((es.enc.mech![LINE] as unknown as LineState).grip = 5));
    const lapped = cast(plantHand(game, s, ["lap_of_honour"], 3), "lap_of_honour").state;
    expect(line(lapped).grip).toBe(3);
    expect(read(game, lapped).enc.enemies.every((e) => e.intent?.hesitate === true)).toBe(true);
    expect(line(ride(edit(game, lapped, (es) => void (es.enc.player.block = 99)))).grip).toBe(3);
  });
});

describe("Back to Basics", () => {
  const with_ = (keys: readonly CardKey[], set?: Set): GameState => played(["ollie", "ollie_180", "ollie_flip", ...keys], set);

  it("puts the multiplier on the damage of her plain cards", () => {
    const [without, s] = [landing(with_([])), landing(with_(["back_to_basics"]))];
    expect([without.plainPoints, s.plainPoints]).toEqual([6, 0]);
    expect(s.trickPoints).toBe(without.trickPoints + 6 + 8);
    expect(s.deals).toBe(Math.floor((4 + 5 + 6 + 8) * without.times));
  });

  // Regression: Locals Only makes her plain cards tricks, and the fixed card then added nothing for any of them.
  it("fixed, adds its 1 for each plain card where Locals Only has made them tricks too", () => {
    const locals: Set = { fixed: ["back_to_basics"], parts: ["locals_only"] };
    expect(part_(with_(["back_to_basics"], locals), "plain")).toBe(part_(with_(["back_to_basics"], { fixed: ["back_to_basics"] }), "plain"));
    expect(part_(with_(["back_to_basics"], locals), "plain")).toBe(2);
  });

  it("counts up to the sum that LAND shows", () => {
    for (const keys of [["back_to_basics"], ["back_to_basics", "owe_it"], ["owe_it"]] as const) {
      const l = landing(with_(keys, { fixed: ["back_to_basics"] })), last = l.tally.at(-1)!;
      expect(Math.floor(last.points * last.times + last.plain), keys.join()).toBe(l.deals);
      expect(l.tally.map((t) => t.plain).at(-1)).toBe(l.plainPoints);
    }
  });

  it("adds one to the multiplier for each plain card when it is fixed, itself too, and two of them no more than one", () => {
    const fixed = { fixed: ["back_to_basics"] as const };
    expect(part_(with_(["back_to_basics"], fixed), "plain")).toBe(2);
    expect(part_(with_(["back_to_basics", "back_to_basics"], fixed), "plain")).toBe(3);
    expect(part_(with_(["back_to_basics"]), "plain")).toBe(0);
  });

  it("changes what an Ollie in hand says, for as long as it lies there", () => {
    const s = plantHand(game, played(["back_to_basics"]), ["ollie"], 3);
    expect(handText(s, "ollie")).toBe("+6 to the line.");
    expect(handText(plantHand(game, land(s), ["ollie"], 3), "ollie")).toBe("+6 damage.");
  });
});

describe("Any Second Now", () => {
  it("adds the hit they close in with next, the very number the page shows", () => {
    let s = played(["any_second_now"]);
    for (const n of [2, 4, 8, 16]) {
      expect([seen(s).closing.next, part_(s, "closing")]).toEqual([n, n]);
      s = ride(edit(game, s, (es) => void (es.enc.player.block = 99)));
    }
  });

  it("adds twice that when it is fixed, and grows with a lap in the same turn", () => {
    const s = played(["any_second_now"], { fixed: ["any_second_now"] });
    expect(part_(s, "closing")).toBe(4);
    expect(part_(cast(plantHand(game, s, ["lap_of_honour"], 3), "lap_of_honour").state, "closing")).toBe(8);
  });

  it("adds nothing where nobody would close in, and says so in hand", () => {
    expect(handText(at(["any_second_now"]), "any_second_now")).toContain("the next closing-in hit (2 now) is added");
    const landed = plantHand(game, played(["kickflip", "stomp"]), ["any_second_now"], 3);
    expect(handText(landed, "any_second_now")).toContain("(0 now)");
    expect(part_(cast(landed, "any_second_now").state, "closing")).toBe(0);
  });

  // Regression: under the Velvet Rope it said "(0 now)" and added nothing before the first ride, while a lap in that moment met a hit of 2.
  it("counts the hit they would close in with, whatever keeps it off her on her first ride", () => {
    const s = played(["any_second_now", "ollie_180"], { parts: ["velvet_rope"] });
    expect(part_(s, "closing")).toBe(2);
    expect(handText(at(["any_second_now"], { parts: ["velvet_rope"] }), "any_second_now")).toContain("(2 now)");
    expect(hp(ride(edit(game, s, (es) => void (es.enc.player.block = 0))))).toBe(hp(s));
    expect(part_(ride(s), "closing")).toBe(4);
  });
});

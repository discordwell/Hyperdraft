// The hints of the wiki (wiki/hints.ts) stay true: every foe has its line, a turn named in it is one its moves fall on, a
// number in it is its own on both difficulties, and what is said to go well together is played here.
// From yard/: node_modules/.bin/vitest run --config vitest.config.ts games/last-train/test/hints.test.ts

import { describe, expect, it } from "vitest";
import { hintFaults, mistakeOf } from "../../../packages/wiki/src/hints.ts";
import { FOES, HARD, startOf } from "../content/foes.ts";
import type { Does, FoeRow, Move } from "../content/foes/rows.ts";
import { drag, hit } from "../content/foes/rows.ts";
import { game } from "../content/index.ts";
import type { CardKey, FoeKey } from "../content/keys.ts";
import { CARD_KEYS, FIGHTS, FOE_KEYS, STARTER } from "../content/keys.ts";
import { CARD_PRICES } from "../content/prices.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { holdsOf, signsOf } from "../mechanics/train/needs.ts";
import { flatActs } from "../mechanics/types.ts";
import { hints } from "../wiki/hints.ts";
import { numberOn } from "../wiki/reads.ts";
import { braces, does, same } from "./helpers/foe-work.ts";
import type { Held, Scene } from "./helpers/scene.ts";
import { bites, foe, hits, idle, scene } from "./helpers/scene.ts";
import { edit, trainIn } from "./helpers/train-fixture.ts";

const helps: Readonly<Partial<Record<FoeKey, string>>> = hints.helps;
const line = (k: FoeKey): string => helps[k] ?? "";
const early = [...hints.play, ...hints.ways.flatMap((w) => [w.name, ...w.lines]), ...hints.mistakes];

// ---- the foes' moves, by turn --------------------------------------------------------------------------------------------

/** The turns a claim is read over: two rounds of three moves and one more. */
const TURNS = [1, 2, 3, 4, 5, 6, 7] as const;
/** How far into its order each foe of a kind starts in the fight it is in; one that is called or built starts at its first move. */
const starts = (k: FoeKey): readonly number[] => {
  const room = Object.values(FIGHTS).map((f) => f.room.filter((x) => (typeof x === "string" ? x : x.foe) === k)).find((x) => x.length > 0);
  return room === undefined ? [0] : room.map((x, nth) => (typeof x === "string" ? startOf(k, nth) : x.skip));
};
/** What a foe does on each of `TURNS`; the Devil makes two moves in each. */
function movesOf(f: FoeRow, start: number): readonly (readonly Move[])[] {
  const once = [f.waits, f.first].filter((m) => m !== undefined);
  const nth = (i: number): Move => once[i] ?? f.cycle[(i - once.length) % f.cycle.length]!;
  const each = f.data.twice === true ? 2 : 1;
  return TURNS.map((t) => Array.from({ length: each }, (_, i) => nth(start + each * (t - 1) + i)));
}
const all = (ms: readonly Move[]): readonly Does[] => ms.flatMap((m) => m.does);
const dealt = (ms: readonly Move[]): number => all(ms).reduce((n, d) => n + ("hit" in d ? d.hit * (d.times ?? 1) : 0), 0);
const inAll = (f: FoeRow): number => movesOf(f, 0).map(dealt).reduce((a, n) => a + n);
const word = (ev: string) => (d: Does): boolean => "train" in d && d.train === ev;
const onCar = (car: string) => (d: Does): boolean => "hit" in d && d.car === `car:${car}`;
/** The turns on which any foe of a kind does this. */
const when = (k: FoeKey, does: (d: Does) => boolean): readonly number[] => TURNS.filter((_, i) => starts(k).some((s) => all(movesOf(FOES[k], s)[i]!).some(does)));
/** The turns of the first of a kind on which its hits come to more than on any turn that is not one of them. */
const big = (k: FoeKey): readonly number[] => {
  const by = movesOf(FOES[k], starts(k)[0]!).map(dealt);
  return TURNS.filter((_, i) => by[i] === Math.max(...by));
};
const after = (turns: readonly number[]): readonly number[] => turns.map((t) => t + 1);
const before = (turns: readonly number[]): readonly number[] => turns.map((t) => t - 1);

/** How many bottles Doctor Sulfur hands out on a turn. */
const bottlesOn = (turn: number): number => {
  const { bottles } = FOES.medicine_show.data as { readonly bottles: readonly (readonly string[])[] };
  return bottles[Math.min(bottles.length, turn) - 1]!.length;
};

/** "On turns 2, 4 and 6", as a line says it. */
const NAMED = /turns? \d+(?:(?:, | and | to | or )\d+)*/g;
const numbers = (text: string): number[] => (text.match(/\d+/g) ?? []).map(Number);

/** Where the turns of a line are no foe's move but when to be ready, as tried over 60 shuffles (Model One: laying on turns 1 to 3 and a Highball from turn 2 won it in 3 turns). */
const ADVICE = "advice";
const HARDEST_BITE = when("hound", (d) => word("pack")(d) && "n" in d && d.n === Math.max(...FOES.hound.cycle.flatMap((m) => m.does).map((x) => ("n" in x ? (x.n ?? 0) : 0))));
/** Every turn a foe's line names, in the line's order: the turns it falls on, up to the last one named. */
const TURN_CLAIMS: Readonly<Partial<Record<FoeKey, readonly (readonly number[] | typeof ADVICE)[]>>> = {
  yard_bull: [before(when("yard_bull", word("drag"))), when("yard_bull", word("drag")), after(when("yard_bull", word("drag")))],
  heeler: [when("heeler", onCar("rear"))],
  rustler: [when("rustler", word("board:newest")), when("rustler", word("board:newest")).slice(1)],
  cow_tipper: [when("cow_tipper", word("board:middle")), when("cow_tipper", word("board:middle")).slice(1)],
  notice_imp: [when("notice_imp", word("board:third"))],
  brand_inspector: [when("brand_inspector", onCar("mine")), when("brand_inspector", word("board:front")).slice(1)],
  ramrod: [when("ramrod", onCar("front"))],
  milk_train: [big("milk_train")],
  model_one: [ADVICE, ADVICE, ADVICE, ADVICE],
  rail_gang: [big("rail_gang")],
  bailiff: [when("bailiff", word("rob"))],
  repo_man: [when("repo_man", word("board:third")), when("repo_man", onCar("mine"))],
  cold_front: [when("cold_front", word("halve"))],
  model_two: [when("model_two", (d) => "hit" in d && d.through === true)],
  auditor: [when("auditor", word("board:third")), when("auditor", word("bill"))],
  turntable: [when("turntable", word("turn")), when("turntable", word("turn")).slice(1), when("turntable", word("drag")), after(when("turntable", word("drag")))],
  copy_works: [when("copy_works", word("cast")), when("copy_works", word("copies"))],
  tie_burner: [big("tie_burner")],
  hound: [HARDEST_BITE, HARDEST_BITE],
  night_rider: [when("night_rider", (d) => "block" in d), big("night_rider")],
  mail_engine: [big("mail_engine")],
  drover: [after(when("drover", word("drag")))],
  medicine_show: [TURNS.filter((t) => bottlesOn(t) === 2), TURNS.filter((t) => bottlesOn(t) === 3)],
};

/** What else a line says of a foe that its row can hold, on both difficulties. */
const FACTS: Readonly<Record<string, (rows: Readonly<Record<FoeKey, FoeRow>>) => boolean>> = {
  "yard_bull: his third move is the big one, and it is bigger each time round": (r) => dealt(movesOf(r.yard_bull, 0)[2]!) > 1.4 * dealt(movesOf(r.yard_bull, 0)[0]!) && r.yard_bull.cycle.every((m) => (m.grow ?? 0) > 0),
  "heeler: one bites the back carriage every turn from the second": () => when("heeler", onCar("rear")).join() === "2,3,4,5,6,7",
  "brand_hand: one boards the front and one the back": () => FIGHTS.a1_irons.room.join() === "brand_hand,brand_hand_rear" && when("brand_hand", word("board:front"))[0] === 1 && when("brand_hand_rear", word("board:rear"))[0] === 1,
  "fence_rider: three, which a Powder Car going off fells at once": (r) => starts("fence_rider").length === 3 && r.fence_rider.hp <= numberOn("powder_car", "coupled", "hit"),
  "cow_tipper: he tips two turns after climbing on": (r) => movesOf(r.cow_tipper, 0).every((m, i) => !all(m).some(word("board:middle")) || i + 2 >= TURNS.length || all(movesOf(r.cow_tipper, 0)[i + 2]!).some(word("tip"))),
  "notice_imp: he bills, and climbs on once": (r) => r.notice_imp.cycle.some((m) => m.does.some(word("bill"))) && !r.notice_imp.cycle.some((m) => m.does.some((d) => "train" in d && d.train.startsWith("board"))),
  "gandy_dancer: every third turn each makes both stronger": (r) => r.gandy_dancer.cycle.length === 3 && r.gandy_dancer.cycle.filter((m) => m.does.some((d) => "everyFoe" in d)).length === 1,
  "rodeo_clown: they stand in the way, and the rider does the damage": (r) => r.rodeo_clown.data.inWay === true && r.bronc_rider.data.inWay !== true && inAll(r.bronc_rider) > 2 * starts("rodeo_clown").length * inAll(r.rodeo_clown),
  "ramrod: he hits both ends at once, and calls a Fence Rider every third turn": (r) => when("ramrod", onCar("front")).join() === when("ramrod", onCar("rear")).join() && when("ramrod", word("call")).join() === "3,6" && r.ramrod.data.calls!.hp < r.fence_rider.hp,
  "milk_train: very hard every third turn, light between": (r) => Math.min(dealt(movesOf(r.milk_train, 0)[2]!), dealt(movesOf(r.milk_train, 0)[5]!)) > 3 * dealt(movesOf(r.milk_train, 0)[1]!),
  "hook_car: it takes the back carriage every other turn, and has little health": (r) => when("hook_car", word("hook:rear")).join() === "1,3,5,7" && r.hook_car.hp < r.hangman.hp / 2,
  "model_one: it hits harder with every move": (r) => r.model_one.cycle.every((m) => (m.grow ?? 0) > 0 && dealt([m]) > 0),
  "model_one: on Hard it hits hard from turn 1, half as hard again as on Regular": () => dealt(movesOf(HARD.model_one, 0)[0]!) >= 1.5 * dealt(movesOf(FOES.model_one, 0)[0]!),
  "model_one: on Hard, and on Hard alone, it moves before a Highball": () => HARD.model_one.data.quick === true && FOES.model_one.data.quick !== true,
  "rail_gang: Drag one turn, the big hit the next": () => when("rail_gang", word("drag")).join() === "1,3,5,7",
  "committee_man and chair: the front carriage and the third": () => when("committee_man", onCar("front")).length > 0 && when("chair", onCar("third")).length > 0,
  "wire_stringer: she calls the Fence, which stands in the way and pricks": (r) => r.wire_stringer.data.calls!.foe === "fence" && r.fence.data.inWay === true && r.fence.data.pricks !== undefined,
  "slag_ladle: the front carriage and the hardest hitter": () => when("slag_ladle", word("light:front")).length > 0 && when("slag_ladle", word("light:hardest")).length > 0,
  "tuba and drum: less than half the health, both stronger, the front and the back": (r) => 2 * r.drum.hp < r.tuba.hp && r.drum.cycle.some((m) => m.does.some((d) => "everyFoe" in d)) && when("drum", word("board:front"))[0] === 1 && when("tuba", word("board:rear"))[0] === 1,
  "tuba and drum: on Hard, and on Hard alone, the Tuba moves before a Highball": () => [HARD.tuba, HARD.drum, FOES.tuba, FOES.drum].map((f) => f.data.quick === true).join() === "true,false,false,false",
  "cold_front: the one coupled last sits out on the turns it halves": () => when("cold_front", word("freeze:newest")).join() === when("cold_front", word("halve")).join(),
  "auditor: he stays on the third": (r) => !r.auditor.cycle.some((m) => m.does.some((d) => "train" in d && d.train.startsWith("board"))),
  "company_town: it mends its models": (r) => r.company_town.data.mends === true && r.town_model.data.inWay === true,
  "company_town and company_house: it throws the house, which hits for what it has left": (r) => r.company_town.data.throws?.foe === "company_house" && r.company_house.cycle.every((m) => m.does.length === 1 && m.does.some(word("crash"))),
  "outriders: each its own colour, and most that hit are blue": () => {
    const hitters = CARD_KEYS.filter((k) => flatActs(KINDS[k].coupled[0]).some((a) => a.do === "hit"));
    return when("outrider", onCar("blue")).length > 0 && when("outrider_white", onCar("white")).length > 0 && when("outrider_yellow", onCar("yellow")).length > 0 && 2 * hitters.filter((k) => KINDS[k].paint === "azure").length > hitters.length;
  },
  "tie_burner: the front carriage": () => when("tie_burner", word("light:front"))[0] === 1,
  "coyote: the other goes mad": (r) => starts("coyote").length === 2 && r.coyote.data.mad! > 20,
  "hound: on Hard, and on Hard alone, more wait behind them": () => FOES.hound.data.behind === undefined && HARD.hound.data.behind! > 1,
  "night_rider: on Hard, and on Hard alone, their song holds them up and brings them back to half": () => FOES.night_rider.data.sings === undefined && 2 * HARD.night_rider.data.sings!.health === HARD.night_rider.hp && "block" in HARD.night_rider.cycle[HARD.night_rider.data.sings!.move - 1]!.does[0]!,
  "vulture: on Hard, and on Hard alone, each moves before it falls": () => [HARD.vulture, FOES.vulture].map((f) => f.data.parting === true).join() === "true,false",
  "vulture: it flies, and hits hardest the turn after it takes one": (r) => r.vulture.data.air === true && movesOf(r.vulture, 0).every((m, i) => i === 0 || (dealt(m) === Math.max(...r.vulture.cycle.map((x) => dealt([x])))) === all(movesOf(r.vulture, 0)[i - 1]!).some(word("hook:blocker"))),
  "gun_car: the most hits, so the most from Strength": (r) => {
    const count = (k: FoeKey): number => Math.min(...movesOf(r[k], 0).map((m) => all(m).reduce((n, d) => n + ("hit" in d ? (d.times ?? 1) : 0), 0)));
    return count("gun_car") >= 2 && count("mail_engine") === 1 && r.mail_van.cycle.some((m) => m.does.some((d) => "everyFoe" in d)) && when("mail_van", word("freeze:third"))[0] === 1;
  },
  "drover: a hit, Drag and a hit, a hit on the middle carriage, in smoke": (r) => r.drover.data.smoke === true && r.drover.first === undefined && r.drover.cycle.length === 3 && r.drover.cycle.every((m) => dealt([m]) > 0) && r.drover.cycle[2]!.does.some(onCar("middle")),
  "sawyer: one of the two saws every turn, and one alone every second": () => starts("sawyer").length === 2 && when("sawyer", word("cut")).length === TURNS.length && movesOf(FOES.sawyer, 0).every((m, i) => all(m).some(word("cut")) === (i % 2 === 0)),
  "trestle_foreman: he hits far harder than his Sawyers do": (r) => inAll(r.trestle_foreman) > 3 * inAll(r.sawyer),
  "her_hook: the two take the back carriage by turns": () => starts("her_hook").length === 2 && when("her_hook", word("hook:rear")).length === TURNS.length,
  "devil: Drag and a hit on odd turns, the pull and a hit on even ones": (r) => {
    const by = movesOf(r.devil, 0);
    return r.devil.data.twice === true && by.every((m, i) => dealt(m) > 0 && all(m).some(word(i % 2 === 0 ? "drag" : "pull")) && !all(m).some(word(i % 2 === 0 ? "pull" : "drag")));
  },
};

describe("the wiki's hints", () => {
  it("have a line for every foe, and name no card, fitting or foe the game does not have", () => {
    const ids = (of: Readonly<Record<string, unknown>>): Set<string> => new Set(Object.keys(of));
    expect(hintFaults(hints, { cards: ids(game.content.cards), relics: ids(game.content.relics), foes: ids(game.content.enemies) })).toEqual([]);
  });

  it("name nobody a run meets only after Act 1 where everybody reads", () => {
    const names = FOE_KEYS.filter((k) => FOES[k].act > 1).map((k) => FOES[k].name.replace(/^The /, "").replace(/, Aboard$| Himself$/, ""));
    expect(names).toEqual(expect.arrayContaining(["Devil", "Company Town"]));
    expect(names.flatMap((name) => early.filter((says) => says.includes(name)))).toEqual([]);
  });

  it("are few enough to read, and each mistake says what one does and what to do instead", () => {
    expect([hints.ways.length, hints.mistakes.length]).toEqual([7, 10]);
    for (const says of hints.mistakes) expect(mistakeOf(says), says).toMatchObject({ wrong: expect.stringMatching(/^You /), instead: expect.stringMatching(/./) });
    for (const says of [...early, ...Object.values(helps), ...Object.values(hints.pairs).map((p) => p.line)]) expect(says.length, says).toBeLessThan(330);
  });

  it("name a turn only where the foe's moves fall on it", () => {
    for (const k of FOE_KEYS) {
      const said = line(k).match(NAMED) ?? [];
      const claims = TURN_CLAIMS[k] ?? [];
      expect([k, said.length], line(k)).toEqual([k, claims.length]);
      said.forEach((says, i) => {
        const claim = claims[i]!;
        if (claim !== ADVICE) expect([k, says, claim.filter((t) => t <= Math.max(...numbers(says)))]).toEqual([k, says, numbers(says)]);
      });
    }
  });

  it("name no other number that is not the foe's own on both difficulties", () => {
    const wrong = FOE_KEYS.flatMap((k) => numbers(line(k).replace(NAMED, "")).filter((n) => ![FOES[k], HARD[k]].every((f) => numbers(JSON.stringify(f)).includes(n))).map((n) => `${k}: ${n}`));
    expect(wrong).toEqual([]);
  });

  it.each(Object.entries(FACTS))("%s", (_, holds) => {
    expect([holds(FOES), holds(HARD)]).toEqual([true, true]);
  });

  it("say that nearly every foe grows and that many go for the train, and so it is", () => {
    const grows = FOE_KEYS.filter((k) => FOES[k].cycle.some((m) => (m.grow ?? 0) > 0 || m.does.some((d) => "everyFoe" in d)));
    const goes = FOE_KEYS.filter((k) => [FOES[k].first, ...FOES[k].cycle].some((m) => m?.does.some((d) => ("hit" in d ? d.car !== undefined : "train" in d && !["drag", "rob", "bill", "call"].includes(d.train)))));
    expect(grows.length / FOE_KEYS.length).toBeGreaterThan(0.8);
    expect(goes.length / FOE_KEYS.length).toBeGreaterThan(0.5);
  });
});

// ---- the foes met --------------------------------------------------------------------------------------------------------

/** The turn ended behind more Block than anything gets through. */
const safe = (s: Scene): Scene => s.change({ block: 900 }).end();
const gone = (a: Scene, b: Scene): number => a.train.filter((x) => x !== null).length - b.train.filter((x) => x !== null).length;
const HEADS = (n: number): readonly CardKey[] => Array.from({ length: n }, () => "headbutt");

describe("what helps against a foe", () => {
  // Regression: the line said that each bites once for every hound still standing, as if three small bites came for one.
  it("each Hound makes one bite, harder for every hound still standing", () => {
    const three = braces("a3_hounds", "hard");
    const two = edit(three, (es) => void es.enc.enemies.pop(), game);
    expect([does(three, 0, 1), does(two, 0, 1)]).toEqual([same("6"), same("4")]);
  });

  it("Model Two rolls three carriages deep or more, and a Straw Cow in front stops the whole hit", () => {
    for (const row of [FOES.model_two, HARD.model_two]) {
      const bare = safe(safe(scene({ cars: HEADS(7), foes: [row] })));
      expect(gone(bare, bare.end())).toBeGreaterThanOrEqual(3);
      const straw = safe(safe(scene({ cars: ["straw_cow", ...HEADS(6)], foes: [row] })));
      expect([gone(straw, straw.end()), straw.health - straw.end().health]).toEqual([1, 0]);
    }
  });

  it("a Cowlossus at the very back takes the Devil two kicks, and one further forward is where he comes aboard", () => {
    for (const row of [FOES.devil_aboard, HARD.devil_aboard]) {
      /** The carriages left after his hit, his first kick and his second, from the back one. */
      const left = (cars: readonly CardKey[]): readonly number[] => {
        const one = safe(scene({ cars, foes: [row], aboard: { [cars.length]: 0 } }));
        const two = safe(one);
        return [one, two, safe(two)].map((s) => s.train.filter((x) => x !== null).length);
      };
      /** Where he climbs on. */
      const boards = (cars: readonly CardKey[]): readonly string[] => ((s) => Object.keys(trainIn(s.s, s.game).boarders))(safe(safe(scene({ cars, foes: [row] }))));
      expect(left(HEADS(5))).toEqual([5, 4, 3]);
      expect(left([...HEADS(4), "cowlossus"])).toEqual([5, 5, 4]);
      expect([boards(HEADS(5)), boards(["headbutt", "cowlossus", ...HEADS(3)])]).toEqual([["5"], ["2"]]);
    }
  });

  it("a Highball clears the Drag there is, and none that a foe adds that turn", () => {
    const start = scene({ cars: HEADS(3), foes: [foe([[drag(1)], [hit(1)]])], energy: 3 });
    const pass = 3 * numberOn("headbutt", "coupled", "hit");
    const early = start.end({ lever: "highball" });
    // The turn's Highball, and a next pass short of one carriage; then a turn on, both whole.
    expect(start.foes[0]! - early.foes[0]!).toBe(2 * pass - numberOn("headbutt", "coupled", "hit"));
    expect(early.foes[0]! - early.end({ lever: "highball" }).foes[0]!).toBe(2 * pass);
  });
});

// ---- what beginners get wrong -------------------------------------------------------------------------------------------

describe("what beginners get wrong", () => {
  it("a Headbutt coupled has done after three times what it does played", () => {
    expect(3 * numberOn("headbutt", "coupled", "hit")).toBe(numberOn("headbutt", "played", "hit"));
  });

  it("a Steam Hammer ahead of the Coal Shovel has nothing to spend the first time", () => {
    const first = (cars: readonly CardKey[]): number => ((s) => s.foes[0]! - s.end().foes[0]!)(scene({ cars }));
    expect([first(["steam_hammer", "coal_shovel"]), first(["coal_shovel", "steam_hammer"])]).toEqual([0, numberOn("steam_hammer", "coupled", "hit")]);
  });

  it("a Cinder in the hand burns through Block, and one laid at the back takes the bite or the Drag", () => {
    const s = scene({ hand: ["cinder"], cars: ["headbutt"], block: 50, energy: 1 });
    expect([s.health - s.end().health, s.health - s.end({ lay: { 2: "cinder" } }).health]).toEqual([2, 0]);
    const bitten = scene({ hand: ["cinder"], cars: ["headbutt"], foes: [bites(5)] }).end({ lay: { 2: "cinder" } });
    expect(bitten.train).toEqual(["headbutt"]);
    const dragged = scene({ hand: ["cinder"], cars: ["headbutt"], foes: [foe([[drag(1)]])] });
    expect(dragged.foes[0]! - dragged.end({ lay: { 2: "cinder" } }).foes[0]!).toBe(numberOn("headbutt", "coupled", "hit"));
  });

  it("the cards said to do little alone wait for a partner the first deck lacks, and those said to be good wait for none", () => {
    const has = holdsOf(STARTER.map((k) => ({ card: k, tier: 0 })), [], []);
    const dark = (k: CardKey): boolean => signsOf({ card: k, tier: 0 }, has).some((x) => !x.lit);
    expect((["runaway_boiler", "condenser", "cowhand", "cowcatcher"] as const).map(dark)).toEqual([true, true, false, false]);
    const worth = (...ks: readonly CardKey[]): readonly number[] => ks.map((k) => CARD_PRICES[k]);
    expect(Math.max(...worth("runaway_boiler", "condenser", "mail_car"))).toBeLessThan(0);
    expect(Math.min(...worth("cowhand", "cowcatcher", "trip_hammer"))).toBeGreaterThan(5);
  });

  it("Wide open leaves the train for one more turn, and then its cards are in the hand", () => {
    const once = scene({ cars: HEADS(3), energy: 3 }).end({ lever: "wide" });
    const twice = once.end();
    const hit = 3 * numberOn("headbutt", "coupled", "hit");
    expect([scene({}).foes[0]! - once.foes[0]!, once.train.length, twice.train]).toEqual([4 * hit, 3, []]);
    expect(twice.hand.filter((k) => k === "headbutt")).toHaveLength(3);
  });
});

// ---- what goes well together --------------------------------------------------------------------------------------------

/** What each end of the turn, and the next one's pass with it, takes from the first foe. */
const taken = (s: Scene, ends: number): readonly number[] => {
  const out: number[] = [];
  for (let i = 0; i < ends; i++) {
    const next = s.end();
    out.push(s.foes[0]! - next.foes[0]!);
    s = next;
  }
  return out;
};
const HIT = numberOn("headbutt", "coupled", "hit");
const TWO = [idle(), idle()];

const PLAYED: Readonly<Record<keyof typeof hints.pairs, () => void>> = {
  buckshot: () => expect(taken(scene({ cars: ["buckshot", "cattle_car"] }), 3)).toEqual([3, 6, 9]),
  double_shift: () => expect(taken(scene({ cars: ["cowhand", "double_shift"], cows: { 1: 2 } }), 1)).toEqual([4 + 5]),
  cowcatcher: () => {
    const one = scene({ cars: ["cowcatcher"], fittings: ["brass_bell"], foes: [hits(1)] }).end();
    expect([one.block, one.end().block, one.end().end().block]).toEqual([6, 8, 10]);
  },
  ratchet: () => expect(taken(scene({ cars: ["headbutt", "ratchet"], fittings: ["brass_bell"] }), 2)).toEqual([2 * HIT + 5, 2 * HIT + 5]),
  governor: () => expect([scene({ cars: ["headbutt", "governor"], fittings: ["brass_bell"] }).end().energy, scene({ cars: ["headbutt", "governor"] }).end().energy]).toEqual([4, 3]),
  flywheel: () => {
    const s = scene({ cars: [...HEADS(3), "flywheel"], fittings: ["bigger_whistle"] }).end().change({ energy: 0 });
    const [pass, highball] = [s.end(), s.end({ lever: "highball" })].map((x) => s.foes[0]! - x.foes[0]!);
    expect(highball! - pass!).toBeGreaterThanOrEqual(3 * HIT + 3 * 5);
  },
  perpetual_mootion: () => {
    const s = scene({ cars: [...HEADS(3), "perpetual_mootion"], draw: ["open_her_up"] }).end();
    expect(s.play("open_her_up").hand.length - (s.hand.length - 1)).toBeGreaterThanOrEqual(3);
  },
  barn_dance: () => {
    const s = scene({ cars: ["headbutt", "double_shift", "barn_dance"] });
    const [one, two] = taken(s, 2);
    expect(two).toBeGreaterThan(one!);
    expect([s.end().cows[0], s.end().end().cows[0]]).toEqual([1, 2]);
  },
  salvage_crew: () => {
    const s = scene({ cars: ["trip_hammer", "salvage_crew"] }).end();
    expect([s.hand.length, s.play("brace").hand.length]).toEqual([5 + 1, 5 + 1]);
  },
  kerosene: () => {
    const laid = scene({ cars: ["headbutt"], hand: ["powder_car", "kerosene"], energy: 3, foes: TWO, flatcars: 4 }).end({ lay: { 2: "powder_car", 3: "kerosene" } });
    const off = laid.end();
    expect(laid.foes.map((hp, i) => hp - off.foes[i]!)[1]).toBe(18 + 3);
    expect(off.train).toEqual(["headbutt", null, "kerosene"]);
    expect(off.hand).toContain("powder_car");
    // The Headbutt ahead is alight by then, and burns up as the turn after ends.
    expect([off.end().train[0], off.end().end().train[0]]).toEqual(["headbutt", null]);
  },
  dead_mans_switch: () => {
    const s = scene({ cars: ["headbutt", "headbutt", "dead_mans_switch"], hand: ["cut_loose"], energy: 3 });
    const off = s.play("cut_loose");
    expect([s.foes[0]! - off.foes[0]!, off.hand, off.energy]).toEqual([2 * HIT, ["dead_mans_switch"], 4]);
  },
  loose_coupling: () => {
    const s = scene({ cars: ["headbutt", "powder_car"], hand: ["loose_coupling"], foes: TWO }).play("loose_coupling");
    expect([s.block, ...s.foes]).toEqual([16, 200 - 18, 200 - 18]);
  },
  ghost_car: () => {
    const s = scene({ cars: ["ghost_car", "kerosene"] });
    const each = taken(s, 4);
    expect(each[2]).toBeGreaterThan(each[1]!);
    expect(each[3]).toBeGreaterThan(each[2]!);
    expect(s.end().end().end().train).toEqual(["ghost_car", "kerosene"]);
  },
  spare_parts: () => {
    const each = taken(scene({ cars: ["headbutt", "wrecking_crane", "spare_parts"] }), 3);
    for (const n of each) expect(n).toBeGreaterThanOrEqual(12);
  },
  scrap_heap: () => {
    const burned = scene({ cars: HEADS(3), draw: ["brace", "brace", "brace", "brace", "brace", "scrap_heap"] }).end({ lever: "wide" }).end();
    expect(burned.foes[0]! - burned.play("scrap_heap").foes[0]!).toBe(5 + 3 * 5);
  },
  twice_cooked: () => {
    const s = scene({ cars: ["headbutt", "headbutt", "twice_cooked"], hand: ["rolling_blaze"] }).play("rolling_blaze").end().end();
    expect(s.hand.filter((k) => k === "headbutt+")).toHaveLength(2);
    expect(s.change({ energy: 0 }).lay("headbutt+", 1).lay("headbutt+", 2).end().train).toEqual(["headbutt+", "headbutt+"]);
  },
  all_change: () => {
    const [with_, without] = [["dead_mans_switch", "headbutt", "headbutt"], ["brace", "headbutt", "headbutt"]].map((cars) => scene({ cars: cars as readonly Held[], hand: ["all_change"] }).play("all_change"));
    expect([200 - with_!.foes[0]!, 200 - without!.foes[0]!, with_!.hand]).toEqual([2 * 2, 0, ["dead_mans_switch", "headbutt", "headbutt"]]);
  },
  carry_on: () => {
    /** The passes the turn after an idle one has, by the hits of a Headbutt that stands behind. */
    const passes = (first: Held): number => {
      const s = scene({ cars: [first, "headbutt"], draw: ["till_the_cows_come_home"], energy: 2 }).end();
      return (s.foes[0]! - s.play("till_the_cows_come_home").foes[0]!) / 2;
    };
    expect(passes("carry_on") - passes("brace")).toBe(2);
  },
  fire_drill: () => {
    const [with_, without] = [["headbutt", "fire_drill"], ["headbutt", "brace"]].map((cars) => scene({ cars: cars as readonly Held[] }).end({ lever: "wide" }).end());
    expect([with_!.train[0], without!.train[0], with_!.end().train[0]]).toEqual(["headbutt", undefined, undefined]);
  },
  go_down_swinging: () => {
    const s = scene({ cars: ["go_down_swinging", "straw_cow"], foes: [bites(30), hits(9)] });
    const next = s.end();
    expect([s.health - next.health, next.train, hints.pairs.go_down_swinging?.line.includes("13 Block")]).toEqual([0, ["go_down_swinging"], true]);
    expect(s.health - scene({ cars: ["brace", "straw_cow"], foes: [bites(30), hits(9)] }).end().health).toBe(9);
  },
  moove_over: () => {
    const s = scene({ cars: ["moove_over", "straw_cow", "headbutt"], foes: [bites(30)] });
    const next = s.move("straw_cow", 3).end();
    expect([s.health - next.health, next.train]).toEqual([0, ["moove_over", "headbutt"]]);
    expect(s.end().train).toEqual(["moove_over", "straw_cow"]);
  },
  emergency_brake: () => {
    const s = scene({ cars: ["emergency_brake", "powder_car"], alight: { 2: 2 }, foes: TWO });
    expect(s.end().end().foes).toEqual([200 - 21, 200 - 21]);
  },
  whistle_stop: () => expect([taken(scene({ cars: ["mail_car", "whistle_stop"] }), 1), taken(scene({ cars: ["whistle_stop", "mail_car"] }), 1)]).toEqual([[8], [0]]),
  porter: () => expect(scene({ cars: ["mail_car", "porter"] }).end().block).toBe(6),
  baggage_car: () => {
    const s = scene({ cars: ["baggage_car", "ticket_punch"], hand: ["brace", "brace", "brace"] });
    expect([s.end().hand.length, s.end().end().hand.length]).toEqual([8, 10]);
    expect(taken(s, 2)[1]).toBeGreaterThan(taken(s, 1)[0]!);
  },
  deja_moo: () => {
    const s = scene({ cars: ["deja_moo"], hand: ["cowlossus"] }).play("cowlossus");
    const hit = 200 - s.foes[0]!;
    expect([hit > 30, 200 - s.end().foes[0]!, s.end().energy]).toEqual([true, 2 * hit, 3]);
  },
  youre_hired: () => {
    const s = scene({ hand: ["youre_hired", "double_shift"], foes: [hits(9, 10), idle()] }).play("youre_hired").lay("double_shift", 2).end();
    // As he joins, as the Double Shift couples behind him, and twice in the pass.
    expect(s.foes[1]).toBe(200 - 4 * 9);
  },
  look_no_hooves: () => {
    const drawn = (cars: readonly Held[]): number => scene({ cars }).end().hand.length;
    expect([drawn(["look_no_hooves", "headbutt"]), drawn(["look_no_hooves", "headbutt", "perpetual_mootion"])]).toEqual([0, 6]);
  },
  return_ticket: () => {
    const once = scene({ hand: ["return_ticket", "steam_hammer"], heat: 10, energy: 3 }).play("return_ticket").play("steam_hammer");
    expect(once.hand).toEqual(["steam_hammer"]);
    expect([200 - once.foes[0]!, 200 - once.play("steam_hammer").foes[0]!]).toEqual([25, 50]);
  },
  pressure_cooker: () => {
    const s = scene({ hand: ["pressure_cooker", "firebox_blast"], block: 14, energy: 1 }).play("pressure_cooker").play("firebox_blast");
    expect([200 - s.foes[0]!, s.block, s.heat]).toEqual([14 * 5, 0, 0]);
  },
  runaway_boiler: () => {
    const s = scene({ hand: ["runaway_boiler", "firebox_blast"], heat: 10 }).play("runaway_boiler").play("firebox_blast");
    expect([200 - s.foes[0]!, s.heat, s.health - s.end().health]).toEqual([2 * 10 * 5, 0, 0]);
  },
  slow_roast: () => {
    const [with_, without] = [["coal_shovel", "stokers_pride", "slow_roast"], ["coal_shovel", "brace", "slow_roast"]].map((cars) => scene({ cars: cars as readonly Held[] }).end());
    expect([200 - with_!.foes[0]!, 200 - without!.foes[0]!]).toEqual([2 * with_!.heat, 2 * without!.heat]);
    expect(with_!.heat).toBeGreaterThanOrEqual(2 * without!.heat);
  },
  branding_iron: () => expect(scene({ cars: ["buckshot", "branding_iron"] }).end().heat).toBe(3),
  iron_hide: () => {
    const s = scene({ cars: ["iron_hide", "cow_tipping"], block: 20 });
    expect([s.end().block, s.end().end().block]).toEqual([23, 26]);
    expect(taken(s, 2)).toEqual([11, 13]);
  },
  ash_blanket: () => {
    const s = scene({ cars: ["ash_hopper", "ash_blanket"] });
    const next = s.end({ lever: "highball" });
    expect([s.foes[0]! - next.foes[0]!, next.block]).toEqual([2 * 15, 2 + 2 * 6]);
  },
  slingshot: () => {
    const s = scene({ hand: ["shake_the_grate", "slingshot"] }).play("shake_the_grate").play("slingshot");
    expect(s.hand).toHaveLength(4);
    expect(s.foes[0]! - s.play("cinder").foes[0]!).toBe(7);
  },
  rivet_gun: () => {
    const s = scene({ hand: ["milk_it", "rivet_gun", "brace", "brace"], flatcars: 5 }).play("milk_it").lay("rivet_gun", 1).lay("brace", 2).lay("brace", 3).end();
    const line = s.said!.cars.find((w) => w.line === true)!;
    expect(line.deals.map((d) => d.n)).toEqual(Array.from({ length: 4 }, () => numberOn("rivet_gun", "played", "hit")));
  },
  mad_cow: () => {
    const s = scene({ cars: ["cowcatcher", "mad_cow"], foes: [hits(1)], block: 5 });
    const next = s.end();
    expect([s.health - next.health, next.cows, s.foes[0]! - next.foes[0]!]).toEqual([0, [1, 1], 5]);
  },
};

describe("what goes well together", () => {
  it.each(Object.entries(PLAYED))("%s", (_, plays) => plays());

  it("is told once for each pair", () => {
    const told = Object.entries(hints.pairs).flatMap(([id, p]) => [...("cards" in p ? p.cards : []), ...("relics" in p ? p.relics : [])].map((x) => [id, x].sort().join(" ")));
    expect(new Set(told).size).toBe(told.length);
  });
});

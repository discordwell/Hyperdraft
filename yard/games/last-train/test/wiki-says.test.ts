// What a person wrote of the foes for the wiki (wiki/entries.ts), against the fights as they are played: whatever a line
// says of a turn, a carriage or a number is asked of the turns the wiki shows beside it. A foe whose line has a number in
// it and nothing here to hold it fails.

import { beforeAll, describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { entriesFrom } from "../../../packages/wiki/bin/entries.ts";
import type { EntriesFrom } from "../../../packages/wiki/src/build-entries.ts";
import { buildEntries } from "../../../packages/wiki/src/build-entries.ts";
import type { Entries, FightRow, FoeEntry, TurnSign } from "../../../packages/wiki/src/entries.ts";
import { signAt, wordOfSign } from "../../../packages/wiki/src/entries.ts";
import type { Index } from "../../../packages/wiki/src/find.ts";
import { find, indexOf, shownOf } from "../../../packages/wiki/src/find.ts";
import { FOES, HARD } from "../content/foes.ts";
import { ACT2_FOES } from "../content/foes/act2.ts";
import { ACT3_FOES } from "../content/foes/act3.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, FIGHTS, card, fight } from "../content/keys.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { flatActs } from "../mechanics/types.ts";
import { fightStart } from "../players/record.ts";
import { hints } from "../wiki/hints.ts";
import { numberOn } from "../wiki/reads.ts";
import { take } from "./helpers/chart-walk.ts";

let from: EntriesFrom;
let e: Entries;
let index: Index;
beforeAll(async () => {
  from = await entriesFrom(readManifest("last-train"), { odds: false });
  e = buildEntries(from);
  index = indexOf(e);
}, 120_000);

// The owner's list of the wiki's gaps, 2026-12-24: 22 signs and 44 words with a sign on them were found by their name alone.
describe("what the signs look like", () => {
  /** What the wiki answers a typed line with, before all else it shows. */
  const answer = (line: string): string => {
    const s = shownOf(find(index, line)!);
    return s.asksFirst ? s.asks[0]!.ask.id : s.groups[0]!.hits[0]!.doc.to;
  };

  // 24 December, a stranger: the words were written and the search went past them: "two arrows in a
  // circle" was answered with the arrow that points at a carriage, "a flame on a line" with Heat.
  it("answers what a sign looks like with that sign", () => {
    const wrong = e.signs.flatMap((s) => (answer(s.looks!) === (wordOfSign(e, s) ?? signAt(s)) ? [] : [`${s.sign}, ${s.looks}: ${answer(s.looks!)}`]));
    expect(wrong).toEqual([]);
  });

  // 25 December, a stranger: "fuel can" was answered with a question on Heat, and "petrol" with nothing.
  it("answers what somebody calls the can on Kerosene's carriage with Kerosene", () => {
    for (const line of ["fuel can", "gas can", "petrol", "jerrycan"]) expect([line, answer(line)]).toEqual([line, "c:kerosene"]);
  });
});

const foe = (id: string): FoeEntry => e.foes.find((f) => f.id === id)!;
const rowsIn = (id: string): readonly Pick<FightRow, "regular" | "hard" | "from">[] => {
  const f = foe(id);
  return f.alone !== undefined ? [f.alone] : e.fights.find((x) => x.id === f.fights[0])!.rows.filter((r) => r.foe === id);
};
const turns = (id: string, nth = 0) => rowsIn(id)[nth]!.regular.turns;
const EIGHT = [1, 2, 3, 4, 5, 6, 7, 8];
/** The turns of the fight on which it shows such a sign. */
const on = (id: string, sign: string, at?: string, nth = 0): number[] =>
  EIGHT.filter((t) => turns(id, nth)[t - (rowsIn(id)[nth]!.from ?? 1)]?.signs.some((s) => s.sign === sign && (at === undefined || s.at?.includes(at) === true)) === true);
const signs = (id: string, sign: string): readonly TurnSign[] => turns(id).flatMap((t) => t.signs.filter((s) => s.sign === sign));
const numbers = (id: string, sign: string): string[] => [...new Set(signs(id, sign).map((s) => s.n ?? ""))];
const takes = (id: string, nth = 0): number[] => turns(id, nth).map((t) => t.takes ?? 0);
/** The turns it hits for more on than on those beside them. */
const greatest = (id: string, nth = 0): number[] => EIGHT.filter((t) => [t - 1, t + 1].every((x) => x < 1 || x > 8 || takes(id, nth)[t - 1]! > takes(id, nth)[x - 1]!));
const health = (id: string): number => Number(foe(id).health.regular);

/** What each line says, by its foe: null where it holds. */
const CLAIMS: Readonly<Record<string, () => void>> = {
  yard_bull: () => expect([on("yard_bull", "drag"), numbers("yard_bull", "drag")]).toEqual([[2, 5, 8], ["1"]]),
  heeler: () => {
    expect([on("heeler", "car-hit", "back", 0), on("heeler", "car-hit", "back", 1)]).toEqual([[2, 4, 6, 8], [3, 5, 7]]);
    expect([on("heeler", "hit", undefined, 0), on("heeler", "hit", undefined, 1)]).toEqual([[3, 5, 7], [1, 4, 6, 8]]);
  },
  fence_rider: () => {
    for (const t of EIGHT) expect([0, 1, 2].map((k) => (on("fence_rider", "car-hit", "front", k).includes(t) ? "front" : on("fence_rider", "hit", undefined, k).includes(t) ? "you" : "back")).sort(), `turn ${t}`).toEqual(["back", "front", "you"]);
  },
  rustler: () => expect([on("rustler", "board", "last"), on("rustler", "car-hit", "stands on")]).toEqual([[1, 4, 7], [2, 5, 8]]),
  cow_tipper: () => expect([on("cow_tipper", "board", "middle"), on("cow_tipper", "tip")]).toEqual([[1, 4, 7], [3, 6]]),
  notice_imp: () => {
    expect([on("notice_imp", "board", "third"), on("notice_imp", "hit", "each loaded"), numbers("notice_imp", "hit").includes("3")]).toEqual([[1], [2, 4, 6, 8], true]);
    for (const t of [3, 5, 7]) expect(takes("notice_imp")[t - 1]!).toBeGreaterThan(takes("notice_imp")[t]!);
  },
  gandy_dancer: () => {
    expect([on("gandy_dancer", "drag"), on("gandy_dancer", "grit", "every foe"), numbers("gandy_dancer", "grit")]).toEqual([[1, 4, 7], [3, 6], ["1"]]);
    expect(takes("gandy_dancer")[1]!).toBeGreaterThan(takes("gandy_dancer")[0]!);
  },
  bronc_rider: () => expect(on("bronc_rider", "car-hit", "hits hardest")).toEqual([2, 4, 6, 8]),
  brand_inspector: () => expect([on("brand_inspector", "board", "front"), on("brand_inspector", "car-hit", "stands on")]).toEqual([[1, 4, 7], [3, 6]]),
  ramrod: () => {
    expect([on("ramrod", "car-hit", "front"), on("ramrod", "car-hit", "back"), on("ramrod", "arrive")]).toEqual([[2, 5, 8], [2, 5, 8], [3]]);
    expect(turns("ramrod")[5]!.signs.filter((s) => s.sign === "hit")).toHaveLength(2);
  },
  milk_train: () => expect(EIGHT.filter((t) => takes("milk_train")[t - 1]! > 20)).toEqual([3, 6]),
  hangman: () => {
    expect(on("hook_car", "hook")).toEqual([1, 3, 5, 7]);
    expect(Math.round(health("hangman") / health("hook_car"))).toBe(3);
  },
  hook_car: () => expect(on("hook_car", "hook")).toEqual([1, 3, 5, 7]),
  // Nothing is drunk here, so each bottle he gives is one he drinks.
  medicine_show: () => {
    expect(on("medicine_show", "bottle")).toEqual(EIGHT);
    expect(takes("medicine_show")[4]!).toBeGreaterThan(takes("medicine_show")[1]!);
  },
  // Here no bet is met, so each turn shows a new start.
  riverboat_queen: () => {
    const { first, step } = FOES.riverboat_queen.data.bets!;
    const starts = turns("riverboat_queen").map((t) => Number(t.signs.find((s) => s.sign === "bet")!.n));
    const by = starts.slice(1).map((n, i) => n - starts[i]!);
    expect([on("riverboat_queen", "bet"), starts[0], by[0], by.at(-1)! > step]).toEqual([EIGHT, first, step, true]);
  },
  devil_moon: () => {
    expect(FOES.devil_moon.data.moon).toEqual({ counts: [0, 1, 2], kept: 3 });
    expect([on("devil_moon", "car-hit", "back"), on("devil_moon", "hit")]).toEqual([[1, 4, 7], [2, 3, 5, 6, 8]]);
    expect([takes("devil_moon")[2]! > Math.max(...takes("devil_moon").slice(0, 2)), takes("devil_moon")[5]! > Math.max(...takes("devil_moon").slice(3, 5))]).toEqual([true, true]);
  },
  model_one: () => {
    const by = turns("model_one").slice(1).map((t, k) => t.takes! - turns("model_one")[k]!.takes!);
    expect(by[0]).toBe(3);
    expect(by.at(-1)!).toBeGreaterThan(3);
  },
  committee_man: () => expect([on("committee_man", "car-hit", "front"), on("committee_man", "hit")]).toEqual([[1, 3, 5, 7], [2, 4, 6, 8]]),
  chair: () => expect([on("chair", "car-hit", "third"), on("chair", "hit")]).toEqual([[2, 4, 6, 8], [1, 3, 5, 7]]),
  wire_stringer: () => expect(ACT2_FOES.wire_stringer.data.calls.foe).toBe("fence"),
  fence: () => expect([on("fence", "hit"), ACT2_FOES.fence.data.inWay]).toEqual([[], true]),
  repo_man: () => expect([on("repo_man", "board", "third"), on("repo_man", "car-hit", "stands on")]).toEqual([[1], [2, 4, 6, 8]]),
  bailiff: () => expect([on("bailiff", "rob"), numbers("bailiff", "rob")]).toEqual([[1, 3, 5, 7], ["2"]]),
  tuba: () => expect([on("tuba", "board", "back"), on("tuba", "car-hit", "stands on")]).toEqual([[1], [3, 5, 7]]),
  vulture: () => {
    for (const k of [0, 1, 2]) {
      const [first] = on("vulture", "hook", "most Block", k);
      expect(takes("vulture", k)[first!]!, `the turn after it takes one, bird ${k}`).toBeGreaterThan(Math.max(...takes("vulture", k).slice(0, first)));
    }
  },
  drum: () => {
    expect([on("drum", "grit", "every foe"), numbers("drum", "grit")]).toEqual([[2, 4, 6, 8], ["3"]]);
    expect(health("drum") * 2).toBeLessThan(health("tuba"));
  },
  cold_front: () => expect([on("cold_front", "halve"), on("cold_front", "freeze", "last")]).toEqual([[1, 4, 7], [1, 4, 7]]),
  model_two: () => expect(on("model_two", "car-hit", "front")).toEqual([3, 6]),
  auditor: () => expect(turns("auditor").map((t) => t.signs.find((s) => s.at?.includes("each loaded"))?.n ?? null)).toEqual([null, "3", null, "5", "3", null, "5", "3"]),
  turntable: () => expect(on("turntable", "turn")).toEqual([2, 5, 8]),
  bessemer: () => {
    expect(ACT2_FOES.bessemer.data.bursts).toEqual({ at: 8, step: 4, per: 10 });
    expect(on("bessemer", "ash")).toEqual([1, 4, 7]);
  },
  company_town: () => expect([on("company_town", "build"), on("company_town", "hit"), on("company_town", "car-hit", "back")]).toEqual([[1, 2], EIGHT, EIGHT]),
  copy_works: () => expect([on("copy_works", "cast"), on("copy_works", "hit")]).toEqual([[1, 3, 5, 7], EIGHT]),
  // 24 December: the word that builds a model never read how much harder than the last it was to hit.
  town_model: () => {
    expect(signs("town_model", "grit").map((s) => Number(s.n)).filter((n) => n < 2)).toEqual([]);
    const [one, two] = rowsIn("town_model").map((r) => r.regular.turns[0]!.takes!);
    expect(two! - one!).toBe(FOES.company_town.data.town!.harder);
  },
  outrider: () => expect(on("outrider", "car-hit", "blue")).toEqual([2, 4, 6, 8]),
  outrider_white: () => expect(on("outrider_white", "car-hit", "white")).toEqual([1, 3, 5, 7]),
  outrider_yellow: () => expect(on("outrider_yellow", "car-hit", "yellow")).toEqual([2, 4, 6, 8]),
  tie_burner: () => {
    expect([on("tie_burner", "light", "front"), on("tie_burner", "drag"), numbers("tie_burner", "drag")]).toEqual([[1, 4, 7], [1, 4, 7], ["1"]]);
    expect(greatest("tie_burner")).toEqual([2, 5, 8]);
  },
  coyote: () => {
    expect([on("coyote", "board", "back"), on("coyote", "board", "hits hardest")]).toEqual([[1], [2, 4, 6, 8]]);
    expect(ACT3_FOES.coyote.data.mad).toBeGreaterThan(0);
  },
  hound: () => {
    expect(ACT3_FOES.hound.cycle.map((m) => JSON.stringify(m).includes("pack"))).toEqual([true, true, true]);
    expect(greatest("hound")).toEqual([2, 5, 8]);
  },
  night_rider: () => {
    for (const k of [0, 1]) expect(takes("night_rider", k).map((n) => n > 0)).toEqual([true, false, true, true, false, true, true, false]);
    expect(takes("night_rider")[2]!).toBeGreaterThan(takes("night_rider")[0]! * 2);
  },
  night_herd: () => expect(ACT3_FOES.night_herd.data.herd.spared).toBe(2),
  mail_engine: () => expect([on("mail_engine", "hit"), greatest("mail_engine")]).toEqual([EIGHT, [2, 4, 6, 8]]),
  gun_car: () => expect(signs("gun_car", "hit").map((s) => s.times)).toEqual([3, 2, 3, 2, 3, 2, 3, 2]),
  mail_van: () => expect([on("mail_van", "freeze", "third"), on("mail_van", "grit", "every foe"), numbers("mail_van", "grit"), on("mail_van", "hit")]).toEqual([[1, 3, 5, 7], [2, 4, 6, 8], ["2"], []]),
  trestle_foreman: () => expect([on("trestle_foreman", "hit"), rowsIn("sawyer").length]).toEqual([EIGHT, 2]),
  sawyer: () => expect([on("sawyer", "cut", undefined, 0), on("sawyer", "cut", undefined, 1)]).toEqual([[1, 3, 5, 7], [2, 4, 6, 8]]),
  hangmans_widow: () => expect([on("her_hook", "hook", undefined, 0), on("her_hook", "hook", undefined, 1)]).toEqual([[1, 3, 5, 7], [2, 4, 6, 8]]),
  devil: () => expect([on("devil", "hit"), on("devil", "drag"), on("devil", "pull"), on("devil", "guard")]).toEqual([EIGHT, [1, 3, 5, 7], [2, 4, 6, 8], [2, 4, 6, 8]]),
  devil_table: () => expect([on("devil_table", "hit"), on("devil_table", "car-hit")]).toEqual([[1, 3, 4, 6, 7], [2, 5, 8]]),
  devil_aboard: () => expect([on("devil_aboard", "kick"), on("devil_aboard", "hit")]).toEqual([EIGHT.slice(1), EIGHT]),
};

/** The turns any foe of its kind in the fight shows such a sign. */
const any = (id: string, sign: string, at?: string): number[] => EIGHT.filter((t) => rowsIn(id).some((_, nth) => on(id, sign, at, nth).includes(t)));
const after = (ts: readonly number[]): number[] => ts.map((t) => t + 1);
/** What a foe's hits come to over eight turns, on her and on her carriages. */
const deals = (id: string): number => [...signs(id, "hit"), ...signs(id, "car-hit")].reduce((n, s) => n + Number(s.n) * (s.times ?? 1), 0);
const bottles = (n: number): number[] => EIGHT.filter((t) => (FOES.medicine_show.data.bottles![t - 1] ?? FOES.medicine_show.data.bottles!.at(-1)!).length >= n);
const lights = (id: string, at: string): boolean => any(id, "light", at).length > 0;
const blue = (k: CardKey): boolean => KINDS[k].paint === "azure";
const ADVICE = null;

/**
 * The hints for a foe (wiki/hints.ts): the turns its line names, in the line's order, as the turns its moves fall on, or
 * `ADVICE` where a turn is only when to be ready; and what else the line says that no question and no claim above holds.
 */
const HINTED: Readonly<Record<string, { readonly turns?: () => readonly (readonly number[] | null)[]; readonly holds?: () => boolean }>> = {
  yard_bull: { turns: () => [ADVICE, on("yard_bull", "drag"), after(on("yard_bull", "drag"))], holds: () => takes("yard_bull")[2]! > takes("yard_bull")[1]! && takes("yard_bull")[5]! > takes("yard_bull")[2]! },
  heeler: { turns: () => [any("heeler", "car-hit", "back")] },
  brand_hand: { holds: () => on("brand_hand", "board", "front")[0] === 1 && on("brand_hand_rear", "board", "back")[0] === 1 },
  rustler: { turns: () => [any("rustler", "board", "last"), any("rustler", "board", "last").slice(1)] },
  cow_tipper: { turns: () => [any("cow_tipper", "board", "middle"), any("cow_tipper", "board", "middle").slice(1)] },
  notice_imp: { turns: () => [on("notice_imp", "board", "third")] },
  rodeo_clown: { holds: () => FOES.rodeo_clown.data.inWay === true && deals("bronc_rider") > 2 * deals("rodeo_clown") },
  brand_inspector: { turns: () => [on("brand_inspector", "car-hit", "stands on"), on("brand_inspector", "board", "front").slice(1)] },
  ramrod: { turns: () => [on("ramrod", "car-hit", "front")] },
  milk_train: { turns: () => [greatest("milk_train")] },
  medicine_show: { turns: () => [bottles(2), bottles(3)] },
  model_one: { turns: () => [ADVICE, ADVICE, ADVICE, ADVICE] },
  rail_gang: { turns: () => [greatest("rail_gang")], holds: () => on("rail_gang", "drag").join() === "1,3,5,7" },
  bailiff: { turns: () => [on("bailiff", "rob")] },
  repo_man: { turns: () => [on("repo_man", "board", "third"), on("repo_man", "car-hit", "stands on")] },
  slag_ladle: { holds: () => lights("slag_ladle", "front") && lights("slag_ladle", "hits hardest") },
  cold_front: { turns: () => [on("cold_front", "halve")] },
  model_two: { turns: () => [on("model_two", "car-hit", "front")] },
  auditor: { turns: () => [on("auditor", "board", "third"), on("auditor", "hit", "each loaded")] },
  turntable: { turns: () => [on("turntable", "turn"), on("turntable", "turn").slice(1), on("turntable", "drag"), after(on("turntable", "drag"))] },
  copy_works: { turns: () => [on("copy_works", "cast"), EIGHT.filter((t) => !on("copy_works", "cast").includes(t))] },
  outrider: { holds: () => 2 * hitters.filter(blue).length > hitters.length },
  tie_burner: { turns: () => [greatest("tie_burner")] },
  hound: { turns: () => [greatest("hound"), greatest("hound")] },
  night_rider: { turns: () => [on("night_rider", "guard"), after(on("night_rider", "guard"))] },
  mail_engine: { turns: () => [greatest("mail_engine")] },
  drover: { turns: () => [after(on("drover", "drag"))], holds: () => on("drover", "car-hit", "middle").join() === after(on("drover", "drag")).filter((t) => t <= 8).join() },
  trestle_foreman: { holds: () => deals("trestle_foreman") > 3 * deals("sawyer") },
};
const hitters = CARD_KEYS.filter((k) => flatActs(KINDS[k].coupled[0]).some((a) => a.do === "hit"));

/** What a line says of Hard alone, and the word of a foe's row that makes it so (content/foes.ts). */
const ON_HARD = [[/moves before a Highball/, "quick"], [/moves before it falls/, "parting"], [/can't fall while they sing/, "sings"], [/more wait behind/, "behind"], [/Strength gets past your Block/, "past"]] as const;

// The owner: a hint that is not true is worse than none.
it("a hint for a foe names the turns its moves fall on, and says nothing else that is not so", () => {
  const wrong = Object.entries(hints.helps).flatMap(([id, line]) => {
    const { turns, holds } = HINTED[id] ?? {};
    const named = (line.match(/turns? \d+(?:(?:, | and | to | or )\d+)*/g) ?? []).map((x) => x.match(/\d+/g)!.map(Number));
    const fall = turns?.() ?? [];
    const own = Object.values(FIGHTS).filter((f) => f.room.some((x) => (typeof x === "string" ? x : x.foe) === id)).flatMap((f) => f.room.map((x) => HARD[typeof x === "string" ? x : x.foe]));
    return [
      ...(named.length === fall.length ? [] : [`${id} names ${named.length} turns, ${fall.length} are held here`]),
      ...named.flatMap((ts, i) => (fall[i] == null || fall[i].filter((t) => t <= Math.max(...ts)).join() === ts.join() ? [] : [`${id}: turn ${ts.join()}, and it is ${fall[i].join()}`])),
      ...(holds?.() === false ? [`${id}: ${line}`] : []),
      ...ON_HARD.filter(([says, word]) => says.test(line) && !own.some((f) => f.data[word] !== undefined)).map(([, word]) => `${id} is not ${word} on Hard`),
    ];
  });
  expect(wrong).toEqual([]);
  // "After three times it has done as much, and it goes on."
  expect(3 * numberOn("headbutt", "coupled", "hit")).toBe(numberOn("headbutt", "played", "hit"));
});

describe("what a person wrote of the foes", () => {
  it("holds in the fights as they are played", () => {
    // Every one that does not hold is told, not only the first.
    const wrong = Object.entries(CLAIMS).flatMap(([id, claim]) => {
      try {
        claim();
        return [];
      } catch (e) {
        return [`${id}: ${(e as Error).message}`];
      }
    });
    expect(wrong).toEqual([]);
  });

  // 24 December, a player: on Hard the Devil's dinner was 11 in the table of his turns, Regular's number, for
  // hits of 16, 26 and 41, and what a turn takes was a dash; the Copy Works' copies the same.
  it("has the number a move that counts places or copies hits for, and what each turn takes, on each difficulty", () => {
    for (const [id, key] of [["devil_table", "a3_devil_table"], ["copy_works", "a2_copies"]] as const)
      for (const difficulty of ["regular", "hard"] as const) {
        let s = fightStart(game, { caseId: fight(key), deck: Array.from({ length: 30 }, () => ({ card: card("brace"), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty });
        const took = EIGHT.map(() => {
          const was = s.run.hp;
          s = take(s, "endTurn:").state;
          return was - s.run.hp;
        });
        const said = rowsIn(id)[0]![difficulty]!.turns;
        // A hit on a carriage has its number, and is no part of what she loses while one is there to take it.
        expect(said.map((t, i) => (t.signs.some((x) => x.sign === "car-hit") ? took[i] : t.takes)), `${id} on ${difficulty}`).toEqual(took);
        expect(said.map((t) => t.signs.filter((x) => x.tone === "hurts").reduce((n, x) => n + Number(x.n) * (x.times ?? 1), 0)), `${id} on ${difficulty}, its signs`).toEqual(took);
      }
  });
});

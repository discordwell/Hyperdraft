// What a person wrote of the foes for the wiki (wiki/entries.ts), against the fights as they are played: whatever a line
// says of a turn, a carriage or a number is asked of the turns the wiki shows beside it. A foe whose line has a number in
// it and nothing here to hold it fails.

import { beforeAll, describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { entriesFrom } from "../../../packages/wiki/bin/entries.ts";
import type { EntriesFrom } from "../../../packages/wiki/src/build-entries.ts";
import { buildEntries } from "../../../packages/wiki/src/build-entries.ts";
import type { Entries, FightRow, FoeEntry, TurnSign } from "../../../packages/wiki/src/entries.ts";
import { bare, signAt, wordOfSign } from "../../../packages/wiki/src/entries.ts";
import type { Index } from "../../../packages/wiki/src/find.ts";
import { find, indexOf, shownOf } from "../../../packages/wiki/src/find.ts";
import { SIGN_SAYS, TRAIT_SIGNS } from "../client/foe-signs.ts";
import { FOES } from "../content/foes.ts";
import { game } from "../content/index.ts";
import { card, fight } from "../content/keys.ts";
import { fightStart } from "../players/record.ts";
import { take } from "./helpers-old/chart-walk.ts";
import { ACT2_FOES } from "../content/foes/act2.ts";
import { ACT3_FOES } from "../content/foes/act3.ts";

let from: EntriesFrom;
let e: Entries;
let index: Index;
beforeAll(async () => {
  from = await entriesFrom(readManifest("last-train"));
  e = buildEntries(from);
  index = indexOf(e);
}, 120_000);

// The owner's list of the wiki's gaps, 2026-12-24: 22 signs and 44 words with a sign on them were found by their name alone.
describe("what the signs look like", () => {
  it("says it of every sign and of every word with one, in two to five words and none of its name's", () => {
    const words = (s: string): string[] => s.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3);
    const drawn = [...e.signs.map((s) => ({ id: s.sign, name: s.name, looks: s.looks })), ...e.words.filter((w) => w.sign !== undefined).map((w) => ({ id: w.id, name: w.name, looks: from.own?.signLooks?.[w.sign!] }))];
    expect(drawn.length).toBeGreaterThan(60);
    expect(drawn.filter((s) => s.looks === undefined).map((s) => s.id)).toEqual([]);
    for (const s of drawn) {
      const n = s.looks!.split(" ").length;
      expect(n >= 2 && n <= 5, `${s.id}: ${s.looks}`).toBe(true);
    }
    for (const s of e.signs) expect(words(s.looks!).filter((w) => words(s.name).includes(w)), `${s.sign}: ${s.looks}`).toEqual([]);
  });

  /** What the wiki answers a typed line with, before all else it shows. */
  const answer = (line: string): string => {
    const s = shownOf(find(index, line)!);
    return s.asksFirst ? s.asks[0]!.ask.id : s.groups[0]!.hits[0]!.doc.to;
  };
  /** Where a sign stands: the word it is the sign of, or its place among the signs. */
  const placeOf = (sign: string): string => ((s) => wordOfSign(e, s) ?? signAt(s))(e.signs.find((s) => s.sign === sign)!);

  // Regression (a stranger's look, 2026-12-24): the words were written and the search went past them: "two arrows in a
  // circle" was answered with the arrow that points at a carriage, "a flame on a line" with Heat.
  it("answers what a sign looks like with that sign", () => {
    const wrong = e.signs.flatMap((s) => (answer(s.looks!) === (wordOfSign(e, s) ?? signAt(s)) ? [] : [`${s.sign}, ${s.looks}: ${answer(s.looks!)}`]));
    expect(wrong).toEqual([]);
  });

  // The same stranger's own words, written down before he read any of ours.
  it("answers what somebody calls a sign who has read none of this", () => {
    const said = { fist: "grit", crosshair: "aim", "fish hook": "hook", "sword on a cart": "car-hit", "sword on wheels": "car-hit", "ball and chain": "drag", "flame on a line": "light", feather: "air", hourglass: "later", skull: "falls" };
    expect(Object.keys(said).map((line) => [line, answer(line)])).toEqual(Object.entries(said).map(([line, sign]) => [line, sign === "aim" ? "t:aim" : placeOf(sign)]));
  });

  // Regression (a stranger's look, 2026-12-25): "fuel can" was answered with a question on Heat, "gas can" with the Brass
  // Boiler and "petrol" with nothing, though a can of it is what Kerosene shows.
  it("answers what somebody calls the can on Kerosene's carriage with Kerosene", () => {
    expect(["fuel can", "gas can", "petrol can", "petrol", "jerrycan"].map((line) => [line, answer(line)])).toEqual(["fuel can", "gas can", "petrol can", "petrol", "jerrycan"].map((line) => [line, "c:kerosene"]));
  });

  it("has every sign the fight draws, by the name its drawing has there", () => {
    const has = new Set([...e.signs, ...e.words].map((s) => s.sign));
    expect([...Object.keys(SIGN_SAYS), ...Object.values(TRAIT_SIGNS).map((s) => s.glyph)].filter((sign) => !has.has(sign))).toEqual([]);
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
  // Nothing is drunk here, so each bottle he gives is one he drinks (foes/show.test.ts plays the ones she drinks).
  medicine_show: () => {
    expect(on("medicine_show", "bottle")).toEqual(EIGHT);
    expect(takes("medicine_show")[4]!).toBeGreaterThan(takes("medicine_show")[1]!);
  },
  // What a bet does once it is met or not is played in foes/queen.test.ts; here no bet is met, so each turn shows a new start.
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
  town_model: () => expect(signs("town_model", "grit").map((s) => Number(s.n)).filter((n) => n < 2)).toEqual([]),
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

const COUNTED = /\d|\b(one|two|three|every|each|half|third|second|once|twice)\b/i;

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

  // Regression (a player's look, 2026-12-24): on Hard the Devil's dinner was 11 in the table of his turns, Regular's number, for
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

  it("has every line that counts something held here", () => {
    const counts = e.foes.filter((f) => COUNTED.test(bare(`${f.rule} ${f.hint ?? ""}`))).map((f) => f.id);
    // Each of these is said of a rule that is no turn: who stands in the way, what a hit costs, half a card's damage, what stops the thrown house (foes/house.test.ts).
    const plain = ["brand_hand", "brand_hand_rear", "rodeo_clown", "slag_ladle", "rail_gang", "her_hook", "drover", "company_house"];
    expect(counts.filter((id) => CLAIMS[id] === undefined && !plain.includes(id))).toEqual([]);
  });

  it("says the numbers of the cards and the rules as they stand", () => {
    const card = (id: string) => e.cards.find((c) => c.id === id)!;
    const sides = (id: string): string[] => card(id).tiers[0].text.map((s) => bare(s.text));
    const rules = (id: string): string => bare([e.words.find((w) => w.id === id)!.short, ...(e.words.find((w) => w.id === id)!.exact ?? [])].join(" "));
    const plain = (id: string): string => e.words.find((w) => w.id === id)!.plain!;
    // One card thrown, or two turns of it on the train: as it couples, and in the two passes after.
    const [thrown, coupled] = sides("headbutt").map((t) => Number(t.match(/\d+/)![0])) as [number, number];
    expect(thrown).toBe(coupled * 3);
    const step = (sign: string): string => bare(e.how!.turn.find((s) => s.shows?.[0] === `glyph:${sign}`)!.text);
    expect(step("highball")).toMatch(/^For 1 energy .*for every carriage that worked.*comes back when you shuffle.*burns you for 2/);
    expect(step("fire")).toMatch(/^For 3 energy/);
    expect(rules("highball")).toContain("one Cinder for every carriage that activated");
    expect([rules("cinder").includes("costs you 2 health"), plain("cinder").includes("burns you for 2")]).toEqual([true, true]);
    expect([rules("energy").includes("get 3 each turn"), rules("draw-pile").includes("five cards"), rules("wide-open").includes("costs 3 energy")]).toEqual([true, true, true]);
    expect(["energy", "start-of-turn", "wide-open"].map((w) => /\b3\b/.test(plain(w)))).toEqual([true, true, true]);
    expect(card("handful_of_coal").tiers[0].cost).toBe("0");
    expect([card("headbutt").starts, card("brace").starts]).toEqual([5, 5]);
    expect(e.stops.length).toBeGreaterThan(5);
  });
});

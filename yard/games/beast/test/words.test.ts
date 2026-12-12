// The pen's words (synthesis 3, 2.4 and 11.1; T4 unit "words"): every card's text rendered from its operations at both
// tiers, the narration's line for each of the pen's events, the door's names on the play control (LN24), and what the
// pen shows of itself (ask T3-pen-push): the bars over the push inside, the days, the pot, Hype, the powers down, and
// each thing's push and whether it runs at the press. The cards are the probe pack's 32 kinds as `cardDefOf` makes
// them, on the scaffold's chassis, with the real `pen` and a stand-in for the dare's words (the dare unit's).

import { describe, expect, it } from "vitest";
import type { CardDef, Game, Mechanic } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, cardTextAt, newRun, observe, seed, step, topTier } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import type { KindKey, KindOp } from "../mechanics/pen/cards.ts";
import { game as pack } from "../content/index.ts";
import { KINDS, PREFIX, cardDefOf, kindId } from "../mechanics/pen/cards.ts";
import { pen } from "../mechanics/pen/index.ts";
import { press } from "../mechanics/pen/press.ts";
import { PEN_TUNING } from "../mechanics/pen/tuning.ts";
import type { PenView } from "../mechanics/pen/words.ts";
import { doorName, numberWord, penCardOpText, penNarrate, penSay, penSayIn, penTell, penView } from "../mechanics/pen/words.ts";
import type { PenState, ThingView } from "../mechanics/types.ts";
import { DARE, NO_TROPHIES, PEN, PEN_EVENTS } from "../mechanics/types.ts";
import { fakeRoom, penWith } from "./helpers/fake-room.ts";
import { TROPHIES } from "../content/relics.ts";

const KEYS = Object.keys(KINDS) as KindKey[];

/** The dare's bet in words of its own, so a dare card renders; nothing of the pen's. */
const bet: Mechanic = {
  id: DARE, role: "risk", secondWay: false, writes: [DARE], tuning: {}, rules: [], check: () => [], hooks: {},
  cardOp: { apply: () => {}, text: (_ev, _n, said) => `a dare on ${said(() => "")}` },
};

/** The 32 kinds on the scaffold's chassis, worded by the pen. */
function wordsGame(): Game {
  const cards = { ...scaffold.content.cards, ...Object.fromEntries(KEYS.map((k) => [kindId(k), cardDefOf(k)])) };
  return { ...scaffold, content: { ...scaffold.content, cards }, rules: { ...scaffold.rules, mechanics: { defining: pen, risk: bet } } };
}

const game = wordsGame();
const card = (k: KindKey): CardDef => game.content.cards[kindId(k)]!;
const textAt = (k: KindKey, tier: number): string => cardTextAt({ game, combat: null }, card(k), tier);

/** A clause as the card prints it: one sentence. */
const sentence = (clause: string): string => `${clause.charAt(0).toUpperCase()}${clause.slice(1)}.`;
/** A pen operation's clause, its amount said as core says a whole number. */
const clause = (ev: string, n: number): string => penCardOpText(ev, n, (noun) => [String(n), noun(n)].filter((w) => w !== "").join(" "));

describe("a card's words, rendered from its operations", () => {
  it("every kind has words at both tiers: whole sentences, none empty, nothing unbuilt", () => {
    expect(topTier(game)).toBe(1);
    for (const k of KEYS) {
      for (const tier of [0, 1]) {
        const text = textAt(k, tier);
        expect([k, tier, text]).toEqual([k, tier, expect.stringMatching(/^[A-Z].*\.$/)]);
        // No sentence is empty: core makes an empty clause a stray "." of its own.
        expect([k, tier, text.split(/(?<=\.) /).filter((s) => s.replace(/[.\s]/g, "") === "")]).toEqual([k, tier, []]);
        expect(text).not.toMatch(/not built|undefined|NaN|\[object/);
      }
    }
  });

  // Regression (the first-timer, T7 r3, 2026-12-12): Squeeze In ("put up 5 bars for each thing in the pen") put up none
  // with two things marked to run in at the press, and nothing on the card said that only those in the pen now count.
  it("a card that counts the things in the pen says it counts those in it now: one that runs in at the press is not", () => {
    expect(textAt("squeeze_in", 0)).toMatch(/^Put up 5 bars for each thing in the pen now\./);
    expect(textAt("head_count", 0)).toMatch(/^Draw a card for each thing in the pen now, at most 3 cards\./);
  });

  it("the starter reads as section 3 says, at both tiers", () => {
    const want: Readonly<Record<"surprise" | "put_up_bars" | "lean" | "duck" | "hello", readonly [string, string]>> = {
      surprise: ["Pick a thing. Frighten it 5. Loud 1.", "Pick a thing. Frighten it 7. Loud 1."],
      put_up_bars: ["Put up 6 bars. Loud 1.", "Put up 9 bars. Loud 1."],
      lean: ["Gain 5 Block. Put up 2 bars.", "Gain 7 Block. Put up 3 bars."],
      // LN153 (T7 r4): Duck is the starter's answer to a thing frightened too far.
      duck: ["Gain 6 Block. Everything past its nerve calms back down to it.", "Gain 9 Block. Everything past its nerve calms back down to it."],
      hello: ["Loud 4.", "Loud 6."],
    };
    for (const [k, [base, up]] of Object.entries(want)) expect([k, textAt(k as KindKey, 0), textAt(k as KindKey, 1)]).toEqual([k, base, up]);
  });

  it("each kind's words are its operations' clauses in order, each a sentence: a pick first on an aimed card, its Loud number last", () => {
    for (const k of KEYS) {
      const kind = KINDS[k];
      for (const [tier, face] of [[0, kind.base], [1, kind.upgraded]] as const) {
        const text = textAt(k, tier);
        const pens = (face.ops as readonly KindOp[]).flatMap((o) => ("pen" in o ? [sentence(clause(o.pen, o.n))] : []));
        const wanted = [...(kind.aimed ? [sentence(clause("aimed", 0))] : []), ...pens, ...(face.loud > 0 ? [`Loud ${face.loud}.`] : [])];
        let from = 0;
        for (const s of wanted) {
          const at = text.indexOf(s, from);
          expect([k, tier, s, at >= from]).toEqual([k, tier, s, true]);
          from = at + s.length;
        }
        expect([k, tier, text.startsWith("Pick a thing.")]).toEqual([k, tier, kind.aimed]);
      }
    }
  });

  it("a quiet card never says Loud; a loud card says its Loud number once, after everything it does", () => {
    for (const k of KEYS) {
      for (const [tier, face] of [[0, KINDS[k].base], [1, KINDS[k].upgraded]] as const) {
        const text = textAt(k, tier).replace(/ Exhaust\.$/, "");
        if (face.loud === 0) expect([k, tier, text]).toEqual([k, tier, expect.not.stringContaining("Loud")]);
        else expect([k, tier, text.endsWith(`Loud ${face.loud}.`), text.split("Loud").length - 1]).toEqual([k, tier, true, 1]);
      }
    }
    expect(clause("loud", 0)).toBe("");
  });

  it("the trophies read by the pen (Indoor Voice, the Biscuit Tin, the Bullhorn) are named on no card", () => {
    for (const k of KEYS) for (const tier of [0, 1]) expect(textAt(k, tier)).not.toMatch(/Indoor Voice|Biscuit|Bullhorn/i);
  });

  it("every event the pen's cards carry has words of its own, and an unknown one is said as its name", () => {
    const evs = new Set(KEYS.flatMap((k) => [...KINDS[k].base.ops, ...KINDS[k].upgraded.ops].flatMap((o: KindOp) => ("pen" in o ? [o.pen] : []))));
    for (const ev of evs) expect([ev, clause(ev, 3)]).toEqual([ev, expect.not.stringMatching(new RegExp(`^${ev}$`))]);
    expect(clause("teleport", 3)).toBe("teleport");
  });

  it("an amount per a core count is said as core says it", () => {
    const said = penCardOpText("bars", { base: 1, per: 2, of: { count: "handSize" } } as never, (noun) => `1 ${noun(1)}, plus 2 for each card in your hand`);
    expect(said).toBe("put up 1 bar, plus 2 for each card in your hand");
  });

  it("the cards' keys and names keep their own: every kind is the pack's, under its prefix", () => {
    for (const k of KEYS) expect(String(card(k).id)).toBe(`${PREFIX}${k}`);
  });
});

describe("the narration's lines and the door's names", () => {
  it("the lines of 11.1: a thing runs in, the door shuts, the pen bursts, a day is chalked", () => {
    const w = CHASSIS_WORDS;
    expect(penTell({ by: PEN, ev: "ran", n: 9, about: { foe: 1 as never } }, w)).toBe("A thing runs into the pen, pushing 9.");
    expect(penTell({ by: PEN, ev: "shut", n: 3 }, w)).toBe("The door shuts on three.");
    expect(penTell({ by: PEN, ev: "burst", n: 2 }, w)).toBe("The pen bursts, and the two in it get out.");
    // The door's days, never "Day forty." (T5 r2, S9 and L13: it read as the run's day beside "Act 1, day 1").
    expect(penTell({ by: PEN, ev: "chalked", n: 40 }, w)).toBe("The door has 40 days on it.");
    expect(penTell({ by: PEN, ev: "chalked", n: 1 }, w)).toBe("The door has 1 day on it.");
    expect(penTell({ by: DARE, ev: "shut", n: 2 }, w)).toBeNull();
  });

  it("every event the press emits has a line, and with the things' names each says who", () => {
    for (const ev of PEN_EVENTS) expect([ev, penSay(ev, 2)]).toEqual([ev, expect.stringMatching(/^[A-Z].*\.$/)]);
    expect(penSay("ran", 9, ["Hall Moth 1"])).toBe("Hall Moth 1 runs into the pen, pushing 9.");
    expect(penSay("lured", 4, ["Night Guard 3"])).toBe("Night Guard 3 comes in for the prize, and takes 4 of it.");
    expect(penSay("shut", 3, ["Chair 1", "Chair 2", "Night Guard 3"])).toBe("The door shuts on three: Chair 1, Chair 2 and Night Guard 3.");
    expect(penSay("held", 1, ["Chair 2"])).toBe("Chair 2 behind the door loses its next move.");
    expect(penSay("rattled", 1, ["Hall Moth 1"])).toBe("Hall Moth 1 rattles 1 bar off the pen.");
    expect(penSay("locked", 2)).toBe("The door locks by itself on two.");
    expect(penSay("burst", 1)).toBe("The pen bursts, and the thing in it gets out.");
    expect(penSay("teleported", 1)).toBeNull();
  });

  it("the port's words name the thing an event is about, and everything behind the door as it shuts", () => {
    const es = {
      game: { content: { enemies: { beast_chair: { name: "Chair" }, beast_guard: { name: "Night Guard" } } } },
      enc: { enemies: [{ uid: 1, enemy: "beast_chair", cast: null }, { uid: 2, enemy: "beast_chair", cast: null }, { uid: 3, enemy: "beast_guard", cast: null }] },
    } as never;
    const p = penWith({ inside: [1, 3] });
    // A lone thing is named as the Enemies list names it, under the game's "twins" (T5 r2, L17); twins keep their numbers.
    const twins = { ...(es as { game: object }), game: { ...(es as { game: object }).game, rules: { mechanics: {} }, words: { foeNumbers: "twins" } } } as never;
    expect(penSayIn(es, p, "ran", 8, 2)).toBe("Chair 2 runs into the pen, pushing 8.");
    expect(penSayIn(es, p, "shut", 2)).toBe("The door shuts on two: Chair 1 and Night Guard 3.");
    expect(penSayIn(twins, p, "shut", 2)).toBe("The door shuts on two: Chair 1 and Night Guard.");
    expect(penSayIn(es, p, "locked", 2)).toBe("The door locks by itself on Chair 1 and Night Guard 3.");
    expect(penSayIn(es, p, "chalked", 12)).toBe("The door has 12 days on it.");
    // What a card puts into the pen is told with its new total (T5 r2, S4).
    expect(penSayIn(es, penWith({ bars: 20 }), "barsUp", 6)).toBe("You put up 6 bars, to 20.");
    expect(penSayIn(es, penWith({ days: 0 }), "daysUp", 0)).toBe("Nobody is behind the door, so no day is chalked.");
    expect(penSayIn(es, p, "held", 1, 9)).toBe("thing 9 behind the door loses its next move.");
  });

  it("the play control says what it does (LN24): hold the door, or shut it on a head count", () => {
    expect(doorName("hold", 0)).toBe("End turn: hold the door");
    expect(doorName("hold", 2)).toBe("End turn: hold the door");
    expect(doorName("shut", 2)).toBe("End turn: shut the door on two");
    expect(doorName("shut", 1)).toBe("End turn: shut the door on one");
    expect(doorName("shut", 0)).toBe("End turn: shut the door");
  });

  it("numbers as a person says them", () => {
    expect([0, 1, 12, 20, 21, 40, 99, 100, 103, 250, 1000].map(numberWord)).toEqual(["zero", "one", "twelve", "twenty", "twenty-one", "forty", "ninety-nine", "one hundred", "one hundred and three", "two hundred and fifty", "1000"]);
  });
});

/** A thing on the board as the press reads it. */
const thing = (uid: number, nerve: number, strain: number, fright: number, cls: ThingView["cls"] = "safe"): ThingView => ({ uid, enemy: `beast_t${uid}`, nerve, fright, strain, cls, porter: false });

/**
 * A room at the press (2.4): a moth past its nerve (11 of 8: 3 of panic) runs in; a chair is behind the door; a night
 * guard 4 short of its nerve is covered by a pot of 5; a second chair 6 short is not.
 */
function room(over: Partial<PenState> = {}): { readonly things: ThingView[]; readonly names: Map<number, string>; readonly pen: PenState } {
  const things = [thing(1, 8, 6, 11), thing(2, 8, 5, 8), thing(3, 14, 8, 10, "euclid"), thing(4, 8, 5, 2)];
  const names = new Map([[1, "Hall Moth 1"], [2, "Chair 2"], [3, "Night Guard 3"], [4, "Chair 4"]]);
  return { things, names, pen: penWith({ bars: 12, inside: [2], past: { "1": 3 }, pot: 5, days: 30, ...over }) };
}

describe("what the pen shows (ask T3-pen-push)", () => {
  it("the bars over the push inside, each thing's push, and who runs at the press: frightened, or for the prize", () => {
    const r = room();
    const before = JSON.stringify(r.pen);
    const v = penView(r.things, r.names, r.pen, PEN_TUNING, NO_TROPHIES);
    expect(JSON.stringify(r.pen)).toBe(before);
    expect(v.things.map((x) => [x.name, x.push, x.inside, x.runs, x.took, x.panic])).toEqual([
      ["Hall Moth 1", 9, false, "frightened", 0, 3],
      ["Chair 2", 5, true, null, 0, 0],
      ["Night Guard 3", 4, false, "prize", 4, 0],
      ["Chair 4", 5, false, null, 0, 0],
    ]);
    expect([v.bars, v.holds, v.push, v.pushAtPress, v.bursts, v.locks]).toEqual([12, 12, 5, 18, true, false]);
    expect([v.days, v.lockAt, v.pot, v.hype]).toEqual([30, 100, 5, 0]);
  });

  it("what the pen shows is what the press does: the same runners and the same burst or hold", () => {
    for (const bars of [12, 18, 30]) {
      const r = room({ bars });
      const v = penView(r.things, r.names, r.pen, PEN_TUNING, NO_TROPHIES);
      const fake = fakeRoom(penWith({ bars, inside: [2], pot: 5, days: 30 }), [
        { nerve: 8, strain: 6, fright: 11 }, { nerve: 8, strain: 5, fright: 8 }, { nerve: 14, strain: 8, fright: 10, cls: "euclid" }, { nerve: 8, strain: 5, fright: 2 },
      ], [2]);
      const done = press(fake.pen, "hold", fake.port, PEN_TUNING, NO_TROPHIES);
      expect([bars, v.things.filter((x) => x.runs === "frightened").map((x) => x.uid), v.things.filter((x) => x.runs === "prize").map((x) => x.uid), v.bursts]).toEqual([
        bars, [...done.ran], done.lured.map((l) => l.uid), done.burst.length > 0,
      ]);
    }
  });

  it("the hundred days: a door at a hundred with someone behind it locks; under the variant there is no lock and every ten days are a bar", () => {
    const r = room({ days: 100 });
    expect(penView(r.things, r.names, r.pen, PEN_TUNING, NO_TROPHIES).locks).toBe(true);
    const countUp = penView(r.things, r.names, r.pen, { ...PEN_TUNING, hundredDays: "count-up" }, NO_TROPHIES);
    expect([countUp.locks, countUp.lockAt, countUp.holds]).toEqual([false, null, 22]);
  });

  it("with the chain down, each thing that runs in frightens the rest, and the view follows the press as it does", () => {
    // The moth runs in; the chain frightens the guard 4 for the two in the pen, to its nerve, so it runs and takes none
    // of the pot; with three in, the last chair takes 6 and runs in 4 past its nerve, pushing 9.
    const r = room({ chain: 2 });
    const v = penView(r.things, r.names, r.pen, PEN_TUNING, NO_TROPHIES);
    expect(v.things.map((x) => [x.name, x.runs, x.push])).toEqual([["Hall Moth 1", "frightened", 9], ["Chair 2", null, 5], ["Night Guard 3", "frightened", 8], ["Chair 4", "frightened", 9]]);
    expect([v.pushAtPress, v.bursts, v.pot]).toEqual([31, true, 5]);
  });

  it("the text game's lines: the pen, the press, the door, the powers down and each thing", () => {
    const r = room({ megaphone: true, still: true, cells: [{ heads: 2, kinds: ["beast_t9"], days: 12 }] });
    const lines = penNarrate(penView(r.things, r.names, r.pen, PEN_TUNING, NO_TROPHIES) as never, { ...CHASSIS_WORDS, health: "nerve" });
    expect(lines).toEqual([
      "Pen: 12 bars; one in it, pushing 5.",
      "  At the press: two run in; the push will be 18 against 12 bars: it bursts, so the door cannot be shut.",
      "  Door: 30 days chalked; at 100 it locks by itself.",
      "  Note: a burst takes every bar and lets out everything in the pen, back down to half its nerve with its panic gone, so it must be frightened again before it runs back in. It comes out riled, and each burst of a fight riles harder than the last.",
      "  Pot: 5. At the press it pays what a loose thing is short of its nerve, nearest first; that thing comes in and pushes that much less. The pot starts each fight at 0.",
      "  Note: hold keeps what is in the pen, each losing its next move and rattling the bars; shut catches all of it as one cell, which pays its head count squared, and the bars come down with it.",
      "  Note: as your turn ends, each thing at its nerve runs into the pen, which holds while its bars meet what everything in it pushes with; each Fright past a thing's nerve pushes 1 harder.",
      "  Note: Loud is a card's noise: as it is played every loose thing takes that much Fright, its own target too.",
      "  For the rest of the fight: each card you aim at a thing also frightens it by your Hype.",
      "  This turn: nothing rattles.",
      "  Caught this fight: 2, in one cell.",
      "  Hall Moth 1 (Safe, rattles 0): Fright 11 of nerve 8, 3 past it; runs in at the press, pushing 9.",
      "  Chair 2 (Safe, rattles 0): Fright 8 of nerve 8; in the pen, pushing 5.",
      "  Night Guard 3 (Euclid, rattles 0): Fright 10 of nerve 14; comes in at the press for 4 of the prize, pushing 4.",
      "  Chair 4 (Safe, rattles 0): Fright 2 of nerve 8; loose, 6 short of its nerve; at its nerve it would push 5, and 1 more for each Fright past it.",
    ]);
  });

  it("a door a thing has shut for the press is shown with who it catches, and the text game says it shuts whatever he chooses", () => {
    const forced = room({ bars: 30, forcedShut: true });
    const v = penView(forced.things, forced.names, forced.pen, PEN_TUNING, NO_TROPHIES);
    expect([v.forcedShut, v.caughtAtPress, v.bursts, v.locks]).toEqual([true, 3, false, false]);
    expect(penNarrate(v as never, CHASSIS_WORDS)[1]).toBe("  At the press: two run in; the push will be 18 against 30 bars: it holds, and the door is shut on three whatever you choose.");
    // Held by the player alone, nothing is caught; a pen that bursts catches nothing, forced or not.
    const held = room({ bars: 30 });
    expect(penView(held.things, held.names, held.pen, PEN_TUNING, NO_TROPHIES).caughtAtPress).toBe(0);
    const short = room({ bars: 12, forcedShut: true });
    const sv = penView(short.things, short.names, short.pen, PEN_TUNING, NO_TROPHIES);
    expect([sv.caughtAtPress, penNarrate(sv as never, CHASSIS_WORDS)[1]]).toEqual([0, "  At the press: two run in; the push will be 18 against 12 bars: it bursts, so the door cannot be shut."]);
  });

  // Regression (the first-timer, T7 r4, 2026-12-12): "your first card each turn is quiet, and your last is one louder"
  // read as the last card's own Loud; a lone quiet card frightened a Keter thing into the pen as the turn ended.
  it("Indoor Voice's words say its Fright lands on every loose thing as a turn with any card in it ends", () => {
    const says = TROPHIES.indoor.says;
    expect(says).toMatch(/first card each turn makes no noise/);
    expect(says).toMatch(/If you played a card this turn, every loose thing takes 1 more Fright as you end it\./);
    expect(says).not.toMatch(/louder/);
  });

  it("Indoor Voice's price is in the view: every loose thing takes one more Fright before the run, and the text game says so", () => {
    const r = room();
    const v = penView(r.things, r.names, r.pen, PEN_TUNING, { ...NO_TROPHIES, louder: 1 });
    // The guard, one nearer its nerve, takes 3 of the pot where it took 4.
    expect(v.things.find((x) => x.uid === 3)?.took).toBe(3);
    expect(v.louder).toBe(1);
    expect(penNarrate(v as never, CHASSIS_WORDS)).toContain("  This turn: Indoor Voice makes your last card one louder, so as the turn ends every loose thing takes 1 more Fright.");
    expect(penNarrate(penView(r.things, r.names, r.pen, PEN_TUNING, NO_TROPHIES) as never, CHASSIS_WORDS).join("\n")).not.toContain("louder");
  });

  it("an empty pen with nothing to run says so, and the variant's bars are said", () => {
    const empty: PenView = penView([thing(1, 8, 6, 0)], new Map([[1, "Hall Moth 1"]]), penWith({ days: 25 }), { ...PEN_TUNING, hundredDays: "count-up" }, NO_TROPHIES);
    expect(penNarrate(empty as never, CHASSIS_WORDS)).toEqual([
      "Pen: 0 bars, and 2 more the rattle cannot take; nothing in it.",
      "  Door: 25 days chalked, which make 2 bars the rattle cannot take.",
      "  Note: as your turn ends, each thing at its nerve runs into the pen, which holds while its bars meet what everything in it pushes with; each Fright past a thing's nerve pushes 1 harder.",
      "  Note: Loud is a card's noise: as it is played every loose thing takes that much Fright, its own target too.",
      "  Hall Moth 1 (Safe, rattles 1): Fright 0 of nerve 8; loose, 8 short of its nerve; at its nerve it would push 6, and 1 more for each Fright past it.",
    ]);
  });
});


describe("in a fight of the probe pack", () => {
  it("the observation carries the pen's view, and the text game prints its lines beside the board", () => {
    let state = newRun(pack, { seed: seed(7), difficulty: "regular" });
    for (let i = 0; i < 60 && state.screen.screen !== "encounter"; i++) {
      const r = step(pack, state, observe(pack, state).legal[0]!.action);
      if (!r.ok) throw new Error(`refused: ${JSON.stringify(r.rejected)}`);
      state = r.state;
    }
    expect(state.screen.screen).toBe("encounter");
    const obs = observe(pack, state);
    if (obs.screen.view !== "encounter") throw new Error(`not a fight: ${obs.screen.view}`);
    const view = obs.screen.mech?.["pen"] as unknown as PenView;
    expect([view.bars, view.days, view.pot, view.hype, view.things.length > 0]).toEqual([0, 0, 0, 0, true]);
    const text = renderObservation(obs);
    expect(text).toContain("Pen: 0 bars; nothing in it.");
    expect(text).toContain("Door: 0 days chalked; at 100 it locks by itself.");
    // A count at 0 is not shown, and the pen's terms carry their notes (T5 r2, S11 and L10).
    expect(text).not.toContain("Pot: 0");
    expect(text).toContain("Note: Loud is a card's noise");
    for (const x of view.things) expect(text).toContain(`${x.name} (`);
  });
});

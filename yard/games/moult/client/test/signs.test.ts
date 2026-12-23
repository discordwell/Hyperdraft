// The fight page tells everything by a sign and its number (the owner, 2026-12-23), so a sign has to be there, to be the only one like it,
// and to say what happens.

import { afterEach, describe, expect, it } from "vitest";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import type { CaseId, EncounterView, EnemyView } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { Tried } from "../engine.tsx";
import { deedGlyph, encounterOf, enemyPlate, foeShown, heroPlate, intentOf, landing, signOfRule, signsOn, toldOf, traitChips } from "../table.tsx";
import { beastsIn } from "../../mechanics/beasts.ts";
import { glyphs } from "../glyphs.tsx";
import { signs } from "../signs/key.ts";
import { SIGNS, paintOf } from "../signs/signs.ts";
import { did } from "../stage/castnow.ts";
import client from "../index.tsx";
import { MOULT_KEY } from "../stage/keys.ts";
import { DEED_SIGNS, forgets, meets } from "../stage/deeds.ts";
import { MARKED } from "../stage/marks.ts";
import { fights } from "./fights.ts";

const painted = (id: string): boolean => id in glyphs && glyphs[id]!.svg.includes('data-sign="paint"');

describe("a sign", () => {
  it("is painted for every rule of every foe, every deed and all that comes", () => {
    const all = new Set([...DEED_SIGNS, signOfRule("drags"), ...fights(1).flatMap((f) => f.seen.flatMap((o) => encounterOf(o)!.enemies.flatMap((e) => [...traitChips(e), ...(intentOf(e.intent, false, e.traits)?.chips ?? [])].map((c) => c.glyph))))]);
    expect([...all].filter((id) => !painted(id) || id === "act")).toEqual([]);
  });
  // A candle was a foe's that waits for her and a thing of hers that can wait; a beetle on its back stood for one that charges (2026-12-23).
  it("is no other's, but where the two are one thing", () => {
    const same = new Map<string, string[]>();
    for (const id of new Set([...MARKED, "lies", "winds", "still", "busy", "hit", "grit", "exposed", "shaken", "bleeding", "slip", "soft", "guard", "cast", "stand", "limb", "arrive", "flee"])) same.set(paintOf(id), [...(same.get(paintOf(id)) ?? []), id]);
    expect([...same.values()].filter((ids) => ids.length > 1).map((ids) => ids.sort().join(" ")).sort()).toEqual(["limbs nips", "sours squirts"]);
  });
  it("is the same for every blow of the turn after", () => {
    expect(new Set(["winds", "steps", "coming", "out", "looks", "behind", "ropes", "feelers"].map((ev) => deedGlyph(ev, "")))).toEqual(new Set(["winds"]));
    expect(SIGNS["winds"]).not.toBe(SIGNS["hit"]);
  });
  // Over two Coursers: 27, the bite, and 27 again for the same run (2026-12-23).
  it("of a blow drawn back stands once over a foe, and says the number its rule does", () => {
    const foes = fights(1).flatMap((f) => f.seen.flatMap((o) => encounterOf(o)!.enemies)).flatMap((e) => {
      const drawn = (intentOf(e.intent, false, e.traits)?.chips ?? []).filter((c) => c.glyph === "winds" && c.n !== null), next = e.traits?.find((t) => t.id === "next")?.n;
      return drawn.length === 0 || next === undefined ? [] : [{ who: e.name, turn: e.intent!.name, drawn: drawn.map((c) => c.n), next }];
    });
    expect(foes.length).toBeGreaterThan(20);
    expect(foes.filter((f) => f.drawn.length !== 1 || f.drawn[0] !== f.next)).toEqual([]);
  });
  it("has a number only for what happens", () => {
    const seen = fights(1).flatMap((f) => f.seen.flatMap((o) => { const enc = encounterOf(o)!; return enc.enemies.flatMap((e) => (landing(intentOf(e.intent, false, e.traits), e, enc)?.chips ?? []).map((c) => ({ ...c, who: e.name }))); }));
    // One limb is taken, and three health healed: the shears had a 3 beside them.
    expect(seen.filter((c) => c.glyph === "trims" && c.n !== null)).toEqual([]);
    // "No Grub: too little Shell", under the sign of a Grub that is laid.
    expect(seen.filter((c) => c.glyph === "lays" && c.tip.includes("no Grub"))).toEqual([]);
    expect(seen.filter((c) => c.glyph === "undoes" && c.n === null)).toEqual([]);
    expect(seen.filter((c) => c.glyph === "hit" && c.n === null)).toEqual([]);
  });
});

// The sign over the foe said 4 and its note "9, 4 times" (a stranger, 2026-12-23): the hurdle halved the one and not the other.
describe("the note of a blow", () => {
  const over = (o: Tried, change: (e: EnemyView, enc: EncounterView) => { readonly e?: object; readonly enc?: object } = () => ({})) => {
    const enc = encounterOf(o)!;
    return enc.enemies.flatMap((e) => {
      const by = change(e, enc), now = { ...enc, ...by.enc } as EncounterView, foe = { ...e, ...by.e } as EnemyView, chips = landing(intentOf(foe.intent, false, foe.traits), foe, now)?.chips ?? [];
      return chips.filter((c) => c.glyph === "hit").map((c) => ({ ...c, says: c.tip.slice(e.intent!.name.length + 2), plate: enemyPlate(foe, null, false, [], now).tip ?? "" }));
    });
  };
  const all = fights(1).flatMap((f) => f.seen);
  it("begins with the number on its sign, and the foe's own note has the same", () => {
    const blows = all.flatMap((o) => over(o));
    expect(blows.length).toBeGreaterThan(200);
    for (const b of blows) {
      expect(b.says).toMatch(new RegExp(`^${b.n} damage${b.times > 1 ? `, ${b.times} times` : ""}( in all)?\\.`));
      expect(b.plate).toContain(b.says);
    }
    // The Headsman's sway was -3 damage: the hurdle halves his cut too, and it was taken off whole.
    expect(blows.filter((b) => b.n! < 0)).toEqual([]);
    const halved = blows.filter((b) => b.says.includes("Hurdle"));
    expect(halved.length).toBeGreaterThan(50);
    for (const b of halved) expect(b.says).toMatch(/It would be \d+: the Wattle Hurdle halves it this once, as long as you stay Soft\./);
  });
  // 14 stood over his head and at her feet, and 7 came.
  it("has the Headsman's cut as it lands, over his head and at her feet", () => {
    const cuts = all.flatMap((o) => { const enc = encounterOf(o)!, man = enc.enemies.find((e) => (e.enemy as string) === "headsman"), over = man === undefined ? [] : landing(intentOf(man.intent, false, man.traits), man, enc)!.chips;
      return over.some((c) => c.glyph === "cutsOther") && beastsIn(enc)!.cuts!.on === "her" ? [{ over, at: heroPlate(o, enc, null, o.run.hp).statuses.find((c) => c.glyph === "worst")!.n, comes: enc.incoming.bySource.find((x) => x.actor === man!.uid)!.total }] : []; });
    expect(cuts.length).toBeGreaterThan(4);
    for (const { over, at, comes } of cuts) {
      const cut = over.find((c) => c.glyph === "cutsOther")!;
      expect(cut.n).toBe(at);
      expect(cut.tip).toContain(`: ${at} damage, past Shell.`);
      expect(over.filter((c) => c.glyph === "hit" || c === cut).reduce((n, c) => n + c.n! * c.times, 0)).toBe(comes);
    }
  });
  it("says what made it", () => {
    const o = all.find((x) => over(x).length > 0)!;
    expect(over(o, (e) => ({ e: { statuses: { ...e.statuses, grit: 3 } } }))[0]!.says).toContain("Its 3 Might is in it.");
    expect(over(o, (e) => ({ e: { statuses: { ...e.statuses, shaken: 1 } } }))[0]!.says).toContain("It is Numb: that is a third less.");
    expect(over(o, (_, enc) => ({ enc: { statuses: { ...enc.statuses, exposed: 1 } } }))[0]!.says).toContain("You are Cracked: that is half as much again.");
  });
});

// "Health 171 of 285." stood under it already, and the note was five paragraphs to a stranger (2026-12-23).
describe("the note on whoever it is", () => {
  it("does not say the health that stands at its feet, and has every sign there with its number and a sentence", () => {
    for (const o of fights(1).flatMap((f) => f.seen)) {
      const enc = encounterOf(o)!;
      for (const p of [heroPlate(o, enc, null, o.run.hp), ...enc.enemies.map((e) => enemyPlate(e, null, false, [], enc))]) {
        expect(p.tip ?? "").not.toMatch(/\d+ of \d+/);
        expect(toldOf(p).map((t) => t.glyph)).toEqual(signsOn(p).map((c) => c.glyph));
        expect(toldOf(p).filter((t) => t.title === "" || t.tip === "")).toEqual([]);
      }
    }
  });
});

// The wiki has the rest of what a sign means, in the words of the page.
describe("the key of the signs", () => {
  const looks = fights(1).filter((f) => f.id !== "a3_loy").flatMap((f) => f.seen.map((o) => encounterOf(o)!)), { feet, over } = signs.met(looks), rows = [...feet, ...over, ...signs.hers(), ...signs.margin(), ...signs.counters()];
  it("has every sign of a fight, with a name and a sentence", () => {
    const has = new Set(rows.map((r) => paintOf(r.glyph)));
    const seen = looks.flatMap((enc) => enc.enemies.flatMap((e) => [...traitChips(e), ...(landing(intentOf(e.intent, false, e.traits), e, enc)?.chips ?? [])])).map((c) => c.glyph).filter((g) => g !== "act");
    expect([...new Set(seen)].filter((g) => !has.has(paintOf(g)))).toEqual([]);
    expect(rows.filter((r) => r.name === "" || !/[.!]$/.test(r.line))).toEqual([]);
  });
  it("has each drawing once at the feet and once over the heads, and no number that is not written", () => {
    for (const part of [feet, over]) expect(new Set(part.map((r) => paintOf(r.glyph))).size).toBe(part.length);
    expect(rows.filter((r) => /Infinity|NaN|undefined/.test(r.line))).toEqual([]);
  });
});

describe("what a rule has just done", () => {
  afterEach(() => { forgets(); did.put([]); });
  const kept = (): KeyValueStore & { readonly all: Map<string, string> } => { const all = new Map<string, string>(); return { all, getItem: (k: string) => all.get(k) ?? null, setItem: (k: string, v: string) => void all.set(k, v), removeItem: (k: string) => void all.delete(k) }; };
  const page = (store: KeyValueStore) => ({ deviceStore: () => store, game: { ns: "moult" as never } });
  it("is said in words the first time ever, and then by its sign alone", () => {
    const store = kept();
    meets(page(store));
    did.tell("e1", "glues", 2, "Glues two cards.", 1, 0);
    expect(did.get()).toEqual([expect.objectContaining({ sign: "glues", n: 2, words: "Glues two cards." })]);
    did.tell("e1", "glues", 3, "Glues three cards.", 2, 5000);
    expect(did.get()).toEqual([expect.objectContaining({ sign: "glues", n: 3, words: null })]);
    // The page is opened again another day.
    forgets();
    meets(page(store));
    did.tell("e1", "glues", 1, "Glues one card.", 1, 0);
    did.tell("e2", "trims", 1, "Takes a limb.", 1, 0);
    expect(did.get()).toEqual([expect.objectContaining({ who: "e1", words: null }), expect.objectContaining({ who: "e2", sign: "barbers", n: null, words: "Takes a limb." })]);
  });
});

// Over a Courser that looks stood 27 while the moult was pointed at, and without her Shell it is 54 (2026-12-23): only the blow of this turn changed.
it("while the moult is pointed at, over every foe stands what stands there after it", () => {
  let looked = 0;
  for (const [act, room] of [[1, "a1_wallfish"], [2, "a2_men"], [3, "a3_coursers"], [3, "a3_chair"], [3, "a3_dowager"]] as const) for (const n of [1, 2, 3, 4]) {
    const state = newRun(game, { seed: seed(n), difficulty: "hard" } as never);
    Object.assign(state.run, { act, hp: 200, maxHp: 200 });
    startEncounter({ game, state, log: createLog(false) }, { caseId: room as CaseId, soured: false, street: null });
    const o = client.engine.observe(state) as Tried, enc = encounterOf(o)!, then = o.climb!, went = client.engine.step(state, MOULT_KEY as never);
    if (!went.ok) throw new Error("no moult");
    const after = encounterOf(client.engine.observe(went.state))!;
    const over = (e: EnemyView, at: EncounterView) => { const p = enemyPlate(e, null, false, [], at); return [p.intent?.chips.map((c) => [c.glyph, c.n, c.times]), p.statuses.map((c) => [c.glyph, c.n])]; };
    for (const e of enc.enemies) expect([room, n, over(foeShown(e, then), then)]).toEqual([room, n, over(after.enemies.find((x) => x.uid === e.uid)!, after)]);
    if (enc.enemies.some((e) => JSON.stringify(over(e, enc)) !== JSON.stringify(over(foeShown(e, then), then)))) looked += 1;
  }
  expect(looked).toBeGreaterThan(5);
});

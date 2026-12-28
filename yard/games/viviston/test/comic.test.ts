// The comic of a run: it tells what happened and nothing that was taken back, every run has its pages, and what stands on them can be read.
// From yard/: node_modules/.bin/vitest run --project game games/viviston/test/comic.test.ts

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { boxOf, lay } from "../client/comic/draw.ts";
import { LETTER } from "../client/comic/letter.ts";
import { looks, lying, scaleOf, wordsIn } from "../client/comic/looks.ts";
import { INTRO } from "../story/comic/intro.ts";
import { runPages } from "../client/comic/chapter/told.ts";
import { arrival } from "../story/comic/pages/arrival.ts";
import { lastPage } from "../story/comic/pages/last.ts";
import { bledOf } from "../client/say.ts";
import { EMPTY, type Log, foughtIn, noted, read } from "../client/comic/saga/log.ts";
import { inTurn, pagesOf, sheetsOf } from "../client/comic/saga/pages.ts";
import { coarse, hullOf, numbered, shotOf } from "../client/comic/saga/shot.ts";
import { aboutIn, hidden, panelOf } from "../client/comic/saga/direct.ts";
import { stands } from "../client/comic/chapter/figures.ts";
import type { Page, Panel } from "../client/comic/page.ts";
import { leftOf, nth, spell } from "../client/comic/saga/names.ts";
import { allLines, lineOf, metIn } from "../client/comic/saga/voice.ts";
import { happenedIn, ofOthers } from "../client/comic/saga/events.ts";
import { type Scene, type Told, heldWreck, storyOf, waitsFor } from "../client/comic/saga/story.ts";
import { book, tongue } from "../content/game.ts";
import { engine, nearOf } from "../client/engine.ts";
import { sagaOf } from "../players/sagas.ts";
import { HABITS } from "../players/captain.ts";
import { pilot } from "../players/run.ts";
import type { RunState } from "../rules/types.ts";

type Key = Parameters<typeof engine.step>[1];
const STARTER = new Set<string>(book.starter);
const step = (s: RunState, key: string) => { const r = engine.step(s, key as Key); if (!r.ok) throw new Error(r.reason); return r; };
const write = (l: Log, s: RunState, key: string): readonly [Log, RunState] => { const r = step(s, key); return [noted(l, { key, before: engine.observe(s), after: engine.observe(r.state), events: r.log.filter((x) => "e" in x) as never }), r.state]; };
type Ev = { readonly t: string; readonly id?: string; readonly by?: string };
type Hit = { readonly n: number; readonly left: number; readonly kinds: readonly string[] };
/** The first act of a run as its own events have it, for whoever checks what is told of it: the greatest loss of blood in one turn, and who broke most ships at one stroke. */
function act1(seed: number, difficulty: "regular" | "hard"): { readonly told: Told; readonly drawn: string; readonly worst: Hit; readonly stroke: { readonly by: string; readonly n: number } } {
  const go = pilot(undefined, "QUICK", seed), /* a fight is not laid out yet while she has a question to answer first */ bloodOf = (r: RunState): number => (r.place.at === "fight" && r.place.fight !== null ? (r.place.fight as { blood: number }).blood : r.blood);
  let s = engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh), l: Log = EMPTY, worst: Hit = { n: 0, left: 0, kinds: [] }, stroke = { by: "", n: 0 }, end = engine.observe(s);
  while (s.act === 1 && s.place.at !== "end") {
    end = engine.observe(s); const key = go(s), foes = new Map((s.place.at === "fight" && s.place.fight !== null ? (s.place.fight as { foes: { id: string; kind: string }[] }).foes : []).map((f) => [f.id, f.kind])), had = bloodOf(s), said = step(s, key).log.flatMap((x) => ("e" in x && x.e === "fought" ? (x.events as readonly Ev[]) : [])); [l, s] = write(l, s, key);
    // What a won fight gives back comes in the same breath, so the loss is what the blows took: here only turns after which the fight goes on, or gave nothing.
    const n = had - bloodOf(s); if (key === "f:end" && n > worst.n) worst = { n, left: bloodOf(s), kinds: [...new Set(said.flatMap((e) => (e.t === "batter" && foes.has(e.by ?? "") ? [foes.get(e.by!)!] : [])))] };
    const broken = new Map<string, number>(); said.forEach((e, i) => { const next = said[i + 1], by = e.by ?? ""; if (e.t === "hurt" && by.startsWith("q") && next?.t === "break" && next.id === e.id) broken.set(by.slice(1), (broken.get(by.slice(1)) ?? 0) + 1); }); for (const [by, m] of broken) if (m > stroke.n) stroke = { by, n: m };
  }
  const told = storyOf(l, end, STARTER, s.act === 1 ? null : waitsFor(end)); return { told, drawn: JSON.stringify(pagesOf(told)), worst, stroke };
}
const tellAll = (told: Told): readonly string[] => pagesOf(told).flatMap((p) => p.panels.flatMap((q) => (q.says ?? []).map((b) => b.text)));

/** Whole runs of the game's own players, each played once however many of these ask for it. */
const RUNS = new Map<string, ReturnType<typeof sagaOf>>();
const runOf = (seed: number, who: "QUICK" | "FAIR" | "PLAIN"): ReturnType<typeof sagaOf> => { const key = `${seed} ${who}`, had = RUNS.get(key) ?? sagaOf(seed, seed % 2 === 0 ? "regular" : "hard", who, 14); RUNS.set(key, had); return had; };
const SEEDS = [[301, "QUICK"], [316, "QUICK"], [308, "QUICK"], [318, "QUICK"], [321, "QUICK"], [723, "QUICK"], [213, "FAIR"], [728, "FAIR"], [513, "PLAIN"], [518, "PLAIN"]] as const;

describe("the comic of a run", () => {
  it("tells of a fight nothing that was taken back", () => {
    const go = pilot(undefined, "QUICK", 7); let s = engine.newRun({ seed: 7, difficulty: "hard", variant: null }, engine.profiles.fresh), l: Log = EMPTY;
    for (let key = go(s); key !== "f:end"; key = go(s)) [l, s] = write(l, s, key);
    // She ends the turn, and it costs. UNDO tells nobody: she simply stands there again, does something else first, and ends it then.
    const other = engine.observe(s).legal.map((a) => a.key).find((k) => k.startsWith("f:") && k !== "f:end")!, [ended] = write(l, s, "f:end"), then = (from: Log): Log => { const [now, there] = write(from, s, other); return write(now, there, "f:end")[0]; };
    expect(foughtIn(then(ended).steps, 1)).toEqual(foughtIn(then(l).steps, 1));
  });

  it("draws only what was so in this run: how much blood was left, in which fight, on which day, and how many containers", () => {
    const wrong: string[] = [];
    for (const [seed, who, hard] of [[214, "QUICK", "regular"], [213, "QUICK", "hard"], [219, "PLAIN", "hard"]] as const) { const { acts, carried } = sagaOf(seed, hard, who, 14); for (const { told, fights } of acts) for (const x of told.scenes) {
      const says = `run ${seed}, act ${told.act}: ${x.s}`;
      if (x.s === "lowest" && !fights.some((f) => f.low === x.turn.blood && f.turns.every((t) => t.blood >= x.turn.blood))) wrong.push(`${says} ${x.turn.blood}`);
      if ((x.s === "boss" || x.s === "easy") && !fights.some((f) => f.day === x.day)) wrong.push(`${says} on day ${x.day}`);
      // "Day 4. Four containers aboard." was the count of day 8 (found 2026-12-26).
      if (x.s === "opens" && (x.boxes === null || !carried.get(x.day)?.includes(x.boxes))) wrong.push(`${says}, day ${x.day}: ${x.boxes} containers, not ${carried.get(x.day)?.join(" or ")}`);
      // "Five containers aboard" stood over three: those that were in a hand as the first turn ended were left out (found 2026-12-26).
      if (x.s === "opens" && x.at.length !== x.boxes) wrong.push(`${says}, day ${x.day}: ${x.boxes} containers, and ${x.at.length} drawn`);
    } }
    expect(wrong).toEqual([]);
  }, 120_000);

  // Three first players each lost most of their blood in one turn, and it stood on none of their pages: "Day 6. A Raider." was said of a Lurker's missiles (found 2026-12-26). What is told is the roughest turn; one that took a tenth of her blood is on the page in any case.
  it("tells of every act who hurt her worst, however easy the act was", () => {
    const missing: string[] = [];
    for (let seed = 300; seed < 320; seed++) {
      const { told, worst } = act1(seed, seed % 2 === 0 ? "regular" : "hard"); if (worst.n === 0) continue;
      const hurt = told.scenes.filter((x) => ["worst", "beat", "lowest", "bleeds", "blow"].includes(x.s) || (x.s === "earns" && x.took === true)); if (hurt.length === 0) missing.push(`run ${seed}: nobody hurt her, and ${worst.kinds.join(", ")} took ${worst.n}`);
      if (worst.n >= 7 && !(hurt.some((x) => "turn" in x && x.turn != null && (x.turn.blood === worst.left || /* of two that took as much it is the rougher one */ x.turn.was - x.turn.blood >= worst.n)) || hurt.some((x) => x.s === "earns"))) missing.push(`run ${seed}: ${worst.kinds.join(", ")} took ${worst.n}, and had ${worst.left} left: ${told.scenes.map((x) => x.s).join(" ")}`);
    }
    expect(missing).toEqual([]);
  }, 120_000);

  /** Fights put together by hand: each turn with her blood before and after it, what it announced and by whom, and what was done in it. */
  type By = { readonly was: number; readonly blood: number; readonly loom?: number; readonly foe: string; readonly hits?: readonly (readonly [string, number, number, 0 | 1])[]; readonly did?: readonly (readonly [string, string, number])[]; readonly broke?: readonly string[]; /** The last ship was gone before any of it was lost. */ readonly after?: true };
  const actOf = (...fights: readonly (readonly [day: number, group: string, rank: string, ...turns: readonly By[]])[]): Told => {
    const end = engine.observe(engine.newRun({ seed: 7, difficulty: "regular", variant: null }, engine.profiles.fresh)), next = (t: By | undefined): object => (t === undefined ? {} : { next: [t.loom ?? 0, 0, 4, t.loom === undefined ? [] : [t.foe], []] });
    const notes = fights.flatMap(([day, group, rank, ...turns]) => [{ n: "begun", group, rank, day, blood: turns[0]!.was, max: 70, ...next(turns[0]) }, ...turns.flatMap((t, i) => [{ n: "act", did: t.did ?? [], ...(t.broke === undefined ? {} : { broke: t.broke }) }, { n: "turn", it: { n: i + 1, was: t.was, blood: t.blood, max: 70, open: [0, 0, 0, 0, 0], cut: [0, 0, 0, 0, 0], foes: [["f1", t.foe, 20, 54]], hands: [["greatArm", "f1"], ["palm", null]], boxes: [], hits: t.hits ?? [], cost: t.was === t.blood ? [] : [[t.foe, t.was - t.blood, 1]], due: 0, ...(t.after === true ? { after: true, open: [0, 31, 0, 0, 0] } : {}), ...next(turns[i + 1]) } }]), { n: "won", group, rank, day, turns: turns.length, blood: turns.at(-1)!.blood, boxes: 4 }]);
    return storyOf(read({ ...EMPTY, act: 1, whole: true, steps: [{ at: "x", notes }] }), end, STARTER, null);
  };
  const main = (told: Told): readonly string[] => told.scenes.flatMap((x) => ("main" in x && x.main === true ? [x.s] : []));

  // "the bloodiest turn is also worth remembering! ... (unless, like, it's relative and you lost 24 hp from full and only took 8 or so elsewhere)" (the owner, 2026-12-27). Eleven players named their worst moment: six the turn that cost most, four the one that threatened most.
  it("tells the bloodiest turn and the closest call beside each other, and the rougher of the two is the larger picture", () => {
    const flayer = (loom: number): readonly [number, string, string, ...By[]] => [5, "handsToYourself", "hard", { was: 60, blood: 60, loom, foe: "handsToYourself", did: [["c:greatArm", "stopped", loom]] }, { was: 60, blood: 60, foe: "handsToYourself", broke: ["handsToYourself"], did: [["c:palm", "broke", 1]] }];
    const blow = (was: number, n: number): readonly [number, string, string, ...By[]] => [2, "lanesReceipt", "fight", { was, blood: was - n, loom: n, foe: "picket", hits: [["picket", 1, n, 1]] }, { was: was - n, blood: was - n, foe: "picket", broke: ["picket"], did: [["c:palm", "broke", 1]] }];
    const both = actOf(blow(62, 14), flayer(20)); expect(both.scenes.filter((x) => x.s === "worst" || x.s === "spared").map((x) => x.s)).toEqual(["worst", "spared"]); expect(main(both)).toEqual(["worst"]);
    expect(main(actOf(blow(62, 3), flayer(40)))).toEqual(["spared"]);
    // Of a blow that took her from full, and was nearly all that the act cost, less is made.
    expect(main(actOf(blow(70, 14), flayer(40)))).toEqual(["spared"]);
  });

  // "The Great Arm mattered most", said eight of eleven players, and no page could name it: she sets out with it (found 2026-12-27).
  it("what she set out with may be what mattered, and did not come aboard", () => {
    const told = actOf([2, "lanesReceipt", "fight", { was: 70, blood: 70, foe: "picket", broke: ["picket"], did: [["c:greatArm", "hull", 50], ["c:palm", "hull", 8], ["c:greatArm", "broke", 1]] }], [6, "lanesReceipt", "fight", { was: 70, blood: 70, foe: "picket", broke: ["picket"], did: [["c:palm", "hull", 20], ["c:seam", "hull", 20], ["c:palm", "broke", 1]] }]);
    expect(told.scenes.filter((x) => x.s === "earns").map((x) => x.who)).toEqual(["c:greatArm"]); expect(told.scenes.some((x) => x.s === "joins")).toBe(false);
  });

  // Tam Ferrier's shock broke four ships at once, and one of the hands was praised (found 2026-12-26).
  it("whoever broke many ships at one stroke is told of, by name and with a face", () => {
    const missing: string[] = []; let met = 0;
    for (let seed = 300; seed < 360 && met < 4; seed++) { const { told, drawn, stroke } = act1(seed, seed % 2 === 0 ? "regular" : "hard"); if (stroke.n < 3) continue; met++; if (!told.scenes.some((x) => x.s === "earns" && x.who === `p:${stroke.by}`) || !drawn.includes(stroke.by)) missing.push(`run ${seed}: ${stroke.by} broke ${stroke.n}: ${told.scenes.map((x) => x.s).join(" ")}`); }
    expect(met).toBeGreaterThan(0); expect(missing).toEqual([]);
  }, 120_000);

  // A third one's moment was a turn that cost nothing: all her hands were in the Flayer, 12 blood stood over the button, and a container took it (told by a player, 2026-12-26).
  it("a turn on which all her hands were full and much was to come, and nothing came, is told", () => {
    const end = engine.observe(engine.newRun({ seed: 7, difficulty: "regular", variant: null }, engine.profiles.fresh)), turn = (n: number, next?: readonly [number, number, number]) => ({ n: "turn", it: { n, was: 64, blood: 64, max: 70, open: [0, 0, 0, 0, 0], cut: [0, 0, 0, 0, 0], foes: [["f1", "handsToYourself", 16, 54]], hands: [["greatArm", "c2"], ["palm", null]], boxes: [], hits: [], cost: [], due: 0, ...(next === undefined ? {} : { next }) } });
    const fight = (day: number, group: string, rank: string, ...notes: readonly object[]): readonly object[] => [{ n: "begun", group, rank, day, blood: 64, max: 70, next: [0, 0, 4] }, ...notes, { n: "won", group, rank, day, turns: 3, blood: 64, boxes: 4 }];
    const l = read({ ...EMPTY, act: 1, whole: true, steps: [{ at: "x", notes: [...fight(2, "lanesReceipt", "fight", turn(1)), ...fight(7, "handsToYourself", "hard", turn(1), turn(2, [12, 4, 4]), { n: "act", did: [["box", "stopped", 6], ["c:greatArm", "stopped", 3]] }, turn(3))] }] });
    expect(storyOf(l, end, STARTER, null).scenes.find((x) => x.s === "spared")).toMatchObject({ day: 7, due: 12, by: "box", kind: "handsToYourself" });
  });

  // Days ran 2, 6, 8, 6, 8, 11 on one page, and a fight that had its large picture stood there small as well (found 2026-12-26).
  it("no page goes back in time, nor does the one after it, and each fight stands there once", () => {
    const wrong: string[] = [];
    for (const [seed, who] of SEEDS) {
      let day = 0; for (const { told } of runOf(seed, who).acts) {
        for (const x of told.scenes) if ("day" in x) { if (x.day < day) wrong.push(`run ${seed}, act ${told.act}: ${x.s} on day ${x.day} after day ${day}`); day = x.day; }
        const told_ = told.scenes.filter((x): x is typeof x & { readonly day: number } => "day" in x && x.s !== "opens" && x.s !== "joins" && x.s !== "rests"), twice = told_.filter((x) => /* these tell all of a fight in one picture */ ["easy", "boss"].includes(x.s) && told_.some((y) => y !== x && y.day === x.day)); if (twice.length > 0) wrong.push(`run ${seed}, act ${told.act}: ${twice.map((x) => `${x.s} on day ${x.day}`).join(", ")}, and the same fight in another picture`);
      }
    }
    expect(wrong).toEqual([]);
  }, 300_000);

  // Miss Lunt called from a pod at the first stop of the act, and stood on its pages after the fight that came later (a player, 2026-12-28).
  it("whoever came aboard stands before what happened after that", () => {
    const wrong: string[] = []; let many = 0;
    for (const [seed, who] of SEEDS) for (const { told } of runOf(seed, who).acts) told.scenes.forEach((x, i) => {
      if (x.s !== "sum" || x.guests === undefined || x.guests.length === 0) return; many++;
      const by = Math.max(...x.guests.map((g) => told.facts?.people.find(([id]) => `p:${id}` === g)?.[1] ?? 0)), late = told.scenes.slice(0, i).findLast((q) => "day" in q && q.s !== "opens" && q.day > by); if (late !== undefined && "day" in late) wrong.push(`run ${seed}, act ${told.act}: ${x.guests.join()} came on day ${by}, and stands after day ${late.day}`);
    });
    expect(many).toBeGreaterThan(3); expect(wrong).toEqual([]);
  }, 120_000);

  // It had one picture among the others, and how it was won was told nowhere (ruled on 2026-12-27): the last battle of a won run is the main scene, whichever way it was won.
  it("a won run's last battle has a page to itself, which ends the way it was won", () => {
    const wrong: string[] = []; let won_ = 0;
    // Every won run both ways, whichever way it went: with its ship broken by a hand of hers, and with the ship still there and all lights on.
    const as = (l: Log, group: string, force: boolean): Log => ({ ...l, steps: l.steps.map((s, i, all) => ({ ...s, notes: (s.notes ?? []).flatMap((x) => { const it = x.n !== "act" ? x : { ...x, broke: (x.broke ?? []).filter((k) => k !== group), ends: (x.ends ?? []).filter(([k]) => k !== group) }; return force && x.n === "won" && i === all.findLastIndex((q) => q.notes?.some((y) => y.n === "won") === true) ? [{ n: "act" as const, broke: [group], ends: [[group, "c:greatArm"] as const] }, x] : [it]; }) })) });
    for (const [seed, who] of SEEDS) {
      const { won, acts, end, log } = runOf(seed, who), last = acts.at(-1)!.fights.at(-1)!; if (!won) { if (acts.at(-1)!.told.crown !== undefined) wrong.push(`run ${seed}, ${who}: was lost`); continue; }
      won_++; for (const force of [true, false]) {
        const at = `run ${seed}, ${who}, by ${force ? "force" : "lights"}`, told = storyOf(as(log, last.group, force), end, STARTER, null), sheets = sheetsOf(told), page = sheets.at(-1)!.places.map((q) => q.scene), drawn = pagesOf(told).at(-1)!, area = (p: Panel): number => p.box[2] * p.box[3];
        if (page.length < 3 || page.length > 5) wrong.push(`${at}: ${page.length} pictures`); if (page[0]!.s !== "meets" || !page.some((x) => x.s === "earns")) wrong.push(`${at}: ${page.map((x) => x.s).join(" ")}`);
        if (sheets.slice(0, -1).some((x) => x.places.some((q) => "day" in q.scene && q.scene.s !== "event" && q.scene.day === last.day))) wrong.push(`${at}: it is told on another page too`);
        const over = page.findLast((x) => x.s !== "bleeds")!; if (force ? over.s !== "breaks" || over.kind !== last.group || over.crown?.lights !== end.lights : over.s !== "allLit") wrong.push(`${at}: it ends with ${over.s}`);
        if (!drawn.panels.every((p) => area(p) <= area(drawn.panels.at(-1)!))) wrong.push(`${at}: its end is not the largest picture`);
        // What the city fired before her first turn, for the lights she had landed with, stands where the battle begins (a new rule of 2026-12-27).
        const l = as(log, last.group, force), greeted = storyOf({ ...l, steps: l.steps.map((s) => ({ ...s, notes: (s.notes ?? []).map((x) => (x.n === "begun" && x.day === last.day ? { ...x, stormed: 20 } : x.n === "act" ? { ...x, storm: undefined } : x) as typeof x) })) }, end, STARTER, null), first = sheetsOf(greeted).at(-1)!.places.map((q) => q.scene.s);
        if (first[1] !== "storm" || first.filter((x) => x === "storm").length !== 1 || first.length > 5) wrong.push(`${at}: greeted by the city, and ${first.join(" ")}`);
      }
    }
    expect(wrong).toEqual([]); expect(won_).toBeGreaterThan(0);
  }, 300_000);

  // Of ten runs of one player read in a row the same two people stood in nine crew pictures, and the two pages of the landing were the same in eight (2026-12-27): what somebody has read in the last few runs is told as news no more.
  it("whoever a player has read of lately does not come aboard as somebody new, and the landing is one page then", () => {
    const again: string[] = []; let news = 0;
    for (const [seed, who] of SEEDS) { const { acts, log, end } = runOf(seed, who), told = acts.at(-1)!.told, first = inTurn(acts.map((x) => x.told)), knows = metIn(new Set(first.flatMap((t) => t.lines ?? []))), came = (t: Told): readonly string[] => t.scenes.flatMap((x) => (x.s === "cell" ? [x.who] : x.s === "sum" ? (x.guests ?? []) : [])).filter((id) => knows.has(id.slice(2)));
      news += came(told).length; for (const id of came(storyOf(log, end, STARTER, null, knows))) again.push(`run ${seed}, act ${told.act}: ${id}`); }
    expect(news).toBeGreaterThan(0); expect(again).toEqual([]);
    const lands = { cargo: 3, lights: { before: 4, after: 7 }, flagship: "appeal" }, words = (p: readonly Page[]): number => p.flatMap((x) => x.panels.flatMap((q) => q.says ?? [])).length;
    expect(arrival(lands)).toHaveLength(2); expect(arrival({ ...lands, again: "city" })).toHaveLength(1); expect(words(arrival({ ...lands, again: "ship" }))).toBe(0);
  }, 300_000);

  // "You have to include pieces that, when you read them, they're connected even if it's just an algorithm throwing shit together" (the owner, 2026-12-27).
  it("takes up what was chosen between the fights, with people who were aboard by then", () => {
    const wrong: string[] = []; let told_ = 0;
    for (const [seed, who] of SEEDS) { const { acts, end } = runOf(seed, who), chose = new Set(end.chosen.flatMap((c) => (c.choice === null ? [] : [`${c.signal}.${c.choice}`]))), came = new Map(end.story.flatMap((l) => (l.what === "aboard" ? [[l.id, l.day] as const] : [])));
      for (const { told } of acts) for (const [i, x] of told.scenes.entries()) if (x.s === "event") { told_++; const at = `run ${seed}, act ${told.act}, ${x.id}`; if (!chose.has(x.id)) wrong.push(`${at}: was not chosen`); for (const p of x.people) if ((came.get(p) ?? 99) > x.day) wrong.push(`${at}: ${p} came later`);
        // Aboard by the calendar, and further down on the page they "came aboard": seven of seventeen such pictures (found 2026-12-27).
        for (const y of told.scenes.slice(i + 1)) for (const g of y.s === "sum" ? (y.guests ?? []) : y.s === "cell" || y.s === "joins" ? [y.who] : []) if (x.who !== g && x.people.includes(g.slice(2))) wrong.push(`${at}: ${g} comes aboard further down`); }
    }
    expect(told_).toBeGreaterThan(8); expect(wrong).toEqual([]);
  }, 300_000);

  // The City Mirror (Rebel Radio since) strikes "by the city", and a thrown container was praised for it: whatever began with a "c" was taken for one (found 2026-12-27). What a shutter took its wall took too, and was counted twice; what the districts fire is nobody's aboard.
  it("who broke a ship is who did it: a container only where one was thrown, and the city where the city fired", () => {
    const go = pilot(undefined, "QUICK", 7); let s = engine.newRun({ seed: 7, difficulty: "regular", variant: null }, engine.profiles.fresh), l: Log = EMPTY;
    for (let key = go(s); key !== "f:end"; key = go(s)) [l, s] = write(l, s, key);
    const obs = engine.observe(s), page = obs.page as unknown as { readonly fight: { readonly foes: readonly { readonly id: string; readonly kind: string }[]; readonly arms: readonly { readonly id: string; readonly card: string }[] } }, [foe] = page.fight.foes, [arm] = page.fight.arms;
    const by = (...events: readonly object[]) => foughtIn(noted(l, { key: "f:x", before: obs, after: obs, events: [{ e: "fought", events }] as never }).steps, 1).at(-1)!, hurt = (who: string, n: number): object => ({ t: "hurt", id: foe!.id, n, by: who }), broke = { t: "break", id: foe!.id }, hull = (f: ReturnType<typeof by>): number => f.did.reduce((n, [, deed, x]) => n + (deed === "hull" ? x : 0), 0), before = hull(by());
    expect(by(hurt("city", 9), broke).last?.who).not.toBe("box"); expect(by({ t: "storm", id: foe!.id, at: 10, to: [foe!.id], n: 9 }, hurt("storm", 9), broke).last?.who).toBe("storm");
    const twice = by(hurt(arm!.id, 9), hurt("shutter", 9), broke); expect(hull(twice) - before).toBe(9); expect(twice.last?.who).toBe(`c:${arm!.card}`);
    // `arm` is only the hand with the best hold: of four readers two had it named as the one that broke Talok, and it was the city, and another hand (2026-12-27).
    const held = { ...broke, arm: arm!.id }; expect(by({ t: "storm", id: foe!.id, at: 30, to: [foe!.id], n: 9 }, hurt("storm", 9), held).last?.who).toBe("storm"); expect(by(hurt("qtam", 9), held).last?.who).toBe("p:tam");
    // Struck down by his own blade: that was the hand that turned it, and it is the greatest thing that was done to him.
    const turner = { ...obs, page: { ...obs.page, fight: { ...page.fight, arms: page.fight.arms.map((a, i) => (i === 0 ? { ...a, card: "captainsChair", on: foe!.id } : a)) } } } as unknown as typeof obs, his = foughtIn([...l.steps, noted(l, { key: "f:x", before: turner, after: turner, events: [{ e: "fought", events: [{ t: "gun", id: foe!.id, to: foe!.id, n: 30 }, hurt(foe!.id, 30), { ...broke, arm: page.fight.arms[1]!.id }] }] as never }).steps.at(-1)!], 1).at(-1)!;
    expect(his.last?.who).toBe("c:captainsChair"); expect(his.feats).toEqual([{ who: "c:captainsChair", on: foe!.kind, n: 30, turned: true }]);
  });

  // Four readers looked for their own run in it, and found what was not so (2026-12-27): "the comic told a wound that I never had"; the ship that they had just broken strikes, whole; "I looked for Nadia in it, and found Breshka".
  it("tells of no blow that cost nothing, of no ship that strikes after it was broken, and shows nobody alone where the words are about somebody else", () => {
    const wrong: string[] = []; let blows = 0;
    for (const [seed, who] of SEEDS) for (const { told } of runOf(seed, who).acts) told.scenes.forEach((x, i) => {
      const at = `run ${seed}, act ${told.act}`; if (x.s === "worst") { blows++; const opened = x.turn.cut.reduce((n, c, rib) => n + Math.max(0, c - x.turn.open[rib]!), 0); if (x.turn.blood >= x.turn.was && opened < 5 && (x.turn.cost ?? []).reduce((n, [, c]) => n + c, 0) < 5) wrong.push(`${at}, day ${x.day}: a blow by ${x.by.map(([k]) => k).join()} that cost nothing`); }
      if (x.s === "blow") { const left = x.turn.foes.filter(([, k]) => k === x.kind).length - (x.turn.fell ?? []).filter((k) => k === x.kind).length; if (x.took === true) { if (told.scenes[i - 1]?.s !== "breaks") wrong.push(`${at}: it does not say how the ${x.kind} broke`); } else if (left <= 0) wrong.push(`${at}: the ${x.kind} strikes, and is broken`); }
    });
    expect(blows).toBeGreaterThan(8); expect(wrong).toEqual([]);
    // She breaks it, and that is the end of her too: by her wounds, or by what it had already sent, though it was the small one of two.
    const died = (broke: string, by: string, open: number): readonly Scene[] => { const turn = (n: number, was: number, blood: number): object => ({ n: "turn", it: { n, was, blood, max: 70, open: [0, open, 0, 0, 0], cut: [0, open, 0, 0, 0], foes: [["f1", "bouncer", 40, 90], ["f2", "picket", 30, 30]], hands: [["greatArm", "f1"]], boxes: [], hits: [[by, 1, 20, open > 0 ? 0 : 1]], cost: [[by, was - blood, 1]], due: 0 } });
      return storyOf(read({ ...EMPTY, act: 1, whole: true, steps: [{ at: "x", notes: [{ n: "begun", group: "lanesReceipt", rank: "fight", day: 4, blood: 40, max: 70 }, turn(1, 40, 12), { n: "act", did: [["c:greatArm", "broke", 1]], broke: [broke], ends: [[broke, "c:greatArm"]] }, turn(2, 12, 0), { n: "lost", day: 4 }] }] }), engine.observe(engine.newRun({ seed: 7, difficulty: "regular", variant: null }, engine.profiles.fresh)), STARTER, null).scenes; };
    for (const [broke, open] of [["bouncer", 20], ["picket", 0]] as const) { const scenes = died(broke, broke, open); expect(scenes.at(-2)).toMatchObject({ s: "breaks", kind: broke, by: "c:greatArm" }); expect(scenes.at(-1)).toMatchObject({ s: "blow", kind: broke, took: true }); }
    expect(died("picket", "bouncer", 0).at(-1)).toMatchObject({ s: "blow", kind: "bouncer" }); expect(died("picket", "bouncer", 0).at(-1)).not.toHaveProperty("took");
    // And a pilot was told of, and there stood two of the crew: whoever the words are about, and is not aboard, is in the picture (2026-12-28).
    const signals = new Set(allLines().filter((x) => x.slot === "event" && ofOthers(x.key)).map((x) => x.key)); expect(signals.size).toBeGreaterThan(50);
    for (const id of signals) for (const room of [[1104, 430], [470, 560]] as const) { const scene: Scene = { s: "event", day: 5, id, room: "tanks", people: ["breshka", "ulla"] }, { picture } = panelOf({ scene, id: "x", box: [48, 48, ...room], nth: 0 }, { act: 2, shape: "fair", seed: 3, day: 9, scenes: [scene] }, ["A line of the length that such a line has, said of somebody."]), lays = (picture.lays ?? []).map((l) => String("put" in l ? l.put : "")), shot = shotOf(picture.of);
      if (shot === null ? !lays.some((x) => x.startsWith("print:") || (x.startsWith("person:") && !["person:breshka", "person:ulla"].includes(x))) : shot.things.length === 0) wrong.push(`${id}: it shows ${lays.join() || "nobody"}`); }
    expect(wrong).toEqual([]);
  }, 300_000);

  // The Auditor's lines were steps: it was drawn five times as high as it is painted, and so were Absolute and Appeal, from the first day on; and the words lay on the forehead of the Ram Head that "put its forehead down" (a player by hand, 2026-12-28).
  it("draws every ship in the proportions of its picture and no coarser than it can be seen, and keeps the words off the hand that they are about", () => {
    const wrong: string[] = [], art = new URL("../look/art/", import.meta.url), sizeOf = (file: string): readonly [number, number] => { const b = readFileSync(new URL(file, art)), at = b.indexOf("VP8 "), kind = b.toString("latin1", 12, 16); return kind === "VP8X" ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : kind === "VP8L" ? [1 + (b.readUInt32LE(21) & 0x3fff), 1 + ((b.readUInt32LE(21) >> 14) & 0x3fff)] : [b.readUInt16LE(at + 14) & 0x3fff, b.readUInt16LE(at + 16) & 0x3fff]; };
    const kinds = Object.keys(book.foes); for (const kind of kinds) for (const as of [undefined, "strikes", "bow", "stern"] as const) { const it = hullOf(kind, as); if (it === null) continue; const [w, h] = sizeOf(`${it.name}.webp`), off = it.h / it.w / (h / w); if (off > 1.1 || off < 0.9) wrong.push(`${kind} ${as ?? ""}: ${off.toFixed(2)} times as high as it is painted`); }
    const turn = (kind: string) => ({ n: 1, was: 60, blood: 40, max: 70, open: [0, 6, 0, 0, 0], cut: [0, 14, 0, 0, 0], foes: [["f1", kind, 40, 80]], hands: [["bootScraper", "f1"]], boxes: [0, 4], hits: [[kind, 1, 14, 0]], cost: [[kind, 20, 1]], due: 0 }), words = ["A Raider had finished its run-up, and we were at the end of it, but our Ram Head put its forehead down and…", "…did not look up again until it was on the other side of the ship."];
    for (const kind of kinds) for (const scene of [{ s: "earns", day: 2, who: "c:bootScraper", kind, turn: turn(kind), act: 2 }, { s: "spared", day: 2, group: kind, foes: [kind], kind, due: 20, by: "c:bootScraper", turn: turn(kind) }, { s: "spared", day: 2, group: kind, foes: [kind], kind, due: 20, by: "broke", broke: ["c:bootScraper", 1], turn: turn(kind) }, { s: "breaks", kind, by: "c:bootScraper", boxes: 0, many: false, act: 2 }, { s: "boss", day: 2, kind, group: kind, cost: 4, by: "c:bootScraper", box: false, boxes: 0, turn: turn(kind) }] as unknown as readonly Scene[]) for (const size of [[1104, 430], [1104, 300], [560, 440], [440, 480]] as const) {
      const { picture, says = [] } = panelOf({ scene, id: "x", box: [48, 48, ...size], nth: 0 }, { act: 2, shape: "fair", seed: 4, day: 3, scenes: [scene] }, words), shot = shotOf(picture.of)!, about = aboutIn(scene, shot), at = `${scene.s}, ${kind}, ${size.join("x")}`; if (about === undefined) { wrong.push(`${at}: the hand is not in it`); continue; }
      const under = hidden(shot, about, says.map((b) => { const [x, y, w, h] = boxOf(lay(b)); return [x - 48, y - 48, w, h]; })); if (under > 0.4) wrong.push(`${at}: ${Math.round(100 * under)} of 100 of the hand are not seen`); if (coarse(shot) > 1.65) wrong.push(`${at}: a dot is ${coarse(shot).toFixed(1)} units`);
    }
    expect(wrong).toEqual([]);
  }, 120_000);

  // "We loaded the Wreck Driver with a wreck and gave it to the Leech": it had the Leech itself, and the Leech's wreck on the turn after that (a player, 2026-12-28).
  it("says of a hand that it used a wreck on a ship only where it had one while that ship was there", () => {
    const turn = (foes: readonly string[], on: string) => ({ foes: foes.map((kind, i) => [`f${i + 1}`, kind, 10, 10] as const), hands: [["niceGun", on]] as const }), turns = [turn(["leech", "ram"], "f1"), turn(["ram"], "k1")] as unknown as Parameters<typeof heldWreck>[0];
    expect([heldWreck(turns, "c:niceGun", "leech"), heldWreck(turns, "c:niceGun", "ram"), heldWreck(turns, "c:palm", "ram")]).toEqual([false, true, false]);
  });

  // "Talok struck at it, and struck again, and the chains held", of a battle that was over in one turn, and in it he had not struck (found by the stage builder, 2026-12-28).
  it("tells of no blow by a ship that never struck", () => {
    const said = (strikes: readonly string[]): string => Array.from({ length: 24 }, (_, seed) => ["readingLamp", "dinnerGong", "fatLip"].map((part) => { const told = { act: 3, shape: "fair", seed, day: 30, scenes: [{ s: "meets", day: 30, group: "talok", foes: [["f1", "talok", 99, 99]], kind: "talok", boxes: [] }, { s: "earns", day: 30, who: `c:${part}`, kind: "talok", turn: null, act: 3 }], facts: { start: 3, lights: [], people: [], scarred: false, fights: [{ day: 30, group: "talok", foes: ["talok"], blood: 60, max: 70, low: 60, left: 60, broke: 1, again: false, boxes: 3, strikes }] } } as unknown as Told; return pagesOf(inTurn([told])[0]!).flatMap((p) => p.panels.slice(-1).flatMap((q) => (q.says ?? []).map((b) => b.text))).join(" "); }).join(" ")).join(" ");
    const blows = /struck|every blow|every one of its blows|to hit|somebody hits|hits our/i; expect(said([])).not.toMatch(blows); expect(said(["talok", "talok"])).toMatch(blows);
  });

  // Seven arms with their parts on the page of the end, and five plain ones in the comic before it; and a blue container that was thrown was orange there (a player, 2026-12-28).
  it("shows her as she is in this run, with all her arms and what is in them, and the very container that was thrown", () => {
    const wrong: string[] = []; let thrown = 0, won = 0;
    const armsIn = (page: Page): readonly { readonly part: string }[] => page.panels.flatMap((p) => (p.picture.lays ?? []).flatMap((l) => (shotOf(l.put)?.things ?? []).flatMap((q) => (q.t === "her" ? (q.arms ?? []) : q.t === "hand" ? [q] : []))));
    for (const [seed, who] of SEEDS) {
      const run = runOf(seed, who), has = new Set(run.end.deck.map((c) => c.id as string));
      // Which of her containers it was is known; some that are thrown are none of hers, a ship of theirs had them.
      for (const { fights } of run.acts) for (const f of fights) { const n = f.threw.filter(([what]) => what === "box").length, own = (f.crates ?? []).length; thrown += own; if (own > n) wrong.push(`run ${seed}, day ${f.day}: ${n} containers thrown, and of hers ${JSON.stringify(f.crates)}`); }
      if (!run.won) continue; won++;
      const arms = armsIn(runPages(run.log, run.end).pages.at(-1)!); if (arms.length !== Math.min(8, run.end.arms.length) || arms.some(({ part }) => part !== "plain-bare" && !has.has(part))) wrong.push(`run ${seed}: ${run.end.arms.length} arms, and on the last page ${arms.map((q) => q.part).join()}`);
    }
    const box = (scene: Scene): readonly number[] => (shotOf(panelOf({ scene, id: "x", box: [48, 48, 470, 470], nth: 0 }, { act: 2, shape: "fair", seed: 4, day: 3, scenes: [scene] }, ["A whole container went into it at once."]).picture.of)?.things ?? []).flatMap((q) => (q.t === "box" ? [q.n] : []));
    expect(box({ s: "earns", day: 3, who: "c:longLance", kind: "relief", turn: null, act: 2, threw: "box", crates: [5, 3] })).toEqual([numbered(3)]); expect(box({ s: "breaks", kind: "relief", by: "box", boxes: 1, many: false, act: 2, crates: [3] })).toEqual([numbered(3)]);
    expect(armsIn(arrival({ cargo: 3, lights: { before: 4, after: 7 }, flagship: "talok", arms: ["niceGun", "", "keelhaul"] })[0]!).map((q) => q.part).toSorted()).toEqual(["keelhaul", "niceGun", "plain-bare"]);
    expect(thrown).toBeGreaterThan(0); expect(won).toBeGreaterThan(0); expect(wrong).toEqual([]);
  }, 120_000);

  // "All our hands were busy, and it was still coming" stood beside the cell that was opened after that fight: neither ship nor day was named any more (a player, 2026-12-28).
  it("who did what in a fight stands with that fight, and not after what came of it", () => {
    const wrong: string[] = []; let many = 0;
    for (const [seed, who] of SEEDS) for (const { told } of runOf(seed, who).acts) told.scenes.forEach((x, i) => { if (x.s !== "earns" || x.meets === true) return; many++; const before = told.scenes[i - 1]?.s ?? "nothing"; if (["nothing", "opens", "cell", "joins", "event", "sum", "rests", "easy", "waits"].includes(before)) wrong.push(`run ${seed}, act ${told.act}: ${x.who} after ${before}`); });
    expect(many).toBeGreaterThan(10); expect(wrong).toEqual([]);
  }, 120_000);

  // "They insisted on paying for their passage", and the hold was full: "as far as I can count I got nothing" (a reader, 2026-12-27).
  it("does not thank anybody for what found no room aboard", () => {
    const event = { n: "event", day: 23, id: "vote.leave" } as const, steps = (...notes: readonly object[]) => [{ at: "", notes }] as unknown as Log["steps"];
    expect(happenedIn(steps(event)).map((x) => x.id)).toEqual(["vote.leave"]); expect(happenedIn(steps(event, { n: "behind", day: 23 }))).toEqual([]); expect(happenedIn(steps(event, { n: "day", day: 24, boxes: 5, lights: 20 }, { n: "behind", day: 24 }))).toHaveLength(1);
  });

  // "Against Infernal Course. It had 161 of 161 left": that was the Maul beside it (a reader, 2026-12-27).
  it("how near it was is said of the ship that the battle was lost to, and not of a larger one beside it", () => {
    const foes = [{ id: "f1", kind: "talok", hull: 66, max: 120 }, { id: "f2", kind: "ram", hull: 161, max: 161 }], hit = [{ t: "hurt", id: "f1", left: 12 }];
    expect(nearOf(foes, hit, ["talok", "ram", "lighter"], [], "talok")).toEqual({ left: 12, of: 120 }); expect(nearOf(foes.slice(1), [], ["talok", "ram"], [], "talok")).toBeNull();
    expect(nearOf([{ id: "f1", kind: "muster", hull: 9, max: 9 }], [], ["muster", "muster", "muster"], [{ kind: "muster" }], "muster")).toEqual({ left: 2, of: 3, ships: true });
  });

  // The last ship broke at 48, and the wounds took her to 17 after that: the page had it the other way round (found 2026-12-26).
  it("where the last ship broke before the wounds took her to her lowest, the pages have it in that order", () => {
    const { scenes } = actOf([5, "handsToYourself", "hard", { was: 70, blood: 48, loom: 22, foe: "handsToYourself", hits: [["handsToYourself", 1, 31, 0]] }, { was: 48, blood: 17, foe: "handsToYourself", broke: ["handsToYourself"], did: [["c:palm", "broke", 1]], after: true }]), at = (s: string): number => scenes.findIndex((x) => x.s === s);
    expect(at("breaks")).toBeGreaterThan(0); expect(at("bleeds")).toBeGreaterThan(at("breaks")); expect(at("lowest")).toBe(-1);
  });

  // "You bled 60 on the last turn, out of one wound", and 28 of them were (found 2026-12-26).
  it("the page of the end says how much of the last blood came out of wounds", () => {
    expect(bledOf([{ t: "bleed", rib: null, n: 29 }, { t: "bleed", rib: 2, n: 28 }, { t: "bleed", rib: null, n: 3 }])).toBe("You lost 60 blood on the last turn, 28 of it out of one wound.");
    expect(bledOf([{ t: "bleed", rib: 1, n: 5 }, { t: "bleed", rib: 2, n: 4 }])).toBe("You bled 9 on the last turn, out of 2 wounds.");
  });

  // A Snatcher and a Raider were named where a Lurker stood; and a Raider's cut, the commonest close call, was none, for it bleeds a turn later (found 2026-12-26).
  it("of a blow that came to nothing it names whoever would have struck, a cut too", () => {
    const wrong: string[] = []; let met = 0; const DAY = 14;
    for (const seed of [7, 19, 53, 302, 304, 309, 312]) {
      const difficulty = seed > 300 && seed % 2 === 0 ? "regular" : "hard", go = pilot({ ...HABITS, day: DAY }, "QUICK", seed), spent = (r: RunState): Readonly<Record<string, number>> => { const now = r.place.at === "fight" ? (r.place.fight as { cost?: Record<string, number> }).cost ?? {} : {}, all: Record<string, number> = { ...r.cost }; for (const [k, n] of Object.entries(now)) all[k] = (all[k] ?? 0) + n; return all; };
      const strikes = new Map<string, readonly string[]>(); let s = engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh), l: Log = EMPTY, end = engine.observe(s), fresh = true;
      while (s.act === 1 && s.place.at !== "end") {
        if (s.place.at === "fight" && fresh) {
          const { turn, foes } = s.place.fight as { turn: number; foes: { id: string; kind: string }[] }, ends = step(s, "f:end"), then = spent(ends.state), now = spent(s), cuts = ends.log.flatMap((x) => ("e" in x && x.e === "fought" ? (x.events as readonly Ev[]) : [])).flatMap((e) => (e.t === "wound" ? foes.filter((f) => f.id === e.by).map((f) => f.kind) : []));
          strikes.set(`${s.day} ${turn}`, [...new Set([...Object.keys(then).filter((k) => then[k]! > (now[k] ?? 0)), ...cuts])]);
        }
        end = engine.observe(s); const key = go(s), was = s.place.at === "fight"; [l, s] = write(l, s, key); fresh = !was || key === "f:end";
      }
      for (const x of storyOf(l, end, STARTER, null).scenes) if (x.s === "spared") { met++; const did = strikes.get(`${x.day} ${x.turn.n}`) ?? []; if ([...new Set(x.foes)].toSorted().join() !== [...did].toSorted().join()) wrong.push(`run ${seed}, day ${x.day}: names ${x.foes.join(", ")}, and it was ${did.join(", ")}`); }
    }
    expect(met).toBeGreaterThan(0); expect(wrong).toEqual([]);
  }, 120_000);

  // "We had -undefined drops, and one hand that would still do as it was told": some ships strike in fractions, and her blood was three and a half (found by a player, 2026-12-27).
  // "We were down to most of our blood." (two readers, 2026-12-27)
  it("nobody is down to half of her blood or more", () => {
    const wrong: string[] = []; for (const [seed, who] of SEEDS) for (const act of inTurn(runOf(seed, who).acts.map((a) => a.told))) for (const text of tellAll(act)) if (/(down to|only|barely|just|hardly) (most|half) of our blood/.test(text)) wrong.push(`run ${seed}: “${text}”`);
    expect(wrong).toEqual([]);
  }, 60_000);

  it("what was left of her blood is said in words, also where it is no whole number", () => {
    expect([0.4, 1, 3.5, 12, 12.2, 0].map((n) => leftOf(n, 70))).toEqual(["one drop of blood", "one drop of blood", "four drops of blood", "twelve drops of blood", "less than a quarter of our blood", "one drop of blood"]);
    for (const n of [-3, -0.5, 0, 0.4, 3.5, 12.2, 19.9, 20, 99.6, 100, 121, 5000, Number.NaN, Number.POSITIVE_INFINITY]) expect(spell(n), String(n)).toMatch(/^[a-z]+([ -][a-z]+)*$/);
    expect([1, 2, 12, 20, 21, 30, 100, 105].map(nth)).toEqual(["first", "second", "twelfth", "twentieth", "twenty-first", "thirtieth", "hundredth", "hundred and fifth"]);
  });

  // The owner of "That turn cost us nothing": "it reads like a log; it's supposed to be a comic and narrative" (2026-12-26). So it is one text over the pictures, and this is what a text needs.
  it("a run is told as one text: every picture has its words, what is begun is finished, nothing is said twice, and nothing out of a ledger", () => {
    const wrong: string[] = [], LEDGER = /\b(turns?|rounds?|damage|damaged|somehow|kettle|glow\w*|cost us|saved us|for the first time|in the end|that was that|little did|act|hit points|hp|player|game|card|cards|day \d+)\b|[{}]|\.\.\./i;
    for (const line of allLines()) for (const text of line.say) if (LEDGER.test(text.replace(/\{\w+\}/g, "one"))) wrong.push(`${line.slot}/${line.key}: ${text}`);
    // The same acts once more with her blood in fractions, as it is after some ships.
    const less = (n: number): number => Math.max(0.4, n - 0.6), fractions = (told: Told): Told => (told.facts === undefined ? told : { ...told, facts: { ...told.facts, fights: told.facts.fights.map((f) => ({ ...f, low: less(f.low), ...(f.stood === undefined ? {} : { stood: less(f.stood) }) })) } });
    const tells = (told: readonly Told[], who: string): void => {
      for (const act of [...inTurn(told), ...inTurn(told.map(fractions))]) for (const text of tellAll(act)) if (/undefined|NaN|(^|[^\w…])-\w|\d/.test(text)) wrong.push(`${who}, act ${act.act}: “${text}”`);
      const said = new Set<string>();
      for (const act of inTurn(told)) {
        const texts = tellAll(act), at = `${who}, act ${act.act}`; for (const [id, say] of Object.entries(act.words ?? {})) if (say.length === 0) wrong.push(`${at}: no words for ${id}`);
        texts.forEach((t, i) => { if (t.endsWith("…") && texts[i + 1]?.startsWith("…") !== true) wrong.push(`${at}: “${t}” is not gone on with: “${texts[i + 1]}”`); if (t.startsWith("…") && texts[i - 1]?.endsWith("…") !== true) wrong.push(`${at}: “${t}” goes on with nothing`); if (/[{}]/.test(t)) wrong.push(`${at}: “${t}”`); });
        for (const id of act.lines ?? []) { const it = lineOf(id); if (said.has(id) && it?.plain === false) wrong.push(`${at}: twice “${it.line.say.join(" ")}”`); said.add(id); }
        // How close it was is said once in every fight that hung by a thread, or was lost.
        if (act.scenes.some((x) => x.s === "lowest" || x.s === "bleeds" || x.s === "blow") && !texts.some((t) => /\bdrops?\b|\bof our blood\b/.test(t))) wrong.push(`${at}: nobody says how close it was`);
      }
    };
    for (let seed = 401; seed < 440; seed++) tells([act1(seed, seed % 2 === 0 ? "regular" : "hard").told], `run ${seed}`);
    for (const [seed, who] of SEEDS) tells(runOf(seed, who).acts.map((a) => a.told), `run ${seed}, ${who}`);
    expect(wrong).toEqual([]);
  }, 240_000);

  // In 30 of 62 fights against several ships one struck that the pages had never let arrive, and "Lucian Abbey memorized its markings" was said of somebody nobody had met (two readers, 2026-12-27).
  it("no ship strikes that has not come, and nobody is named who has not been presented", () => {
    const wrong: string[] = [], ships = Object.keys(book.foes).filter((k) => !["hard", "boss"].includes(book.groups[k]?.rank ?? "") && !["station", "chain", "cable", "turretA", "turretB", "turretC", "turretD", "clerk"].includes(k)).map((k) => tongue.name(k)); let several = 0;
    for (const [seed, who] of SEEDS) {
      const before: string[] = []; for (const act of inTurn(runOf(seed, who).acts.map((a) => a.told))) {
        const fights = act.scenes.filter((x) => x.s === "meets" && new Set(x.foes.map(([, k]) => k)).size > 1); several += fights.length; const told = new Map(sheetsOf(act).flatMap((x) => x.places.map((q) => [q.id, q.scene.s] as const))), slots = new Map((act.lines ?? []).map((id) => lineOf(id)!).map(({ line }) => [line.say[0]!, line.slot]));
        for (const page of pagesOf(act)) for (const q of page.panels) for (const { text } of q.says ?? []) {
          // What struck, or broke, in the fight that is told picture by picture: there a ship is spoken of as known.
          if (["holds", "beat", "blow", "lowest", "breaks", "bleeds"].includes(told.get(q.id) ?? "")) for (const name of ships) { const at = text.search(new RegExp(`\\b[Tt]he ${name}\\b(?! [A-Z])`)); if (at >= 0 && !new RegExp(`\\b${name}`).test(`${before.join(" ")} ${text.slice(0, at)}`)) wrong.push(`run ${seed}, ${q.id}, the ${name}: “${text}”`); }
          before.push(text);
        }
        for (const id of Object.keys(act.facts?.from ?? {})) { const name = tongue.name(id), first = pagesOf(act).flatMap((p) => p.panels.flatMap((q) => (q.says ?? []).map((b) => b.text))).find((t) => t.includes(name)); if (first === undefined) continue; const own = [...slots].some(([say, slot]) => ["door", "pod", "came", "left", "had", "kept"].includes(slot) && (say.includes(name) || say.includes("{who}"))); if (!own && !/, (whom we had|who had come|who was with)/.test(first)) wrong.push(`run ${seed}, act ${act.act}, ${name}: “${first}”`); }
      }
    }
    expect(several).toBeGreaterThan(5); expect(wrong).toEqual([]);
  }, 120_000);

  // In 55 of 74 easy acts somebody who came aboard was on no page (found 2026-12-26).
  it("everybody who comes aboard in an act is seen in it, or named", () => {
    const missing: string[] = [];
    for (const [seed, who] of SEEDS) { const { acts, end } = runOf(seed, who); for (const { told } of acts) {
      if (told.shape === "lost") continue; const page = JSON.stringify(pagesOf(told)); for (const j of end.story) if (j.what === "aboard" && j.act === told.act && !page.includes(j.id) && !page.includes(tongue.name(j.id))) missing.push(`run ${seed}, act ${told.act}: ${j.id}, day ${j.day}`);
    } }
    expect(missing).toEqual([]);
  }, 120_000);

  it("keeps every caption inside its panel, clear of the others, in letters of a readable size", () => {
    const wrong: string[] = [], screen = { w: 832, h: 378 };
    for (const [seed, who] of [[201, "PLAIN"], [214, "QUICK"]] as const) for (const { told } of runOf(seed, who).acts) for (const page of pagesOf(told)) for (const p of page.panels) for (const b of p.says ?? []) {
      const [x, y, w, h] = p.box; if (b.at[0] < x || b.at[0] > x + w || b.at[1] < y || b.at[1] > y + h) wrong.push(`run ${seed}: “${b.text}” lies outside`);
      const best = Math.max(...looks(page, screen).filter((l) => l.on.includes(p.id)).map((l) => scaleOf(l.box, screen) * LETTER * (b.size ?? 1))); if (best < 11) wrong.push(`run ${seed}: “${b.text}” ${best.toFixed(1)}`);
    }
    expect(wrong).toEqual([]);
  }, 120_000);

  // Three times a caption lay on the face of whoever the page was about; in the long passage it was on every third (found 2026-12-27).
  it("no caption lies on the face of somebody who stands in the picture", () => {
    const wrong: string[] = []; let faces = 0;
    // The figures are drawn at one size in all pictures, so where somebody's mouth is says where the face is: a caption keeps that far off it.
    const on = (q: Panel, [x, y]: readonly [number, number], r: number): boolean => {
      const [x0, y0, w, h] = q.box; if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return false; faces++; return (q.says ?? []).some((b) => { const [bx, by, bw, bh] = boxOf(lay(b)); return x + r > bx && x - r < bx + bw && y > by && y - 2 * r < by + bh; });
    };
    for (const [seed, who] of SEEDS) for (const act of inTurn(runOf(seed, who).acts.map((a) => a.told))) for (const page of pagesOf(act)) for (const q of page.panels) {
      const [x0, y0, w, h] = q.box, shot = shotOf(q.picture.of), told = `run ${seed}, act ${act.act}, ${q.id}: “${(q.says ?? []).map((b) => b.text).join(" ")}”`;
      if (shot !== null) for (const t of shot.things) { if (t.t !== "person") continue; const { mouth: [mx, my] } = stands(t.id, [0, 0], 1, 1); if (on(q, [x0 + w / 2 + (t.at[0] + mx * t.high - shot.at[0]) * shot.k, y0 + h / 2 + (t.at[1] + my * t.high - shot.at[1]) * shot.k], 0.03 * t.high * shot.k)) wrong.push(`${told} on ${t.id}`); }
      else for (const l of q.picture.lays ?? []) {
        // Only the cabin, the passage and her rooms: at a door the words are at somebody's feet.
        if (!l.put.startsWith("person:") || l.at === undefined || l.w === undefined || !/^(cabin|passage|room)/.test(q.picture.of)) continue; const id = l.put.slice(7), wide = /^passage/.test(q.picture.of) ? 1392 / 1114 : 1672 / 941, high = 2 * l.w * wide, [sx, sy, sw, sh] = q.picture.shows ?? (w / h > wide ? [0, (1 - (wide * h) / w) / 2, 1, (wide * h) / w] : [(1 - w / h / wide) / 2, 0, w / h / wide, 1]), { mouth: [mx, my] } = stands(id, [0, 0], 1, 1);
        if (on(q, [x0 + ((l.at[0] + (mx * high) / wide - sx) / sw) * w, y0 + ((l.at[1] + high / 2 + my * high - sy) / sh) * h], (0.03 * high * h) / sh)) wrong.push(`${told} on ${id}`);
      }
    }
    expect(faces).toBeGreaterThan(30); expect(wrong).toEqual([]);
  }, 120_000);

  it("a run saved by an older build, or before there was a comic, has its pages too", () => {
    const go = pilot(undefined, "QUICK", 7); let s = engine.newRun({ seed: 7, difficulty: "regular", variant: null }, engine.profiles.fresh);
    while (s.place.at !== "seam" || s.asks.length > 0) s = step(s, go(s)).state;
    const end = engine.observe(s), older = { v: 1, began: { act: 1 }, from: "", took: {}, back: [], told: [{ act: 1, beats: [] }], steps: [{ at: "x", notes: [{ n: "begun", group: "handsToYourself", rank: "hard", day: 5, blood: 60, max: 70 }, { n: "blow", it: { lost: 40, low: 20 } }] }, { at: "y", notes: [{ n: "won", group: "handsToYourself", rank: "hard", day: 5, turns: 6, blood: 20, boxes: 1 }] }] };
    for (const l of [EMPTY, read(older), read(null)]) { const pages = pagesOf(storyOf(l, end, STARTER, waitsFor(end))); expect(pages.length).toBeGreaterThan(0); expect(pages[0]!.panels[0]!.says![0]!.text).not.toBe(""); }
  });

  // Talok's group got another name in a merge, and his page, his part of the arrival and his end were gone without a word (found 2026-12-26).
  it("every boss that a run can have is awaited on a page, and the last ones come to the city and have an end", () => {
    const wanting: string[] = [], bosses = new Map<string, number>();
    for (let seed = 1; seed <= 60; seed++) engine.observe(engine.newRun({ seed, difficulty: seed % 2 === 0 ? "regular" : "hard", variant: null }, engine.profiles.fresh)).bosses.forEach((id, i) => bosses.set(id, i + 1));
    for (const [id, act] of bosses) {
      if (act > 1 && !pagesOf({ act: act - 1, shape: "fair", seed: 1, day: 9, scenes: [{ s: "opens", act: act - 1, day: 9, boxes: 3, at: [0, 4, 12] }, { s: "waits", id, slots: {} }] }).flatMap((p) => p.panels).some((p) => p.id.endsWith("waits"))) wanting.push(`${id} is not awaited`);
      if (act === 3 && !arrival({ cargo: 3, lights: { before: 4, after: 7 }, flagship: id })[1]!.panels.some((p) => p.id === "A2.5")) wanting.push(`${id} does not come to the city`);
      if (act === 3 && lastPage({ how: "won", lights: 40, flagship: id }).panels.length < 2) wanting.push(`${id} has no end`);
    }
    expect(wanting).toEqual([]);
  });

  // The last line of a won run stood on a phone in letters nobody could read, though its page names a closer stop (found 2026-12-26).
  it("every line of the pages that are written by hand can be read on a phone held across", () => {
    const screen = { w: 832, h: 378 }, small: string[] = [];
    const pages = [...INTRO, ...["everythingInItsPlace", "appeal", "talok"].flatMap((flagship) => [lastPage({ how: "won", lights: 40, flagship }), ...arrival({ cargo: 3, lights: { before: 4, after: 7 }, flagship })]), ...[0, 1, 2].map((form) => lastPage({ how: "lost", lights: 3, form, aboard: ["tam", "esperanza", "norm", "ulla"].map((id) => ({ id, name: tongue.name(id) })), by: { kind: "picket", name: "Raider" } })), lastPage({ how: "lost", lights: 3, by: { kind: "picket", name: "Raider" } }), lastPage({ how: "taken", lights: -40 })];
    for (const page of pages) for (const p of page.panels) for (const b of p.says ?? []) {
      if (b.faint === true || b.text === "") continue;
      const best = Math.max(...looks(page, screen).filter((l) => l.on.includes(p.id) && b.at[0] > l.box[0] && b.at[0] < l.box[0] + l.box[2] && b.at[1] > l.box[1] && b.at[1] < l.box[1] + l.box[3]).map((l) => scaleOf(l.box, screen) * LETTER * (b.size ?? 1)));
      if (best < 11) small.push(`${p.id}: “${b.text}” ${best.toFixed(1)}`);
    }
    expect(small).toEqual([]);
  });

  // The last stop before the last battle was a small picture that had just been there, over half a page of nothing; and the two buttons in the corner lay on "us in" (a player on a phone, 2026-12-28).
  it("on a phone held across no stop shows again what the one before it showed, and no words lie under the buttons in the corner", () => {
    const wrong: string[] = [], pages = [...arrival({ cargo: 3, lights: { before: 4, after: 7 }, flagship: "everythingInItsPlace" }), ...SEEDS.slice(0, 3).flatMap(([seed, who]) => runOf(seed, who).acts.flatMap((a) => pagesOf(a.told)))]; let moved = 0;
    for (const [w, h] of [[844, 390], [667, 375]] as const) {
      const room = { x: 6, y: 6, w: w - 12, h: h - 12 }, corner = { x: w - 112, y: 52 };
      for (const page of pages) looks(page, room).forEach((l, i, all) => {
        const before = all[i - 1]?.box, [x, y, bw, bh] = l.box, words = wordsIn(page, l), { s, x: x0, y: y0 } = lying(l.box, room, words, corner), at = `${w}: ${page.id} ${l.on.join()}`; if (s !== scaleOf(l.box, room)) moved++;
        if (before !== undefined && words.length === 0 && x > before[0] && y > before[1] && x + bw < before[0] + before[2] && y + bh < before[1] + before[3]) wrong.push(`${at} again`);
        for (const [a, b, c, d] of words) { if (x0 + (a + c) * s > corner.x && y0 + b * s < corner.y && y0 + (b + d) * s > 0) wrong.push(`${at} under the buttons`); } if (words.length > 0 && LETTER * s < 0.8 * LETTER * scaleOf(l.box, room)) wrong.push(`${at} too small`);
      });
    }
    expect(moved).toBeGreaterThan(0); expect(wrong).toEqual([]);
  }, 120_000);

  // On page 6 the first picture of the strip stood alone on a dark phone, and two first readers thought it had not loaded (2026-12-26).
  it("no picture of a strip stands alone on a phone, however it is held", () => {
    const alone = ([[832, 378], [655, 363], [378, 728]] as const).flatMap(([w, h]) => INTRO.flatMap((page) => looks(page, { w, h }).filter((l) => l.on.length < 2 && page.strips?.some((s) => s.includes(l.on[0]!)) === true).map((l) => `${w}x${h}: ${l.on.join()}`)));
    expect(alone).toEqual([]);
  });
});

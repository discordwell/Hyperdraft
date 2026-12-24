// The case band (audit 5.3 C2; ui-v2 D9 to D11, ui-v2-additions sections 2
// and 3). The owner, 2026-12-04 (BRIEF 5.4): "there are way too many words",
// "I don't want a timer", and each case says whether its steps go
// "concurrently or ... in parallel". The owner will not playtest, so what the
// band shows must be what the rules do: a staged spend's ghost pips are where
// its symbols land when the turn ends (read off the page's markup on every
// reference state and every spend it can stage, and through the band's model
// at every end of turn of played runs); steps open together are lit together;
// the fist stands only once the last wave is in (ruling 5); and each step's
// tooltip says what it asks, what filling it does and who it brings.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { EncounterView, EventBlock, GameEvent, LogEntry, StepKey } from "@yard/core";
import { flagId, observe, parseSpendPayload, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { encounterState, rand, randomEncounterSetup } from "@yard/sim";
import { REFERENCES, referenceState } from "../../src/shared/hooks/reference.ts";
import { exampleSession, referenceSession } from "../../src/shared/hooks/fixtures.ts";
import type { Session } from "../../src/shared/session/session.ts";
import { Session as RunSession } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { bandOf } from "../../src/encounter/band.ts";
import { aimChip, clearedFlags } from "../../src/encounter/chips.ts";
import { CaseBand } from "../../src/encounter/CaseBand.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { encounterCues } from "../../src/encounter/cues.ts";
import type { Delivered } from "../../src/shared/timeline/cue.ts";
import { testStore } from "../shared/store-runs.ts";
import { frameSessions } from "../shared/frames.ts";
import { assets, enc, frameAt, render, tagsWith } from "./helpers.ts";
import { edit, enc as enc0, start } from "../../../protocol/test/truth/helpers.ts";

const isBlock = (x: LogEntry): x is EventBlock => "block" in x && "children" in x;

/** Where an end of turn's spend put its symbols: each step's count after the last symbol it took (rule 21's `placed`, inside the spend). */
function landed(events: readonly LogEntry[], within: readonly string[] = []): Map<StepKey, number> {
  const out = new Map<StepKey, number>();
  for (const x of events) {
    if (isBlock(x)) {
      for (const [k, v] of landed(x.children, [...within, x.block])) out.set(k, v);
      continue;
    }
    const e = x as GameEvent;
    if (e.e === "placed" && within.includes("spend")) out.set(e.step, e.after);
  }
  return out;
}

type Drawn = { readonly key: string; readonly filled: boolean; readonly placed: number; readonly count: number; readonly ghost: number };

/** Every tile in the markup with its pips as drawn: placed, ghosts and count (a filled tile is its tick, no pips). */
function drawnTiles(markup: string): Drawn[] {
  const out: { key: string; filled: boolean; placed: number; count: number; ghost: number }[] = [];
  for (const m of markup.matchAll(/<[a-z]+\s[^>]*>/g)) {
    const tag = m[0];
    const key = tag.match(/data-step-key="([^"]+)"/);
    if (key !== null) out.push({ key: key[1]!, filled: tag.includes('data-filled="true"'), placed: 0, count: 0, ghost: 0 });
    const pips = tag.match(/data-pips="(\d+)\/(\d+)"/);
    const ghost = tag.match(/data-ghost="(\d+)"/);
    if (pips !== null && out.length > 0) Object.assign(out[out.length - 1]!, { placed: Number(pips[1]), count: Number(pips[2]), ghost: Number(ghost?.[1] ?? 0) });
  }
  return out;
}

const STEPS = (e: EncounterView) => [...e.beats.flatMap((b) => b.steps), ...(e.optional === null ? [] : [e.optional])];

describe("a staged spend's ghost pips are where its symbols land (ui-v2 D9, D21)", () => {
  for (const ref of REFERENCES) {
    it(`${ref.id}: for every spend the screen can stage, the band's ghosts are what the end of turn places`, async () => {
      await assets();
      const t = testStore();
      t.store.load(referenceSession(ref.id));
      t.clock.advance(400);
      const e = enc(t.store);
      const ends = t.store.getSnapshot().obs!.legal.filter((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length > 0);
      expect(ends.length, ref.id).toBeGreaterThan(0);
      let ghosts = 0;
      for (const end of ends) {
        if (end.action.t !== "endTurn") continue;
        t.store.setStaging(parseSpendPayload(end.action.payload)!.spend, parseSpendPayload(end.action.payload)!.optionalFirst);
        const tiles = drawnTiles(render(t.store, frameAt(1440, 900)));
        const r = step(noir, referenceState(ref.id), end.action);
        if (!r.ok) throw new Error(`${ref.id}: ${end.key} refused`);
        const after = landed(r.events);
        const what = `${ref.id} ${end.key}`;
        // Every step the spend reaches has its tile, and every tile's pips and ghosts are its count after the spend.
        for (const k of after.keys()) expect(tiles.some((x) => x.key === k), `${what}: ${k} drawn`).toBe(true);
        for (const s of STEPS(e)) {
          const x = tiles.find((d) => d.key === s.key)!;
          if (x.filled || s.size === null) continue;
          expect(Math.min(x.count, x.placed + x.ghost), `${what}: ${s.key}, ${x.placed} placed and ${x.ghost} ghosts`).toBe(Math.min(s.size, after.get(s.key) ?? s.placed));
          ghosts += x.ghost;
        }
      }
      expect(ghosts, `${ref.id}: some ghost pip was drawn`).toBeGreaterThan(0);
    });
  }

  it("holds at every end of turn of the recorded fight states, through the band's model", () => {
    let spends = 0;
    let ghosts = 0;
    // Every fight state real play recorded (loops/frames.jsonl), each with every legal spend of a card or more.
    for (const { frame, session, obs } of frameSessions((o) => o.screen.view === "encounter" && o.screen.pending === null)) {
      if (obs.screen.view !== "encounter") continue;
      const e: EncounterView = obs.screen;
      for (const legal of obs.legal) {
        if (legal.action.t !== "endTurn" || parseSpendPayload(legal.action.payload)!.spend.length === 0) continue;
        const preview = session.plan(parseSpendPayload(legal.action.payload)!.spend, parseSpendPayload(legal.action.payload)!.optionalFirst)?.landing ?? null;
        const band = bandOf(e, { shown: [], meter: null, landing: () => 0, preview, meanings: obs.run.flagMeanings });
        const r = step(noir, frame.save, legal.action);
        if (!r.ok) throw new Error(`${frame.id}: ${legal.key} refused`);
        const after = landed(r.events);
        for (const tile of [...band.beats.flatMap((b) => b.tiles), ...(band.optional === null ? [] : [band.optional])]) {
          const s = STEPS(e).find((x) => x.key === tile.key)!;
          for (const w of tile.ways) {
            if (w.way !== "symbols") continue;
            expect(Math.min(w.count, w.placed + w.ghost), `${frame.id}: ${legal.key} ${tile.key}`).toBe(Math.min(w.count, after.get(tile.key) ?? s.placed));
            ghosts += w.ghost;
          }
        }
        spends++;
      }
    }
    expect(spends).toBeGreaterThan(50);
    expect(ghosts).toBeGreaterThan(50);
  });
});

/** A fixture's screen as the page draws it at 1440 by 900, and its case band alone. */
async function bandMarkup(session: Session) {
  await assets();
  const t = testStore();
  t.store.load(session);
  t.clock.advance(400);
  const markup = render(t.store, frameAt(1440, 900));
  const m = encounterModel(t.store.getSnapshot(), frameAt(1440, 900), t.store.game.content);
  if (m === null) throw new Error("no encounter");
  const band = renderToStaticMarkup(createElement(StoreContext.Provider, { value: t.store }, createElement(CaseBand, { m, preview: t.store.currentSession()!.plan([], false) })));
  return { markup, e: enc(t.store), band };
}

describe("the case's beats (rule 183; ui-v2 D9)", () => {
  it("lights steps open together together, in one tray, and leaves the beat after them waiting", async () => {
    const { markup, e } = await bandMarkup(referenceSession("v2-first-turn"));
    const lit = tagsWith(markup, { "data-current": "true" });
    expect(lit.map((t) => t.match(/data-step-key="([^"]+)"/)![1])).toEqual(e.beats[0]!.steps.map((s) => s.key));
    expect(lit.every((t) => t.includes('data-tone="now"'))).toBe(true);
    expect(tagsWith(markup, { "data-tray": "true", "data-beat-state": "open" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-join": "plus" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-join": "chevron" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-step-key": e.beats[1]!.steps[0]!.key, "data-tone": "wait" })).toHaveLength(1);
  });

  it("draws a Defeat as a man on the floor with its enemy's face beside its symbol step, both lit, and stamps a filled step", async () => {
    const { markup, band } = await bandMarkup(referenceSession("v2-elite"));
    expect(tagsWith(markup, { "data-current": "true" })).toHaveLength(2);
    expect(tagsWith(band, { "data-defeat": "peacoat" })).toHaveLength(1);
    // On his burst, and on the tab of the step that stops his laughing.
    expect(tagsWith(band, { "data-face": "peacoat" })).toHaveLength(2);
    // The Defeat alone carries no name (mock 4); the beat before is done, its tile stamped with the tick.
    expect(band).not.toMatch(/DEFEAT THE PEACOAT|Defeat the Peacoat<\/div>/);
    expect(tagsWith(band, { "data-filled": "true", "data-tone": "done" })).toHaveLength(1);
  });

  it("draws an on-fill as a tab of glyphs with the faces it is about, and its sentence in the tooltip", async () => {
    const { band, e } = await bandMarkup(referenceSession("v2-boss"));
    expect(tagsWith(band, { "data-tab": "flee swap" })).toHaveLength(1);
    expect(tagsWith(band, { "data-face": "debtor" })).toHaveLength(1);
    // The Ragman's face is on the tab (his move changes) and on the later beat's Defeat.
    expect(tagsWith(band, { "data-face": "ragman" })).toHaveLength(2);
    expect(tagsWith(band, { "data-defeat": "ragman" })).toHaveLength(1);
    const read = e.beats[0]!.steps[0]!;
    const b = bandOf(e, { shown: [], meter: null, landing: () => 0, preview: null, meanings: {} });
    expect(b.beats[0]!.tiles[0]!.tab).toEqual([
      { sym: "flee", faces: ["debtor"] },
      { sym: "swap", faces: ["ragman"] },
    ]);
    expect(b.beats[0]!.tiles[0]!.tip).toEqual({ page: `v:${e.case.id}?way=${read.key}`, title: read.name, line: `It takes 3 symbols: lips or book. ${read.onFill}`, math: null });
  });

  // The words build's cold look (2026-12-09): the tray draws which steps are open together and which wait, so a tile's
  // tooltip says only what it asks and what filling it does ("Open together with ..., in any order. Opens when ..." read
  // as a state machine's notes, "even before this opens" as a rules lawyer's).
  it("says in each tile's tooltip what it asks and what it does, never which steps open with it or when", () => {
    const s = referenceSession("v2-first-turn");
    const o = s.obs();
    if (o.screen.view !== "encounter") throw new Error("not an encounter");
    const b = bandOf(o.screen, { shown: [], meter: null, landing: () => 0, preview: null, meanings: {} });
    const [who, floor] = b.beats[0]!.tiles;
    expect(who!.tip).toEqual({ page: `v:somebodys_been_in_her_room?way=${o.screen.beats[0]!.steps[0]!.key}`, title: "Ask who sent them", line: "It takes 1 symbol: boot or lips.", math: null });
    expect(floor!.tip.line).toBe("It takes 2 symbols: lens or book.");
    expect(b.beats[1]!.tiles[0]!.tip).toEqual({ page: `v:somebodys_been_in_her_room?way=${o.screen.beats[1]!.steps[0]!.key}`, title: "Down the stairs", line: "It takes 3 symbols: boot or key.", math: null });
    expect(b.tip).toEqual({ page: "v:somebodys_been_in_her_room", title: "Somebody's Been in Her Room", line: "Ask who sent them and The loose floorboard, then Down the stairs." });
    // The elite's Defeat names the one to beat as the board shows him.
    const el = referenceSession("v2-elite").obs();
    if (el.screen.view !== "encounter") throw new Error("not an encounter");
    const eb = bandOf(el.screen, { shown: [], meter: null, landing: () => 0, preview: null, meanings: {} });
    expect(eb.beats[1]!.tiles.find((t) => t.key === "defeat_the_peacoat")!.tip.line).toBe("Beat the Peacoat. When it fills, everybody else runs and the case closes.");
  });
});

describe("the way through by fighting (rule 181, ruling 5)", () => {
  it("bars the fist until the last wave is in, then lights it, a hat for each enemy standing", async () => {
    expect(tagsWith((await bandMarkup(referenceSession("v2-tell"))).band, { "data-fist": "4" })).toHaveLength(0);
    expect(tagsWith((await bandMarkup(referenceSession("v2-tell"))).band, { "data-fist-barred": "true" })).toHaveLength(1);
    const after = await bandMarkup(referenceSession("v2-tell-after"));
    expect(after.e.fightThrough).toEqual({ standing: 4 });
    expect(tagsWith(after.band, { "data-fist": "4" })).toHaveLength(1);
    expect((after.band.match(/data-sym="hat"/g) ?? []).length).toBe(4);
    // Elites and bosses never pass by fighting: no fist.
    expect((await bandMarkup(referenceSession("v2-elite"))).band).not.toContain("data-fist");
  });

  it("stamps a case passed by fighting CASE CLOSED like one cracked, and one that pays nothing any more EMPTY-HANDED", () => {
    const ended = (way: "passed" | "cracked" | "unpaid" | null) => encounterCues.encounterEnded!({ e: "encounterEnded", result: way === null ? "loss" : "victory", way, turn: 5 }, {} as Delivered);
    expect(ended("passed")).toEqual({ fx: "closed", words: "CASE CLOSED" });
    expect(ended("cracked")).toEqual({ fx: "closed", words: "CASE CLOSED" });
    expect(ended("unpaid")).toEqual({ fx: "closed", words: "EMPTY-HANDED" });
    expect(ended(null)).toBeNull();
  });
});

describe("the drawings the band lacked (ui-v2-additions)", () => {
  it("draws the two-way step as one tile, its name over the Defeat and the symbols split by the heavy or", async () => {
    const { band, e } = await bandMarkup(exampleSession(noir, "client-two-way", "end"));
    const coat = e.beats[1]!.steps[0]!;
    expect(coat.goals.map((g) => g.goal)).toEqual(["defeat", "symbols"]);
    expect(tagsWith(band, { "data-step-key": coat.key, "data-current": "true" })).toHaveLength(1);
    expect(tagsWith(band, { "data-defeat": "ragpicker" })).toHaveLength(1);
    expect(tagsWith(band, { class: "enc-way-or" })).toHaveLength(1);
    const way = coat.goals.find((g) => g.goal === "symbols");
    expect(tagsWith(band, { "data-pips": `0/${way?.goal === "symbols" ? way.count : -1}` })).toHaveLength(1);
    expect(band).toContain(`>${coat.name}</div>`);
    expect(tagsWith(band, { "data-tip": `${coat.name} · either way` })).toHaveLength(1);
  });

  // The game check (2026-12-04): the Water Tower's fence, "Defeat the gate bull, or 3 of boot or key", read "0 of 3"
  // beside its ticked burst while the gate bull lay on the floor, until its beat opened. The step needs nothing more
  // (rule 35: it fills as its beat opens), and symbols spent for it are lost, not held: its symbol way is not drawn.
  it("draws a locked two-way step whose enemy is already down as the ticked burst alone, with no pips still to fill", async () => {
    const s0 = edit(start(noir, { case: "chalk_on_the_water_tower", deck: Array<string>(10).fill("jab") }), (c) => {
      const bull = enc0(c).enemies.find((x) => x.cast === "the gate bull")!;
      bull.hp = 1;
      bull.block = 0;
    });
    const bull = enc0(s0).enemies.find((x) => x.cast === "the gate bull")!.uid;
    const r = step(noir, s0, { t: "play", card: 1 as never, target: bull });
    if (!r.ok) throw new Error("the Jab was refused");
    const { band, e } = await bandMarkup(new RunSession(noir, r.state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    const fence = e.beats[1]!.steps[0]!;
    expect([e.beats[1]!.state, fence.key, fence.goals.map((g) => (g.goal === "defeat" ? g.done : g.count))]).toEqual(["locked", "over_the_fence", [true, 3]]);
    const tile = band.slice(band.indexOf(`data-step-key="${fence.key}"`));
    const end = tile.indexOf("data-step-key=", 20);
    const own = end === -1 ? tile : tile.slice(0, end);
    expect(tagsWith(own, { "data-defeat": "yard_bull", "data-done": "true" })).toHaveLength(1);
    expect(own).not.toContain("data-pips");
    expect(own).not.toContain("enc-way-or");
  });

  it("draws the rival's meter as the runner's face, its boxes (the one his Advance fills dashed) and a clue at its end", async () => {
    const { band, e } = await bandMarkup(exampleSession(noir, "client-sorkin-runner", "start"));
    expect(e.meter).toMatchObject({ filled: 0, size: 3, by: ["runner"] });
    // The face and the end glyph come from the observation's data (meter.by, resultParts), never from its sentence.
    expect(tagsWith(band, { "data-meter": "0/3", "data-meter-next": "1", "data-meter-face": "runner", "data-meter-end": "clue" })).toHaveLength(1);
    expect(tagsWith(band, { "data-face": "runner" }).length).toBeGreaterThan(0);
    expect(tagsWith(band, { "data-box": "next" })).toHaveLength(1);
    expect(tagsWith(band, { "data-box": "empty" })).toHaveLength(2);
    // Its words are its tooltip: the flag in the content's own words, and that beating the runner stops it.
    expect(band).toContain("The runner reaches the Ragman · 0 of 3");
    const warned = e.meter!.resultParts.find((p) => p.part === "flag");
    expect(warned?.part === "flag" && warned.meaning).toBe(noir.content.flags[flagId("ragman_warned")]!.meaning);
    // The words table's words (2026-12-09): "If it fills:" where the band said "Full:".
    expect(band).toContain(`If it fills: In the casebook: ${warned?.part === "flag" ? warned.meaning.replaceAll("'", "&#x27;") : ""} Beat the Runner and it stops.`);
    expect(band).not.toMatch(/\*\w+\*/);
  });

  it("draws the optional step dashed, never lit, its reward in its tooltip", async () => {
    const { band, e } = await bandMarkup(exampleSession(noir, "client-pier-nine", "start"));
    const opt = e.optional!;
    const tile = tagsWith(band, { "data-step-key": opt.key, "data-optional": "true" });
    expect(tile).toHaveLength(1);
    expect(tile[0]).toContain('data-tone="optional"');
    expect(tile[0]).not.toContain("data-current");
    // The step and its pay are one control, not pressed, and it carries the step's words.
    const control = tagsWith(band, { "data-control": "optional-first", "aria-pressed": "false", "data-tip": `${opt.name} · optional` });
    expect(control).toHaveLength(1);
    expect(control[0]).toContain("If it fills: $10.");
    // After it, its reward as the coin and "+10" (mock r-rain), from rewardParts.
    expect(opt.rewardParts).toMatchObject([{ part: "reward", grant: { grant: "gold", amount: 10 } }]);
    expect(tagsWith(band, { "data-reward": "coin", "data-reward-n": "+10" })).toHaveLength(1);
  });

  // Regression: the presented View keeps the beats' steps and not this one, so it read DONE before its symbol had left the card.
  it("fills the optional step when its symbol lands, not when the turn is ended", () => {
    const e = exampleSession(noir, "client-pier-nine", "start").obs().screen as EncounterView;
    const size = e.optional!.size!;
    const full = { ...e, optional: { ...e.optional!, placed: size, filled: true } };
    const tile = (flying: number, ahead: { symbols: number; fills: boolean }) => bandOf(full, { shown: [], meter: null, landing: () => flying, ahead, preview: null, meanings: {} }).optional!;
    expect(tile(0, { symbols: 1, fills: true })).toMatchObject({ state: "locked", ways: [{ placed: size - 1 }] });
    expect(tile(1, { symbols: 0, fills: true })).toMatchObject({ state: "locked", ways: [{ placed: size - 1 }] });
    expect(tile(0, { symbols: 0, fills: false }).state).toBe("done");
  });

  // Regression (gameplay-client-asks.md, "optional steps that always pay"): a step that pays and sets a flag (Pocket the
  // cufflink: 10 gold and *cufflink*) drew only its first part; the band draws each, the flag's clue last.
  it("draws every part of an optional step's reward, the flag's clue last", () => {
    const e = exampleSession(noir, "client-pier-nine", "start").obs().screen as EncounterView;
    const parts = [
      { part: "flag", flag: flagId("cufflink"), meaning: "x" },
      { part: "reward", grant: { grant: "gold", amount: 10 }, says: "$10" },
      { part: "reward", grant: { grant: "card", tier: "normal" }, says: "a card" },
      { part: "heal", amount: 3 },
    ] as unknown as NonNullable<EncounterView["optional"]>["rewardParts"];
    const band = bandOf({ ...e, optional: { ...e.optional!, rewardParts: parts } }, { shown: [], meter: null, landing: () => 0, preview: null, meanings: {} });
    expect(band.optional?.reward).toEqual([
      { sym: "coin", n: "+10" },
      { sym: "pickOne", n: null },
      { sym: "heal", n: "+3" },
      { sym: "clue", n: null },
    ]);
  });
});

// Regression (gameplay-client-asks.md, act1-tuned: "A pass by fighting that sets a flag says so"): fighting Sorkin's
// room through warns the Ragman and the boss becomes the Roofs; break-bleed lost 30 HP to the Roofs without a word on
// any screen. The fist and the aim preview now say it, a clue drawn on each, the flag's meaning in the tooltip.
describe("a pass by fighting that sets a flag", () => {
  const passed = { then: "passed" as const, comes: [], text: "the case is passed, which sets *ragman_warned* (The Ragman was warned)" };

  it("reads the flags from IfClearedView.text, and none from any other clear", () => {
    expect(clearedFlags(passed)).toEqual(["The Ragman was warned"]);
    expect(clearedFlags({ ...passed, text: "the case is passed" })).toEqual([]);
    expect(clearedFlags({ ...passed, then: "next", text: "2 Yard Bulls come in" })).toEqual([]);
    expect(clearedFlags(null)).toEqual([]);
  });

  it("shows on the aim preview's tooltip in words, never the flag's *name*", () => {
    const chip = aimChip(passed);
    expect(chip.tip.title).toBe("Clears the room · the case is passed");
    expect(chip.tip.line).toContain("In the casebook: The Ragman was warned.");
    expect(`${chip.tip.title} ${chip.tip.line}`).not.toMatch(/\*\w+\*/);
  });

  it("stands barred beside the steps while somebody is still to come, and only in a case that beating them closes", () => {
    const e = exampleSession(noir, "client-pier-nine", "start").obs().screen as EncounterView;
    const inputs = { shown: [], meter: null, landing: () => 0, preview: null, meanings: {} };
    const { fightWaits: _, ...rest } = { ...e, fightThrough: null, ifCleared: { ...passed, then: "next" as const, text: "2 Yard Bulls come in" } };
    const fist = bandOf({ ...rest, fightWaits: "comes" }, inputs).fist;
    expect([fist?.waits, fist?.standing, fist?.tip.line]).toEqual([true, 0, "Somebody is still to come. Once they're all in, you can close the case by beating everybody."]);
    expect(bandOf(rest, inputs).fist).toBeNull();
  });

  // Regression (a stranger's first hour, 2026-12-24): the struck fist went without a word in the third round of Down in the
  // Third, the one round in which beating him closes the case.
  it("never goes from an ordinary case that can be won by fighting: struck, or lit where beating those who stand closes it", { timeout: 60_000 }, () => {
    const lit: Record<string, number[]> = {};
    for (const c of Object.values(noir.content.cases)) {
      if (c.tier !== "normal" || c.shut === true || (c.enemies.length === 0 && c.waves.length === 0)) continue;
      let state = encounterState(noir, { ...randomEncounterSetup(noir, rand(3)), caseId: c.id, difficulty: "hard", act: c.act ?? 1, hp: 70 }, 3);
      for (let turn = 1; turn <= 5; turn++) {
        state = { ...state, run: { ...state.run, hp: state.run.maxHp } };
        const o = observe(noir, state);
        if (o.screen.view !== "encounter") break;
        const { fist } = bandOf(o.screen, { shown: [], meter: null, landing: () => 0, preview: null, meanings: {} });
        expect(fist, `${c.id}, turn ${turn}`).not.toBeNull();
        if (!fist!.waits) (lit[c.id] ??= []).push(turn);
        const end = o.legal.find((l) => l.action.t === "endTurn");
        const next = end === undefined ? null : step(noir, state, end.action);
        if (next === null || !next.ok) break;
        state = next.state;
      }
    }
    expect(lit["down_in_the_third"]).toContain(3);
    expect(lit["down_in_the_third"]).not.toContain(2);
  });

  it("shows on the fist: its clue and its tooltip, in place of \"Nothing extra for it\"", () => {
    const e = exampleSession(noir, "client-pier-nine", "start").obs().screen as EncounterView;
    const inputs = { shown: [], meter: null, landing: () => 0, preview: null, meanings: {} };
    const plain = bandOf({ ...e, fightThrough: { standing: 2 }, ifCleared: { ...passed, text: "the case is passed" } }, inputs);
    // The game closes a case however it ends (the words table, noirWords.passed «closed»).
    expect(plain.fist?.tip.line).toBe("Beat these 2 and the case closes. Nothing extra for it.");
    const warned = bandOf({ ...e, fightThrough: { standing: 1 }, ifCleared: passed }, inputs);
    expect(warned.fist?.sets).toEqual(["The Ragman was warned"]);
    expect(warned.fist?.waits).toBe(false);
    // The words build's cold look (2026-12-09): the flag comes of closing it by fighting, not of winning.
    expect(warned.fist?.tip.line).toBe("Beat this one and the case closes. Closing it by fighting: The Ragman was warned.");
  });
});

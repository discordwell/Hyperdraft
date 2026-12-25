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

import { describe, expect, it } from "vitest";
import type { EncounterView, EventBlock, GameEvent, LogEntry, StepKey } from "@yard/core";
import { flagId, observe, parseSpendPayload, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { encounterState, rand, randomEncounterSetup } from "@yard/sim";
import { REFERENCES, referenceState } from "../../src/shared/hooks/reference.ts";
import { exampleSession, referenceSession } from "../../src/shared/hooks/fixtures.ts";
import { bandOf } from "../../src/encounter/band.ts";
import { testStore } from "../shared/store-runs.ts";
import { frameSessions } from "../shared/frames.ts";
import { assets, enc, frameAt, render } from "./helpers.ts";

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

describe("the drawings the band lacked (ui-v2-additions)", () => {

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

  // Regression (a stranger's first hour, 2026-12-24): the struck fist went without a word in the third round of Down in the
  // Third, the one round in which beating him closes the case.
  it("never goes from an ordinary case that can be won by fighting: struck, or lit where beating those who stand closes it", () => {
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

// Rule 13's energy on the screen is the energy the next turn starts with: the
// observation's `energyPerTurn` (the "/3" of the screen's "3/3") against what
// the engine sets as the next turn starts, after ending the turn with no
// spend. Over random encounters with random relics (Gin Mill's and the other
// boss relics' energyPerTurn, Thermos's energyCarry), plus two states built by
// hand so the relics are certain to be in force.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameState, LogEntry } from "@yard/core";
import { legalActions, observe, spendAction, step } from "@yard/core";
import { renderObservation } from "../../src/index.ts";
import { act, enc, encounterOf, noir, rand, randomAction, randomSetup, screen, start } from "./helpers.ts";

const ENCOUNTERS = Number(process.env["YARD_TRUTH_ENCOUNTERS"] ?? 150);
/**
 * The project's own limit (vitest.config.ts, `game`: 60 seconds) at the least, and more for a raised count, as the trunk
 * mended properties.test.ts (7ce111dd8). It was 5 seconds, which the 150 encounters passed under a full parallel run
 * (7.2 seconds, pelagic's T4 fixer, 2026-12-20), so the test failed with nothing wrong.
 */
const TIMEOUT = Math.max(600_000, ENCOUNTERS * 400);

/** The energy the last turn start set, before its draw: the `energy` event directly inside its `turnStart` block and ahead of any relic's or Habit's own (Rap Sheet's), or null when it set none (the energy already stood there, or the case keeps it). */
function energySet(blocks: readonly EventBlock[]): number | null {
  let found: number | null = null;
  const walk = (entries: readonly LogEntry[]) => {
    for (const x of entries) {
      if (!("block" in x)) continue;
      if (x.block === "turnStart") {
        found = null;
        for (const c of x.children) {
          if ("block" in c) continue;
          if (c.e === "energy") found = c.after;
          if (c.e === "energy" || c.e === "triggered") break;
        }
      }
      walk(x.children);
    }
  };
  walk(blocks);
  return found;
}

/** Ends the turn with nothing spent; the next turn's start, or null when the encounter ends first. */
function nextStart(s: GameState): { readonly set: number | null; readonly before: number; readonly state: GameState } | null {
  const r = act(noir, s, spendAction([]));
  if (r.state.screen.screen !== "encounter" || enc(r.state).turn === enc(s).turn) return null;
  return { set: energySet(r.events), before: enc(s).player.energy, state: r.state };
}

describe("rule 13: the screen's energy per turn is what the next turn starts with", () => {
  it(
    "over random encounters with random relics",
    () => {
      const bad: string[] = [];
      let checked = 0;
      let carried = 0;
      let raised = 0;
      for (let i = 0; i < ENCOUNTERS; i++) {
        const r = rand(7100 + i);
        let s = encounterOf(noir, { ...randomSetup(noir, r), hp: 999 }, 7100 + i);
        for (let n = 0; n < 120 && s.screen.screen === "encounter" && enc(s).turn <= 10; n++) {
          if (enc(s).pending === null && enc(s).phase === "player") {
            const v = screen(noir, s);
            const next = nextStart(s);
            if (next !== null) {
              checked++;
              if (v.energyPerTurn > 3) raised++;
              // The Bailiff's move ties a tag on a relic before the next turn starts, and that relic is off: his chip says which,
              // and the energy a turn changes on the screen with the tag, not before it.
              const tags = v.enemies.some((e) => e.intent?.parts.some((p) => p.part === "tag") === true);
              const per = tags ? screen(noir, next.state).energyPerTurn : v.energyPerTurn;
              // Under energyCarry the turn gains its energy on top of what rule 17 kept, which the screen shows too.
              const want = (v.energyCarry ?? 0) + per;
              if (v.energyCarry !== null && v.energyCarry > 0) carried++;
              const got = next.set ?? (v.energyCarry ?? 0);
              if (got !== want) bad.push(`seed ${7100 + i} turn ${v.turn}: shown ${per} (+${v.energyCarry ?? 0} kept), started with ${got}`);
            }
          }
          const res = step(noir, s, randomAction(r, legalActions(noir, s)).action, { events: false });
          if (!res.ok) throw new Error("rejected");
          s = res.state;
        }
      }
      expect(bad.slice(0, 5)).toEqual([]);
      expect(checked).toBeGreaterThan(ENCOUNTERS);
      // The random relics put Gin Mill's kind and Thermos in force often enough to mean something.
      expect(raised).toBeGreaterThan(0);
      expect(carried).toBeGreaterThan(0);
    },
    TIMEOUT,
  );

  it("is 3 with no relic, 4 under Gin Mill, and the text game prints it after the energy", () => {
    const deck = ["jab", "duck", "snoop", "duck", "jab", "duck", "jab", "duck", "jab", "duck"];
    const plain = start(noir, { case: "ninth_street_shakedown", deck });
    expect([screen(noir, plain).energy, screen(noir, plain).energyPerTurn]).toEqual([3, 3]);
    expect(renderObservation(observe(noir, plain)).split("\n")).toContain("You: Energy 3/3, Block 0, Drunk 0, Spend limit 2");
    const jabbed = act(noir, plain, { t: "play", card: enc(plain).piles.hand[0]!.uid, target: enc(plain).enemies[0]!.uid }).state;
    expect([screen(noir, jabbed).energy, screen(noir, jabbed).energyPerTurn]).toEqual([2, 3]);
    const mill = start(noir, { case: "ninth_street_shakedown", deck, relics: ["gin_mill"] });
    expect(screen(noir, mill).energyPerTurn).toBe(4);
    expect(screen(noir, mill).energy).toBe(4);
    expect(nextStart(mill)?.set).toBe(4);
  });
});

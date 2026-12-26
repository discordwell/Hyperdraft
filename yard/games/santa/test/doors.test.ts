// The doors into the night, 25 December 2026: what stands in content/starts.ts was taken from runs played before, so a card, an artifact
// or a fight that has gone since must be found here and not by whoever opens the page. Then: node games/santa/tools/starts.ts

import { describe, expect, it } from "vitest";
import { observe } from "../../../packages/core/src/index.ts";
import { DEVELOPERS } from "../content/developers.ts";
import { doors, type Start } from "../content/doors.ts";
import { EVENTS } from "../content/events.ts";
import { game } from "../content/index.ts";
import { STARTS } from "../content/starts.ts";

const { cards, relics, cases } = game.content;
const known = new Set([...Object.keys(cards).flatMap((c) => [c, `${c}+`]), ...Object.keys(relics), ...Object.keys(cases), ...DEVELOPERS.map((d) => d.id), ...EVENTS.map((e) => e.id)]);
const named = (s: Start): readonly string[] => [...s.deck, ...s.artifacts, ...Object.keys(s.worn ?? {}), ...s.gave, ...s.before, ...s.here, ...s.met.map((m) => m.event), ...[s.boss, s.first, s.bested].filter((x) => x !== undefined)];

describe("a door into the night", () => {
  it.each(Object.entries<Start>(STARTS))("opens where it says, with things the game still has: %s", (name, s) => {
    expect(named(s).filter((id) => !known.has(id))).toEqual([]);
    const state = doors(game)[name as keyof typeof STARTS](), { screen } = state, seen = observe(game, state);
    expect(screen.screen === "encounter" ? screen.enc.caseId : screen.screen).toBe(s.boss ?? "board");
    expect(state.run.act).toBe(s.act);
    expect(seen.legal.length).toBeGreaterThan(1);
  });
});

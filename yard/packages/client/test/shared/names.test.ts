// Every name a player reads is the content's own. Regression (a player's log, 2026-12-23): the line of what happened said
// "Ashworth_at_the_top: Keep your voice down..." and "Out of the picture: nell.", for somebody who came and went between
// two screens; and a lead's sheet said "A Usher of his stands beside this act's boss".

import { describe, expect, it } from "vitest";
import type { CaseDef, CaseId, EventBlock, GameEvent, GameState, Line } from "@yard/core";
import { buildExampleState, jobSays, legalActions, newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { narrate } from "@yard/protocol";
import { plainLine } from "../../src/shared/ui/flags.ts";

const { content } = noir;
const cases = Object.values(content.cases) as CaseDef[];
const steps = cases.flatMap((c) => c.beats.flatMap((b) => b.steps));
const people = new Set(Object.values(content.people).map((p) => p.name));
const casts = cases.flatMap((c) => JSON.stringify(c).match(/(?<="cast":)"[^"]+"/g) ?? []).map((x) => JSON.parse(x) as string);
const speakers = new Set(["Augie", ...people, ...Object.values(content.enemies).map((e) => e.name), ...casts].map((name) => name.toLowerCase()));
const keys = new Set<string>(steps.map((s) => s.key));

/** What is wrong with a line of the log: an id in it, or somebody the content names otherwise. */
function wrong(line: string): boolean {
  if (/[A-Za-z]_[A-Za-z]/.test(line)) return true;
  const says = /^([^“:]+): “/.exec(line);
  if (says !== null && !speakers.has(says[1]!.toLowerCase())) return true;
  const left = /^Out of the picture: (.*)\.$/.exec(line);
  if (left !== null && !left[1]!.split(/, | and /).every((x) => people.has(x) || [...people].some((p) => p.includes(x)))) return true;
  const filled = /^(\S+) is (?:filled|lost|Rewritten)|^(?:\w+: )?\d+ on (\S+) \(/.exec(line);
  return filled !== null && keys.has(filled[1] ?? filled[2] ?? "");
}

describe("a name on the page is the content's own", () => {
  // As if each were said, and each of them went, in a step neither of whose screens shows the room: nothing on them to read a name off.
  const board = observe(noir, newRun(noir, { seed: seed(1), difficulty: "regular" }));
  const elsewhere = { ...board, screen: { view: "board", leads: [] } } as unknown as typeof board;
  const told = (e: GameEvent): string[] => narrate([{ block: "play", label: "", children: [e] } as unknown as EventBlock], elsewhere, elsewhere, { turns: "rule", content });

  it("for whoever speaks in any case, and whoever leaves one", () => {
    const lines = cases.flatMap((c) => {
      const said: (Line | null | undefined)[] = [c.opening, ...c.beats.flatMap((b) => [b.line, ...b.steps.map((s) => s.line)])];
      const gone = [...new Set([...(c.people ?? []), ...c.beats.flatMap((b) => b.people ?? [])].map((p) => p.who))];
      return [
        ...said.filter((l): l is Line => l != null).flatMap((line) => told({ e: "encounterStarted", case: c.id, beats: [], meter: null, augie: "", opening: line } as unknown as GameEvent)),
        ...gone.flatMap((who) => told({ e: "stepFilled", step: c.beats[0]?.steps[0]?.key ?? "", leaves: [who] } as unknown as GameEvent).filter((l) => l.startsWith("Out of"))),
      ];
    });
    expect(lines.length).toBeGreaterThan(100);
    expect(lines.filter(wrong)).toEqual([]);
  });

  it("for each act's man a kind of lead sends", () => {
    const says = Object.values(content.jobs!.kinds).flatMap((k) => [1, 2, 3].map((act) => jobSays(noir, k.id, act)));
    expect(says.filter((s) => /\b[Aa] [AEIOUaeiou]|\{/.test(s) || /[a-z]_[a-z]/.test(s))).toEqual([]);
  });

  it("in the log of every case, played", () => {
    const deck = content.starterDeck.map((card, i) => ({ label: `c${i}`, card, upgraded: true }));
    const bad = cases.flatMap((c, n) => {
      let s: GameState = buildExampleState(noir, { case: c.id as CaseId, difficulty: "hard", act: c.act, hp: 900, gold: 50, deck, relics: [], flags: [], shuffles: [], picks: [], enemies: {} });
      let roll = n * 7919 + 1;
      const out: string[] = [];
      for (let i = 0; i < 18; i++) {
        const before = observe(noir, s);
        if (before.screen.view !== "encounter") break;
        const all = legalActions(noir, s);
        const plays = all.filter((l) => !l.key.startsWith("endTurn"));
        const from = plays.length > 0 && i % 6 !== 5 ? plays : all;
        roll = (roll * 48271) % 2147483647;
        const r = step(noir, s, from[roll % from.length]!.action);
        if (!r.ok) break;
        out.push(...narrate(r.events, before, observe(noir, r.state), { turns: "rule", content }).map((l) => plainLine(l, before.run.flagMeanings)));
        s = r.state;
      }
      return out.filter(wrong).map((l) => `${c.id}: ${l}`);
    });
    expect(bad).toEqual([]);
  });
});

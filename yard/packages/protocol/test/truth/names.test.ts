// Enemy names that start with "The" ("The Peacoat") keep their name in the
// content and read as a sentence needs them on screen (review R21).

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { caseId, observe, step } from "@yard/core";
import { renderObservation } from "../../src/index.ts";
import { encounterOf, noir, screen, starter } from "./helpers.ts";

/** "Defeat The Peacoat", "1 The Peacoat arrives": a capital "The" after another word. */
const BAD = /\S\s+The [A-Z]/;

function firstTurns(id: string, turns: number): GameState[] {
  const out: GameState[] = [];
  let s = encounterOf(noir, starter(noir, caseId(id)), 5);
  for (let t = 0; t < turns && s.screen.screen === "encounter"; t++) {
    out.push(s);
    const r = step(noir, s, { t: "endTurn", spend: [], optionalFirst: false }, { events: false });
    if (!r.ok) break;
    s = r.state;
  }
  return out;
}

describe("names with an article on screen", () => {
  it("Twelve Dollars and a Watch: the step reads 'Defeat the Peacoat' and the Scene's tell 'The Peacoat comes in'", () => {
    const [s] = firstTurns("twelve_dollars_and_a_watch", 1);
    const v = screen(noir, s!);
    expect(v.beats.flatMap((b) => b.steps).map((x) => x.text)).toContain("Defeat the Peacoat");
    expect(v.scene.tell?.text).toBe("The Peacoat comes in");
    expect(renderObservation(observe(noir, s!))).toContain("then the Peacoat comes in at the end of the enemy turn (rule 179)");
  });

  it("no case's steps, Scene or intents put a capital 'The' after another word, on the observation or the text screen", () => {
    const bad: string[] = [];
    for (const kase of Object.values(noir.content.cases)) {
      for (const s of firstTurns(kase.id, 4)) {
        const v = screen(noir, s);
        const texts = [...v.beats.flatMap((b) => b.steps).map((x) => x.text), v.scene.intent?.text ?? "", v.scene.tell?.text ?? "", ...v.enemies.map((e) => e.intent?.text ?? "")];
        for (const t of texts) if (BAD.test(t)) bad.push(`${kase.id} turn ${v.turn}: ${t}`);
        // Labels may open with "The" ("Scene: The Wagon", "-> The Peacoat 3"); a sentence may not put it after a word.
        for (const line of renderObservation(observe(noir, s)).split("\n")) {
          if (/\b(intends|Defeat|\d+) The [A-Z]/.test(line)) bad.push(`${kase.id} turn ${v.turn} screen: ${line}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });
});

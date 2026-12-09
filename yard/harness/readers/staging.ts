// The staging question (L78, the owner 2026-12-04: "the characters will need to change their positions relative to
// what they're doing ... it should still make sense"; advisory). Asked of a fight's page whose frame is tagged
// `staging` (page.ts STAGING_TAG), at one size: who acts, on whom, and who stands by and is not in the fight? A staging
// frame holds a step at its moment of action (page.ts MOMENT_TAG: the actor stepped in, the target taking the blow), at
// each motion level: at rest nobody acts, and a reader that says so is right. The right
// answers are the step's declared cast, as the game's facts give it (packages/shell/src/game.ts `Staging`, recorded
// in the page's facts as `game.staging`). The options are the names of every cast the game declares on its staging
// pages, so one question, and one calibration, serves all of them.

import type { FrameFacts } from "../checks/screen/facts.ts";
import { STAGING_TAG } from "../../packages/shell/src/page.ts";
import type { Answer, Grade, Question } from "./types.ts";

/** The size a staging page is asked at. */
export const STAGING_SIZE = "1440x900";

export type Cast = { readonly actor: string; readonly on: readonly string[]; readonly by: readonly string[] };

/** The cast a page declares, or null. */
export function declaredCast(f: FrameFacts): Cast | null {
  return (f as { readonly game?: { readonly staging?: Cast } | null }).game?.staging ?? null;
}

const isStaging = (f: FrameFacts): boolean => f.frame.tags.includes(STAGING_TAG) && `${f.size.w}x${f.size.h}` === STAGING_SIZE;

/** The staging question over the casts a game declares. */
export function stagingQuestion(casts: readonly Cast[]): Question {
  const names = [...new Set(casts.flatMap((c) => [c.actor, ...c.on, ...c.by]))].sort();
  const keyOf = new Map(names.map((n, i) => [n, `f${i + 1}`]));
  const byKey = new Map(names.map((n, i) => [`f${i + 1}`, n]));
  const each = Object.fromEntries(names.map((n) => [keyOf.get(n)!, n]));
  const fields = {
    actor: { ...each, unclear: "cannot tell who acts" },
    on: { ...each, nobody: "nobody: no one is acted on", unclear: "cannot tell" },
    by: { ...each, nobody: "nobody stands by", unclear: "cannot tell" },
  };
  return {
    id: "staging",
    rows: ["L78"],
    ask: "This is one frame of a deckbuilder's fight, as the player sees it. Look at the figures in the scene. Who is acting now, whom do they act on, and who stands by in the picture without taking part in the fight? Pick one option for each field.",
    fields,
    applies: (f) => isStaging(f) && declaredCast(f) !== null,
    grade(a: Answer, f: FrameFacts): Grade {
      const c = declaredCast(f);
      if (c === null) return { reads: false, why: "the page declares no cast" };
      const wrong: string[] = [];
      const name = (k: string | undefined) => (k === undefined ? undefined : byKey.get(k));
      if (name(a["actor"]) !== c.actor) wrong.push(`it reads as "${name(a["actor"]) ?? a["actor"] ?? "no answer"}" acting; the step says ${c.actor}`);
      const on = name(a["on"]);
      if (c.on.length === 0 ? a["on"] !== "nobody" : on === undefined || !c.on.includes(on)) wrong.push(`it reads as acting on "${on ?? a["on"] ?? "no answer"}"; the step says ${c.on.join(", ") || "nobody"}`);
      const by = name(a["by"]);
      if (c.by.length === 0 ? a["by"] !== "nobody" : by === undefined || !c.by.includes(by)) wrong.push(`it reads as "${by ?? a["by"] ?? "no answer"}" standing by; the step says ${c.by.join(", ") || "nobody"}`);
      return { reads: wrong.length === 0, why: wrong.length === 0 ? "reads" : wrong.join("; ") };
    },
    calibrate: {
      knownGood: [STAGING_SIZE],
      plants: {
        "stage-dark": { name: "the fight's scene drawn over, its figures out of sight", field: "actor", value: "unclear" },
        // The HE report (2026-12-09): a plant that moves a figure. The same save, another legal step held at its moment
        // of action, one whose blow another figure makes: a reader that answers the page's own cast did not look.
        "other-acts": { name: "another step held at its moment of action, another figure striking", field: "actor", value: null },
      },
      onReference: async (gameId, f) => {
        const c = declaredCast(f);
        if (c === null) throw new Error(`the reference ${gameId}'s staging page declares no cast`);
        return stagingQuestion([c]);
      },
    },
  };
}

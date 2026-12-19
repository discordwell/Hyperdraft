// The phone pages as the phone checks read them (the YARD kit, DESIGN 1.1; LN472: "I'm growing rather fond of my
// roguelikes and I want to play them on my phone"). The facts step's phone pass (loops/phone-facts.ts) writes, beside a
// shell game's desk pages, the form its page draws on a phone and, for a game drawn in the phone form, every frame at
// every size of the phone grid (harness/targets.ts PHONE_GRID) read in a touch context, the anchors of words a finger
// opened, and the turns upright and back: the facts index's `phone`.
//
// A game drawn in the desk form alone (its client's `forms` lack "phone", or the first game's own client) is not failed
// by a phone check: each passes it with one plain finding, `screen.no-phone-form`, which says so and how to add the form.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { PhoneFile, PhoneIndex } from "../../../packages/shell/gfx/phone.ts";
import { FORMS } from "../../../packages/shell/src/layout/screens.ts";
import { LIMITS, PHONE_GRID } from "../../targets.ts";
import type { Check, Ctx, Fault, RowId, Verdict } from "../types.ts";
import { MAX_FAULTS, clientOfGame, openFacts, underYard } from "./facts.ts";

/** The phone grid by name ("844x390"), the order a pass reads it. */
export const PHONE_NAMES: readonly string[] = PHONE_GRID.map(([w, h]) => `${w}x${h}`);

/** The least side of a press area (`screen.phone-press`, 44 CSS px). */
export const PRESS = LIMITS["screen.phone-press"].value as number;
/**
 * The press area's own step: the walker reads it to half a pixel (packages/shell/gfx/phone.ts), so a side passes at the
 * floor less that step (a 44 px button whose last half pixel stands past the window reads 43.5, and passes; 43 fails).
 */
export const PRESS_STEP = 0.5;
/** The smallest words a phone page draws (`screen.phone-text`), and the smallest rules (`screen.phone-rules`). */
export const TEXT = LIMITS["screen.phone-text"].value as number;
export const RULES = LIMITS["screen.phone-rules"].value as number;
/** The least scale of the phone box (packages/shell/src/layout/screens.ts FORMS.phone.minScale). */
export const PHONE_MIN_SCALE = FORMS.phone.minScale;

/** One phone page: a frame at a phone size, with the file it came from. */
export type PhonePage = {
  readonly file: string;
  /** "<frame id> @phone <size>", as a fault's path. */
  readonly at: string;
  readonly frame: PhoneIndex["frames"][number];
  readonly size: string;
  readonly facts: PhoneFile;
};

export type PhoneSet = {
  readonly dir: string;
  readonly index: PhoneIndex;
  /** Every phone page the index lists, read from disk once each time it is walked. */
  pages(): Iterable<PhonePage>;
  readonly count: number;
  /** A phone size with no file, a file the index names that is not there. */
  readonly missing: readonly string[];
};

/** What a phone check reads: the phone pages, or a game drawn in the desk form alone, or why it cannot read. */
export type PhoneOpen = { readonly set: PhoneSet } | { readonly desk: string; readonly dir: string } | { readonly state: "blind" | "untrusted"; readonly why: string };

/** The phone pages of `ctx.gameId` under `ctx.root`, read as `openFacts` reads its desk pages. */
export async function openPhone(ctx: Pick<Ctx, "root" | "gameId">): Promise<PhoneOpen> {
  const got = await openFacts(ctx);
  if (!("set" in got)) return got;
  const { set } = got;
  if (set.index.version === 1) return { desk: `${ctx.gameId}'s own client draws no phone form`, dir: set.dir };
  const index = set.index.phone;
  if (index === undefined) return { state: "untrusted", why: `the facts hold no phone read (an index from before the phone pass, or a pass run with --no-phone): run \`pnpm gfx --game ${ctx.gameId}\`` };
  if (index.form !== "phone") return { desk: `${ctx.gameId} is drawn in the desk form alone: at ${PHONE_NAMES[0]} in a phone's context ${index.form === null ? "it drew no form, only the ask for a larger window" : `its page drew the ${index.form} form`}`, dir: set.dir };
  // A phone read by another phone walker is not trusted, where the client's build is here to say it is this tree's.
  const c = clientOfGame(ctx.gameId);
  if ("client" in c && existsSync(join(underYard(ctx.root, c.client.dist), "index.html"))) {
    // loops/phone-facts.ts imports the browser at its top: only here, inside a run.
    const { PHONE_WALKER } = await import("../../../loops/phone-facts.ts");
    if (index.walker !== PHONE_WALKER) return { state: "untrusted", why: `the phone pages were read by phone walker ${index.walker}, the phone pass is now ${PHONE_WALKER}: run \`pnpm gfx --game ${ctx.gameId}\`` };
  }
  const missing: string[] = [];
  for (const size of PHONE_NAMES) if (!index.sizes.includes(size)) missing.push(`the phone read has no pages at ${size}`);
  let count = 0;
  for (const f of index.frames)
    for (const size of PHONE_NAMES) {
      const name = f.files[size];
      if (name === undefined) missing.push(`${f.id} has no phone page at ${size}`);
      else if (!existsSync(join(set.dir, name))) missing.push(`${f.id} at phone ${size}: ${name} is not there`);
      else count++;
    }
  const pages = function* (): Iterable<PhonePage> {
    for (const f of index.frames)
      for (const size of PHONE_NAMES) {
        const name = f.files[size];
        if (name === undefined || !existsSync(join(set.dir, name))) continue;
        yield { file: join(set.dir, name), at: `${f.id} @phone ${size}`, frame: f, size, facts: JSON.parse(readFileSync(join(set.dir, name), "utf8")) as PhoneFile };
      }
  };
  return { set: { dir: set.dir, index, pages, count, missing } };
}

/** The verdict of a phone check that could not read: blind or untrusted, as `noFacts`. */
export function noPhone(check: Check, ctx: Ctx, why: { readonly state: "blind" | "untrusted"; readonly why: string }): Verdict {
  return { check: check.id, state: why.state, examined: 0, stamp: ctx.stamp, evidence: why.why };
}

/** A game drawn in the desk form alone: a pass with one plain finding, never a failed gate (the YARD kit, DESIGN 1.1). */
export function deskOnly(check: Check, ctx: Ctx, open: { readonly desk: string; readonly dir: string }): Verdict {
  const f: Fault = {
    code: "screen.no-phone-form",
    path: open.dir,
    message: `${open.desk}, so no phone page is read and nothing here holds it`,
    row: (check.rows[0] ?? null) as RowId | null,
    fix: "add \"phone\" to the client's forms (`forms` of its `GameClient`, packages/shell/src/game.ts) and lay each page out for the phone box; `pnpm gfx` then reads it on a phone",
  };
  return { check: check.id, state: "pass", examined: 0, stamp: ctx.stamp, faults: [f], evidence: f.message };
}

/** A fault on one phone page. */
export const phoneFault = (code: string, page: Pick<PhonePage, "at">, message: string, row: RowId | null, fix: string | null = null): Fault => ({ code, path: page.at, message, row, fix });

/** The verdict over phone pages: `fail` with its faults (the first MAX_FAULTS listed) or `pass`; `fail` too when pages are missing. */
export function phoneVerdict(check: Check, ctx: Ctx, set: PhoneSet, examined: number, faults: readonly Fault[], said: readonly string[]): Verdict {
  const missing = set.missing.map((m): Fault => ({ code: "facts.missing", path: set.dir, message: m, row: null, fix: `run \`pnpm gfx --game ${ctx.gameId}\` (its facts step reads every frame at every phone size)` }));
  const all = [...missing, ...faults];
  const evidence = [
    `${set.count} phone pages (${set.index.frames.length} frames at ${PHONE_NAMES.length} phone sizes, a touch context at pixel ratio ${set.index.device.scale}), phone walker ${set.index.walker}`,
    all.length === 0 ? "no fault" : `${all.length} faults${all.length > MAX_FAULTS ? `, the first ${MAX_FAULTS} listed` : ""}`,
    ...said,
  ].join("; ");
  return { check: check.id, state: all.length === 0 ? "pass" : "fail", examined, stamp: ctx.stamp, faults: all.slice(0, MAX_FAULTS), evidence };
}

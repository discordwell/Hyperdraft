// The cold read's verdict over a game's lines (docs/yard/harness/WORDS.md), read from the reader cache and never from a
// reader: `untrusted` until two model readers passed the calibration on the lines as they stand; per line, the rule
// first (the game's own words hold no word of its period or trade, words.ts `ruleFault`), then two trusted readers
// agreeing decide, a side decides only when it outnumbers the other, and a line with no
// verdict is not passed. A line the owner worded is read and listed, and never fails: it is his. A line two trusted
// readers would cut (the third question) is listed, and never fails: see `gradeWords` in readers/words.ts. The reader stage writes the
// answers: `node harness/readers/stage.ts --game <id> --question words`.

import type { Ctx, Fault, Game, Verdict } from "../types.ts";
import { STAGES } from "../../graph.ts";
import { openCache } from "../../readers/cache.ts";
import { lookIn } from "../../readers/look.ts";
import type { GameRoute } from "../../readers/words-stage.ts";
import { calLinesOf, calRunOf, routeOfGame, sampleOf } from "../../readers/words-stage.ts";
import type { Said } from "../../readers/words.ts";
import { WORDS_ID, gradeLine, lineKey, ruleFault } from "../../readers/words.ts";

/** A check's context with a route handed in (a plant's). */
export type WordsCtx = Ctx & { readonly words?: GameRoute };

/** How many trusted readers must agree: two of three (DESIGN 7.4). */
export const DECIDE = 2;

const STAGE = "node harness/readers/stage.ts --game <game> --question words";
const where = (l: Said): string => ("page" in l.shown ? l.shown.page : l.screen);
const short = (s: string): string => (s.length > 90 ? `${s.slice(0, 87)}...` : s);

export async function wordsVerdict(check: string, game: Game, ctx: Ctx, gate: boolean): Promise<Verdict> {
  const g = (ctx as WordsCtx).words ?? (await routeOfGame(ctx.root, ctx.gameId, typeof game === "object" && game !== null && "content" in game ? game : undefined));
  const route = g.route;
  const stage = STAGE.replace("<game>", ctx.gameId);
  const blind = route.blind.length === 0 ? "" : `; not read: ${route.blind.join("; ")}`;
  if (route.lines.length === 0) return { check, state: "blind", examined: 0, stamp: ctx.stamp, evidence: `no line a player reads was found${blind}` };
  const cache = openCache(ctx.root, ctx.gameId);
  const run = calRunOf(calLinesOf(route));
  const passed = cache.calibrations(WORDS_ID, run).filter((c) => c.trusted);
  const trusted = passed.filter((c) => c.kind === "model" || ctx.plant !== null);
  const panel = new Set(trusted.map((c) => `${c.reader}@${c.version}`));
  if (trusted.length < DECIDE)
    return { check, state: "untrusted", examined: 0, stamp: ctx.stamp, evidence: `${trusted.length} model readers passed the cold read's calibration on these lines${passed.length > trusted.length ? ` (and ${passed.length - trusted.length} scripted, which judge no game)` : ""}; ${DECIDE} must decide. Run the reader stage (${stage})${blind}` };

  const faults: Fault[] = [];
  const entries: { path: string }[] = [];
  let reads = 0;
  let cuts = 0;
  let kept = 0;
  const sample = sampleOf(route);
  for (const i of sample) {
    const l = route.lines[i]!;
    const p = "page" in l.shown ? g.pages.get(l.shown.page) : undefined;
    const answers = [...cache.answers(WORDS_ID, lineKey(route, i), p === undefined ? null : lookIn(p.facts))].filter(([who]) => panel.has(who));
    const grades = answers.map(([, a]) => gradeLine(route, i, a));
    const yes = grades.filter((x) => x.reads);
    const no = grades.filter((x) => !x.reads);
    const said = `"${short(l.text)}" (${l.as}${l.by === null ? "" : `, ${l.by}`})`;
    // The rule first: no reader is asked a line it fails.
    const rule = ruleFault(route, i);
    if (rule !== null) {
      const fault: Fault = { code: check, path: where(l), message: `${said} fails by rule: ${rule}`, row: "B5.22-period-talk", fix: "say what it does in plain words; the period's and the trade's words stay in the mouths that use them and in the game's names (docs/yard/harness/WORDS.md rule 9)" };
      faults.push(fault);
      if (!gate) entries.push({ path: `${fault.path}: ${fault.message}` });
      continue;
    }
    if (grades.filter((x) => x.cut).length >= DECIDE) {
      cuts++;
      entries.push({ path: `${where(l)}: ${said}: ${grades.filter((x) => x.cut).length} of ${grades.length} trusted readers would cut it: the screen loses nothing a player needs without it` });
    }
    if (yes.length >= DECIDE && yes.length > no.length) {
      reads++;
      continue;
    }
    const fails = no.length >= DECIDE && no.length > yes.length;
    if (fails && l.owner !== undefined) {
      kept++;
      entries.push({ path: `${where(l)}: ${said}: the owner's wording (${l.owner}), kept; ${no.length} of ${grades.length} trusted readers: ${no[0]!.why}` });
      continue;
    }
    const fault: Fault = fails
      ? { code: check, path: where(l), message: `${said} does not read cold (${no.length} of ${grades.length} trusted readers): ${no[0]!.why}`, row: "B5.21-words", fix: "say it as that person would to the one in front of them, show what it leans on first, or cut it (docs/yard/harness/WORDS.md)" }
      : { code: "words.no-verdict", path: where(l), message: `${said}: no verdict: ${grades.length < DECIDE ? `${grades.length} trusted readers answered it as it stands` : `the trusted readers split ${yes.length} to ${no.length}`}`, row: "B5.21-words", fix: `run the reader stage (${stage})` };
    faults.push(fault);
    if (!gate) entries.push({ path: `${fault.path}: ${fault.message}` });
  }
  // At a stage that holds the graphics lane the pages are read: a route without them has not looked at the screens.
  const graphics = ctx.stage != null && (STAGES.find((s) => s.id === ctx.stage)?.lanes.includes("graphics") ?? false);
  if (gate && graphics && g.set === null) faults.unshift({ code: "words.no-pages", path: ctx.gameId, message: `the recorded pages were not read${blind}`, row: "B5.21-words", fix: `run pnpm gfx --game ${ctx.gameId}, then the reader stage (${stage})` });
  const evidence = [
    `${route.lines.length} lines on the route (${route.from.join("; ")}), ${sample.length} in the sample; ${reads} read by ${DECIDE} or more of ${trusted.length} trusted readers (${[...panel].join(", ")})`,
    `${faults.length} not passed, ${cuts} the readers would cut, ${kept} the owner's kept${blind}`,
    ...(gate ? [] : ["advisory: a list, it blocks nothing"]),
  ].join("; ");
  return { check, state: faults.length === 0 ? "pass" : "fail", examined: sample.length, stamp: ctx.stamp, faults: gate ? faults : [], entries, evidence };
}

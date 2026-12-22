// What the explanation checks share (the kit's GRAMMAR.md, its seven rules; LN473, LN496, LN528, LN536, LN537, LN617).
// The facts step's explanation pass (loops/explain-facts.ts) writes, beside a shell game's desk pages, every frame's
// marks read at 1440 by 900 (packages/shell/gfx/marks.ts: its words with the runs a term's mark covers, the things that
// carry no mark, the symbols it draws, the cards it shows to pick from) and the walks of its frames at rest, three ways:
// the mouse on the desk, and a finger in Chromium and in WebKit (packages/shell/gfx/explain.ts and explain-finger.ts):
// the facts index's `explain`. Each check reads its walks' records and files each fault under a code.
//
// The six are advice (`cls: "advisory"`): the owner, 2026-12-21, "The gate should be advice ... advisory, nonblocking",
// and the kit's word checks were still found accusing pages that were right (harness-words verify r4). What they find is
// a list for a person to read, worst kind first: it holds no stage, opens no fix round, and nothing is mended only to
// empty it. The pass that feeds them is made when it is asked for (`pnpm gfx:facts --game <id> --explain`: 6 to 25
// minutes a game), and never fails the facts step.
//
// A game on the first game's own client is not the shell's, and draws none of its marks: each check is blind there.

import { existsSync } from "node:fs";
import { join } from "node:path";
import type { ExplainFault } from "../../../packages/shell/gfx/explain.ts";
import { spotKey } from "../../../packages/shell/gfx/explain.ts";
import type { WalkFault } from "../../../packages/shell/gfx/explain-finger.ts";
import type { ExplainIndex, Walk, WalkedSpot, WayRead } from "../../../packages/shell/gfx/marks.ts";
import { MOMENT_TAG, NAMES_TAG, STAGING_TAG } from "../../../packages/shell/src/page.ts";
import type { CompiledTerms } from "../../../packages/wiki/src/registry.ts";
import type { Check, Ctx, Fault, RowId, Verdict } from "../types.ts";
import { MAX_FAULTS, clientOfGame, openFacts, tally, underYard } from "./facts.ts";

export type ExplainSet = { readonly dir: string; readonly index: ExplainIndex };
export type ExplainOpen = { readonly set: ExplainSet } | { readonly state: "blind" | "untrusted"; readonly why: string };

/** The explanation pass's record of `ctx.gameId` under `ctx.root`, read as `openFacts` reads the desk pages. */
export async function openExplain(ctx: Pick<Ctx, "root" | "gameId">): Promise<ExplainOpen> {
  const got = await openFacts(ctx);
  if (!("set" in got)) return got;
  const { set } = got;
  if (set.index.version === 1) return { state: "blind", why: `${ctx.gameId} is drawn by the first game's own client, not the shell: its pages carry none of the shell's marks (data-term, data-thing, data-pick), so the explanation pass reads nothing there` };
  const index = set.index.explain;
  if (index === undefined) return { state: "untrusted", why: `not read: the explanation pass runs when it is asked for: \`pnpm gfx:facts --game ${ctx.gameId} --explain\`` };
  // A read by another explanation walker is not trusted, where the client's build is here to say it is this tree's.
  const c = clientOfGame(ctx.gameId);
  if ("client" in c && existsSync(join(underYard(ctx.root, c.client.dist), "index.html"))) {
    // loops/explain-facts.ts imports the browser at its top: only here, inside a run.
    const { EXPLAIN_WALKER } = await import("../../../loops/explain-facts.ts");
    if (index.walker !== EXPLAIN_WALKER) return { state: "untrusted", why: `the pages were walked by explanation walker ${index.walker}, the pass is now ${EXPLAIN_WALKER}: run \`pnpm gfx:facts --game ${ctx.gameId} --explain\`` };
  }
  return { set: { dir: set.dir, index } };
}

/** The verdict of a check that could not read. */
export function noExplain(check: Check, ctx: Ctx, why: { readonly state: "blind" | "untrusted"; readonly why: string }): Verdict {
  return { check: check.id, state: why.state, examined: 0, stamp: ctx.stamp, evidence: why.why };
}

/** A plain finding: listed with the verdict, failing nothing (a game with no registry, no inner words, no offer). */
export const note = (code: string, path: string, message: string, row: RowId | null, fix: string | null = null): Fault => ({ code, path, message, row, fix });

/** The term a title names whole, any case, its count dropped ("Cracks 2" names Cracks), as the shell's `termNamed`. */
export function termNamer(terms: CompiledTerms | null): (title: string) => string | null {
  if (terms === null) return () => null;
  return (title) => {
    const w = title.replace(/\s+\d+$/, "").trim().toLowerCase();
    return terms.terms.find((t) => t.name.toLowerCase() === w || (t.forms ?? []).some((f) => f.toLowerCase() === w))?.id ?? null;
  };
}

/** What the pass read and walked, in a line: frames read for marks, and each way's walk. */
export function readSaid(index: ExplainIndex): string {
  const ways = index.ways.map((w) => `${w.way} at ${w.size}: ${w.spots.length} spots on ${w.frames.length} frames${w.blind === null ? "" : ` (blind: ${w.blind})`}`);
  return `${index.frames.length} frames read for marks at ${index.desk}; the frames at rest walked ${ways.join("; ")}; a finger in the ${index.form} form; explanation walker ${index.walker}`;
}

/** What an advice's page lists of its faults: a line a code, the most first, with how many and the first of them. */
export function adviceLines(faults: readonly Fault[]): { readonly path: string }[] {
  const by = new Map<string, Fault[]>();
  for (const f of faults) by.set(f.code, [...(by.get(f.code) ?? []), f]);
  return [...by].sort(([, a], [, b]) => b.length - a.length).map(([code, fs]) => ({ path: `${code} (${fs.length}): ${fs[0]!.path}: ${fs[0]!.message}` }));
}

/**
 * The verdict: `fail` with its faults (the first MAX_FAULTS listed) and its plain findings after them, or `pass` with the
 * plain findings alone. A way that could not walk (`blind`) fails it: what it did not walk is not known to hold.
 */
export function explainVerdict(check: Check, ctx: Ctx, set: ExplainSet, examined: number, faults: readonly Fault[], notes: readonly Fault[], said: readonly string[], ways: readonly WayRead[] = set.index.ways): Verdict {
  const blind = ways.filter((w) => w.blind !== null).map((w): Fault => ({ code: "screen.explain-way-blind", path: set.dir, message: `the ${w.way} way walked nothing: ${w.blind}`, row: null, fix: `run \`pnpm gfx:facts --game ${ctx.gameId} --explain\` on a machine where the browser starts` }));
  const all = [...blind, ...faults];
  // What the list leaves out is said, by how many and of what. Regression (harness-words verify r3): beast's 758 keyword
  // faults showed as 150, with no word of the 608 past them.
  const left = all.slice(MAX_FAULTS);
  const unlisted: Fault[] = left.length === 0 ? [] : [note("screen.faults-unlisted", set.dir, `${left.length} more faults past the ${MAX_FAULTS} listed are not listed here: by code ${tally(left.map((f) => f.code))}; at ${new Set(left.map((f) => f.path)).size} of the places read`, null, "mend the listed ones and run the check again: the rest come into the list")];
  const evidence = [readSaid(set.index), all.length === 0 ? "no fault" : `${all.length} faults${all.length > MAX_FAULTS ? `, the first ${MAX_FAULTS} listed and ${left.length} not` : ""}`, ...said, ...notes.map((n) => n.message)].join("; ");
  return { check: check.id, state: all.length === 0 ? "pass" : "fail", examined, stamp: ctx.stamp, faults: [...all.slice(0, MAX_FAULTS), ...unlisted, ...notes], entries: adviceLines(all), evidence };
}

/** The codes the mouse's walks' faults are filed under, by walk, by what each says (explain.ts names none). */
const SHOW: readonly (readonly [RegExp, string])[] = [
  [/showed no explanation/, "screen.tip-unshown"],
  [/closed by itself/, "screen.tip-closes"],
  [/opened no wiki page/, "screen.click-no-wiki"],
  [/opened the wiki/, "screen.click-wiki-unasked"],
  [/acted/, "screen.click-acted"],
];
const CODES: Readonly<Record<Walk, readonly (readonly [RegExp, string])[]>> = {
  show: SHOW,
  tip: SHOW,
  wiki: [],
  hold: [
    [/held no explanation/, "screen.hold-none"],
    [/not marked held/, "screen.hold-unmarked"],
    [/menu was not kept shut/, "screen.hold-menu"],
    [/did not open the browser's menu/, "screen.hold-menu-taken"],
    [/closed as the mouse rested elsewhere/, "screen.hold-lost-away"],
    [/closed as the mouse came into it/, "screen.hold-lost-in"],
    [/held its own explanation/, "screen.hold-word-own"],
    [/left the chain open/, "screen.close-left-open"],
    [/did more than close/, "screen.close-acted"],
  ],
  keys: [
    [/foot does not name/, "screen.keys-foot"],
    [/held no explanation/, "screen.keys-hold"],
    [/Tab/, "screen.keys-in"],
    [/word Tab went to/, "screen.keys-in"],
    [/Escape/, "screen.keys-close"],
  ],
  nested: [
    [/fourth/, "screen.nested-fourth"],
    [/closed by itself/, "screen.nested-closes"],
    [/closed as level|went out of sight as level/, "screen.nested-hidden"],
    [/opened no explanation beside it/, "screen.nested-unopened"],
    [/covers level/, "screen.nested-covers"],
    [/past the window's edge/, "screen.nested-outside"],
    [/stayed open over the wiki/, "screen.nested-over-wiki"],
    [/has no page, opened the wiki|with no page opened the wiki/, "screen.nested-wiki-unasked"],
    [/opened no (wiki )?page/, "screen.nested-no-wiki"],
    [/acted on the game/, "screen.nested-acted"],
  ],
  upgrades: [
    [/held no explanation/, "screen.upgrades-unheld"],
    [/not the card's/, "screen.upgrades-unshown"],
    [/shows no upgrade/, "screen.upgrades-unshown"],
    [/upgrades the game does not give/, "screen.upgrades-false"],
    [/under 12 px/, "screen.upgrades-small"],
    [/past the window's edge/, "screen.upgrades-outside"],
    [/picked the card/, "screen.upgrades-hold-picks"],
  ],
};

/** The code a walk's fault is filed under: its own where it names one, else by what it says, else by its rule. */
export function codeOf(walk: Walk, f: ExplainFault | WalkFault): string {
  const own = (f as WalkFault).code;
  if (own !== undefined) return own;
  return CODES[walk].find(([re]) => re.test(f.what))?.[1] ?? `screen.rule-${f.rule}`;
}

/** The fixes, by code's family. */
const FIX: readonly (readonly [RegExp, string])[] = [
  [/^screen\.(tip|nested)-closes$/, "keep an explanation open while the pointer rests on its anchor or in it: a re-render under a still pointer, or a leave the page sends, must not close it (packages/shell/src/ui/Tip.tsx)"],
  [/^screen\.nested-hidden$/, "open a word's explanation beside the one it stands in, on a desk, and leave that one in sight (packages/shell/src/ui/Tip.tsx draws the chain)"],
  [/^screen\.(tip|click)-/, "draw it through the shell's anchors (useTip, useThing, <Words>, packages/shell/src/ui/Tip.tsx), which show its explanation on a hover, a tap and a hold, and open its page on a click where it does nothing else"],
  [/^screen\.wiki-/, "give it its page (data-thing, a term's data-term) and leave the way there to the shell: a click where it does nothing else, else its held explanation's Wiki control; the wiki opens over the game and closes back to it"],
  [/^screen\.(hold|close|keys)-/, "leave the right click, the hold and the keys to the shell's anchors (packages/shell/src/ui/Tip.tsx); a game's own right-click or press handler must not close, replace or act on the held explanation"],
  [/^screen\.nested-/, "draw an explanation's words through the shell's <Words> (each term marked data-term), so a word inside opens its own beside it and takes a click to its page"],
  [/^screen\.upgrades-/, "give the client `upgradesOf` (packages/shell/src/game.ts GameClient), reading the game's own pack, and draw offered cards with `pick` and the face's `id` and `tier`"],
];
export const fixOf = (code: string): string | null => FIX.find(([re]) => re.test(code))?.[1] ?? null;

/** A walked spot's faults as the check's faults, each at its frame and way. */
export function walkFaults(ways: readonly WayRead[], walks: readonly Walk[], row: RowId): Fault[] {
  const out: Fault[] = [];
  for (const w of ways)
    for (const s of w.spots) {
      if (!walks.includes(s.walk)) continue;
      for (const f of s.faults) {
        const code = codeOf(s.walk, f);
        out.push({ code, path: `${s.frame} (${w.way} at ${w.size})`, message: `${f.at}: ${f.what} (GRAMMAR rule ${f.rule})`, row, fix: fixOf(code) });
      }
    }
  return out;
}

/** The spots the ways took on `walks`, and those of them the sample passed over, in a line. */
export function walkedSaid(ways: readonly WayRead[], walks: readonly Walk[]): string {
  const took = ways.map((w) => `${w.way} ${w.spots.filter((s) => walks.includes(s.walk)).length}`).join(", ");
  const out = ways.flatMap((w) => Object.entries(w.sampledOut).filter(([k]) => walks.some((x) => k.startsWith(`${x} `))).map(([k, n]) => `${w.way} ${k} ${n}`));
  return `spots walked (${walks.join(", ")}): ${took}${out.length === 0 ? "" : `; passed over by the sample: ${out.slice(0, 8).join(", ")}${out.length > 8 ? ", ..." : ""}`}`;
}

/** The spots of `walks` over every way. */
export const spotsOf = (ways: readonly WayRead[], walks: readonly Walk[]): WalkedSpot[] => ways.flatMap((w) => w.spots.filter((s) => walks.includes(s.walk)));

/** A mark drawn on frames at rest and walked by no way: none of those frames has it in reach (`SpotSeen.hid`). */
export type Unreached = {
  readonly kind: string;
  readonly name: string;
  readonly page: string | null;
  /** The frames that draw it. */
  readonly frames: readonly string[];
  /** Those where it stands in sight under something that draws nothing and takes the pointer, with what that is. */
  readonly clear: readonly { readonly frame: string; readonly under: string }[];
  /** What stands over it, or keeps it out of the window, on the first frame. */
  readonly under: string;
};

/**
 * The marks (a word, a thing, a card offered) the pass read on frames at rest and no way walked, because no frame has
 * one in reach: each under something on every frame that draws it, or past the window's edge. Regression (harness-words
 * verify r3, its plant H9): Bench Bell under a clear layer on every frame was walked by none, and no check said so.
 */
export function unreachedMarks(index: Pick<ExplainIndex, "frames" | "ways">): Unreached[] {
  const walked = new Set(index.ways.flatMap((w) => w.spots.map((s) => spotKey(s.spot))));
  const by = new Map<string, { kind: string; name: string; page: string | null; frames: string[]; reached: boolean; clear: { frame: string; under: string }[]; under: string }>();
  for (const f of index.frames) {
    if (f.tags.some(MID_TAG)) continue;
    for (const s of f.marks.spots) {
      if (s.kind === "tip") continue;
      const e = by.get(s.key) ?? { kind: s.kind, name: s.name, page: s.page, frames: [], reached: false, clear: [], under: s.under ?? "something over it" };
      by.set(s.key, e);
      e.frames.push(f.frame);
      if (s.hid !== true) e.reached = true;
      else if (s.clear === true) e.clear.push({ frame: f.frame, under: s.under ?? "something over it" });
    }
  }
  return [...by.entries()].filter(([key, e]) => !e.reached && !walked.has(key)).map(([, e]) => ({ kind: e.kind, name: e.name, page: e.page, frames: e.frames, clear: e.clear, under: e.under }));
}

/** A frame held mid-play or drawn with Names on: no walk takes it (loops/explain-facts.ts `MID`). */
const MID_TAG = (t: string): boolean => t === STAGING_TAG || t.startsWith(`${MOMENT_TAG}:`) || t.startsWith(`${NAMES_TAG}:`);

/** The marks no way walked, in a plain finding for a check that walks them (`said`: what the check would have done). */
export function unreachedNote(list: readonly Unreached[], dir: string, said: string, row: RowId): Fault[] {
  if (list.length === 0) return [];
  const named = list.slice(0, 8).map((u) => `${u.kind} "${u.name}"${u.page === null ? "" : ` (${u.page})`}, under ${u.under} on ${u.frames.length} frames${u.clear.length === 0 ? "" : ` (in sight there under what draws nothing: screen.hover-tooltip-click-wiki fails it)`}`);
  return [note("screen.mark-unwalked", dir, `${list.length} marks are drawn on frames at rest only out of reach (under something over them, or past the window's edge), so no way ${said} them: ${named.join("; ")}${list.length > 8 ? ` and ${list.length - 8} more` : ""}`, row, "give the run a frame at rest with each in reach (the layer over it gone), or draw nothing over it")];
}

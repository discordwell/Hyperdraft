// Briefs, generated (DESIGN 2.1; P 2.1). One brief a seat of a round, from five parts: the standard head
// (`harness/head.md`), the ledger rows bound to the stage, the targets its checks read (named, never their numbers),
// its inputs as paths, and the task: the stage's own text where the acceptance run has written it
// (`harness/stages/<stage>.<seat>.md`), the seat's duty (roles.ts) always.
//
// A brief restates no number. A number lives in targets.ts or rows.json, and a brief names where; `numbersIn` finds
// any number a brief would restate, and the tests hold every generated brief to it.

import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { openHarness } from "../checks/registry.ts";
import { type Lane, type Shape, type StageId, needsOf, stageOf } from "../graph.ts";
import { type LedgerRow, parseThen } from "../ledger/schema.ts";
import { agentsOf, type Cast, castOf, ORDER, type Seat, seatsOf } from "./cast.ts";
import { backSection, followSection } from "./back.ts";
import { readLateNotes } from "./late-notes.ts";
import { type Carry, carriedAt, lineOf, readCarry } from "../intake/carry.ts";
import { asksOf, readAsks } from "../run/asks.ts";
import { dutyOf } from "./roles.ts";
import { amendsGameDocs, gameDocsDir, ownDocsFolder, primaryOf, writesGameDocs } from "../run/lanes.ts";
import { heldClient } from "../run/guard.ts";
import { homeRelative, workerFolder } from "./worker.ts";
import { makeSeatScratch, scratchCommand } from "../run/scratch.ts";

const HARNESS = join(import.meta.dirname, "..");

/**
 * What a brief needs from the harness: each stage's registered checks, the targets they read, the ledger rows, and the
 * stages whose briefs carry each row's line (`intake/carry.json`).
 */
export type BriefIndex = {
  readonly checks: Readonly<Record<StageId, readonly { readonly id: string; readonly cls: string; readonly target: string | null; readonly rows: readonly string[]; readonly needs?: string | null }[]>>;
  readonly targets: Readonly<Record<string, { readonly source: string; readonly cls: string; readonly what: string }>>;
  readonly rows: readonly LedgerRow[];
  readonly carry: Carry;
};

/** The files an index is read from, with their change times: the same signature, the same index. */
function signature(harness: string): string {
  const stamp = (f: string) => (existsSync(f) ? `${f}@${statSync(f).mtimeMs}` : `${f}@-`);
  const files = [join(harness, "ledger", "rows.json"), join(harness, "intake", "carry.json"), join(harness, "targets.ts")];
  for (const kind of ["checks", "plants"]) {
    const top = join(harness, kind);
    if (!existsSync(top)) continue;
    for (const g of readdirSync(top, { withFileTypes: true })) if (g.isDirectory()) for (const f of readdirSync(join(top, g.name)).sort()) files.push(join(top, g.name, f));
  }
  return files.map(stamp).join("|");
}

const INDEXES = new Map<string, { readonly signature: string; readonly index: BriefIndex }>();

/** The index, opened once a process for an unchanged harness: `advance` opens the registry for its gates too, and a
 * second full open at every launch doubled the dry run's time. */
export async function briefIndex(harness = HARNESS): Promise<BriefIndex> {
  const sig = signature(harness);
  const kept = INDEXES.get(harness);
  if (kept?.signature === sig) return kept.index;
  const h = await openHarness(harness);
  const checks: Record<StageId, { id: string; cls: string; target: string | null; rows: readonly string[]; needs: string | null }[]> = {};
  for (const c of h.registry.checks.values()) for (const s of c.stages) (checks[s] ??= []).push({ id: c.id, cls: c.cls, target: c.target ?? null, rows: c.rows, needs: c.needs ?? null });
  const targets: Record<string, { source: string; cls: string; what: string }> = {};
  for (const [id, t] of Object.entries(h.targets)) targets[id] = { source: t.source, cls: t.cls, what: t.what };
  const index = { checks, targets, rows: h.rows, carry: readCarry(join(harness, "intake", "carry.json")) };
  INDEXES.set(harness, { signature: sig, index });
  return index;
}

// ---- numbers ----------------------------------------------------------------------------------------------------

/** Every number a text states standing alone. Identifiers (`T1`, `L13`, `r2`, `slots.sim-workers`), path parts,
 * dates in ids and the names of acts ("Act 1", "Acts 2 and 3") are not numbers. */
export function numbersIn(text: string): string[] {
  const names = text.replace(/\bActs? \d+(?: (?:and|to) \d+)?\b/g, "Act");
  return [...names.matchAll(/(?<![\w./@~-])\d+(?:[.,]\d+)*(?![\w/@])/g)].map((m) => m[0]);
}

// ---- the parts of a brief ------------------------------------------------------------------------------------------

export type BriefInput = {
  readonly game: string;
  /** The run folder, absolute. */
  readonly dir: string;
  readonly id: StageId;
  readonly round: number;
  readonly part: number;
  /** The round's role in state.json: "first", "fix", "premise", "following", ... */
  readonly role: string;
  readonly shape: Shape;
  readonly index: BriefIndex;
  /** The folder that holds worker.md, absolute. */
  readonly worker: string;
  /** The harness folder (head.md, stages/). */
  readonly harness?: string;
  /** The repository whose lanes' folder holds the seats' scratch: `writeBriefs` makes each named seat's folder there.
   * Absent, none is made at once: the command the brief names makes it when the seat runs it. */
  readonly repo?: string | null;
};

const code = (s: string) => `\`${s}\``;
const inScope = (r: LedgerRow, game: string) => r.scope === "every-game" || r.scope === `game:${game}`;
/** A rule or line that holds a number is named by its id only: the number stays in rows.json. */
const sayRule = (text: string) => (numbersIn(text).length ? "its rule names a number: read it in `yard/harness/ledger/rows.json`." : text);

/** Each lane's loop, as `stage end` runs it on the stage's game (harness/run/lanes.ts defaultLoop). */
const LOOP = (game: string): Readonly<Record<Lane, string>> => ({
  gameplay: `\`pnpm game --game ${game}\` is the gameplay lane's loop.`,
  graphics: `\`pnpm gfx\` is the graphics lane's loop, with \`pnpm game --game ${game}\` for what the client imports.`,
  words: `\`pnpm game --game ${game}\` is the words lane's loop. Its wiki checks (packages/wiki/test) build the first game's wiki until the wiki takes a game's data (BUILD.md X5); once \`game.json\` names a wiki, \`pnpm wiki:check --game ${game}\` checks this game's.`,
  harness: `\`pnpm game --game ${game}\` is the harness lane's loop; it runs the ledger check and the harness's own tests.`,
});

/** The lanes a stage holds, by kind and game (2.3): each game has its own, and a stage of several works in one
 * (lanes.ts `primaryOf`) and writes the others' paths there. */
const laneName = (lanes: readonly Lane[], game: string): string => {
  if (lanes.length === 0) return "the session's lane";
  if (lanes.length === 1) return `the ${lanes[0]} lane of \`${game}\``;
  const p = primaryOf(lanes);
  return `the ${p} lane of \`${game}\`, and holds its ${lanes.filter((l) => l !== p).join(" and ")} lanes too: their paths are written in the ${p} lane's folder`;
};

/** Seats that change no code: they write their report and notes, and nothing else. */
const READS = new Set(["judge", "critic", "referee", "verifier", "looker", "art-looker", "diagnosis", "refuter", "mid-check", "player", "draft", "draft-codex"]);
/** Seats that hand findings in as failing tests. */
const TESTS = new Set(["reviewer", "investigator", "triage"]);

function pathsOf(seat: Seat, id: StageId, game: string, client: string | null): string {
  const lanes = stageOf(id).lanes;
  const lane = lanes.length ? `${lanes.map((l) => `the ${l} lane`).join(" and ")} of \`${game}\`` : "no lane";
  const amend = amendsGameDocs(id) ? `, and a sentence of the game's documents in \`${gameDocsDir(game)}/\` that a finding made false, each named in your checkpoint (\`--amends <path>="<the finding>"\`)` : "";
  const own = ownDocsFolder(id, game);
  const docs = `${writesGameDocs(id) ? `, and the game's documents in \`${gameDocsDir(game)}/\`` : own !== null ? `, and the game's documents in \`${own}/\`` : ""}${amend}${client === null ? "" : `, and the game's client in \`${client}/\``}`;
  if (READS.has(seat.duty)) return "your report and your notes under `run/`, and nothing else: you change no code";
  if (TESTS.has(seat.duty)) return `your report and notes under \`run/\`, and test files in the paths of ${lane} (\`yard/harness/run/lanes.ts\` lists them)`;
  if (seat.fanned) return "the paths the plan gives your part, and your report and notes under `run/`";
  return `the paths of ${lane} as \`yard/harness/run/lanes.ts\` lists them${docs}, narrowed by any plan this round wrote, and your report and notes under \`run/\``;
}

/** Where one round's part keeps its briefs, its agents' reports and their notes, inside the run folder. */
export const placeOf = (id: StageId, round: number, part: number) => ({
  briefs: `briefs/${id}/r${round}/p${part}`,
  results: `results/${id}/r${round}/p${part}`,
  notes: (name: string) => `notes/${id}-r${round}p${part}-${name}.md`,
});
const reportOf = (input: BriefInput, seat: Seat) => `run/${placeOf(input.id, input.round, input.part).results}/${seat.fanned ? "<your name>" : seat.name}.md`;

function fill(template: string, values: Readonly<Record<string, string>>): string {
  return template.replace(/\{\{([a-z_]+)\}\}/g, (_, k: string) => {
    const v = values[k];
    if (v === undefined) throw new Error(`head.md names {{${k}}}, which the generator does not fill`);
    return v;
  });
}

/** The rows the stage's checks and edges hold, each with its rule; `ids` collects them, so no rule is said twice. */
function ownerRows(input: BriefInput, ids: Set<string>): string[] {
  const { index, id, game } = input;
  const checks = index.checks[id] ?? [];
  const byCheck = new Map(checks.map((c) => [c.id, c]));
  const held = new Set(checks.flatMap((c) => c.rows));
  const out: string[] = [];
  for (const r of index.rows) {
    if (!inScope(r, game)) continue;
    const h = r.holder;
    let how: string | null = null;
    if (h.kind === "check" && byCheck.has(h.id)) how = `held by the check ${code(h.id)}`;
    else if (h.kind === "edge" && (h.to === id || h.from === id)) how = `held by the edge ${code(h.from)} to ${code(h.to)}`;
    else if (held.has(r.id)) how = `read by this stage's checks`;
    if (how) {
      out.push(`- ${code(r.id)} (${r.mark}, ${r.binding}; ${how}): ${sayRule(r.rule)}`);
      ids.add(r.id);
    }
  }
  return out;
}

/** The owner's words beside a told line, unless they hold a number, which stays in rows.json. */
const hisWords = (r: LedgerRow): string => (r.quote.trim() === "" ? "" : numbersIn(r.quote).length ? " The owner's words hold a number: read them in `yard/harness/ledger/rows.json`." : ` The owner: "${r.quote}"`);

/**
 * The lines carried to this stage (carry.json): each row held by a brief line, and each row told while it waits for
 * its check (BRIEF 5.27: a kept remark reaches the next game at once, not once its check is built), in the lesson's
 * sentence with the owner's words. A row a check holds keeps its line where it was carried and its check does not run,
 * naming the check. A row the stage's checks print already is not said again.
 */
function briefLines(input: BriefInput, said: ReadonlySet<string>): string[] {
  const out: string[] = [];
  const stagesOf = (check: string) => Object.entries(input.index.checks).filter(([, cs]) => cs.some((c) => c.id === check)).map(([s]) => s);
  for (const r of input.index.rows) {
    if (!inScope(r, input.game) || said.has(r.id)) continue;
    if (!carriedAt(input.index.carry, r, input.id)) continue;
    const h = r.holder;
    const line = lineOf(r);
    if (h.kind === "none" && h.told !== undefined) out.push(`- ${code(r.id)} (${r.mark}, ${r.binding}; ${h.proxy}): ${sayRule(line!)}${hisWords(r)}`);
    else if (h.kind === "pending" && h.told !== undefined) {
      const then = parseThen(h.then);
      const until = then.kind === "check" ? `told until the check ${code(then.id)} is built` : `told while it waits on ${code(h.unit)}`;
      out.push(`- ${code(r.id)} (${r.mark}, ${r.binding}; ${until}): ${sayRule(line!)}${hisWords(r)}`);
    } else if (line !== null) out.push(`- ${code(r.id)} (${r.mark}, ${r.binding}): ${sayRule(line)}`);
    else if (h.kind === "check") out.push(`- ${code(r.id)} (${r.mark}, ${r.binding}; held by the check ${code(h.id)}${stagesOf(h.id).length ? ` at ${stagesOf(h.id).join(", ")}` : ""}): ${sayRule(r.rule)}`);
  }
  return out;
}

/** What holds the stage's work, and what its landing is read for (DESIGN 2.6). */
function landing(input: BriefInput): string[] {
  const checks = input.index.checks[input.id] ?? [];
  const one = `One thing holds this stage's work off the trunk: a game that cannot be played through (it does not build, a run does not start, something throws, an action offered is refused, a page or a state has no way on, a fight or a run cannot end). ${code(`pnpm yard playable --game ${input.game}`)} answers it, and the stage's end runs it. What everything else finds advises: it is written down worst first for the stages after this one, and never sends this one round. So mend what a player would meet, and leave the rest named in your report, with why.`;
  if (!checks.length) {
    const words = stageOf(input.id).gate;
    const said = numbersIn(words).length ? "the words of its `gate` in `yard/harness/graph.ts` (not copied here: they hold a number)" : `the words of its \`gate\` in \`yard/harness/graph.ts\`: "${words}"`;
    return [one, "", `No check is registered for this stage, so the session reads its result, once it has landed, against ${said}. Your report is what the session reads: say, for each part of those words, what was done and where it is.`];
  }
  const targets = [...new Set(checks.flatMap((c) => (c.target ? [c.target] : [])))];
  const needs = checks.filter((c) => typeof c.needs === "string");
  return [
    one,
    "",
    `${code(`pnpm yard check --stage ${input.id} --game ${input.game}`)} runs this stage's registered checks: ${checks.map((c) => `${code(c.id)} (${c.cls})`).join(", ")}. Run in the lane, it writes its verdicts outside the lane, in the game's scratch, and prints the file; the lane's tree keeps the stage's work only. The landing's own verdicts are ${code(`run/verdicts/${input.id}.json`)}.`,
    ...(needs.length ? ["", "What those checks read that the game's work makes:", ...needs.map((c) => `- ${code(c.id)}: ${c.needs!.replaceAll("<game>", input.game)}`)] : []),
    ...(targets.length
      ? ["", "The targets those checks read. Each number is in `yard/harness/targets.ts` and nowhere else:", ...targets.map((t) => {
          const x = input.index.targets[t];
          if (x === undefined) return `- ${code(t)}`;
          return `- ${code(t)} (${x.source}, ${x.cls})${numbersIn(x.what).length ? "" : `: ${x.what}`}`;
        })]
      : []),
  ];
}

/** The game's manifest, when the harness's repository holds one: its pack and its documents. */
function manifestOf(input: BriefInput): { readonly pack: string | null; readonly docs: string | null; readonly lacks: readonly string[] } | null {
  const file = join(input.harness ?? HARNESS, "..", "games", input.game, "game.json");
  if (!existsSync(file)) return null;
  try {
    const m = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown> & { pack?: { module?: unknown }; docs?: unknown };
    const lacks = ["art", "wiki", "story", "client", "trace"].filter((k) => m[k] === undefined);
    return { pack: typeof m.pack?.module === "string" ? m.pack.module : null, docs: typeof m.docs === "string" ? m.docs : null, lacks };
  } catch {
    return null;
  }
}

/**
 * The client's folder this stage holds beside its lanes' paths (run/guard.ts `heldClient`, which `declaredPaths` reads):
 * a stage the client follows, or the pool where the client is a module of the game (graph.ts `clientDraws`). Null
 * otherwise.
 */
function clientHeld(input: BriefInput): string | null {
  const file = join(input.harness ?? HARNESS, "..", "games", input.game, "game.json");
  return existsSync(file) ? heldClient(input.id, input.game, stageOf(input.id).lanes, readFileSync(file, "utf8")) : null;
}

/**
 * Said from a stage's first round when the game's client follows its work (ask A1-client-follows, 2026-12-12: the second
 * game's rules stage learnt at its end that its client could not play the game it had made, and a note widened its
 * lane by hand): one unit brings the client along, its look left to the next screen stage, and the end plays it.
 */
function clientPart(input: BriefInput): string[] {
  const folder = stageOf(input.id).clientFollows === true ? clientHeld(input) : null;
  if (folder === null) return [];
  return [
    "## The game's client",
    "",
    `This stage's work changes what the game's client reads, and its lane holds the client's folder, \`${folder}/\`, beside its own paths. One unit of the round brings the client to the new view with the shell's own parts (\`yard/packages/shell\`), so that every page works and says true things; how the pages look is the next screen stage's. The stage's end builds the client and plays it: a page your rules leave with no way on holds the stage off the trunk. Run its typecheck and suite too, and leave them as green as you found them.`,
    "",
  ];
}

/**
 * The game this brief is for: the owner's theme in their words (`run.json`), the game's folder and documents, and
 * whether its pack is still the scaffold's stand-in. A game with no run folder (the first game's own work) has none.
 */
function theGame(input: BriefInput): string[] {
  const runFile = join(input.dir, "run.json");
  const theme = existsSync(runFile) ? (JSON.parse(readFileSync(runFile, "utf8")) as { theme?: unknown }).theme : undefined;
  const m = manifestOf(input);
  if (typeof theme !== "string" && m === null) return [];
  const out: string[] = ["## The game", ""];
  if (typeof theme === "string")
    out.push(
      numbersIn(theme).length
        ? `The owner's theme for \`${input.game}\` is \`theme\` in \`run/run.json\`, in their words. Read it first: it names a number, which stays there.`
        : `The owner's theme for \`${input.game}\`, in their words (\`theme\` in \`run/run.json\`):`,
      ...(numbersIn(theme).length ? [] : ["", ...theme.split("\n").map((l) => `> ${l}`.trimEnd())]),
      "",
      `What the owner said with it is in the ledger and in \`run/late-notes.md\`, row by row, each with its mark; a stage's rows are listed below.`,
    );
  if (m !== null) {
    const g = `yard/games/${input.game}`;
    out.push("", `Its folder is \`${g}/\`: the manifest \`game.json\` says where each part is, and \`brief.md\` what goes where.${m.docs ? ` Its documents are in \`${m.docs}/\`.` : ""}`);
    if (m.lacks.length)
      out.push(`Its manifest does not name its ${m.lacks.join(", ")} yet. The stage that makes a part names it in \`game.json\` (the style stage its art run, kept style and references; the wiki stage its wiki), and a check that reads a part the game lacks fails until then.`);
    const pack = m.pack === null ? null : join(input.harness ?? HARNESS, "..", "..", m.pack);
    if (pack !== null && existsSync(pack) && /^export const scaffold\b/m.test(readFileSync(pack, "utf8")))
      out.push(`Its pack (\`${m.pack}\`) is still the scaffold's stand-in: five plain cards and one enemy, marked as scaffold, there so the game compiles and plays from its first commit. It is not the game's content and holds none of its design: T4 and A3 replace it.`);
  }
  out.push("");
  return out;
}

function inputs(input: BriefInput, cast: Cast, seat: Seat): string[] {
  const { id, round, part, shape } = input;
  const g = stageOf(id);
  const here = placeOf(id, round, part).results;
  const out: string[] = [];
  const m = manifestOf(input);
  if (m !== null) out.push(`- The game's brief, \`yard/games/${input.game}/brief.md\`${m.docs ? `, and its documents in \`${m.docs}/\`` : ""}.`);
  if (g.needs.length) out.push(`- The results of the stages this one needs: ${g.needs.map((n) => code(`run/results/${n}/`)).join(", ")}.`);
  // The slice runs beside the probes (graph.ts `onContract`, LN381): it reads the content as it stands, not tuned.
  if ((g.onContract ?? []).length > 0) out.push(`- The game's content as it stands when your round starts: the probes may still be tuning it beside you. A card they tune or add reaches you as content and as an ask or a late note for its picture and animation, never as a new round of this stage.`);
  const before = ORDER[shape].slice(0, ORDER[shape].indexOf(seat.role));
  const earlier = before.flatMap((r) => (cast[r] ?? []).map((s) => (s.fanned ? `${code(`run/${here}/${s.role}-*.md`)} (the ${s.role}s)` : `${code(reportOf(input, s))} (${s.name})`)));
  if (earlier.length) out.push(`- This round's reports before yours: ${earlier.join(", ")}.`);
  if (part > 0) out.push(`- This round's earlier parts: their results and reports in ${code(`run/results/${id}/r${round}/`)}.`);
  if (round > 1) out.push(`- The last round: its results in ${code(`run/results/${id}/r${round - 1}/`)}${existsSync(join(input.dir, "results", id, `r${round - 1}`, "playable.json")) ? `, what its end found in the way of playing the game in ${code(`run/results/${id}/r${round - 1}/playable.json`)}` : ""}, and its last verdicts in ${code(`run/verdicts/${id}.json`)}.`);
  if (g.lanes.length) out.push(`- Open asks to your lane: the lines of ${code("run/asks.jsonl")} addressed to ${g.lanes.map((l) => code(l)).join(" or ")} that are neither closed nor declined. Only those this stage must close (below) block its end.`);
  return out;
}

/**
 * The open asks this stage must close, by id (`yard ask --assign` named it): each blocks its end until answered or
 * declined. Their own words hold numbers, so the brief names the ids and the file, never the text.
 */
function asksToClose(input: BriefInput): string[] {
  const mine = asksOf(readAsks(input.dir), input.id);
  if (mine.length === 0) return [];
  return [
    "## Asks this stage must close",
    "",
    `Each of these open asks names this stage as the one to close it, and blocks its end until it is answered or declined: ${mine.map((a) => `${code(a.id)} (to ${a.to})`).join(", ")}. Read each line in ${code("run/asks.jsonl")} by its id. When your work answers one, run, in the ${code("yard/")} folder of the checkout you started in, ${code(`pnpm yard ask --game ${input.game} --answer <id> --by <your name> --how "<what you did, and where>"`)}; when it is not this stage's to do, ${code("--decline")} it the same way and say who takes it.`,
    "",
  ];
}

/** The seats that take a several round's referee findings of the gate: their duty is their whole task. */
const GATE_SEATS: ReadonlySet<string> = new Set(["gate-fixer", "confirm"]);

function task(input: BriefInput, seat: Seat): string[] {
  const harness = input.harness ?? HARNESS;
  const names = [`${input.id}.${seat.name}`, ...(seat.text ? [`${input.id}.${seat.text}`] : []), `${input.id}.${seat.duty}`, `${input.id}.${seat.role}`, input.id];
  const found = names.map((n) => join(harness, "stages", `${n}.md`)).find((f) => existsSync(f));
  const duty = dutyOf(seat.duty);
  return [
    ...(found
      ? [readFileSync(found, "utf8").trim(), ""]
      : GATE_SEATS.has(seat.duty)
        ? [`Stage ${code(input.id)}'s task (${stageOf(input.id).title}) is the drafts', the synthesis' and the referee's; yours is the referee's findings, in the way below.`, ""]
        : [
          `No stage text exists yet for this seat (${code(`yard/harness/stages/${input.id}.${seat.name}.md`)}): the acceptance run writes the stage texts. Until it does, the task is stage ${code(input.id)}'s row in the stage graph of ${code("docs/yard/harness/DESIGN.md")} (${stageOf(input.id).title}), done in the way below.`,
          "",
        ]),
    duty.does,
    ...(seat.lens ? ["", `Your lens: ${seat.lens}.`] : []),
    ...(HANDOFF_AGAIN.has(input.id) && !READS.has(seat.duty) && !TESTS.has(seat.duty)
      ? ["", `When your change adds, renames or drops a card, a relic, a foe or a place, write the art handoff again (${code(`pnpm art:handoff --game ${input.game}`)}, from the ${code("yard/")} folder) and name its change list in your report: the model painting the game reads that list.`]
      : []),
  ];
}

/**
 * Stages after the slice that may change a content key (gap 3 of harness unit HY): T7 writes the art handoff first, its
 * own text says so; each of these writes it again, so a fix's changes reach the model painting the game as a short list.
 */
const HANDOFF_AGAIN: ReadonlySet<string> = new Set(["A1", "A2", "A3", "A4"]);

function resultPart(input: BriefInput, seat: Seat): string[] {
  const duty = dutyOf(seat.duty);
  const fills = new Set(duty.fills ?? []);
  const lines = [
    `Write your report to ${code(reportOf(input, seat))}${seat.fanned ? ", with your name from your prompt's second line" : ""}. In it, in your notes and in your result, name a file from the lane's root (${code("yard/games/...")}) or the run folder (${code("run/...")}), never by a folder of this machine (the account's home folder or a temp folder): the run's record is public, and its commit refuses one. Then return the result your StructuredOutput tool asks for:`,
    "- `report`: that path, as written here (`run/...`).",
    "- `late_notes`: every row id in `run/late-notes.md`, each `taken` (and how) or `not mine` (and why), as the file stood at your last read.",
    duty.finds
      ? `- \`found\`: each defect or finding a fixer must take, with \`worst\` (higher is worse)${seat.duty === "referee" ? ', and `of`: "gate" when it fails the gate\'s own words (a fixer mends it in this round, and a second reader confirms it), "tuning" when it is data for a later stage, with that stage\'s id in `stage` (it is filed there as a late note when this stage ends), or "owner" for each reading of an owner row he should see before it is built (the next stop page asks it). Nothing you find is dropped: give every finding one of the three.' : ""}.`
      : "- `found`: an empty list; you hand nothing to a fixer.",
    "- `open`: what you leave open, worst first, one defect an item, each with two fields the runner reads instead of its words: `ask`, the id of every filed ask it waits on, and `band`, the id of the band check whose own fault it is; an empty list and an empty string for a defect of your own; both only for a band that cannot be read until the ask is answered, or a band that fails only on a fault of the harness's own reading, every ask to the harness, with `fault` naming each of the band's faults the item covers by its code, or its code and path (the stage then waits for the harness with no round spent only when every fault of the band is named; a fault no item names is the band round's).",
    "- `left`: what is not done, a line each.",
  ];
  if (fills.has("tests")) lines.push("- `tests`: each regression test you added, by path and name; each fails without its fix.");
  if (fills.has("units")) lines.push("- `units`: the split, each part with its name and its paths; no two share a path.");
  if (fills.has("claims")) lines.push("- `claims`: each claim, labelled measured, inferred or guess.");
  if (fills.has("probes_that_failed")) lines.push("- `probes_that_failed`: each probe that disproved an idea.");
  if (fills.has("redo")) lines.push("- `redo`: as your task says.");
  if (fills.has("step_back")) lines.push("- `step_back`: only when your task says to ask for one: the stage to go back to, and why.");
  if (fills.has("model_runs")) lines.push("- `model_runs`: the model runs you started.");
  lines.push("- `decisions`: each choice you made where the owner would have been asked: what, the alternative, the evidence, how to overrule it.");
  return lines;
}

/** The seat's own key, for its scratch folder: a fanned seat's name is on its prompt's second line. */
const keyOf = (input: BriefInput, seat: Seat, name = seat.fanned ? "<your name>" : seat.name) => ({ game: input.game, stage: input.id, round: input.round, part: input.part, seat: name });

/**
 * Where the seat's scratch goes (HM, 2026-12-10): a folder of its own, outside every checkout, keyed by game, stage,
 * round, part and seat (run/scratch.ts). The brief names the command that prints it, as it names the lane's: a tracked
 * file names no folder of this machine. Two games' outside-model drafts shared one session scratch folder once, and
 * one could read the other's exit file as its own.
 */
function scratchPart(input: BriefInput, seat: Seat): string[] {
  return [
    "## Your scratch folder",
    "",
    `Your scratch folder is your own, outside every checkout. In the \`yard/\` folder of the checkout you start in, ${code(scratchCommand(keyOf(input, seat)))} prints it, and makes it when it is not there${seat.fanned ? " (your name is on your prompt's second line)" : ""}. Every scratch file you write goes there and nowhere else: a working copy, a tool's or a command's output, a log, a check run's verdicts, another model's event, exit and last-message files. Never the session's scratch folder, the OS temp folder or a lane's tree: no other seat, of this game or another, writes in yours.`,
    "",
  ];
}

/** One seat's brief, whole. */
/**
 * What the screen takes from a gameplay stage after the mechanic in text whose work the client does not follow (the
 * probes, the pool, the tuning; LN381, 2026-12-14): a tuned or new card asks the graphics lane for its own picture and
 * animation, and a change to the core mechanic is a step back to the mechanic, which sends the slice round. Where the
 * pool holds the client's folder (graph.ts `clientDraws`: a client that draws its cards by hand), a card it adds is
 * drawn there too, since its gate reads every card's pages (ask A3-pool-draws, 2026-12-18).
 */
function screenPart(input: BriefInput): string[] {
  const g = stageOf(input.id);
  if (!g.lanes.includes("gameplay") || g.lanes.includes("graphics") || g.clientFollows === true || !needsOf(input.id).has("T4")) return [];
  const drawn = g.clientDraws === true ? clientHeld(input) : null;
  const client =
    drawn === null
      ? "and no change to the client"
      : `and, since this game's client draws its cards by hand in \`${drawn}/\`, which this stage holds, the card's own drawing there: a card the client does not draw yet is drawn with the shell's own parts (\`yard/packages/shell\`), so every card renders and every page says true things, as the landing is read for (\`page.every-card-renders\`, \`page.says-true\`); the rest of the client, and how its pages look, stay the screen stages'`;
  return [
    "## What the screen takes from this stage",
    "",
    `The screen draws this game's content as it stands. A card you tune or add needs only its own picture and animation: an ask to \`graphics\` in \`run/asks.jsonl\` (see Asks above), one a card, ${client}. A change to the core mechanic (the plan's promises, a module's members) is a step back to T3 in your result's \`stepBack\`, which sends the slice round: never an edit of the screen.`,
    "",
  ];
}

export function briefText(input: BriefInput, cast: Cast, seat: Seat): string {
  const g = stageOf(input.id);
  const head = fill(readFileSync(join(input.harness ?? HARNESS, "head.md"), "utf8"), {
    worker: `${homeRelative(input.worker)}/worker.md`,
    title: `${code(input.id)} ${g.title}: ${code(seat.name)}`,
    you: seat.fanned ? `a ${code(seat.role)} named on your prompt's second line, after \`as\`` : code(seat.name),
    role: seat.role,
    stage: input.id,
    stage_title: g.title,
    game: input.game,
    round: String(input.round),
    round_role: input.role,
    shape: input.shape,
    paths: pathsOf(seat, input.id, input.game, clientHeld(input)),
    commit_rule: dutyOf(seat.duty).commits ? " You commit a checkpoint at each unit's result, naming each path; never with a catch-all." : " Do not commit: the integrator or the stage's end does.",
    loop: g.lanes.length ? g.lanes.map((l) => LOOP(input.game)[l]).join(" ") : "This stage holds no lane.",
    lane: g.lanes[0] ?? "session",
    lane_name: laneName(g.lanes, input.game),
    where: `pnpm yard stage where ${input.id} --game ${input.game}`,
    notes: `run/${placeOf(input.id, input.round, input.part).notes(seat.fanned ? "<your name>" : seat.name)}`,
  });
  const late = readLateNotes(input.dir);
  const said = new Set<string>();
  const rows = ownerRows(input, said);
  const lines = briefLines(input, said);
  return [
    head.trimEnd(),
    "",
    ...scratchPart(input, seat),
    ...theGame(input),
    ...clientPart(input),
    ...screenPart(input),
    "## The owner's rows for this stage",
    "",
    ...(rows.length ? rows : ["No ledger row is bound to this stage by a check or an edge. The lines below still hold."]),
    "",
    "## Lines this stage carries",
    "",
    ...(lines.length ? lines : ["None."]),
    "",
    "## Landing",
    "",
    ...landing(input),
    "",
    "## Late notes at launch",
    "",
    late.length ? `${late.map((r) => code(r.id)).join(", ")} ${late.length === 1 ? "is" : "are"} in \`run/late-notes.md\` now. Read them, and every row added while you work.` : "`run/late-notes.md` holds no row yet. Read it anyway: a row can arrive while you work.",
    "A note adds work to the round and never narrows it: what it asks is done beside every finding, never instead of one.",
    "",
    ...asksToClose(input),
    ...followSection(input),
    ...backSection(input),
    "## Inputs",
    "",
    ...inputs(input, cast, seat),
    `- Your notes: ${code(`run/${placeOf(input.id, input.round, input.part).notes(seat.fanned ? "<your name>" : seat.name)}`)}, if it exists.`,
    "",
    "## Your task",
    "",
    ...task(input, seat),
    "",
    "## Your result",
    "",
    ...resultPart(input, seat),
    "",
  ].join("\n");
}

/** The briefs of one round, written to `runs/<game>/briefs/<stage>/r<round>/`; returns the folder and the launch
 * line's `agents`. Written whole each time: run twice with the same inputs, the files are the same bytes. */
export function writeBriefs(input: BriefInput): { readonly folder: string; readonly agents: ReturnType<typeof agentsOf>; readonly files: readonly string[] } {
  const cast = castOf(input.id, input.shape, input.role);
  const folder = join(input.dir, placeOf(input.id, input.round, input.part).briefs);
  mkdirSync(folder, { recursive: true });
  const files: string[] = [];
  for (const seat of seatsOf(input.shape, cast)) {
    const file = join(folder, `${seat.brief}.md`);
    writeFileSync(file, briefText(input, cast, seat));
    files.push(relative(input.dir, file));
    // The seat's scratch folder, made with its brief; a fanned seat's name is known only when it runs.
    if (input.repo !== undefined && !seat.fanned) makeSeatScratch(input.repo, keyOf(input, seat));
  }
  return { folder, agents: agentsOf(input.shape, cast), files };
}

/** The worker folder for a launch: looked up on this machine (worker.ts). */
export const launchWorker = (): string => workerFolder();

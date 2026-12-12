// `pnpm yard note --game <id> "<the row, one sentence>"`: appends an owner's or a maintainer's note to the run's
// late-notes file (DESIGN 1.4, step 5), where every running stage reads it before it finishes and every pending
// stage's brief carries it. The session has done the steps before: recorded the message outside git, restated it,
// split it into rows and marked each. A note reaches a running stage without a restart.
//
// A note that binds is a ledger row too, held by something that outlives the stage it is placed at (T1-ln12-rows,
// 2026-12-10). Before, `yard note` wrote late-notes.md alone, so a maintainer's note (the third game's LN12) had no row:
// once the stage it was placed at took it, nothing held it. Now a note given a mark is written to the ledger with the
// holder `--held` names; `--bind` writes or rebinds the row of a note already in the file, or of a part of one. A
// note written with no holder says that it has no row and how to give it one.
//
// Whose note it is has no default (harness unit HR-C): `--by owner` or `--by maintainer`, or nothing is written. It
// defaulted to the owner, so the merge's maintainer's notes in a report's command list (harness-HP.md: the beast's T3
// and T7 steps) were written as the owner's words. Refused, the command is printed back whole, with `--by maintainer`.
//
// A row is every game's lesson unless `--alone` says why it is this game's alone (BRIEF 5.27, row LN20). And the
// owner's words a maintainer files have no place but a row: `--by maintainer` with `--quote` must give `--mark` and
// `--held`, and its row is every game's; a maintainer's note that cites the owner with no `--quote` is refused. The
// third game's LN13 and LN14 carried the second game's scaling words into it as late notes alone, so no later game
// had them.
//
//   pnpm yard note --game <id> --by owner|maintainer [--quote "<the owner's words about the game>"]
//                  [--mark <mark> [--held "<holder>" [--carry <stage>,<stage>]]] [--binding kept|loose]
//                  [--alone "<why it is this game's alone>"] [--placed <stage, check or path>] [--id <row id>]
//                  "<the row, one sentence>"
//   pnpm yard note --game <id> --bind <row id> --held "<holder>" [--mark <mark>] [--carry <stage>,...]
//                  [--alone "<why>"] ["<the rule>"]
//                  the row of a late note (LN12), or of a part of one (LN12-licence, with its own rule), written to
//                  the ledger or rebound there
//   pnpm yard note --game <id> --place <row id>=<stage, check or path>   where intake or the sweep placed a row
//   pnpm yard note --game <id> --list                                    every row, and where it stands
//   pnpm yard note --game <id> --maintainers <row id> --why "<why>"      a note written as the owner's that is the
//                                                                        maintainer's: who wrote it changes, its words stay
//
// --held: check:<id> | brief:<line> | observation:<what> | judge:<who reads it> | edge:<from>><to> |
//         default:<path> | example:<what> | stop:<part> | pending:<unit> | then:<what> (harness/ledger/held.ts)
// --runs <dir>  the runs folder (default yard/runs)    --now <iso>  the clock    --json
// --ledger <rows.json>  --carry-file <carry.json>  another ledger and carry map (a test's)

import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { openHarness } from "../checks/registry.ts";
import { HELD_GRAMMAR, heldLine, parseHeld } from "../ledger/held.ts";
import { type Mark, MARKS } from "../ledger/schema.ts";
import { readJournal } from "../run/journal.ts";
import { type RunState, readState } from "../run/state.ts";
import { backHint } from "./back.ts";
import { appendLateNote, lateNotesFile, ledgerBeside, nextId, noteIsMaintainers, noteStates, placeLateNote, readLateNotes } from "../brief/late-notes.ts";
import { CARRY, briefHeld, readCarry } from "../intake/carry.ts";
import { bindRow, carryOf, filedAs, holderRefusal, ledgerRows, toldWhileWaiting } from "../intake/apply.ts";
import { bindingOf } from "../intake/rules.ts";

export const about = '--game <id> "<row>" | --place <id>=<where> | --list | apply: a late note for every running stage; apply is intake';

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

/** A note's words that cite the owner: the owner, his words, a section of BRIEF.md's record of them. */
const CITES_OWNER = /\bthe owner\b|\bowner's\b|\bBRIEF\s+\d|\bhe (said|asked|wants)\b/i;

/**
 * Why a note may not be written as asked, or null (BRIEF 5.27, row LN20). The owner's words a maintainer files have no
 * place but an every-game row: a late note alone reaches one game's running stages and no later game, which is how the
 * second game's scaling words reached the third (LN13, LN14) and no other. The owner's words reach one game alone only
 * through intake (`pnpm yard note apply`), which reads them with the message they came in and says why.
 */
export function maintainerRefusal(n: { readonly by: string; readonly quote: string | undefined; readonly rule: string; readonly mark: string | undefined; readonly held: string | undefined; readonly alone: string | undefined }): string | null {
  if (n.alone !== undefined && n.held === undefined) return "--alone gives a ledger row's reason: give --mark and --held too";
  if (n.by !== "maintainer") return null;
  const quoted = (n.quote ?? "").trim() !== "";
  if (quoted && (n.mark === undefined || n.held === undefined)) return "a maintainer's note that carries the owner's words is an every-game ledger row: give --mark and --held";
  if (quoted && n.alone !== undefined) return "the owner's words a maintainer files are every game's lesson; they reach one game alone only through intake (pnpm yard note apply), which reads the message they came in and says why";
  if (!quoted && CITES_OWNER.test(n.rule)) return "this note cites the owner: name the ledger row that holds his words by its id, or give his words with --quote, a --mark and --held, and it is written as an every-game row";
  return null;
}

/** Words that read as narrowing a round to what the note names: "Round 4 does one thing", "only", "nothing else". */
const NARROWING = /\b(?:does|do|is for) (?:only |just )?one thing\b|\bone thing (?:only|alone)\b|\bonly\b|\bnothing (?:else|more)\b|\bnarrow(?:s|ed)?\b|\bconfine[sd]?\b|\blimit(?:s|ed)? (?:the|this|its) (?:round|work)\b|\b(?:the )?(?:other|rest of the|remaining) findings (?:wait|are left|go)\b|\b(?:leaves?|left) (?:the )?(?:other|remaining) findings\b/i;

/**
 * The warning for a note placed at a round under way whose words read as narrowing it, or null (the third game's slice,
 * 2026-12-11: LN42 said round 4 "does one thing", and its fixer left about twenty findings "Not taken (LN42)" on the
 * stage's last look round). A note adds work to a round and never narrows it; the gate refuses an open item that gives a
 * note as its reason (run/state.ts `noteExcuses`), so a narrowing note costs a fix round and saves nothing.
 */
export function narrowingWarning(s: Pick<RunState, "stages">, row: { readonly id: string; readonly rule: string; readonly placed: string | null }): string | null {
  const said = NARROWING.exec(row.rule)?.[0];
  if (said === undefined || row.placed === null) return null;
  const running = row.placed.split(/[,\s]+/).filter((x) => x in s.stages && ["ready", "running", "gating"].includes(s.stages[x]!.status));
  if (running.length === 0) return null;
  const at = running.map((x) => `${x} round ${s.stages[x]!.round}`).join(" and ");
  return `${row.id} is placed at ${at}, which is under way, and reads as narrowing it ("${said}"). A note adds work to a round and never narrows it: its fixer still takes every finding, and an open item that gives a note as its reason fails the gate. To keep a finding for later, file what it waits on (an ask, a band) instead.`;
}

/**
 * Why a note with no `--by` is refused, with its command made whole: there is no default, since a maintainer's note
 * taken as the owner's reads as his words (a stop page's "you said", a send-back's warrant) and nothing says otherwise.
 */
export function byRefusal(argv: readonly string[]): string {
  const quoted = (a: string): string => (/^[\w@%+=:,./-]+$/.test(a) ? a : `"${a.replace(/(["\\$`])/g, "\\$1")}"`);
  const at = argv.indexOf("--game");
  const cut = at < 0 ? 0 : Math.min(argv.length, at + 2);
  const whole = ["pnpm", "yard", "note", ...argv.slice(0, cut), "--by", "maintainer", ...argv.slice(cut)].map(quoted).join(" ");
  return `say whose note this is with --by: --by maintainer for yours (a step for a stage, or with --mark and --held a row for every game), --by owner for his own words, which go through intake (pnpm yard note apply). There is no default: it was the owner, and the maintainer's notes of a report's commands were written as his words. Yours, made whole: ${whole}`;
}

export async function main(argv: readonly string[]): Promise<number> {
  if (argv[0] === "apply") return ((await import("../intake/cli.ts")) as { main(a: readonly string[]): Promise<number> }).main(argv.slice(1));
  const { values, positionals } = parseArgs({
    args: [...argv],
    allowPositionals: true,
    options: {
      game: { type: "string" },
      by: { type: "string" },
      quote: { type: "string" },
      mark: { type: "string" },
      binding: { type: "string" },
      placed: { type: "string" },
      id: { type: "string" },
      place: { type: "string" },
      maintainers: { type: "string" },
      why: { type: "string" },
      bind: { type: "string" },
      held: { type: "string" },
      carry: { type: "string" },
      alone: { type: "string" },
      ledger: { type: "string" },
      "carry-file": { type: "string" },
      list: { type: "boolean" },
      runs: { type: "string" },
      now: { type: "string" },
      json: { type: "boolean" },
    },
  });
  const usage = () => {
    console.error('usage: pnpm yard note --game <id> --by owner|maintainer [--quote "<words>"] [--mark <mark> --held "<holder>" [--carry <stages>]] [--binding kept|loose] [--alone "<why>"] [--placed <where>] "<the row>" | --bind <row id> --held "<holder>" [--mark <mark>] [--carry <stages>] [--alone "<why>"] ["<the rule>"] | --place <id>=<where> | --maintainers <id> --why "<why>" | --list');
    return 2;
  };
  const game = values.game;
  if (game === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(game)) return usage();
  const dir = join(resolve(values.runs ?? join(YARD, "runs")), game);
  if (!existsSync(join(dir, "run.json"))) {
    console.error(`yard note: no run at ${dir}; \`pnpm yard new\` starts one`);
    return 2;
  }
  const now = new Date(values.now ?? new Date().toISOString());
  if (Number.isNaN(now.getTime())) return usage();
  const at = now.toISOString();

  try {
    if (values.list) {
      const states = noteStates(dir, readJournal(dir));
      if (values.json) console.log(JSON.stringify(states));
      else if (states.length === 0) console.log("no late notes");
      else for (const n of states) console.log(`${n.row.id}\t${n.state}\t${n.row.rule}${n.taken.length ? `\ttaken by ${n.taken.join(", ")}` : ""}${n.waiting.length ? `\twaiting on ${n.waiting.join(", ")}` : ""}${n.row.placed ? `\tplaced at ${n.row.placed}` : ""}`);
      return 0;
    }
    if (values.maintainers !== undefined) {
      if (positionals.length > 0 || values.why === undefined) return usage();
      const r = noteIsMaintainers(dir, game, values.maintainers.trim(), values.why, at);
      console.log(r.changed ? `${r.row.id} is the maintainer's now: its words, time and place are as written` : `${r.row.id} is the maintainer's already; nothing was written`);
      return 0;
    }
    if (values.place !== undefined) {
      const m = /^([^=]+)=(.+)$/.exec(values.place);
      if (!m || positionals.length > 0) return usage();
      const row = placeLateNote(dir, game, m[1]!.trim(), m[2]!, at);
      console.log(`${row.id} placed at ${row.placed}`);
      return 0;
    }
    const harness = resolve(YARD, "harness");
    const places = { dir, ledger: resolve(values.ledger ?? join(harness, "ledger", "rows.json")), carry: resolve(values["carry-file"] ?? CARRY) };
    // A new note's id is one past every game's notes and the ledger beside the runs folder, or the one named (one
    // counter for every game, brief/late-notes.ts `nextId`).
    const counted = values.ledger !== undefined ? places.ledger : ledgerBeside(dir);
    const carry = values.carry === undefined ? undefined : values.carry.split(",").map((x) => x.trim()).filter(Boolean);
    const mark = values.mark as Mark | undefined;
    if (mark !== undefined && !(MARKS as readonly string[]).includes(mark)) {
      console.error(`yard note: '${mark}' is not a mark; the marks are ${MARKS.join(", ")}`);
      return 2;
    }
    const alone = values.alone?.trim();
    if (values.alone !== undefined && !alone) {
      console.error("yard note: --alone gives the reason the row is this game's alone; it is empty");
      return 2;
    }
    const bound = async (id: string, rule: string | undefined) => {
      const held = parseHeld(values.held ?? "");
      const { registry } = await openHarness(harness);
      const out = bindRow({ id, game, at, held, ...(mark ? { mark } : {}), ...(rule ? { rule } : {}), ...(carry ? { carry } : {}), ...(alone ? { alone } : {}) }, places, registry);
      if (values.json) console.log(JSON.stringify(out));
      else console.log(`${out.row.id} ${out.before === null ? "written to" : "rebound in"} the ledger: ${out.row.mark}, ${out.row.binding}, ${out.row.scope === "every-game" ? "every game's lesson" : `${out.row.scope} alone (${out.row.alone})`}; held by ${heldLine(out.row.holder)}${out.before === null ? "" : ` (was ${heldLine(out.before.holder)})`}${out.carry === null ? "" : `; carried by ${out.carry === "every" ? "every stage's brief" : out.carry.join(", ")}`}`);
    };
    if (values.bind !== undefined) {
      if (values.held === undefined) {
        console.error(`yard note: --bind needs --held "<holder>": ${HELD_GRAMMAR}`);
        return 2;
      }
      await bound(values.bind.trim(), positionals.join(" ").trim() || undefined);
      return 0;
    }
    const rule = positionals.join(" ").trim();
    if (!rule) return usage();
    if (values.by === undefined) {
      console.error(`yard note: ${byRefusal(argv)}; nothing was written`);
      return 2;
    }
    if (values.held !== undefined && mark === undefined) {
      console.error("yard note: --held binds a row, which needs its --mark");
      return 2;
    }
    if (values.by !== "owner" && values.by !== "maintainer") return usage();
    if (values.binding !== undefined && values.binding !== "kept" && values.binding !== "loose") return usage();
    const refusal = maintainerRefusal({ by: values.by, quote: values.quote, rule, mark, held: values.held, alone });
    if (refusal !== null) {
      console.error(`yard note: ${refusal}; nothing was written`);
      return 2;
    }
    // A holder that does not read, or that the ledger would not take, is refused before the note is written: a note
    // written and then refused reached running stages with no row, and the corrected command wrote it again.
    if (values.held !== undefined && mark !== undefined) {
      const holder = parseHeld(values.held);
      const id = values.id ?? nextId(dir, counted);
      const { registry } = await openHarness(harness);
      const row = { id, date: at.slice(0, 10), quote: values.quote ?? "", rule, mark, binding: bindingOf(mark), ...(alone ? { scope: `game:${game}` as const, alone } : { scope: "every-game" as const }), holder: toldWhileWaiting(holder, mark, rule, null), proposed: [] };
      const refused = holderRefusal(row, registry);
      if (refused !== null) {
        console.error(`yard note: ${refused}; nothing was written`);
        return 2;
      }
      // A note written again is the row it wrote: a second row told every later game's seats the rule twice.
      const filed = filedAs(ledgerRows(places.ledger), row);
      if (filed !== null) {
        console.log(`yard note: ${filed.id} holds this already, in the same words and rule; nothing was written`);
        return 0;
      }
      // A line told while the row waits is carried to the stages it bears on; with none named it is refused here, before
      // the note is written (BRIEF 5.27).
      try {
        if (briefHeld(row)) carryOf(row, carry, readCarry(places.carry), values.placed ?? null);
      } catch (e) {
        console.error(`yard note: ${(e as Error).message}; nothing was written`);
        return 2;
      }
    }
    // A late note written again to the same stage, in the same words, is the note already there: a second was read twice
    // by every running stage and carried twice by every pending brief (the HP check).
    const flat = (s: string | null | undefined): string => (s ?? "").replace(/\s+/g, " ").trim();
    const again = values.id === undefined ? readLateNotes(dir).find((n) => n.by === values.by && flat(n.rule) === flat(rule) && flat(n.quote) === flat(values.quote) && (n.mark ?? null) === (values.mark ?? null) && (n.placed ?? null) === (values.placed ?? null)) : undefined;
    if (again !== undefined) {
      if (!values.json) console.log(`yard note: ${again.id} is this note already, in the same words and placed the same; nothing was written`);
      if (values.held !== undefined) await bound(again.id, undefined);
      return 0;
    }
    const row = appendLateNote(
      dir,
      game,
      {
      ...(values.id ? { id: values.id } : {}),
      at,
      by: values.by,
      rule,
      quote: values.quote ?? null,
      mark: values.mark ?? null,
      binding: (values.binding as "kept" | "loose" | undefined) ?? null,
      placed: values.placed ?? null,
      },
      counted,
    );
    // The owner's kept row or complaint placed on a stage already done reaches nobody there: say so, and how the run goes back.
    const state = readState(dir);
    const back = row.by === "owner" ? backHint(state, game, [{ id: row.id, mark: row.mark, binding: row.binding, stages: row.placed === null ? [] : [row.placed] }]) : [];
    const narrows = narrowingWarning(state, row);
    if (narrows !== null) console.error(`yard note: warning: ${narrows}`);
    if (values.json && values.held === undefined) console.log(JSON.stringify({ ...row, back }));
    else if (!values.json) {
      console.log(`${row.id} appended to ${lateNotesFile(dir)}. Running stages read it before they finish and list it as taken or not mine; pending stages carry it in their briefs.`);
      for (const l of back) console.log(l);
    }
    if (values.held !== undefined) await bound(row.id, undefined);
    else if (!values.json) console.log(`${row.id} has no ledger row: nothing holds it once the stage it is placed at takes it. To hold it: pnpm yard note --game ${game} --bind ${row.id}${mark === undefined ? " --mark <mark>" : ""} --held "<holder>" (${HELD_GRAMMAR})`);
    return 0;
  } catch (e) {
    console.error(`yard note: ${e instanceof Error ? e.message : String(e)}`);
    return 2;
  }
}

// DESIGN 1.5's table as code: what a remark becomes once the judge has marked it. The binding and the holder follow
// from the mark; the judge never sets them. So no reading turns an example into a kept rule, a loose row never gets a
// gate, and a gate needs a kept row and one of the six kinds.
//
// A remark held by a check not built yet is told meanwhile: its rule is the line the briefs of the stages its reading
// names carry (`told`, schema.ts), in this game and every later one, until a check is bound to it (BRIEF 5.27).
//
// The "told by" words are hints for the judge, never the rule (1.5). The code uses one of them for one thing only: a
// kept remark whose own words carry a hedge gets the example's reading written beside it (`otherReading`), so the
// marks page lists it first and the owner settles it in one word. The judge's mark stands.

import { stageOf } from "../graph.ts";
import { HARNESS_UNIT, type Holder, type Mark, scopeFault } from "../ledger/schema.ts";
import type { Bound, GateKind, NewRow, Remark } from "./types.ts";

/** The words that tell each mark (1.5's middle column), given to the judge. A hint, never the rule. */
export const TOLD_BY: Readonly<Record<Mark, string>> = {
  example: '"maybe", "something like", "say", "I don\'t know", "I\'m spitballing", a number inside an illustration, a story beat, a hedged table',
  complaint: 'a named instance: "this was clipped", "there was one guy calling two dudes"',
  instruction: 'a flat sentence about what the game does: "I don\'t want a timer." "Every new monster needs a new skin."',
  guideline: 'the owner loosened it: "generally", "or something like that", "The rules are guidelines, they\'re not 100%."',
  "owner-number": 'an unhedged figure: "About one in four." "Default should be 3 to 4."',
  verdict: '"well-tuned", "I love the vibrancy"',
  philosophy: 'the owner says it is one: "as this is kind of the design philosophy"',
  direction: '"looser", "bolder", "less busy"',
  question: "a question",
};

/** Hedges inside a remark's own words. "About" is not one: "About one in four." is an owner number. */
const HEDGES: readonly RegExp[] = [/\bmaybe\b/i, /\bsomething like\b/i, /\bI don'?t know\b/i, /\bspitball/i, /\bor something\b/i, /\bgenerally\b/i, /\bguidelines?\b/i, /\bperhaps\b/i, /\bfrom memory\b/i, /(^|[,;] )say,/i];

export const hedgesIn = (words: string): string[] => HEDGES.flatMap((re) => re.exec(words)?.[0].replace(/^[,; ]+|,$/g, "") ?? []);

/** Marks whose binding the table fixes. A complaint's instance is fixed, so it is kept too. */
const BINDING: Readonly<Record<Mark, "kept" | "loose">> = {
  example: "loose",
  complaint: "kept",
  instruction: "kept",
  guideline: "loose",
  "owner-number": "kept",
  verdict: "kept",
  philosophy: "kept",
  direction: "kept",
  question: "loose",
};
export const bindingOf = (mark: Mark): "kept" | "loose" => BINDING[mark];

/**
 * A remark's scope (1.5): every game's, unless the judge says why it is this game's alone, and that reason goes on the
 * row. Design philosophy is every game's whatever the judge says. Before BRIEF 5.27 the mark decided (an example, a
 * complaint, an owner number and a verdict were always this game's, the rest unless the judge said otherwise), and the
 * first game's lessons reached no later game.
 */
function scopeOf(r: Remark, game: string): Pick<NewRow, "scope" | "alone"> {
  if (r.mark === "philosophy" || r.alone === null || r.alone.trim() === "") return { scope: "every-game" };
  return { scope: `game:${game}`, alone: r.alone.trim() };
}

const slug = (s: string): string => s.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") || "note";

/** The check group a stage's place gives: its lane's. */
function groupOf(stages: readonly string[]): string {
  const id = stages[0];
  const lane = id === undefined ? undefined : (() => { try { return stageOf(id).lanes[0]; } catch { return undefined; } })();
  return lane === "graphics" ? "screen" : lane === "words" ? "words" : "content";
}

const GATE_GROUP: Readonly<Record<GateKind, string>> = { 1: "content", 2: "engine", 3: "screen", 4: "content", 5: "content", 6: "harness" };

/** The example's brief line (L72's form): built first as given, and a later move heads the change list. */
export const EXAMPLE_LINE = "The owner's example is built first exactly as given, with a dated comment; its numbers may move on evidence with a cause table, and a move heads the change list.";
const EXAMPLE_SEEN = "changes.tsv rows on its paths, which head the change list";

/** Who reads a row a judge holds, by the stages that decide it: each stage's reading seats, as its last shape casts them. */
const READERS: Readonly<Record<string, string>> = {
  several: "referee",
  build: "verifier",
  "look-fix": "lookers",
  author: "fixer",
  play: "players",
  "art-batch": "art lookers",
  review: "reviewers",
  "tune-round": "mid-check",
  solo: "seat",
};

/** The seats that read a row, in words: "T2's referee, T6's referee and the session at T0". */
export function readersOf(stages: readonly string[]): string {
  const said = stages.flatMap((id) => {
    try {
      const g = stageOf(id);
      if (g.work.includes("session")) return [`the session at ${id}`];
      if (g.work.includes("page")) return [`the owner at ${id}'s stop`];
      const last = [...g.work].reverse().find((w) => w in READERS);
      return last === undefined ? [] : [`${id}'s ${READERS[last]}`];
    } catch {
      return [];
    }
  });
  const all = said.length === 0 ? ["the session"] : said;
  return all.length === 1 ? `${all[0]} reads its stage's result against it` : `${all.slice(0, -1).join(", ")} and ${all.at(-1)} read their stage's result against it, row by row`;
}

/** A row held by the seats of the stages that decide it, told to them meanwhile. */
const judged = (r: Remark): Holder => ({ kind: "none", proxy: `a judge, no check: ${readersOf(r.stages)}`, told: r.rule });

/** Marks whose row a brief carries (a brief line, or a line told until its check is built): all but a direction and a question. */
export const TELLS = (m: Mark): boolean => m !== "direction" && m !== "question";

/** Binds one remark. `date` is the message's day. */
export function bind(r: Remark, game: string, date: string): Bound {
  const binding = BINDING[r.mark];
  const name = slug(r.name);
  const unit = r.stages[0] ?? "T0";
  // A check is written by the harness, never by the game's stage the remark bears on (T1-census-holders, 2026-12-10):
  // a row waiting on a check waits on the harness, which intake asks (apply.ts fileCheckAsks).
  // Told meanwhile (BRIEF 5.27): the lesson's sentence, carried to the briefs of the stages the reading names, so the next
  // game hears it at once and not once the check is built (the HN check, 2026-12-10).
  const pending = (then: string): Holder => ({ kind: "pending", unit: then.startsWith("check:") ? HARNESS_UNIT : unit, then, told: r.rule });
  let holder: Holder;
  let held: string;
  let carry: readonly string[] | null = null;
  const fixes: string[] = [];
  switch (r.mark) {
    case "example":
      holder = { kind: "brief", line: EXAMPLE_LINE, observation: EXAMPLE_SEEN };
      held = "built first as given, with a dated comment; no check";
      carry = r.stages;
      break;
    case "complaint":
      // The instance is fixed. A census of the class is printed and kept on the page; a standing gate only when the
      // class is mechanical with no fair exception (a clipped control, a resize that blanks the screen).
      fixes.push(...(r.instances.length ? r.instances : [r.rule]).map((i) => `Fix the instance the owner named: ${i}`));
      if (r.gate !== null && r.gate !== 5) {
        holder = pending(`check:gate:${GATE_GROUP[r.gate]}.${name}`);
        held = "the instance fixed; a gate on the class";
      } else {
        holder = pending(`check:advisory:${groupOf(r.stages)}.${name}-census`);
        held = "the instance fixed; a census of the class, printed and kept on the page; no gate";
      }
      break;
    case "instruction":
      if (r.gate !== null) {
        holder = pending(`check:gate:${GATE_GROUP[r.gate]}.${name}`);
        held = `a gate (${r.gate}: ${GATE_KIND_WORDS[r.gate]})`;
      } else {
        // A row no measure reads (its theme, story or look; the session's own work) is held as it is made by the seats
        // of the stages that decide it, and told to them (harness unit HW, HW-intake): bound to a census check that no
        // unit would write, the fourth and sixth games' theme rows waited on the harness, seventeen asks.
        holder = judged(r);
        held = `a judge, no check: ${readersOf(r.stages)}`;
      }
      break;
    case "guideline":
      holder = judged(r);
      held = `a judge, no check: ${readersOf(r.stages)}`;
      break;
    case "owner-number":
      holder = pending("check:gate:content.owner-numbers");
      held = "pinned by a test, with a dated comment";
      break;
    case "verdict":
      // A verdict is asked again at each stop, its default "it still is" (stop/read.ts verdictQuestions), as the second
      // game's LN135 is; a band anchored on a pitch's rating or an owner's acceptance is no check any unit writes.
      holder = { kind: "stop", part: "Questions" };
      held = "asked again at each stop: is it still so";
      break;
    case "philosophy":
      holder = pending(`check:band:design.${name}`);
      held = "a band whose line is set from controls, every game";
      break;
    case "direction":
      holder = { kind: "default", path: "harness/cmd/direction.ts", example: "the asked step and one beyond, both served" };
      held = "two variants: the asked step and one beyond";
      break;
    case "question":
      holder = { kind: "stop", part: "Questions" };
      held = "an answer";
      break;
  }
  const flags: string[] = [];
  const hedges = hedgesIn(r.quote);
  if (binding === "kept" && hedges.length > 0)
    flags.push(`Or an example: "${hedges.join('", "')}" is in the words. Read so, it is loose, built first as given, with no check.`);
  if (holder.kind === "pending" || holder.kind === "none") carry = r.stages;
  return {
    row: {
      date,
      quote: r.quote,
      rule: r.rule,
      mark: r.mark,
      binding,
      ...scopeOf(r, game),
      holder,
      proposed: [],
      ...(flags.length ? { otherReading: flags.join(" ") } : {}),
    },
    remark: r,
    carry,
    held,
    fixes,
    flags,
  };
}

const GATE_KIND_WORDS: Readonly<Record<GateKind, string>> = {
  1: "the game does what its text and plan say",
  2: "an input leaves state as expected",
  3: "every control and state at every size",
  4: "the content is whole",
  5: "an unhedged owner number",
  6: "machine hygiene",
};

/** Whether a new row's holder will be a gate. A bound check's class is the registry's; `yard ledger check` reads it. */
export const isGate = (h: Holder): boolean => h.kind === "pending" && h.then.startsWith("check:gate:");

/**
 * What 1.5 forbids, read over bound rows. Empty for anything `bind` makes; a test holds that, and `apply` refuses rows
 * that break it whoever wrote them.
 */
export function forbidden(row: Pick<Bound["row"], "mark" | "binding" | "holder" | "scope" | "alone">): string[] {
  const out: string[] = [];
  const scoped = row.mark === "philosophy" ? null : scopeFault(row);
  if (scoped !== null) out.push(scoped);
  if (row.binding === "loose" && isGate(row.holder)) out.push("a loose row never gets a gate");
  if (row.mark === "example" && row.binding === "kept") out.push("an example is never kept");
  if (row.mark === "example" && row.holder.kind !== "brief") out.push("an example has no check: it is built first as given");
  if (row.mark === "guideline" && isGate(row.holder)) out.push("a guideline is a census and nothing else");
  if (row.mark === "philosophy" && row.scope !== "every-game") out.push("design philosophy belongs to every game");
  return out;
}

// The lines the story's plan holds that the game does not show yet (docs/yard/noir/story-v3/STORY.md): the seams, the
// calls, the day passages, Acts 2 and 3 as planned, the ritual's names and the office's words. Each is keyed by the
// plan's section and its slot there, and marked planned. A plan line the game already shows (the same words, or words
// a built string holds) is left out: it is on the list once, as built.
//
// The plan is prose, so this reads it by its own shapes: a table's line column, a blockquote's "Label: line", a
// quoted line after a label, and an italic name in the sections that name new steps and intents.

import { readFileSync } from "node:fs";
import type { Pictures } from "./pictures.ts";
import type { Kind, Row, Rows } from "./rows.ts";
import { PHASE } from "./rows.ts";
import { asMade, oldOf } from "./table.ts";

type Planned = { slot: string; text: string; who: string | null; kind: Kind; when: string; picture: string | null; act: 1 | 2 | 3 | 4 | null; phase: number };

/** Words compared without case, quotes or stops: "'Keep it,'" and "“Keep it”" are one line. */
export const norm = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”"]/g, "")
    .replace(/(^|\s)'|'(\s|$)/g, " ")
    .replace(/[^\p{L}\p{N}' ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

/** A section of the plan: its number, title and lines. */
type Section = { readonly id: string; readonly title: string; readonly lines: readonly { readonly n: number; readonly text: string }[] };

function sections(md: string): Section[] {
  const out: Section[] = [];
  let cur: { id: string; title: string; lines: { n: number; text: string }[] } | null = null;
  md.split("\n").forEach((text, i) => {
    const h = /^(#{2,3}) (\d+(?:\.\d+)?)\.? (.*)$/.exec(text);
    if (h !== null) {
      cur = { id: h[2]!, title: h[3]!, lines: [] };
      out.push(cur);
      return;
    }
    if (/^#{1,2} /.test(text)) cur = null;
    else if (cur !== null) cur.lines.push({ n: i + 1, text });
  });
  return out;
}

const cells = (line: string): string[] => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());

/** A cell's line with the plan's notes taken off: "(kept)", "(as built)", a word count, and the outer quotes. */
const clean = (s: string): string =>
  s
    .replace(/\s*\((?:kept|as built[^)]*|\d+[^)]*words?[^)]*|\d+(?:, \d+ with [^)]*)?)\)\s*/g, " ")
    .replace(/\*\*/g, "")
    .trim()
    .replace(/^"(.*)"$/, "$1")
    .trim();

/** A line as it may name its speakers: `Clerk: "Plaintiff's name?" Dot: "Dorothy Pruitt. Spell it right."`. */
function spoken(s: string): { who: string | null; text: string }[] {
  const parts = [...s.matchAll(/(?:^|\s)([A-Z][\w.' ]{0,30}?):\s*"([^"]+)"/g)];
  if (parts.length > 0 && parts.map((m) => m[0]).join("").replace(/\s/g, "").length >= s.replace(/\s/g, "").length - 2) return parts.map((m) => ({ who: m[1]!.trim(), text: m[2]! }));
  return [{ who: null, text: s }];
}

/** Every "quoted line" in a line of prose, with the speaker the words before it name, if any. */
function quotes(line: string): { who: string | null; text: string; label: string; before: string }[] {
  const out: { who: string | null; text: string; label: string; before: string }[] = [];
  const re = /"([^"]+)"/g;
  let m: RegExpExecArray | null;
  let last = 0;
  while ((m = re.exec(line)) !== null) {
    const before = line.slice(last, m.index);
    last = m.index + m[0].length;
    const who = /(Hale|Dot|Gorski|Dunne|The Ragman|Augie|Ashworth|Strand|Clerk|Ida|Tuesday|Rosa|Nell|Doc|Stanley|Graves|Sal|Big Sal)(?:[^".]{0,40})?:\s*$/.exec(before)?.[1] ?? (/\b(Hale|Dot|Gorski|Dunne|Augie|Ashworth)\b[^".]{0,20}\bsays\s*$/.exec(before)?.[1] ?? null);
    const label = /\*\*([^*]+?)[.:]?\*\*/.exec(line)?.[1] ?? /^\s*[-\d.>]*\s*([^:"]{2,60}?):/.exec(line)?.[1]?.trim() ?? "";
    out.push({ who, text: m[1]!, label, before });
  }
  return out;
}

/** A case as the plan's tables name it, cut to its name: "Night Court (cold open)" and "The Ragman's Loft: the Roofs" read "night court" and "the ragman's loft". */
const caseName = (cell: string): string =>
  cell
    .replace(/\*/g, "")
    .split(/[(:,]/)[0]!
    .trim()
    .toLowerCase();

/** The act of each case the plan's tables 6.1 to 6.3 list, by its name. */
function caseActs(secs: readonly Section[]): ReadonlyMap<string, 1 | 2 | 3> {
  const out = new Map<string, 1 | 2 | 3>();
  for (const sec of secs) {
    const act = ({ "6.1": 1, "6.2": 2, "6.3": 3 } as const)[sec.id as "6.1" | "6.2" | "6.3"];
    if (act === undefined) continue;
    for (const { text } of sec.lines) {
      if (!text.startsWith("|")) continue;
      const first = cells(text)[0] ?? "";
      if (first === "" || /^-+$/.test(first) || first === "Case") continue;
      out.set(caseName(first), act);
    }
  }
  return out;
}

/** The act and phase a plan section's lines belong to, and when a player would see them. */
function placeOf(id: string, slot: string, acts: ReadonlyMap<string, 1 | 2 | 3>): { act: 1 | 2 | 3 | 4 | null; phase: number; when: string } {
  const phaseOf = (n: 1 | 2 | 3 | 4 | null) => (n === 1 ? PHASE.act1 : n === 2 ? PHASE.act2 : n === 3 ? PHASE.act3 : PHASE.names);
  // The case tables: 6.1 to 6.3 are one act each; 6.5's rows name a case of any act.
  if (/^6\.[1235]$/.test(id)) {
    const n = acts.get(caseName(slot)) ?? null;
    return { act: n, phase: phaseOf(n), when: n === null ? "as the plan places it" : `Act ${n}, as the plan places it` };
  }
  const actIn = /Act ([123])|\b([123]), day|^([123])\b/.exec(slot);
  const a = actIn === null ? null : (Number(actIn[1] ?? actIn[2] ?? actIn[3]) as 1 | 2 | 3);
  if (id === "7.1") return { act: 1, phase: PHASE.opening, when: "every run (the panels once a profile)" };
  if (id === "7.2") return /Closing/.test(slot) ? { act: 1, phase: PHASE.seam12, when: "every run that wins Act 1" } : { act: 2, phase: PHASE.seam12, when: "every run that reaches Act 2" };
  if (id === "7.3") return /Closing/.test(slot) ? { act: 2, phase: PHASE.seam23, when: "every run that wins Act 2" } : { act: 3, phase: PHASE.seam23, when: "every run that reaches Act 3" };
  if (id === "7.4") return { act: 3, phase: PHASE.ending, when: "every won run" };
  if (id === "7.5") return { act: null, phase: PHASE.over, when: "after a loss, as the plan's table says" };
  if (id === "5.1") return { act: 1, phase: PHASE.act1, when: "Act 1, as the plan places it" };
  if (id === "5.2" || id === "9") return { act: 2, phase: PHASE.act2, when: "Act 2, as the plan places it" };
  if (id === "5.3" || id.startsWith("8")) return { act: 3, phase: PHASE.act3, when: "Act 3, as the plan places it" };
  return { act: a, phase: phaseOf(a), when: a === null ? "as the plan places it" : `Act ${a}, as the plan places it` };
}

/** An italic name, not a bold one, and not a flag: `*Read the names*`. */
const ITALIC = /(?<!\*)\*([A-Z][^*_]+)\*(?!\*)/g;

/** The kind a quoted line of prose is, from the words before it and its label. */
function proseKind(id: string, label: string, q: { who: string | null; text: string; before: string }): Kind {
  // The words before the quote with the plan's bold and italic marks taken off, the flags' names kept apart.
  const before = q.before.replace(/\*\*/g, "");
  // Section 9's tooltip is a trait's (a status chip's), which is rules text.
  if (id === "9" && /tooltip reads\s*$/.test(before)) return "rules";
  if (/(\bmeans|\*[a-z_]+\*\s*:)\s*$/.test(before) || /tooltip reads\s*$/.test(before)) return "tooltip";
  if (/(passage|telephone|toe tag|handbill)[^"]{0,60}:\s*$/i.test(before) || /^Arrives/.test(label)) return "office passage";
  if (/\bcall\b[^"]{0,40}:\s*$/i.test(before)) return "act call";
  if (id.startsWith("8")) return /tooltip/.test(before) ? "tooltip" : "label";
  if (q.who !== null || /fills:\s*$/.test(before)) return "case line";
  if (/Opening|opening/.test(label) || /opening[^"]*:?\s*$/.test(before)) return "case opening";
  if (/Close|close/.test(label)) return "case close";
  return "case line";
}

/** The plan's lines, in the plan's order. */
function planned(md: string, pics: Pictures): Planned[] {
  const out: Planned[] = [];
  const secs = sections(md);
  const acts = caseActs(secs);
  const add = (sec: Section, slot: string, raw: string, kind: Kind, opts: { who?: string | null; picture?: string | null } = {}) => {
    // "(as built)" marks a line the plan keeps as the game has it: the game's own row stands for it.
    if (/\(as built/.test(raw)) return;
    for (const p of spoken(clean(raw))) {
      const text = p.text.trim();
      if (text === "" || /^(none|as built|as v2|v2|kept|\(none\))$/i.test(text) || !/\p{L}/u.test(text)) continue;
      const place = placeOf(sec.id, slot, acts);
      out.push({ slot: `STORY.md §${sec.id} [${slot}]`, text, who: p.who ?? (opts.who !== undefined ? opts.who : "Augie (narration)"), kind, when: place.when, picture: opts.picture ?? null, act: place.act, phase: place.phase });
    }
  };

  for (const sec of secs) {
    const id = sec.id;
    // Tables: the cutscenes (7.x), the case lines (6.5), the days off, the calendar and the day passages (10.x).
    let header: string[] | null = null;
    let table = "";
    let caseCell = "";
    for (const { text } of sec.lines) {
      const bold = /^\*\*([^*]+?)[.:]?\*\*/.exec(text);
      if (bold !== null && !text.startsWith("|")) table = bold[1]!.replace(/:.*$/, "");
      if (!text.startsWith("|")) {
        header = null;
        // An act card in a seam: "**The act card:** ACT TWO · BLACK WATER (4 words)."
        const card = /^\*\*The act card:\*\* (ACT [A-Z]+ · [A-Z ]+?) \(/.exec(text);
        if (card !== null) add(sec, "the act card", card[1]!, "act card", { who: null });
        continue;
      }
      const c = cells(text);
      if (c.every((x) => /^-+$/.test(x))) continue;
      if (header === null) {
        header = c;
        continue;
      }
      const col = (name: RegExp) => header!.findIndex((h) => name.test(h));
      if (id.startsWith("7")) {
        const lineCol = col(/^Line$/);
        if (lineCol === -1) continue;
        const pic = /`(panel\.[\w.]+)`/.exec(c[1] ?? "")?.[1];
        const label = id === "7.5" ? (c[0] ?? "").replace(/\*/g, "") : `${table || sec.title}, ${c[0] === "" ? "black" : `panel ${c[0]}`}`;
        if (/^\*\*/.test(c[lineCol] ?? "")) continue;
        add(sec, label, c[lineCol] ?? "", id === "7.4" ? "ending" : id === "7.5" ? "room 9" : id === "7.1" ? (c[0] === "" ? "black line" : "intro panel") : "seam panel", { picture: pic === undefined ? null : pics.of(pic), ...(id === "7.5" ? { who: "Lt. Strand" } : {}) });
      } else if (id === "6.5") {
        if (c[0] !== "") caseCell = c[0]!;
        const where = c[1] ?? "";
        const text2 = c[2] ?? "";
        if (/lead text|hook|case card's list/.test(where)) continue;
        const kind: Kind = /opening/.test(where) ? "case opening" : /close|add/.test(where) ? "case close" : /what/.test(where) ? "channel passage" : "case line";
        add(sec, `${caseCell}, ${where}`, text2.replace(/\(kept\)/, ""), kind);
      } else if (id === "10.1") {
        for (const [i, h] of header.entries()) if (/Rest|Study/.test(h)) add(sec, `Act ${c[0]}, ${h}`, c[i] ?? "", "day off");
      } else if (id === "10.2") {
        if (col(/Passage/) !== -1) add(sec, `${c[0]}, ${c[1]}`, c[col(/Passage/)] ?? "", "office passage", { who: null });
        else for (const [i, h] of header.entries()) if (/Day/.test(h)) for (const q of quotes(c[i] ?? "")) add(sec, `Act ${c[0]}, ${h}, ${/\*([\w]+)\*/.exec(c[i] ?? "")?.[1] ?? ""}`, q.text, "tooltip", { who: null });
      } else if (id === "10.4") {
        const cap = col(/Caption/);
        const tip = col(/tooltip/);
        if (cap !== -1) add(sec, `Act ${c[0]}, the office's caption`, c[cap] ?? "", "office caption");
        if (tip !== -1) {
          const t = (c[tip] ?? "").replace(/^\*[^*]+\*:\s*/, "");
          add(sec, `Act ${c[0]}, the blotter's tooltip`, t, "tooltip", { who: /Keep it/.test(t) ? "Ida" : "Augie" });
        }
      } else if (id === "10.3") {
        const o = col(/Optional/);
        if (o !== -1) for (const m of (c[o] ?? "").matchAll(ITALIC)) add(sec, `Act ${c[0]}, optional step`, m[1]!, "step name", { who: null });
      } else if (id === "8.1") {
        for (const m of text.matchAll(ITALIC)) add(sec, `the mirror, ${(c[0] ?? "").replace(/\*/g, "")}`, m[1]!, /becomes|Long Night|Dark|Calls/.test(c[3] ?? "") && (c[3] ?? "").includes(m[1]!) ? "intent name" : "step name", { who: null });
      } else if (id === "8.4") {
        for (const m of text.matchAll(ITALIC)) add(sec, "behind the glass, his pattern", m[1]!, "intent name", { who: null });
      } else if (id === "5.1") {
        const o = col(/Opening/);
        if (o !== -1) add(sec, `the Ragman's Loft, ${c[0]}, opening`, c[o] ?? "", "case opening");
      }
    }

    // Prose: blockquotes ("> Cracked (36): ..."), and quoted lines after a label, in the acts, the ritual, the water,
    // the office and the seams' calls.
    // The case tables (6.1 to 6.3) quote a planned opening or close in what a case reveals.
    if (/^6\.[123]$/.test(id))
      for (const { text } of sec.lines) {
        if (!text.startsWith("|")) continue;
        const c = cells(text);
        for (const q of quotes(text)) if (q.text.split(/\s+/).length >= 6) add(sec, `${(c[0] ?? "").replace(/\*/g, "")}, what it reveals`, q.text, /opening/.test(q.before) ? "case opening" : "case close", { who: q.who });
      }
    if (!/^(5\.[123]|7\.[23]|8\.[24]|9|10\.[24])$/.test(id)) continue;
    for (const { text } of sec.lines) {
      if (text.startsWith("|")) continue;
      const bq = /^>\s*([^:(]+?)(?:\s*\([^)]*\))?:\s*(.+)$/.exec(text);
      if (bq !== null) {
        add(sec, bq[1]!.trim(), bq[2]!.replace(/^With \*[\w]+\*, both add:\s*/, ""), /Cracked|Passed|add/.test(bq[1]!) ? "case close" : "case line");
        continue;
      }
      const ctx = /\*\*([^*]+?)\*\*/.exec(text)?.[1]?.replace(/[.:]$/, "") ?? "";
      for (const q of quotes(text)) {
        if (q.text.split(/\s+/).length < 2 && !/^[A-Z]/.test(q.text)) continue;
        const label = [ctx, q.label].filter((x, i, a) => x !== "" && a.indexOf(x) === i).join(", ") || q.before.trim().replace(/[:"]+$/, "").slice(-60) || "prose";
        add(sec, label, q.text, proseKind(id, label, q), { who: q.who });
      }
      // New step and intent names in the acts and the water ("*Down the cage*: 3 of key").
      // A name just after "chip," is a trait's, a status chip like Diving Dress, which is rules text.
      if (/^(5\.[23]|9)$/.test(id))
        for (const m of text.matchAll(/(?<!\*)\*([A-Z][^*_]{2,40})\*(?!\*)(?=[:,.]| \(| becomes| is| and|, )/g))
          add(sec, `${ctx || "names"}`, m[1]!, /\bchip,\s*$/.test(text.slice(0, m.index)) ? "rules" : /Gavel|Sluice|Harrow|Shove|Stand Between|Black Water|water rises/.test(m[1]!) ? "intent name" : "step name", { who: null });
    }
  }
  return out;
}

/** Pushes the plan's lines that the game does not show yet: the game as the table was made from it, so a built string
 *  apply.ts rewrote is read by its old text and the plan's rows do not change when the table is applied. A string that
 *  shows neither (a branch wrote another line at its key: yard-story built the plan's day-off lines over the ones the
 *  table cut) is read as it stands. */
export function walkPlan(rows: Rows, storyMd: string, pics: Pictures, names: readonly Row[] = []): void {
  const keys = new Set(rows.all.map((r) => r.key));
  const built = [
    ...rows.all.filter((r: Row) => r.status === "built").map((r) => norm(asMade(r.key, r.text))),
    // The names (enemies, their moves, people, flags, and the rules text a trait carries), walked after the plan, read
    // first by census.ts: a plan line built as a name is left out as any other built line is (Her Mark 4b: Hale's and the
    // Divers' moves, the traits' words). Before, a built name stayed planned.
    ...names.filter((r) => r.status === "built" || r.status === "rules").map((r) => norm(asMade(r.key, r.text))),
    // A string of the story or a case that apply.ts took out (the table cut it) still holds the plan line it held. The
    // names are walked after the plan, so only these keys are known missing here.
    ...[...oldOf].filter(([k]) => /^(noirStory|leadHooks|content\.(cases|leads|acts))[.[]/.test(k) && !keys.has(k)).map(([, o]) => norm(o)),
  ];
  const builtSet = new Set(built);
  const shown = (t: string): boolean => {
    const n = norm(t);
    if (builtSet.has(n)) return true;
    // A longer line: built when a built string holds it whole.
    return n.split(" ").length >= 4 && built.some((b) => b.includes(n));
  };
  const seen = new Set<string>();
  const slots = new Map<string, number>();
  const all = planned(readFileSync(storyMd, "utf8"), pics);
  const norms = all.map((p) => norm(p.text));
  // A quoted piece of a longer planned line (the plan quoting itself) is that line's, not one of its own.
  const part = (n: string): boolean => n.split(" ").length >= 2 && norms.some((o) => o !== n && o.length > n.length && o.includes(n));
  for (const p of all) {
    const n = norm(p.text);
    if (n === "" || seen.has(n) || shown(p.text) || part(n)) continue;
    seen.add(n);
    const k = slots.get(p.slot) ?? 0;
    slots.set(p.slot, k + 1);
    rows.push({ key: `plan:${p.slot}${k === 0 ? "" : ` #${k + 1}`}`, text: p.text, kind: p.kind, screen: screenOf(p.kind), who: p.who, when: p.when, picture: p.picture, status: "planned", act: p.act }, p.phase);
  }
}

function screenOf(kind: Kind): string {
  switch (kind) {
    case "seam panel":
      return "a cutscene between acts, a painted panel with its line";
    case "ending":
      return "the ending's panels";
    case "act card":
      return "the act card";
    case "act call":
      return "the office, the act's first passage";
    case "office passage":
      return "the office, a passage";
    case "office caption":
      return "the office's caption";
    case "day off":
      return "the close scene after a day off";
    case "case opening":
      return "the case card, its opening";
    case "case close":
      return "the close scene after the rewards";
    case "case line":
      return "the fight, a speech bubble";
    case "step name":
      return "the fight, the case band";
    case "intent name":
      return "the fight, an intent";
    case "room 9":
      return "Room 9, after a loss";
    case "tooltip":
      return "a tooltip";
    default:
      return kind;
  }
}

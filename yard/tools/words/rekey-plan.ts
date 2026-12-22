// The re-key step's plan (BUILD-WORDS.md W1, "Re-keying"): which of the table's entries follow their strings to the
// keys they now stand at, and what a person must settle. Pure: the census's rows and the sections' entries in, a plan
// out; rekey.ts reads the files, prints the plan and writes it through the section files.
//
// A built entry whose key shows neither its old text nor its new follows its string when that text stands at exactly
// one other key of its scope (a client key's file; a content key's object: its case, lead, act or list) that no settled
// entry holds, and no settled entry in that scope shows the same text worded otherwise (which string is which would be a
// guess). Entries with the same old and new texts whose strings stand at as many keys pair in the keys' order, since any
// pairing gives the same table. A plan line the story team built (`plan:` keys), or a new string a unit set in code (`new:` keys), takes the
// one built key that shows its text exactly: within its case when the plan's slot names one, else within its section's
// act. An entry lands on a key another entry holds only when that entry moves too, or is a cut whose string is in the
// game no more (it is retired: another string now stands at its key). Everything else is listed with what stands there,
// and so are two guesses text alone would make (check A2): a settled entry whose words a string no entry holds also
// shows in its scope (a copy set on its line), and a plan line still planned while a built string of its scope reads
// within a word or two of it (built in other words).
//
// Before any of that, git's diff (git-lines.ts): a client key's entry that was settled when the table was last current
// goes where git's diff of its file takes its line, when the string there shows its text. Git sees which of two like
// lines is the old one and which a copy, where text alone cannot; a line git counts as changed falls to the rules above.

import type { Row } from "./rows.ts";
import type { SectionEntry, SectionName } from "./section-file.ts";

export type Placed = SectionEntry & { readonly section: SectionName };

/** How an entry follows its string: a built string at a new key (by git's diff of its file, or by its text), a plan
 *  line built, a new string set in code, or a person's answer to an earlier listing. */
export type How = "git" | "moved" | "plan" | "new" | "answer";
export type Rename = { readonly section: SectionName; readonly from: string; readonly to: string; readonly how: How; readonly text: string };
/** A cut whose string is gone from the game, retired because another entry's string now stands at its key. */
export type Retire = { readonly section: SectionName; readonly key: string; readonly old: string | null; readonly by: string };
/** An entry for a person: why the tool did not move it, and what its key shows now (null: no such key). */
export type Listed = { readonly section: SectionName; readonly key: string; readonly old: string | null; readonly new: string | null; readonly why: string; readonly now: string | null };

export type Plan = {
  readonly renames: readonly Rename[];
  readonly retired: readonly Retire[];
  readonly listed: readonly Listed[];
  /** Rows no entry holds once the plan is written (rules text aside): strings the table lacks, for a section's writer. */
  readonly unheld: readonly Row[];
  readonly counts: {
    /** Entries whose key shows their old or new text, or whose plan line is still planned. */
    readonly settled: number;
    /** Cuts whose key is gone and whose string stands nowhere: done. */
    readonly gone: number;
    /** `new:` strings no built key shows yet. */
    readonly newWaiting: number;
  };
};

/** Rules and glossary text: in no section, so never a key an entry follows to. */
const UNWRITTEN = new Set(["rules", "glossary"]);
const CLIENT = /^(yard\/.+?):\d+(?::\d+)?$/;
/** Lists whose index is a position, not a thing: a line that moves along them stays in the list's scope. */
const LIST = /^(noirStory\.intro|wiki\.[^[]+)\[/;

/**
 * Where a key's string may move to and still be its string: a client key's file; a content key's object (the first
 * bracket names the case, lead, act, district or channel), or its list for the intro's panels and the wiki's lists; a
 * field with no bracket, its parent.
 */
export function scopeOf(key: string): string {
  const client = CLIENT.exec(key);
  if (client !== null) return client[1]!;
  if (/^(plan|new):/.test(key)) return key;
  const list = LIST.exec(key);
  if (list !== null) return list[1]!;
  const object = /^[^[]*\[[^\]]*\]/.exec(key);
  if (object !== null) return object[0];
  return key.includes(".") ? key.slice(0, key.lastIndexOf(".")) : key;
}

/** Words compared without case, quotes or stops, as plan.ts compares a plan line with the game's strings. */
const norm = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”"]/g, "")
    .replace(/(^|\s)'|'(\s|$)/g, " ")
    .replace(/[^\p{L}\p{N}' ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Two lines a word or two apart, as norm() reads them: a word changed, added or dropped, one per five words of the
 * longer, and at least one. Lines under four words are never near (too many short strings differ by one word).
 */
export function nearWords(a: string, b: string): boolean {
  const x = norm(a).split(" ");
  const y = norm(b).split(" ");
  const n = Math.max(x.length, y.length);
  if (Math.min(x.length, y.length) < 4) return false;
  const most = Math.max(1, Math.floor(n / 5));
  if (Math.abs(x.length - y.length) > most) return false;
  // Word-level edit distance, one row at a time.
  let prev = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) {
    const cur = [i];
    for (let j = 1; j <= y.length; j++) cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (x[i - 1] === y[j - 1] ? 0 : 1));
    prev = cur;
  }
  const d = prev[y.length]!;
  return d > 0 && d <= most;
}

const caseOfKey = (key: string): string | null => /^(?:content|noirStory)\.cases\[([^\]]+)\]/.exec(key)?.[1] ?? null;
/** A plan slot's case name, as plan.ts cuts a case cell: "Night Court (cold open), opening" reads "night court". */
const caseNameOf = (slot: string): string => slot.replace(/\*/g, "").split(/[(:,]/)[0]!.trim().toLowerCase();
const actOf = (s: SectionName): 1 | 2 | 3 | 4 | null => (s === "act1" ? 1 : s === "act2" ? 2 : s === "act3" ? 3 : null);
const kindOf = (key: string): How => (key.startsWith("plan:") ? "plan" : key.startsWith("new:") ? "new" : "moved");
/** Keys in their file's or list's order: "Margin.tsx:9" before "Margin.tsx:10", ":12" before ":12:2". */
const byKey = (a: string, b: string): number => a.localeCompare(b, "en", { numeric: true });
const short = (s: string, n = 60): string => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const quote = (s: string): string => `«${short(s)}»`;
const keys = (rs: readonly { readonly key: string }[], n = 4): string => `${rs.slice(0, n).map((r) => r.key).join(", ")}${rs.length > n ? ` and ${rs.length - n} more` : ""}`;

/**
 * `answered`: a person's renames (key to key), taken as given; another entry's move to the same key gives way.
 * `byGit`: where git's diff takes each client key whose entry was settled when the table was last current (git-lines.ts).
 */
export function planRekey(rows: readonly Row[], entries: readonly Placed[], answered: ReadonlyMap<string, string> = new Map(), byGit: ReadonlyMap<string, string> = new Map()): Plan {
  const written = rows.filter((r) => !UNWRITTEN.has(r.kind));
  const rowAt = new Map(written.map((r) => [r.key, r]));
  const holder = new Map(entries.map((e) => [e.key, e]));
  const texts = (e: Placed): string[] => [...new Set([e.old, e.new].filter((t): t is string => t !== null))];
  /** Git's key for an entry's string, when the string there shows its text. */
  const gitKey = (e: Placed): string | undefined => {
    const to = byGit.get(e.key);
    const r = to === undefined ? undefined : rowAt.get(to);
    return r !== undefined && r.status === "built" && texts(e).includes(r.text) ? to : undefined;
  };
  /** Entries git placed, at their key or at another: never a guess, so never listed as one. */
  const sure = new Set<Placed>();

  // Settled: a built key that shows its old or new text (git's, when git placed it); a plan line still planned (its row
  // is in the census).
  const settled = new Set<Placed>();
  for (const e of entries) {
    const r = rowAt.get(e.key);
    const how = kindOf(e.key);
    if (answered.has(e.key)) continue;
    const git = how === "moved" ? gitKey(e) : undefined;
    if (git !== undefined) sure.add(e);
    if (git !== undefined ? git === e.key : how === "moved" ? r !== undefined && texts(e).includes(r.text) : how === "plan" && r !== undefined) settled.add(e);
  }
  const settledKeys = new Set([...settled].map((e) => e.key));
  /** Entries git's diff moves to another key; no other entry follows its text there. */
  const gitTo = new Map<Placed, string>();
  for (const e of sure) if (!settled.has(e) && !answered.has(e.key)) gitTo.set(e, gitKey(e)!);
  const taken = new Set([...settledKeys, ...gitTo.values()]);
  /** Built rows an entry may follow to: not rules text, and no settled entry holds them, nor git gives another. */
  const open = written.filter((r) => r.status === "built" && !taken.has(r.key));

  // Case names, built and as the table words them, for the plan's slots.
  const caseByName = new Map<string, string>();
  for (const r of written) {
    const id = /^content\.cases\[([^\]]+)\]\.name$/.exec(r.key)?.[1];
    if (id !== undefined) caseByName.set(r.text.toLowerCase(), id);
  }
  for (const e of entries) {
    const id = /^content\.cases\[([^\]]+)\]\.name$/.exec(e.key)?.[1];
    if (id !== undefined) for (const t of texts(e)) caseByName.set(t.toLowerCase(), id);
  }

  const proposals = new Map<Placed, { to: string; how: How; text: string }>();
  /** Lost entries whose one text stands at several open keys of their scope, grouped by scope, texts and those keys. */
  const twins = new Map<string, { entries: Placed[]; free: Row[] }>();
  const listed = new Map<Placed, string>();
  /** Lost entries whose texts stand at no open key of their scope (a cut among them may be retired). */
  const nowhere = new Set<Placed>();
  let gone = 0;
  let newWaiting = 0;

  /** A plan line's or a new string's scope: the case its plan slot names, else its section's act. */
  const planScope = (e: Placed): { inCase: string | undefined; inScope: (r: Row) => boolean } => {
    const slot = /^plan:STORY\.md §[\d.]+ \[(.*)\](?: #\d+)?$/.exec(e.key)?.[1];
    const inCase = slot === undefined ? undefined : caseByName.get(caseNameOf(slot));
    const act = actOf(e.section);
    return { inCase, inScope: (r: Row) => (inCase !== undefined ? caseOfKey(r.key) === inCase : act === null || r.act === act) };
  };

  /** A built string as the table was made from it, as plan.ts reads it (table.ts asMade): its entry's old words where it
   *  shows the entry's new ones, else its words; null when the census has no row at the entry's key. */
  const madeAt = (x: Placed): string | null => {
    const r = rowAt.get(x.key);
    return r === undefined ? null : x.old !== null && x.new === r.text ? x.old : r.text;
  };

  const elsewhere = (e: Placed): string => {
    const at = written.filter((r) => r.status === "built" && r.key !== e.key && texts(e).includes(r.text) && scopeOf(r.key) !== scopeOf(e.key));
    return at.length === 0 ? "" : `; its text stands outside its ${CLIENT.test(e.key) ? "file" : "object"} at ${keys(at)}`;
  };

  for (const e of entries) {
    const to = answered.get(e.key);
    if (to !== undefined) {
      proposals.set(e, { to, how: "answer", text: rowAt.get(to)?.text ?? "" });
      continue;
    }
    const how = kindOf(e.key);
    // A plan line still planned is settled, unless the story team built it in the table's words (below).
    if (settled.has(e) && how !== "plan") continue;
    const ts = texts(e);
    const git = gitTo.get(e);
    if (git !== undefined) {
      proposals.set(e, { to: git, how: "git", text: rowAt.get(git)!.text });
      continue;
    }
    if (how === "moved") {
      const scope = scopeOf(e.key);
      const same = written.filter((r) => r.status === "built" && r.key !== e.key && scopeOf(r.key) === scope && ts.includes(r.text));
      const otherwise = same.filter((r) => settledKeys.has(r.key) && holder.get(r.key)!.new !== e.new);
      const free = same.filter((r) => !taken.has(r.key));
      if (otherwise.length > 0) listed.set(e, `its text also stands at ${keys(otherwise)}, which the table words otherwise; which string is which is a person's call`);
      else if (free.length === 1) proposals.set(e, { to: free[0]!.key, how, text: free[0]!.text });
      else if (free.length > 1) {
        const id = JSON.stringify([scope, e.old, e.new, free.map((r) => r.key)]);
        twins.set(id, { entries: [...(twins.get(id)?.entries ?? []), e], free });
      }
      // A cut whose key is gone and whose string no other key of its scope shows is done: the same words held by
      // another case's entry are another string. Words no entry holds may be the string moved to another file, and are
      // listed below with where they stand.
      else if (!rowAt.has(e.key) && e.new === null && !written.some((r) => ts.includes(r.text) && !holder.has(r.key))) gone++;
      else {
        nowhere.add(e);
        listed.set(e, `${e.new === null ? "the string it cuts stands" : e.new === e.old ? "its text stands" : "its old and new texts stand"} at no other key of its ${CLIENT.test(e.key) ? "file" : "object"}${elsewhere(e)}`);
      }
      continue;
    }
    const { inCase, inScope } = planScope(e);
    // A plan line still planned, or a new string, takes only a key no entry holds; a plan line the census lost may take
    // a key whose entry lost its string (a cut the built line replaced).
    const lost = how === "plan" && !rowAt.has(e.key);
    const wanted = lost ? ts : how === "plan" ? (e.new !== null && e.new !== e.old ? [e.new] : []) : ts;
    const cands = open.filter((r) => inScope(r) && wanted.includes(r.text) && (lost || !holder.has(r.key)));
    if (cands.length === 1) {
      proposals.set(e, { to: cands[0]!.key, how, text: cands[0]!.text });
      settled.delete(e);
    } else if (cands.length > 1) {
      listed.set(e, `its text stands at ${cands.length} built keys: ${keys(cands)}`);
      settled.delete(e);
    }
    else if (how === "new") newWaiting++;
    // A cut plan line the census lost because a built string, read as the table was made from it (plan.ts's asMade),
    // shows its words is done: plan.ts reads the names too since Her Mark 4b, so "Glass Edge", cut as "said by key ...",
    // is an intent's name, and "Show You Yourself" the old words of one the table rewrote.
    else if (lost && e.new === null && entries.some((x) => x !== e && !/^(plan|new):/.test(x.key) && madeAt(x) !== null && ts.some((t) => norm(t) === norm(madeAt(x)!)))) gone++;
    else if (lost) {
      const near = open.filter((r) => inScope(r) && ts.some((t) => norm(t) === norm(r.text)));
      const holds = written.filter((r) => r.status === "built" && ts.some((t) => norm(t).split(" ").length >= 4 && norm(r.text).includes(norm(t))));
      listed.set(
        e,
        near.length > 0
          ? `built with other punctuation or capitals: ${near.map((r) => `${quote(r.text)} at ${r.key}`).join("; ")}`
          : holds.length > 0
            ? `the plan line has no row of its own: a longer built string holds it (${keys(holds)})`
            : `the plan line is not in the census and no built string shows it${inCase === undefined ? "" : ` in its case (${inCase})`}: STORY.md moved it, or the line was built in other words`,
      );
    }
  }

  // Entries with the same old and new texts whose strings stand at as many keys of their scope (a symbol's name and its
  // tooltip's title, both "Clue", two lines down): any pairing gives the same table, so they pair in the keys' order.
  // Fewer entries than keys (the story team set the same words once more) is a person's.
  for (const { entries: es, free } of twins.values()) {
    if (es.length === free.length) {
      const to = [...free].sort((x, y) => byKey(x.key, y.key));
      [...es].sort((x, y) => byKey(x.key, y.key)).forEach((e, i) => proposals.set(e, { to: to[i]!.key, how: "moved", text: to[i]!.text }));
    } else for (const e of es) listed.set(e, `its text stands at ${free.length} keys of its ${CLIENT.test(e.key) ? "file" : "object"}, for ${es.length} ${es.length === 1 ? "entry" : "entries"} with its words: ${keys(free)}`);
  }

  // Two entries following to one key: neither moves, unless one is a person's answer, which stands.
  const claims = new Map<string, Placed[]>();
  for (const [e, p] of proposals) claims.set(p.to, [...(claims.get(p.to) ?? []), e]);
  for (const [to, es] of claims) {
    if (es.length < 2) continue;
    const answer = es.find((e) => proposals.get(e)!.how === "answer");
    for (const e of es) {
      if (e === answer) continue;
      proposals.delete(e);
      listed.set(e, answer !== undefined ? `its text stands at ${to}, which a person's answer gives ${answer.key}` : `its text stands at ${to}, where ${es.filter((x) => x !== e).map((x) => x.key).join(", ")} would follow too`);
    }
  }

  // An entry lands only on a key its holder leaves: the holder moves too, or it is a cut whose string is in the game no
  // more, and the string now at its key is the one following there (the holder is retired). Otherwise the entry stays,
  // listed, until a person settles the holder; that may block another move in turn, so this runs until nothing changes.
  const retired = new Map<Placed, Placed>();
  for (let changed = true; changed; ) {
    changed = false;
    retired.clear();
    for (const [e, p] of proposals) {
      const d = holder.get(p.to);
      if (d === undefined || d === e || proposals.has(d)) continue;
      const cutDone = d.new === null && nowhere.has(d) && !written.some((r) => r.key !== d.key && texts(d).includes(r.text));
      if (cutDone) {
        retired.set(d, e);
        continue;
      }
      proposals.delete(e);
      listed.set(e, `its text now stands at ${p.to}, which ${d.key} still holds (the tool could not place it); a person settles ${d.key} first`);
      changed = true;
    }
  }
  for (const d of retired.keys()) listed.delete(d);

  const after = new Set(entries.filter((e) => !retired.has(e)).map((e) => proposals.get(e)?.to ?? e.key));
  // A plan row whose line was built leaves the census when it is made again (plan.ts reads the table's old texts).
  const built = new Set([...proposals].filter(([, p]) => p.how === "plan").map(([e]) => e.key));
  const unheld = written.filter((r) => !after.has(r.key) && !(r.status === "planned" && built.has(r.key)));

  // A copy set on the line its string stood at (check A2's plant: the same tooltip line added on that very line, and the
  // string moved down one) leaves the entry finding its words at its key, so it reads as settled, while its own string
  // stands at a key no entry holds. Text alone cannot say which of the two is the entry's, so a settled entry whose
  // words an unheld string of its scope shows is listed with that string.
  for (const r of unheld) {
    if (r.status !== "built") continue;
    for (const e of settled) {
      if (kindOf(e.key) !== "moved" || sure.has(e) || scopeOf(e.key) !== scopeOf(r.key) || !texts(e).includes(r.text)) continue;
      settled.delete(e);
      listed.set(e, `its text also stands at ${r.key}, which no entry holds: a copy set on its line may hold its key now, and its own string be the one at ${r.key}; which is the entry's is a person's call`);
    }
  }

  // A plan line built in other words (check A2's plant: a word changed): plan.ts finds no built string with its words, so
  // the census still lists it as planned and the entry reads as settled, while the built line stands where no settled
  // entry holds it. Taking it would be a guess; leaving it planned would leave the table's decision for that line on no
  // string. It is listed with the built strings of its scope that read within a word or two of it.
  const targets = new Set([...proposals.values()].map((p) => p.to));
  const loose = written.filter((r) => r.status === "built" && !settledKeys.has(r.key) && !targets.has(r.key));
  for (const e of [...settled]) {
    if (kindOf(e.key) !== "plan") continue;
    const { inScope } = planScope(e);
    const near = loose.filter((r) => inScope(r) && texts(e).some((t) => nearWords(t, r.text)));
    if (near.length === 0) continue;
    settled.delete(e);
    listed.set(e, `still planned, and a built string no settled entry holds reads within a word or two of it (built in other words?): ${near.map((r) => `${quote(r.text)} at ${r.key}`).join("; ")}`);
  }

  const now = (key: string): string | null => rowAt.get(key)?.text ?? null;
  return {
    renames: [...proposals].map(([e, p]) => ({ section: e.section, from: e.key, to: p.to, how: p.how, text: p.text })),
    retired: [...retired].map(([d, e]) => ({ section: d.section, key: d.key, old: d.old, by: e.key })),
    listed: [...listed].map(([e, why]) => ({ section: e.section, key: e.key, old: e.old, new: e.new, why, now: now(e.key) })),
    unheld,
    counts: { settled: settled.size, gone, newWaiting },
  };
}

/**
 * Writes a plan into the sections' entries, in place, and says which sections changed. Every entry is found by its key
 * before any key changes: a shift renames a chain (narrate.ts:39 to :41, :41 to :43, ...), and renaming one at a time
 * would find the entry just renamed in place of the one that held the key. `texts` are the texts a person's answer
 * brings with its move, by the key it moves from.
 */
export function applyRekey(sections: ReadonlyMap<SectionName, SectionEntry[]>, plan: Plan, texts: ReadonlyMap<string, Partial<SectionEntry>> = new Map()): Set<SectionName> {
  const changed = new Set<SectionName>();
  const find = (s: SectionName, key: string): SectionEntry => {
    const e = sections.get(s)?.find((x) => x.key === key);
    if (e === undefined) throw new Error(`rekey: no entry ${key} in ${s}`);
    return e;
  };
  const renamed = plan.renames.map((r) => ({ r, e: find(r.section, r.from) }));
  const retired = plan.retired.map((r) => ({ r, e: find(r.section, r.key) }));
  for (const { r, e } of renamed) {
    Object.assign(e, texts.get(r.from) ?? {});
    e.key = r.to;
    changed.add(r.section);
  }
  for (const { r, e } of retired) {
    const es = sections.get(r.section)!;
    es.splice(es.indexOf(e), 1);
    changed.add(r.section);
  }
  return changed;
}

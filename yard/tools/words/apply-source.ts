// Source edits for apply.ts (BUILD-WORDS.md W1): writing a new text where a string literal, a template or a run of JSX
// text stood, and taking an element out of an array or a property out of an object. Each function is given the source
// and the parser's nodes and returns edits; nothing here reads or writes a file.

export type Node = { readonly type: string; readonly start: number; readonly end: number; readonly [k: string]: unknown };
export type Edit = { readonly start: number; readonly end: number; readonly text: string };

/**
 * Whether another key that reads a literal the tool would rewrite stops the rewrite: a key the table words otherwise
 * (`want`, its entry's new text, differs from the text it would show `after`), and a key the table does not hold
 * (`want` undefined) unless it is rules text, which is built from a name and changes with it. A key the table does not
 * hold is a string made after the table (a case built since), and rewriting the literal would change it unlisted.
 */
export function sharesBlock(after: string, want: string | null | undefined, kind: string | undefined): boolean {
  if (want === undefined) return kind !== "rules" && kind !== "glossary";
  return after !== want;
}

/** The source with the edits made, last first. Edits that overlap throw: two keys never write one place twice. */
export function applyEdits(src: string, edits: readonly Edit[]): string {
  const sorted = [...edits].sort((a, b) => b.start - a.start || b.end - a.end);
  let out = src;
  let floor = Infinity;
  for (const e of sorted) {
    if (e.end > floor) throw new Error(`apply: two edits overlap at ${e.start}..${e.end}`);
    out = out.slice(0, e.start) + e.text + out.slice(e.end);
    floor = e.start;
  }
  return out;
}

// ------------------------------------------------------------------------------------------- A text, in source form

/** A text the census wrote with each code expression in braces ("{n} days"): its fixed parts and its expressions. */
export type Part = { readonly code: boolean; readonly text: string };

/** Splits a census text at its top-level braces. An expression may hold strings and templates with braces of their own. */
export function parts(text: string): Part[] | null {
  const out: Part[] = [];
  let fixed = "";
  let i = 0;
  while (i < text.length) {
    if (text[i] === "}") return null;
    if (text[i] !== "{") {
      fixed += text[i++];
      continue;
    }
    const end = closing(text, i);
    if (end < 0) return null;
    if (fixed !== "") out.push({ code: false, text: fixed });
    fixed = "";
    out.push({ code: true, text: text.slice(i + 1, end) });
    i = end + 1;
  }
  if (fixed !== "") out.push({ code: false, text: fixed });
  return out;
}

/** The index of the brace that closes the one at `open`, skipping strings and templates inside; -1 if none. */
function closing(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    const c = s[i]!;
    if (c === '"' || c === "'") {
      i = endOfQuoted(s, i, c);
      if (i < 0) return -1;
    } else if (c === "`") {
      // A template inside an expression: its `${...}` parts nest.
      for (i++; i < s.length && s[i] !== "`"; i++) {
        if (s[i] === "\\") i++;
        else if (s[i] === "$" && s[i + 1] === "{") {
          const e = closing(s, i + 1);
          if (e < 0) return -1;
          i = e;
        }
      }
    } else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return i;
  }
  return -1;
}

const endOfQuoted = (s: string, i: number, q: string): number => {
  for (let j = i + 1; j < s.length; j++) {
    if (s[j] === "\\") j++;
    else if (s[j] === q) return j;
  }
  return -1;
};

/** A string literal reading `text`, in the quote the old literal used. */
export function stringSource(quote: string, text: string): string {
  if (quote === "'") return `'${text.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, "\\n")}'`;
  if (quote === "`") return `\`${text.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${")}\``;
  return JSON.stringify(text);
}

/** A text with the whitespace that stood at the edges of the old one (the census trims it; " HP 12." keeps its space). */
export const edges = (old: string, text: string): string => `${/^\s*/.exec(old)![0]}${text}${/\s*$/.exec(old)![0]}`;

/**
 * A template reading `text`, each `{expr}` its `${expr}`, keeping the whitespace inside the old template's backticks;
 * null when the text's braces do not balance.
 */
export function templateSource(text: string, old = "``"): string | null {
  const ps = parts(text);
  if (ps === null) return null;
  const body = ps.map((p) => (p.code ? `\${${p.text}}` : p.text.replace(/\\/g, "\\\\").replace(/`/g, "\\`"))).join("");
  return `\`${edges(old.slice(1, -1), body)}\``;
}

/** A JSX attribute's value reading `text`: quoted when it can be, else an expression. */
export function attributeSource(text: string): string {
  return text.includes('"') ? `{${JSON.stringify(text)}}` : `"${text}"`;
}

/**
 * JSX children reading `text`, each `{expr}` an expression, written over `old` (the run's own source): the whitespace
 * around the run is kept, and the run keeps its number of lines where it has the spaces to break at, so the keys of
 * the strings after it in the file (file:line) do not move. A `<` or `>` in the words is set as an expression.
 */
export function jsxSource(old: string, text: string): string | null {
  const ps = parts(text);
  if (ps === null) return null;
  const lead = /^\s*/.exec(old)![0];
  const trail = /\s*$/.exec(old.slice(lead.length))![0];
  const middle = old.slice(lead.length, old.length - trail.length);
  const words = ps.map((p) => (p.code ? `{${p.text}}` : p.text.replace(/[<>]/g, (c) => `{"${c}"}`))).join("");
  const breaks = (middle.match(/\n/g) ?? []).length;
  if (breaks === 0) return lead + words + trail;
  // Break at the spaces between two plain words (a space beside an expression is part of the line JSX keeps), last first.
  const indent = /\n([ \t]*)/.exec(middle)?.[1] ?? "";
  const spaces: number[] = [];
  let depth = 0;
  for (let i = 0; i < words.length; i++) {
    const c = words[i]!;
    if (c === "{") depth++;
    else if (c === "}") depth--;
    else if (c === " " && depth === 0 && words[i - 1] !== "}" && words[i + 1] !== "{" && words[i - 1] !== " ") spaces.push(i);
  }
  const at = spaces.length <= breaks ? spaces : Array.from({ length: breaks }, (_, k) => spaces[Math.round(((k + 1) * spaces.length) / (breaks + 1)) - 1]!);
  let out = words;
  for (const i of [...new Set(at)].sort((a, b) => b - a)) out = `${out.slice(0, i)}\n${indent}${out.slice(i + 1)}`;
  return lead + out + trail;
}

/** A source's words as the census reads them: whitespace runs as one space, and `{" "}` as the text it holds. */
export const readAs = (source: string): string =>
  source
    .replace(/\{\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')\s*\}/g, (_, q: string) => JSON.parse(q.startsWith("'") ? `"${q.slice(1, -1).replace(/"/g, '\\"')}"` : q) as string)
    .replace(/\s+/g, " ")
    .trim();

// ------------------------------------------------------------------------------------------- Taking a thing out

/** The first index at or after `i` that is not whitespace or a comment. */
export function skipTrivia(src: string, i: number): number {
  for (;;) {
    while (i < src.length && /\s/.test(src[i]!)) i++;
    if (src.startsWith("//", i)) {
      const nl = src.indexOf("\n", i);
      i = nl < 0 ? src.length : nl + 1;
    } else if (src.startsWith("/*", i)) {
      const close = src.indexOf("*/", i + 2);
      i = close < 0 ? src.length : close + 2;
    } else return i;
  }
}

/** A range grown to its whole lines when nothing but whitespace stands beside it on them. */
function wholeLines(src: string, start: number, end: number): [number, number] {
  const ls = src.lastIndexOf("\n", start - 1) + 1;
  const nl = src.indexOf("\n", end);
  const le = nl < 0 ? src.length : nl;
  return src.slice(ls, start).trim() === "" && src.slice(end, le).trim() === "" ? [ls, Math.min(src.length, le + 1)] : [start, end];
}

/**
 * Edits that take some items out of a comma-separated list (an array's elements, an object's properties), each with
 * its comma; a run of items taken out at the end of the list goes with the comma before it. Comments between items are
 * kept unless they stand inside a removed run's range.
 */
export function removeItems(src: string, items: readonly Node[], removed: ReadonlySet<number>): Edit[] {
  const out: Edit[] = [];
  // The run of removed items at the end of the list.
  let tail = items.length;
  while (tail > 0 && removed.has(tail - 1)) tail--;
  for (let i = 0; i < tail; i++) {
    if (!removed.has(i)) continue;
    const item = items[i]!;
    const after = skipTrivia(src, item.end);
    let end = src[after] === "," ? after + 1 : item.end;
    while (src[end] === " " || src[end] === "\t") end++;
    const [s, e] = wholeLines(src, item.start, end);
    out.push({ start: s, end: e, text: "" });
  }
  if (tail < items.length) {
    const last = items[items.length - 1]!;
    const after = skipTrivia(src, last.end);
    const end = src[after] === "," ? after + 1 : last.end;
    if (tail === 0) {
      const [s, e] = wholeLines(src, items[0]!.start, end);
      out.push({ start: s, end: e, text: "" });
    } else out.push({ start: items[tail - 1]!.end, end, text: "" });
  }
  return out;
}

// ------------------------------------------------------------------------------------------- Finding a node

/** The nodes from the root down to the one that spans exactly start..end (the deepest such), or null. */
export function pathTo(root: Node, start: number, end: number): Node[] | null {
  const walk = (n: Node, path: Node[]): Node[] | null => {
    if (n.start > start || n.end < end) return null;
    const here = [...path, n];
    for (const [k, v] of Object.entries(n)) {
      if (k === "parent" || v === null || typeof v !== "object") continue;
      for (const c of Array.isArray(v) ? v : [v]) {
        if (c === null || typeof c !== "object" || typeof (c as Node).type !== "string") continue;
        const found = walk(c as Node, here);
        if (found !== null) return found;
      }
    }
    return n.start === start && n.end === end ? here : null;
  };
  return walk(root, []);
}

/** A property's name (an identifier, a string or a number key). */
export function propName(p: Node): string | null {
  if (p.type !== "Property") return null;
  const k = p["key"] as Node;
  if (k.type === "Identifier") return String(k["name"]);
  if (k.type === "Literal") return String(k["value"]);
  return null;
}

/** Every string literal and template with no expression in a tree, with what holds it; property keys, imports and
 *  types are left out. */
export function stringNodes(root: Node): { readonly node: Node; readonly value: string; readonly parent: Node | null }[] {
  const out: { node: Node; value: string; parent: Node | null }[] = [];
  const walk = (n: Node, parent: Node | null): void => {
    if (n.type.startsWith("TS") && n.type !== "TSAsExpression" && n.type !== "TSSatisfiesExpression" && n.type !== "TSNonNullExpression") return;
    if (n.type === "ImportDeclaration" || n.type === "ExportAllDeclaration" || (n.type === "ExportNamedDeclaration" && n["source"] != null)) return;
    if (n.type === "Literal" && typeof n["value"] === "string") out.push({ node: n, value: n["value"] as string, parent });
    if (n.type === "TemplateLiteral" && (n["expressions"] as Node[]).length === 0 && parent?.type !== "TaggedTemplateExpression") {
      const q = (n["quasis"] as Node[])[0]!["value"] as { cooked: string | null };
      if (q.cooked !== null) out.push({ node: n, value: q.cooked, parent });
    }
    for (const [k, v] of Object.entries(n)) {
      if (k === "parent" || v === null || typeof v !== "object") continue;
      // A property's key is a name, not a string a player reads.
      if (n.type === "Property" && k === "key" && n["computed"] !== true) continue;
      for (const c of Array.isArray(v) ? v : [v]) if (c !== null && typeof c === "object" && typeof (c as Node).type === "string") walk(c as Node, n);
    }
  };
  walk(root, null);
  return out;
}

// ------------------------------------------------------------------------------------------- Code a new text asks for

const FUNCTION = /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/;
const GLOBALS = new Set(["Math", "JSON", "String", "Number", "Boolean", "Array", "Object", "undefined", "NaN", "Infinity"]);

/** The names an expression reads (`a.b(c)` reads a and c), less those its own arrows bind. */
export function freeNames(expr: Node): Set<string> {
  const read = new Set<string>();
  const bound = new Set<string>();
  const walk = (n: Node, parent: Node | null, key: string): void => {
    if (n.type === "Identifier") {
      const prop = parent?.type === "MemberExpression" && key === "property" && parent["computed"] !== true;
      const name = parent?.type === "Property" && key === "key" && parent["computed"] !== true && parent["shorthand"] !== true;
      if (!prop && !name) read.add(String(n["name"]));
    }
    if (FUNCTION.test(n.type)) for (const p of (n["params"] as Node[]) ?? []) for (const id of identifiers(p)) bound.add(id);
    for (const [k, v] of Object.entries(n)) {
      if (k === "parent" || v === null || typeof v !== "object") continue;
      for (const c of Array.isArray(v) ? v : [v]) if (c !== null && typeof c === "object" && typeof (c as Node).type === "string") walk(c as Node, n, k);
    }
  };
  walk(expr, null, "");
  return new Set([...read].filter((x) => !bound.has(x) && !GLOBALS.has(x)));
}

/** Every identifier written in a subtree. */
function identifiers(n: Node): string[] {
  const out: string[] = [];
  const walk = (x: Node): void => {
    if (x.type === "Identifier") out.push(String(x["name"]));
    for (const [k, v] of Object.entries(x)) {
      if (k === "parent" || v === null || typeof v !== "object") continue;
      for (const c of Array.isArray(v) ? v : [v]) if (c !== null && typeof c === "object" && typeof (c as Node).type === "string") walk(c as Node);
    }
  };
  walk(n);
  return out;
}

/**
 * The names a string's place can read, roughly: every name written in the functions around it and every name the
 * module declares or imports. It is a filter for code a new text asks for (a name nowhere near is refused); the
 * typecheck is the proof.
 */
export function namesNear(root: Node, path: readonly Node[]): Set<string> {
  const out = new Set<string>();
  for (const n of path) if (FUNCTION.test(n.type)) for (const id of identifiers(n)) out.add(id);
  for (const s of (root["body"] as Node[]) ?? []) {
    const decl = s.type === "ExportNamedDeclaration" || s.type === "ExportDefaultDeclaration" ? (s["declaration"] as Node | null) : s;
    if (decl === null || decl === undefined) continue;
    if (decl.type === "ImportDeclaration") for (const sp of decl["specifiers"] as Node[]) out.add(String((sp["local"] as Node)["name"]));
    if (decl.type === "VariableDeclaration") for (const d of decl["declarations"] as Node[]) for (const id of identifiers(d["id"] as Node)) out.add(id);
    if ((decl.type === "FunctionDeclaration" || decl.type === "ClassDeclaration") && decl["id"] !== null) out.add(String((decl["id"] as Node)["name"]));
  }
  return out;
}

/** The nodes from the root down to the deepest one that holds start..end. */
export function pathAround(root: Node, start: number, end: number): Node[] {
  const out: Node[] = [];
  let n: Node | undefined = root;
  while (n !== undefined) {
    out.push(n);
    let next: Node | undefined;
    for (const [k, v] of Object.entries(n)) {
      if (k === "parent" || v === null || typeof v !== "object") continue;
      for (const c of Array.isArray(v) ? v : [v])
        if (c !== null && typeof c === "object" && typeof (c as Node).type === "string" && (c as Node).start <= start && (c as Node).end >= end) next = c as Node;
    }
    n = next;
  }
  return out;
}

// ------------------------------------------------------------------------------------------------ Splitting a constant

/** A literal that is a module's constant: `const X = "..."` (prop null), or a property of `const X = { p: "..." }`. */
export type Constant = { readonly name: string; readonly prop: string | null; readonly line: number };

export function constantOf(root: Node, src: string, start: number, end: number): Constant | null {
  const path = pathTo(root, start, end);
  if (path === null) return null;
  const up = (i: number) => path[path.length - 1 - i];
  const named = (d: Node | undefined, decl: Node | undefined) =>
    d?.type === "VariableDeclarator" && (d["id"] as Node).type === "Identifier" && decl?.type === "VariableDeclaration" && decl["kind"] === "const" ? String((d["id"] as Node)["name"]) : null;
  const line = src.slice(0, start).split("\n").length;
  const direct = named(up(1), up(2));
  if (direct !== null) return { name: direct, prop: null, line };
  const prop = up(1) === undefined ? null : propName(up(1)!);
  const holder = up(2)?.type === "ObjectExpression" ? named(up(3), up(4)) : null;
  return prop !== null && holder !== null ? { name: holder, prop, line } : null;
}

/** Where a module reads a constant by its name: each reference, not its declaration, a property's key or a member's
 *  name; a shorthand property (`{ loft }`) is the whole property. */
export function referencesTo(root: Node, name: string): { readonly node: Node; readonly shorthand: boolean }[] {
  const out: { node: Node; shorthand: boolean }[] = [];
  const walk = (n: Node, parent: Node | null): void => {
    if (n.type.startsWith("TS") && n.type !== "TSAsExpression" && n.type !== "TSSatisfiesExpression" && n.type !== "TSNonNullExpression") return;
    if (n.type === "ImportDeclaration") return;
    if (n.type === "Property" && n["shorthand"] === true && (n["value"] as Node).type === "Identifier" && (n["value"] as Node)["name"] === name) {
      out.push({ node: n, shorthand: true });
      return;
    }
    if (n.type === "Identifier" && n["name"] === name) {
      const declared = parent?.type === "VariableDeclarator" && parent["id"] === n;
      const key = parent?.type === "Property" && parent["key"] === n && parent["computed"] !== true;
      const member = parent?.type === "MemberExpression" && parent["property"] === n && parent["computed"] !== true;
      if (!declared && !key && !member) out.push({ node: n, shorthand: false });
      return;
    }
    for (const [k, v] of Object.entries(n)) {
      if (k === "parent" || v === null || typeof v !== "object") continue;
      for (const c of Array.isArray(v) ? v : [v]) if (c !== null && typeof c === "object" && typeof (c as Node).type === "string") walk(c as Node, n);
    }
  };
  walk(root, null);
  return out;
}

/** The text that stands at one reference to a constant so it reads `value` there alone: the string itself, or the
 *  object spread with its property in its place (`{ ...loft, name: "The Roofs" }`). */
export function splitSource(c: Constant, shorthand: boolean, value: string): string {
  const key = c.prop === null ? null : /^[A-Za-z_$][\w$]*$/.test(c.prop) ? c.prop : JSON.stringify(c.prop);
  const expr = key === null ? value : `{ ...${c.name}, ${key}: ${value} }`;
  return shorthand ? `${c.name}: ${expr}` : expr;
}

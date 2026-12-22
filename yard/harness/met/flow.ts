// Which written lines any code asks for: a line's way through a game's own modules, from where it stands to where it is
// drawn, followed in the source without running it.
//
// Every value a game's code makes is followed from its literal: into the records and arrays that hold it, through what is
// read out of them by name, into the functions it is handed to and out of them again. A line is asked for once it comes to
// anything outside the game's own code (the page, the shell, the rules' core), or is put into another string. A function
// is read only once something calls it, so a line that only dead code reads is a line nobody asks for. A record's maker
// (`fight("the-gate", ...)`) makes another record at each call, and of a list that is searched by a field
// (`scenes.find((s) => s.key === key)`) only those records are taken that can pass.
//
// It errs one way. What it cannot follow counts as asked for, with all that hangs from it: so what it does name as unused
// is unused, and it misses some. The one place it judges is a record read by a key it cannot know (`LINES[moment]`): an
// entry there counts as asked for when its key is named anywhere else in the code, or can be made by a template there, or
// when somebody goes through the record's keys. So it misses a field that nobody reads of records that go out whole.

import type { Node } from "../../packages/shell/node/ast.ts";
import type { Line } from "./written.ts";
import { textOf, under } from "../../packages/shell/node/ast.ts";
import { siteOf } from "../../packages/shell/node/marked.ts";

export type Source = {
  /** A module's tree by its path, or null for one that is not the game's own; a JSON file's value. */
  module(path: string): { readonly program: Node } | { readonly json: unknown } | null;
  /** Whether a JSON file only lists what there is (a catalogue of pictures): its keys name nothing for the code. */
  lists(path: string): boolean;
  /** The path a specifier names from a module, or null for a package's or a file that is no code. */
  resolve(from: string, spec: string): string | null;
  /** The game's modules a glob names (`import.meta.glob`). */
  glob(from: string, pattern: string): readonly string[];
  /** The line that begins there, if one does. */
  line(path: string, at: number): Line | null;
  /** A module held back until the rest is followed to its end (the wiki's): what only it asks for is told apart. */
  later(path: string): boolean;
  /** Whether code outside the game's folder names this key: asked only of the keys nothing in it names. */
  outside(key: string): boolean;
};

/** What the page takes of a game: a module, and which of its exports (null: all). */
export type Entry = { readonly path: string; readonly name: string | null };

export type Asked = {
  /** The lines asked for, each with the functions that hand it out of the game's code (marked.ts `siteOf`). */
  readonly by: ReadonlyMap<Line, ReadonlySet<string>>;
  /** Those of them that hand out the line by itself, and not somewhere inside a record that goes out whole. */
  readonly alone: ReadonlyMap<Line, ReadonlySet<string>>;
  /** The function a line is written in, for one that is not simply there once its module is loaded. */
  readonly madeIn: ReadonlyMap<Line, string>;
  /** The lines only a module held back asks for. */
  readonly later: ReadonlySet<Line>;
  /** Every module that runs. */
  readonly modules: ReadonlySet<string>;
  /** Every string that is a record's key, or that the running code compares something with: a tag, whatever words it is made of. */
  readonly tags: ReadonlySet<string>;
  /** Every glob the running code loads files by, from its module. */
  readonly globs: readonly { readonly from: string; readonly patterns: readonly string[] }[];
  /** The keys and strings the running code names, each with no capitals and no marks. */
  named(key: string): boolean;
};

type Str = { readonly t: "str"; readonly text: string; readonly line: Line | null };
type Fn = { readonly t: "fn"; readonly node: Node; readonly scope: Scope; readonly path: string; readonly params: Var[]; readonly rest: Obj; readonly ret: Var; /** A maker of records as one call of it has it: how many of them called one another to come to it; 0 for any other. */ readonly deep: number; live: boolean; out: boolean };
type Slot = { readonly v: Var; readonly from: Set<number> };
type Obj = {
  readonly t: "obj";
  readonly array: boolean;
  /** A Map or a Set: its values are `rest`, its keys `keys`. */
  readonly keys: Var | null;
  readonly props: Map<string, Slot>;
  readonly onProp: ((name: string, slot: Slot) => void)[];
  /** What is held under a key nobody can tell. */
  readonly rest: Var;
  all: Var | null;
  readonly out: Set<string>;
};
/** Anything from outside, and a number, a truth or nothing. */
type Val = Str | Fn | Obj | "any" | "plain";

class Var {
  readonly vals = new Set<Val>();
  readonly subs: ((v: Val) => void)[] = [];
  readonly to = new Set<Var>();
  readonly out = new Set<string>();
}

class Scope {
  readonly names = new Map<string, Var>();
  readonly up: Scope | null;
  constructor(up: Scope | null) {
    this.up = up;
  }
  find(name: string): Var | null {
    return this.names.get(name) ?? this.up?.find(name) ?? null;
  }
  own(name: string): Var {
    let v = this.names.get(name);
    if (v === undefined) this.names.set(name, (v = new Var()));
    return v;
  }
}

type Module = { readonly path: string; readonly program: Node | null; readonly scope: Scope; readonly exports: Map<string, Var>; readonly stars: string[]; live: boolean };
type Arg = { readonly v: Var; readonly spread: boolean };
/** Where an expression stands: its module, the function around it, and both by name. */
type At = { readonly path: string; readonly fn: Fn | null; readonly site: string };

/** A name as it is compared: ids are written `keepDry`, `keep-dry` and `KEEP_DRY`. */
const plainName = (s: string): string => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
/** What a string gives the code to look a key up by: itself, and its parts for one that is no sentence. */
const tokens = (s: string): string[] => (s.length > 400 ? [] : [s, ...(/\p{L}+ \p{L}+ \p{L}/u.test(s) ? [] : s.split(/[^\p{L}\p{N}_]+/u))]).map(plainName).filter((x) => x !== "");

/** The string methods that give the same line back, changed a little. */
const SAME = new Set(["replace", "replaceAll", "trim", "trimEnd", "trimStart", "slice", "substring", "toUpperCase", "toLowerCase", "normalize", "padEnd", "padStart", "concat", "toString", "valueOf"]);
/** A record's maker is followed apart at each call, this many of them inside one another. */
const DEEP = 6;
const ASKS = new Set(["includes", "startsWith", "endsWith", "indexOf", "lastIndexOf", "localeCompare", "charCodeAt", "codePointAt", "search", "test"]);

/** After a site where a record went out whole, for what hangs from it. */
const WHOLE = "*";

export function follow(src: Source, entries: readonly Entry[], held: readonly Entry[] = []): Asked {
  const queue: [(v: Val) => void, Val][] = [];
  const add = (to: Var, v: Val): void => {
    if (to.vals.has(v)) return;
    to.vals.add(v);
    for (const f of to.subs) queue.push([f, v]);
  };
  const on = (of: Var, f: (v: Val) => void): void => {
    of.subs.push(f);
    for (const v of of.vals) queue.push([f, v]);
  };
  const flow = (from: Var, to: Var): void => {
    if (from === to || from.to.has(to)) return;
    from.to.add(to);
    on(from, (v) => add(to, v));
  };
  const holding = (...vals: Val[]): Var => {
    const v = new Var();
    for (const x of vals) v.vals.add(x);
    return v;
  };
  const ANY = holding("any");
  const PLAIN = holding("plain");

  // ---- What is asked for -------------------------------------------------------------------------------------------

  const by = new Map<Line, Set<string>>();
  const alone = new Map<Line, Set<string>>();
  const madeIn = new Map<Line, string>();
  const note = (of: Map<Line, Set<string>>, line: Line, site: string): void => {
    const had = of.get(line);
    if (had === undefined) of.set(line, new Set([site]));
    else had.add(site);
  };
  const read = (s: Str, path: string): void => {
    if (s.line === null) return;
    if (!path.endsWith(WHOLE)) note(alone, s.line, path);
    note(by, s.line, path.endsWith(WHOLE) ? path.slice(0, -WHOLE.length) : path);
  };
  /** Every string that went out, and so may come back from there. */
  const gone = new Set<string>();
  /** It goes out of the game's own code: all that hangs from it may be read there, and its functions called. */
  const out = (v: Var, path: string): void => {
    if (v === ANY || v === PLAIN || v.out.has(path)) return;
    v.out.add(path);
    on(v, (x) => outVal(x, path));
  };
  const outVal = (x: Val, path: string): void => {
    if (x === "any" || x === "plain") return;
    if (x.t === "str") return gone.add(x.text), read(x, path);
    if (x.t === "fn") return outFn(x);
    if (x.out.has(path)) return;
    x.out.add(path);
    names(x);
    // A list hands out each thing in it; a record, whatever of it is read there.
    const held = x.array || path.endsWith(WHOLE) ? path : `${path}${WHOLE}`;
    eachProp(x, (_, s) => out(s.v, held));
    out(x.rest, held);
    if (x.keys !== null) out(x.keys, held);
  };
  const outFn = (f: Fn): void => {
    if (f.out) return;
    f.out = true;
    for (const p of f.params) add(p, "any");
    add(f.rest.rest, "any");
    live(f);
    out(f.ret, siteOf(f.path, f.node.start));
  };

  // ---- Records -----------------------------------------------------------------------------------------------------

  const obj = (array = false, keys: Var | null = null): Obj => ({ t: "obj", array, keys, props: new Map(), onProp: [], rest: new Var(), all: null, out: new Set() });
  const slot = (o: Obj, name: string, from: number): Slot => {
    let s = o.props.get(name);
    if (s === undefined) {
      o.props.set(name, (s = { v: new Var(), from: new Set([from]) }));
      for (const f of o.onProp) f(name, s);
    } else s.from.add(from);
    return s;
  };
  const eachProp = (o: Obj, f: (name: string, s: Slot) => void): void => {
    o.onProp.push(f);
    for (const [name, s] of [...o.props]) f(name, s);
  };
  /** Everything a record or an array holds. */
  const inside = (o: Obj): Var => {
    if (o.all !== null) return o.all;
    const all = (o.all = new Var());
    eachProp(o, (_, s) => flow(s.v, all));
    flow(o.rest, all);
    return all;
  };
  const listOf = (v: Var): Var => {
    const a = obj(true);
    flow(v, a.rest);
    return holding(a);
  };
  const get = (base: Var, name: string, to: Var, from = 0): void =>
    on(base, (b) => {
      if (b === "any") return add(to, "any");
      if (b === "plain" || b.t === "str" || b.t === "fn") return name === "length" ? add(to, "plain") : b !== "plain" && b.t === "fn" ? add(to, "any") : undefined;
      if (name === "length" || name === "size") return add(to, "plain");
      if (b.array && !/^\d+$/.test(name)) return;
      flow(slot(b, name, from).v, to);
      flow(b.rest, to);
    });
  /** The entries a key nobody can tell may be of: settled when all else has been followed (`named`). */
  const unsure: { readonly o: Obj; readonly to: Var; readonly given: Set<string> }[] = [];
  const lookedUp = new Map<Obj, Set<Var>>();
  const getBy = (base: Var, key: Var, to: Var): void =>
    on(base, (b) => {
      if (b === "any" || b === "plain") return add(to, "any");
      if (b.t === "str") return add(to, "any");
      if (b.t === "fn") return add(to, "any");
      if (b.array) return flow(inside(b), to);
      flow(b.rest, to);
      on(key, (k) => {
        if (typeof k === "object" && k.t === "str") return flow(slot(b, k.text, 0).v, to);
        const had = lookedUp.get(b) ?? new Set();
        if (had.has(to)) return;
        lookedUp.set(b, had.add(to));
        unsure.push({ o: b, to, given: new Set() });
      });
    });
  const put = (base: Var, name: string | null, key: Var | null, v: Var, path: string): void =>
    on(base, (b) => {
      if (typeof b === "string" || b.t !== "obj") return out(v, path);
      if (name !== null) flow(v, slot(b, name, 0).v);
      else {
        flow(v, b.rest);
        if (key !== null) on(key, (k) => { if (typeof k === "object" && k.t === "str") flow(v, slot(b, k.text, 0).v); });
      }
    });
  /** What a loop over it gives. */
  const each = (of: Var): Var => {
    const r = new Var();
    const pair = obj(true);
    on(of, (v) => {
      if (typeof v === "string" || v.t !== "obj") return add(r, "any");
      if (v.keys === null) return flow(inside(v), r);
      flow(v.keys, slot(pair, "0", 0).v);
      flow(v.rest, slot(pair, "1", 0).v);
      add(r, pair);
      // A Set's values are its own.
      flow(v.rest, r);
    });
    return r;
  };
  const spread = (from: Var, to: Obj): void =>
    on(from, (v) => {
      if (typeof v === "string") return v === "any" ? add(to.rest, "any") : undefined;
      if (v.t !== "obj") return;
      if (to.array) return flow(inside(v), to.rest);
      eachProp(v, (name, s) => {
        const mine = slot(to, name, 0);
        mine.from.delete(0);
        for (const f of s.from) mine.from.add(f);
        flow(s.v, mine.v);
      });
      flow(v.rest, to.rest);
    });

  // ---- Names -------------------------------------------------------------------------------------------------------

  /** Where each key and each short string is named: the records that have it as a key (by where they begin), 0 for a value. */
  const namedIn = new Map<string, Set<number>>();
  const tags = new Set<string>();
  /** Each short string and each key as it is written, whole. */
  const whole = new Set<string>();
  const made: (readonly string[])[] = [];
  const name = (s: string, owner: number): void => {
    const had = namedIn.get(s);
    if (had === undefined) namedIn.set(s, new Set([owner]));
    // Once it is a value, whose key it is asks nobody.
    else if (!had.has(0)) had.add(owner);
  };
  const namesSeen = new Set<Obj>();
  /** Somebody goes through its keys: each is a string the code holds. */
  const names = (o: Obj): void => {
    if (o.array || namesSeen.has(o)) return;
    namesSeen.add(o);
    eachProp(o, (n) => name(plainName(n), 0));
  };
  let objects = 1;
  const ownerOf = new Map<Node, number>();
  const owner = (n: Node): number => {
    let i = ownerOf.get(n);
    if (i === undefined) ownerOf.set(n, (i = objects++));
    return i;
  };
  /** Every key a record is written with. */
  const keys = new Set<string>();
  /** How many times each short string is written. */
  const written = new Map<string, number>();
  const gather = (n: Node, path: string): void => {
    if (n.type === "ObjectExpression") for (const p of n["properties"] as readonly Node[]) if (p.type === "Property" && !p["computed"]) {
      const key = String(p["key"].name ?? p["key"].value);
      whole.add(key);
      tags.add(key);
      keys.add(key);
      name(plainName(key), owner(n));
    }
    if (n.type === "Literal" && typeof n["value"] === "string") {
      if (n["value"].length < 40) written.set(n["value"], (written.get(n["value"]) ?? 0) + 1);
      if (n["value"].length < 40) whole.add(n["value"]);
      for (const t of tokens(n["value"])) name(t, 0);
    }
    if (n.type === "BinaryExpression" && /^[!=]==?$/.test(n["operator"])) for (const x of [n["left"], n["right"]] as readonly Node[]) if (x.type === "Literal") tags.add(String(x["value"]));
    if (n.type === "SwitchCase" && n["test"]?.type === "Literal") tags.add(String(n["test"].value));
    if (n.type === "JSXAttribute" && n["value"] === null) return;
    if (n.type === "TemplateLiteral" && n["expressions"].length > 0 && src.line(path, n.start) === null) made.push((n["quasis"] as readonly Node[]).map((q) => String(q["value"].cooked ?? "")));
    if (n.type === "BinaryExpression" && n["operator"] === "+") {
      const parts: string[] = [""];
      const walk = (x: Node): void => {
        if (x.type === "BinaryExpression" && x["operator"] === "+") return walk(x["left"]), walk(x["right"]);
        const t = x.type === "Literal" ? textOf(x) : null;
        if (t === null) parts.push("");
        else parts[parts.length - 1] += t;
      };
      walk(n);
      if (parts.length > 1 && parts.length < 5) made.push(parts);
    }
    under(n, (c, key) => { if (!(n.type === "Property" && key === "key" && !n["computed"])) gather(c, path); });
  };
  /** Whether a string of the code names it, or one that somebody made of a record's keys; else the records alone that have it as a key. */
  const asValue = (k: string): boolean => namedIn.get(k)?.has(0) === true;
  /**
   * `act${n}`, `on-${kind}`: each thing put in is a number or a name of its own. `${kind}${Size}`, which has no word of
   * its own, makes only what two whole strings of the code make. Asked again only once there are more names.
   */
  const makeable = new Map<string, { readonly yes: boolean; readonly at: number }>();
  const isMade = (k: string): boolean => {
    const had = makeable.get(k);
    if (had !== undefined && (had.yes || had.at === namedIn.size + whole.size + made.length)) return had.yes;
    const piece = (x: string, bare: boolean): boolean => /^\d+$/.test(x) || (bare ? whole.has(x) || whole.has(x[0]!.toLowerCase() + x.slice(1)) : namedIn.has(plainName(x)));
    const from = (at: number, parts: readonly string[], i: number, bare: boolean): boolean => {
      if (!k.startsWith(parts[i]!, at)) return false;
      const start = at + parts[i]!.length;
      if (i === parts.length - 1) return start === k.length;
      for (let end = start + 1; end <= k.length; end++) if (piece(k.slice(start, end), bare) && from(end, parts, i + 1, bare)) return true;
      return false;
    };
    const yes = made.some((p) => p.length < 5 && (p.at(-1) === "" || k.endsWith(p.at(-1)!)) && from(0, p, 0, p.every((x) => x === "")));
    makeable.set(k, { yes, at: namedIn.size + whole.size + made.length });
    return yes;
  };
  const isNamed = (key: string, but: ReadonlySet<number>): boolean => {
    const k = plainName(key);
    if (k === "" || /^\d+$/.test(k) || asValue(k)) return true;
    for (const o of namedIn.get(k) ?? []) if (!but.has(o)) return true;
    return isMade(key);
  };

  // ---- Modules -----------------------------------------------------------------------------------------------------

  const modules = new Map<string, Module>();
  const reached = new Set<string>();
  const loaded: { readonly from: string; readonly patterns: readonly string[] }[] = [];
  let open = false;
  const held2: (() => void)[] = [];

  const load = (path: string): Module | null => {
    const had = modules.get(path);
    if (had !== undefined) return had;
    const file = src.module(path);
    if (file === null) return null;
    const m: Module = { path, program: "program" in file ? file.program : null, scope: new Scope(null), exports: new Map(), stars: [], live: false };
    modules.set(path, m);
    if ("json" in file) {
      const v = jsonVar(file.json, !src.lists(path));
      m.exports.set("default", v);
      on(v, (x) => { if (typeof x === "object" && x.t === "obj") eachProp(x, (n, s) => m.exports.set(n, s.v)); });
      return m;
    }
    gather(file.program, path);
    hoist(file.program["body"], m.scope, { path, fn: null, site: siteOf(path, null) });
    for (const s of file.program["body"] as readonly Node[]) {
      if (s["exportKind"] === "type") continue;
      if (s.type === "ExportNamedDeclaration") {
        if (s["declaration"] != null) for (const n of declared(s["declaration"])) m.exports.set(n, m.scope.own(n));
        for (const x of s["specifiers"] as readonly Node[]) {
          if (x["exportKind"] === "type") continue;
          const [local, as] = [String(x["local"].name ?? x["local"].value), String(x["exported"].name ?? x["exported"].value)];
          m.exports.set(as, s["source"] == null ? m.scope.own(local) : imported(path, s["source"].value, local));
        }
      } else if (s.type === "ExportDefaultDeclaration") m.exports.set("default", new Var());
      else if (s.type === "ExportAllDeclaration") {
        if (s["exported"] != null) m.exports.set(String(s["exported"].name ?? s["exported"].value), imported(path, s["source"].value, null));
        else m.stars.push(s["source"].value);
      }
    }
    return m;
  };
  const jsonVar = (x: unknown, names: boolean): Var => {
    if (typeof x === "string") { written.set(x, (written.get(x) ?? 0) + 1); if (names) for (const t of tokens(x)) name(t, 0); return holding({ t: "str", text: x, line: null }); }
    if (x === null || typeof x !== "object") return PLAIN;
    const o = obj(Array.isArray(x));
    const own = objects++;
    for (const [k, v] of Object.entries(x)) {
      if (names && !Array.isArray(x)) name(plainName(k), own);
      flow(jsonVar(v, names), slot(o, k, own).v);
    }
    return holding(o);
  };
  /** A module's export by name, through `export *`; null when it has none. */
  const exported = (m: Module, n: string, seen = new Set<Module>()): Var | null => {
    const own = m.exports.get(n);
    if (own !== undefined || seen.has(m)) return own ?? null;
    seen.add(m);
    for (const s of m.stars) {
      const to = src.resolve(m.path, s);
      const next = to === null ? null : load(to);
      if (next === null) continue;
      const v = exported(next, n, seen);
      if (v !== null) return run(next), v;
    }
    return null;
  };
  /** What an import binds: the export itself, all of them for a namespace, or anything for a module that is not the game's. */
  const imported = (from: string, spec: string, n: string | null): Var => {
    const to = src.resolve(from, spec);
    if (to === null) return ANY;
    const bound = new Var();
    const bind = (): void => {
      const m = load(to);
      if (m === null) return add(bound, "any");
      run(m);
      if (n === null) return add(bound, namespace(m));
      const v = exported(m, n);
      if (v === null) add(bound, "any");
      else flow(v, bound);
    };
    if (!open && src.later(to) && !src.later(from)) held2.push(bind);
    else bind();
    return bound;
  };
  const namespace = (m: Module, seen = new Set<Module>()): Obj => {
    const o = obj();
    const take = (x: Module): void => {
      if (seen.has(x)) return;
      seen.add(x);
      for (const [n, v] of x.exports) flow(v, slot(o, n, 0).v);
      for (const s of x.stars) {
        const to = src.resolve(x.path, s);
        const next = to === null ? null : load(to);
        if (next !== null) run(next), take(next);
      }
    };
    take(m);
    return o;
  };
  const run = (m: Module): void => {
    if (m.live) return;
    m.live = true;
    reached.add(m.path);
    if (m.program === null) return;
    const at: At = { path: m.path, fn: null, site: siteOf(m.path, null) };
    for (const s of m.program["body"] as readonly Node[]) {
      if (s.type === "ImportDeclaration") {
        if (s["importKind"] === "type") continue;
        const spec = s["source"].value as string;
        const specs = (s["specifiers"] as readonly Node[]).filter((x) => x["importKind"] !== "type");
        if (specs.length === 0 && s["specifiers"].length > 0) continue;
        if (specs.length === 0) imported(m.path, spec, null);
        for (const x of specs) flow(imported(m.path, spec, x.type === "ImportDefaultSpecifier" ? "default" : x.type === "ImportNamespaceSpecifier" ? null : String(x["imported"].name ?? x["imported"].value)), m.scope.own(x["local"].name));
      }
      if (s.type === "ExportAllDeclaration" && s["exportKind"] !== "type") imported(m.path, s["source"].value, null);
    }
    for (const s of m.program["body"] as readonly Node[]) {
      if (s.type === "ExportNamedDeclaration") { if (s["declaration"] != null) statement(s["declaration"], m.scope, at); }
      else if (s.type === "ExportDefaultDeclaration") {
        const d = s["declaration"] as Node;
        flow(/^(?:Function|Class)Declaration$/.test(d.type) ? (d["id"] == null ? value({ ...d, type: d.type.replace("Declaration", "Expression") }, m.scope, at) : (statement(d, m.scope, at), m.scope.own(d["id"].name))) : value(d, m.scope, at), m.exports.get("default")!);
      } else if (!/^(?:Import|ExportAll)Declaration$/.test(s.type)) statement(s, m.scope, at);
    }
  };

  // ---- Statements --------------------------------------------------------------------------------------------------

  /** The names a declaration or a pattern binds. */
  const declared = (n: Node | null): string[] => {
    if (n === null) return [];
    switch (n.type) {
      case "Identifier": return [n["name"]];
      case "VariableDeclaration": return (n["declarations"] as readonly Node[]).flatMap((d) => declared(d["id"]));
      case "FunctionDeclaration": case "ClassDeclaration": case "TSEnumDeclaration": return declared(n["id"]);
      case "ObjectPattern": return (n["properties"] as readonly Node[]).flatMap((p) => declared(p.type === "RestElement" ? p["argument"] : p["value"]));
      case "ArrayPattern": return (n["elements"] as readonly (Node | null)[]).flatMap(declared);
      case "AssignmentPattern": return declared(n["left"]);
      case "RestElement": return declared(n["argument"]);
      default: return [];
    }
  };
  const hoist = (body: readonly Node[], scope: Scope, at: At): void => {
    for (const s0 of body) {
      const s = /^Export(?:Named|Default)Declaration$/.test(s0.type) && s0["declaration"] != null ? (s0["declaration"] as Node) : s0;
      if (/^(?:Variable|Class|TSEnum)Declaration$/.test(s.type)) for (const n of declared(s)) scope.own(n);
      if (s.type === "FunctionDeclaration" && s["id"] !== null && s["body"] != null) add(scope.own(s["id"].name), fnOf(s, scope, at));
    }
  };
  const block = (body: readonly Node[], up: Scope, at: At): void => {
    const scope = new Scope(up);
    hoist(body, scope, at);
    for (const s of body) statement(s, scope, at);
  };
  const statement = (n: Node | null, scope: Scope, at: At): void => {
    if (n === null || n === undefined) return;
    switch (n.type) {
      case "BlockStatement": return block(n["body"], scope, at);
      case "ExpressionStatement": return void value(n["expression"], scope, at);
      case "VariableDeclaration":
        for (const d of n["declarations"] as readonly Node[]) {
          for (const x of declared(d["id"])) scope.own(x);
          if (d["init"] != null) bind(d["id"], value(d["init"], scope, at), scope, at);
        }
        return;
      case "ReturnStatement":
        if (n["argument"] !== null && at.fn !== null) flow(value(n["argument"], scope, at), at.fn.ret);
        return;
      case "IfStatement": value(n["test"], scope, at); statement(n["consequent"], scope, at); return statement(n["alternate"], scope, at);
      case "SwitchStatement": {
        value(n["discriminant"], scope, at);
        const inner = new Scope(scope);
        const cases = n["cases"] as readonly Node[];
        for (const c of cases) hoist(c["consequent"], inner, at);
        for (const c of cases) {
          if (c["test"] !== null) value(c["test"], inner, at);
          for (const s of c["consequent"] as readonly Node[]) statement(s, inner, at);
        }
        return;
      }
      case "ForStatement": {
        const inner = new Scope(scope);
        if (n["init"]?.type === "VariableDeclaration") statement(n["init"], inner, at);
        else if (n["init"] != null) value(n["init"], inner, at);
        if (n["test"] != null) value(n["test"], inner, at);
        if (n["update"] != null) value(n["update"], inner, at);
        return statement(n["body"], inner, at);
      }
      case "ForOfStatement":
      case "ForInStatement": {
        const inner = new Scope(scope);
        const of = value(n["right"], scope, at);
        const got = n.type === "ForOfStatement" ? each(of) : keysOf(of);
        const left = n["left"] as Node;
        if (left.type === "VariableDeclaration") {
          for (const x of declared(left)) inner.own(x);
          bind(left["declarations"][0].id, got, inner, at);
        } else bind(left, got, inner, at);
        return statement(n["body"], inner, at);
      }
      case "WhileStatement": case "DoWhileStatement": value(n["test"], scope, at); return statement(n["body"], scope, at);
      case "TryStatement":
        statement(n["block"], scope, at);
        if (n["handler"] != null) {
          const inner = new Scope(scope);
          if (n["handler"].param != null) { for (const x of declared(n["handler"].param)) inner.own(x); bind(n["handler"].param, ANY, inner, at); }
          statement(n["handler"].body, inner, at);
        }
        return statement(n["finalizer"], scope, at);
      case "ThrowStatement": return out(value(n["argument"], scope, at), at.site);
      case "LabeledStatement": return statement(n["body"], scope, at);
      case "ClassDeclaration": classOf(n, scope, at); return add(scope.own(n["id"].name), "any");
      case "TSEnumDeclaration": {
        const o = obj();
        for (const x of (n["body"]?.members ?? n["members"] ?? []) as readonly Node[]) flow(x["initializer"] == null ? PLAIN : value(x["initializer"], scope, at), slot(o, String(x["id"].name ?? x["id"].value), owner(n)).v);
        return add(scope.own(n["id"].name), o);
      }
      default: return;
    }
  };
  /** A class is not followed: what its methods give may be read by anybody. */
  const classOf = (n: Node, scope: Scope, at: At): void => {
    if (n["superClass"] != null) value(n["superClass"], scope, at);
    for (const x of n["body"].body as readonly Node[]) {
      if (x.type === "StaticBlock") block(x["body"], scope, at);
      else if (x["computed"] && x["key"] != null) value(x["key"], scope, at);
      if (x["value"] == null) continue;
      if (x.type === "MethodDefinition") { if (x["value"].body != null) outFn(fnOf(x["value"], scope, at)); }
      else out(value(x["value"], scope, at), at.site);
    }
  };
  const bind = (to: Node | null, v: Var, scope: Scope, at: At): void => {
    if (to === null) return;
    switch (to.type) {
      case "Identifier": { const x = scope.find(to["name"]); return x === null ? out(v, at.site) : flow(v, x); }
      case "AssignmentPattern": bind(to["left"], v, scope, at); return bind(to["left"], value(to["right"], scope, at), scope, at);
      case "ObjectPattern":
        for (const p of to["properties"] as readonly Node[]) {
          if (p.type === "RestElement") { bind(p["argument"], v, scope, at); continue; }
          const got = new Var();
          if (p["computed"]) getBy(v, value(p["key"], scope, at), got);
          else get(v, String(p["key"].name ?? p["key"].value), got);
          bind(p["value"], got, scope, at);
        }
        return;
      case "ArrayPattern":
        for (const [i, p] of (to["elements"] as readonly (Node | null)[]).entries()) {
          if (p === null) continue;
          if (p.type === "RestElement") { bind(p["argument"], v, scope, at); continue; }
          const got = new Var();
          on(v, (x) => {
            if (typeof x === "string" || x.t !== "obj") return add(got, "any");
            if (x.array) { flow(slot(x, String(i), 0).v, got); flow(x.rest, got); } else flow(each(holding(x)), got);
          });
          bind(p, got, scope, at);
        }
        return;
      case "MemberExpression": {
        const base = value(to["object"], scope, at);
        return to["computed"] ? put(base, null, value(to["property"], scope, at), v, at.site) : put(base, to["property"].name, null, v, at.site);
      }
      case "TSAsExpression": case "TSNonNullExpression": case "TSSatisfiesExpression": return bind(to["expression"], v, scope, at);
      default: return out(v, at.site);
    }
  };

  // ---- Functions ---------------------------------------------------------------------------------------------------

  const paramOf = (p: Node): Node => (p.type === "TSParameterProperty" ? p["parameter"] : p);
  const paramsOf = (n: Node): readonly Node[] => ((Array.isArray(n["params"]) ? n["params"] : (n["params"]?.items ?? [])) as readonly Node[]).map(paramOf).filter((p) => !(p.type === "Identifier" && p["name"] === "this"));
  const fnOf = (n: Node, scope: Scope, at: At): Fn => ({ t: "fn", node: n, scope, path: at.path, params: paramsOf(n).map(() => new Var()), rest: obj(true), ret: new Var(), deep: 0, live: false, out: false });
  const bare = (n: Node): Node => (/^(?:Parenthesized|TSAs|TSSatisfies|TSNonNull)Expression$/.test(n.type) ? bare(n["expression"]) : n);
  /** `(key, title) => ({ key, title })`: the record it gives at one call is not the one it gives at another. */
  const isMaker = (f: Fn): boolean => f.node.type === "ArrowFunctionExpression" && f.node["body"].type !== "BlockStatement" && bare(f.node["body"]).type === "ObjectExpression";
  const waiting: Fn[] = [];
  const live = (f: Fn): void => {
    if (f.live) return;
    f.live = true;
    waiting.push(f);
  };
  const enter = (f: Fn): void => {
    const scope = new Scope(f.scope);
    const at: At = { path: f.path, fn: f, site: siteOf(f.path, f.node.start) };
    const params = paramsOf(f.node);
    if (f.node.type === "FunctionExpression" && f.node["id"] != null) add(scope.own(f.node["id"].name), f);
    for (const p of params) for (const n of declared(p)) scope.own(n);
    for (const [i, p] of params.entries()) {
      if (p.type === "RestElement") bind(p["argument"], holding(f.rest), scope, at);
      else bind(p, f.params[i]!, scope, at);
    }
    const body = f.node["body"] as Node | null;
    if (body === null || body === undefined) return;
    if (body.type === "BlockStatement") block(body["body"], scope, at);
    else flow(value(body, scope, at), f.ret);
  };
  /** How deep a maker called there is, or 0 where it is not followed apart: in what the game does once it has loaded, one record for all calls will do. */
  const deepAt = (at: At): number => (at.fn === null ? 1 : at.fn.deep === 0 || at.fn.deep >= DEEP ? 0 : at.fn.deep + 1);
  const call = (f: Var, args: readonly Arg[], to: Var, at: At): void =>
    on(f, (x) => {
      if (typeof x === "string" || x.t !== "fn") {
        for (const a of args) out(a.v, at.site);
        return add(to, "any");
      }
      const deep = deepAt(at);
      if (deep > 0 && isMaker(x)) x = { ...x, params: x.params.map(() => new Var()), rest: obj(true), ret: new Var(), deep, live: false, out: false };
      const params = paramsOf(x.node);
      let spreads = false;
      for (const [i, a] of args.entries()) {
        spreads ||= a.spread;
        const v = a.spread ? each(a.v) : a.v;
        for (const [j, p] of params.entries()) if (spreads ? j >= i : j === i) flow(v, p.type === "RestElement" ? x.rest.rest : x.params[j]!);
        if (params.at(-1)?.type === "RestElement" && i >= params.length) flow(v, x.rest.rest);
      }
      live(x);
      flow(x.node["generator"] === true ? listOf(x.ret) : x.ret, to);
    });

  const keysOf = (of: Var): Var => {
    const r = new Var();
    on(of, (v) => {
      if (typeof v === "string" || v.t !== "obj") return add(r, "any");
      if (v.array) return add(r, "plain");
      names(v);
      eachProp(v, (n) => add(r, keyStr(n)));
      on(v.rest, () => add(r, "any"));
    });
    return r;
  };
  const keyStrs = new Map<string, Str>();
  const keyStr = (n: string): Str => {
    let s = keyStrs.get(n);
    if (s === undefined) keyStrs.set(n, (s = { t: "str", text: n, line: null }));
    return s;
  };

  /** `Object.entries(x)` and its kin; null for one that is not known. */
  const known = (base: string, method: string, args: readonly Arg[], at: At): Var | null => {
    const a = args[0]?.v;
    if (base === "Math" || base === "Number") return args.length === 0 ? PLAIN : null;
    if (a === undefined || args.some((x) => x.spread)) return null;
    switch (`${base}.${method}`) {
      case "Object.freeze": case "Object.seal": return a;
      case "Object.keys": return listOf(keysOf(a));
      case "Object.values": { const r = new Var(); on(a, (v) => (typeof v === "object" && v.t === "obj" ? flow(inside(v), r) : add(r, "any"))); return listOf(r); }
      case "Object.entries": {
        const [list, some] = [obj(true), obj(true)];
        on(a, (v) => {
          if (typeof v === "string" || v.t !== "obj") return add(list.rest, "any");
          if (v.array) { add(slot(some, "0", 0).v, "plain"); flow(inside(v), slot(some, "1", 0).v); return add(list.rest, some); }
          names(v);
          eachProp(v, (n, s) => {
            const pair = obj(true);
            add(slot(pair, "0", 0).v, keyStr(n));
            flow(s.v, slot(pair, "1", 0).v);
            add(list.rest, pair);
          });
          on(v.rest, () => {
            add(slot(some, "0", 0).v, "any");
            flow(v.rest, slot(some, "1", 0).v);
            add(list.rest, some);
          });
        });
        return holding(list);
      }
      case "Object.fromEntries": {
        const o = obj();
        on(each(a), (pair) => {
          if (typeof pair === "string" || pair.t !== "obj") return add(o.rest, "any");
          const [k, v] = [new Var(), new Var()];
          get(holding(pair), "0", k);
          get(holding(pair), "1", v);
          on(k, (x) => flow(v, typeof x === "object" && x.t === "str" ? slot(o, x.text, 0).v : o.rest));
        });
        return holding(o);
      }
      case "Object.assign": {
        for (const x of args.slice(1)) on(a, (v) => (typeof v === "object" && v.t === "obj" ? spread(x.v, v) : out(x.v, at.site)));
        return a;
      }
      case "Array.isArray": return PLAIN;
      case "Array.from": {
        const list = obj(true);
        const of = each(a);
        if (args[1] === undefined) flow(of, list.rest);
        else call(args[1].v, [{ v: of, spread: false }, { v: PLAIN, spread: false }], list.rest, at);
        return holding(list);
      }
      default: return null;
    }
  };
  const one = (v: Var): Arg => ({ v, spread: false });
  /** What a test of a list may let through, settled when all else has been followed (`mayPass`). */
  const tested: { readonly test: Fn; readonly at: At; readonly el: Obj; readonly to: Var; given: boolean }[] = [];
  /** `s.key === key`, and any such joined by `||` and `&&`: a test that can say no by what is written in a record. */
  const isTest = (n0: Node, param: string): boolean => {
    const n = bare(n0);
    if (n.type === "LogicalExpression") return n["operator"] === "||" ? isTest(n["left"], param) && isTest(n["right"], param) : n["operator"] === "&&" && (isTest(n["left"], param) || isTest(n["right"], param));
    return n.type === "BinaryExpression" && n["operator"] === "===" && fieldIn(n, param) !== null;
  };
  const fieldIn = (n: Node, param: string): { readonly field: string; readonly other: Node } | null => {
    for (const [a, b] of [[n["left"], n["right"]], [n["right"], n["left"]]] as const) {
      const m = bare(a);
      if (m.type === "MemberExpression" && !m["computed"] && m["object"].type === "Identifier" && m["object"]["name"] === param) return { field: m["property"].name, other: bare(b) };
    }
    return null;
  };
  /** `find` and `filter`: what may pass goes to `to`, or into the one list `filter` gives. */
  const passing = (all: Var, f: Var, to: Var, at: At, lists: { readonly of: Obj; readonly list: Obj } | null): void => {
    call(f, [one(all), one(PLAIN)], new Var(), at);
    on(f, (test) => {
      const param = typeof test === "object" && test.t === "fn" && test.node["body"]?.type !== "BlockStatement" ? named1(test) : null;
      if (typeof test === "string" || test.t !== "fn" || param === null || !isTest(test.node["body"], param)) return lists === null ? flow(all, to) : add(to, lists.of);
      const into = lists === null ? to : lists.list.rest;
      if (lists !== null) add(to, lists.list);
      on(all, (el) => (typeof el === "string" || el.t !== "obj" || el.array ? add(into, el) : void tested.push({ test, at, el, to: into, given: false })));
    });
  };
  const named1 = (f: Fn): string | null => { const p = paramsOf(f.node)[0]; return p?.type === "Identifier" ? p["name"] : null; };
  /** What a test compares a field with, followed once for each function that tests. */
  const others = new Map<Fn, Map<Node, Var>>();
  const otherOf = (test: Fn, n: Node, at: At): Var => {
    const had = others.get(test) ?? new Map<Node, Var>();
    others.set(test, had);
    const v = had.get(n) ?? value(n, test.scope, at);
    had.set(n, v);
    return v;
  };
  const mayPass = (n0: Node, param: string, el: Obj, test: Fn, at: At): boolean => {
    const n = bare(n0);
    if (n.type === "LogicalExpression" && n["operator"] !== "??") {
      const [a, b] = [mayPass(n["left"], param, el, test, at), mayPass(n["right"], param, el, test, at)];
      return n["operator"] === "||" ? a || b : a && b;
    }
    const it = n.type === "BinaryExpression" && n["operator"] === "===" ? fieldIn(n, param) : null;
    if (it === null || el.rest.vals.size > 0) return true;
    const own = [...(el.props.get(it.field)?.v.vals ?? [])];
    const mine = own.flatMap((v) => (typeof v === "object" && v.t === "str" ? [v.text] : []));
    if (mine.length < own.length || (own.length === 0 && it.other.type !== "Literal")) return true;
    const text = textOf(it.other);
    if (text !== null && !(it.other["expressions"]?.length > 0)) return mine.includes(text);
    if (it.other.type !== "Identifier" && it.other.type !== "MemberExpression") return true;
    const other = otherOf(test, it.other, at).vals;
    // From outside comes only what went out, or what is written or made in some other place.
    return [...other].some((v) => (v === "plain" ? false : typeof v === "object" && v.t === "str" ? mine.includes(v.text) : mine.some((x) => gone.has(x) || (written.get(x) ?? 0) > 1 || whole.has(x) === false || keys.has(x) || isMade(x))));
  };
  /**
   * A method of an array, a Map or a Set. `site`: the one list, and the one pair in it, that this call gives whatever it is
   * called on, so that a list made from itself round a loop is one list.
   */
  const listMethod = (o: Obj, method: string, args: readonly Arg[], to: Var, at: At, site: { readonly list: Obj; readonly pair: Obj }): void => {
    const { list, pair } = site;
    const all = o.keys === null ? inside(o) : o.rest;
    const f = args[0]?.v ?? PLAIN;
    const self = holding(o);
    switch (method) {
      case "map":
        add(to, list);
        return on(f, (x) => {
          // Of a list of records, each has its own record of what a maker makes of it.
          if (typeof x === "object" && x.t === "fn" && isMaker(x) && deepAt(at) > 0) return on(all, (el) => call(holding(x), [one(holding(el)), one(PLAIN), one(self)], list.rest, at));
          return call(holding(x), [one(all), one(PLAIN), one(self)], list.rest, at);
        });
      case "flatMap": { const got = new Var(); add(to, list); on(got, (v) => (typeof v === "object" && v.t === "obj" && v.array ? flow(inside(v), list.rest) : add(list.rest, v))); return call(f, [one(all), one(PLAIN), one(self)], got, at); }
      case "filter": return passing(all, f, to, at, { of: o, list });
      case "sort": case "toSorted": add(to, o); return args.length === 0 ? undefined : call(f, [one(all), one(all)], new Var(), at);
      case "slice": case "reverse": case "toReversed": case "values": if (o.keys === null) return add(to, o); flow(o.rest, list.rest); return add(to, list);
      case "find": case "findLast": add(to, "plain"); return passing(all, f, to, at, null);
      case "at": case "pop": case "shift": return flow(all, to);
      case "some": case "every": case "findIndex": case "findLastIndex": add(to, "plain"); return call(f, [one(all), one(PLAIN)], new Var(), at);
      case "forEach": return call(f, [one(all), one(o.keys ?? PLAIN), one(self)], new Var(), at);
      case "reduce": case "reduceRight": {
        const got = new Var();
        flow(args[1]?.v ?? all, got);
        call(f, [one(got), one(all), one(PLAIN), one(self)], got, at);
        return flow(got, to);
      }
      case "includes": case "indexOf": case "lastIndexOf": case "has": case "delete": case "clear": return add(to, "plain");
      case "push": case "unshift": for (const a of args) flow(a.spread ? each(a.v) : a.v, o.rest); return add(to, "plain");
      case "concat": add(to, list); flow(all, list.rest); for (const a of args) on(a.v, (v) => (typeof v === "object" && v.t === "obj" && v.array ? flow(inside(v), list.rest) : add(list.rest, v))); return;
      case "flat": add(to, list); return on(all, (v) => (typeof v === "object" && v.t === "obj" && v.array ? flow(inside(v), list.rest) : add(list.rest, v)));
      case "join": out(all, at.site); return add(to, "any");
      case "get": return flow(o.rest, to);
      case "set": if (args[0] !== undefined && o.keys !== null) flow(args[0].v, o.keys); if (args[1] !== undefined) flow(args[1].v, o.rest); return add(to, o);
      case "add": if (args[0] !== undefined) flow(args[0].v, o.rest); return add(to, o);
      case "keys": if (o.keys === null) return add(to, "any"); flow(o.keys, list.rest); return add(to, list);
      case "entries": flow(o.keys ?? PLAIN, slot(pair, "0", 0).v); flow(all, slot(pair, "1", 0).v); add(list.rest, pair); return add(to, list);
      default:
        outVal(o, at.site);
        for (const a of args) out(a.v, at.site);
        return add(to, "any");
    }
  };
  /** What only a list has: called on something from outside, it is a list of things from outside. */
  const LISTED = new Set(["map", "flatMap", "filter", "find", "findLast", "forEach", "some", "every", "findIndex", "findLastIndex", "reduce", "reduceRight", "sort", "toSorted"]);
  const outsideList = obj(true);
  add(outsideList.rest, "any");
  const LISTS = new Set(["get", "set", "add", "has", "delete", "clear", "keys", "values", "entries", "forEach"]);
  const method = (base: Var, n: string, args: readonly Arg[], to: Var, at: At): void => {
    const site = { list: obj(true), pair: obj(true) };
    on(base, (b) => {
      if (typeof b === "object" && b.t === "obj") {
        if (b.array || (b.keys !== null && LISTS.has(n))) return listMethod(b, n, args, to, at, site);
        // A promise's, of what an async function gives: the value is followed as if it had come.
        if (n === "then") return call(args[0]?.v ?? PLAIN, [one(holding(b))], to, at);
        const f = new Var();
        get(holding(b), n, f);
        return call(f, args, to, at);
      }
      if (b === "any" && LISTED.has(n)) return listMethod(outsideList, n, args, to, at, site);
      if (typeof b === "object" && b.t === "str") {
        for (const a of args) if (!ASKS.has(n)) out(a.v, at.site);
        if (ASKS.has(n)) return add(to, "plain");
        if (n === "split") { add(site.list.rest, b); add(site.list.rest, "any"); return add(to, site.list); }
        if (SAME.has(n)) add(to, b);
        else read(b, at.site);
        return add(to, "any");
      }
      if (typeof b === "object") outFn(b);
      for (const a of args) out(a.v, at.site);
      add(to, "any");
    });
  };

  // ---- Expressions -------------------------------------------------------------------------------------------------

  const lineAt = (at: At, n: Node): Line | null => {
    const line = src.line(at.path, n.start);
    if (line !== null && at.fn !== null) madeIn.set(line, at.site);
    return line;
  };
  const value = (n: Node, scope: Scope, at: At): Var => {
    switch (n.type) {
      case "Literal": {
        if (typeof n["value"] !== "string") return PLAIN;
        return holding({ t: "str", text: n["value"], line: lineAt(at, n) });
      }
      case "TemplateLiteral": {
        for (const x of n["expressions"] as readonly Node[]) out(value(x, scope, at), at.site);
        const line = lineAt(at, n);
        const text = textOf(n) ?? "";
        if (n["expressions"].length === 0) return holding({ t: "str", text, line });
        return line === null ? ANY : holding({ t: "str", text, line }, "any");
      }
      case "Identifier": return n["name"] === "undefined" ? PLAIN : (scope.find(n["name"]) ?? ANY);
      case "ParenthesizedExpression": case "ChainExpression": case "TSAsExpression": case "TSSatisfiesExpression": case "TSNonNullExpression": case "TSTypeAssertion": case "TSInstantiationExpression":
        return value(n["expression"], scope, at);
      case "AwaitExpression": return value(n["argument"], scope, at);
      case "YieldExpression": {
        if (n["argument"] != null && at.fn !== null) { const v = value(n["argument"], scope, at); flow(n["delegate"] ? each(v) : v, at.fn.ret); }
        return ANY;
      }
      case "SequenceExpression": { const all = (n["expressions"] as readonly Node[]).map((x) => value(x, scope, at)); return all.at(-1)!; }
      case "ConditionalExpression": {
        value(n["test"], scope, at);
        const r = new Var();
        flow(value(n["consequent"], scope, at), r);
        flow(value(n["alternate"], scope, at), r);
        return r;
      }
      case "LogicalExpression": {
        const r = new Var();
        flow(value(n["left"], scope, at), r);
        flow(value(n["right"], scope, at), r);
        return r;
      }
      case "UnaryExpression": case "UpdateExpression": value(n["argument"], scope, at); return PLAIN;
      case "BinaryExpression": {
        const sides = [value(n["left"], scope, at), value(n["right"], scope, at)];
        if (n["operator"] !== "+") return PLAIN;
        for (const s of sides) out(s, at.site);
        return ANY;
      }
      case "AssignmentExpression": {
        const v = value(n["right"], scope, at);
        if (n["operator"] === "+=") { out(v, at.site); bind(n["left"], ANY, scope, at); return ANY; }
        bind(n["left"], v, scope, at);
        return v;
      }
      case "ArrayExpression": {
        const o = obj(true);
        let sure = true;
        for (const [i, x] of (n["elements"] as readonly (Node | null)[]).entries()) {
          if (x === null) continue;
          if (x.type === "SpreadElement") { sure = false; flow(each(value(x["argument"], scope, at)), o.rest); }
          else flow(value(x, scope, at), sure ? slot(o, String(i), owner(n)).v : o.rest);
        }
        return holding(o);
      }
      case "ObjectExpression": {
        const o = obj();
        for (const p of n["properties"] as readonly Node[]) {
          if (p.type === "SpreadElement") { spread(value(p["argument"], scope, at), o); continue; }
          let v: Var;
          if (p["kind"] === "get") { const f = fnOf(p["value"], scope, at); live(f); v = f.ret; }
          else if (p["kind"] === "set") { outFn(fnOf(p["value"], scope, at)); continue; }
          else v = value(p["value"], scope, at);
          if (p["computed"]) {
            const key = value(p["key"], scope, at);
            on(key, (k) => flow(v, typeof k === "object" && k.t === "str" ? slot(o, k.text, 0).v : o.rest));
          } else flow(v, slot(o, String(p["key"].name ?? p["key"].value), owner(n)).v);
        }
        return holding(o);
      }
      case "ArrowFunctionExpression": case "FunctionExpression": return holding(fnOf(n, scope, at));
      case "ClassExpression": classOf(n, scope, at); return ANY;
      case "MemberExpression": {
        const base = value(n["object"], scope, at);
        const r = new Var();
        if (n["computed"]) getBy(base, value(n["property"], scope, at), r);
        else get(base, n["property"].name, r);
        return r;
      }
      case "ImportExpression": {
        const spec = textOf(n["source"]);
        return spec === null ? ANY : imported(at.path, spec, null);
      }
      case "NewExpression": {
        const args = (n["arguments"] as readonly Node[]).map((x) => value(x.type === "SpreadElement" ? x["argument"] : x, scope, at));
        const callee = n["callee"] as Node;
        const cls = callee.type === "Identifier" && scope.find(callee["name"]) === null ? (callee["name"] as string) : null;
        if (cls === "Map" || cls === "Set") {
          const o = obj(false, new Var());
          const of = args[0] === undefined ? PLAIN : each(args[0]);
          if (cls === "Set") { if (args[0] !== undefined) flow(of, o.rest); }
          else if (args[0] !== undefined && o.keys !== null) { get(of, "0", o.keys); get(of, "1", o.rest); }
          return holding(o);
        }
        // A worker, or any other module named by its address.
        if (cls === "URL") {
          const spec = textOf(n["arguments"][0]);
          if (spec !== null) imported(at.path, spec, null);
        }
        const f = value(callee, scope, at);
        out(f, at.site);
        for (const a of args) out(a, at.site);
        return ANY;
      }
      case "TaggedTemplateExpression": {
        const r = new Var();
        value(n["quasi"], scope, at);
        out(value(n["quasi"], scope, at), at.site);
        call(value(n["tag"], scope, at), (n["quasi"].expressions as readonly Node[]).map((x) => one(value(x, scope, at))), r, at);
        return r;
      }
      case "CallExpression": {
        const args = (n["arguments"] as readonly Node[]).map((x): Arg => (x.type === "SpreadElement" ? { v: value(x["argument"], scope, at), spread: true } : one(value(x, scope, at))));
        let callee = n["callee"] as Node;
        while (/^(?:Parenthesized|TSNonNull|TSInstantiation|Chain)Expression$/.test(callee.type)) callee = callee["expression"];
        const r = new Var();
        if (callee.type === "MemberExpression" && !callee["computed"]) {
          const of = callee["object"] as Node;
          const free = of.type === "Identifier" && scope.find(of["name"]) === null ? (of["name"] as string) : null;
          const got = free === null ? null : known(free, callee["property"].name, args, at);
          if (got !== null) return got;
          if (of.type === "MetaProperty" && callee["property"].name === "glob") {
            const globs = n["arguments"][0] as Node | undefined;
            const patterns = (globs === undefined ? [] : globs.type === "ArrayExpression" ? (globs["elements"] as readonly Node[]) : [globs]).map((g) => textOf(g) ?? "");
            loaded.push({ from: at.path, patterns });
            for (const g of patterns)
              for (const file of src.glob(at.path, g)) { const m = load(file); if (m !== null) { run(m); outVal(namespace(m), at.site); } }
            return ANY;
          }
          method(value(of, scope, at), callee["property"].name, args, r, at);
          return r;
        }
        if (callee.type === "Identifier" && scope.find(callee["name"]) === null && callee["name"] === "String" && args[0] !== undefined) { flow(args[0].v, r); add(r, "any"); return r; }
        call(value(callee, scope, at), args, r, at);
        return r;
      }
      case "JSXFragment": for (const c of n["children"] as readonly Node[]) out(child(c, scope, at), at.site); return ANY;
      case "JSXElement": {
        const open2 = n["openingElement"] as Node;
        const tag = open2["name"] as Node;
        const props = obj();
        for (const a of open2["attributes"] as readonly Node[]) {
          if (a.type === "JSXSpreadAttribute") spread(value(a["argument"], scope, at), props);
          else flow(a["value"] == null ? PLAIN : child(a["value"], scope, at), slot(props, a["name"].type === "JSXNamespacedName" ? "ns" : a["name"].name, 0).v);
        }
        const kids = slot(props, "children", 0).v;
        for (const c of n["children"] as readonly Node[]) flow(child(c, scope, at), kids);
        const of = tag.type === "JSXIdentifier" && /^[a-z]/.test(tag["name"]) ? null : jsxName(tag, scope);
        if (of === null) {
          names(props);
          eachProp(props, (_, s) => out(s.v, at.site));
          out(props.rest, at.site);
          return ANY;
        }
        const drawn = new Var();
        call(of, [one(holding(props))], drawn, at);
        out(drawn, at.site);
        return ANY;
      }
      default:
        // What it does not know, it reads: every part of it may be asked for.
        under(n, (c) => out(value(c, scope, at), at.site));
        return ANY;
    }
  };
  const jsxName = (n: Node, scope: Scope): Var => {
    if (n.type !== "JSXMemberExpression") return scope.find(n["name"]) ?? ANY;
    const r = new Var();
    get(jsxName(n["object"], scope), n["property"].name, r);
    return r;
  };
  const child = (n: Node, scope: Scope, at: At): Var => {
    if (n.type === "JSXText") { const line = lineAt(at, n); return line === null ? PLAIN : holding({ t: "str", text: n["value"], line }); }
    if (n.type === "JSXExpressionContainer") return n["expression"].type === "JSXEmptyExpression" ? PLAIN : value(n["expression"], scope, at);
    if (n.type === "JSXSpreadChild") return value(n["expression"], scope, at);
    return value(n, scope, at);
  };

  // ---- To the end --------------------------------------------------------------------------------------------------

  const drain = (): void => {
    for (;;) {
      const next = queue.pop();
      if (next !== undefined) next[0](next[1]);
      else if (waiting.length > 0) enter(waiting.pop()!);
      else return;
    }
  };
  /** Follows until nothing moves, then settles the entries a key nobody can tell may be of, and goes on from those. */
  const settle = (): void => {
    for (let far = false; ; ) {
      drain();
      let moved = false;
      for (const u of unsure)
        for (const [n, s] of u.o.props)
          if (!u.given.has(n) && (isNamed(n, s.from) || (far && src.outside(n)))) {
            u.given.add(n);
            flow(s.v, u.to);
            moved = true;
          }
      for (const x of tested) if (!x.given && mayPass(x.test.node["body"], named1(x.test)!, x.el, x.test, x.at)) { x.given = true; add(x.to, x.el); moved = true; }
      if (moved || queue.length > 0) continue;
      if (far) return;
      far = true;
    }
  };
  const start = (e: Entry): void => {
    const m = load(e.path);
    if (m === null) throw new Error(`${e.path} is no module of the game's`);
    run(m);
    if (e.name === null) outVal(namespace(m), e.path);
    else {
      const v = exported(m, e.name);
      if (v !== null) out(v, e.path);
    }
  };
  for (const e of entries) start(e);
  settle();
  const first = new Set(by.keys());
  open = true;
  for (const f of held2.splice(0)) f();
  for (const e of held) start(e);
  settle();
  const nobody = new Set<number>();
  return { by, alone, madeIn, later: new Set([...by.keys()].filter((l) => !first.has(l))), modules: reached, tags, globs: loaded, named: (k) => isNamed(k, nobody) };
}

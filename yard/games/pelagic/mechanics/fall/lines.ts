// A card's rule as data (rules 12): one line is
//
//   [keep: | spent | anywhere] WHEN [WHOM] [if COND] [once | oncefight | each]: DO; DO
//   [keep:] static NAME: EXPR          (`keep: NAME=EXPR` is the same static, read from one of Maren's arms)
//
// WHEN is an event (types.ts `What`), or `cast` (a trick's effect), `act` (a follower's Act), `laid` (a source's), `fight`,
// `won`, `run` (a keepsake's, outside a turn). WHOM: me (when nothing is said), other, yours, any, kin, fry, host.
// `keep:` listens from one of Maren's arms, `spent` from the spent pile, `anywhere` from the hand and the deck too.
// COND and EXPR are numbers and names with + - * / // % == != < <= > >= `is`, and or not, `A if C else B`, ( ) and
// calls; DO is a verb's call, or `name = EXPR`, `name += EXPR`. The names and verbs are verbs/index.ts's, and nothing else.
//
// "For each" is counted as the line starts: a name marked `count` there is read once, before the line's first verb. What a
// line changes and reads again (the food, who is biggest, what its own Vent burned) is read where it stands.
//
// Compiled once to closures and kept by its text: a turn of the search runs thousands of them. `lineFaults` is what the
// content's check calls: an unknown verb, name or event is a fault in the pack, never a throw in a fight.

import type { EncSim, EnemyState } from "../../../../packages/core/src/index.ts";
import type { Cause, Face, FallState, Follower, Kept, KeywordName, What } from "../types.ts";
import { NAMES, VERBS } from "./verbs/index.ts";

export type LineWhen = What | "cast" | "act" | "laid" | "fight" | "won" | "run" | "static";
export type LineWhom = "me" | "other" | "yours" | "any" | "kin" | "fry" | "host";
export type LineWhere = "floor" | "keep" | "spent" | "anywhere";

/** A card that lies in a pile or the hand, as a line holds it. */
export type CardRef = { readonly uid: number };
/** A place of her floor, by its number. */
export type PlaceRef = { readonly place: number };
/** Who a line can be about: one of hers, a foe, a trick in an arm, a card. */
export type Body = Follower | EnemyState;
export type Bearer = Follower | Kept | CardRef;
/** What she can name as she lets a card go. */
export type Aim = Body | CardRef | PlaceRef;

/** What a line's names and verbs are read against: its bearer, and the event it hears. */
export class Ctx {
  readonly es: EncSim;
  readonly s: FallState;
  /** Who does it: the reason beside every number that comes of it. */
  readonly cause: Cause;
  me: Bearer | null = null;
  /** Whom the event happened to; in a blow or a mark, the other side of it (the foe that hit). */
  it: Body | CardRef | null = null;
  /** Whom a blow or a mark happened to, where `it` is the other side. */
  sub: Body | null = null;
  foe: EnemyState | null = null;
  aim: Aim | null = null;
  aims: readonly Aim[] = [];
  picked = 0;
  n = 0;
  blocked = false;
  /** The hit it hears was a Rake, and no strike. */
  raked = false;
  /** The counts read as the line started, and the line's own names. */
  pre: unknown[] = [];
  vars: unknown[] = [];
  /** Food burned by this line's last Vent. */
  burnt = 0;
  /** Sources this line sank, for the line that lays them again. */
  sank: number[] = [];
  /** False where a line found nothing to do, so its one time a fight is not spent. */
  did = true;
  constructor(es: EncSim, s: FallState, cause: Cause) {
    this.es = es;
    this.s = s;
    this.cause = cause;
  }
}

export type Fn = (c: Ctx) => unknown;
export type Name = { readonly get: Fn; readonly count?: true };
// biome-ignore lint/suspicious/noExplicitAny: a line's values are checked where a verb reads them
export type Verb = { readonly takes: readonly string[]; readonly need: number; readonly run: (c: Ctx, a: any, b: any, d: any, e: any) => unknown };

/** What a card picks for itself when what she named is gone, or nothing could be asked (rules 2): the hunter if it hurts, her biggest if it helps, her smallest if it sinks one. */
export type AimFor = "hurts" | "helps" | "sinks" | "spent" | null;

export type Line = {
  readonly text: string;
  readonly where: LineWhere;
  readonly when: LineWhen;
  readonly whom: LineWhom;
  readonly once: "once" | "oncefight" | "each" | null;
  /** A static's name; its value is `value`. */
  readonly name: string | null;
  readonly cond: Fn | null;
  readonly value: Fn | null;
  readonly run: ((c: Ctx) => void) | null;
  readonly aimFor: AimFor;
  /** The verbs it calls. */
  readonly calls: ReadonlySet<string>;
};

/** A line on the card it is printed on: `id` tells it from every other, for what happens once a turn or a fight. */
export type CardLine = Line & { readonly id: string };
/** A card's face, or a keepsake, compiled (data.ts `wordsOf`): its lines by the event they wait for, its statics on the floor and from an arm. */
export type Words = {
  readonly key: string;
  readonly face: Face | null;
  readonly on: Readonly<Partial<Record<LineWhen, readonly CardLine[]>>>;
  readonly statics: Readonly<Record<string, Fn>> | null;
  readonly armed: Readonly<Record<string, Fn>> | null;
  readonly keywords: ReadonlySet<KeywordName>;
  /** Its printed Gulp. */
  readonly gulp: number;
};

// ---- reading -----------------------------------------------------------------------------------------------------------

type Node =
  | { readonly t: "lit"; readonly v: number | string }
  | { readonly t: "name"; readonly v: string }
  | { readonly t: "call"; readonly f: string; readonly args: readonly Node[]; readonly kw: readonly (readonly [string, Node])[] }
  | { readonly t: "bin"; readonly op: string; readonly a: Node; readonly b: Node }
  | { readonly t: "not" | "neg"; readonly a: Node }
  | { readonly t: "if"; readonly c: Node; readonly a: Node; readonly b: Node };
type Do = { readonly set: string | null; readonly add: boolean; readonly x: Node };

const TOKEN = /\s*(?:(\d+(?:\.\d+)?)|("[^"]*"|'[^']*')|([A-Za-z_]\w*)|(\/\/|==|!=|<=|>=|\+=|[-+*/%<>()=,]))/y;

function tokens(src: string): string[] {
  const out: string[] = [];
  TOKEN.lastIndex = 0;
  const end = src.trimEnd().length;
  while (TOKEN.lastIndex < end) {
    const at = TOKEN.lastIndex;
    const m = TOKEN.exec(src);
    if (m === null) throw new Error(`cannot read "${src.slice(at)}"`);
    out.push(m[1] ?? m[2] ?? m[3] ?? m[4]!);
  }
  return out;
}

class Reader {
  private readonly src: string;
  private readonly at: string[];
  private i = 0;
  constructor(src: string) {
    this.src = src;
    this.at = tokens(src);
  }
  peek(k = 0): string | undefined {
    return this.at[this.i + k];
  }
  take(want?: string): string {
    const t = this.at[this.i];
    if (t === undefined || (want !== undefined && t !== want)) throw new Error(`"${this.src}": ${want === undefined ? "it ends too soon" : `"${want}" is missing`}`);
    this.i += 1;
    return t;
  }
  is(t: string): boolean {
    if (this.peek() !== t) return false;
    this.i += 1;
    return true;
  }
  end(): void {
    if (this.peek() !== undefined) throw new Error(`"${this.src}": "${this.peek()}" is out of place`);
  }
  expr(): Node {
    const a = this.or();
    if (!this.is("if")) return a;
    const c = this.or();
    this.take("else");
    return { t: "if", c, a, b: this.expr() };
  }
  private or(): Node {
    let a = this.and();
    while (this.is("or")) a = { t: "bin", op: "or", a, b: this.and() };
    return a;
  }
  private and(): Node {
    let a = this.not();
    while (this.is("and")) a = { t: "bin", op: "and", a, b: this.not() };
    return a;
  }
  private not(): Node {
    return this.is("not") ? { t: "not", a: this.not() } : this.compare();
  }
  private compare(): Node {
    const a = this.sum();
    const op = this.peek();
    if (op === "is") {
      this.take();
      return this.is("not") ? { t: "bin", op: "!=", a, b: this.sum() } : { t: "bin", op: "==", a, b: this.sum() };
    }
    if (op === undefined || !["==", "!=", "<", "<=", ">", ">="].includes(op)) return a;
    this.take();
    return { t: "bin", op, a, b: this.sum() };
  }
  private sum(): Node {
    let a = this.product();
    while (this.peek() === "+" || this.peek() === "-") a = { t: "bin", op: this.take(), a, b: this.product() };
    return a;
  }
  private product(): Node {
    let a = this.unary();
    while (["*", "/", "//", "%"].includes(this.peek() ?? "")) a = { t: "bin", op: this.take(), a, b: this.unary() };
    return a;
  }
  private unary(): Node {
    return this.is("-") ? { t: "neg", a: this.unary() } : this.atom();
  }
  private atom(): Node {
    if (this.is("(")) {
      const x = this.expr();
      this.take(")");
      return x;
    }
    const t = this.take();
    if (/^\d/.test(t)) return { t: "lit", v: Number(t) };
    if (/^["']/.test(t)) return { t: "lit", v: t.slice(1, -1) };
    if (!/^\w/.test(t)) throw new Error(`"${this.src}": "${t}" is out of place`);
    if (!this.is("(")) return { t: "name", v: t };
    const args: Node[] = [];
    const kw: [string, Node][] = [];
    while (!this.is(")")) {
      if (args.length + kw.length > 0) this.take(",");
      if (this.peek(1) === "=") {
        const k = this.take();
        this.take("=");
        kw.push([k, this.expr()]);
      } else args.push(this.expr());
    }
    return { t: "call", f: t, args, kw };
  }
  does(): Do {
    const next = this.peek(1);
    if (next !== "=" && next !== "+=") return { set: null, add: false, x: this.expr() };
    const set = this.take();
    this.take();
    return { set, add: next === "+=", x: this.expr() };
  }
}

// ---- compiling ---------------------------------------------------------------------------------------------------------

/** What one line's compiling gathers: its own names, and the counts it reads as it starts (null: read where they stand). */
type Scope = { readonly own: string[]; readonly counts: Fn[] | null; readonly named: string[]; readonly calls: Set<string> };

const num = (x: unknown): number => (typeof x === "number" ? x : x === true ? 1 : x === false || x === null || x === undefined ? 0 : Number.NaN);
const BIN: Readonly<Record<string, (a: unknown, b: unknown) => unknown>> = {
  "+": (a, b) => num(a) + num(b),
  "-": (a, b) => num(a) - num(b),
  "*": (a, b) => num(a) * num(b),
  "/": (a, b) => num(a) / num(b),
  "//": (a, b) => Math.floor(num(a) / num(b)),
  "%": (a, b) => ((num(a) % num(b)) + num(b)) % num(b),
  "==": (a, b) => a === b,
  "!=": (a, b) => a !== b,
  "<": (a, b) => num(a) < num(b),
  "<=": (a, b) => num(a) <= num(b),
  ">": (a, b) => num(a) > num(b),
  ">=": (a, b) => num(a) >= num(b),
};

function compile(x: Node, scope: Scope): Fn {
  switch (x.t) {
    case "lit": {
      const v = x.v;
      return () => v;
    }
    case "name": {
      const slot = scope.own.indexOf(x.v);
      if (slot >= 0) return (c) => c.vars[slot];
      const name = Object.hasOwn(NAMES, x.v) ? NAMES[x.v] : undefined;
      if (name === undefined) throw new Error(`"${x.v}" is no name a line can read`);
      if (name.count !== true || scope.counts === null) return name.get;
      let at = scope.named.indexOf(x.v);
      if (at < 0) {
        at = scope.named.push(x.v) - 1;
        scope.counts.push(name.get);
      }
      const i = at;
      return (c) => c.pre[i];
    }
    case "call": {
      const verb = Object.hasOwn(VERBS, x.f) ? VERBS[x.f] : undefined;
      if (verb === undefined) throw new Error(`"${x.f}" is no verb`);
      scope.calls.add(x.f);
      if (x.args.length > verb.takes.length) throw new Error(`${x.f} takes ${verb.takes.length} at most (${verb.takes.join(", ")})`);
      const args: (Fn | undefined)[] = x.args.map((a) => compile(a, scope));
      for (const [k, a] of x.kw) {
        const i = verb.takes.indexOf(k);
        if (i < 0 || args[i] !== undefined) throw new Error(`${x.f} takes no "${k}" here`);
        args[i] = compile(a, scope);
      }
      for (let i = 0; i < verb.need; i++) if (args[i] === undefined) throw new Error(`${x.f} wants its ${verb.takes[i]}`);
      const run = verb.run;
      const [a, b, d, e] = args;
      if (a === undefined && b === undefined && d === undefined && e === undefined) return (c) => run(c, undefined, undefined, undefined, undefined);
      if (b === undefined && d === undefined && e === undefined) return (c) => run(c, a!(c), undefined, undefined, undefined);
      return (c) => run(c, a?.(c), b?.(c), d?.(c), e?.(c));
    }
    case "not": {
      const a = compile(x.a, scope);
      return (c) => !a(c);
    }
    case "neg": {
      const a = compile(x.a, scope);
      return (c) => -num(a(c));
    }
    case "if": {
      const c0 = compile(x.c, scope);
      const a = compile(x.a, scope);
      const b = compile(x.b, scope);
      return (c) => (c0(c) ? a(c) : b(c));
    }
    case "bin": {
      const a = compile(x.a, scope);
      const b = compile(x.b, scope);
      if (x.op === "or") return (c) => a(c) || b(c);
      if (x.op === "and") return (c) => a(c) && b(c);
      const f = BIN[x.op]!;
      return (c) => f(a(c), b(c));
    }
  }
}

/** A name the line writes that is a switch of the turn's (`bloom=1`), and no name of its own. */
const SWITCHES: ReadonlySet<string> = new Set(["bloom"]);

function compileDo(src: string, calls: Set<string>): (c: Ctx) => void {
  const scope: Scope = { own: [], counts: [], named: [], calls };
  const steps: Fn[] = [];
  for (const part of src.split(";").map((p) => p.trim()).filter((p) => p !== "")) {
    const r = new Reader(part);
    const d = r.does();
    r.end();
    const x = compile(d.x, scope);
    const set = d.set;
    if (set === null) steps.push(x);
    else if (SWITCHES.has(set)) steps.push((c) => (c.s.flags[`turn.${set}`] = num(x(c))));
    else {
      let slot = scope.own.indexOf(set);
      if (slot < 0) {
        if (d.add) throw new Error(`"${set}" is added to before it is set`);
        slot = scope.own.push(set) - 1;
      }
      const i = slot;
      steps.push(d.add ? (c) => (c.vars[i] = num(c.vars[i]) + num(x(c))) : (c) => (c.vars[i] = x(c)));
    }
  }
  if (steps.length === 0) throw new Error("it does nothing");
  const counts = scope.counts!;
  const one = steps.length === 1 ? steps[0]! : null;
  return (c) => {
    c.vars = [];
    c.pre = counts.length === 0 ? NONE : counts.map((f) => f(c));
    if (one !== null) one(c);
    else for (const step of steps) if (c.es.enc.outcome === null) step(c);
  };
}
const NONE: unknown[] = [];

const exprs = new Map<string, Fn>();
/** An expression of the language alone (an ask's `that`), compiled. */
export function exprOf(text: string): Fn {
  let f = exprs.get(text);
  if (f === undefined) {
    const r = new Reader(text);
    const x = r.expr();
    r.end();
    exprs.set(text, (f = compile(x, { own: [], counts: null, named: [], calls: new Set() })));
  }
  return f;
}

const WHENS: ReadonlySet<string> = new Set<LineWhen>([
  "joins", "leaves", "lifted", "sinks", "eats", "strikes", "hurts", "struck", "kills", "stung", "dazzled", "plays", "trick", "lays", "vents", "drops", "draws", "ink", "starts", "ends", "bleeds", "dawns", "empties",
  "hostleaves", "noroom", "grows", "survives", "sourcesinks", "massstrike", "guards", "reached", "cast", "act", "laid", "fight", "won",
]);
const HEAD = /^(\w+)(?: (me|other|yours|any|kin|fry|host))?(?: if (.+?))?(?: (once|oncefight|each))?$/;

/** Whom a card's own pick would be, read off what its line does to what she named. */
function aimForOf(src: string, calls: ReadonlySet<string>): AimFor {
  if (!/\baim\b|\bpicked\b/.test(src)) return null;
  if (/\b(?:sink|marrow)\(aim|\bdown\(/.test(src)) return "sinks";
  if (calls.has("regain") || calls.has("raiseup")) return "spent";
  if (/\b(?:hit|sting|dazzle|numb|turnkin|swallow)\(aim|\b(?:fight|answer)\(\w+,aim/.test(src)) return "hurts";
  return "helps";
}

const kept = new Map<string, Line>();

/** A line's text, compiled. Throws on a text `lineFaults` faults. */
export function lineOf(text: string): Line {
  const known = kept.get(text);
  if (known !== undefined) return known;
  const line = read(text);
  kept.set(text, line);
  return line;
}

function read(text: string): Line {
  const m = /^(?:(keep): |(spent|anywhere) )?(.*)$/.exec(text)!;
  const where = (m[1] ?? m[2] ?? "floor") as LineWhere;
  const rest = m[3]!;
  const base = { text, where, whom: "me" as LineWhom, once: null, name: null, cond: null, value: null, run: null, aimFor: null, calls: new Set<string>() };
  const held = /^static (\w+): (.+)$/.exec(rest) ?? (where === "keep" ? /^(\w+)=([^=].*)$/.exec(rest) : null);
  if (held !== null) return { ...base, when: "static", name: held[1]!, value: exprOf(held[2]!) };
  const colon = rest.indexOf(": ");
  if (colon < 0) throw new Error(`"${text}" is no line: WHEN: DO`);
  const src = rest.slice(colon + 2);
  if (rest.startsWith("run: ")) return { ...base, when: "run" };
  const head = HEAD.exec(rest.slice(0, colon).replace(/^survive\b/, "survives"));
  if (head === null || !WHENS.has(head[1]!)) throw new Error(`"${rest.slice(0, colon)}" is nothing a line waits for`);
  const calls = new Set<string>();
  const run = compileDo(src, calls);
  return {
    ...base,
    when: head[1] as LineWhen,
    whom: (head[2] ?? "me") as LineWhom,
    cond: head[3] === undefined ? null : exprOf(head[3]),
    once: (head[4] ?? null) as Line["once"],
    run,
    calls,
    aimFor: aimForOf(src, calls),
  };
}

/** What is wrong with a line's text, in words; empty for a sound one. */
export function lineFaults(text: string): readonly string[] {
  try {
    lineOf(text);
    return [];
  } catch (e) {
    return [e instanceof Error ? e.message : String(e)];
  }
}

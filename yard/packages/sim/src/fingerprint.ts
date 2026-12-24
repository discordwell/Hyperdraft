// The fingerprint of a position: everything put in, in order, mixed into two numbers of 32 bits. The search's keys are made
// of them (model.ts, rest-key.ts): as text, what a game's modules keep is some thousand letters, written, kept and compared
// for every line of a turn, and that was a fifth of a search. Two positions that differ in anything put in have different
// fingerprints but for one pair in 2^64. A file of its own, laid into a hosted build by kit-mend.ts.

import type { Json } from "@yard/core";

// What stands for the things that are no whole number: any two that differ will do.
const NULL = 0x3c6ef372;
const TRUE = 0x1b873593;
const FALSE = 0x54c829d1;
const FRACTION = 0x2545f491;
const LIST = 0x6a09e667;
const EMPTY = 0x71374491;
export const RECORD = 0x4cf5ad43;
const END = 0x38b34ae5;

export type JsonRecord = { readonly [key: string]: Json | undefined };

const fraction = new Float64Array(1);
const halves = new Int32Array(fraction.buffer);

type Text = { readonly a: number; readonly b: number };
/** The words met before: a game's states hold the same few hundred again and again, most of them the names of what they say. */
const texts = new Map<string, Text>();
const TEXTS_MOST = 50_000;

function textOf(s: string): Text {
  let t = texts.get(s);
  if (t !== undefined) return t;
  let a = 0x811c9dc5;
  let b = s.length;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193);
    b = Math.imul(b + c, 0x5bd1e995);
    b ^= b >>> 15;
  }
  t = { a: a | 0, b: b | 0 };
  if (texts.size >= TEXTS_MOST) texts.clear();
  texts.set(s, t);
  return t;
}

/** The names a record's members have, in order, with one text for all of them. */
type Members = { readonly names: readonly string[]; readonly all: Text };
/** The sorts of record met, by their first member's name: a game's states hold some dozens, and the names of one are told by a look. */
const sorts = new Map<string, Members[]>();

function sortOf(names: readonly string[]): Members {
  const first = names[0]!;
  let met = sorts.get(first);
  if (met === undefined) sorts.set(first, (met = []));
  for (let k = 0; k < met.length; k++) {
    const sort = met[k]!;
    if (sort.names.length !== names.length) continue;
    let i = 1;
    while (i < names.length && names[i] === sort.names[i]) i++;
    if (i === names.length) return sort;
  }
  const sort = { names, all: textOf(names.join()) };
  // One that is kept by names of no fixed set would be a new sort every time.
  if (met.length < 16) met.push(sort);
  return sort;
}

const NINE = "9".charCodeAt(0);

export class Fingerprint {
  private a = 0x2f0b4c47;
  private b = 0x165667b1;

  /** A whole number of 32 bits. */
  whole(n: number): this {
    this.mix(n, n);
    return this;
  }

  text(s: string): this {
    const t = textOf(s);
    this.mix(t.a, t.b);
    return this;
  }

  wholes(list: readonly number[]): this {
    this.whole(LIST ^ list.length);
    for (let i = 0; i < list.length; i++) this.whole(list[i]!);
    return this;
  }

  /** Another fingerprint, taken whole. */
  other(f: Fingerprint): this {
    this.mix(f.a, f.b);
    return this;
  }

  /**
   * Things in no order: `of` puts one of them in a fingerprint of its own, and these are added up, so any order of the same
   * things comes to the same.
   */
  anyOrder<T>(things: readonly T[], of: (one: Fingerprint, t: T) => void): this {
    let a = 0;
    let b = 0;
    const one = new Fingerprint();
    const from = { a: one.a, b: one.b };
    for (let i = 0; i < things.length; i++) {
      one.a = from.a;
      one.b = from.b;
      of(one, things[i]!);
      a = (a + one.a) | 0;
      b = (b + one.b) | 0;
    }
    this.whole(LIST ^ things.length);
    this.mix(a, b);
    return this;
  }

  /** Plain JSON, as its text would tell it: a member that is undefined is not there, and a number that has no text is null. */
  json(v: Json | undefined): this {
    switch (typeof v) {
      case "number":
        return this.number(v);
      case "string":
        return this.text(v);
      case "boolean":
        return this.whole(v ? TRUE : FALSE);
      case "object":
        if (v === null) return this.whole(NULL);
        return Array.isArray(v) ? this.list(v) : this.record(v as JsonRecord);
      default:
        return this.whole(NULL);
    }
  }

  private record(v: JsonRecord): this {
    const names = Object.keys(v);
    if (names.length === 0) return this.whole(EMPTY);
    return names[0]!.charCodeAt(0) <= NINE ? this.byNumber(v, names) : this.byName(v, names);
  }

  /**
   * The names of its members, and then what each holds; rest-key.ts leaves some out. By two lists and not by `for in`,
   * which is four times slower for good once it has met one record that something was deleted from.
   */
  protected byName(v: JsonRecord, names: readonly string[]): this {
    const values = Object.values(v);
    return values.includes(undefined) ? this.members(names.filter((_, i) => values[i] !== undefined), values.filter((x) => x !== undefined)) : this.members(names, values);
  }

  protected members(names: readonly string[], values: readonly (Json | undefined)[]): this {
    if (names.length === 0) return this.whole(EMPTY);
    const { all } = sortOf(names);
    this.whole(RECORD ^ names.length);
    this.mix(all.a, all.b);
    for (let i = 0; i < values.length; i++) this.json(values[i]);
    return this;
  }

  /** What is kept of each card or foe by its number; a name that only begins with one is a name. */
  private byNumber(v: JsonRecord, names: readonly string[]): this {
    this.whole(RECORD);
    for (let i = 0; i < names.length; i++) {
      const k = names[i]!;
      const n = Number(k);
      const numbered = String(n) === k;
      const x = numbered ? v[n] : v[k];
      if (x === undefined) continue;
      if (numbered) this.number(n);
      else this.text(k);
      this.json(x);
    }
    return this.whole(END);
  }

  private list(v: readonly Json[]): this {
    this.whole(LIST ^ v.length);
    for (let i = 0; i < v.length; i++) this.json(v[i]);
    return this;
  }

  private number(n: number): this {
    if ((n | 0) === n) return this.whole(n);
    if (!Number.isFinite(n)) return this.whole(NULL);
    fraction[0] = n;
    this.whole(FRACTION);
    this.whole(halves[0]!);
    return this.whole(halves[1]!);
  }

  /** Its 64 bits as four letters of a string, of no use but to be compared. */
  toString(): string {
    return String.fromCharCode(this.a & 0xffff, this.a >>> 16, this.b & 0xffff, this.b >>> 16);
  }

  private mix(x: number, y: number): void {
    const a = Math.imul(this.a ^ x, 0x9e3779b1);
    this.a = a ^ (a >>> 15);
    const b = Math.imul((this.b + y) | 0, 0x85ebca6b);
    this.b = b ^ (b >>> 13);
  }
}

// Who gives, saves, returns and denies an act, told by the rules of the fight themselves as they run.
//
// An act is a hand used: a grab, a move, a pass, a throw, a hit or a use. Each hand has one a turn. A thing (a part, a
// person, a kind of place) can
//   give    an act more: a hand acts a second time, or there is a hand more than she has places;
//   save    one: a hand that has done nothing this turn works on, or a hand's work is done once more by somebody's words;
//   return  one: a hand is off what it held in the turn itself, by these words, and another comes in its place;
//   deny    the ships one: what a ship was about to do is not done.
// Beside them stands what a thing may take: a place fewer in a turn, and with it a hand and its act.
// `watching` makes a fight of the build's own `Fight` that writes these down. It presses the same keys on a copy: no player
// sees it, and nothing it does goes back into the run.

export type Src = string;
/** One turn, as the reading keeps it. */
export type TurnRow = {
  readonly turn: number;
  readonly fresh: number;
  readonly kept: number;
  readonly back: number;
  readonly done: number;
  readonly self: number;
  readonly idle: number;
  readonly foes: { readonly meant: number; readonly did: number; readonly denied: { readonly dead: number; readonly held: number; readonly other: number } };
};
/** One number of one thing, and where in the turn it came from: what a reader points at in a log. */
export type Note = { readonly turn: number; readonly what: "give" | "save" | "return" | "deny" | "take"; readonly by: Src; readonly n: number; readonly how: string };
/** What a hand of this kind did without any words: its acts, turns it worked on, times it was off in time, blows not struck for its grip and for the hull it took. The same for every hand, so it is no thing's merit. */
export type Plain = { acts: number; on: number; off: number; held: number; dead: number };
export type Tally = { give: number; save: number; return: number; deny: number; take: number; hull: number; readonly plain: Plain };

/** Hull that a hand took without its words stands under this name. */
const plainly = (id: Src): Src => `plain ${id}`;
const isPlain = (id: Src): boolean => id.startsWith("plain ");
const bare = (id: Src): Src => (isPlain(id) ? id.slice(6) : id);

type Dict = Record<string, any>;
type Works = { arm: string; src: Src | null; own: Src };

const DUE = (x: Dict): boolean => x["t"] !== "load" && x["t"] !== "none" && (x["in"] ?? 0) <= 0;
const isHand = (id: string): boolean => id.charCodeAt(0) === 97;
export const newTally = (): Tally => ({ give: 0, save: 0, return: 0, deny: 0, take: 0, hull: 0, plain: { acts: 0, on: 0, off: 0, held: 0, dead: 0 } });

/** The memory of one fight, from its first turn to its end. */
export class Book {
  readonly turns: TurnRow[] = [];
  readonly notes: Note[] = [];
  readonly things = new Map<Src, Tally>();
  /** Kinds of act that were open in a turn, and those done. */
  readonly kinds = new Map<string, { open: number; took: number }>();
  /** Hull each has taken off each ship. */
  readonly dealt = new Map<string, Map<Src, number>>();
  /** For each hand: how many ends of turns its grip was good for when it took hold, how many it has held, and who spared it. */
  readonly holds = new Map<string, { good: number; ends: number; spared: Src | null }>();
  /** Hands that have come by somebody's words and have not acted since. */
  readonly came = new Map<string, Src>();
  /** Who keeps a ship caught, or still. */
  readonly keeps = new Map<string, Src>();
  readonly stills = new Map<string, Src>();
  /** Pull that somebody's words have taken from a ship. */
  readonly loosened = new Map<string, Map<Src, number>>();
  /** Hands that were there as the last turn ended. */
  stayed: ReadonlySet<string> = new Set();
  now: Turn = new Turn();
  /** Rows whose foes' acts do not add up: none, or the tool is at fault. */
  wrong = 0;

  of(id: Src): Tally {
    let t = this.things.get(id);
    if (t === undefined) this.things.set(id, (t = newTally()));
    return t;
  }
  note(turn: number, what: Note["what"], by: Src, n: number, how: string): void {
    if (n <= 0) return;
    this.of(by)[what] += n;
    this.notes.push({ turn, what, by, n, how });
  }
  hull(foe: string, by: Src, n: number): void {
    if (n <= 0) return;
    const m = this.dealt.get(foe) ?? new Map<Src, number>();
    this.dealt.set(foe, m.set(by, (m.get(by) ?? 0) + n));
    this.of(bare(by)).hull += n;
  }
}
/** What is known of a turn until it has ended. */
class Turn {
  started = false;
  fresh = 0;
  kept = 0;
  back = 0;
  done = 0;
  /** Acts of each hand. */
  readonly acts = new Map<string, number>();
  /** Of these, the ones whose work is done by their words or by the squeeze: all but throws. */
  readonly worked = new Map<string, number>();
  readonly works: Works[] = [];
  /** Hands that were let act again, and by whom. */
  readonly again = new Map<string, Src>();
  /** Hands beyond her places as the turn began, by whom. */
  extra: Src[] = [];
  /** Places fewer than she has arms, by whom. */
  readonly fewer: [Src, number][] = [];
  readonly foes = new Map<string, { shown: number; did: number; end: "dead" | null; held: boolean; how: Src[]; grips: Map<Src, number> }>();
  /** Hands whose place is free again before the turn has ended, and by whose words; null: by the rules alone. */
  readonly freed = new Map<string, { src: Src | null; card: Src; how: string }>();
  /** Blows taken out of the air, by the ship that meant them. */
  readonly snatched = new Map<string, number>();
  /** Ships that somebody's words have stilled in this turn, which may be over again before the night is. */
  readonly stilled = new Map<string, Src>();
  readonly open = new Set<string>();
  readonly took = new Set<string>();
}

/** The class that watches: the build's own fight, with each of its steps told to a `Book` before or after it is done. */
export function watching({ Fight, copy }: { readonly Fight: any; readonly copy: (s: any) => any }): any {
  return class Watched extends Fight {
    declare book: Book;
    /** The words that are being said now, the innermost last. */
    declare within: { src: Src; arm: string | null; hook: string }[];
    /** The throw that is being done: whose hands are on it, and whose words let it be thrown so early. */
    declare tossed: { id: string; srcs: Src[]; quick: Src | null; words: boolean } | null;
    /** The known without the words of one thing. */
    declare calm: any;

    /** The name of the words a record stands for: a part with its way, a person, a kind of place. */
    nameOf(d: Dict): Src {
      const kit = (this as any).k.parts.get(d["id"]);
      if (kit) for (const way of ["own", "metal", "both"]) if (kit[way] === d) return `${d["id"]}/${way}`;
      return d["id"];
    }
    cardOf(a: Dict): Src {
      return a["way"] === null ? a["card"] : `${a["card"]}/${a["way"]}`;
    }
    get by(): { src: Src; arm: string | null; hook: string } | undefined {
      return this.within.at(-1);
    }

    call(d: Dict, h: string, a: Dict | null, who: string | null, x?: unknown, y?: unknown, z?: unknown): unknown {
      if (d["on"][h] === undefined) return undefined;
      this.within.push({ src: who ?? this.nameOf(d), arm: a === null ? null : (a["id"] ?? null), hook: h });
      const from = this.effects, { works } = this.book.now, had = works.length;
      try {
        return super.call(d, h, a, who, x, y, z);
      } finally {
        const at = this.within.pop() as { src: Src; arm: string | null };
        // Words that did something, in the outermost of the moments they are said in: work, and whose.
        if (this.within.length === 0 && this.effects > from && works.length === had && h !== "work") this.worksOf(at.arm ?? `q${at.src}`, at.src, at.src);
      }
    }
    foeCall(f: Dict, h: string, x?: unknown, y?: unknown, z?: unknown): unknown {
      const { within } = this;
      this.within = [];
      try {
        return super.foeCall(f, h, x, y, z);
      } finally {
        this.within = within;
      }
    }
    declare effects: number;
    worksOf(arm: string, src: Src | null, own: Src): void {
      this.book.now.works.push({ arm, src, own });
    }

    // --- what works ---
    work(a: Dict, id: string, g: number): number {
      const from = this.effects;
      const x = super.work(a, id, g) as number;
      const on = id.charCodeAt(0), gun = this.thing(id)?.kind === "gun";
      if ((x > 0 && (on === 102 || on === 119)) || gun || this.effects > from) {
        this.worksOf(a["id"], this.by?.src ?? null, this.cardOf(a));
        const p = this.press1ed;
        if (on === 102 && x > 0) p.set(id, [...(p.get(id) ?? []), { src: this.by?.src ?? plainly(this.cardOf(a)), n: x }]);
      }
      return x;
    }
    /** Whose grip goes into the next common squeeze of a ship. */
    declare press1ed: Map<string, { src: Src; n: number }[]>;
    hurt(f: Dict, x: number, by: Dict | string): number {
      const who = typeof by === "string" ? by : by["id"], id = f["id"], had = Math.max(0, f["hull"]);
      const y = super.hurt(f, x, by) as number, lost = Math.min(had, y);
      if (lost > 0) {
        this.effects++;
        if (who === "hands") {
          const all = this.press1ed.get(id) ?? [], sum = all.reduce((n, p) => n + p.n, 0);
          for (const p of all) this.book.hull(id, p.src, (lost * p.n) / Math.max(1, sum));
        } else this.book.hull(id, this.by?.src ?? this.srcOf(who), lost);
      }
      if (who === "hands") this.press1ed.delete(id);
      return y;
    }
    srcOf(id: string): Src {
      if (this.tossed) return this.tossed.quick ?? (this.tossed.words ? (this.tossed.srcs[0] as Src) : plainly(this.tossed.srcs[0] as Src));
      const a = this.hand(id);
      return a ? plainly(this.cardOf(a)) : id.charCodeAt(0) === 102 ? "their own blows" : id;
    }
    knit(rib: number, x: number, by: string): void {
      const had = this.s.wounds[rib].n;
      super.knit(rib, x, by);
      if (this.s.wounds[rib].n < had) this.effects++;
    }
    heal(x: number): number {
      const y = super.heal(x) as number;
      if (y > 0) this.effects++;
      return y;
    }
    pull(f: Dict, by: number): void {
      const had = f["pull"];
      super.pull(f, by);
      const src = this.by?.src;
      if (f["pull"] >= had) return;
      this.effects++;
      const m = this.book.loosened.get(f["id"]) ?? new Map<Src, number>();
      if (src !== undefined) this.book.loosened.set(f["id"], m.set(src, (m.get(src) ?? 0) + had - f["pull"]));
    }
    grow(x: Dict, by: number, who?: string): void {
      super.grow(x, by, who);
      if (by > 0) this.effects++;
    }

    // --- hands ---
    again(h: Dict): void {
      const { src } = this.by ?? { src: "the rules" };
      const now = this.book.now;
      if (h["acted"]) now.again.set(h["id"], src);
      // It had its act still, and had let go: what was dropped comes back in the same turn.
      else if (h["limp"]) this.book.note(this.s.turn, "return", src, 1, `${this.cardOf(h)} may act though it has let go`);
      super.again(h);
    }
    play(c: Dict, on?: string): Dict {
      const a = super.play(c, on) as Dict;
      const src = this.by?.src, { now } = this.book;
      if (src === undefined) return a;
      // One that comes as the turn begins comes beside a full set of hands.
      if (!this.ending && !now.started) now.extra.push(src);
      else {
        if (!this.ending) now.back++;
        this.book.came.set(a["id"], src);
      }
      return a;
    }
    keep(f: Dict, turns: number): void {
      super.keep(f, turns);
      this.book.keeps.set(f["id"], this.by?.src ?? "the rules");
    }
    still(f: Dict, turns: number): void {
      super.still(f, turns);
      this.book.stills.set(f["id"], this.by?.src ?? "the rules");
      this.book.now.stilled.set(f["id"], this.by?.src ?? "the rules");
    }
    attach(a: Dict, id: string): void {
      const free = a["on"] === null;
      super.attach(a, id);
      if (free && a["on"] !== null) this.book.holds.set(a["id"], { good: a["grip"], ends: 0, spared: null });
    }
    refresh(h: Dict): void {
      const was = h["grip"];
      super.refresh(h);
      if (h["on"] === null && h["grip"] > was && this.by) this.book.note(this.s.turn, "return", this.by.src, 1, `${this.cardOf(h)} is back with its full grip`);
    }
    release(a: Dict, ids: readonly string[], why: string): void {
      const had = a["on"] !== null;
      super.release(a, ids, why);
      if (!had || a["on"] !== null) return;
      this.book.holds.delete(a["id"]);
      // A hand that opened in her turn is free for the next one. By whose words, or by the rules alone?
      if (this.ending) return;
      const src = why === "throw" && this.tossed && ids.includes(this.tossed.id) ? this.tossed.quick : why === "made" ? (this.by?.src ?? null) : null;
      this.book.now.freed.set(a["id"], { src, card: this.cardOf(a), how: `${this.cardOf(a)} (${a["id"]}) is off ${ids.join(" ")} in the turn itself (${why})` });
    }

    // --- her acts ---
    act(key: string, late: boolean): void {
      const [verb = "", who = ""] = key.split(":"), { now } = this.book;
      const by: Dict | undefined = verb === "throw" ? this.thrower(who) : this.hand(who);
      if (verb === "drop" || verb === "put" || verb === "sit") return void super.act(key, late);
      // An act that a ship had put off was counted when it was made.
      if (!late) now.done++;
      if (by === undefined || late) return void super.act(key, late);
      const id = by["id"], had = now.acts.get(id) ?? 0, turn = this.s.turn, card = this.cardOf(by);
      this.book.of(card).plain.acts++;
      now.acts.set(id, had + 1);
      if (verb !== "throw") now.worked.set(id, (now.worked.get(id) ?? 0) + 1);
      const came = this.book.came.get(id);
      let quick: Src | null = null;
      if (verb === "throw") quick = this.quickly(by, who);
      if (had > 0) {
        const src = now.again.get(id) ?? quick ?? "the rules";
        now.again.delete(id);
        now.back++;
        this.book.note(turn, "give", src, 1, `${card} acts once more: ${key}`);
      } else if (came !== undefined) {
        this.book.note(turn, "give", came, 1, `${card} has come and acts: ${key}`);
      }
      this.book.came.delete(id);
      const strikes = verb === "strike";
      if (verb === "throw") this.tossed = { id: who, srcs: [card, ...this.holders(who).filter((a: Dict) => a !== by).map((a: Dict) => this.cardOf(a))], quick, words: this.defs(by).some((d: Dict) => ["weight", "gathers", "fliesOn", "hurls"].some((h) => d["on"][h] !== undefined)) };
      super.act(key, late);
      this.tossed = null;
      // It has hit and holds nothing: its place is free again.
      if (strikes && by["on"] === null) now.freed.set(id, { src: card, card, how: `${card} (${id}) has hit and holds nothing` });
    }
    /** Whose words let this be thrown now, when by the rules alone it could not be: the hand has acted, or the ship was only just caught. */
    quickly(by: Dict, id: string): Src | null {
      const f = this.foe(id);
      const early = f !== undefined && !(f.tame || this.kind(f).light === true);
      if (!by["acted"] && !early) return null;
      if (this.thing(id)?.memo["swift"] === 1) return this.thing(id)?.card ? this.cardOf(this.thing(id).card) : "swift";
      const hook = early && !by["acted"] ? "flies" : "again";
      const on: readonly Dict[] = hook === "flies" ? this.holders(id) : [by];
      for (const a of on) for (const d of this.defs(a)) if (d.on[hook]?.(this, a, d.n, id)) return this.nameOf(d);
      for (const m of this.crew) for (const a of on) if (m.d.on[hook]?.(this, a, m.d.n, id)) return m.id;
      return null;
    }

    // --- the ships ---
    shownOf(id: string): { shown: number; did: number; end: "dead" | null; held: boolean; how: Src[]; grips: Map<Src, number> } {
      const { foes } = this.book.now;
      let x = foes.get(id);
      if (x === undefined) foes.set(id, (x = { shown: 0, did: 0, end: null, held: false, how: [], grips: new Map() }));
      return x;
    }
    due(f: Dict): number {
      return f["acts"].filter(DUE).length;
    }
    breaks(f: Dict, by: string): void {
      if (!this.s.foes.includes(f)) return void super.breaks(f, by);
      const x = this.shownOf(f["id"]);
      if (!this.acting) x.shown = this.due(f) + (this.book.now.snatched.get(f["id"]) ?? 0);
      x.end = "dead";
      super.breaks(f, by);
    }
    /** The ships are acting. */
    declare acting: boolean;
    grabs(a: Dict, to: string): void {
      if (to.charCodeAt(0) === 120) {
        const f = to.slice(1, to.indexOf("."));
        const { snatched } = this.book.now;
        snatched.set(f, (snatched.get(f) ?? 0) + 1);
        this.shownOf(f).how.push(this.cardOf(a));
      }
      super.grabs(a, to);
    }
    foesAct(): void {
      this.acting = true;
      super.foesAct();
      this.acting = false;
    }
    does(f: Dict, act: Dict): void {
      if (DUE(act)) this.shownOf(f["id"]).did++;
      super.does(f, act);
    }
    mayAct(f: Dict, act: Dict): boolean {
      // Who is asked may count how often: the second asking is of a copy.
      const other = this.probe();
      const ok = super.mayAct(f, act) as boolean;
      if (!ok && DUE(act)) {
        const how = this.shownOf(f["id"]).how, g = other.foe(f["id"]);
        for (const a of other.s.arms) for (const d of other.defs(a)) if (d.on.foeActs?.(other, a, d.n, act, g) === false) how.push(this.nameOf(d));
        for (const m of other.crew) if (m.d.on.foeActs?.(other, null, m.d.n, act, g) === false) how.push(m.id);
      }
      return ok;
    }
    probe(): any {
      return new Fight((this as any).k, copy(this.s), true);
    }
    /** Whether this ship would be caught if these words were not said. */
    caughtWithout(f: Dict, src: Src): boolean {
      const bare = this.calm(src);
      if (bare === null) return true;
      const other = new Fight(bare, copy(this.s), true);
      return other.caught(other.foe(f["id"]));
    }
    /** Who holds a caught ship: those by whose words alone it is, and each hand's share of the grip. */
    holdersOf(f: Dict): { words: Src[]; grips: Map<Src, number> } {
      const grips = new Map<Src, number>(), hs = this.holders(f["id"]) as Dict[];
      const sum = hs.reduce((n, a) => n + this.power(a, f["id"]), 0);
      for (const a of hs) grips.set(this.cardOf(a), (grips.get(this.cardOf(a)) ?? 0) + this.power(a, f["id"]) / Math.max(1, sum));
      const all = new Set<Src>([...this.s.arms.flatMap((a: Dict) => this.defs(a).map((d: Dict) => this.nameOf(d))), ...this.s.people.map((p: Dict) => p["id"])]);
      if (f["kept"] > 0) return { words: [this.book.keeps.get(f["id"]) ?? "the rules"], grips: new Map() };
      const words = [...all].filter((src) => !this.caughtWithout(f, src));
      // Pull that is gone for good counts for whoever took it.
      const gone = this.book.loosened.get(f["id"]);
      if (gone && this.gripOn(f["id"]) < this.pullOf(f) + [...gone.values()].reduce((p, q) => p + q, 0)) words.push(...[...gone.keys()].filter((src) => !words.includes(src)));
      return { words, grips };
    }

    /** The acts of a broken ship go to those who took its hull, each for its share. */
    killed(id: string, acts: number): void {
      if (acts <= 0) return;
      const dealt = [...(this.book.dealt.get(id) ?? [])], sum = dealt.reduce((n, [, x]) => n + x, 0);
      for (const [src, n] of dealt.map(([src, x]) => [src, x / Math.max(1, sum)] as const)) if (isPlain(src)) this.book.of(bare(src)).plain.dead += n * acts; else this.book.note(this.s.turn, "deny", src, n * acts, `${id} is broken before it acts, ${Math.round(100 * n)}% of its hull by these words`);
    }

    // --- the turn ---
    /** A turn has begun: what she can spend it on. */
    begins(): void {
      const { book, s } = this, now = book.now;
      now.started = true;
      const old = (a: Dict): boolean => a["on"] !== null || (book.stayed.has(a["id"]) && !book.came.has(a["id"]));
      now.kept = s.arms.filter(old).length;
      now.fresh = s.arms.length - now.kept;
      for (const a of s.arms) {
        // A hand that takes fewer places than its record says leaves room for another.
        const base = this.def(a).places;
        for (let i = base - this.placesOf(a); i > 0; i--) now.extra.push(this.freedBy(a));
        // One that has come in the night fills a place like any other, but for one that takes none.
        const src = book.came.get(a["id"]);
        if (src !== undefined && base === 0) now.extra.push(src);
        book.came.delete(a["id"]);
      }
      for (const [src, n] of this.rooms()) {
        for (let i = 0; i < n; i++) now.extra.push(src);
        if (n < 0) now.fewer.push([src, -n]);
      }
    }
    /**
     * As the turn ends: hands beyond her places count when they were used, that is when no more hands were idle than she had places.
     * Answers how many were idle.
     */
    spent(): number {
      const { book } = this, { now } = book, idle = this.s.arms.filter((a: Dict) => a["on"] === null && !a["fresh"] && this.ready(a)).length;
      for (const src of now.extra.slice(0, Math.max(0, now.extra.length - idle))) book.note(this.s.turn, "give", src, 1, "a hand more than she has places");
      for (const [src, n] of now.fewer) book.note(this.s.turn, "take", src, n, "a place fewer");
      return idle;
    }
    /** Places she has more, or fewer, than her arms, and by whom. On the first turn nobody has told of them, so everybody is asked. */
    rooms(): [Src, number][] {
      const { s } = this, out: [Src, number][] = [];
      if (s.turn > 1) {
        for (const e of this.ev) if (e.t === "room" && e.by !== s.moreBy) out.push([this.placeName(e.by), e.n]);
        return out;
      }
      let room = s.places.length + (s.begins.includes("rested") ? 1 : 0) - (s.begins.includes("tired") ? 1 : 0);
      const ask = (d: Dict, a: Dict | null, src: Src): void => { const n = d["on"].room?.(this, a, d["n"], room); if (typeof n === "number") { if (n !== room) out.push([src, n - room]); room = n; } };
      for (const a of s.arms) for (const d of this.defs(a)) if (a.on !== null) ask(d, a, this.nameOf(d));
      s.places.forEach((p: string) => { const d = (this as any).k.places.get(p); if (d) ask(d, null, p); });
      for (const m of this.crew) ask(m.d, null, m.id);
      const over = this.taken() - room - s.arms.filter((a: Dict) => a["on"] !== null).length, who = this.crew.find((m: Dict) => m["d"].on.turn);
      if (over > 0 && who) out.push([who.id, over]);
      return out;
    }
    placeName(by: string): Src {
      if (by.startsWith("place")) return this.s.places[Number(by.slice(5))];
      if (by.charCodeAt(0) === 113) return by.slice(1);
      const a = this.hand(by);
      return a ? this.cardOf(a) : by;
    }
    /** Whose words let a hand take fewer places than its record has. */
    freedBy(a: Dict): Src {
      for (const d of this.defs(a)) if (d.on.places && d.on.places(this, a, d.n, this.def(a).places) < this.def(a).places) return this.nameOf(d);
      for (const b of this.s.arms) if (b !== a) for (const d of this.defs(b)) if (d.on.placesOther && d.on.placesOther(this, b, d.n, this.def(a).places, a) < this.def(a).places) return this.nameOf(d);
      for (const m of this.crew) if (m.d.on.places && m.d.on.places(this, a, m.d.n, this.def(a).places) < this.def(a).places) return m.id;
      return this.cardOf(a);
    }
    tireAll(): void {
      const { book } = this, that = this.probe();
      for (const a of that.s.arms) {
        if (a.on === null || a.stuck !== null) continue;
        const h = book.holds.get(a.id);
        if (h === undefined) continue;
        h.ends++;
        // Who spares it: asked as the rules ask it, one after another.
        let t = that.s.rest || that.s.arms.some((b: Dict) => b !== a && that.held(b).includes(a.id)) ? 0 : 1;
        const less = (n: unknown, src: Src): void => { if (typeof n === "number") { if (n < t) h.spared = src; t = n; } };
        for (const d of that.defs(a)) if (d.on.tire) less(d.on.tire(that, a, d.n, t), this.nameOf(d));
        for (const b of that.s.arms) if (b !== a) for (const d of that.defs(b)) if (d.on.tireOther) less(d.on.tireOther(that, b, d.n, t, a), this.nameOf(d));
        for (const m of that.crew) if (m.d.on.tire) less(m.d.on.tire(that, a, m.d.n, t), m.id);
      }
      super.tireAll();
    }
    night(): void {
      const { book } = this, { now } = book;
      const turn = this.s.turn, idle = this.spent();
      const foes = this.s.foes.slice() as Dict[];
      for (const f of foes) {
        const x = this.shownOf(f["id"]);
        x.shown = this.due(f) + (now.snatched.get(f["id"]) ?? 0);
        x.held = this.caught(f);
        if (x.held && x.shown > 0) {
          const { words, grips } = this.holdersOf(f);
          for (const w of words) x.how.push(w);
          x.grips = grips;
        } else if (f["still"] > 0) x.how.push(book.stills.get(f["id"]) ?? "the rules");
      }
      // The squeeze that ends the turn is told of by hands that have acted and hands that have not.
      const kept = new Set<string>(this.s.arms.filter((a: Dict) => a["on"] !== null && !now.acts.has(a["id"])).map((a: Dict) => a["id"]));
      const on = new Map<string, readonly string[]>(this.s.arms.map((a: Dict) => [a["id"], this.held(a)])), holds = new Map(book.holds), lines = foes.filter((f) => (this.moored?.(f["id"]) ?? 0) > 0);
      for (const [arm, x] of now.freed) if (this.hand(arm)?.on == null) { if (x.src !== null) book.note(turn, "return", x.src, 1, x.how); else book.of(x.card).plain.off++; }
      super.night();
      for (const f of lines) for (const m of this.crew) if (m.d.on.moors) book.note(turn, "save", m.id, 1, `a line holds ${f["id"]} with no hand`);
      // Acts of the ships: shown, done, and why not.
      let meant = 0, did = 0;
      const denied = { dead: 0, held: 0, other: 0 };
      for (const [id, x] of now.foes) {
        const f = foes.find((g) => g["id"] === id);
        // Stilled in the night itself: by whoever said so then.
        const late = now.stilled.get(id);
        if (f && !x.held && x.end !== "dead" && x.how.length === 0 && late !== undefined) x.how.push(late);
        const shown = Math.max(x.shown, x.did), not = shown - x.did;
        meant += shown;
        did += x.did;
        if (not <= 0) continue;
        const why = x.held ? "held" : x.end === "dead" && x.how.length === 0 ? "dead" : "other";
        denied[why] += not;
        if (why === "dead") this.killed(id, not);
        else if (why === "held") {
          for (const src of new Set(x.how)) book.note(turn, "deny", src, not, `${id} is caught, and would not be without these words`);
          for (const [src, n] of x.grips) book.of(src).plain.held += n * not;
        } else for (const src of new Set(x.how)) book.note(turn, "deny", src, (not) / new Set(x.how).size, `${id} is there and does not act`);
      }
      // Work that no act was spent on.
      const paid = new Map(now.worked);
      const by = new Map<string, Works[]>();
      for (const w of now.works) by.set(w.arm, [...(by.get(w.arm) ?? []), w]);
      let self = lines.length;
      for (const [arm, ws] of by) {
        // An act pays for the hand's own work first, and only then for what others make it do.
        ws.sort((p, q) => Number(p.src !== null) - Number(q.src !== null));
        const free = ws.slice(Math.min(ws.length, paid.get(arm) ?? 0));
        if (free.length > 0 && !now.acts.has(arm)) self++;
        for (const w of free) {
          if (w.src !== null) book.note(turn, "save", w.src, 1, arm.charCodeAt(0) === 113 ? "does it alone" : w.src === w.own ? `${w.own} (${arm}) does it by its words, with no act` : `${w.own} (${arm}) works once more by these words`);
          else {
            const h = holds.get(arm);
            if (h && h.spared !== null && h.ends > h.good) book.note(turn, "save", h.spared, 1, `${w.own} (${arm}) would have slipped ${h.ends - h.good} turns ago`);
            else book.of(w.own).plain.on++;
          }
        }
      }
      // A hand that only holds has done something when a blow has landed on what it holds.
      const hit = new Set(this.ev.flatMap((e: Dict) => (e["t"] === "block" ? [e["id"]] : [])));
      for (const arm of kept) if (!by.has(arm) && on.get(arm)?.some((id) => hit.has(id))) self++;
      if (meant !== did + denied.dead + denied.held + denied.other) book.wrong++;
      book.turns.push({ turn, fresh: now.fresh, kept: now.kept, back: now.back, done: now.done, self, idle, foes: { meant, did, denied } });
      for (const k of now.open) {
        const o = book.kinds.get(k) ?? { open: 0, took: 0 };
        o.open++;
        if (now.took.has(k)) o.took++;
        book.kinds.set(k, o);
      }
      book.now = new Turn();
      book.stayed = new Set(this.s.arms.map((a: Dict) => a["id"]));
    }
  };
}

/** What sort of act a key is, by what it is done to: "grab a ship", "throw a container at a ship". */
export function kindOf(f: any, key: string): string {
  const [verb = "", who = "", to = ""] = key.split(":");
  const what = (id: string): string => {
    switch (id[0]) {
      case "f": return f.foe(id) && f.caught(f.foe(id)) ? "a caught ship" : "a ship";
      case "w": return "a wound";
      case "a": return "a hand";
      case "r": return "a bare rib";
      case "x": return "a blow";
      case "q": return "a person";
      case "o": return "the spent";
      case "d": return "the deck";
      default: return ({ crate: "a container", wreck: "a wreck", shell: "a missile", plate: "a plate", gun: "a gun", scrap: "scrap" } as Record<string, string>)[f.thing(id)?.kind] ?? "a thing";
    }
  };
  switch (verb) {
    case "throw": return `throw ${what(who)} at ${what(to)}`;
    case "drop": return `let go of ${what(f.hand(who)?.on ?? "")}`;
    case "put": return `stand ${what(who)} elsewhere`;
    case "sit": return "change places";
    case "use": return `use ${f.hand(who)?.card ?? who.slice(1)}`;
    case "strike": return "hit a ship";
    default: return `${verb} ${what(to)}`;
  }
}

/** The words of one thing taken out of the known: its numbers, grip and places stay. */
export function without(known: any, id: Src): any {
  const [card = ""] = id.split("/");
  const none = (d: any): any => { const out = { ...d, on: {} }; out.alone = [out]; return out; };
  if (known.parts.has(card)) {
    const kit = known.parts.get(card);
    const bare = Object.fromEntries(Object.entries(kit).map(([k, d]) => [k, none(d)]));
    return { ...known, parts: new Map(known.parts).set(card, bare) };
  }
  if (known.people.has(card)) { const p = known.people.get(card); return { ...known, people: new Map(known.people).set(card, { ...none(p), text: p.text, asks: p.asks }) }; }
  if (known.places.has(card)) { const p = known.places.get(card); return { ...known, places: new Map(known.places).set(card, { ...none(p), text: p.text, asks: p.asks }) }; }
  return null;
}

/** One fight watched from its start to its end. `press` is told each key before the run does it, and answers the state that comes of it. */
export class Watch {
  readonly book = new Book();
  private readonly Watched: any;
  private readonly known: any;
  private readonly bare = new Map<Src, any>();
  private readonly copy: (s: any) => any;
  constructor(Watched: any, copy: (s: any) => any, known: any, first: any) {
    this.Watched = Watched;
    this.copy = copy;
    this.known = known;
    this.fight(copy(first)).begins();
  }
  private fight(s: any): any {
    const f = new this.Watched(this.known, s);
    Object.assign(f, { book: this.book, within: [], effects: 0, tossed: null, press1ed: new Map(), acting: false, calm: (src: Src) => { if (!this.bare.has(src)) this.bare.set(src, without(this.known, src)); return this.bare.get(src); } });
    return f;
  }
  press(s: any, key: string): any {
    const { copy } = this, before = this.fight(copy(s));
    for (const k of before.keys()) if (k !== "end") this.book.now.open.add(kindOf(before, k));
    if (key !== "end") this.book.now.took.add(kindOf(before, key));
    const f = this.fight(copy(s));
    f.press(key);
    if (f.s.over !== null && key !== "end") this.close(f);
    else if (key === "end" && f.s.over === null) f.begins();
    return f;
  }
  /** Won in the middle of her turn: the ships that were there have been denied what they showed. */
  private close(f: any): void {
    const { book } = this, { now } = book;
    let meant = 0, did = 0;
    f.spent();
    for (const [id, x] of now.foes) {
      meant += x.shown;
      did += x.did;
      f.killed(id, x.shown - x.did);
    }
    book.turns.push({ turn: f.s.turn, fresh: now.fresh, kept: now.kept, back: now.back, done: now.done, self: 0, idle: 0, foes: { meant, did, denied: { dead: meant - did, held: 0, other: 0 } } });
    book.now = new Turn();
  }
}

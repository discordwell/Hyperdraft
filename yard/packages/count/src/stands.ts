// What stands in a fight, as numbers with names: health, block, each status, and whatever a game's modules keep. A player
// reads it at the end of every line it thinks of, thousands of times a fight, so a name is found by walking down a tree of
// places that is grown once, and no word is put together.

/** The place of one number, or of a record, a list or a table of them. */
export class Place {
  static readonly all: Place[] = [];
  readonly name: string;
  readonly at: number;
  private readonly kids = new Map<string, Place>();
  private whole: Place | undefined;
  private total: Place | undefined;
  private readonly held = new Map<string, Place>();
  constructor(name: string) {
    this.name = name;
    this.at = Place.all.push(this) - 1;
  }

  /** A member of a record. */
  in(k: string): Place {
    return this.kids.get(k) ?? this.grow(this.kids, k, ".");
  }
  /** One card or thing that a list or a table holds. */
  one(k: string): Place {
    return this.held.get(k) ?? this.grow(this.held, k, ":");
  }
  /** How many a list or a table holds. */
  get many(): Place {
    return (this.whole ??= new Place(`${this.name}#`));
  }
  /** What the numbers in it add up to. */
  get sum(): Place {
    return (this.total ??= new Place(`${this.name}+`));
  }
  private grow(into: Map<string, Place>, k: string, by: string): Place {
    const p = new Place(this.name === "" ? k : `${this.name}${by}${k}`);
    into.set(k, p);
    return p;
  }
}

/** The numbers of one position, used again for the next. */
export class Stands {
  private value = new Float64Array(1024);
  private when = new Int32Array(1024);
  private now = 1;
  /** The places written, the first `n` of it. */
  readonly on: number[] = [];
  n = 0;

  clear(): this {
    this.now++;
    this.n = 0;
    return this;
  }
  add(p: Place, x: number): void {
    const { at } = p;
    if (at >= this.value.length) this.widen(at);
    if (this.when[at] === this.now) this.value[at]! += x;
    else {
      this.when[at] = this.now;
      this.value[at] = x;
      this.on[this.n++] = at;
    }
  }
  get(p: Place): number {
    return this.when[p.at] === this.now ? this.value[p.at]! : 0;
  }
  at(i: number): number {
    return this.value[i]!;
  }
  /** By name, for whoever keeps it or sends it to another thread. */
  named(): Map<string, number> {
    return new Map(this.on.slice(0, this.n).map((i) => [Place.all[i]!.name, this.value[i]!]));
  }
  private widen(at: number): void {
    const size = Math.max(at + 1, this.value.length * 2);
    const [value, when] = [new Float64Array(size), new Int32Array(size)];
    value.set(this.value);
    when.set(this.when);
    [this.value, this.when] = [value, when];
  }
}

const root = new Place("");
export const HEALTH = root.in("health");
/** The foes' health and block together. */
export const FOES = root.in("foes");
export const top = (name: string): Place => root.in(name);

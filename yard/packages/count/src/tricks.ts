// The tricks of a game, found and not named by us: a few cards and things that together make a turn many times what an
// ordinary deck's best turn is, and that fall apart when one of them is taken out.
//
// Bags of ten pieces are put to a thinned starting deck, some by a roll, most by what the cards' own words say goes
// together, and each deck is given four turns before foes that hardly fall. The few whose best turn stands far out are
// taken apart until only what makes it is left (`least`), then grown again with others, and at last each of their pieces is
// tried against others that might do as well (`places`): a trick is as easy to come by as there are cards that fill its places.

import type { Game } from "@yard/core";
import { relicText } from "@yard/core";
import { mix } from "@yard/sim";
import { Faces } from "../../sim/src/faces.ts";
import type { Face, Theme } from "../../sim/src/genre.ts";
import type { Trick } from "./goes.ts";
import type { Threads } from "./many.ts";
import type { Bag, Look, Post, Tried } from "./turns.ts";
import { pieces } from "./turns.ts";

/** `times`: its best turn against the best turn of a deck with ten ordinary finds, on the same fights. */
export type Found = { readonly set: Bag; readonly times: number; readonly plays: number };
export type Trying = { readonly look: Look; readonly free: boolean; readonly seed: number; readonly seconds: number; readonly say: (line: string) => void };

const [TURNS, THICK, BAG_CARDS, BAG_THINGS] = [4, 12, 7, 3];
const bare = (x: string): string => x.replace(/\++$/, "");
const isThing = (x: string): boolean => x.startsWith("*");
const cardsFirst = (bag: Bag): Bag => [...bag.filter((x) => !isThing(x)), ...bag.filter(isThing)];
const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
const middle = (xs: readonly number[]): number => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;

/** The words by which a person knows what drives a turn: more cards, more energy, something done twice, a cost that goes. */
const DRIVES: readonly (readonly [string, RegExp])[] = [
  ["draws", /\bdraw/i],
  ["energy", /\benergy|\bcosts? (?:0|nothing|\d+ less)|\bfree\b/i],
  ["again", /\btwice|\bdouble|\btriple|\bagain|\bcopy|\bcopies|\bfor (?:each|every)|\btimes\b|\beach time|\bwhenever|\bevery time/i],
];

/** How good a trick is for what it takes to find it: a piece more has to bring a good deal. */
const worth = (f: Found): number => Math.log(f.times) / f.set.length ** 0.5;

export class Search {
  readonly game: Game;
  readonly id: string;
  private readonly threads: Threads;
  private readonly o: Trying;
  readonly cards: readonly string[];
  readonly things: readonly string[];
  /** A starting deck with half of what it has twice or more taken out, as somebody has it who goes for something. */
  readonly thin: Bag;
  posts: readonly Post[] = [];
  /** The best turn of a deck of ordinary finds, before each post. */
  private usual: readonly number[] = [];
  private readonly faces: Faces;
  private readonly words = new Map<string, Face>();
  private readonly known = new Map<string, Promise<{ readonly times: number; readonly plays: number }>>();
  private readonly until: number;
  /** How far the bags with each piece stood out, on the mean, and in how many: the next bags have more of what did. */
  private readonly stood = new Map<string, { sum: number; n: number }>();
  tried = 0;
  /** Every least set on the way, however strong. */
  readonly kept: Found[] = [];

  constructor(game: Game, id: string, threads: Threads, o: Trying) {
    this.game = game;
    this.id = id;
    this.threads = threads;
    this.o = o;
    this.until = Date.now() + o.seconds * 1000;
    const p = pieces(game);
    [this.cards, this.things] = [p.cards, p.things];
    const n = new Map<string, number>();
    for (const c of game.content.starterDeck) n.set(c, (n.get(c) ?? 0) + 1);
    this.thin = [...n].flatMap(([c, k]) => Array.from({ length: k === 1 ? 1 : Math.floor(k / 2) }, () => c));
    this.faces = new Faces(game);
    for (const c of p.cards) this.words.set(c, this.faces.of({ card: c as never, tier: game.content.tuning.starterTier ?? 0 }));
    for (const t of p.things) this.words.set(`*${t}`, { id: `*${t}`, words: relicText({ game, combat: null }, game.content.relics[t as never]!), looks: 1 });
  }

  /** Three plain fights of each of the first acts to choose the four posts from. */
  private candidates(): Post[] {
    const { seed } = this.o;
    const acts = this.game.content.acts.map((a) => a.act as number).slice(0, 3);
    const plain = Object.values(this.game.content.cases).filter((c) => c.tier === "normal" && c.enemies.length > 0);
    return acts.flatMap((act) => {
      const of = plain.filter((c) => c.act === act).sort((a, b) => mix(seed, a.id.length, a.id.charCodeAt(a.id.length - 1), 5) - mix(seed, b.id.length, b.id.charCodeAt(b.id.length - 1), 5));
      return of.slice(0, 4).map((c, i) => ({ fight: c.id, act, seed: 100 + mix(seed, act, i) % 100_000 }));
    });
  }

  private left(): boolean {
    return Date.now() < this.until;
  }

  private weight(x: string): number {
    const s = this.stood.get(bare(x));
    return s === undefined ? 1 : Math.exp(1.5 * (s.sum / (s.n + 3)));
  }
  private heard(bag: Bag, times: number): void {
    for (const x of new Set(bag.map(bare))) {
      const s = this.stood.get(x) ?? { sum: 0, n: 0 };
      this.stood.set(x, { sum: s.sum + Math.log(times), n: s.n + 1 });
    }
  }
  /** One of these, by a roll, those that stood out before oftener. */
  private pick(of: readonly string[], r: number): string | undefined {
    if (of.length === 0) return undefined;
    const w = of.map((x) => this.weight(x));
    let at = ((r % 100_003) / 100_003) * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < of.length; i++) if ((at -= w[i]!) <= 0) return of[i];
    return of.at(-1);
  }

  /** Ten pieces: `kind` 0 by a roll, 1 round a thing that several of them name, 2 what drives a turn, with something to pay for it. */
  bag(k: number, kind: number, from: Bag = [], size = BAG_CARDS + BAG_THINGS): Bag {
    const out: string[] = [...from];
    const had = new Set(out.map(bare));
    const r = (i: number, n: number): number => mix(this.o.seed, k, i, 11) % Math.max(1, n);
    let at = 0;
    const put = (x: string | undefined): void => {
      if (x === undefined || out.length >= size) return;
      const cards = out.filter((y) => !isThing(y)).length;
      if (isThing(x) ? had.has(x) || out.length - cards >= Math.max(BAG_THINGS, size - BAG_CARDS) : cards >= Math.max(BAG_CARDS, size - BAG_THINGS)) return;
      had.add(bare(x));
      out.push(isThing(x) || x.endsWith("+") ? x : r(900 + out.length, 5) < 3 ? `${x}+` : x);
    };
    const all = [...this.words.keys()];
    const { reading } = this.faces;
    const some = (of: readonly string[], n: number): void => {
      for (let i = 0; i < n; i++) put(this.pick(of, r(at++, 100_003)));
    };
    if (kind === 1) {
      const first = from.length > 0 ? bare(from[r(at++, from.length)]!) : all[r(at++, all.length)]!;
      if (from.length === 0) put(first);
      const f = this.words.get(first);
      const reads = f === undefined ? null : reading.of(f);
      const themes: Theme[] = reads === null ? [] : [...reads.wants, ...reads.gives];
      const t = themes[r(at++, themes.length)];
      if (t !== undefined) some(all.filter((x) => reading.names(this.words.get(x)!, t)), 5);
      some(all.filter((x) => DRIVES[2]![1].test(this.words.get(x)!.words)), 1);
    } else if (kind === 2) {
      for (const [, by] of DRIVES) some(all.filter((x) => by.test(this.words.get(x)!.words)), 2 + r(at++, 2));
      // One card twice: many a turn goes round on two of the same.
      if (r(at++, 2) === 0) out.length > 0 && !isThing(out[0]!) && out.length < size && out.push(out[0]!);
    }
    const stars = this.things.map((x) => `*${x}`);
    for (let i = 0; i < 60 && out.length < size; i++) put(this.pick(r(at++, 10) < 7 ? this.cards : stars, r(at++, 100_003)));
    return cardsFirst(out);
  }

  private async fights(of: readonly { readonly bag: Bag; readonly post: number }[], told = false): Promise<readonly (Tried | null)[]> {
    const { look, free } = this.o;
    this.tried += of.length;
    const size = 6;
    const parts = Array.from({ length: Math.ceil(of.length / size) }, (_, i) => of.slice(i * size, (i + 1) * size));
    return (await this.threads.many("posts", parts.map((p) => ({ game: this.id, free, look, turns: TURNS, thick: THICK, lent: Math.min(99, Math.round(this.game.content.economy.maxHp * 0.4)), told, of: p.map(({ bag, post }) => ({ deck: [...bag, ...this.thin], at: this.posts[post]!, front: bag.filter((x) => !isThing(x)).length })) })))).flat();
  }

  /** What ordinary finds come to, before each post: what every bag is held against. */
  async settle(): Promise<readonly number[]> {
    // The four fights whose turns are thought through soonest, one of the first act, two of the second, one of the third.
    const all = this.candidates();
    this.posts = all;
    const trial = [0, 1, 2].map((k) => this.bag(6_000_000 + k, 0));
    const seen = await this.fights(all.flatMap((_, post) => trial.map((bag) => ({ bag, post }))));
    const of = all.map((p, i) => ({ p, ms: mean(seen.slice(i * 3, i * 3 + 3).map((x) => x?.ms ?? 1e9)), best: mean(seen.slice(i * 3, i * 3 + 3).map((x) => x?.best ?? 0)) }));
    const usual = middle(of.map((x) => x.best));
    const fair = of.filter((x) => x.best > usual / 2.5 && x.best < usual * 2.5);
    const acts = [...new Set(all.map((p) => p.act))];
    const from = (act: number, n: number): Post[] => fair.filter((x) => x.p.act === act).sort((a, b) => a.ms - b.ms).slice(0, n).map((x) => x.p);
    const chosen = acts.length === 1 ? from(acts[0]!, 4) : [...from(acts[0]!, 1), ...from(acts[1]!, 2), ...(acts[2] === undefined ? [] : from(acts[2], 1))];
    this.posts = chosen.length >= 3 ? chosen : fair.slice(0, 4).map((x) => x.p);
    const bags = Array.from({ length: 14 }, (_, k) => this.bag(5_000_000 + k, 0));
    const r = await this.fights(this.posts.flatMap((_, post) => bags.map((bag) => ({ bag, post }))));
    this.usual = this.posts.map((_, p) => Math.max(1, middle(r.slice(p * bags.length, (p + 1) * bags.length).map((x) => x?.best ?? 0))));
    return this.usual;
  }

  /** A bag's best turn against the usual one: the mean over the posts, each put into the same scale. */
  times(bag: Bag, posts = this.posts.map((_, i) => i)): Promise<{ readonly times: number; readonly plays: number }> {
    const key = `${[...bag].sort().join(" ")}|${posts.join()}`;
    let at = this.known.get(key);
    if (at === undefined) {
      this.known.set(key, (at = this.fights(posts.map((post) => ({ bag, post }))).then((r) => ({
        times: Math.exp(mean(r.map((x, i) => Math.log(Math.max(0.05, (x?.best ?? 0) / this.usual[posts[i]!]!))))),
        plays: Math.max(0, ...r.map((x) => Math.max(0, ...(x?.plays ?? [])))),
      }))));
    }
    return at;
  }

  /** What makes it: every piece taken out that it does as well without, or nearly. Each step down is kept: a smaller set that does nearly as well may be the trick, and the rest what lies beside it. */
  async least(bag: Bag, keep: (f: Found) => void = () => {}): Promise<Found> {
    const half = [0, 2].filter((i) => i < this.posts.length);
    let set = [...bag];
    let now = await this.times(set);
    let goal = 1 + (now.times - 1) * 0.75;
    // Never cut short by the clock: a set half taken apart is told with everything that lay beside the trick.
    while (set.length > 1) {
      // Which pieces matter is asked on two of the posts, and what is left is asked on all.
      const here = await this.times(set, half);
      const outs = await Promise.all(set.map((_, i) => this.times(set.toSpliced(i, 1), half)));
      const order = set.map((_, i) => i).sort((a, b) => outs[b]!.times - outs[a]!.times);
      const can = order.filter((i) => outs[i]!.times >= 1 + (here.times - 1) * 0.8);
      let next: string[] | null = null;
      for (let n = Math.min(can.length, set.length - 1); n >= 1 && next === null; n = Math.floor(n / 2)) {
        const gone = new Set(can.slice(0, n));
        const fewer = set.filter((_, i) => !gone.has(i));
        const m = await this.times(fewer);
        if (m.times >= goal) [next, now] = [fewer, m];
      }
      if (next === null) {
        // Nothing can go for nothing. What goes for least goes, and what is left is asked anew.
        keep({ set, times: now.times, plays: now.plays });
        const fewer = set.toSpliced(order[0]!, 1);
        const m = await this.times(fewer);
        if (m.times < 1.5) break;
        [next, now] = [fewer, m];
        goal = 1 + (now.times - 1) * 0.75;
      }
      set = next;
    }
    // A card that does it as it is found need not be made better.
    for (let i = 0; i < set.length && set.length < 5; i++) if (set[i]!.endsWith("+")) {
      const plain = set.with(i, bare(set[i]!));
      const m = await this.times(plain);
      if (m.times >= goal) [set, now] = [plain, m];
    }
    keep({ set, times: now.times, plays: now.plays });
    return { set, times: now.times, plays: now.plays };
  }

  /** The whole search: the best least sets, the strongest first. */
  async find(): Promise<readonly Found[]> {
    const { say } = this.o;
    await this.settle();
    say(`an ordinary deck's best turn takes ${this.usual.map((x) => Math.round(x)).join(", ")} off the foes of four fights`);
    const found = new Map<string, Found>();
    const keep = (f: Found): void => {
      this.kept.push(f);
      if (f.times >= 1.5) found.set([...f.set].sort().join(" "), f);
    };
    const sift = async (bags: readonly Bag[], most: number): Promise<readonly Bag[]> => {
      const first = await Promise.all(bags.map((bag, i) => this.times(bag, [i % this.posts.length]).then((t) => (this.heard(bag, t.times), { bag, t: t.times }))));
      const some = first.sort((a, b) => b.t - a.t).slice(0, most * 3);
      const all = await Promise.all(some.map(({ bag }) => this.times(bag).then((t) => ({ bag, t: t.times }))));
      return all.sort((a, b) => b.t - a.t).slice(0, most).map((x) => x.bag);
    };
    // Each piece alone: one that does it by itself is no trick but a card too good, and what does something alone is tried oftener with others.
    const ones: Found[] = [];
    const each = [...this.words.keys()].sort((a, b) => mix(this.o.seed, a.length, a.charCodeAt(1), a.charCodeAt(a.length - 1)) - mix(this.o.seed, b.length, b.charCodeAt(1), b.charCodeAt(b.length - 1)));
    // Where a turn is dear to think through (Pelagic's boards), not all of them: half the time is for what they do together.
    for (let i = 0; i < each.length && (i === 0 || Date.now() < this.until - this.o.seconds * 500); i += 48) ones.push(...(await Promise.all(each.slice(i, i + 48).map((x, j) => this.times([isThing(x) ? x : `${x}+`], [j % 2, 2 + (j % 2)]).then((t) => ({ set: [isThing(x) ? x : `${x}+`], ...t }))))));
    for (const f of ones) this.heard(f.set, Math.max(0.5, f.times));
    for (const f of ones.sort((a, b) => b.times - a.times).slice(0, 12)) keep({ ...f, ...(await this.times(f.set)) });
    say(`alone, the most: ${ones.slice(0, 6).map((f) => `${f.set[0]} x${f.times.toFixed(1)}`).join(", ")}`);
    for (let round = 0; this.left() && round < 12; round++) {
      const news = Array.from({ length: round === 0 ? 240 : 120 }, (_, i) => this.bag(round * 10_000 + i, i % 5 === 0 ? 0 : i % 5 < 3 ? 1 : 2));
      // The best so far, with others beside them; not only the first of them, or the search finds one trick ten times.
      const best = this.best(found, 8);
      const grown = best.flatMap((f, j) => Array.from({ length: 16 }, (_, i) => this.bag(round * 10_000 + 5000 + j * 100 + i, i % 3, f.set, Math.min(10, f.set.length + 4))));
      const good = await sift([...news, ...grown], 9);
      await Promise.all(good.map((bag) => this.least(bag, keep)));
      say(`${this.tried} decks tried; ${found.size} least sets; the best ${this.best(found, 3).map((f) => `${f.set.join(" + ")} x${f.times.toFixed(1)}`).join("; ")}`);
    }
    return this.best(found, 40);
  }

  /** The strongest, no two of which share more than half of what makes them. */
  best(found: ReadonlyMap<string, Found>, n: number): readonly Found[] {
    const out: Found[] = [];
    // A piece more has to bring something: two sets as strong are told by the smaller.
    for (const f of [...found.values()].sort((a, b) => worth(b) - worth(a))) {
      const same = (o: Found): number => f.set.filter((x) => o.set.some((y) => bare(y) === bare(x))).length / Math.min(f.set.length, o.set.length);
      if (out.every((o) => same(o) <= 0.5 || (f.set.length > o.set.length && f.times > 2 * o.times))) out.push(f);
      if (out.length >= n) break;
    }
    return out;
  }

  /** What else fills each place: with it in the piece's stead, the turn is worth nearly as much. */
  async places(f: Found, each = 40): Promise<Trick> {
    const goal = 1 + (f.times - 1) * 0.6;
    const { reading } = this.faces;
    const places = await Promise.all(f.set.map(async (piece, i) => {
      const its = this.words.get(bare(piece));
      const like = (x: string): boolean => {
        const w = this.words.get(x)!;
        if (its === undefined || isThing(x) !== isThing(piece)) return false;
        const r = reading.of(its);
        return [...r.wants, ...r.gives].some((t) => reading.names(w, t)) || DRIVES.some(([, by]) => by.test(its.words) && by.test(w.words));
      };
      const rest = f.set.map(bare);
      const others = [...this.words.keys()].filter((x) => !rest.includes(x) && like(x)).sort((a, b) => mix(this.o.seed, a.length, a.charCodeAt(0), i) - mix(this.o.seed, b.length, b.charCodeAt(0), i)).slice(0, each);
      const up = piece.endsWith("+") ? "+" : "";
      const first = await Promise.all(others.map((x) => this.times(f.set.with(i, isThing(x) ? x : `${x}${up}`), [i % this.posts.length]).then((t) => ({ x: isThing(x) ? x : `${x}${up}`, t: t.times }))));
      const good = first.filter((x) => x.t >= goal).sort((a, b) => b.t - a.t).slice(0, 10);
      const sure = await Promise.all(good.map(({ x }) => this.times(f.set.with(i, x)).then((t) => ({ x, t: t.times }))));
      return [piece, ...sure.filter((x) => x.t >= goal).sort((a, b) => b.t - a.t).map((x) => x.x)];
    }));
    return { places };
  }

  /**
   * What made the great turn of a run: its own deck before the same fight, foes that hardly fall, the same shuffles, and each
   * piece in turn changed for a plain starting card, so that all else is drawn as before. What falls most when it goes, first.
   */
  async made(deck: Bag, at: { readonly fight: string; readonly act: number }, seeds = 3): Promise<{ readonly best: number; readonly by: readonly { readonly piece: string; readonly keeps: number }[] }> {
    const starts = new Set<string>(this.game.content.starterDeck);
    const plain = this.game.content.starterDeck[0]! as string;
    const own = [...new Set(deck.filter((x) => isThing(x) || !starts.has(bare(x))))];
    const without = (piece: string): Bag => (isThing(piece) ? deck.filter((x) => x !== piece) : deck.map((x) => (x === piece ? plain : x)));
    const { look, free } = this.o;
    const ask = async (d: Bag): Promise<number> => {
      const r = (await this.threads.many("posts", Array.from({ length: seeds }, (_, i) => ({ game: this.id, free, look, turns: TURNS + 1, thick: THICK, lent: 60, of: [{ deck: d, at: { ...at, seed: 9000 + 31 * i } }] })))).flat();
      this.tried += r.length;
      return mean(r.map((x) => x?.best ?? 0));
    };
    const best = await ask(deck);
    const by = await Promise.all(own.map(async (piece) => ({ piece, keeps: (await ask(without(piece))) / Math.max(1, best) })));
    return { best, by: by.sort((a, b) => a.keeps - b.keeps) };
  }

  /** One of its great turns, act by act. */
  async show(f: Found): Promise<Tried | null> {
    const r = await this.fights(this.posts.map((_, post) => ({ bag: f.set, post })), true);
    return r.reduce((a, b) => ((b?.best ?? 0) > (a?.best ?? 0) ? b : a), null);
  }
}

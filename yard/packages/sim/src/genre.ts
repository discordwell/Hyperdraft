// The player who knows the genre and not the game (BRIEF 5.171, 2026-12-25): somebody who has played ten games of this
// kind sits down to a first run of this one. This file is what goes on in that head between the fights, for any game: it
// reads the cards' own words and nothing else, so a game gives it no list of what goes together.
//
// - Cards that name the same thing belong together. Which words are names worth building on is read off the whole pool:
//   what most cards say (a turn, a hand) binds nothing, what one card says binds nothing either.
// - A card says of a thing that it makes or does it, or that it wants it ("each time", "for each", "twice"): the first
//   kind feeds the second, and a deck needs both.
// - After a few cards there is a deck in mind. From then on what does not belong is left, however strong it looks alone,
//   and a card has to do more than the deck's average card to be worth its place.
//
// It holds no measured number of any game. What a card looks like by itself (`looks`) comes from whoever lays a game on.
// No import: a kit file goes to older builds, and Hold Fast and PONDEROUS have engines of their own.

/** A card, a relic or somebody aboard, as the page shows it. */
export type Face = {
  readonly id: string;
  /** What it says, as the page says it. */
  readonly words: string;
  /** What the page prints on it beside the words: its kind, a suit, a sign. */
  readonly tags?: readonly string[];
  /** How strong it looks by itself: 1 is an ordinary card of a first reward. */
  readonly looks: number;
  readonly starter?: boolean;
};

/** A thing that several cards name. */
export type Theme = { readonly name: string; readonly terms: ReadonlySet<string>; /** How much there is to build on it: 1 is a thing that eight cards name, some that want it and some that give it. */ weight: number };
type Reads = { readonly wants: ReadonlySet<Theme>; readonly gives: ReadonlySet<Theme> };

const PLAIN_WORDS = new Set(
  ("a an the this that these those it its itself of to in on at by for from with without and or nor but so if when while as than then until before after during is are was were be been being has have had do does did done can could may might must will would shall " +
    "not no never only also too even still yet both either each every all any some other another else more most less least much many few first last next once again own same such which who whom whose what whatever where how why there here " +
    "you your yours they them their he him his she her hers i my me we our us one two three four five six seven eight nine ten half whole up down out off over under into onto through between beside behind against along around " +
    "didn doesn don isn aren twice double triple times anything nothing something everything cannot come comes came put puts get gets got make makes made take takes took taken use uses used gain gains give gives given have go goes stay stays act acts run good hard harder hardest large larger largest small smaller big bigger new old back front open empty side top bottom random chosen choose full equally together alone " +
    "foe foes enemy enemies monster monsters opponent opponents target targets player hero " +
    "turn fight combat card cards deck begin begins start starts end ends time times number amount way part thing things now instead already ever always just least up to per equal").split(" "),
);
/**
 * Where a sentence stops saying what the card does and says what it waits for or counts: "each time another hand lets go,
 * throws or slips", "for each wound", "if you have a wolf". What stands from there to the end of the clause is wanted.
 */
const WISH = /\b(?:each time|every time|whenever|when|while|if|for (?:each|every)|once for (?:each|every)|as (?:many|much|large|hard) as|equal to|by the number of|(?:each|every|any|another) (?:other )?[a-z]+ (?:that|which|who))\b/gi;
/** What the card waits for from itself ("when it grabs", "while this holds") it brings along. */
const ITSELF = /^\s*(?:it|its|it's|this|you play this)\b/i;
/** A clause ends at a comma, but for one between the things of a list. */
const CLAUSE = /,(?!\s+(?:[\w’'-]+\s+){1,3}?(?:or|and)\b)/;
const IRREGULAR: Readonly<Record<string, string>> = { thrown: "throw", threw: "throw", caught: "catch", held: "hold", struck: "strike", lost: "lose", drawn: "draw", drew: "draw", dealt: "deal", dealing: "deal", hit: "hit", broken: "break", broke: "break", gone: "go", went: "go", goes: "go", got: "get", bled: "bleed", fed: "feed", burnt: "burn", burned: "burn", frozen: "freeze", slept: "sleep", bought: "buy", sold: "sell", taken: "take", took: "take", given: "give", gave: "give", ate: "eat", eaten: "eat", left: "leave", kept: "keep", wolves: "wolf", dice: "die" };

/** A word without its ending, so that throws, throwing and thrown are one. */
export function stem(word: string): string {
  const w = word.toLowerCase();
  if (IRREGULAR[w] !== undefined) return IRREGULAR[w];
  if (w.length > 5 && w.endsWith("ing")) return undouble(w.slice(0, -3));
  if (w.length > 4 && w.endsWith("ied")) return `${w.slice(0, -3)}y`;
  if (w.length > 4 && w.endsWith("ies")) return `${w.slice(0, -3)}y`;
  if (w.length > 4 && w.endsWith("ed")) return undouble(w.slice(0, -2));
  if (w.length > 4 && /(ch|sh|ss|x|z)es$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return dropE(w.slice(0, -1));
  return dropE(w);
}
const undouble = (w: string): string => (/([bdgklmnprt])\1$/.test(w) && !/(ll|ss)$/.test(w) ? w.slice(0, -1) : dropE(w));
/** squeeze, squeezes and squeezed end alike. */
const dropE = (w: string): string => (w.length > 4 && w.endsWith("e") ? w.slice(0, -1) : w);

const termsIn = (text: string): string[] => (text.replace(/['’][a-z]*\b/g, "").match(/[A-Za-z][A-Za-z-]+/g) ?? []).filter((w) => !PLAIN_WORDS.has(w.toLowerCase())).map(stem).filter((w) => w.length > 1 && !PLAIN_WORDS.has(w));
const sentences = (text: string): string[] => text.split(/(?<=[.:;!?])\s+|\n+/).filter((s) => s !== "");

/** A sentence in its two halves: what the card does, and what it waits for or counts. */
export function parted(s: string): { readonly does: string; readonly waits: string } {
  let does = "", waits = "", at = 0;
  for (const m of s.matchAll(WISH)) {
    if (m.index < at) continue;
    does += s.slice(at, m.index);
    const from = m.index + m[0].length, rest = s.slice(from), end = CLAUSE.exec(rest)?.index ?? rest.length;
    if (ITSELF.test(rest)) does += ` ${rest.slice(0, end)}`;
    else waits += ` ${m[0]} ${rest.slice(0, end)}`;
    at = from + end;
  }
  return { does: does + s.slice(at), waits };
}

/** Named by at least so many cards, and by no more than this share of them; and so many are enough to build on. */
const FEWEST = 3, MOST = 0.3, ENOUGH = 8;
/** Two words that stand together this often are one thing (a container, a wreck and a missile; let and go). */
const TOGETHER = 0.6;

/** What the words of a game's cards bind together. `all`: the cards its page can show; `terms`: words the game itself explains, where it has such a list, and then no other word is a name. */
export class Reading {
  readonly themes: readonly Theme[];
  private readonly by = new Map<string, Theme>();
  private readonly known = new WeakMap<Face, Reads>();

  constructor(all: readonly Face[], terms?: readonly string[]) {
    const only = terms === undefined ? null : new Set(terms.flatMap(termsIn));
    const named = new Map<string, Set<string>>();
    for (const f of all) for (const t of [...termsIn(f.words), ...(f.tags ?? []).map((x) => x.toLowerCase())]) if (only === null || only.has(t) || (f.tags ?? []).some((x) => x.toLowerCase() === t)) named.set(t, (named.get(t) ?? new Set()).add(f.id));
    const n = new Set(all.map((f) => f.id)).size;
    const left = [...named].filter(([, ids]) => ids.size >= FEWEST).sort((a, b) => b[1].size - a[1].size || a[0].localeCompare(b[0]));
    const groups: { terms: string[]; ids: Set<string> }[] = [];
    for (const [term, ids] of left) {
      const like = groups.find((g) => [...ids].filter((id) => g.ids.has(id)).length / new Set([...ids, ...g.ids]).size >= TOGETHER);
      if (like === undefined) groups.push({ terms: [term], ids: new Set(ids) });
      else { like.terms.push(term); for (const id of ids) like.ids.add(id); }
    }
    const themes = groups.filter((g) => g.ids.size <= MOST * n).map((g) => ({ name: g.terms.slice(0, 3).join(" "), terms: new Set(g.terms), weight: 1, ids: g.ids }));
    for (const t of themes) for (const term of t.terms) this.by.set(term, t);
    // A deck is built on what enough cards speak of, and on both sides of it: something that wants the thing, and something that gives it.
    const cards = [...new Map(all.map((f) => [f.id, f])).values()].map((f) => this.of(f));
    for (const t of themes) {
      const sides = [cards.some((r) => r.wants.has(t)), cards.filter((r) => r.gives.has(t)).length > 1].filter(Boolean).length;
      t.weight = (Math.min(1, t.ids.size / ENOUGH) * Math.log(n / t.ids.size) * (1 + sides)) / (3 * Math.log(n / ENOUGH));
    }
    this.themes = themes;
  }

  /** What a card makes or does, and what it wants there to be. Quick for a face that was read before, so give the same one again. */
  of(f: Face): Reads {
    const had = this.known.get(f);
    if (had !== undefined) return had;
    const wants = new Set<Theme>(), gives = new Set<Theme>();
    for (const s of sentences(f.words)) {
      const { does, waits } = parted(s);
      for (const term of termsIn(does)) { const t = this.by.get(term); if (t !== undefined) gives.add(t); }
      for (const term of termsIn(waits)) { const t = this.by.get(term); if (t !== undefined) wants.add(t); }
    }
    for (const x of f.tags ?? []) { const t = this.by.get(x.toLowerCase()); if (t !== undefined) gives.add(t); }
    const reads = { wants, gives };
    this.known.set(f, reads);
    return reads;
  }
  names(f: Face, t: Theme): boolean { const r = this.of(f); return r.wants.has(t) || r.gives.has(t); }
}

/** The deck somebody means to have: one thing, and a second that a card of the deck ties to it. */
export type Plan = { readonly themes: readonly Theme[] };
/** How far the deck in mind has come: cards taken that belong to it, of all taken; those that want the thing and those that give it. */
export type Whole = { readonly plan: string; readonly belong: number; readonly taken: number; readonly wants: number; readonly gives: number; /** 0 to 1: the chance that by turn 3 one that wants it and one that gives it were in the same hand. 0.7 is a deck, 0.4 half of one, and below that it is pieces. */ readonly whole: number };

/** So many cards taken or rewards seen before there is a deck in mind. */
const MINDED = 3;
/** Another thing has to promise this much more before the deck in mind changes. */
const LOYAL = 1.5;
/** What a card is worth that does not belong, as a share of how it looks, once there is a deck in mind. At 0.5, 0.85 and 1 this player came as far in 200 first runs of Hold Fast; at 0.5 it passes about as many offers as people do (2026-12-25). */
const ASTRAY = 0.5;

/** What a hand of such games holds, and the turn by which the two halves of a deck should have met in one. */
const HAND = 5, MET_BY = 3;
const chances = new Map<string, number>();
/** The chance that two halves meet in one hand by then: of `n` cards, `wants` only want the thing, `gives` only give it and `both` do both; a pile too small for a hand is shuffled whole again. */
export function meets(wants: number, gives: number, both: number, n: number, hands = MET_BY): number {
  const key = `${wants} ${gives} ${both} ${n} ${hands}`, had = chances.get(key);
  if (had !== undefined) return had;
  const apart = (w: number, g: number, b: number, left: number, more: number): number => {
    if (more === 0) return 1;
    if (left < HAND) return left === n || n < HAND ? (w > 0 && g > 0 || b > 0 && w + g + b > 1 ? 0 : 1) : apart(wants, gives, both, n, more);
    let p = 0;
    // One hand has none of the one half, or none of the other; or a single card that is both, and nothing it could meet.
    const draw = (x: number, y: number, z: number): number => (choose(w, x) * choose(g, y) * choose(b, z) * choose(left - w - g - b, HAND - x - y - z)) / choose(left, HAND);
    for (let x = 0; x <= Math.min(w, HAND); x++) p += draw(x, 0, 0) * apart(w - x, g, b, left - HAND, more - 1);
    for (let y = 1; y <= Math.min(g, HAND); y++) p += draw(0, y, 0) * apart(w, g - y, b, left - HAND, more - 1);
    if (b > 0) p += draw(0, 0, 1) * apart(w, g, b - 1, left - HAND, more - 1);
    return p;
  };
  const met = 1 - apart(wants, gives, both, n, hands);
  chances.set(key, met);
  return met;
}
function choose(n: number, k: number): number { if (k < 0 || k > n) return 0; let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return c; }

/** So many foes at once are many; a card that reaches them all says so; and what a card is worth more that answers what the boss will ask. */
const MANY = 3, EVERY_FOE = /\b(?:all|every|each) (?:other )?(?:enem|foe|ship|monster|opponent)/i, ASKED = 0.4;

/** One run's head: what it has seen and what deck it has in mind. Give each run its own. */
export class Mind {
  private readonly reading: Reading;
  private readonly passed: Face[] = [];
  private rewards = 0;
  private plan: Plan = { themes: [] };
  private boss: { readonly themes: ReadonlySet<Theme>; readonly many: boolean } | null = null;
  private readonly averages = new WeakMap<readonly Face[], { readonly plan: Plan; readonly does: number }>();

  constructor(reading: Reading) { this.reading = reading; }

  /** A reward or a shop's shelf was looked at. What was there may come again. */
  saw(offer: readonly Face[]): void {
    this.rewards++;
    this.passed.push(...offer);
    if (this.passed.length > 12) this.passed.splice(0, this.passed.length - 12);
  }

  /** The way ahead shows who waits at its end: what the page says of a boss there, how many it says there are, and any signs it shows. No more than that: what a foe does is not known before it was met. */
  faces(words: string, foes: number, tags: readonly string[] = []): void { const { wants, gives } = this.reading.of({ id: "boss", words, tags, looks: 0 }); this.boss = { themes: new Set([...wants, ...gives]), many: foes >= MANY }; }

  /** What each thing promises this deck: the cards in it that name it, less the starters, and a little for those seen. */
  private promise(t: Theme, deck: readonly Face[]): number {
    const waits = (f: Face): boolean => this.reading.of(f).wants.has(t), by = (f: Face): number => (waits(f) ? 1.5 : this.reading.of(f).gives.has(t) ? 1 : 0);
    const sum = (of: readonly Face[]): number => of.reduce((n, f) => n + by(f), 0), taken = deck.filter((f) => f.starter !== true);
    // A thing that nothing waits for is a habit and no deck: it takes a card that pays for it, in the deck or seen going by.
    const pays = taken.some(waits) ? 1 : this.passed.some(waits) ? 0.7 : 0.4;
    return t.weight * pays * (sum(taken) + 0.15 * sum(deck.filter((f) => f.starter === true)) + 0.15 * sum(this.passed));
  }

  /** Thinks the deck in mind over, with this deck in hand: once for each choice, before anything is weighed. */
  think(deck: readonly Face[]): Plan {
    const taken = deck.filter((f) => f.starter !== true);
    if (taken.length < MINDED && this.rewards < MINDED) return { themes: [] };
    const all = this.reading.themes.map((t) => ({ t, p: this.promise(t, deck) })).filter((x) => x.p > 0).sort((a, b) => b.p - a.p);
    const best = all[0];
    if (best === undefined) return this.plan;
    const now = this.plan.themes[0], first = now !== undefined && this.promise(now, deck) * LOYAL >= best.p ? now : best.t;
    const second = all.find(({ t }) => t !== first && taken.some((f) => this.reading.names(f, first) && this.reading.names(f, t)));
    this.plan = { themes: second === undefined ? [first] : [first, second.t] };
    return this.plan;
  }

  /** Whether a card has to do with the deck in mind. */
  belongs(f: Face): boolean { return this.plan.themes.some((t) => this.reading.names(f, t)); }

  /** What having this card is worth to a deck (`rest`: the deck without it), in ordinary cards of a first reward; below nothing, the deck is better without it. Weighing changes no plan. */
  worth(f: Face, rest: readonly Face[]): number { return this.does(f, rest) - this.average(rest); }

  /** What a card does for a deck when it is drawn. */
  private does(f: Face, rest: readonly Face[]): number {
    const { plan } = this;
    if (plan.themes.length === 0) return f.looks + 0.3 * this.ties(f, rest);
    const r = this.reading.of(f);
    let fit = 0;
    for (const [i, t] of plan.themes.entries()) {
      let wants = 0, gives = 0;
      for (const x of rest) { const its = this.reading.of(x); if (its.wants.has(t)) wants++; if (its.gives.has(t)) gives++; }
      // One that wants the thing is as good as there are cards that give it; one that gives it, as there are cards that want it.
      fit += (i === 0 ? 1 : 0.5) * ((r.wants.has(t) ? 0.3 + Math.min(gives, 4) / 4 : 0) + (r.gives.has(t) ? 0.2 + 0.35 * Math.min(wants, 2) : 0));
    }
    // What the boss will ask: a card that has to do with what the page says of it, or that reaches them all where there are many.
    if (this.boss !== null) fit += (this.boss.many && EVERY_FOE.test(f.words) ? ASKED : 0) + ([...this.boss.themes].some((t) => this.reading.names(f, t)) ? ASKED / 2 : 0);
    const again = 0.15 * rest.filter((x) => x.id === f.id).length;
    return f.looks * (this.belongs(f) || f.starter === true || f.looks < 0 ? 1 : ASTRAY) + fit - again;
  }
  /**
   * What the average card of a deck does when it is drawn. A card more is drawn in place of one of these, so the better the
   * deck, the fewer are worth a place. This matters: in 200 first runs of Hold Fast on Hard this player won 6.8 fights a
   * run with a fixed price for a place and 7.7 with this one, on the same starts (2026-12-25).
   */
  private average(deck: readonly Face[]): number {
    const had = this.averages.get(deck);
    if (had?.plan === this.plan) return had.does;
    const does = deck.length === 0 ? 0 : deck.reduce((n, f, i) => n + this.does(f, deck.filter((_, j) => j !== i)), 0) / deck.length;
    this.averages.set(deck, { plan: this.plan, does });
    return does;
  }
  /** How many cards of the deck, starters aside, share something with it: all there is to go by before there is a deck in mind. */
  private ties(f: Face, rest: readonly Face[]): number {
    const r = this.reading.of(f), mine = [...r.wants, ...r.gives];
    return Math.min(2, rest.filter((x) => x.starter !== true && mine.some((t) => this.reading.names(x, t))).length);
  }

  /** How whole the deck in mind is. */
  whole(deck: readonly Face[]): Whole {
    const { plan } = this, taken = deck.filter((f) => f.starter !== true), [t] = plan.themes;
    const of = t === undefined ? [] : deck.map((f) => this.reading.of(f)), wants = of.filter((r) => r.wants.has(t!)).length, gives = of.filter((r) => r.gives.has(t!)).length, both = of.filter((r) => r.wants.has(t!) && r.gives.has(t!)).length;
    return { plan: plan.themes.map((x) => x.name).join(" + "), belong: taken.filter((f) => this.belongs(f)).length, taken: taken.length, wants, gives, whole: meets(wants - both, gives - both, both, deck.length) };
  }
}

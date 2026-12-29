// One step at work: a state of its own to change, what happened, and the ways the run changes a state. The parts and a
// game's own places work with it alike.

import type { Book } from "./book.ts";
import { strays } from "./check.ts";
import { type Die, die, pick, whole } from "./dice.ts";
import type { FightResult } from "./fight-door.ts";
import { artifactsOf, cardsAfter, cardsAt, isSold, leftBehind, offerCards } from "./parts/offers.ts";
import { turnOut } from "./parts/events.ts";
import { stopOf } from "./parts/rows.ts";
import { layShelf } from "./parts/shop.ts";
import { pickable, rulesOf, seamMends } from "./reckon.ts";
import type { Hands } from "./run-verbs.ts";
import type { Ask, CardInDeck, Game, Group, Its, OfferAsk, Place, Rank, RunEvent, RunState, Tally, Use } from "./types.ts";

/** What a place or an ask of a game's own works with. */
export type Doing<G extends Game = {}> = Pick<Work, "say" | "moment" | "die" | "leave" | "go" | "goOn" | "meet" | "end" | "addCard" | "part" | "offerArtifact" | "gain" | "earn" | "spend"> & {
  readonly book: Book<G>;
  /** To be changed in place. */
  readonly s: RunState<G>;
  readonly hands: Hands & Its<G, "hands", {}>;
  /** For the page to play and the log to tell. */
  tell(e: RunEvent<G>): void;
  /** Waits behind the asks that wait already. Its answer has to take it off again: `w.s.asks.shift()`. */
  ask(a: Ask<G>): void;
};

/** The least that anything outside a fight can leave of the health: runs are lost in fights, or where a game's own place ends them. */
const ALIVE = 1;

const groupsOf = (book: Book, act: number, rank: Rank): string[] => Object.keys(book.groups).filter((id) => book.groups[id]?.act === act && book.groups[id]?.rank === rank);

type Fight = Extract<Place, { at: "fight" }>;

export class Work {
  readonly book: Book;
  readonly s: RunState;
  readonly log: RunEvent[] = [];
  readonly hands: Hands;
  constructor(book: Book, s: RunState) {
    this.book = book;
    this.s = s;
    this.hands = { ...this.own, ...book.hands?.(this) };
  }

  tell(e: RunEvent): void {
    this.log.push(e);
  }

  ask(a: Ask): void {
    this.s.asks.push(a);
  }

  /** A die of the run's; the stream's name may be new. Whatever it rolls shows something, and undo stops there. */
  die(stream: string): Die {
    return die(this.s.dice, stream);
  }

  // -------------------------------------------------------------------------
  // The way.

  /** Back to the chart. */
  leave(): void {
    this.s.place = { at: "chart" };
  }

  beginAct(act: number): void {
    const { s, book } = this;
    const d = this.die("map");
    s.act = act;
    s.chart = book.map.draw(d, act);
    const [wrong] = strays(book, s.chart, act);
    if (wrong !== undefined) throw new Error(wrong);
    const boss = s.chart.stops.find((x) => x.kind === "boss");
    s.boss = boss === undefined ? "" : (boss.group ?? pick(d, groupsOf(book, act, "boss")));
    s.path = [];
    s.shown.groups = [];
    this.leave();
  }

  /** From the pause between two acts into the next. */
  goOn(): void {
    const mends = seamMends(this.book, this.s);
    this.beginAct(this.s.act + 1);
    this.hands.health(mends);
    this.tell({ e: "act", act: this.s.act });
    this.moment("actBegun");
  }

  /** Comes to a stop of the chart. */
  go(id: string): void {
    const { s, book } = this;
    const { kind, group } = stopOf(s.chart, id);
    this.leave();
    s.path.push(id);
    s.tally.stops[kind]++;
    const met = kind === "unknown" ? turnOut(this) : kind;
    this.tell({ e: "stop", id, kind, met });
    book.came?.(this);
    this.moment("stop");
    switch (met) {
      case "fight":
      case "hard":
      case "boss":
        return this.meet(met, group);
      case "find":
        return this.offerArtifact("find");
      case "rest":
        s.place = { at: "rest" };
        break;
      case "shop":
        s.place = { at: "shop", shelf: layShelf(book, s) };
        break;
      case "event":
        break;
      default:
        (book.stops as Readonly<Record<string, (w: Work) => void>> | undefined)?.[met]?.(this);
    }
    this.moment(met);
  }

  /** A fight of a rank: with whom the chart names, or with a group this act has not shown, and never the one just fought. An act's first stop is soft. */
  meet(rank: Rank, told?: string): void {
    const { s, book } = this;
    const seen = s.shown.groups;
    const all = groupsOf(book, s.act, rank);
    const soft = s.path.length === 1 && rank === "fight" ? all.filter((id) => book.groups[id]?.soft) : [];
    const fresh = all.filter((id) => !seen.includes(id));
    const other = all.filter((id) => id !== seen.at(-1));
    const group = told ?? (rank === "boss" ? s.boss : pick(this.die("fight"), [soft, fresh, other, all].find((x) => x.length > 0) ?? []));
    seen.push(group);
    s.place = { at: "fight", rank, group, then: [], fight: null };
  }

  /** Starts the fight that waits, once every ask is answered: it has to be given the deck as it is then. */
  settle(): void {
    const { s, book } = this;
    if (s.place.at !== "fight" || s.place.fight !== null || s.asks.length > 0) return;
    const { group, rank } = s.place;
    const waits = (how: string): boolean => (book.waits?.[how] === "boss" ? rank !== "boss" : book.waits?.[how] === "last" ? !this.last(rank) : false);
    const begins = s.begins.filter((b) => !waits(b));
    s.begins = s.begins.filter(waits);
    s.place.fight = book.door.start({
      seed: whole(this.die("fight"), 1, 2 ** 31), act: s.act, rank, group, foes: (book.groups[group] as Group).foes,
      deck: s.deck, artifacts: s.artifacts, health: s.health, healthMax: s.healthMax, rules: rulesOf(book, s), begins, own: s.own,
    });
    this.tell({ e: "fightBegun", group, rank });
  }

  /** Whether the run ends with this fight, however it goes. */
  private last(rank: Rank): boolean {
    return rank === "boss" && this.s.act === this.book.numbers.acts;
  }

  fightOver(over: "won" | "lost", result: FightResult): void {
    const { s, book } = this;
    const { rank, group, then } = s.place as Fight;
    s.tally.turns += result.turns;
    s.tally.healthLost += Math.max(0, s.health - result.health);
    s.health = result.health;
    for (const h of s.artifacts) Object.assign(h.counts, result.counts?.[h.id]);
    if (over === "lost") {
      s.health = 0;
      s.tally.lostTo = group;
      return this.end(false);
    }
    s.tally.won[rank]++;
    this.tell({ e: "fightWon", group, rank, turns: result.turns });
    if (this.last(rank)) {
      book.last?.(this, { group, result });
      return this.end(true);
    }

    s.place = { at: rank === "boss" ? "seam" : "chart" };
    const rules = rulesOf(book, s);
    const gold = book.gold ? whole(this.die("rewards"), ...book.gold.won[rank]) : 0;
    this.earn(gold);
    const mended = Math.min(rules.mends, s.healthMax - s.health);
    this.hands.health(mended);
    const prize = rank === "hard" && book.prizes?.hard === true;
    const [found] = prize ? artifactsOf(book, s, "plain", 1) : [];
    const artifacts = rank === "boss" ? artifactsOf(book, s, "boss", book.prizes?.boss ?? 0) : null;
    const cards = book.offers && (rank !== "boss" || book.offers.boss) ? cardsAfter(book, s, rank, rules.offer) : null;
    this.offer({ from: rank, gold, mended, gained: found ?? null, cards, artifacts });
    book.won?.(this, { rank, group, result });
    this.say(result.earned ?? []);
    this.say(then);
    this.moment("fightWon");
    if (rank === "hard") this.moment("hardWon");
    if (!prize) return;
    // Taken up last: what it does after a fight begins with the next one.
    if (found !== undefined) this.gain(found);
    else this.instead();
  }

  end(won: boolean): void {
    this.s.asks = [];
    this.s.place = { at: "end", won };
    this.tell({ e: "end", won });
  }

  // -------------------------------------------------------------------------
  // What verbs and artifacts do.

  say(uses: readonly Use[]): void {
    this.book.tongue.run(this.hands, uses);
  }

  /** Something happened that artifacts may wait for. */
  moment(on: string): void {
    for (const held of [...this.s.artifacts]) {
      for (const hook of this.book.artifacts?.[held.id]?.when ?? []) {
        if (hook.on !== on) continue;
        if (hook.every !== undefined) {
          held.counts[on] = ((held.counts[on] ?? 0) + 1) % hook.every;
          if (held.counts[on] !== 0) continue;
        }
        this.tell({ e: "spoke", id: held.id, on });
        this.say(hook.does);
      }
    }
  }

  private readonly own: Hands = {
    gold: (n) => (n < 0 ? this.spend("events", -n) : this.earn(n)),
    health: (n) => {
      const { s } = this;
      const was = s.health;
      s.health = n > 0 ? Math.min(s.healthMax, s.health + n) : Math.max(ALIVE, s.health + n);
      if (s.health > was) s.tally.healthMended += s.health - was;
      else s.tally.healthLost += was - s.health;
      if (s.health !== was) this.tell({ e: "health", n: s.health - was });
    },
    healthMax: (n) => {
      const { s } = this;
      s.healthMax += n;
      s.health = Math.max(ALIVE, Math.min(s.healthMax, s.health + Math.max(0, n)));
      this.tell({ e: "healthMax", n });
    },
    mend: (share) => this.hands.health(Math.round(share * this.s.healthMax)),
    card: (id, level) => this.addCard(id, level, false),
    lose: (id) => {
      const { s } = this;
      for (const c of s.deck.filter((x) => x.id === id)) this.part(c);
    },
    pick: (why, n, another) => {
      if (pickable(this.book, this.s, why).length > 0) this.ask({ ask: "pick", why, ...(another === undefined ? {} : { another }), left: n, price: 0, back: false, then: null });
    },
    draft: (rarity) => offerCards(this, (n) => (rarity === null ? cardsAfter(this.book, this.s, "fight", n) : cardsAt(this.book, this.s, rarity, n))),
    salvage: () => offerCards(this, (n) => leftBehind(this.book, this.s, n)),
    next: (how) => void (this.s.begins.includes(how) || this.s.begins.push(how)),
    promise: (id) => void this.s.promises.push({ id, act: this.s.act }),
    artifact: () => this.offerArtifact("event"),
    gain: (id) => this.gain(id),
    fight: (rank) => this.meet(rank),
  };

  /** Something to choose from, if there is anything: an empty table asks nothing. */
  offer(what: Omit<OfferAsk, "ask">): void {
    const some = <T>(of: readonly T[] | null): readonly T[] | null => (of !== null && of.length > 0 ? of : null);
    const [cards, artifacts] = [some(what.cards), some(what.artifacts)];
    if (cards !== null || artifacts !== null) this.ask({ ask: "offer", ...what, cards, artifacts });
  }

  offerArtifact(from: "find" | "event"): void {
    const artifacts = artifactsOf(this.book, this.s, "plain", from === "find" ? (this.book.prizes?.find ?? 0) : 1);
    if (artifacts.length > 0) this.offer({ from, gold: 0, mended: 0, gained: null, cards: null, artifacts });
    else this.instead();
  }

  /** What there is in place of an artifact once the run has them all. */
  private instead(): void {
    this.say(this.book.prizes?.instead ?? []);
  }

  gain(id: string): void {
    const { s, book } = this;
    s.artifacts.push({ id, counts: {} });
    this.tell({ e: "artifact", id });
    // What an artifact does as it is taken up is its own: the others do not hear it.
    for (const hook of book.artifacts?.[id]?.when ?? []) if (hook.on === "gained") this.say(hook.does);
  }

  /** A card leaves the deck for good. */
  part(card: CardInDeck): void {
    const { s, book } = this;
    s.deck = s.deck.filter((c) => c.uid !== card.uid);
    this.tell({ e: "card", what: "removed", ...card });
    book.parted?.(this, card);
  }

  /** `chosen`: the player took it from an offer or a shelf. */
  addCard(id: string, level: number, chosen: boolean): void {
    const { s, book } = this;
    const uid = `c${s.nextUid++}`;
    s.deck.push({ uid, id, level });
    const rarity = book.cards[id]?.rarity;
    if (chosen && isSold(rarity)) s.tally.taken[rarity]++;
    this.tell({ e: "card", what: "added", uid, id, level });
  }

  earn(n: number): void {
    if (n <= 0) return;
    this.pay(n);
    this.s.tally.goldEarned += n;
  }

  spend(on: keyof Tally["goldSpent"], n: number): void {
    if (n <= 0) return;
    this.pay(-n);
    this.s.tally.goldSpent[on] += n;
  }

  private pay(n: number): void {
    if (this.s.gold === undefined) throw new Error("gold is earned or spent, and the Book has no `gold`");
    this.s.gold += n;
    this.tell({ e: "gold", n });
  }
}

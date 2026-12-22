// The run: from the opening choice to the last boss. `runOf(book)` gives its rules: newRun, legal, step, ended, observe.
//
// A state is a place (the chart, a fight, a shop, a dock, an event, the pause between acts, the end) and a queue of
// asks (cards or artifacts on offer, a card to pick from the deck). While an ask waits, it is the page; when none
// does, the place is.

import type { Book } from "./book.ts";
import { ahead, drawChart, stopOf } from "./chart.ts";
import { die, newDice, pick, weigh, whole } from "./dice.ts";
import type { FightAct } from "./fight-door.ts";
import { type Observation, observe } from "./observe.ts";
import { asked, berthsOf, lookOf, pickable, rulesOf } from "./reckon.ts";
import type { Hands } from "./run-verbs.ts";
import { artifactsOf, cardsAfter, cardsAt, layShelf, leftBehind } from "./stock.ts";
import type { Act, Ask, Begin, Berth, CardInDeck, Difficulty, Group, Happening, Rank, Refused, RunEvent, RunState, Stepped, StopKind, Tally, Use } from "./types.ts";

export type Run = {
  newRun(setup: { readonly seed: number; readonly difficulty: Difficulty }): RunState;
  legal(s: RunState): readonly Act[];
  /** One act by its key. The state given is never changed. */
  step(s: RunState, key: string): Stepped | Refused;
  ended(s: RunState): "won" | "lost" | null;
  /** What the player may see. */
  observe(s: RunState): Observation;
};

type Pick = Extract<Ask, { ask: "pick" }>;
type AskOf<K extends Ask["ask"]> = Extract<Ask, { ask: K }>;

/** The least an artifact or an event can leave of the hull: ships are lost in fights. */
const AFLOAT = 1;
/** How many cards left on the road are remembered. */
const LEFT = 12;

const newTally = (): Tally => ({
  stops: { fight: 0, hard: 0, shop: 0, dock: 0, unknown: 0, find: 0, boss: 0 },
  met: { event: 0, fight: 0, shop: 0, find: 0 },
  won: { fight: 0, hard: 0, boss: 0 },
  turns: 0, hullLost: 0, hullMended: 0,
  goldEarned: 0, goldSpent: { cards: 0, artifacts: 0, odd: 0, removal: 0, events: 0 },
  seen: { common: 0, uncommon: 0, rare: 0 }, taken: { common: 0, uncommon: 0, rare: 0 },
  passed: 0, removed: 0, upgraded: 0, sunkBy: null,
});

export function runOf(book: Book): Run {
  const { tongue, numbers, door } = book;

  const legal = (s: RunState): readonly Act[] => {
    const [ask] = s.asks;
    if (ask?.ask === "offer") {
      return [
        ...(ask.cards ? [...ask.cards.map((c): Act => ({ key: `card:${c.id}`, do: "take", card: c.id })), { key: "pass", do: "pass" } as Act] : []),
        ...(ask.artifacts ? [...ask.artifacts.map((id): Act => ({ key: `artifact:${id}`, do: "hold", artifact: id })), { key: "decline", do: "decline" } as Act] : []),
      ];
    }
    if (ask) return [...pickable(book, s, ask.why).map((c): Act => ({ key: `pick:${c.uid}`, do: "pick", uid: c.uid })), ...(ask.back ? [{ key: "back", do: "back" } as Act] : [])];
    const { place } = s;
    const leave: Act = { key: "leave", do: "leave" };
    switch (place.at) {
      case "chart":
        return ahead(s.chart, s.path).map((x) => ({ key: `sail:${x.id}`, do: "sail", stop: x.id }));
      case "fight":
        return door.legal(place.fight).map((a) => ({ key: `f:${a.key}`, do: "fight", fight: a }));
      case "shop": {
        const rules = rulesOf(book, s);
        const can = (price: number): boolean => asked(rules, price) <= s.gold;
        const { shelf } = place;
        return [
          ...(["cards", "artifacts", "odd"] as const).flatMap((ware) => shelf[ware].filter((w) => can(w.price) && (ware !== "odd" || tongue.can(book.odd[w.id]?.does ?? [], lookOf(s)))).map((w): Act => ({ key: `buy:${w.id}`, do: "buy", ware, id: w.id }))),
          ...(shelf.removal !== null && can(shelf.removal) && pickable(book, s, "remove").length > 0 ? [{ key: "remove", do: "remove" } as Act] : []),
          leave,
        ];
      }
      case "dock":
        return [...berthsOf(book, s).filter((b) => tongue.can(b.does, lookOf(s))).map((b): Act => ({ key: `dock:${b.id}`, do: "berth", id: b.id })), leave];
      case "event":
        return [...(book.events[place.id]?.choices ?? []).filter((c) => tongue.can([...c.price, ...c.gain], lookOf(s))).map((c): Act => ({ key: `choose:${c.id}`, do: "choose", id: c.id })), leave];
      case "seam":
        return [{ key: "on", do: "on" }];
      case "end":
        return [];
    }
  };

  const step = (s: RunState, key: string): Stepped | Refused => {
    // A fight's step copies only the fight: it is made thousands of times a second by the test players.
    if (s.place.at === "fight" && s.asks.length === 0) {
      const act = key.startsWith("f:") ? door.read(s.place.fight, key.slice(2)) : null;
      return act ? fightStep(s, act) : { ok: false, why: `"${key}" cannot be done in this fight now` };
    }
    const act = legal(s).find((a) => a.key === key);
    if (!act) return { ok: false, why: `"${key}" cannot be done now` };
    const w = new Work(book, structuredClone(s));
    w.act(act);
    w.settle();
    return { ok: true, state: w.s, events: w.log, reveals: rolls(w.s) !== rolls(s) };
  };

  function fightStep(s: RunState, act: FightAct): Stepped {
    const place = s.place as Extract<RunState["place"], { at: "fight" }>;
    const r = door.step(place.fight, act);
    const events = r.events.map((event): RunEvent => ({ e: "fight", event }));
    const over = door.over(r.state);
    if (over === null) return { ok: true, state: { ...s, place: { ...place, fight: r.state } }, events, reveals: r.reveals };
    const w = new Work(book, structuredClone({ ...s, place: { ...place, fight: null } }));
    w.fightOver(over, door.result(r.state));
    w.settle();
    return { ok: true, state: w.s, events: [...events, ...w.log], reveals: true };
  }

  const run: Run = {
    newRun({ seed, difficulty }) {
      const w = new Work(book, {
        difficulty, dice: newDice(seed), act: 1, chart: { stops: [] }, boss: "", path: [], place: { at: "chart" }, asks: [],
        hull: numbers.start.hull, hullMax: numbers.start.hull, gold: numbers.start.gold,
        deck: book.starter.map((id, i) => ({ uid: `c${i + 1}`, id, level: 0 })), artifacts: [],
        rare: numbers.rare.start, removals: 0, begins: [], promises: [], left: [], chosen: [], story: null, shown: { events: [], artifacts: [], groups: [] }, nextUid: book.starter.length + 1, tally: newTally(),
      });
      w.beginAct(1);
      w.s.asks.push({ ask: "offer", from: "opening", gold: 0, mended: 0, gained: null, cards: null, pass: null, artifacts: artifactsOf(book, w.s, "opening", 3) });
      return w.s;
    },
    legal,
    step,
    ended: (s) => (s.place.at === "end" ? (s.place.won ? "won" : "lost") : null),
    observe: (s) => observe(book, s, legal(s)),
  };
  return run;
}

/** How many rolls a state has made: more than before means something hidden came into sight. */
const rolls = (s: RunState): number => Object.values(s.dice.rolled).reduce((a, b) => a + b, 0);

/** One step at work: a state of its own to change, and what happened. */
class Work {
  readonly book: Book;
  readonly s: RunState;
  readonly log: RunEvent[] = [];
  constructor(book: Book, s: RunState) {
    this.book = book;
    this.s = s;
  }

  act(a: Act): void {
    const { s, book } = this;
    switch (a.do) {
      case "sail": return this.sail(a.stop);
      case "take": {
        const ask = s.asks[0] as AskOf<"offer">;
        const { id, level } = ask.cards?.find((c) => c.id === a.card) as { id: string; level: number };
        this.addCard(id, level, true);
        this.leaveBehind(ask, id);
        ask.cards = null;
        this.moment("cardTaken");
        return this.answered();
      }
      case "pass": {
        const ask = s.asks[0] as AskOf<"offer">;
        s.tally.passed++;
        this.leaveBehind(ask, null);
        this.earn(ask.pass?.gold ?? 0);
        this.hands.hull(ask.pass?.hull ?? 0);
        ask.cards = null;
        this.moment("cardPassed");
        return this.answered();
      }
      case "hold": {
        (s.asks[0] as AskOf<"offer">).artifacts = null;
        this.answered();
        return this.gain(a.artifact);
      }
      case "decline": {
        (s.asks[0] as AskOf<"offer">).artifacts = null;
        return this.answered();
      }
      case "pick": return this.picked(a.uid);
      case "back": return void s.asks.shift();
      case "buy": return this.buy(a.ware, a.id);
      case "remove": {
        const price = asked(rulesOf(book, s), this.shelf().removal ?? 0);
        return void s.asks.push({ ask: "pick", why: "remove", left: 1, price, back: true, rest: null });
      }
      case "berth": {
        const berth = berthsOf(book, s).find((b) => b.id === a.id) as Berth;
        return this.berth(berth.does);
      }
      case "choose": {
        const event = (s.place as { id: string }).id;
        const choice = book.events[event]?.choices.find((c) => c.id === a.id);
        s.chosen.push({ event, choice: a.id });
        this.leave();
        const gain = choice?.gain ?? [];
        this.say(choice?.price ?? []);
        // A fight is a price paid by winning it.
        if (s.place.at === "fight") return void (s.place.then = gain);
        return this.say(gain);
      }
      case "leave":
        if (s.place.at === "event") s.chosen.push({ event: s.place.id, choice: null });
        return this.leave();
      case "on": {
        const mend = Math.round((s.hullMax - s.hull) * book.numbers.mend[s.difficulty]);
        this.beginAct(s.act + 1);
        this.hands.hull(mend);
        this.log.push({ e: "act", act: s.act });
        return this.moment("actBegun");
      }
      case "fight": throw new Error("a fight's act is its door's");
    }
  }

  /** Starts the fight that waits, once every ask is answered: it has to be given the deck as it is then. */
  settle(): void {
    const { s, book } = this;
    if (s.place.at !== "fight" || s.place.fight !== null || s.asks.length > 0) return;
    const { group, rank } = s.place;
    const last = rank === "boss" && s.act === book.numbers.acts;
    const begins = s.begins.filter((b) => b !== "late" || last);
    s.begins = s.begins.filter((b) => !begins.includes(b));
    s.place.fight = book.door.start({
      seed: whole(die(s.dice, "fight"), 1, 2 ** 31), act: s.act, rank, group, foes: (book.groups[group] as Group).foes,
      deck: s.deck, artifacts: s.artifacts, hull: s.hull, hullMax: s.hullMax, rules: rulesOf(book, s), begins,
    });
    this.log.push({ e: "fightBegun", group, rank });
  }

  // -------------------------------------------------------------------------
  // Sailing.

  /** Back to the chart. */
  leave(): void {
    this.s.place = { at: "chart" };
  }

  beginAct(act: number): void {
    const { s, book } = this;
    const d = die(s.dice, "map");
    s.act = act;
    s.chart = drawChart(d);
    s.boss = pick(d, Object.keys(book.groups).filter((id) => book.groups[id]?.act === act && book.groups[id]?.rank === "boss"));
    s.path = [];
    s.shown.groups = [];
    s.place = { at: "chart" };
  }

  sail(id: string): void {
    const { s } = this;
    const { kind } = stopOf(s.chart, id);
    s.path.push(id);
    s.tally.stops[kind]++;
    let met: StopKind | "event" = kind;
    if (kind === "unknown") {
      const d = die(s.dice, "events");
      const due = s.promises.find((p) => p.act < s.act)?.id;
      const event = due ?? this.nextEvent();
      const other = weigh(d, { ...this.book.numbers.unknown, ...(event === null ? { event: 0 } : {}) });
      const turned = due === undefined ? other : "event";
      s.tally.met[turned]++;
      met = turned;
      if (turned === "event" && event !== null) {
        s.shown.events.push(event);
        s.promises = s.promises.filter((p) => p.id !== event);
        s.place = { at: "event", id: event };
      }
    }
    this.log.push({ e: "stop", id, kind, met });
    this.moment("stop");
    if (met === "event") this.moment("event");
    if (met === "fight" || met === "hard" || met === "boss") this.meet(met);
    if (met === "find") this.offerArtifact("find");
    if (met === "dock") {
      s.place = { at: "dock" };
      this.moment("dock");
    }
    if (met === "shop") {
      s.place = { at: "shop", shelf: layShelf(this.book, s) };
      this.moment("shop");
    }
  }

  /** An event this run has not shown, or null when none is left for this act. Once an act has made a promise, none that could make another comes in it. */
  nextEvent(): string | null {
    const { s, book } = this;
    const promised = s.promises.some((p) => p.act === s.act);
    const pool = Object.keys(book.events).filter((id) => {
      const e = book.events[id] as Happening;
      return !s.shown.events.includes(id) && e.after === undefined && (e.acts ?? [s.act]).includes(s.act) && !(promised && e.choices.some((c) => c.gain.some((u) => u.v === "promise")));
    });
    return pool.length > 0 ? pick(die(s.dice, "events"), pool) : null;
  }

  /** A fight of a rank: a group this act has not shown, and never the one just fought. An act's first stop is soft. */
  meet(rank: Rank): void {
    const { s, book } = this;
    const seen = s.shown.groups;
    const all = Object.keys(book.groups).filter((id) => book.groups[id]?.act === s.act && book.groups[id]?.rank === rank);
    const soft = s.path.length === 1 && rank === "fight" ? all.filter((id) => book.groups[id]?.soft) : [];
    const fresh = all.filter((id) => !seen.includes(id));
    const other = all.filter((id) => id !== seen.at(-1));
    const group = rank === "boss" ? s.boss : pick(die(s.dice, "fight"), [soft, fresh, other, all].find((x) => x.length > 0) as string[]);
    seen.push(group);
    s.place = { at: "fight", rank, group, then: [], fight: null };
  }

  fightOver(over: "won" | "lost", result: { hull: number; turns: number; earned: readonly Use[]; counts: Readonly<Record<string, Record<string, number>>> }): void {
    const { s, book } = this;
    const { rank, group, then } = s.place as Extract<RunState["place"], { at: "fight" }>;
    s.tally.turns += result.turns;
    s.tally.hullLost += Math.max(0, s.hull - result.hull);
    s.hull = result.hull;
    for (const h of s.artifacts) Object.assign(h.counts, result.counts[h.id]);
    if (over === "lost") {
      s.hull = 0;
      s.tally.sunkBy = group;
      return this.end(false);
    }
    s.tally.won[rank]++;
    this.log.push({ e: "fightWon", group, rank, turns: result.turns });
    if (rank === "boss" && s.act === book.numbers.acts) return this.end(true);

    s.place = { at: rank === "boss" ? "seam" : "chart" };
    const rules = rulesOf(book, s);
    const gold = whole(die(s.dice, "rewards"), ...book.numbers.gold[rank]);
    this.earn(gold);
    const mended = Math.min(rules.crew, s.hullMax - s.hull);
    this.hands.hull(mended);
    const [found] = rank === "hard" ? artifactsOf(book, s, "plain", 1) : [];
    const artifacts = rank === "boss" ? artifactsOf(book, s, "boss", 3) : [];
    s.asks.push({ ask: "offer", from: rank, gold, mended, gained: found ?? null, cards: cardsAfter(book, s, rank, rules.offer), pass: { gold: rules.passGold, hull: rules.passHull }, artifacts: artifacts.length > 0 ? artifacts : null });
    this.say(result.earned);
    this.say(then);
    this.moment("fightWon");
    if (rank !== "hard") return;
    this.moment("hardWon");
    // Taken up last: what it does after a fight begins with the next one.
    if (found !== undefined) this.gain(found);
    else this.earn(book.numbers.noArtifact);
  }

  end(won: boolean): void {
    this.s.asks = [];
    this.s.place = { at: "end", won };
    this.log.push({ e: "end", won });
  }

  // -------------------------------------------------------------------------
  // Answers.

  /** Moves on once everything on offer has its answer. */
  answered(): void {
    const ask = this.s.asks[0] as AskOf<"offer">;
    if (ask.cards === null && ask.artifacts === null) this.s.asks.shift();
  }

  picked(uid: string): void {
    const { s, book } = this;
    const ask = s.asks[0] as Pick;
    const i = s.deck.findIndex((c) => c.uid === uid);
    const card = s.deck[i] as CardInDeck;
    if (ask.why === "remove") {
      s.deck.splice(i, 1);
      s.tally.removed++;
      this.log.push({ e: "card", what: "removed", uid, id: card.id, level: card.level });
    } else if (ask.why === "upgrade") {
      card.level++;
      s.tally.upgraded++;
      this.log.push({ e: "card", what: "upgraded", uid, id: card.id, level: card.level });
    } else this.addCard(card.id, card.level, false);

    if (--ask.left > 0 && pickable(book, s, ask.why).length > 0) {
      s.asks[0] = { ...ask, back: false };
      return;
    }
    s.asks.shift();
    if (s.place.at === "shop" && ask.back) {
      this.spend("removal", ask.price);
      s.removals++;
      s.place.shelf.removal = null;
    }
    this.moment(ask.why === "remove" ? "cardRemoved" : ask.why === "upgrade" ? "cardUpgraded" : "cardCopied");
    if (ask.rest) {
      this.say(ask.rest);
      this.leave();
    }
  }

  /** Does a dock's work. Work that needs a card asks for it first, so that the player may look and go back. */
  berth(does: readonly Use[]): void {
    const { s, book } = this;
    const picks = does.find((u) => book.tongue.picks(u));
    if (!picks) {
      this.say(does);
      return this.leave();
    }
    this.say([picks]);
    s.asks.push({ ...(s.asks.pop() as Pick), back: true, rest: does.filter((u) => u !== picks) });
  }

  shelf(): Extract<RunState["place"], { at: "shop" }>["shelf"] {
    return (this.s.place as Extract<RunState["place"], { at: "shop" }>).shelf;
  }

  buy(ware: "cards" | "artifacts" | "odd", id: string): void {
    const shelf = this.shelf();
    const w = shelf[ware].find((x) => x.id === id) as { id: string; price: number };
    this.spend(ware, asked(rulesOf(this.book, this.s), w.price));
    if (ware === "cards") {
      const card = shelf.cards.find((c) => c.id === id) as { id: string; level: number };
      shelf.cards = shelf.cards.filter((c) => c !== card);
      this.addCard(card.id, card.level, true);
    } else if (ware === "artifacts") {
      shelf.artifacts = shelf.artifacts.filter((a) => a.id !== id);
      this.gain(id);
    } else {
      shelf.odd = shelf.odd.filter((o) => o.id !== id);
      this.say(this.book.odd[id]?.does ?? []);
    }
    this.moment("bought");
  }

  // -------------------------------------------------------------------------
  // What verbs and artifacts do.

  say(uses: readonly Use[]): void {
    this.book.tongue.run(this.hands, uses);
  }

  /** Something happened that artifacts may wait for. */
  moment(on: string): void {
    for (const held of [...this.s.artifacts]) {
      for (const hook of this.book.artifacts[held.id]?.when ?? []) {
        if (hook.on !== on) continue;
        if (hook.every !== undefined) {
          held.counts[on] = ((held.counts[on] ?? 0) + 1) % hook.every;
          if (held.counts[on] !== 0) continue;
        }
        this.log.push({ e: "spoke", id: held.id, on });
        this.say(hook.does);
      }
    }
  }

  readonly hands: Hands = {
    gold: (n) => (n < 0 ? this.spend("events", -n) : this.earn(n)),
    hull: (n) => {
      const { s } = this;
      const was = s.hull;
      s.hull = n > 0 ? Math.min(s.hullMax, s.hull + n) : Math.max(AFLOAT, s.hull + n);
      if (s.hull > was) s.tally.hullMended += s.hull - was;
      else s.tally.hullLost += was - s.hull;
      if (s.hull !== was) this.log.push({ e: "hull", n: s.hull - was });
    },
    hullMax: (n) => {
      const { s } = this;
      s.hullMax += n;
      s.hull = Math.max(AFLOAT, Math.min(s.hullMax, s.hull + Math.max(0, n)));
      this.log.push({ e: "hullMax", n });
    },
    repair: (share) => this.hands.hull(Math.round(share * this.s.hullMax)),
    card: (id, level) => this.addCard(id, level, false),
    lose: (id) => {
      const { s } = this;
      for (const c of s.deck.filter((x) => x.id === id)) this.log.push({ e: "card", what: "removed", uid: c.uid, id, level: c.level });
      s.deck = s.deck.filter((x) => x.id !== id);
    },
    pick: (why, n) => {
      if (pickable(this.book, this.s, why).length > 0) this.s.asks.push({ ask: "pick", why, left: n, price: 0, back: false, rest: null });
    },
    draft: (rarity) => {
      const { book, s } = this;
      const n = rulesOf(book, s).offer;
      const cards = rarity === null ? cardsAfter(book, s, "fight", n) : cardsAt(book, s, rarity, n);
      s.asks.push({ ask: "offer", from: "event", gold: 0, mended: 0, gained: null, cards, pass: null, artifacts: null });
    },
    salvage: () => {
      const { book, s } = this;
      const cards = leftBehind(book, s, rulesOf(book, s).offer);
      s.asks.push({ ask: "offer", from: "event", gold: 0, mended: 0, gained: null, cards, pass: null, artifacts: null });
    },
    next: (how: Begin) => void (this.s.begins.includes(how) || this.s.begins.push(how)),
    promise: (id) => void this.s.promises.push({ id, act: this.s.act }),
    artifact: () => this.offerArtifact("event"),
    gain: (id) => this.gain(id),
    fight: (rank) => this.meet(rank),
  };

  /** What was offered after a fight and not taken stays on the road. */
  leaveBehind(ask: AskOf<"offer">, taken: string | null): void {
    const { s } = this;
    if (ask.from !== "event") s.left = [...(ask.cards ?? []).filter((c) => c.id !== taken), ...s.left].slice(0, LEFT);
  }

  offerArtifact(from: "find" | "event"): void {
    const { s, book } = this;
    const artifacts = artifactsOf(book, s, "plain", 1);
    if (artifacts.length > 0) s.asks.push({ ask: "offer", from, gold: 0, mended: 0, gained: null, cards: null, pass: null, artifacts });
    else this.earn(book.numbers.noArtifact);
  }

  gain(id: string): void {
    const { s, book } = this;
    s.artifacts.push({ id, counts: {} });
    this.log.push({ e: "artifact", id });
    // What an artifact does as it is taken up is its own: the others do not hear it.
    for (const hook of book.artifacts[id]?.when ?? []) if (hook.on === "gained") this.say(hook.does);
  }

  addCard(id: string, level: number, chosen: boolean): void {
    const { s, book } = this;
    const uid = `c${s.nextUid++}`;
    s.deck.push({ uid, id, level });
    const rarity = book.cards[id]?.rarity;
    if (chosen && (rarity === "common" || rarity === "uncommon" || rarity === "rare")) s.tally.taken[rarity]++;
    this.log.push({ e: "card", what: "added", uid, id, level });
  }

  earn(n: number): void {
    if (n <= 0) return;
    this.s.gold += n;
    this.s.tally.goldEarned += n;
    this.log.push({ e: "gold", n });
  }

  spend(on: keyof Tally["goldSpent"], n: number): void {
    if (n <= 0) return;
    this.s.gold -= n;
    this.s.tally.goldSpent[on] += n;
    this.log.push({ e: "gold", n: -n });
  }
}

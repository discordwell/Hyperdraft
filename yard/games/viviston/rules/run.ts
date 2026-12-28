// The run: from the gate of the first act to the last boss. `runOf(book)` gives its rules: newRun, legal, step, ended,
// observe.
//
// A state is a place (the chart, a fight, a port, quiet water, a graveyard, a signal, the pause between acts, the end)
// and a queue of asks (wrecks in her hands, somebody who would come aboard, another arm, parts to choose from).
// While an ask waits, it is the page; when none does, the place is.

import { type About, aboutHere } from "./about.ts";
import type { Book } from "./book.ts";
import { bossesOf, drawChart, journeys, stopOf } from "./chart.ts";
import { die, loose, newDice, pick, some, whole } from "./dice.ts";
import { type FightAct, type FightResult, TAKE_BACK } from "./fight-door.ts";
import { dealNo, homeNo, type Observation, observe, quietNo, thingNo } from "./observe.ts";
import { type Had, NOTHING as NOTHING_BEFORE } from "./fresh.ts";
import { grewBy } from "./plus.ts";
import { asked, choiceNo, daysMore, eatOf, fedBy, freeRacks, furtherable, grafted, healOf, homeFor, isCity, joinedParts, lightsIn, meetingOf, offersOf, pickable, relitAt, rulesOf, untold } from "./reckon.ts";
import { comeBack, leaver, leaverOf, noLonger, promised } from "./returns.ts";
import { WHOLE, fallen } from "./siege.ts";
import { gripOf, type Hands, lastTaken, strongest } from "./run-verbs.ts";
import { anySignal, isShown, layGraveyard, layGrown, layLifeboat, layPort, layWhole, layWrecks, mayRefuse, prisoner, show, shownAt, somebodies, somebody } from "./stock.ts";
import type { Act, Ask, Asker, Came, CardInDeck, CardOffer, Deal, Did, Difficulty, Known, Line, Moment, Place, Rank, Refused, RunEvent, RunState, Signal, Stepped, Stop, Tally, Thing, Unasked, Use, Way, Wreck } from "./types.ts";

export type Run = {
  /** `start`: another way of setting out, by its name in the book. `before`: what the runs of this player before it had (`fresh.ts`). */
  newRun(setup: { readonly seed: number; readonly difficulty: Difficulty; readonly start?: string | null; readonly before?: Had }): RunState;
  legal(s: RunState): readonly Act[];
  /** One act by its key. The state given is never changed. */
  step(s: RunState, key: string): Stepped | Refused;
  ended(s: RunState): "won" | "lost" | null;
  /** What the player may see. */
  observe(s: RunState): Observation;
};

type AskOf<K extends Ask["ask"]> = Extract<Ask, { ask: K }>;
type PlaceOf<K extends Place["at"]> = Extract<Place, { at: K }>;
type LineOf = Line extends infer L ? (L extends Line ? Omit<L, "act" | "day"> : never) : never;

/** The least that anything outside a fight can leave of her blood: ships are lost in fights. */
const ALIVE = 1;
/** Kinds of arm to choose from after a boss. */
const ARMS = 3;

const newTally = (): Tally => ({
  stops: { gate: 0, fight: 0, hard: 0, port: 0, quiet: 0, lifeboat: 0, graveyard: 0, signal: 0, boss: 0 },
  won: { fight: 0, hard: 0, boss: 0 },
  turns: 0, bloodLost: 0, bloodBack: { eaten: 0, quiet: 0, port: 0, seam: 0, other: 0 },
  thrown: 0, overboard: 0, replaced: 0, paid: 0, gained: 0, fates: { graft: 0, eat: 0, strip: 0 },
  seen: { common: 0, uncommon: 0, rare: 0 }, joined: { common: 0, uncommon: 0, rare: 0 },
  furthered: 0, home: 0, days: { lanes: 0, quiet: 0, other: 0 }, lostTo: null,
});

export function runOf(book: Book): Run {
  const { numbers, door } = book;

  const asks = (s: RunState, ask: Ask): readonly Act[] => {
    switch (ask.ask) {
      case "wrecks":
        // Somebody aboard keeps the only one: she sees that, and goes on.
        return ask.wrecks.length === 0 ? [{ key: "on", do: "on" }] : ask.wrecks.flatMap((w, i): Act[] => w.fate !== null ? [] : [
          ...w.parts.map((c): Act => ({ key: `graft:${i}:${c.id}`, do: "graft", wreck: i, card: c.id })),
          { key: `eat:${i}`, do: "eat", wreck: i },
          ...(freeRacks(s) > 0 && rulesOf(book, s).feasts === 0 ? [{ key: `strip:${i}`, do: "strip", wreck: i } as Act] : []),
        ]);
      case "aboard":
        return [...ask.who.map((who): Act => ({ key: `yes:${who}`, do: "yes", who })), ...(mayRefuse(book, ask) ? [{ key: "nobody", do: "nobody" } as Act] : [])];
      case "arm":
        return ask.kinds.map((kind) => ({ key: `arm:${kind}`, do: "arm", kind }));
      case "parts":
        return [...ask.cards.map((c): Act => ({ key: `take:${c.id}`, do: "take", card: c.id })), { key: "none", do: "none" }];
      case "room":
        return [...(s.containers > 0 ? [{ key: "over:container", do: "over", uid: null } as Act] : []), ...joinedParts(s).map((c): Act => ({ key: `over:${c.uid}`, do: "over", uid: c.uid })), /* The one that was kept beside its better self is a gift: with no cubicle free it cost something else, and could not be declined (a player, 2026-12-28). */ ...(ask.from === "twin" ? [{ key: "none", do: "none" } as Act] : [])];
      case "further":
        return [
          ...(ask.only === undefined ? pickable(book, s, ask) : []).map((c): Act => ({ key: `pick:${c.uid}`, do: "pick", uid: c.uid })),
          ...(ask.uid === null ? [] : (["own", "metal"] as const).filter((way) => s.deck.find((c) => c.uid === ask.uid)?.way !== way).map((way): Act => ({ key: `way:${way}`, do: "way", way }))),
          ...(ask.back || (ask.uid !== null && ask.only === undefined) ? [{ key: "back", do: "back" } as Act] : []),
        ];
      case "home":
        return [...s.deck.filter((c) => c.uid !== ask.into).map((c): Act => ({ key: `home:${c.uid}`, do: "goHome", uid: c.uid })), ...(ask.back ? [{ key: "back", do: "back" } as Act] : [])];
    }
  };

  const legal = (s: RunState): readonly Act[] => {
    const [ask] = s.asks;
    if (ask) return asks(s, ask);
    const { place } = s;
    const leave: Act = { key: "leave", do: "leave" };
    switch (place.at) {
      case "chart":
        return [
          ...[...journeys(s.chart, s.at, s.been)].flatMap(([stop, j]) => (j.halts === null ? [{ key: `go:${stop}`, do: "go", stop } as Act] : [])),
          ...(fedBy(book, s) > 0 ? [{ key: "feed", do: "feed" } as Act] : []),
        ];
      case "fight":
        return door.legal(place.fight).map((a) => ({ key: `f:${a.key}`, do: "fight", fight: a }));
      case "port": {
        const rules = rulesOf(book, s);
        return [
          ...place.deals.flatMap((d, i) => (dealNo(book, s, rules, d) === null ? [{ key: `deal:${i}`, do: "deal", deal: i } as Act] : [])),
          ...(homeNo(book, s) === null ? [{ key: "home", do: "home" } as Act] : []),
          leave,
        ];
      }
      case "quiet":
        return [...(["heal", "further", "grow"] as const).filter((what) => quietNo(book, s, what) === null).map((what): Act => ({ key: what, do: what })), leave];
      case "graveyard":
        return [
          ...place.things.flatMap((t, i): Act[] => (t.lifted ? [{ key: `down:${i}`, do: "down", thing: i }] : thingNo(book, s, place.things, t) === null ? [{ key: `lift:${i}`, do: "lift", thing: i }] : [])),
          { key: "done", do: "done" },
        ];
      case "signal": {
        const choices = offersOf(book, s, place);
        return [...choices.filter((c) => choiceNo(book, s, c) === null).map((c): Act => ({ key: `choose:${c.id}`, do: "choose", id: c.id })), ...(choices.some((c) => c.must === true) ? [] : [leave])];
      }
      case "seam":
      case "arrival":
        return [{ key: "on", do: "on" }];
      case "end":
        return [];
    }
  };

  const step = (s: RunState, key: string): Stepped | Refused => {
    // A fight's step copies only the fight: it is made thousands of times a second by the test players.
    if (s.place.at === "fight" && s.asks.length === 0) {
      const own = key.startsWith("f:") ? key.slice(2) : "";
      if (own.startsWith(TAKE_BACK)) return takesBack(s, s.place, own.slice(TAKE_BACK.length));
      const act = own === "" ? null : door.read(s.place.fight, own);
      return act ? fightStep(s, act) : { ok: false, why: `"${key}" cannot be done in this fight now` };
    }
    const act = legal(s).find((a) => a.key === key);
    if (!act) return { ok: false, why: `"${key}" cannot be done now` };
    const w = new Work(book, structuredClone(s));
    w.act(act);
    w.settle();
    return { ok: true, state: w.s, events: w.log, did: w.did, reveals: rolls(w.s) !== rolls(s) };
  };

  /** One step, also where the hand does something else instead: UNDO brings the act back, and the run's record plays it again. `what`: the hand, and the key of what it does instead. */
  function takesBack(s: RunState, { since: had, ...place }: PlaceOf<"fight">, what: string): Stepped | Refused {
    const [hand = ""] = what.split(":", 1), instead = what.slice(hand.length + 1), r = had === undefined ? null : door.without(had, hand);
    if (r === null) return { ok: false, why: `nothing of "${hand}" can be taken back now` };
    const back: RunState = { ...s, place: { ...place, fight: r.state, ...(r.since === null ? {} : { since: r.since }) } };
    if (instead === "") return { ok: true, state: back, events: [], did: NOTHING, reveals: false };
    const act = door.read(r.state, instead);
    return act === null ? { ok: false, why: `"${instead}" cannot be done with the act of "${hand}" taken back` } : fightStep(back, act);
  }
  function fightStep(s: RunState, act: FightAct): Stepped {
    const { since, ...place } = s.place as PlaceOf<"fight">;
    const r = door.step(place.fight, act);
    const events = r.events.map((event): RunEvent => ({ e: "fight", event }));
    const over = door.over(r.state);
    if (over === null) return { ok: true, state: { ...s, place: { ...place, fight: r.state, ...(r.reveals ? {} : { since: door.noted(place.fight, act, since) }) } }, events, did: NOTHING, reveals: r.reveals };
    const w = new Work(book, structuredClone({ ...s, place: { ...place, fight: null } }));
    w.fightOver(over, door.result(r.state));
    w.settle();
    return { ok: true, state: w.s, events: [...events, ...w.log], did: w.did, reveals: true };
  }

  return {
    newRun({ seed, difficulty, start: other = null, before = NOTHING_BEFORE }) {
      const { start } = numbers;
      const deck = [...book.starter, ...(other === null ? [] : (book.starts[other]?.parts ?? []))].map((id, i): CardInDeck => ({ uid: `c${i + 1}`, id, level: 0, way: null, from: "start" }));
      const w = new Work(book, {
        difficulty, ...(other === null ? {} : { start: other }), dice: newDice(seed), before, leaver: leaverOf(book, seed, before), bosses: bossesOf(seed, book), act: 1, day: 1, lights: start.lights, chart: { stops: [] }, at: "", been: [], place: { at: "chart" }, asks: [],
        blood: start.blood, bloodMax: start.blood, racks: start.racks, containers: start.containers,
        deck, people: [], arms: Array.from({ length: start.arms }, () => "plain"),
        begins: [], carry: {}, cost: {}, told: { ports: {}, graveyards: {}, lifeboats: {} }, awaits: [], promises: [], returns: [], chosen: [], shown: { signals: [], people: [], traders: [], arms: [], groups: [], salvage: [] }, story: [], nextUid: deck.length + 1, tally: newTally(),
      });
      w.beginAct(1);
      return w.s;
    },
    legal,
    step,
    ended: (s) => (s.place.at === "end" ? (s.place.won ? "won" : "lost") : null),
    observe: (s) => observe(book, s, legal(s), (key, from = s) => step(from, key)),
  };
}

/** How many rolls a state has made: more than before means something hidden came into sight. */
const rolls = (s: RunState): number => Object.values(s.dice.rolled).reduce((a, b) => a + b, 0);

const NOTHING: readonly never[] = [];

/** One step at work: a state of its own to change, and what happened. */
class Work {
  readonly book: Book;
  readonly s: RunState;
  readonly log: RunEvent[] = [];
  readonly did: Did[] = [];
  /** Which part or person the last use was about, where only the press says so. */
  private about: string | null = null;
  /** What the event is about whose choice is being made. */
  private of: About | undefined;
  /** The part that grew further last, as it was before, for whoever answers that. */
  private grown: CardOffer | null = null;
  constructor(book: Book, s: RunState) {
    this.book = book;
    this.s = s;
  }

  act(a: Act): void {
    const { s, book } = this;
    switch (a.do) {
      case "go": return this.go(a.stop);
      case "feed": {
        const n = fedBy(book, s), { containers, days } = book.numbers.feed;
        this.containers(-containers, "paid");
        this.days(days, "other");
        return this.heal(n, "other");
      }
      case "graft": {
        const w = this.wreck(a.wreck);
        const card = w.parts.find((c) => c.id === a.card) as CardOffer;
        this.fated(w, "graft", a.card);
        this.join(card, w.foe);
        return this.moment("grafted");
      }
      case "eat": {
        const w = this.wreck(a.wreck);
        this.heal(eatOf(book, s), "eaten");
        this.moment("eaten");
        if (rulesOf(book, s).feasts > 0) {
          this.containers(rulesOf(book, s).strip, "strip");
          this.moment("stripped");
        }
        return this.fated(w, "eat");
      }
      case "strip":
        this.containers(rulesOf(book, s).strip, "strip");
        this.moment("stripped");
        return this.fated(this.wreck(a.wreck), "strip");
      case "arm":
        s.asks.shift();
        s.arms.push(a.kind);
        this.log.push({ e: "arm", kind: a.kind });
        return this.tell({ what: "arm", id: a.kind });
      case "take": {
        const ask = s.asks.shift() as AskOf<"parts">;
        const card = ask.cards.find((c) => c.id === a.card) as CardOffer;
        return this.join(card, ask.from === "grow" ? "quiet" : (s.chosen.at(-1)?.signal ?? "signal"));
      }
      case "none": return void s.asks.shift();
      case "pick": {
        const ask = s.asks[0] as AskOf<"further">;
        return ask.fuses === true ? this.fused(a.uid) : void (ask.uid = a.uid);
      }
      case "way": return this.furthered(a.way);
      case "goHome": return this.goneHome(a.uid);
      case "over": {
        const ask = s.asks.shift() as AskOf<"room">;
        if (a.uid === null) this.containers(-1, "overboard");
        else {
          s.tally.replaced++;
          this.away(s.deck.find((c) => c.uid === a.uid) as CardInDeck, "overboard");
        }
        return this.hasRoom(ask);
      }
      case "back": {
        const [ask] = s.asks;
        if (ask?.ask === "further" && ask.uid !== null) return void (ask.uid = null);
        return void s.asks.shift();
      }
      case "deal": return this.deal(a.deal);
      case "home": return void s.asks.push({ ask: "home", back: true, then: [] });
      case "heal":
        this.lieStill();
        this.heal(healOf(book, s), "quiet");
        return this.moment("healed");
      case "further": return void s.asks.push({ ask: "further", uid: null, back: true, pays: { days: (s.place as PlaceOf<"quiet">).done + 1, deal: null }, then: [] });
      case "grow":
        this.lieStill();
        return void s.asks.push({ ask: "parts", from: "grow", cards: layGrown(book, s) });
      case "yes": {
        const { who, from } = s.asks.shift() as AskOf<"aboard">;
        this.aboard(a.who, from);
        return this.refuse(who.filter((id) => id !== a.who));
      }
      case "nobody": return this.refuse((s.asks.shift() as AskOf<"aboard">).who);
      case "lift":
      case "down":
        ((s.place as PlaceOf<"graveyard">).things[a.thing] as Thing).lifted = a.do === "lift";
        return;
      case "done": {
        const lifted = (s.place as PlaceOf<"graveyard">).things.filter((t) => t.lifted);
        const uses = lifted.flatMap((t) => (t.salvage === null ? [] : (book.salvage[t.salvage]?.does ?? [])));
        this.leave();
        // What is taken together is reckoned together: racks first, then what needs one. Only for what is over does something go.
        this.say(uses.filter((u) => u.v === "racks"));
        this.say(uses.filter((u) => u.v === "containers"));
        for (const t of lifted) if (t.card) this.join(t.card, "graveyard");
        this.say(uses.filter((u) => u.v !== "racks" && u.v !== "containers"));
        return;
      }
      case "choose": {
        const { id: signal, about } = s.place as PlaceOf<"signal">, of = about === undefined ? {} : { about };
        const choice = offersOf(book, s, s.place as PlaceOf<"signal">).find((c) => c.id === a.id);
        s.chosen.push({ signal, choice: a.id, ...of, day: s.day });
        this.of = about;
        this.leave();
        const gain = choice?.gain ?? [];
        this.say(choice?.price ?? []);
        // What was risked has happened, and nothing else comes.
        if (s.place.at === "signal") return;
        // A fight is a price paid by winning it, and somebody going home is one paid once it is said who.
        if (s.place.at === "fight") return void (s.place.then = gain);
        // Somebody whose days are over by then may ask something first.
        const i = s.asks.findIndex((a) => a.ask === "home" || a.ask === "further");
        if (i >= 0) return void (s.asks[i] = { ...(s.asks[i] as AskOf<"home"> | AskOf<"further">), then: gain });
        return this.say(gain);
      }
      case "leave":
        if (s.place.at === "signal") s.chosen.push({ signal: s.place.id, choice: null, ...(s.place.about === undefined ? {} : { about: s.place.about }), day: s.day });
        return this.leave();
      case "on": {
        if (s.asks[0]?.ask === "wrecks") return void s.asks.shift();
        // She has unloaded, and they have seen her.
        if (s.place.at === "arrival") return void (s.place = { at: "fight", rank: "boss", group: s.place.flagship, then: [], fight: null });
        const mend = Math.round((s.bloodMax - s.blood) * book.numbers.mend[s.difficulty]);
        this.beginAct(s.act + 1);
        this.heal(mend, "seam");
        this.log.push({ e: "act", act: s.act });
        return this.moment("actBegun");
      }
      case "fight": throw new Error("a fight's act is its door's");
    }
  }

  /** Goes on to what waits once every ask is answered: the stop's own business, and a fight, which has to be given her as she is then. */
  settle(): void {
    const { s, book } = this;
    // A rack may have come free while a part waited for one, or a rack went and enough has gone with it.
    for (let ask = s.asks[0]; ask?.ask === "room" && freeRacks(s) >= (ask.card ? 1 : 0); ask = s.asks[0]) {
      s.asks.shift();
      this.hasRoom(ask);
    }
    // Whoever stood there has been met: now comes what the stop is.
    if (s.place.at === "chart" && s.asks.length === 0 && s.returns.some((r) => r.stop === s.at)) {
      s.returns = s.returns.filter((r) => r.stop !== s.at);
      this.enter(stopOf(s.chart, s.at));
    }
    if (s.place.at !== "fight" || s.place.fight !== null || s.asks.length > 0) return;
    const { group, rank } = s.place;
    const meeting = meetingOf(book, s, rank, group);
    s.place.fight = book.door.start({ seed: whole(die(s.dice, "fight"), 1, 2 ** 31), ...meeting });
    for (const b of meeting.begins) s.begins.splice(s.begins.indexOf(b), 1);
    this.log.push({ e: "fightBegun", group, rank, difficulty: this.s.difficulty });
  }

  // -------------------------------------------------------------------------
  // Sailing.

  /** Back to the chart. */
  leave(): void {
    this.s.place = { at: "chart" };
  }

  beginAct(act: number): void {
    const { s, book } = this;
    s.act = act;
    s.chart = drawChart(die(s.dice, "chart"), book, act, s.bosses[act - 1], s.before?.ships);
    s.at = (s.chart.stops[0] as { id: string }).id;
    s.been = [s.at];
    s.shown.groups = s.chart.stops.flatMap((x) => (x.group === null ? [] : [x.group]));
    s.shown.left = {};
    s.shown.ships = [...new Set([...(s.shown.ships ?? []), ...s.chart.stops.flatMap((x) => (x.kind === "hard" && x.group !== null ? [x.group] : []))])];
    s.place = { at: "chart" };
    // Ids of stops begin again with every chart.
    s.told = { ports: {}, graveyards: {}, lifeboats: {} };
    s.returns = [];
    comeBack(book, s);
    for (const what of s.awaits.splice(0)) this.know(what);
  }

  go(id: string): void {
    const { s, book } = this;
    const j = journeys(s.chart, s.at, s.been).get(id) as { days: number; way: readonly string[] };
    this.log.push({ e: "sailed", way: j.way, days: j.days });
    this.days(j.days, "lanes");
    // The city has fallen while she sailed: at 40 black the run is lost (asked for so by the owner, 2026-12-26).
    if (fallen(s.lights)) return this.end(false, []);
    const stop = stopOf(s.chart, id);
    const { kind, group } = stop, before = s.lights, relit = relitAt(book, s, stop, before);
    if (relit > 0) {
      s.lights += relit;
      this.log.push({ e: "relit", n: relit });
    }
    s.at = id;
    s.been.push(id);
    (s.road ??= []).push({ act: s.act, kind, group });
    s.tally.stops[kind]++;
    this.log.push({ e: "stop", id, kind });
    this.moment("stop");
    const who = s.returns.find((r) => r.stop === id);
    if (isCity(book, s, stop)) this.lands(group as string, before);
    else if (who === undefined) this.enter(stop);
    else this.meetSignal(who.id, who.about);
  }

  /** She is outside the city, and what she brings is brought: the containers stay aboard, empty. */
  lands(flagship: string, before: number): void {
    const { s } = this;
    s.landed = s.containers;
    // The lights are among those that came on as she arrived (`relitAt`).
    const comes = s.landing ?? [];
    s.landing = [];
    this.say(comes.flatMap((l) => l.gives).filter((u) => u.v !== "lights"));
    s.place = { at: "arrival", ...(comes.length === 0 ? {} : { comes }), cargo: s.containers, lights: { before, after: s.lights }, flagship };
  }

  /** What a stop is, once she is there. */
  enter({ id, kind, group }: Stop): void {
    const { s, book } = this;
    switch (kind) {
      case "gate": return;
      case "fight":
      case "hard":
      case "boss":
        s.place = { at: "fight", rank: kind, group: group as string, then: [], fight: null };
        return;
      case "port":
        s.place = { at: "port", deals: s.told.ports[id] ?? layPort(book, s), home: true };
        return this.moment("port");
      case "quiet":
        s.place = { at: "quiet", done: 0 };
        return this.moment("quiet");
      case "lifeboat": return this.askAboard(s.told.lifeboats[id] ?? layLifeboat(book, s), "lifeboat");
      case "graveyard":
        s.place = { at: "graveyard", things: s.told.graveyards[id] ?? layGraveyard(book, s) };
        return;
      case "signal": {
        const signal = anySignal(book, s);
        return signal === null ? this.containers(book.numbers.noPerson, "gained") : this.meetSignal(signal);
      }
    }
  }

  /** `had`: what it was about when she chose that it should come. */
  meetSignal(id: string, had?: About): void {
    const { s, book } = this;
    s.shown.signals.push(id);
    const about = aboutHere(book, s, id, had);
    s.place = { at: "signal", id, ...(about === undefined ? {} : { about }) };
    this.moment("signal");
  }

  fightOver(over: "won" | "lost", result: FightResult): void {
    const { s, book } = this;
    const { rank, group, then } = s.place as PlaceOf<"fight">;
    s.tally.turns += result.turns;
    s.tally.bloodLost += Math.max(0, s.blood - result.blood);
    s.blood = Math.min(s.bloodMax, result.blood);
    const left = Math.min(result.containers, s.racks - grafted(s));
    if (left < result.containers) this.log.push({ e: "behind", n: result.containers - left });
    s.tally.thrown += Math.max(0, s.containers - left);
    if (left !== s.containers) this.log.push({ e: "containers", n: left - s.containers, why: "fight" });
    s.containers = left;
    for (const h of s.people) Object.assign(h.counts, result.counts[h.id]);
    s.carry = result.carry;
    const cost: Record<string, number> = { ...s.cost };
    for (const [kind, n] of Object.entries(result.cost)) cost[kind] = (cost[kind] ?? 0) + n;
    s.cost = cost;
    if (result.habit !== undefined) s.habit = result.habit;
    s.lasted = { ...s.lasted, ...Object.fromEntries(Object.keys(result.cost).map((kind) => [kind, result.turns])) };
    // Nothing earned counts once it is over, but the lights that went out are out.
    const dark = result.earned.filter((u) => u.v === "lights");
    if (over === "lost") {
      this.say(dark);
      // The city can fall while she lives.
      if (!fallen(s.lights)) s.blood = 0;
      s.tally.lostTo = group;
      this.tell({ what: "lost", id: group, rank });
      return this.end(false, result.wounds);
    }
    s.tally.won[rank]++;
    this.log.push({ e: "fightWon", group, rank, difficulty: this.s.difficulty, turns: result.turns });
    this.tell({ what: "won", id: group, rank });
    if (isCity(book, s, { kind: rank })) {
      this.say(dark);
      return this.end(true, []);
    }

    s.place = { at: rank === "boss" ? "seam" : "chart" };
    const wrecks = layWrecks(book, s, result.wrecks, rank, rulesOf(book, s).shown);
    // And where somebody aboard keeps the only one the page still comes, and says so (reported 2026-12-28: the fight ended without a word why nothing was hers).
    if (wrecks.length + result.kept.length > 0) s.asks.push({ ask: "wrecks", rank, group, wrecks, ...(result.kept.length === 0 ? {} : { kept: result.kept }) });
    if (rank !== "fight") this.freed(rank, group);
    if (rank === "boss") {
      const kinds = some(die(s.dice, "people"), Object.keys(book.arms).filter((id) => book.arms[id]?.boss === s.act && !s.shown.arms.includes(id)), ARMS);
      s.shown.arms.push(...kinds);
      if (kinds.length > 0) s.asks.push({ ask: "arm", kinds });
    }
    this.say(result.earned);
    this.say(then);
    this.moment("fightWon");
    if (rank === "hard") this.moment("hardWon");
  }

  end(won: boolean, wounds: readonly number[]): void {
    this.s.asks = [];
    this.s.place = { at: "end", won, wounds };
    this.log.push({ e: "end", won });
  }

  // -------------------------------------------------------------------------
  // Answers.

  wreck(i: number): Wreck {
    return (this.s.asks[0] as AskOf<"wrecks">).wrecks[i] as Wreck;
  }

  /** Says what was done with a wreck, counts it and the parts that were left on it, and moves on once each has its fate. */
  fated(w: Wreck, how: "graft" | "eat" | "strip", took?: string): void {
    const { s } = this, left = (s.shown.left ??= {});
    w.fate = how;
    s.tally.fates[how]++;
    for (const { id } of w.parts) if (id !== took) left[id] = (left[id] ?? 0) + 1;
    if ((s.asks[0] as AskOf<"wrecks">).wrecks.every((w) => w.fate !== null)) s.asks.shift();
  }

  /** What it costs to do one more thing in quiet water. */
  lieStill(more = 0): void {
    const place = this.s.place as PlaceOf<"quiet">;
    place.done++;
    this.days(place.done + more, "quiet");
  }

  furthered(way: Way): void {
    const { s } = this;
    const ask = s.asks.shift() as AskOf<"further">;
    if (ask.pays.deal !== null) this.payDeal(ask.pays.deal);
    const card = s.deck.find((c) => c.uid === ask.uid) as CardInDeck;
    if (ask.pays.days > 0) this.lieStill(daysMore(this.book, s, card));
    this.grown = { id: card.id, level: card.level, way: card.way };
    if (card.level === 1) card.both = true;
    else {
      card.level = 1;
      card.way = way;
    }
    s.tally.furthered++;
    this.log.push({ e: "part", what: "furthered", uid: card.uid, id: card.id, level: 1, way, ...(card.both === true ? { both: true as const } : {}) });
    this.tell({ what: "furthered", id: card.id, way });
    this.moment("furthered");
    this.say(ask.then);
  }

  /** Both ways at once, and then she says which one is used up for it. */
  fused(uid: string): void {
    const { s } = this;
    const { then } = s.asks.shift() as AskOf<"further">, card = s.deck.find((c) => c.uid === uid) as CardInDeck;
    Object.assign(card, { level: 1, way: "own", both: true });
    s.tally.furthered++;
    this.log.push({ e: "part", what: "furthered", uid, id: card.id, level: 1, way: "own", both: true });
    this.tell({ what: "furthered", id: card.id, way: "own" });
    s.asks.unshift({ ask: "home", back: false, then, into: uid });
  }

  /** It leaves her for some days. Its cubicle is free until then. */
  sendOut(card: CardInDeck, days: number): void {
    const { s } = this;
    s.deck = s.deck.filter((c) => c !== card);
    (s.out ??= []).push({ card, back: s.day + days, gives: [] });
    this.log.push({ e: "part", what: "out", uid: card.uid, id: card.id, level: card.level, way: card.way, ...(card.both === true ? { both: true as const } : {}) });
  }
  /** Whoever is due by today is back, with what it brings. */
  comeHome(): void {
    const { s, book } = this;
    const due = (s.out ?? []).filter((o) => o.back <= s.day);
    if (due.length === 0) return;
    s.out = (s.out ?? []).filter((o) => o.back > s.day);
    for (const { card, gives } of due) {
      // One that takes a cubicle finds one, or something else goes for it.
      if (card.from === "start" || freeRacks(s) > 0) this.backIn(card);
      else this.over(card, card.from, card);
      const what = gives.length > 1 ? pick(die(s.dice, "signals"), gives) : gives[0];
      if (what !== undefined) this.say(what);
    }
  }
  backIn(card: CardInDeck): void {
    this.s.deck.push(card);
    this.log.push({ e: "part", what: "back", uid: card.uid, id: card.id, level: card.level, way: card.way, ...(card.both === true ? { both: true as const } : {}) });
  }

  goneHome(uid: string): void {
    const { s, book } = this;
    const ask = s.asks.shift() as AskOf<"home">;
    if (ask.days !== undefined) {
      this.sendOut(s.deck.find((c) => c.uid === uid) as CardInDeck, ask.days);
      return this.say(ask.then);
    }
    if (ask.into !== undefined) {
      this.away(s.deck.find((c) => c.uid === uid) as CardInDeck, "home");
      return this.say(ask.then);
    }
    if (ask.back && s.place.at === "port") {
      s.place.home = false;
      this.containers(-homeFor(book, s), "paid");
    }
    this.away(s.deck.find((c) => c.uid === uid) as CardInDeck, "home");
    if (s.tally.home++ === 0) this.promise(leaver(book, s));
    this.moment("wentHome");
    this.say(ask.then);
  }

  /** A part leaves her for good. */
  away(card: CardInDeck, what: "home" | "overboard"): void {
    const { s } = this;
    s.deck = s.deck.filter((c) => c !== card);
    this.log.push({ e: "part", what, uid: card.uid, id: card.id, level: card.level, way: card.way, ...(card.both === true ? { both: true as const } : {}) });
    this.tell({ what, id: card.id });
  }

  payDeal(i: number): void {
    const { s, book } = this;
    const d = (s.place as PlaceOf<"port">).deals[i] as Deal;
    d.done = true;
    this.containers(-asked(rulesOf(book, s), d), "paid");
    this.moment("dealt");
  }

  deal(i: number): void {
    const { s } = this;
    const { goods } = (s.place as PlaceOf<"port">).deals[i] as Deal;
    // Paid once the part and its way are chosen: looking costs nothing.
    if (goods.kind === "surgery") return void s.asks.push({ ask: "further", uid: null, back: true, pays: { days: 0, deal: i }, then: [] });
    this.payDeal(i);
    if (goods.kind === "part") this.join(goods.card, "port");
    else if (goods.kind === "person") {
      s.shown.people = [...new Set([...s.shown.people, goods.id])];
      this.aboard(goods.id, "port");
    } else this.heal(goods.n, "port");
  }

  // -------------------------------------------------------------------------
  // What verbs and people do.

  /** Does them one after the other, and keeps what each came to: the pages say that before the press. */
  say(uses: readonly Use[]): void {
    const { s } = this;
    const now = (): Came => ({
      blood: s.blood, containers: s.containers, lights: s.lights, free: freeRacks(s), over: s.asks.filter((a) => a.ask === "room").length,
      people: s.people.length + s.asks.filter((a) => a.ask === "aboard").length, begins: s.begins.length,
    });
    const about = (): string | undefined => { const w = this.about; this.about = null; return w ?? undefined; };
    for (const use of uses) {
      const was = now();
      this.book.tongue.run(this.hands, [use]);
      const is = now();
      this.did.push({ use, came: { blood: is.blood - was.blood, containers: is.containers - was.containers, lights: is.lights - was.lights, free: Math.max(0, is.free), over: is.over - was.over, people: is.people - was.people, begins: is.begins > was.begins ? s.begins.filter((b) => b === s.begins.at(-1)).length : 0, ...((who) => (who === undefined ? {} : { who }))(about()) } });
    }
  }

  tell(line: LineOf): void {
    this.s.story.push({ act: this.s.act, day: this.s.day, ...line } as Line);
  }

  /** Something happened that somebody aboard, or an arm, may wait for. */
  moment(on: Moment): void {
    const { s, book } = this;
    const counts = (id: string): Record<string, number> => s.people.find((p) => p.id === id)?.counts ?? {};
    for (const id of [...s.people.map((p) => p.id), ...s.arms]) {
      for (const hook of (book.people[id] ?? book.arms[id])?.run?.when ?? []) {
        if (hook.on !== on) continue;
        if (hook.every !== undefined) {
          const c = counts(id);
          c[on] = ((c[on] ?? 0) + 1) % hook.every;
          if (c[on] !== 0) continue;
        }
        this.log.push({ e: "spoke", id, on });
        this.say(hook.does);
      }
    }
  }

  days(n: number, why: keyof Tally["days"]): void {
    const { s } = this, was = s.lights;
    s.day += n;
    const stronger = s.deck.filter((c) => { if (c.way === null) return false; const had = grewBy(c); c.fed = (c.fed ?? 0) + n; return grewBy(c) > had; }), first = stronger[0];
    s.lights = lightsIn(s, n);
    s.tally.days[why] += n;
    this.log.push({ e: "days", n, lights: was - s.lights });
    if (first !== undefined) this.log.push({ e: "stronger", n: stronger.length, id: first.id, way: first.way, ...(first.both === true ? { both: true as const } : {}) });
    for (let i = 0; i < n; i++) this.moment("day");
    this.comeHome();
  }

  heal(n: number, where: keyof Tally["bloodBack"]): void {
    const { s } = this;
    const got = Math.min(n, s.bloodMax - s.blood);
    if (got <= 0) return;
    s.blood += got;
    s.tally.bloodBack[where] += got;
    this.log.push({ e: "blood", n: got });
  }

  bleed(n: number): void {
    const { s } = this;
    const lost = Math.min(n, s.blood - ALIVE);
    if (lost <= 0) return;
    s.blood -= lost;
    s.tally.bloodLost += lost;
    this.log.push({ e: "blood", n: -lost });
  }

  /** Containers taken on find a free rack or stay behind. */
  containers(n: number, why: "strip" | "paid" | "overboard" | "gained"): void {
    const { s } = this;
    const by = n > 0 ? Math.min(n, Math.max(0, freeRacks(s))) : Math.max(n, -s.containers);
    if (n > by) this.log.push({ e: "behind", n: n - by });
    if (by === 0) return;
    s.containers += by;
    if (by > 0) s.tally.gained += by;
    else s.tally[why === "overboard" ? "overboard" : "paid"] -= by;
    this.log.push({ e: "containers", n: by, why });
  }

  /** A part joins her: in an empty rack, or in the place of something else once she has said what. */
  join(card: CardOffer, from: string): void {
    const { s } = this;
    if (freeRacks(s) > 0) return this.grownOn(card, from);
    this.over(card, from);
  }

  /** She has to say what goes overboard, before all else that waits, but behind what came with it. */
  over(card: CardOffer | null, from: string, back?: CardInDeck): void {
    const { s } = this;
    const i = s.asks.findIndex((a) => a.ask !== "room");
    s.asks.splice(i < 0 ? s.asks.length : i, 0, { ask: "room", card, from, ...(back === undefined ? {} : { back }) });
  }
  hasRoom({ card, from, back }: AskOf<"room">): void {
    if (back !== undefined) this.backIn(back);
    else if (card !== null) this.grownOn(card, from);
  }

  /** It has its rack. */
  grownOn({ id, level, way }: CardOffer, from: string): void {
    const { s, book } = this;
    const uid = `c${s.nextUid++}`;
    s.deck.push({ uid, id, level, way, from });
    const rarity = book.cards[id]?.rarity;
    if (isShown(rarity)) s.tally.joined[rarity]++;
    this.log.push({ e: "part", what: "joined", uid, id, level, way });
    this.tell({ what: "joined", id, from });
  }

  /** They stand there and ask. With nobody left to meet there is something else in their place. */
  askAboard(who: readonly string[], from: Unasked): void {
    const { s, book } = this;
    if (who.length === 0) return this.containers(book.numbers.noPerson, "gained");
    s.shown.people = [...new Set([...s.shown.people, ...who])];
    s.asks.push({ ask: "aboard", who, from, deal: null });
  }

  /** They asked, and are not met again. */
  refuse(who: readonly string[]): void {
    for (const id of who) {
      this.log.push({ e: "person", what: "refused", id });
      this.tell({ what: "refused", id });
    }
  }

  /** The player said yes, or paid for them. */
  aboard(id: string, from: Asker): void {
    const { s, book } = this;
    s.people.push({ id, counts: {} });
    this.log.push({ e: "person", what: "aboard", id });
    this.tell({ what: "aboard", id, from });
    // What a person does as they come aboard is their own: the others do not hear it. What it asks comes before what waited.
    const waited = s.asks.splice(0);
    for (const hook of book.people[id]?.run?.when ?? []) if (hook.on === "gained") this.say(hook.does);
    s.asks.push(...waited);
  }

  /** Whoever was locked up in a ship she has opened. A hard one always held somebody. */
  freed(rank: "hard" | "boss", group: string): void {
    const held = prisoner(this.book, this.s, rank, group);
    if (held?.is === "person") this.askAboard([held.id], rank);
    if (held?.is === "stranger") this.stranger("hard");
    if (held?.is === "containers") this.containers(held.n, "gained");
  }

  /** She is told of what lies ahead: it is decided now, and that is how she will find it. */
  know(what: Known): void {
    const { s, book } = this;
    if (what === "weak") return this.hands.next("weak");
    const stops = untold(s, what);
    if (stops.length === 0) return void s.awaits.push(what);
    for (const id of stops) {
      if (what === "ports") s.told.ports[id] = layPort(book, s);
      else if (what === "graveyard") s.told.graveyards[id] = layGraveyard(book, s);
      else s.told.lifeboats[id] = layLifeboat(book, s);
    }
  }

  /** Somebody this run has not met asks to come aboard. */
  stranger(from: "hard" | "signal"): void {
    const who = somebody(this.book, this.s);
    this.askAboard(who === null ? [] : [who], from);
  }

  readonly hands: Hands = {
    containers: (n) => this.containers(n, n > 0 ? "gained" : "paid"),
    cargo: (n) => {
      const fit = Math.min(n, Math.max(0, freeRacks(this.s)));
      this.containers(fit, "gained");
      if (n > fit) this.hands.lights(n - fit);
    },
    blood: (n) => (n > 0 ? this.heal(n, "other") : this.bleed(-n)),
    bloodMax: (n) => {
      const { s } = this;
      s.bloodMax += n;
      s.blood = Math.max(ALIVE, Math.min(s.bloodMax, s.blood + Math.max(0, n)));
      this.log.push({ e: "bloodMax", n });
    },
    racks: (n) => {
      this.s.racks += n;
      this.log.push({ e: "racks", n });
      for (let over = -freeRacks(this.s); over > 0; over--) this.over(null, this.s.chosen.at(-1)?.signal ?? "signal");
    },
    days: (n) => this.days(n, "other"),
    lights: (n) => {
      const { s } = this;
      const was = s.lights;
      s.lights = Math.max(-WHOLE, Math.min(WHOLE, s.lights + n));
      this.log.push({ e: "days", n: 0, lights: was - s.lights });
    },
    card: (id, level, way) => this.join({ id, level, way }, this.s.chosen.at(-1)?.signal ?? "signal"),
    lose: (id, uid) => {
      for (const c of this.s.deck.filter((x) => x.id === id && (uid === undefined || x.uid === uid))) this.away(c, "home");
    },
    further: (taken) => {
      const one = taken ? lastTaken(this.s.deck, this.book.tongue) : undefined;
      if (one !== undefined) this.about = one.id;
      if (pickable(this.book, this.s, one === undefined ? {} : { only: one.uid }).length > 0) this.s.asks.push({ ask: "further", uid: one?.uid ?? null, back: false, pays: { days: 0, deal: null }, then: [], ...(one === undefined ? {} : { only: one.uid }) });
    },
    fuse: () => void this.s.asks.push({ ask: "further", uid: null, back: false, pays: { days: 0, deal: null }, then: [], fuses: true }),
    away: (days, whose) => {
      const { s, book } = this;
      if (whose === "chosen") return void s.asks.push({ ask: "home", back: false, then: [], days });
      const one = whose === "strongest" ? strongest(s.deck, book.tongue) : s.deck.find((c) => c.uid === whose);
      if (one === undefined) return;
      this.about = one.id;
      this.sendOut(one, days);
    },
    arm: () => {
      this.s.arms.push("plain");
      this.log.push({ e: "arm", kind: "plain" });
    },
    landing: (gives) => {
      const { s } = this, { signal, choice } = s.chosen.at(-1) as { signal: string; choice: string };
      (s.landing ??= []).push({ signal, choice, gives });
    },
    brings: (gives) => {
      const last = this.s.out?.at(-1);
      if (last !== undefined) last.gives = gives;
    },
    wins: (per) => {
      const last = this.s.out?.at(-1);
      if (last !== undefined) this.containers(Math.floor(gripOf(last.card, this.book.tongue) / per), "gained");
    },
    giveBack: () => {
      const one = lastTaken(this.s.deck, this.book.tongue);
      if (one === undefined) return;
      this.about = one.id;
      this.away(one, "home");
    },
    wreck: (foes) => void this.s.asks.push({ ask: "wrecks", rank: "fight", group: "", wrecks: foes.map((foe) => layWhole(this.book, this.s, foe)) }),
    off: (id) => {
      const { s } = this, one = id === undefined ? s.people[0] : s.people.find((p) => p.id === id);
      if (one === undefined) return;
      s.people = s.people.filter((p) => p !== one);
      noLonger(this.book, s);
      this.about = one.id;
      this.log.push({ e: "person", what: "off", id: one.id });
      this.tell({ what: "off", id: one.id });
    },
    leads: (to) => this.goesOn(to.length > 1 ? pick(die(this.s.dice, "signals"), to) : (to[0] as string)),
    risk: (to, of) => {
      if (whole(die(this.s.dice, "signals"), 1, of) === 1) this.goesOn(to);
    },
    twin: () => {
      if (this.grown) this.join(this.grown, "twin");
    },
    home: () => {
      if (this.s.deck.length > 1) this.s.asks.push({ ask: "home", back: false, then: [] });
    },
    parts: (family, rarity, n) => {
      const { s, book } = this;
      s.asks.push({ ask: "parts", from: "signal", cards: show(book, s, die(s.dice, "signals"), shownAt(book, "signal", family, rarity), n) });
    },
    person: (n) => (n === 1 ? this.stranger("signal") : this.askAboard(somebodies(this.book, this.s, n), "signal")),
    gain: (id) => this.askAboard([id], "signal"),
    // Two of the same are two: the second is for the fight after (asked for so, 2026-12-24). There is one boss in an act.
    next: (how) => void ((how === "weak" && this.s.begins.includes(how)) || this.s.begins.push(how)),
    know: (what) => this.know(what),
    promise: (id) => this.promise(id),
    fight: (rank) => this.meet(rank),
  };

  /** Somebody is to come back. */
  promise(id: string): void {
    const { s, book } = this;
    if (!promised(book, s, id, this.of)) return;
    // Whoever is to come by it is met nowhere else before.
    const brings = book.signals[id]?.choices.flatMap((c) => c.gain.filter((g) => g.v === "gain").map((g) => String(g["id"]))) ?? [];
    s.shown.people = [...new Set([...s.shown.people, ...brings])];
  }

  /** The next page of the event she is at. */
  goesOn(id: string): void {
    this.s.shown.signals.push(id);
    this.s.place = { at: "signal", id };
  }

  /** A fight that stood on no chart: a group this act has not shown, if there is one. */
  meet(rank: Rank): void {
    const { s, book } = this;
    const all = Object.keys(book.groups).filter((id) => book.groups[id]?.act === s.act && book.groups[id]?.rank === rank);
    const fresh = all.filter((id) => !s.shown.groups.includes(id));
    const group = pick(die(s.dice, "fight"), fresh.length > 0 ? fresh : all);
    s.shown.groups.push(group);
    s.place = { at: "fight", rank, group, then: [], fight: null };
  }
}

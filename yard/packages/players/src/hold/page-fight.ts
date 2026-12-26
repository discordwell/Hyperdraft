// A fight as the page holds it (page.ts `HoldFight`). The sentences are the game's own (fight/words.ts).

import { only, some } from "../../../protocol/src/only.ts";
import { faceOf } from "./game.ts";
import type { Fight, FightCard, Foe, FoeAct, Hand as Arm, Hold, Page, Seen } from "./game.ts";
import { namesOver, tellFight } from "./happened.ts";
import type { Bay, Blow, EndNow, Hand, HoldFight, Holds, It, Loose, Moved, Part, Ship, ShipMove } from "./page.ts";
import { s } from "./say.ts";
import { groupName, whoIs } from "./things.ts";
import { namesIn } from "./words.ts";

/** From here on the engine's pull is no number, but says that no grip catches that ship (fight/types.ts). */
const NEVER = 90;
export const BAYS = ["the bay nearest your head", "the second bay from your head", "the middle bay", "the second bay from your tail", "the bay nearest your tail"];
/** The game's own sentence for a ship that will do nothing. */
const NOTHING = "Does nothing.";

/** Its blows among these acts: those that come as the turn ends, and those that come later. */
function blowsOf(acts: readonly FoeAct[]): Pick<Extract<ShipMove, { is: "meant" }>, "hits" | "coming"> {
  const hits: Blow[] = [], coming: Blow[] = [];
  for (const { t, n, rib, in: wait = 0 } of acts) {
    if (n === undefined || !["shot", "blast", "lob", "graze", "load"].includes(t)) continue;
    const blow = only<Blow>({ damage: n, times: 1, bay: rib === undefined || rib === null ? undefined : rib + 1, burns: t === "graze" ? true : undefined, in: wait > 0 ? wait : undefined, missile: t === "lob" ? true : undefined });
    if (wait > 0 || t === "load" || t === "lob") coming.push(blow); else hits.push(blow);
  }
  return only<Pick<Extract<ShipMove, { is: "meant" }>, "hits" | "coming">>({ hits: some(hits), coming: some(coming) });
}

export function fightOf(h: Hold, obs: Seen, page: Extract<Page, { kind: "fight" }>): HoldFight {
  const f = page.fight, { door } = h.book, ask = door.ask(f), name = namesIn(h, f), it = (id: string): It => ({ id, name: name(id) }), bare = (id: string): string => name(id).slice(0, -id.length - 1);
  const holds = (id: string): Holds => f.arms.filter((a) => a.on === id || a.also.includes(id)).map((a) => ({ ...it(a.id), grip: ask.power(a.id, id) }));
  /** What is said of it, with what its rule comes to now. */
  const say = (id: string): string | undefined => { const { words, now = "" } = ask.tell(id), all = [words, now].filter((x) => x !== "").join(" "); return all === "" ? undefined : all; };
  const wide = (c: FightCard): number | undefined => { const { places } = h.tongue.card(c.card, faceOf(c)); return places > 1 ? places : undefined; };

  const foe = (id: string): Foe | undefined => f.foes.find((x) => x.id === id);
  /** What it does now. A blow that hangs on another ship comes only while that one is there and free. */
  const now = (x: Foe): readonly FoeAct[] => (x.still > 0 ? [] : x.acts.filter((a) => (!ask.caught(x.id) || a.always === true) && (a.if === undefined || (foe(a.if) !== undefined && !ask.caught(a.if)))));
  const moveOf = (x: Foe, says: string): ShipMove => (says === "" ? { is: "none" } : says === NOTHING ? { is: "none", says } : x.still > 0 || (ask.caught(x.id) && !x.acts.some((a) => a.always === true)) ? { is: "lost", says } : { is: "meant", says, ...blowsOf(now(x)) });
  const nextOf = (x: Foe, says: string): ShipMove => (says === NOTHING ? { is: "none", says } : { is: "meant", says, ...blowsOf(new h.engine.Fight(door.known, f, true).planned(x, x.next ?? [], f.turn + 1)) });
  const ship = (x: Foe): Ship => {
    const { words, now: does = "", next = "" } = ask.tell(x.id), by = holds(x.id), pull = ask.pull(x.id), cut = h.pieces(f, x), caught = ask.caught(x.id);
    return only<Ship>({
      ...it(x.id), health: { now: x.hull, most: x.max }, pull: pull >= NEVER ? undefined : pull, held: by.length === 0 ? undefined : { grip: ask.gripOn(x.id), by },
      caught: caught ? true : undefined, caughtBefore: caught && x.tame ? true : undefined, bay: x.rib === null ? undefined : x.rib + 1,
      pieces: cut === null ? undefined : { many: cut.many, gone: cut.gone, left: cut.left, most: cut.of },
      rules: words === "" ? undefined : [{ says: words }], move: moveOf(x, does), next: next === "" ? undefined : nextOf(x, next),
    });
  };

  const cannot = (a: Arm): string | undefined => (a.stuck !== null ? `held fast by ${name(a.stuck)}` : a.out > 0 ? `no use for ${s(a.out, "turn")}` : a.waits !== null ? "its act is put off to the next turn" : a.limp ? "does nothing more this turn" : a.acted ? "has acted" : undefined);
  const hand = (a: Arm): Hand => {
    const { words, now: comes = "" } = ask.tell(a.id), at = f.places[a.at];
    return only<Hand>({
      ...it(a.id), grip: a.grip, places: wide(a), on: a.on === null ? undefined : [a.on, ...a.also].map((id) => ({ ...it(id), grip: ask.power(a.id, id) })),
      cannot: cannot(a), arm: at === undefined || at === "plain" ? undefined : h.tongue.name(at), says: words === "" ? undefined : words, now: comes === "" ? undefined : comes,
    });
  };

  const bay = (n: string, r: number): Bay => {
    const front = ask.front(r), inside = f.things.filter((x) => x.home === r);
    const wound = (f.wounds[r]?.n ?? 0) > 0 ? say(`w${r}`)! : undefined;
    return only<Bay>({
      n: r + 1, name: n, front: front === null ? undefined : { ...it(front), n: f.things.find((x) => x.id === front)?.n ?? foe(front)?.hull ?? 0 },
      // The number is the sentence's own: what it bleeds can be less than what it is.
      wound: wound === undefined ? undefined : { bleeds: Number(/\d+/.exec(wound)?.[0] ?? 0), says: wound, by: holds(`w${r}`) },
      inside: some(inside.map((x) => ({ ...it(x.id), n: x.n, ...(x.kind === "crate" && x.n === h.engine.RULES["crate"] ? { whole: true as const } : {}) }))),
    });
  };
  const loose = f.things.filter((x) => x.home === null).map((x) => only<Loose>({ ...it(x.id), n: x.n, bay: x.rib === null ? undefined : x.rib + 1, by: some(holds(x.id)), says: say(x.id) }));
  // What the words of a hand give for a thing at a bay stands on the page as one drags it there.
  const moved = [...new Set(f.arms.flatMap((a) => (a.on === null ? [] : [a.on, ...a.also])))].flatMap((id) => ask.seats(id).flatMap(({ rib, gives, loose: free, drags }): Moved[] => (gives.length === 0 && free.length === 0 && !drags ? [] : [only<Moved>({
    ...it(id), bay: rib + 1, gives: some(gives.map((g) => ({ ...it(g.arm), says: g.says }))), loose: some(free.map(it)), dragged: drags ? true : undefined,
  })])));

  // What a part does that no hand out has is told once, where the first of its kind lies.
  const lies = [...f.deck, ...f.gone], out = new Set(f.arms.map((a) => a.card)), kind = (c: FightCard): string => `${c.card} ${c.way}`, last = new Map(lies.map((c) => [kind(c), c])), told = new Set<string>();
  const card = (c: FightCard): Part => {
    const first = !out.has(c.card) && !told.has(kind(c)), its = last.get(kind(c))!, says = h.words.cardText(door.known, its);
    told.add(kind(c));
    return only<Part>({ name: bare(c.id), places: first ? wide(its) : undefined, says: first && says !== "" ? says : undefined });
  };
  const known = f.deck.filter((c) => c.ever["soon"] === 1);
  const piles = { draw: only<HoldFight["piles"]["draw"]>({ n: f.deck.length, hidden: f.deck.length - known.length, cards: f.deck.map(card), next: some(known.map((c) => it(c.id))) }), discard: { n: f.gone.length, cards: f.gone.map(card) } };

  const then = h.engine.forecast(door.known, f);
  const endNow = only<EndNow>({
    happens: tellFight(h, namesOver(h, [f, then.state], then.events), then.events.filter((e) => e.t !== "draw")),
    dies: then.state.over === "lost" ? true : undefined,
    health: then.state.over === "lost" ? undefined : { now: then.state.blood, most: then.state.max },
    foes: then.state.over === "lost" ? undefined : some(then.state.foes.map((x) => ({ ...it(x.id), hull: x.hull }))),
    draws: then.state.over === null ? drawsOf(h, f, (c) => wide(c) ?? 1) : undefined,
  });
  const wins = page.next === undefined && then.state.over !== "won" ? undefined : { keeps: ask.keeps().map((id) => name(id).replace(/ [a-z]\d+$/, "").replace(/^Wreck, (.*)$/, "Wreck of $1")), ...(f.follows === true ? { follows: true as const } : {}) };

  return only<HoldFight>({
    place: "fight", name: groupName(h, page.group, obs.difficulty), kind: { fight: "a fight", hard: "a hard fight, at a prison ship", boss: obs.act === obs.acts ? "the last fight" : "the fight at the way out" }[page.rank],
    turn: f.turn, cityFires: f.city > 0 ? f.city : undefined, lightGoes: f.turn >= h.engine.RULES["dark"]! && f.lights > 0 ? true : undefined,
    foes: f.foes.map(ship),
    later: some((f.comes ?? []).map((x) => { const { title, words, now: says = "" } = ask.tell(`late${x.slot}`); return only<NonNullable<HoldFight["later"]>[number]>({ name: title, in: x.in, rules: words === "" ? undefined : [{ says: words }], move: { is: "meant", says } }); })),
    places: f.places.length, hand: f.arms.map(hand), bays: BAYS.map(bay), space: some(loose), moved: some(moved), piles,
    aboard: some(f.people.flatMap((p) => { const { title, words, now: comes = "" } = ask.tell(`q${p.id}`); return words === "" ? [] : [{ name: title, says: `${words} ${comes}`.trimEnd() }]; })),
    otherArms: some(f.places.flatMap((a, i) => (a === "plain" ? [] : [{ at: i + 1, name: h.tongue.name(a), says: whoIs(h, a).says! }]))),
    endNow, wins,
  });
}

/** As the page reckons it: with the widest hands on top of her deck and with the narrowest, for which it is nobody knows. */
function drawsOf(h: Hold, f: Fight, wide: (c: FightCard) => number): NonNullable<EndNow["draws"]> {
  const [least = 0, most = 0] = [-1, 1].map((up) => {
    const by = (of: readonly FightCard[]): FightCard[] => [...of].sort((a, b) => up * (wide(b) - wide(a)));
    return h.engine.step(h.book.door.known, { ...f, deck: [...by(f.gone), ...by(f.deck)], gone: [] }, "end").events.filter((e) => e.t === "draw").length;
  }).sort((a, b) => a - b);
  return { least, most };
}

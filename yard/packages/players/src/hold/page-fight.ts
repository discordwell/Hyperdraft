// A fight as the page holds it (page.ts `HoldFight`). The sentences are the game's own (fight/words.ts).

import { only, some } from "../../../protocol/src/only.ts";
import { faceOf } from "./game.ts";
import type { Fight, FightCard, FightEvent, Foe, FoeAct, Hand as Arm, Hold, Page, Seen } from "./game.ts";
import { namesOver, NEVER, tellFight } from "./happened.ts";
import type { Battle, Bay, Blow, EndNow, Hand, HoldFight, Holds, It, Loose, Moved, Part, Ship, ShipMove } from "./page.ts";
import { big, s } from "./say.ts";
import { groupName, whoIs } from "./things.ts";
import { nameAmong, namesIn } from "./words.ts";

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
  const engine = new h.engine.Fight(door.known, f), [any] = f.arms;
  const outOfReach = (x: Foe): Ship["outOfReach"] => {
    const hands = any !== undefined && !f.arms.some((a) => a.on === x.id || a.also.includes(x.id)) && f.foes.some((by) => { const k = engine.kind(by); return k.hooks.canGrab?.(engine, by, k.n, x, any) === false; }), throws = !engine.inReach(x);
    return hands ? (throws ? "both" : "hands") : throws ? "throws" : undefined;
  };
  const freed = h.board.next(f)?.free, battle = h.board.battle(f), ready = h.board.readies(f), ended = h.board.ends(f), { BATTLE, FIGHT } = h.page.words;
  /** What stands at it in signs (client/fight/rules.ts, and swarm.tsx in the last battle), as far as its own sentences do not say it. */
  const signsOf = (x: Foe, said: string): readonly string[] => {
    const { icons, words } = h.board.signs(f, x, ended), shades = battle?.shades.find((y) => y.id === x.id)?.n ?? 0, blood = x.memo["blood"], turns = x.memo["turns"];
    const was = battle === null || blood === undefined ? "" : BATTLE.record(typeof turns === "number" ? turns : null, Number(blood));
    const all = [
      h.board.reach(f, x.id)?.why ?? "", ...icons.map((i) => i.says ?? ""), words ?? "", shades > 0 ? BATTLE.shades(shades) : "", was === "" ? "" : `When you met it before: ${was}.`,
      ...(ready?.id !== x.id ? [] : [`${BATTLE.readyFor} ${BATTLE.ready[ready.now]}: ${BATTLE.means[ready.now]}${ready.next === null || ready.next === ready.now ? "" : ` ${BATTLE.next(BATTLE.ready[ready.next]!)}`}${ready.times > 1 ? ` ${big(BATTLE.hurt(ready.times))}.` : ""} ${BATTLE.otherwise}`]),
    ];
    return [...new Set(all)].filter((l) => l !== "" && !said.includes(l.replace(/^Next turn: /, "")));
  };
  /** As the board has it at its icon (client/fight/stage.ts `loosens`). */
  const loosens = (x: Foe): string | undefined => {
    const to = freed?.get(x.id);
    if (to === undefined) return undefined;
    if (then.events.some((e) => e.t === "letgo" && e["from"] === x.id && e["why"] === "made")) return "It tears loose as this turn ends.";
    return to.grip === null || to.pull === null ? "It is loose next turn." : `It is loose next turn: grip ${to.pull} holds it then, and your hands will have ${to.grip}.`;
  };
  const ship = (x: Foe): Ship => {
    const { words, now: does = "", next = "" } = ask.tell(x.id), by = holds(x.id), pull = ask.pull(x.id), cut = h.pieces(f, x), caught = ask.caught(x.id), grip = ask.gripOn(x.id), swarmers = battle?.at.get(x.id) ?? 0, line = grip - swarmers - by.reduce((n, a) => n + a.grip, 0), owes = h.board.owes(Number(x.memo["blood"] ?? 0))[0]?.says;
    return only<Ship>({
      ...it(x.id), health: { now: x.hull, most: x.max }, pull: pull >= NEVER ? undefined : pull, held: grip === 0 && by.length === 0 ? undefined : only<NonNullable<Ship["held"]>>({ grip, by, line: line > 0 ? line : undefined, swarmers: swarmers > 0 ? swarmers : undefined }),
      caught: caught ? true : undefined, caughtBefore: caught && x.tame ? true : undefined, loosens: loosens(x), owes, signs: some(signsOf(x, [words, does, next, owes].join(" "))), bay: x.rib === null ? undefined : x.rib + 1, outOfReach: outOfReach(x),
      has: some(x.has.map((y) => ({ id: y.id, name: nameAmong(h, x.has, y.id), n: y.n, ...(y.memo["gift"] === 1 ? { untilBroken: true as const } : {}) }))),
      pieces: cut === null ? undefined : { many: cut.many, gone: cut.gone, left: cut.left, most: cut.of },
      rules: words === "" ? undefined : [{ says: words }], move: moveOf(x, does), next: next === "" ? undefined : nextOf(x, next),
    });
  };

  const cannot = (a: Arm): string | undefined => (a.stuck !== null ? `held fast by ${name(a.stuck)}` : a.out > 0 ? `no use for ${s(a.out, "turn")}` : a.waits !== null ? "its act is put off to the next turn" : a.limp ? "does nothing more this turn" : a.acted ? "has acted" : undefined);
  const hand = (a: Arm): Hand => {
    const { words, now: comes = "" } = ask.tell(a.id), at = f.places[a.at];
    return only<Hand>({
      ...it(a.id), grip: a.grip, grown: h.page.grownTo({ id: a.card, way: a.way, fed: f.fed?.[a.uid ?? ""] ?? 0 }) ?? undefined, places: wide(a), on: a.on === null ? undefined : [a.on, ...a.also].map((id) => ({ ...it(id), grip: ask.power(a.id, id) })),
      cannot: cannot(a), arm: at === undefined || at === "plain" ? undefined : h.tongue.name(at), says: words === "" ? undefined : words, now: comes === "" ? undefined : comes,
    });
  };

  const full = new Set(h.engine.racksIn(f).values()), empty = h.engine.cubiclesIn(f).filter((n) => !full.has(n)).sort((a, b) => a - b);
  const bay = (n: string, r: number): Bay => {
    const front = ask.front(r), inside = f.things.filter((x) => x.home === r);
    const wound = (f.wounds[r]?.n ?? 0) > 0 ? say(`w${r}`)! : undefined;
    return only<Bay>({
      n: r + 1, name: n, front: front === null ? undefined : { ...it(front), n: f.things.find((x) => x.id === front)?.n ?? foe(front)?.hull ?? 0 },
      // The number is the sentence's own: what it bleeds can be less than what it is.
      wound: wound === undefined ? undefined : { bleeds: Number(/\d+/.exec(wound)?.[0] ?? 0), says: wound, by: holds(`w${r}`) },
      inside: some(inside.map((x) => ({ ...it(x.id), n: x.n, ...(x.kind === "crate" && x.n === h.engine.RULES["crate"] ? { whole: true as const } : {}) }))),
      free: some(empty.filter((q) => h.bayAt(q) === r)),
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

  const { night, then } = endOf(h, f);
  const bled = then.events.filter((e) => e.t === "bleed" && typeof e["rib"] === "number").reduce((n, e) => n + Number(e["n"]), 0);
  const atTheButton = (): string | undefined => {
    const lost = then.events.find((e) => e.t === "lost"), is = lost?.["city"] === true ? FIGHT.falls : lost?.["why"] === "bled" ? { title: FIGHT.bled.title, line: FIGHT.bled.line(bled, f.blood) } : lost !== undefined ? FIGHT.lost : then.state.lights >= h.whole && then.events.some((e) => e.t === "lights") ? FIGHT.lit : null;
    return is === null ? undefined : `${is.title}. ${is.line}`;
  };
  const endNow = only<EndNow>({
    happens: tellFight(h, namesOver(h, [f, then.state], then.events), then.events.filter((e) => e.t !== "draw")),
    dies: then.state.over === "lost" ? true : undefined, says: atTheButton(),
    health: then.state.over === "lost" ? undefined : { now: then.state.blood, most: then.state.max },
    foes: then.state.over === "lost" ? undefined : some(inRow(then.state.foes).map((x) => ({ ...it(x.id), hull: x.hull }))),
    draws: then.state.over === null ? drawsOf(h, f, night, (c) => wide(c) ?? 1) : undefined,
  });
  const wins = then.state.over === "won" ? winsOf(h, then.state, obs.racks.all - obs.racks.parts, page.rank === "boss" && obs.act === obs.acts) : undefined;

  const battleOf = (): Battle => {
    const { n, aim, at, lights: { left, grows, by } } = battle!, flagship = f.foes.find((x) => h.board.crown(x.kind)), appeal = f.foes.some((x) => x.kind === "appeal"), pull = ask.pull(aim);
    const goes = aim === "her" ? BATTLE.her : aim[0] === "w" ? BATTLE.wound : BATTLE.ship(n, pull >= NEVER ? null : pull, at.get(aim) ?? 0);
    return only<Battle>({
      swarmers: n, sent: n > 0 ? it(aim) : undefined, at: n > 0 ? some([...at].filter(([, k]) => k > 0).map(([id, k]) => ({ ...it(id), n: k }))) : undefined, lightsThen: left,
      says: [
        ...(flagship === undefined ? [] : [BATTLE.wins(flagship.kind)]), grows > 0 ? BATTLE.grows(grows, by) : grows < 0 ? BATTLE.blackens(-grows) : BATTLE.still, BATTLE.lights(appeal),
        ...(n > 0 ? [BATTLE.who.line, goes] : n < 0 ? [BATTLE.theirs.line(-n)] : [BATTLE.none]),
      ],
    });
  };
  return only<HoldFight>({
    place: "fight", name: groupName(h, page.group, obs.difficulty), kind: { fight: "a fight", hard: "a hard fight, at a prison ship", boss: obs.act === obs.acts ? "the last fight" : "the fight at the way out" }[page.rank],
    turn: f.turn, battle: battle === null ? undefined : battleOf(), lightGoes: h.board.dims(f) ? true : undefined,
    foes: inRow(f.foes).map(ship),
    later: some((f.comes ?? []).map((x) => { const { title, words, now: says = "" } = ask.tell(`late${x.slot}`); return only<NonNullable<HoldFight["later"]>[number]>({ name: title, in: x.in, rules: words === "" ? undefined : [{ says: words }], move: { is: "meant", says } }); })),
    places: f.places.length, hand: f.arms.map(hand), bays: BAYS.map(bay), space: some(loose), moved: some(moved), piles,
    aboard: some(f.people.flatMap((p) => { const { title, words, now: comes = "" } = ask.tell(`q${p.id}`); return words === "" ? [] : [{ name: title, says: `${words} ${comes}`.trimEnd() }]; })),
    stands: some([...h.board.stands(f), ...[h.board.keepsOff(f)].filter((x) => x !== null)].map((x) => `${x.says.replace(/\.$/, "")}.`)),
    otherArms: some(f.places.flatMap((a, i) => (a === "plain" ? [] : [{ at: i + 1, name: h.tongue.name(a), says: whoIs(h, a).says! }]))),
    endNow, wins,
  });
}

/** The ships as they stand, from left to right. */
const inRow = (foes: readonly Foe[]): readonly Foe[] => [...foes].sort((a, b) => a.slot - b.slot);

type End = { readonly state: Fight; readonly events: readonly FightEvent[] };
/** `night`: the end of the turn. `then`: with what is done before new hands come, which is what a ship had put off (The Harrow). */
function endOf(h: Hold, f: Fight): { readonly night: End; readonly then: End } {
  const { known } = h.book.door, night = h.engine.forecast(known, f);
  if (night.state.over !== null || night.state.arms.every((a) => a.waits === null)) return { night, then: night };
  const next = new h.engine.Fight(known, { ...structuredClone(night.state), turn: night.state.turn + 1 });
  next.late();
  return { night, then: { state: next.s, events: [...night.events, ...next.ev] } };
}

/** What a fight that is won so gives. `room`: her cubicles for containers; one that finds none is left behind. `last`: after the last fight nobody pays or takes any more. */
function winsOf(h: Hold, end: Fight, room: number, last: boolean): NonNullable<HoldFight["wins"]> {
  const { containers: has, wrecks, kept, earned } = h.book.door.result(end), { name } = h.tongue, follows = end.follows === true;
  const paid = last ? 0 : earned.reduce((n, u) => n + (u.v === "containers" ? Number(u["n"]) : u.v === "pay" ? -Number(u["n"]) : 0), 0), containers = Math.max(0, Math.min(room, Math.min(room, has) + paid));
  // Between two ships that come one after the other there is no page for the wrecks.
  if (last && !follows) return { keeps: [], run: true };
  return only<NonNullable<HoldFight["wins"]>>({
    keeps: [...Array.from({ length: containers }, () => "Container"), ...(follows ? [] : wrecks.map((w) => `Wreck of ${name(w.foe)}`))],
    kept: follows ? undefined : some(kept.map((w) => ({ name: name(w.foe), by: name(w.by) }))), behind: has + paid > containers ? has + paid - containers : undefined, follows: follows ? true : undefined,
  });
}

/** With the widest hands on top of her deck and with the narrowest, for which it is nobody knows; `night`: the hands that are spent as this turn ends come round with the others. */
function drawsOf(h: Hold, f: Fight, night: End, wide: (c: FightCard) => number): NonNullable<EndNow["draws"]> {
  const soon = (c: FightCard): boolean => c.ever["soon"] === 1, drawn = (events: readonly FightEvent[]): number => events.filter((e) => e.t === "draw").length;
  const [least = 0, most = 0] = [-1, 1].map((up) => {
    const by = (of: readonly FightCard[]): FightCard[] => [...of].sort((a, b) => up * (wide(b) - wide(a)));
    const next = new h.engine.Fight(h.book.door.known, { ...structuredClone(night.state), deck: [...by(night.state.deck.filter((c) => !soon(c))), ...night.state.deck.filter(soon)], gone: by(night.state.gone) });
    // The highest number each time leaves what is shuffled as it lies.
    next.roll = (n) => n - 1;
    next.dawn(false);
    return drawn(next.ev);
  }).sort((a, b) => a - b), before = drawn(night.events);
  return { least: before + least, most: before + most };
}

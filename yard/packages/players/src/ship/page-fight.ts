// A fight as the page holds it (page.ts `ShipFight`), and what each order of it comes to. What the page draws of a turn is worked out in foretold.ts.

import { only, some } from "../../../protocol/src/only.ts";
import type { Thing } from "../../../protocol/src/page.ts";
import { byItself, canFire, comesOf, shotAt, turnOf, wayOf, WAYS, withFire } from "./foretold.ts";
import type { Turn } from "./foretold.ts";
import { cardName } from "./game.ts";
import type { Bay as GameBay, Cell, Fight, Foe, Great, Mark, Run, Seen, Ship, Side } from "./game.ts";
import { cardOf, hisPart } from "./page-between.ts";
import type { After, Bay, Blow, Captain, EndNow, HandCard, Held, Her, Lies, Loose, Out, ShipAct, ShipCard, ShipFight, Small, Spot, Strike } from "./page.ts";
import { dot, list, when } from "./say.ts";
import { bayName, heading, partOfHer, spotOf } from "./words.ts";
import type { Choice } from "./words.ts";

const SIDES: readonly Side[] = ["port", "starboard", "bow", "stern"];
const swing = (by: number): "port" | "starboard" => (by < 0 ? "port" : "starboard");
const spots = (v: Seen, cells: readonly Cell[]): readonly Spot[] => cells.map((c) => spotOf(v, c));

const SHUT: Readonly<Record<string, string>> = { steam: "shut this turn, it has fired", hit: "shut this turn, it was hit", boarded: "held shut by a ship of his", taken: "taken for the rest of the fight" };
/** Why a bay is shut. A number: so many turns until it wakes (Cold Start). */
const shutIs = (shut: string | number): string => (typeof shut === "number" ? `asleep and silent, wakes ${when(shut)}` : (SHUT[shut] ?? `shut (${shut})`));

type Reckoned = { readonly g: Ship; readonly t: Turn; readonly fired: () => Turn };

/** What a gun of hers does this turn. Some go off without Fire: a Close Gun, and what a part of hers fires. */
function goesOff({ g, t, fired }: Reckoned, b: GameBay, i: number | null): Extract<Held, { is: "gun" }>["goesOff"] {
  const now = shotAt(t, i), alone = t.v.me.fires === true || byItself(g, b), can = now.length === 0 && !alone && canFire(g, t.f), at = can ? shotAt(fired(), i) : now;
  return at.length === 0 && !can && !alone ? undefined : { ...(at.length === 0 ? {} : { at }), ...(can ? { fire: true } : {}) };
}
function heldIn(r: Reckoned, b: GameBay, i: number | null, hers: boolean): Held | undefined {
  const { g, t: { v, names } } = r, name = b.id === null ? "" : cardName(g, b.id), goes = b.next === undefined ? { stays: true as const } : { goes: spotOf(v, b.next) };
  switch (b.holds) {
    case null: return undefined;
    case "gun": { const off = hers ? goesOff(r, b, i) : undefined; return { name, is: "gun", brings: b.n ?? 0, ...(off === undefined ? {} : { goesOff: off }) }; }
    // Of his it is told where it runs, and not what each way of his own would make of it.
    case "torpedo": return hers ? { name, is: "torpedo", ...(b.next === undefined ? { stays: true } : { way: wayOf(v, names, b) }) } : { name, is: "torpedo", ...(b.run === undefined ? {} : { way: wayOf(v, names, { run: b.run }) }) };
    case "out": return { name, is: "ship", ...goes };
    default: return { name, is: b.holds };
  }
}

/** What a great ship has, hers and his. */
function greatOf(r: Reckoned, it: Great, out: readonly [number, number], hers: boolean): Omit<Her, "energy" | "noFire"> {
  const { g, t: { v } } = r, lies = (x: { readonly at: Cell; readonly face: number; readonly cells: readonly Cell[] }): Lies => ({ at: spotOf(v, x.at), heading: heading(v, x.face), cells: spots(v, x.cells) });
  const bay = (b: GameBay, i: number | null): Bay => only<Bay>({ id: i ?? "bow", name: i === null ? `tube at ${hers ? "her" : "his"} bow` : bayName(g, i), cells: spots(v, b.cells), holds: heldIn(r, b, i, hers), fired: b.holds === null && b.empty !== undefined ? cardName(g, b.empty) : undefined, shut: b.shut === null ? undefined : shutIs(b.shut) });
  return only<Omit<Her, "energy" | "noFire">>({
    ...lies(it), out: { now: out[0], most: out[1] }, speed: it.speed,
    armor: it.armor === null ? undefined : (Object.fromEntries(SIDES.map((s) => { const { armor: now, of } = it.armor![s]; return [s, { now, ...(of !== undefined && of > now ? { most: of } : {}) }]; })) as Her["armor"]),
    ordered: some(it.orders.map((o) => ({ says: o.text, in: o.in - 1 }))), then: it.then === null ? undefined : lies(it.then), bays: it.bays.map((b, i) => bay(b, i)), tube: it.tube === undefined ? undefined : bay(it.tube, null),
  });
}

/** The spaces that the rule of an act's last captain is about, and what is there. */
function ruleOf(v: Seen): Captain["rule"] {
  const e = v.him?.end ?? null, cells = e?.line ?? e?.cells ?? e?.sweeps ?? [];
  return cells.length === 0 ? undefined : { says: e?.line != null ? "the cable" : e?.cells !== undefined ? "ice comes there when the turn ends" : e?.arms !== undefined ? "an arm of his goes over it when the turn ends" : "his back runs over it", cells: spots(v, cells) };
}
function captainOf(r: Reckoned, s: Run, all: boolean): Captain | null {
  const { g, t: { f, v, names } } = r, him = v.him;
  if (him === null) return null;
  const cap = g.run.captain(s.fighting ?? "", s.left, s.lost), cone = him.cone ?? [], told = v.turn === 1 || all, brings = all ? g.fight.brings(f) : null;
  return only<Captain>({
    is: "captain", id: "him", name: him.name, health: { now: him.hull, most: him.hullMax }, ...greatOf(r, him, him.out, false), holds: him.cards,
    turns: him.then === null || cone.length < 2 ? undefined : { to: cone.filter((c) => c.by !== 0).map((c) => swing(c.by)), ...(him.sealed ? { sealed: true } : {}) },
    could: some(him.also.map((x) => ({ ...(x.by === 0 ? { goes: x.go } : { turns: swing(x.by) }), with: x.needs.map((id) => g.called(id, g.words)) }))),
    parts: some(him.parts.map((p) => hisPart(g, p.id))), gets: him.later?.told === true ? { in: him.later.in, parts: him.later.parts.map((id) => hisPart(g, id)) } : undefined,
    statuses: some(him.signs.map((x) => only<NonNullable<Captain["statuses"]>[number]>({ name: g.signs[x.id]?.name ?? x.id, n: x.n ?? undefined, in: x.turns === undefined ? undefined : x.turns - 1, says: `${g.signs[x.id]?.says ?? ""}${x.more === undefined ? "" : ` ${x.more}`}` }))),
    rule: ruleOf(v), arms: him.end?.arms === undefined ? undefined : him.end.arms.map((on, i) => ({ side: SIDES[i]!, there: Boolean(on) })),
    says: told ? dot(cap.asks ?? cap.does ?? cap.about) : undefined, deck: told ? him.deck.map((id) => cardName(g, id)) : undefined,
    brings: brings === null ? undefined : SIDES.map((side) => { const { armor, now, all: most, can } = brings[side], by = can.filter((c) => c.n > 0).map((c) => ({ name: c.id === "fire" ? "Fire" : names(c.id), damage: c.n })); return { side, armor, now, all: most, ...(by.length === 0 ? {} : { by }) }; }),
  });
}

/** What is said of a kind that has no card, for whoever is of it. */
const rulesOf = (g: Ship, kind: string): readonly Thing[] | undefined => (g.words.cards[kind] !== undefined || g.words.kinds[kind] === undefined ? undefined : [{ name: g.words.kinds[kind]!.name, says: g.words.kinds[kind]!.text }]);

/** Those small foes of whom a torpedo, a mine or a Flight comes this turn. The game says of none whose it is, and it comes out beside whoever sends it. */
function sendersOf({ g, t: { v, F } }: Reckoned): ReadonlySet<string> {
  const could = v.foes.flatMap((x) => { const acts = g.words.kinds[x.kind]?.acts; return acts === undefined || !x.aims ? [] : [{ id: x.id, acts: acts.toLowerCase(), at: x.at }]; }), who = new Set<string>();
  // What a captain lays or sends is a card of his.
  for (const e of F.turns[0]!.events) if (e.t === "new" && e["piece"].mine !== true && e["piece"].card === undefined) {
    const { kind, at } = e["piece"] as { kind: string; at: Cell }, far = (c: Cell): number => Math.hypot(c[0] - at[0], c[1] - at[1]);
    const its = could.filter((x) => x.acts.endsWith(` ${kind}`) && !who.has(x.id)).sort((a, b) => far(a.at) - far(b.at))[0];
    if (its !== undefined) who.add(its.id);
  }
  return who;
}
/** What a small foe does this turn, read from the turn as it was played ahead: `see` tells of its aim alone, and not of what comes of it. */
function moveOf({ g, t: { v, q, F, names } }: Reckoned, x: Foe, senders: ReadonlySet<string>): Small["move"] {
  const { acts } = g.words.kinds[x.kind] ?? {}, says = acts ?? "fires", { events } = F.turns[0]!, shoots = events.some((e) => e.t === "shot" && e["id"] === x.id);
  // A Close Gun, or any under Hold Fire, goes off at whoever is about to strike.
  const parried = events.some((e) => e.t === "gun" && e["id"] === "me" && String(e["cells"]) === String(x.at));
  const hits = q.blows.filter((b) => b.id === x.id).map((b): Strike => {
    const great = b.to === "me" ? "her" : b.to === "him" ? "him" : null, stopped = b.stops?.why === "guard" ? names(b.stops.who) : undefined;
    return great !== null ? only<Strike>({ who: great, part: b.part === "" ? undefined : partOfHer(g, b.part), damage: b.n, stopped }) : only<Strike>({ who: names(b.to), damage: b.kills ? undefined : b.n, breaks: b.kills ? true : undefined, stopped });
  });
  if (hits.length > 0 || senders.has(x.id)) return { is: "meant", says, ...(hits.length === 0 ? {} : { hits }) };
  if (!shoots && !x.aims && !v.falls.some((c) => c.by === x.id && c.in === 1)) return { is: "none" };
  return { is: "idle", says, why: shoots ? "nobody lies before it" : x.rests !== undefined ? "it waits this turn" : x.ends !== null ? "it is gone before that" : acts !== undefined ? "there is no room for it to come out" : parried ? "a gun of hers stops it" : "nothing comes of it" };
}

const LEAVES: Readonly<Record<string, string>> = { destroyed: "broken", crushed: "crushed", taken: "taken", left: "leaves" };
function smallOf(r: Reckoned): readonly Small[] {
  const { g, t: { v, q, names } } = r, senders = sendersOf(r);
  return v.foes.map((x) => {
    const then = q.pale.find((p) => p.id === x.id);
    return only<Small>({
      is: "small", id: x.id, name: names(x.id), heading: heading(v, x.face), cells: spots(v, x.cells), size: x.size, reached: x.reached, left: x.open ?? undefined, shell: x.shell === undefined ? undefined : x.shell === "shut" ? "closed" : "open", opens: x.shell === "shut" ? x.size / 2 : undefined, rules: rulesOf(g, x.kind),
      move: moveOf(r, x, senders), next: x.fires > 1 && !x.aims ? { says: g.words.kinds[x.kind]?.acts ?? "fires", in: x.fires - 1 } : undefined, held: x.held > 0 ? { in: 0, turns: x.held } : x.hook === true ? { in: 1 } : undefined, ends: x.ends === null ? undefined : (LEAVES[x.ends] ?? x.ends), then: x.ends !== null || then === undefined ? undefined : spots(v, then.cells ?? [then.at]),
    });
  });
}

const GOES: Readonly<Record<string, string>> = { fuel: "lost when the turn ends, no fuel", home: "comes aboard when the turn ends", spent: "gone when the turn ends", lost: "lost when the turn ends", crushed: "crushed when the turn ends", destroyed: "broken when the turn ends" };
function outOf({ g, t: { v, q, names } }: Reckoned, mine: boolean): readonly Out[] | undefined {
  return some(v.ships.filter((x) => x.mine === mine).map((it) => {
    const then = q.pale.find((p) => p.id === it.id), great = it.on === "me" ? "her" : it.on === "him" ? "him" : null, yes = (is: boolean | undefined): true | undefined => (is === true ? true : undefined);
    return only<Out>({
      id: it.id, name: names(it.id), at: spotOf(v, it.cell), with: great !== null ? { who: great, ...(it.with == null ? {} : { part: partOfHer(g, it.with) }) } : it.on !== null && [...v.ships, ...v.foes].some((x) => x.id === it.on) ? { who: names(it.on) } : undefined,
      health: it.hull < it.of || it.of > 1 ? { now: it.hull, most: it.of } : undefined, fuel: it.fuel ?? undefined, goes: mine ? it.move : undefined, sent: yes(mine && it.sent), done: yes(it.done), twice: yes(it.twice), held: it.held > 0 ? { in: 0 } : it.hook === true ? { in: 1 } : undefined,
      inRubble: yes(it.cover), does: it.does === "" ? undefined : it.does, ends: it.ends === null ? undefined : (GOES[it.ends] ?? `gone when the turn ends (${it.ends})`), then: it.ends !== null || then === undefined ? undefined : spotOf(v, then.at),
    });
  }));
}
function looseOf({ g, t: { f, v, q, names } }: Reckoned): readonly Loose[] | undefined {
  return some(v.small.filter((x) => x.ship !== true && !v.ships.some((y) => y.id === x.id)).map((p) => {
    const lost = q.gone.some((x) => x.id === p.id) && (p.run ?? []).every((r) => r.meets === null), runs = p.kind !== "mine";
    return only<Loose>({ id: p.id, name: names(p.id), hers: p.mine ? true : undefined, at: spotOf(v, p.at), heading: lost || runs ? heading(v, p.face) : undefined, way: runs && !lost ? wayOf(v, names, p) : undefined, hits: p.hull > 1 && runs ? p.hull : undefined, turns: p.kind === "torpedo" ? f.torps?.find((x) => `s${x.id}` === p.id)?.turns || undefined : undefined, lost: lost ? true : undefined, rules: p.card === undefined ? rulesOf(g, p.kind) : undefined });
  }));
}

/** "2 short" as the page has it beside a bar: so much more, and something would come of it. */
const shortBy = (g: Ship, m: Mark): number | undefined => { const n = /^(-?\d+) short$/.exec(g.amount(m))?.[1]; return n === undefined ? undefined : Number(n); };
function endNow({ g, t: { f, v, q, F, names } }: Reckoned): EndNow {
  const turn = F.turns[0]!, { me, him } = turn.after, over = (turn.over ?? undefined) as EndNow["over"];
  const blow = (m: Mark): Blow => {
    const b = g.boxOf(F, m, g.words, g.fight.gripped), great = m.to === "me" || m.to === "him", short = shortBy(g, m);
    return only<Blow>({ who: m.to === "me" ? "her" : m.to === "him" ? "him" : names(m.to), part: great ? partOfHer(g, m.place) : undefined, damage: short === undefined && m.n > 0 ? m.n : undefined, short, by: b.lines, stops: b.stops === "" ? undefined : b.stops, lost: some(m.lost.map((id) => cardName(g, id))) });
  };
  // The page says this only of ships of hers: "he crushes it".
  const by = (id: string, mine: boolean): string | undefined => { const how = g.lostBy(F, id, g.words); return how === null ? undefined : mine ? how : how.replace("he crushes it", "she crushes it"); };
  return only<EndNow>({
    over, saves: over === "lost" ? g.fight.saves(f).length > 0 : undefined, health: { now: Math.max(0, me.hull), most: v.me.hullMax }, foes: v.him === null || him == null ? undefined : [{ id: "him", name: v.him.name, hull: Math.max(0, him.hull) }],
    blows: some(g.taken(F).marks.map(blow)), gone: some(q.gone.filter((x) => x.id !== "me" && x.id !== "him").map((x) => only<NonNullable<EndNow["gone"]>[number]>({ name: names(x.id), hers: x.mine ? true : undefined, by: by(x.id, x.mine) }))),
    leaves: some(q.leaves.map(names)),
  });
}
function afterOf({ g, t: { f, v, q, names } }: Reckoned): After {
  // Whoever he could still lay is not on the board, and has an id that nobody knows.
  const laid = g.fight.loomed(f)?.laid?.cards ?? [], who = (id: string): string => (/^[sf]\d+$/.test(id) && names(id) === id ? (laid.length === 0 ? "a card he may hold" : `${list(laid.map((c) => cardName(g, c)))} if he holds it`) : names(id)), least = (n: number): number | undefined => (n > 0 ? n : undefined);
  return only<After>({
    damage: q.top.to, searched: v.him === null ? undefined : true, least: least(q.top.from), dies: q.top.lost ? true : undefined, at: some(q.next.map((x) => only<NonNullable<After["at"]>[number]>({ part: partOfHer(g, x.part), damage: x.to, least: least(x.from), by: some([...new Set(x.by.map(who))]) }))),
    turns: some(q.swings.map((x) => ({ to: swing(x.by), damage: x.n }))), lost: some(q.doomed.map((x) => (x.bay === null ? { name: names(x.id), ...(x.mine ? { hers: true as const } : {}) } : { bay: bayName(g, x.bay) }))), then: some(q.after.map((x) => ({ part: partOfHer(g, x.part), damage: x.n }))),
  });
}

/** Every card that is named here, once: her hand, whoever is out, what lies in the bays, and `more`. */
function namedOf(g: Ship, v: Seen, more: readonly string[]): readonly ShipCard[] {
  const bays = [...v.me.bays, ...(v.me.tube ? [v.me.tube] : []), ...(v.him?.bays ?? []), ...(v.him?.tube ? [v.him.tube] : [])], hand = new Set(v.hand.map((c) => c.id));
  return [...new Set([...v.ships.map((q) => q.card), ...v.small.map((q) => q.card ?? ""), ...bays.flatMap((b) => [b.id ?? "", b.empty ?? ""]), ...more])].filter((id) => g.words.cards[id] !== undefined && !hand.has(id)).map((id) => cardOf(g, id));
}

export type FightNow = { readonly at: ShipFight; readonly named: readonly ShipCard[]; /** What each listed order comes to, by its key. */ readonly comes: ReadonlyMap<string, Pick<ShipAct, "comes" | "lies">> };
export function fightOf(g: Ship, s: Run, f: Fight, offers: readonly Choice[], all: boolean): FightNow {
  const base = turnOf(g, f, false);
  let kept: Turn | null = null;
  const fired = (): Turn => (kept ??= withFire(g, base)), t = turnOf(g, f, true), r = { g, t, fired }, { v, F, names } = t, { him } = v, captain = captainOf(r, s, all), pile = (ids: readonly string[]) => ({ n: ids.length, ...(ids.length === 0 ? {} : { cards: ids.map((id) => ({ name: cardName(g, id) })) }) });
  const threats = g.fight.stops(f).filter((x) => x.hurts > 0).map((x) => { const less = x.by.map((b) => b.keys.map((k) => offers.find((o) => o.key === k)?.id)).filter((ids): ids is string[] => ids.every((id) => id !== undefined)), each = [...new Map(less.map((ids) => [ids.join(" "), ids])).values()]; return { name: names(x.id), damage: x.hurts, ...(each.length === 0 ? {} : { less: each }) }; });
  const drifts = v.drift === null ? null : heading(v, WAYS.findIndex((d) => String(d) === String(v.drift))), hers = outOf(r, true), his = outOf(r, false), marked = new Map(g.fight.worth(f).map((w) => [w.key, w.why]));
  const at = only<ShipFight>({
    place: "fight", name: s.fighting === null ? "" : him === null ? `${g.fight.ROAD.trades[g.run.stopAt(s).trade ?? 0]} of theirs` : him.name, turn: v.turn, lasts: g.words.turns(v),
    you: only<Her>({ ...greatOf(r, v.me, v.out, true), energy: { now: v.crew[0], turn: v.crew[1] }, noFire: v.me.silent || undefined }), foes: [...(captain === null ? [] : [captain]), ...smallOf(r)],
    ships: hers === undefined && his === undefined ? undefined : { ...(hers === undefined ? {} : { hers }), ...(his === undefined ? {} : { his }) }, loose: looseOf(r),
    shots: some(v.falls.map((x) => ({ ...(x.by === undefined ? {} : { by: names(x.by) }), in: x.in - 1, damage: x.n, cells: spots(v, x.cells) }))),
    later: some(v.comes.map((x) => only<NonNullable<ShipFight["later"]>[number]>({ name: g.called(x.kind, g.words), size: x.size, in: x.in - 1, cells: spots(v, x.cells), rules: rulesOf(g, x.kind) }))),
    rubble: v.rubble.length === 0 ? undefined : { cells: spots(v, v.rubble), says: [...g.words.rubble.text, ...(drifts === null ? [] : [g.words.rubble.drifts])].join(" "), ...(drifts === null ? {} : { goes: drifts }) },
    mass: v.mass === null ? undefined : { name: g.words.mass.name, says: g.words.mass.text.join(" "), at: spotOf(v, v.mass.at), cells: spots(v, v.mass.cells), reach: Math.max(...v.mass.pulls.map((c) => Math.max(Math.abs(c[0] - v.mass!.at[0]), Math.abs(c[1] - v.mass!.at[1])))) },
    piles: { draw: { ...pile(v.piles.of.draw), hidden: v.piles.of.draw.length }, discard: pile(v.piles.of.spent), gone: pile(v.gone) },
    endNow: endNow(r), after: F.turns[0]!.over === null ? afterOf(r) : undefined, threats: some(threats),
    hand: v.hand.map((c): HandCard => { const card = cardOf(g, c.id); return { id: c.uid, ...card, cost: c.cost, ...(card.cost === c.cost ? {} : { costs: Number(card.cost) }) }; }),
  });
  // A captain's whole deck is told on the first turn, and so is what its cards do.
  return { at, named: namedOf(g, v, all ? [...(him?.deck ?? []), ...s.deck] : v.turn === 1 ? (him?.deck ?? []) : []), comes: new Map(offers.filter((o) => o.listed && o.key !== "undo").map((o) => [o.key, comesOf(g, base, fired, o, marked)])) };
}

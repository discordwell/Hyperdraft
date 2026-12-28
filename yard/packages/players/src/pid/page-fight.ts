// A fight as the page holds it (page.ts `PidFight`), and what each key and pull would do in it (`Tried`). The sentences are the game's own
// (fight/means.ts, content/words.ts); where its page has a drawing or a ghost, a number says what that shows. It is made from the fight as
// the page has it (game.ts `fightOf`): the order of the pile is not in it, nor what is thrown for.

import { only, some } from "../../../protocol/src/only.ts";
import { big } from "../hold/say.ts";
import type { Body as Someone, End as Side, Ev, Fight, Pid, Shown, Stuck, Weigh } from "./game.ts";
import { goHome, namesOver, newCrate, wayOf } from "./happened.ts";
import type { Bears, Becomes, Behind, Blocked, Body, Corner, Cost, EndNow, HandKey, It, Key, Lift, PidFight, Then, Tried, TurnEnds, Turns, Where } from "./page.ts";
import { endName, fullName, handNames, nameOf } from "./words.ts";

const ENDS: readonly Side[] = [0, 1];
const both = <T>(f: (e: Side) => T): readonly [T, T] => [f(0), f(1)];
const it = (p: Pid, w: Pick<Someone, "uid" | "id">): It => ({ id: w.uid, name: nameOf(p, w) });
export const costOf = (cost: readonly [number, number] | null): Cost | undefined => (cost === null ? undefined : { his: cost[0], hers: cost[1] });

/** What a page of the game's book says; with `all` the questions too that it answers, each of which has a line at its end. */
export const bookPage = (p: Pid, id: string, all: boolean): readonly string[] => { const page = p.pages.find((x) => x.id === id)!, lines = page.text.split("\n"); return all ? lines : lines.slice(0, lines.length - (page.questions?.length ?? 0)); };

// ---------------------------------------------------------------------------
// Who is here

const whereIs = (w: Someone): Where => (w.inside !== undefined ? { inside: true } : w.place >= 0 ? { seat: w.place + 1 } : { floor: endName(w.side) });
/** Where he is then, if that is somewhere else. */
const goesTo = (w: Someone, then: Someone): Where | undefined => ((at) => (JSON.stringify(at) === JSON.stringify(whereIs(w)) ? undefined : at))(whereIs(then));

function bodyOf(p: Pid, f: Fight, w: Someone): Body {
  const { thing, way } = p.foes.KINDS[w.id]!, grip = p.beam.gripOf(f, w), is = { ...it(p, w), at: whereIs(w) };
  if (thing === true) return { ...is, weight: w.weight, slides: { from: 1 } };
  const sign = p.means.meansOf(f, w.uid), inside = w.inside !== undefined;
  // Who lies on the middle seat has a sign and does nothing, and so has who sits in the piano, but for the turn in which he climbs out.
  const rests = sign === null || sign.glyph === "sleeps" || (inside && sign.ends === undefined);
  return only<Body>({
    ...is, kind: fullName(p, w.id), want: w.want, weight: inside ? undefined : w.weight,
    slides: inside ? undefined : grip > 1 && p.beam.letGo(f, w) ? { from: 1, now: true } : way === "rope" ? { from: grip, to: p.beam.CLINGS } : { from: grip },
    move: { is: rests ? "none" : "meant", says: p.means.willOf(f, w.uid) },
  });
}
/** Those on the floor stand in the fight's own order, and the first of them is hit by whoever falls off (fight/moves.ts `spotOf`, fight/beam.ts `under`). */
const inOrder = (f: Fight): readonly Someone[] => [
  ...f.who.filter((w) => w.place >= 0).sort((a, b) => a.place - b.place), ...ENDS.flatMap((e) => f.who.filter((w) => w.place < 0 && w.inside === undefined && w.side === e)), ...f.who.filter((w) => w.inside !== undefined),
];
/** Whoever has somebody before him who does not slide stays too, as the sign between the two says before anything is thrown (fight/board.tsx `stuck`). */
const blockedIn = (p: Pid, f: Fight, stuck: readonly Stuck[]): readonly Blocked[] => stuck.map(({ uid, by }) => ((w) => ({ ...it(p, w), end: endName(by.place < w.place ? 0 : 1), by: it(p, by) }))(f.who.find((x) => x.uid === uid)!));

function behindOf(p: Pid, f: Fight): Behind | undefined {
  // Each of them has his number and his end on the page while somebody who goes home takes others with him (fight/doors.tsx `follows`).
  const [one, ...rest] = f.waits, told = f.stay["third"]! + f.stay["half"]! > 0;
  return one === undefined ? undefined : only<Behind>({ name: fullName(p, one.id), want: one.want, end: endName(one.side), now: p.beam.comesNow(f) ? true : undefined, after: some(rest.map((w) => ({ name: fullName(p, w.id), ...(told ? { want: w.want, end: endName(w.side) } : { hidden: true as const }) }))), says: p.behind.saysOf(f).line });
}

/** The lift's sign, by either of its ways (fight/lift.tsx `useLiftTip`, `useCageTip`), and how much heavier the piano is by it (`Ridden`). `rides`: how many there will have been as the turn ends.
 * That whoever gets out does not weigh yet the page shows by the pale one at her end, whom the squares under it leave out. */
function liftOf(p: Pid, f: Fight, rides: number): Lift | undefined {
  const { foes, beam } = p, every = foes.everySo(beam.risesOf(f));
  if (f.cage !== undefined) {
    const { squares } = foes.CAGE, now = beam.stopAt(f), next = beam.comesOut(f), each = beam.heavierBy(f), is = f.cage.n, more = rides > is ? rides * each : undefined;
    return only<Extract<Lift, { is: "cage" }>>({
      is: "cage", lit: f.cage.lit, squares, hangs: { now, then: beam.stopAt(f, 1) }, heavier: { each, now: is * each, ...(more === undefined ? {} : { then: more }) },
      says: `Pull her end down as far as it hangs, to rung ${beam.START - now} and no lower. The lift takes it up again, which costs her nothing, and each rung lights a square. But each time the piano weighs ${each} more at each end, for the rest of the fight: ${is * each} more by now${more === undefined ? "" : `, and ${more} when this turn ends`}. ${squares - f.cage.lit} more squares, and it goes in: nothing else wins here. ${every} one more gets out. Whoever gets out stands on the floor at her end, and weighs from the end of the next turn on.`,
      out: next === null ? undefined : { name: fullName(p, next.id), in: next.in },
    });
  }
  if (f.lift === null) return undefined;
  const trips = foes.TRIPS.length - f.lift.gone, squares = beam.signOf(f);
  return f.lift.here
    ? { is: "here", lit: beam.lit(f), squares, trips, says: `Whoever falls off her end stands in it, and each weight lights a square. With just ${squares} in it, it goes down with them, and with one more it does not. ${trips} more ${trips === 1 ? "trip" : "trips"}, and it is won: nothing else wins here. ${every} one more comes up in it: he stands in it as the next turn begins, and weighs on her end from the end of that turn on.` }
    : { is: "away", trips, says: `The lift is away. It is back when this turn ends, with others in it, who get on at once. ${trips === 1 ? "Once more, and it stays down" : `${trips} trips, and it stays down`}.` };
}

/** The corner's sign and the mark at each ladder (fight/board.tsx `Bits`, `ToMark`). */
function cornerOf(p: Pid, f: Fight): Corner | undefined {
  if (f.corner === undefined) return undefined;
  const { mark } = p.foes.CORNER, bits = p.beam.bitsOf(f), round = f.corner.n;
  return only<Corner>({
    round, bits, mark, been: some(ENDS.filter((e) => f.corner!.been[e]).map(endName)),
    says: `The stairs are too narrow to turn, and one end lies on the next flight. Each time both ends have been down at their marks, at rung ${mark} or lower, in one turn or in several, it comes round a bit, and then the other end lies higher. After ${bits - round} more it is round, and the fight is won. It is won too when all of them have gone home.`,
  });
}
/** What the marks and the squares there show beforehand: `then`, each of the fights that come of it. */
function turnsIn(p: Pid, f: Fight, ...then: readonly Fight[]): Turns | undefined {
  if (f.corner === undefined) return undefined;
  const { n, been } = f.corner, round = Math.max(...then.map((x) => x.corner!.n)), more = ENDS.filter((e) => !been[e] && then.some((x) => x.corner!.been[e])).map(endName);
  return round > n ? { round, bits: p.beam.bitsOf(f) } : more.length > 0 ? { been: more } : undefined;
}

// ---------------------------------------------------------------------------
// The turn's end

type Ending = { readonly weigh: Weigh | null; readonly end: Fight; readonly is: TurnEnds };
/** What the turn's end would do as it stands: the page draws all who are there then (fight/board.tsx `Pale`), so who comes through a door or with the lift this turn is no secret. */
export function endingOf(p: Pid, f: Fight): Ending {
  const log: Shown[] = [], end = structuredClone(f);
  p.beam.turnOver(end, log);
  const over = end.down !== null ? "lost" : p.beam.over(end) === "won" ? "won" : undefined;
  return { weigh: log.map((m) => m.ev).find((ev): ev is Weigh => ev?.t === "weigh") ?? null, end, is: { breaks: p.beam.health(f) - p.beam.health(end), ...(over === undefined ? {} : { over }) } };
}
/** What the scale under an end says (fight/board.tsx `Scale`). */
function bearsOf(p: Pid, f: Fight, e: Side, weigh: Weigh, end: Fight): Bears {
  const heavy = weigh.heavy[e], lifting = weigh.up[e], carries = weigh.held[e], rests = weigh.rests === e, owes = end.owe[e], ride = ((end.cage?.n ?? 0) - (f.cage?.n ?? 0)) * p.beam.heavierBy(f);
  return only<Bears>({
    weighs: heavy - lifting, piano: rests ? undefined : p.beam.own(f) + ride, ride: rests || ride <= 0 ? undefined : ride, lifting: lifting > 0 ? lifting : undefined, carries, rests: rests ? true : undefined,
    breaks: heavy > carries ? p.beam.breaksOf(f, heavy - carries) : undefined, next: owes === 0 ? undefined : Math.max(0, f.rules[e === 0 ? "his" : "hers"]! - owes),
  });
}
function endNowOf(p: Pid, f: Fight, { weigh, end, is }: Ending): EndNow {
  const who = is.over !== undefined ? [] : f.who.flatMap((w): readonly Then[] => {
    const x = end.who.find((o) => o.uid === w.uid);
    if (x === undefined) return [{ ...it(p, w), home: true }];
    const want = x.want === w.want ? undefined : { now: w.want, then: x.want }, at = goesTo(w, x);
    return want === undefined && at === undefined ? [] : [only<Then>({ ...it(p, w), want, at })];
  });
  return only<EndNow>({ ...is, who: some(who), comes: some(end.who.filter((x) => f.who.every((w) => w.uid !== x.uid)).map((x) => ({ ...it(p, x), at: whereIs(x) }))), corner: turnsIn(p, f, end), ends: weigh === null ? undefined : both((e) => bearsOf(p, f, e, weigh, end)) });
}

// ---------------------------------------------------------------------------

function handOf(p: Pid, f: Fight): readonly HandKey[] {
  const names = handNames(p, f);
  return p.client.pitched(f, f.hand).map((uid) => {
    const { id, level } = p.door.cardOf(f, uid), { name, first } = names(uid);
    return only<HandKey>({ id: uid, name, cost: costOf(p.door.costNow(f, uid)), says: p.words.words.card(id, level).text, now: p.door.nowOf(f, uid)?.says, cannot: p.door.whyNot(f, uid) ?? undefined, like: first === uid ? undefined : first });
  });
}
/** A pile by the names of its keys, sorted: how it lies is nobody's to know, and how a pile has come together says nothing. */
const pileOf = (p: Pid, f: Fight, uids: readonly string[]): readonly Pick<Key, "name">[] => uids.map((uid) => ((c) => p.client.cardName(c.id, c.level))(p.door.cardOf(f, uid))).sort().map((name) => ({ name }));

/** Who somebody is stands in the box one comes to by pressing on him, and what the lift is in that of the lift. */
function kindsIn(p: Pid, f: Fight, all: boolean): PidFight["kinds"] {
  const met = [...new Set([...(f.cage !== undefined ? ["cage"] : f.lift !== null ? ["lift"] : []), ...[...f.who, ...f.waits].map((w) => w.id)])].filter((id) => p.foes.KINDS[id]!.thing !== true);
  // The first line of somebody's page has his numbers, which stand with him here.
  return met.map((id) => ({ name: big(fullName(p, id)), says: bookPage(p, `e:${id}`, all).slice(p.foes.KINDS[id]!.way === "lift" ? 0 : 1).join(" ") }));
}

export function fightPart(p: Pid, f: Fight, name: string, all: boolean): PidFight {
  const { TIRE, TOP } = p.beam, ending = endingOf(p, f), k = p.beam.slope(f), held = p.door.seatsHeld(f), tires = f.turn > 1 && (f.turn - 1) % TIRE === 0 ? "From this turn on" : f.turn % TIRE === 0 ? "From the next turn on" : null;
  return only<PidFight>({
    place: "fight", name, turn: f.turn, lift: liftOf(p, f, ending.end.cage?.n ?? 0), corner: cornerOf(p, f), foes: inOrder(f).map((w) => bodyOf(p, f, w)), behind: behindOf(p, f),
    onLid: some(f.lid.map((id) => p.words.words.name(id))), skateboard: f.skate === null ? undefined : { name: p.words.words.name("skate"), end: endName(f.skate) },
    marked: held.length === 0 ? undefined : { seats: held.map((n) => n + 1), ...(f.stay["seat"]! > 0 ? { says: "Every slide that begins there counts four times." } : {}) },
    blocked: some(blockedIn(p, f, p.outcomes.outcomesOf(f).blocked)),
    ends: both((e) => only<PidFight["ends"][number]>({ name: endName(e), rung: f.h[e], spends: { now: f.breath[e], turn: p.door.BREATH[e] }, free: f.just[e === 0 ? "full0" : "full1"] > 0 ? true : undefined, crate: f.prop[e] > 0 ? f.prop[e] : undefined })),
    ladder: TOP, slope: { n: Math.abs(k), ...(k === 0 ? {} : { down: endName(k > 0 ? 0 : 1) }) }, throws: f.tips,
    grows: tires === null ? undefined : `The piano grows heavier. ${tires} it weighs 1 more at each end. It does so every ${TIRE} turns: their arms tire.`,
    // Keep Playing has no sign of its own on the page: what it takes stands over each head there, with the turn's end.
    counts: some([...[...p.counts.countedIn(f), ...p.counts.heldIn(f)].map((c) => ({ name: c.title, says: c.line })), ...(f.stay["tune"]! > 0 ? [{ name: `${p.words.words.name("tune")} holds for this fight`, says: `When a turn ends there is music: everybody on the piano wants it ${f.stay["tune"]} less.` }] : [])]),
    // Once as the fight begins, and where everything is asked for.
    kinds: f.turn === 1 || all ? kindsIn(p, f, all) : undefined,
    hand: handOf(p, f), piles: { draw: { n: f.draw.length, hidden: f.draw.length, cards: pileOf(p, f, f.draw) }, discard: { n: f.gone.length, cards: pileOf(p, f, f.gone) } },
    endNow: endNowOf(p, f, ending),
  });
}

// ---------------------------------------------------------------------------
// Before it is done

/** What took it off whom, as the ghosts show it. */
function whyOf(p: Pid, f: Fight, now: Fight, events: readonly Shown[], name: (uid: string) => string): ReadonlyMap<string, readonly string[]> {
  const why = new Map<string, string[]>(), crate = newCrate(p, f, now) !== undefined;
  for (const { ev } of events) {
    if (ev === null || !("lost" in ev)) continue;
    const by = (uid: string, n: number): string => {
      if (ev.t === "slide") return uid === ev.uid ? wayOf(ev, uid) : `${n} by ${name(ev.uid)}`;
      if (ev.t === "strike") return `${n} by the hammer`;
      return ev.crash !== undefined ? `${n} by the crash` : ev.music === true ? `${n} by music` : ev.after !== undefined ? `${n} for who goes home` : crate ? `${n} beside the crate` : String(n);
    };
    for (const [uid, n] of Object.entries(ev.lost)) why.set(uid, [...(why.get(uid) ?? []), by(uid, n)]);
  }
  return why;
}

/** What one act of a fight would do, as the ghosts show it: to each of them, and what ending the turn right after it costs. `stuck`: who has somebody in his way already. */
export function triedOf(p: Pid, f: Fight, key: string, stuck: readonly Stuck[]): Tried {
  const { state: now, events } = p.door.door.step(f, p.door.door.read(f, key)!), name = namesOver(p, [f, now, ...events.map((m) => m.fight)]), its = (uid: string): It => ({ id: uid, name: name(uid) }), evs = events.map((m) => m.ev);
  const why = whyOf(p, f, now, events, name), fell = new Map(evs.flatMap((ev) => (ev?.t === "slide" && ev.off !== undefined ? [[ev.uid, ev.off] as const] : []))), hops = new Set(evs.flatMap((ev) => (ev?.t === "tip" ? (ev.hops ?? []) : [])));
  // A push at one who has somebody right before him sends that one.
  const does = p.door.readKey(key), aim = does !== null && "uid" in does ? f.who.find((w) => w.uid === does.aim) : undefined, sent = evs.find((ev) => ev?.t === "slide"), pull = key.startsWith("lift:");
  // Whoever goes down in the lift is home, whatever he still wants, and so is everybody once the lift is beaten.
  const rode = evs.flatMap((ev) => (ev?.t === "lift" && ev.does === "goes" ? ev.uids : [])), last = evs.find((ev): ev is Extract<Ev, { t: "go" }> => ev?.t === "go" && ev.last === true && (f.cage !== undefined || f.lift !== null || p.beam.isRound(now)));
  const woken = new Map(evs.flatMap((ev) => (ev?.t === "wakes" ? Object.entries(ev.more) : [])));
  const becomes = (w: Someone): readonly Becomes[] => {
    const x = now.who.find((o) => o.uid === w.uid), off = fell.get(w.uid), thing = p.beam.isThing(w), left = x?.want ?? 0;
    if (x === undefined && (thing || rode.includes(w.uid) || last?.uids.includes(w.uid) === true)) return [];
    const to: Becomes["to"] = x === undefined ? { home: true } : x.inside !== undefined && w.inside === undefined ? { inside: true } : x.place === w.place && off === undefined ? undefined : x.place >= 0 ? { seat: x.place + 1 } : { off: endName(off ?? x.side) };
    const want = thing || left === w.want ? undefined : only<NonNullable<Becomes["want"]>>({ now: w.want, then: left, by: why.get(w.uid) });
    return to !== undefined || want !== undefined || woken.has(w.uid) ? [only<Becomes>({ ...it(p, w), want, to, wakes: woken.get(w.uid), jumps: undefined })] : hops.has(w.uid) ? [{ ...it(p, w), jumps: true }] : [];
  };
  const lit = f.lift?.here === true && p.beam.lit(now) !== p.beam.lit(f) ? { lit: p.beam.lit(now), squares: p.beam.signOf(now) } : undefined, won = p.beam.over(now) === "won", then = won ? null : endingOf(p, now), squares = then?.end.cage?.lit;
  return only<Tried>({
    drops: evs.some((ev) => ev?.t === "cake") ? p.words.words.name("cake") : undefined,
    handsOn: aim !== undefined && aim.place >= 0 && sent?.t === "slide" && sent.uid !== aim.uid ? { from: its(aim.uid), to: its(sent.uid) } : undefined,
    off: some(ENDS.flatMap((e) => f.who.filter((w) => p.beam.isThing(w) && now.who.every((x) => x.uid !== w.uid) && (fell.get(w.uid) ?? w.side) === e).map((w) => ({ ...its(w.uid), end: endName(e) })))),
    who: some(f.who.flatMap(becomes)), comes: some(now.who.filter((x) => f.who.every((w) => w.uid !== x.uid)).map((x) => ({ ...its(x.uid), at: whereIs(x) }))),
    behind: some(now.waits.flatMap((x, i) => { const n = f.waits[i]?.want; return n === undefined || n === x.want ? [] : [{ name: fullName(p, x.id), want: { now: n, then: x.want } }]; })),
    stays: pull ? some(p.outcomes.stuckIn(f, now).map(({ uid, by }) => ({ ...its(uid), by: its(by.uid) }))) : undefined, free: pull && now.tips === f.tips ? true : undefined,
    blocked: pull || p.beam.over(now) !== null ? undefined : some(blockedIn(p, now, p.outcomes.outcomesOf(now).blocked.filter((x) => stuck.every((o) => o.uid !== x.uid || o.by.uid !== x.by.uid)))),
    lift: rode.length > 0 ? { takes: rode.map(its) } : lit, breaks: p.beam.health(now) < p.beam.health(f) ? p.beam.health(f) - p.beam.health(now) : undefined, home: last === undefined ? undefined : goHome(p, now, last, name), wins: won ? true : undefined,
    squares: squares !== undefined && squares > f.cage!.lit ? squares : undefined, corner: last !== undefined ? undefined : turnsIn(p, f, now, ...(then === null ? [] : [then.end])), ends: then?.is,
  });
}

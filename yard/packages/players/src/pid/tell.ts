// The screen in words, out of a page and nothing else: what the page's type (page.ts) does not hold cannot be told here.

import type { Thing } from "../../../protocol/src/page.ts";
import { big, counted, list, s } from "../hold/say.ts";
import type { Bears, Becomes, Blocked, Body, Building, Cost, EndName, EndNow, HandKey, It, Key, Offer, PidAct, PidFight, PidPage, PidPlace, Then, TurnEnds, Tried, Turns, Where } from "./page.ts";

const of = <T>(xs: readonly T[] | undefined): readonly T[] => xs ?? [];
const names = (xs: readonly { readonly name: string }[]): string[] => xs.map((x) => x.name);
const line = (...parts: readonly (string | undefined)[]): string => parts.filter((x) => x !== undefined && x !== "").join(" ");
const ENDS: readonly EndName[] = ["his end", "her end"];

const costWords = (cost: Cost | undefined): string => (cost === undefined ? "can't be played" : cost.his + cost.hers === 0 ? "free" : [...(cost.his === 0 ? [] : [`${cost.his} of his`]), ...(cost.hers === 0 ? [] : [`${cost.hers} of hers`])].join(" and "));
const keyLine = (k: Key): string => line(`${k.name} (${costWords(k.cost)}):`, k.says, k.comes === undefined ? "" : `With your deck that is ${k.comes}.`, k.better === undefined ? "" : `[Tuned (${costWords(k.better.cost)}): ${k.better.says}]`);
const thingLine = ({ name, says }: Thing): string => `${name}: ${says}`;
/** Keys that are the same in all on one line. */
const once = <K extends Key>(keys: readonly K[], tell: (k: K) => string): string[] => keys.filter((k) => k.like === undefined).map((k) => { const n = 1 + keys.filter((x) => x.like === k.id).length; return `  ${n > 1 ? `${n} x ` : ""}${tell(k)}`; });

// ---------------------------------------------------------------------------
// The rules. Their first pages are named after what they tell of; the words come after them.

const PAGES = ["A fight", "A key", "Undo", "The afternoon"];
function rules(page: PidPage): string[] {
  const words = of(page.words), named = (is: boolean): string[] => words.filter((w) => w.name !== undefined && !PAGES.includes(w.name) === is).map((w) => `${is ? "  " : ""}${w.name}:${w.name === "A fight" || w.name === "The afternoon" ? "\n" : " "}${w.says}`);
  return [...words.filter((w) => w.name === undefined).map((w) => w.says), "", ...named(false), "", "Words:", ...named(true)];
}

// ---------------------------------------------------------------------------
// A fight

function bodyLine(b: Body): string {
  if (b.kind === undefined) return `${b.name}: weighs ${b.weight}, slides at any slope.`;
  const { slides } = b, how = slides === undefined ? "" : slides.now === true ? "at any slope now" : slides.to !== undefined ? `where it slopes ${slides.from} to ${slides.to}` : `from a slope of ${slides.from} on`;
  return line(`${b.kind} ${b.name.split(" ").at(-1)!}: wants it ${b.want}.`, slides === undefined ? "" : `Weighs ${b.weight} and slides ${how}.`, b.move?.says);
}
const inTheWay = (x: Blocked): string => `${x.name} would not slide to ${x.end}, however low it is pulled: ${x.by.name} is in the way`;

function lift(x: NonNullable<PidFight["lift"]>): string[] {
  if (x.is === "away") return [x.says];
  if (x.is === "here") return [`The lift stands at her end: ${x.lit} of ${x.squares} squares lit, ${s(x.trips, "trip")} left.`, `  ${x.says}`];
  return [`The cage: ${x.lit} of ${x.squares} squares lit. It hangs ${s(x.hangs.now, "rung")} down, and ${x.hangs.then} next turn.`, `  ${x.says}`, ...(x.out === undefined ? [] : [`  Next out of it: ${x.out.name}, ${x.out.in === 1 ? "as this turn ends" : `in ${x.out.in} turns`}.`])];
}

const corner = (x: NonNullable<PidFight["corner"]>): string[] => [`The corner: ${x.round} of ${x.bits} bits round. ${x.been === undefined ? "Neither end has been at its mark yet" : `${big(x.been[0]!)} has been at its mark`}.`, `  ${x.says}`];
const turns = (x: Turns): string => ("round" in x ? (x.round < x.bits ? `it comes round a bit, ${x.round} of ${x.bits} then` : "it is round the corner then") : `${list(x.been)} will have been at its mark`);

function board(f: PidFight): string[] {
  const { slope: k, ends: [his, hers] } = f, seated = f.foes.flatMap((b) => ("seat" in b.at ? [{ ...b, n: b.at.seat }] : [])), below = (e: EndName): Body[] => f.foes.filter((b) => "floor" in b.at && b.at.floor === e);
  const seats = Array.from({ length: 9 }, (_, i) => `${i + 1} ${((b) => (b === undefined ? "-" : `${b.name} (weighs ${b.weight})`))(seated.find((b) => b.n === i + 1))}`);
  return [
    `The lid, from his end to hers: ${seats.join(" | ")}`,
    ...seated.map((b) => `  seat ${b.n}: ${bodyLine(b)}`),
    ...ENDS.flatMap((e) => below(e).map((b, i, all) => `  on the floor at ${e}${all.length === 1 ? "" : i === 0 ? ", nearest to it, so whoever falls off there falls on this one" : `, behind ${all[i - 1]!.name}`}: ${bodyLine(b)}`)),
    ...f.foes.filter((b) => "inside" in b.at).map((b) => `  in the piano: ${bodyLine(b)}`),
    ...(f.onLid === undefined ? [] : [`  In the middle of the lid, behind everybody: ${list(f.onLid)}.`]),
    ...(f.skateboard === undefined ? [] : [`  The ${f.skateboard.name} lies at ${f.skateboard.end}.`]),
    ...(f.marked === undefined ? [] : [`  Marked on the lid: ${f.marked.seats.length === 1 ? "seat" : "seats"} ${list(f.marked.seats.map(String))}.${f.marked.says === undefined ? "" : ` ${f.marked.says}`}`]),
    ...of(f.blocked).map((x) => `  ${big(inTheWay(x))}.`),
    `His end hangs at rung ${his.rung} of ${f.ladder}, hers at rung ${hers.rung}: ${k.down === undefined ? "level" : `slope ${k.n}, down to ${k.down}`}. ${f.throws === 0 ? "This turn's throw is made: neither end can be pulled any more." : `${s(f.throws, "throw")} left this turn.`}`,
    ...f.ends.flatMap((e) => (e.free === true ? [`${big(e.name)} is taken up again for nothing this turn, however low it hangs.`] : [])),
    ...f.ends.flatMap((e) => (e.crate === undefined ? [] : [`A crate under ${e.name} carries ${e.crate} there.`])),
  ];
}

function hand(f: PidFight): string[] {
  const [his, hers] = f.ends, pile = (cards: readonly { readonly name: string }[]): string => (cards.length === 0 ? "empty" : counted(names(cards)));
  return [
    `Your hand. The black keys on a key are what it costs. He can spend ${his.spends.now} more this turn, she ${hers.spends.now} (${his.spends.turn} and ${hers.spends.turn} each turn; what is not spent is gone).`,
    // One that can never be played says so in place of its cost.
    ...once<HandKey>(f.hand, (k) => line(`${k.name} (${costWords(k.cost)}):`, k.says, k.now, k.cannot === undefined || k.cost === undefined ? "" : `Not now: ${k.cannot}`)),
    `Draw pile, in no order: ${pile(f.piles.draw.cards)}. Discard pile: ${pile(f.piles.discard.cards)}.`,
  ];
}

const turnEnds = ({ breaks, over }: TurnEnds): string => (over === "lost" ? "the last rung breaks and the run is lost" : `${over === "won" ? "the fight is won, and " : ""}${breaks === 0 ? "no rung breaks" : breaks === 1 ? "1 rung breaks" : `${breaks} rungs break`}`);
/** What the scale under an end says. */
function bears(b: Bears, e: EndName): string {
  const who = e === "his end" ? "He" : "She", over = b.weighs + (b.lifting ?? 0) - b.carries, n = b.breaks ?? 0;
  return line(
    `  ${big(e)}:`, b.rests === true ? "it stands on the floor, which carries it, with everybody there." : "",
    `${b.weighs} will weigh on it${b.piano === undefined ? "" : `, ${b.piano} of it the piano${b.ride === undefined ? "" : `, which is ${b.ride} heavier by then for this ride`}`}${b.lifting === undefined ? "" : `, and ${b.lifting} more to take it up again, 1 for each rung it hangs low`}. ${who} can carry ${b.carries}.`,
    b.breaks === undefined ? "" : `That is ${over} too much, and ${n === 0 ? "this turn no rung breaks" : n === 1 ? "a rung breaks" : `${n} rungs break`}.`, b.next === undefined ? "" : `Next turn ${who.toLowerCase()} can carry ${b.next}.`,
  );
}
/** What becomes of one who is here: "the boy B is at seat 8 and wants it 71 then, 3 less". */
function becomes(w: Then): string {
  if ("home" in w) return `${w.name} goes home`;
  const { at, want } = w, is = [...(at === undefined ? [] : [`is ${whereAt(at)}`]), ...(want === undefined ? [] : [`wants it ${want.then}`])];
  return `${w.name} ${is.join(" and ")} then${want === undefined ? "" : `, ${Math.abs(want.then - want.now)} ${want.then > want.now ? "more" : "less"}`}`;
}
function endNow(e: EndNow, rungs: number): string[] {
  const others = [...of(e.who).map(becomes), ...of(e.comes).map((x) => `${x.name} comes, ${whereAt(x.at)}`)];
  return [`If you end the turn now: ${turnEnds(e)}${e.over === "lost" || e.breaks === 0 ? "" : `, ${rungs} to ${rungs - e.breaks}`}.${others.length === 0 ? "" : ` ${big(others.join("; "))}.`}${e.corner === undefined ? "" : ` ${big(turns(e.corner))}.`}`, ...(e.ends === undefined ? [] : e.ends.map((b, i) => bears(b, ENDS[i]!)))];
}

const fight = (f: PidFight, rungs: number): string[] => [
  `A fight: ${f.name}. Turn ${f.turn}.`, "",
  ...(f.lift === undefined ? [] : lift(f.lift)), ...(f.corner === undefined ? [] : corner(f.corner)), ...board(f),
  ...(f.behind === undefined ? [] : [line(`Behind the doors: ${f.behind.name}, wants it ${f.behind.want}. ${f.behind.says}`, ...of(f.behind.after).map((w) => ("hidden" in w ? "" : `${big(w.name)} wants it ${w.want} and gets on at ${w.end}.`)))]),
  ...(f.grows === undefined ? [] : [f.grows]), ...of(f.counts).map((c) => `${c.name}. ${c.says}`),
  ...(f.kinds === undefined ? [] : ["", "Who they are:", ...f.kinds.map((k) => `  ${thingLine(k)}`)]),
  "", ...hand(f), "", ...endNow(f.endNow, rungs),
];

const whereAt = (at: Where): string => ("seat" in at ? `at seat ${at.seat}` : "floor" in at ? `on the floor at ${at.floor}` : "in the piano");
const toWhere = (to: NonNullable<Becomes["to"]>): string => ("seat" in to ? `to seat ${to.seat}` : "off" in to ? `off ${to.off}` : "home" in to ? "goes home" : "into the piano");
/** What an act would do: to each of them, and then, after the bar, what ending the turn right after it costs. */
function tried(t: Tried): string {
  const its = (xs: readonly It[]): string => list(names(xs)), off = (e: EndName): It[] => of(t.off).filter((x) => x.end === e);
  const out = [
    ...(t.drops === undefined ? [] : [`${t.drops} slides off`]), ...(t.handsOn === undefined ? [] : [`${t.handsOn.from.name} hands it on to ${t.handsOn.to.name}`]),
    ...ENDS.flatMap((e) => (off(e).length === 0 ? [] : [`${its(off(e))} off ${e}`])),
    ...of(t.who).map((w) => (w.jumps === true ? `${w.name} jumps and stays` : `${w.name} ${[...(w.want === undefined ? [] : [`${w.want.now} to ${w.want.then}${w.want.by === undefined ? "" : ` (${w.want.by.join(" + ")})`}`]), ...(w.to === undefined ? [] : [toWhere(w.to)]), ...(w.wakes === undefined ? [] : [w.wakes > 0 ? `wakes, and wants it ${w.wakes} more for that` : "wakes"])].join(", ")}`)),
    ...of(t.comes).map((x) => `${x.name} comes, ${whereAt(x.at)}`), ...of(t.behind).map((x) => `${x.name} behind the door ${x.want.now} to ${x.want.then}`),
    ...of(t.stays).map((x) => `${x.name} stays, ${x.by.name} is in the way`), ...(t.free === true ? ["nobody slides, so it is no throw yet"] : []), ...of(t.blocked).map(inTheWay),
    ...(t.lift === undefined ? [] : "takes" in t.lift ? [`the lift goes down with ${its(t.lift.takes)}`] : [`${t.lift.lit} in the lift, which takes ${t.lift.squares}`]),
    ...(t.breaks === undefined ? [] : [`${s(t.breaks, "rung")} of yours at once`]), ...(t.home === undefined ? [] : [t.home]), ...(t.wins === true ? ["the fight is won"] : []), ...(t.squares === undefined ? [] : [`${s(t.squares, "square")} lit once it is level again`]), ...(t.corner === undefined ? [] : [turns(t.corner)]),
  ].join("; ");
  return t.ends === undefined ? out : `${out} | ${turnEnds(t.ends)}`.trim();
}

// ---------------------------------------------------------------------------
// The other pages

/** From here up: each floor's doors, and to which of the next floor's each leads. */
const building = (m: Building): string[] => [
  "The building ahead, floor by floor. The arrow says to which doors of the next floor a door leads:",
  ...[...new Set(m.stops.map((x) => x.floor))].map((n) => `  Floor ${n}: ${m.stops.filter((x) => x.floor === n).map((x) => `${x.id} ${x.kind}${x.to === undefined ? "" : ` -> ${x.to.join(", ")}`}`).join("; ")}`),
  "What they are:", ...m.kinds.map((k) => line(`  ${k.name}:`, k.says, k.pays)),
];
const about = (o: Offer): string => ("card" in o ? keyLine(o.card) : "thing" in o ? thingLine(o.thing) : `${o.name}:`);
/** `minutes`: what is on offer is had for some of them, and what can't be done now is that there are too few. */
function offer(o: Offer, minutes: boolean): string {
  if (minutes) return `  ${about(o)} It takes ${s(o.price!, "minute")}${o.cannot === undefined ? "" : `, and ${o.cannot}`}${o.sale === true ? ", on sale" : ""}.`;
  return line(
    `  ${about(o)}`, o.costs, o.gains, ...of(o.named).map((x) => `(${"card" in x ? keyLine(x.card) : thingLine(x.thing)})`),
    o.times === undefined ? "" : `Up to ${o.times} times.`, o.cannot === undefined ? "" : `Not now: ${o.cannot}`,
  );
}
function place(at: Exclude<PidPlace, PidFight>, map: Building | undefined): string[] {
  switch (at.place) {
    case "map": return ["Choose the next door.", ...building(map!)];
    case "reward": return [line(at.choose, at.rule), ...at.offers.map((o) => offer(o, false))];
    case "work": return [`${at.choose}${at.left > 1 ? ` ${at.left} to pick.` : ""}`, ...once(at.cards, keyLine)];
    case "over": return [...of(at.ending)];
    case "shop": case "stop": return [`${at.name}. ${at.says}`, ...at.offers.map((o) => offer(o, at.page === "shop"))];
  }
}

// ---------------------------------------------------------------------------
// The whole

/** The bar over every page. */
const top = ({ run: r }: PidPage): string[] => [
  `${r.where}. On ${r.difficulty}. ${r.health.now} of ${s(r.health.most, "rung")}. ${r.clock === undefined ? "" : `${r.clock}. `}Your deck: ${s(r.deck.n, "key")}.`,
  ...(r.noon === undefined ? [] : [r.noon]), ...(r.relics.length === 0 ? [] : [`On the lid: ${r.relics.map((x) => `${x.name}: ${x.says}`).join(" ")}`]),
];

/** What can be done, by its number. In a fight each has what it would do behind it. */
function choices(acts: readonly PidAct[], fights: boolean): string[] {
  const listed = acts.filter((a) => a.alike === undefined && a.several === undefined);
  if (listed.length === 0) return [];
  return [
    "", fights ? "What you can do now, and what it would do. In brackets: for how many places a slide counts x the slope (or how hard a key pushes), and x as often as a key has it count. After the bar: what ending the turn right after it would cost." : "What you can do now:",
    ...listed.flatMap((a, i) => [` ${i + 1}. ${a.says}${a.undoes !== undefined ? ` (takes back "${a.undoes}")` : a.tried === undefined ? "" : `: ${tried(a.tried)}`}`, ...of(a.does).map((x) => `     ${x}`)]),
    ...(acts.some((a) => a.several === true) ? ['  A key for as many of them as you like takes several names: "... at A and B".'] : []),
  ];
}

/** The screen of a page. It takes the page and nothing else, which is what keeps the two alike. */
export function tell(page: PidPage): string {
  const { at, run, map, acts } = page, all = page.form === "all";
  return [
    // The first page of a run has the rules before it.
    ...(all || page.words === undefined ? [] : [...rules(page), `(${page.hint})`, ""]), ...(page.line === undefined ? [] : [`After line ${page.line} of the log.`]),
    ...top(page), "", ...(at.place === "fight" ? fight(at, run.health.now) : place(at, map)), ...choices(acts, at.place === "fight"),
    // What --all adds: the whole deck in its words, what lies ahead, and the rules in full.
    ...(all ? ["", "Your deck:", ...once(of(run.deck.cards), keyLine), "", ...(at.place === "map" || map === undefined ? [] : [...building(map), ""]), ...rules(page)] : []),
  ].join("\n");
}

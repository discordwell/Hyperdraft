// What a player of a session reads: all that the page tells a person at this place, hover boxes included, and nothing it does not tell.
// The sentences are the game's own wherever it has one (content/says.ts, fight/means.ts, the wiki's pages); where its page has a drawing, a line says what it shows.

import type { Offer } from "../hold/words.ts";
import { fightOf, floorIn } from "./game.ts";
import type { Body, End, Fight, Pid, RunState, Seen, Two } from "./game.ts";
import { endingOf, endingWords, inTheWay, preview } from "./happened.ts";
import type { Ending } from "./happened.ts";
import { stateOf, undoOn } from "./store.ts";
import type { Way } from "./store.ts";
import { big, endName, fullName, handNames, letterOf, list, nameOf, offersOn, stopName } from "./words.ts";

const ENDS: readonly End[] = [0, 1];
const s = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
const counted = (names: readonly string[]): string => [...names.reduce((by, n) => by.set(n, (by.get(n) ?? 0) + 1), new Map<string, number>())].map(([n, k]) => (k === 1 ? n : `${k} ${n}`)).join(", ");
/** The page ends its own sentences; a line that goes on after one must not have two dots. */
const line = (...parts: readonly string[]): string => parts.filter((x) => x !== "").join(" ");

/** The clock's own words, and with them what the wiki answers to "What happens if it turns noon in the middle of a fight?". */
const ONE_MORE = "every fight that begins from then on has one more of them. One already begun is not touched.";

type InDeck = { readonly id: string; readonly level: number };
const costWords = (cost: Two | null): string => (cost === null ? "can't be played" : cost[0] + cost[1] === 0 ? "free" : cost.flatMap((n, e) => (n === 0 ? [] : [`${n} of ${e === 0 ? "his" : "hers"}`])).join(" and "));
/** A key: what it costs, what it does, and what it is tuned. `deck`: with which keys it would stand, for one that counts them. */
function keyLine(p: Pid, { id, level }: InDeck, deck: readonly InDeck[] | null, tuned = true): string {
  const w = p.words.words, n = deck === null ? null : p.door.comesTo(id, level, deck);
  return line(`${p.client.cardName(id, level)} (${costWords(p.door.costOf(id, level))}):`, w.card(id, level).text, n === null ? "" : `With your deck that is ${n}.`, tuned && w.more(id, level) ? `[Tuned (${costWords(p.door.costOf(id, level + 1))}): ${w.card(id, level + 1).text}]` : "");
}
const thingLine = (p: Pid, id: string): string => `${p.words.words.name(id)}: ${p.words.words.artifactWords(id)}`;

// ---------------------------------------------------------------------------
// The rules, for whoever sees the game for the first time.

/** What a page of the wiki says; with `all` the questions too that it answers. */
const pageOf = (p: Pid, id: string, all: boolean): readonly string[] => ((page, lines) => (all ? lines : lines.slice(0, lines.length - (page.questions?.length ?? 0))))(p.pages.find((x) => x.id === id)!, p.pages.find((x) => x.id === id)!.text.split("\n"));
/** `all`: every word of the rules with all that its page says, and not its first line alone. */
export function rulesText(p: Pid, all = false): string[] {
  const terms = p.pages.filter((x) => x.kind === "term");
  return [
    `PUT IT DOWN. Two movers carry a piano up a house of 40 floors, by the stairs. ${p.says.HOUSE(0).line} This run is the first 13 floors, with the lift on the 13th: win there and it is won.`,
    ...p.play,
    `Doors and rests take minutes, and so does every turn of a fight, ${p.turnMinutes} of them. At noon people come home: ${ONE_MORE}`,
    "", "A fight:", ...pageOf(p, "u:fight", all),
    `A key: ${pageOf(p, "u:key", all).join(" ")}`,
    `Undo: ${pageOf(p, "u:undo", all).join(" ")}`,
    "", "Words:", ...terms.map((t) => `  ${t.title}: ${(all ? pageOf(p, t.id, true).join(" ") : pageOf(p, t.id, false)[0]!)}`),
  ];
}

// ---------------------------------------------------------------------------
// The fight.

/** What the hover box over somebody says; a crate has no wants. */
function bodyLine(p: Pid, f: Fight, w: Body): string {
  const { grip, thing, way } = p.foes.KINDS[w.id]!, slides = p.means.slidesAt(f, w);
  if (thing === true) return `${nameOf(p, w)}: weighs ${w.weight}, slides at any slope.`;
  const holds = w.inside !== undefined ? "" : ` Weighs ${w.weight} and slides ${slides !== null && slides.at < grip ? "at any slope now" : way === "rope" ? `where it slopes ${grip} to 4` : `from a slope of ${grip} on`}.`;
  return `${fullName(p, w.id)} ${letterOf(w.uid)}: wants it ${w.want}.${holds} ${p.means.willOf(f, w.uid)}`;
}

function boardLines(p: Pid, f: Fight): string[] {
  const on = [...f.who].filter((w) => w.place >= 0).sort((a, b) => a.place - b.place), k = p.beam.slope(f);
  const below = (e: End): Body[] => f.who.filter((w) => w.place < 0 && w.inside === undefined && w.side === e), inside = f.who.filter((w) => w.inside !== undefined);
  const seats = Array.from({ length: 9 }, (_, i) => `${i + 1} ${((w) => (w === undefined ? "-" : `${nameOf(p, w)} (weighs ${w.weight})`))(on.find((w) => w.place === i))}`);
  return [
    `The lid, from his end to hers: ${seats.join(" | ")}`,
    ...on.map((w) => `  seat ${w.place + 1}: ${bodyLine(p, f, w)}`),
    // They stand there in the fight's own order, and the first of them is hit by whoever falls off (fight/moves.ts `spotOf`, fight/beam.ts `under`).
    ...ENDS.flatMap((e) => below(e).map((w, i, all) => `  on the floor at ${endName(e)}${all.length === 1 ? "" : i === 0 ? ", nearest to it, so whoever falls off there falls on this one" : `, behind ${nameOf(p, all[i - 1]!)}`}: ${bodyLine(p, f, w)}`)),
    ...inside.map((w) => `  in the piano: ${bodyLine(p, f, w)}`),
    ...(f.lid.length === 0 ? [] : [`  In the middle of the lid, behind everybody: ${list(f.lid.map((id) => p.words.words.name(id)))}.`]),
    ...(f.skate === null ? [] : [`  The ${p.words.words.name("skate")} lies at ${endName(f.skate)}.`]),
    ...(p.door.seatsHeld(f).length === 0 ? [] : [`  Marked on the lid: ${p.door.seatsHeld(f).length === 1 ? "seat" : "seats"} ${list(p.door.seatsHeld(f).map((n) => String(n + 1)))}.${f.stay["seat"]! > 0 ? " Every slide that begins there counts four times." : ""}`]),
    ...p.outcomes.outcomesOf(f).blocked.map((x) => `  ${big(inTheWay(p, f, x))}.`),
    `His end hangs at rung ${f.h[0]} of ${p.beam.TOP}, hers at rung ${f.h[1]}: ${k === 0 ? "level" : `slope ${Math.abs(k)}, down to ${endName(k > 0 ? 0 : 1)}`}. ${f.tips === 0 ? "This turn's throw is made: neither end can be pulled any more." : `${s(f.tips, "throw")} left this turn.`}`,
    ...ENDS.flatMap((e) => (f.just[e === 0 ? "full0" : "full1"] > 0 ? [`${big(endName(e))} is taken up again for nothing this turn, however low it hangs.`] : [])),
    ...ENDS.flatMap((e) => (f.prop[e] > 0 ? [`A crate under ${endName(e)} carries ${f.prop[e]} there.`] : [])),
  ];
}

/** The lift's sign, by either of its ways (fight/lift.tsx `useLiftTip`, `useCageTip`), and how much heavier the piano is by it (`Ridden`). `rides`: how many there will have been as the turn ends.
 * That whoever gets out does not weigh yet the page shows by the pale one at her end, whom the squares under it leave out. */
function liftLines(p: Pid, f: Fight, rides: number): string[] {
  const { foes, beam } = p, every = foes.everySo(beam.risesOf(f));
  if (f.cage !== undefined) {
    const now = beam.stopAt(f), next = beam.comesOut(f), each = beam.heavierBy(f), is = f.cage.n;
    return [
      `The cage: ${f.cage.lit} of ${foes.CAGE.squares} squares lit. It hangs ${s(now, "rung")} down, and ${beam.stopAt(f, 1)} next turn.`,
      `  Pull her end down as far as it hangs, to rung ${beam.START - now} and no lower. The lift takes it up again, which costs her nothing, and each rung lights a square. But each time the piano weighs ${each} more at each end, for the rest of the fight: ${is * each} more by now${rides > is ? `, and ${rides * each} when this turn ends` : ""}. ${foes.CAGE.squares - f.cage.lit} more squares, and it goes in: nothing else wins here. ${every} one more gets out. Whoever gets out stands on the floor at her end, and weighs from the end of the next turn on.`,
      ...(next === null ? [] : [`  Next out of it: ${fullName(p, next.id)}, ${next.in === 1 ? "as this turn ends" : `in ${next.in} turns`}.`]),
    ];
  }
  if (f.lift === null) return [];
  const more = foes.TRIPS.length - f.lift.gone, stays = more === 1 ? "Once more, and it stays down" : `${more} trips, and it stays down`;
  return f.lift.here
    ? [`The lift stands at her end: ${beam.lit(f)} of ${beam.signOf(f)} squares lit, ${s(more, "trip")} left.`, `  Whoever falls off her end stands in it, and each weight lights a square. With just ${beam.signOf(f)} in it, it goes down with them, and with one more it does not. ${s(more, "more trip")}, and it is won: nothing else wins here. ${every} one more comes up in it: he stands in it as the next turn begins, and weighs on her end from the end of that turn on.`]
    : [`The lift is away. It is back when this turn ends, with others in it, who get on at once. ${stays}.`];
}

/** What the scale under an end says (fight/board.tsx `Scale`). */
function endLine(p: Pid, f: Fight, e: End, { weigh, end }: Ending): string {
  if (weigh === null) return "";
  const heavy = weigh.heavy[e], up = weigh.up[e], held = weigh.held[e], who = e === 0 ? "He" : "She", over = heavy - held, n = p.beam.breaksOf(f, Math.max(0, over)), owes = end.owe[e], ride = ((end.cage?.n ?? 0) - (f.cage?.n ?? 0)) * p.beam.heavierBy(f);
  return line(
    `  ${big(endName(e))}:`, weigh.rests === e ? "it stands on the floor, which carries it, with everybody there." : "", `${heavy - up} will weigh on it${weigh.rests === e ? "" : `, ${p.beam.own(f) + ride} of it the piano${ride > 0 ? `, which is ${ride} heavier by then for this ride` : ""}`}${up > 0 ? `, and ${up} more to take it up again, 1 for each rung it hangs low` : ""}. ${who} can carry ${held}.`,
    over > 0 ? `That is ${over} too much, and ${n === 0 ? "this turn no rung breaks" : n === 1 ? "a rung breaks" : `${n} rungs break`}.` : "", owes === 0 ? "" : `Next turn ${who.toLowerCase()} can carry ${Math.max(0, f.rules[e === 0 ? "his" : "hers"]! - owes)}.`,
  );
}
function endLines(p: Pid, f: Fight, ending: Ending): string[] {
  const { end } = ending, had = p.beam.health(f);
  const others = f.who.flatMap((w) => ((x) => (x === undefined ? [`${nameOf(p, w)} goes home`] : x.want === w.want ? [] : [`${nameOf(p, w)} wants it ${x.want} then, ${Math.abs(x.want - w.want)} ${x.want > w.want ? "more" : "less"}`]))(end.who.find((x) => x.uid === w.uid)));
  return [`If you end the turn now: ${endingWords(p, ending)}${end.down !== null || ending.breaks === 0 ? "" : `, ${had} to ${had - ending.breaks}`}.${others.length === 0 || end.down !== null || p.beam.over(end) !== null ? "" : ` ${big(list(others))}.`}`, ...ENDS.map((e) => endLine(p, f, e, ending)).filter((x) => x !== "")];
}

function handLines(p: Pid, f: Fight): string[] {
  const names = handNames(p, f), hand = p.client.pitched(f, f.hand).filter((uid) => names(uid).first);
  const { BREATH } = p.door, pile = (uids: readonly string[]): string => (uids.length === 0 ? "empty" : counted(uids.map((uid) => ((c) => p.client.cardName(c.id, c.level))(p.door.cardOf(f, uid))).sort()));
  return [
    `Your hand. The black keys on a key are what it costs. He can spend ${f.breath[0]} more this turn, she ${f.breath[1]} (${BREATH[0]} and ${BREATH[1]} each turn; what is not spent is gone).`,
    ...hand.map((uid) => {
      const { id, level } = p.door.cardOf(f, uid), why = p.door.whyNot(f, uid), { name, many } = names(uid);
      return line(`  ${many > 1 ? `${many} x ` : ""}${name} (${costWords(p.door.costNow(f, uid))}):`, p.words.words.card(id, level).text, p.door.nowOf(f, uid)?.says ?? "", why === null || p.door.costNow(f, uid) === null ? "" : `Not now: ${why}`);
    }),
    `Draw pile, in no order: ${pile(f.draw)}. Discard pile: ${pile(f.gone)}.`,
  ];
}

function fightLines(p: Pid, f: Fight, group: string, all: boolean): string[] {
  const { TIRE } = p.beam, tires = f.turn > 1 && (f.turn - 1) % TIRE === 0 ? "From this turn on" : f.turn % TIRE === 0 ? "From the next turn on" : null, behind = f.waits.length === 0 ? null : p.behind.saysOf(f);
  // Who somebody is stands in the box one comes to by pressing on him: once as the fight begins, and with --all.
  const ending = endingOf(p, f), met = [...new Set([...(f.cage !== undefined ? ["cage"] : f.lift !== null ? ["lift"] : []), ...[...f.who, ...f.waits].map((w) => w.id)])].filter((id) => p.foes.KINDS[id]!.thing !== true);
  return [
    `A fight: ${group}. Turn ${f.turn}.`, "",
    ...liftLines(p, f, ending.end.cage?.n ?? 0), ...boardLines(p, f),
    ...(behind === null ? [] : [`Behind the doors: ${behind.title.replace(/^The /, "the ")}, wants it ${f.waits[0]!.want}. ${behind.line}`]),
    ...(tires === null ? [] : [`The piano grows heavier. ${tires} it weighs 1 more at each end. It does so every ${TIRE} turns: their arms tire.`]),
    ...[...p.counts.countedIn(f), ...p.counts.heldIn(f)].map((c) => `${c.title}. ${c.line}`),
    ...(f.turn > 1 && !all ? [] : ["", "Who they are:", ...met.map((id) => `  ${big(fullName(p, id))}: ${pageOf(p, `e:${id}`, all).slice(p.foes.KINDS[id]!.way === "lift" ? 0 : 1).join(" ")}`)]),
    "", ...handLines(p, f), "", ...endLines(p, f, ending),
  ];
}

// ---------------------------------------------------------------------------
// The other pages.

const kindOf = (p: Pid, kind: string): { readonly name: string; readonly says: string } => p.words.STOPS[kind]!;
/** The map from here up: each floor's doors, and to which of the next floor's each leads. */
function mapLines(p: Pid, o: Seen): string[] {
  const ahead = o.chart.stops.filter((x) => x.been === "ahead"), rows = [...new Set(ahead.map((x) => x.row))].sort((a, b) => a - b);
  return [
    "The building ahead, floor by floor. The arrow says to which doors of the next floor a door leads:",
    ...rows.map((row) => `  Floor ${p.says.floorOf(o.act, row)}: ${ahead.filter((x) => x.row === row).map((x) => `${stopName(p, o, x.id)} ${kindOf(p, x.kind).name}${x.next.length === 0 ? "" : ` -> ${x.next.map((id) => stopName(p, o, id)).join(", ")}`}`).join("; ")}`),
    "What they are:", ...[...new Map(ahead.map((x) => [x.kind, x])).values()].map(({ kind, pays }) => line(`  ${kindOf(p, kind).name}:`, kindOf(p, kind).says, pays === null || pays.cards === 0 ? "" : `A key${pays.artifact ? " and a thing to take up" : ""} afterwards.`)),
  ];
}
const price = (n: number, open: boolean): string => `takes ${s(n, "minute")}${open ? "" : ", and there is no time for it"}`;

function pageLines(p: Pid, state: RunState, o: Seen, all: boolean): string[] {
  const { page } = o, { says, words: w } = p, shut = (why: string | null): string => (why === null ? "" : `Not now: ${w.SHUT[why] ?? why}`);
  if ("ask" in page) {
    if (page.ask === "pick") return [`${w.PICKS[page.why]!.ask} ${w.PICKS[page.why]!.gone}${page.left > 1 ? ` ${page.left} to pick.` : ""}`, ...o.deck.filter((c, i) => page.cards.includes(c.uid) && o.deck.findIndex((x) => x.id === c.id && x.level === c.level) === i).map((c) => `  ${((n) => (n > 1 ? `${n} x ` : ""))(o.deck.filter((x) => x.id === c.id && x.level === c.level).length)}${keyLine(p, c, o.deck, page.why === "upgrade")}`)];
    return [
      ...(page.cards === null ? [] : [`${says.BOARD.offer}, or none.`, ...page.cards.map((c) => `  ${keyLine(p, c, [...o.deck, c])}`)]),
      ...(page.artifacts === null || page.cards !== null ? [] : [`${page.artifacts.length === 1 ? says.BOARD.find : says.BOARD.finds}, or none. It stands on the piano in every fight from now on.`, ...page.artifacts.map((id) => `  ${thingLine(p, id)}`)]),
    ];
  }
  switch (page.at) {
    case "chart": return ["Choose the next door.", ...mapLines(p, o)];
    case "fight": return fightLines(p, page.fight as Fight, w.GROUP_NAMES[page.group] ?? "", all);
    case "shop": return [
      `${kindOf(p, "shop").name}. ${kindOf(p, "shop").says}`,
      ...page.cards.map((c) => `  ${keyLine(p, c, [...o.deck, c])} It ${price(c.price, c.open)}${c.sale ? ", on sale" : ""}.`), ...page.artifacts.map((a) => `  ${thingLine(p, a.id)} It ${price(a.price, a.open)}${a.sale ? ", on sale" : ""}.`),
      ...page.odd.map((x) => `  ${w.words.name(x.id)}: ${x.words} It ${price(x.price, x.open)}.`), ...(page.removal === null ? [] : [`  ${says.KEYS.out}: ${says.TELLS.out} It ${price(page.removal.price, page.removal.open)}.`]),
    ];
    case "rest": return [
      `${kindOf(p, "rest").name}. ${kindOf(p, "rest").says}`,
      ...page.offers.map((x) => {
        // As the page counts it: as often as there is time for it, and something left to mend.
        const does = p.book.rest?.find((r) => r.id === x.id)?.does ?? [], takes = does.find((u) => u.v === "pay")?.n, mends = does.find((u) => u.v === "heal")?.n;
        const times = takes === undefined || !x.open ? 0 : Math.min(Math.floor(o.gold / takes), mends === undefined ? Infinity : Math.ceil((o.healthMax - o.health) / mends));
        return line(`  ${says.RESTS[x.id] ?? x.id}: ${x.words}`, x.mends > 0 && x.mends !== mends ? `${w.rungs(x.mends)} now.` : "", times > 1 ? `${says.oftener(times).title}.` : "", shut(x.shut));
      }),
    ];
    case "event": {
      const story = p.events[page.id]!;
      return [`${w.words.name(page.id)}. ${story.says}`, ...page.choices.map((c) => {
        const about = [...c.pays, ...c.gives].flatMap((u) => (u.v === "gain" ? [thingLine(p, String(u["id"]))] : u.v === "card" ? [keyLine(p, { id: String(u["id"]), level: Number(u["up"] ?? 0) }, [...o.deck, { id: String(u["id"]), level: 0 }], false)] : []));
        return line(`  ${story.named[c.id]}:`, c.price, c.gain, ...about.map((x) => `(${x})`), shut(c.shut));
      }), `  ${says.KEYS.walk}: ${says.TELLS.walk}`];
    }
    case "end": {
      const floor = floorIn(p, state), lost = o.tally.lostTo;
      return [page.won ? `${w.ENDINGS.won}. The run is won. ${says.cleared(floor)}` : `${w.ENDINGS.lost}. The run is lost. ${says.onFloor(floor)}${lost === null ? "" : `, to ${w.GROUP_NAMES[lost] ?? lost}`}.`];
    }
    default: return ["The way goes on."];
  }
}

// ---------------------------------------------------------------------------

/** The bar over every page; the page of a run that is over shows no clock. A turn of a fight takes its minutes when the fight is won, and they are off the bar at once. */
function barLines(p: Pid, state: RunState, o: Seen): string[] {
  const f = fightOf(o), health = f === null ? o.health : p.beam.health(f), left = f === null ? o.gold : Math.max(0, o.gold - (f.turn - 1) * p.turnMinutes), floor = floorIn(p, state), over = p.run.ended(state) !== null;
  return [
    `${floor === 0 ? p.says.HOUSE(0).title : p.says.onFloor(floor)}. On ${o.difficulty}. ${health} of ${p.words.rungs(o.healthMax)}. ${over ? "" : `${p.says.tillNoon(left)}. `}Your deck: ${s(o.deck.length, "key")}.`,
    ...(!over && (o.own.late || left === 0) ? [`People have come home at noon: ${ONE_MORE}`] : []),
    ...(o.artifacts.length === 0 ? [] : [`On the lid: ${o.artifacts.map((a) => thingLine(p, a.id)).join(" ")}`]),
  ];
}

/** What can be done, by its number. In a fight each has what it would do behind it. */
function choices(p: Pid, way: Way, o: Seen, offers: readonly Offer[]): string[] {
  const f = fightOf(o), listed = offers.filter((x) => x.listed), back = undoOn(p, way), stuck = f === null ? [] : p.outcomes.outcomesOf(f).blocked;
  if (listed.length === 0) return [];
  const does = (x: Offer): string => (back !== null && x.key === "undo" ? ` (takes back "${back.named.words}")` : f === null || !/^f:(play|lift):/.test(x.key) ? "" : `: ${preview(p, f, x.key.slice(2), stuck)}`);
  return ["", f === null ? "What you can do now:" : "What you can do now, and what it would do. In brackets: for how many places a slide counts x the slope (or how hard a key pushes), and x as often as a key has it count. After the bar: what ending the turn right after it would cost.", ...listed.map((x, i) => ` ${i + 1}. ${x.words}${does(x)}`), ...(offers.some((x) => /@w\d+\+w/.test(x.key)) ? ['  A key for as many of them as you like takes several names: "... at A and B".'] : [])];
}

export function screenOf(p: Pid, way: Way, all: boolean): string {
  const state = stateOf(way), o = p.client.engine.observe(state), offers = offersOn(p, way, o), inPage = "at" in o.page && (o.page.at === "chart" || o.page.at === "end");
  return [
    ...barLines(p, state, o), "",
    ...pageLines(p, state, o, all), ...choices(p, way, o, offers),
    ...(all ? ["", ...everything(p, o, inPage)] : []),
  ].join("\n");
}

/** What --all adds: the whole deck in its words, what lies ahead, and the rules in full. */
function everything(p: Pid, o: Seen, mapped: boolean): string[] {
  const same = new Map<string, InDeck[]>();
  for (const c of o.deck) same.set(`${c.id} ${c.level}`, [...(same.get(`${c.id} ${c.level}`) ?? []), c]);
  return ["Your deck:", ...[...same.values()].map((of) => `  ${of.length > 1 ? `${of.length} x ` : ""}${keyLine(p, of[0]!, o.deck)}`), "", ...(mapped ? [] : [...mapLines(p, o), ""]), ...rulesText(p, true)];
}

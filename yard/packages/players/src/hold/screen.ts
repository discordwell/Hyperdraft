// What a player of a session reads: all that the page tells a person at this place, hover boxes included, and nothing it does not
// tell. The sentences are the page's (client/words.ts, wiki/fight.ts), which stands on the game's own branch and cannot be imported.

import { cardName, faceOf, inFight, pageOf } from "./game.ts";
import type { CardInDeck, CardOffer, Fight, FightCard, Goods, Hand, Hold, Page, RunState, RunThing, Seen, SeenStop } from "./game.ts";
import { namesOver, tellFight } from "./happened.ts";
import { namesIn, offersOn } from "./words.ts";
import type { Names, Offer } from "./words.ts";

const s = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
const list = (of: readonly string[]): string => (of.length < 2 ? of.join("") : `${of.slice(0, -1).join(", ")} and ${of.at(-1)}`);
const big = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);
const counted = (names: readonly string[]): string => [...names.reduce((by, n) => by.set(n, (by.get(n) ?? 0) + 1), new Map<string, number>())].map(([n, k]) => (k === 1 ? n : `${k} ${n}`)).join(", ");
const ACTS = ["The Approach", "The Cordon", "The Shadow"];
/** From here on the engine's pull is no number, but says that no grip catches that ship (fight/types.ts). */
const NEVER = 90;
const BAYS = ["the bay nearest your head", "the second bay from your head", "the middle bay", "the second bay from your tail", "the bay nearest your tail"];
const WHY: Readonly<Record<string, string>> = {
  racks: "no cubicle is free", containers: "too few containers", whole: "your blood is full", hands: "too few free hands", grown: "no part can be made better", done: "done", price: "you cannot pay that",
  nothing: "it would change nothing now", blood: "the city is dark, and those days would cost you more blood than you have to give",
};

/** A part in one line without its name: what it is now, and what both ways of getting better make of it. */
function partIs(h: Hold, c: CardOffer & { readonly both?: true }, ways = true): string {
  const now = h.tongue.card(c.id, faceOf(c)), size = ({ grip, places }: { readonly grip: number; readonly places: number }): string => `grip ${grip}${places === 1 ? "" : `, takes ${places} places`}`;
  // Most ways keep the part's words and add some: what is new is said alone.
  const better = (way: "own" | "metal"): string => { const it = h.tongue.card(c.id, way), adds = now.text !== "" && it.text.startsWith(now.text); return `${size(it)}${it.text === now.text ? "" : adds ? `, and: ${it.text.slice(now.text.length).trim()}` : `. ${now.text === "" ? "" : "Instead: "}${it.text}`}`.replace(/\.?$/, "."); };
  return `${["common", "uncommon", "rare"].includes(now.rarity) ? `${now.rarity}, ` : ""}${size(now)}.${now.text === "" ? "" : ` ${now.text}`}${ways && c.way === null && h.tongue.more(c.id) ? ` [Better, your way: ${better("own")} The metal's way: ${better("metal")}]` : ""}`;
}
export const partLine = (h: Hold, c: CardOffer & { readonly both?: true }, ways = true): string => `${cardName(h, c)}: ${partIs(h, c, ways)}`;
/** Somebody aboard, or a kind of arm. */
const whoDoes = (h: Hold, id: string): string => { const was = h.people[id]?.was, asks = h.tongue.personAsks(id); return `${was === undefined ? "" : `${was}. `}${h.tongue.personGives(id)}${asks === null ? "" : ` It costs: ${asks}`}`; };
const whoLine = (h: Hold, id: string): string => `${h.tongue.name(id)}: ${whoDoes(h, id)}`;

/** A fight by who stands there; one with a name of its own by that. */
export function groupName(h: Hold, id: string, difficulty: string): string {
  const g = h.book.groups[id];
  return g === undefined || g.rank !== "fight" ? h.tongue.name(id) : counted(h.groupOn(g, difficulty).foes.map(h.tongue.name));
}
const stopName = (x: { readonly kind: string }, act: number, acts: number): string => (x.kind === "boss" ? (act === acts ? "The berth" : "The way out") : ({ gate: "The way in", fight: "A fight", hard: "A prison ship", port: "A dock", quiet: "The drift", lifeboat: "Escape pods", graveyard: "A wreck field", signal: "A signal" }[x.kind] ?? x.kind));
const STOPS: Readonly<Record<string, string>> = {
  port: "Containers buy a part, blood, a person, or make a part better. You can leave one part here for good.", quiet: "Days buy blood, a new part, or make a part better.", lifeboat: "Three people. One of them comes aboard.",
  graveyard: "Parts and other finds. Take what you can hold.", signal: "Two or three choices, each with a price.",
};
const goodsLine = (h: Hold, g: Goods): string => (g.kind === "part" ? partLine(h, g.card) : g.kind === "person" ? whoLine(h, g.id) : g.kind === "blood" ? `${g.n} blood` : "a part made better: you choose which, and which of its two ways");
const thingIs = (h: Hold, t: RunThing, words = ""): string => `it takes ${s(t.hands, "hand")}. ${t.card !== null ? partIs(h, t.card) : words}`.trim();
const thingLine = (h: Hold, t: RunThing, words = ""): string => `${t.card !== null ? cardName(h, t.card) : h.tongue.name(t.salvage!)}: ${thingIs(h, t, words)}`;

// ---------------------------------------------------------------------------
// The rules, for whoever sees the game for the first time.

export function rulesText(h: Hold): string[] {
  const { crate, dark, drift, stowing, least } = h.engine.RULES as Record<"crate" | "dark" | "drift" | "stowing" | "least", number>, { relights } = h.book.numbers;
  return [
    "HOLD FAST. You are a living freight ship, bringing containers to Viviston, a city under siege. The run is three acts, each a chart of stops with one ship across its end; win the last fight and it is won. At 0 blood it is lost.",
    `The run: one light of the city goes out each day. In the last fight each light burns the last ship for 1 at the end of every turn, and each container still aboard as you come there lights ${relights === 1 ? "one" : relights} more. The darker the city, the larger each ship's first blow of a turn. Once no light is left, days cost blood instead.`,
    "Containers are thrown, stood before a bay, and pay at docks. Each takes a cubicle, and so does each part that joins you: with none free, something is cut loose. Your parts are a deck of hands. Wounds and what hands grew are gone after a fight; lost blood is not.",
    "A turn: the free places are filled with hands from the top of your deck, and the ships show what they will do. Each hand acts once: take hold of something, change to something else, take something out of another hand, throw what it holds, or hit, if its words say so. What it took hold of this turn it can throw next turn at the earliest. Letting go is free, but after that the hand does nothing more this turn. Putting what a hand holds before another bay is free.",
    "Grip is how hard a hand holds, and for how many turns: as the turn ends a ship loses that much hull, a wound gets that much smaller, and then the hand has 1 grip less; at 0 it lets go. Several hands may hold the same thing, and a hand that holds something takes hold of nothing else before it lets go. Pull: with that much grip on it a ship is caught. It does not strike, it can be put before a bay to take what comes there, and it can be thrown if it was caught when the last turn ended too.",
    `A blow goes to one of your five bays. One thing stands before a bay: a second one put there changes places with it. What stands before that bay stops as much as its number (a ship: its hull) and loses that much; the rest gets through. It opens a wound, which bleeds its number at every end of a turn until hands have closed it, or, if the blow is blunt, takes the blood at once. A missile is a blow that takes a turn to land: a hand can take it, and throw it. A container (${crate}) taken out of its cubicle stands before that bay, or goes to the unguarded bay that is struck hardest.`,
    `Throwing: all hands on a thing throw it together, and can do no more that turn. What is thrown and the ship it hits both lose the smaller of their two numbers; a container or wreck is gone after it. In the turn in which the last ship breaks, the containers thrown at a ship come back whole. A ship at 0 hull breaks and leaves a wreck, in the strongest hand on it, or adrift. What nobody holds drifts for ${drift} turns more and is gone.`,
    `Stowing puts a held container or wreck into a free cubicle: the hand is empty then, with ${stowing} grip less, and stays a turn. What your hands hold and your cubicles have when the fight ends is yours: each wreck gives one thing, a part, blood or a container.`,
    `As a turn ends, in this order: hands squeeze what they hold; wounds bleed; if no ship is left you have won; missiles land, then each ship not caught does what it showed; hands tire by 1; empty hands go among the spent, which become the deck when it is out. A hand that holds stays, so one fewer is drawn. Nothing takes your places below ${least}. From turn ${dark} on, each turn puts out a light.`,
  ];
}

// ---------------------------------------------------------------------------
// The top of every screen.

function top(h: Hold, obs: Seen, f: Fight | null): string[] {
  const { harder, next } = obs.siege, blood = f?.blood ?? obs.blood, lights = f?.lights ?? obs.lights;
  const at = next === null ? "" : `with ${next.lights === 0 ? "no light" : s(next.lights, "light")} left`, tight = harder > 0 ? `Each ship's first blow of a turn is ${harder} larger now${next === null ? "" : `, and ${at} ${next.harder}`}.` : next === null ? "" : `${big(at)} each ship's first blow of a turn gets ${next.harder} larger.`;
  return [
    `HOLD FAST, ${obs.difficulty === "hard" ? "Hard" : "Regular"}. Act ${obs.act} of ${obs.acts}, ${ACTS[obs.act - 1]}, day ${obs.day}. ${lights <= 0 ? `The city is dark: each day costs ${obs.dark} blood.` : `${s(lights, "light")} of Viviston, one goes out each day.`}${tight === "" ? "" : ` ${tight}`}`,
    `Blood ${blood} of ${f?.max ?? obs.bloodMax}.${f === null ? ` ${s(obs.containers, "container")} aboard, ${s(Math.max(0, obs.racks.free), "cubicle")} free of ${obs.racks.all} (${obs.racks.parts} taken by parts that joined). ${s(obs.arms.length, "arm")}.` : ""}`,
    ...(f === null && obs.begins.length > 0 ? [`${obs.begins.map((b) => h.said.BEGIN_WORDS[b] ?? b).join(". ")}.`] : []),
  ];
}
/** What she has, short: the parts by name, who is aboard. */
const hers = (h: Hold, obs: Seen): string[] => [
  `Your ${obs.deck.length} parts: ${counted(obs.deck.map((c) => cardName(h, c)))}.`,
  ...obs.out.map(({ card, back, brings }) => `${cardName(h, card)} is away and back on day ${back}, by itself.${brings === "" ? "" : ` ${brings}`}`),
  ...(obs.people.length === 0 ? [] : [`Aboard: ${obs.people.map((p) => h.tongue.name(p.id)).join(", ")}.`]),
  ...(obs.arms.every((a) => a === "plain") ? [] : [`Arms beside the plain ones: ${obs.arms.filter((a) => a !== "plain").map(h.tongue.name).join(", ")}.`]),
];

// ---------------------------------------------------------------------------
// A fight.

/** What can be done, each hand's on one line: "Palm a4: take hold of [1] Raider f2, [2] Container c1; [3] let go". */
function fightList(offers: readonly Offer[]): string[] {
  const lines = new Map<string, Map<string, string[]>>();
  offers.filter((o) => o.listed).forEach(({ words }, i) => {
    const [, who = "", rest = ""] = /^(.*? [a-z]\d+|[^:]+): (.*)$/.exec(words) ?? [], [, does = "", to = ""] = /^(let go, and take hold of|take hold of|in front of|hit|take)\s(.*)$/.exec(rest) ?? /^((?:Throw|Use) .*? (?:at|on)) (.*)$/.exec(words) ?? [];
    const head = who === "" ? "" : who, its = lines.get(head) ?? new Map<string, string[]>(), says = does === "" ? (who === "" ? words : rest) : does;
    its.set(says, [...(its.get(says) ?? []), to === "" ? `[${i + 1}] ${says}` : `[${i + 1}] ${to}`]);
    lines.set(head, its);
  });
  // Like hands can do the same: it is written out once.
  const had = new Map<string, string>();
  const told = ([head, its]: [string, Map<string, string[]>]): string[] => {
    const parts = [...its].map(([says, all]) => (all[0]!.endsWith(`] ${says}`) ? all.join(", ") : `${says} ${all.join(", ")}`)), line = parts.join("; ");
    if (head === "") return parts;
    const numbers = [...line.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])), same = line.replace(/\[\d+\] /g, ""), like = had.get(same), row = numbers.every((n, i) => n === numbers[0]! + i);
    if (like !== undefined && row && numbers.length > 2) return [`${head}: the same as ${like}, [${numbers[0]}] to [${numbers.at(-1)}]`];
    if (row) had.set(same, head);
    return [`${head}: ${line}`];
  };
  const bare = lines.get("");
  lines.delete("");
  return [...[...lines].flatMap(told), ...(bare === undefined ? [] : told(["", bare]))].map((l) => `  ${l}`);
}

function fightScreen(h: Hold, obs: Seen, page: Extract<Page, { kind: "fight" }>, offers: readonly Offer[]): string[] {
  const f = page.fight, { door } = h.book, ask = door.ask(f), name = namesIn(h, f), out: string[] = [], say = (id: string): string => { const { words, now = "" } = ask.tell(id); return [words, now].filter((x) => x !== "").join(" "); };
  const onIt = (id: string): string[] => f.arms.filter((a) => a.on === id || a.also.includes(id)).map((a) => `${name(a.id)} (${ask.power(a.id, id)})`);
  const rank = { fight: "a fight", hard: "a hard fight, at a prison ship", boss: obs.act === obs.acts ? "the last fight" : "the fight at the way out" }[page.rank];
  out.push(`TURN ${f.turn} of ${rank}: ${groupName(h, page.group, obs.difficulty)}.${f.city > 0 ? ` The city fires: each turn's end takes ${f.city} hull off the last ship, or off the one with the most hull.` : ""}${f.turn >= h.engine.RULES["dark"]! && f.lights > 0 ? " A light goes out as this turn ends." : ""}`, "");

  out.push("Ships:");
  for (const x of f.foes) {
    const { words, now, next } = ask.tell(x.id), held = onIt(x.id);
    out.push(`  ${name(x.id)}: hull ${x.hull} of ${x.max}, ${ask.pull(x.id) >= NEVER ? "no grip catches it" : `pull ${ask.pull(x.id)}`}, ${held.length === 0 ? "no hand on it" : `grip on it ${ask.gripOn(x.id)}: ${held.join(", ")}`}${ask.caught(x.id) ? `. Caught${x.tame ? ", and can be thrown" : ""}` : ""}${x.rib === null ? "" : `. It stands before ${BAYS[x.rib]}`}.`);
    const cut = h.pieces(f, x);
    if (cut !== null) out.push(`    In pieces: ${cut.gone} of ${cut.many} ${cut.gone === 1 ? "is" : "are"} gone. ${cut.left === 0 ? "This turn has taken its piece, and nothing more comes off before the next one" : `The one at stake has ${cut.left} of ${cut.of} left, and this turn takes no more than that off its hull`}.`);
    if (words !== "") out.push(`    Always: ${words}`);
    out.push(`    This turn: ${now === undefined || now === "" ? "nothing." : now}`);
    if (next !== undefined && next !== "") out.push(`    Next turn: ${next}`);
  }
  if (f.foes.length === 0) out.push("  None is left.");
  for (const x of f.comes ?? []) { const { title, words, now = "" } = ask.tell(`late${x.slot}`); out.push(`  Still to come: ${title}. ${words} ${now}`); }

  const wide = (c: FightCard): number => h.tongue.card(c.card, faceOf(c)).places;
  // Like hands on one line: a page shows them side by side, and their words once.
  out.push("", `Your hands (${s(f.places.length, "place")}):`);
  const state = (a: Hand): string => {
    const on = a.on === null ? [] : [a.on, ...a.also], full = on.map((id) => { const p = ask.power(a.id, id); return `${name(id)}${p === a.grip ? "" : ` with ${p}`}`; });
    return [`grip ${a.grip}`, ...(wide(a) > 1 ? [`takes ${wide(a)} places`] : []), on.length === 0 ? "empty" : `holds ${full.join(" and ")}`, ...(a.stuck !== null ? [`held fast by ${name(a.stuck)}`] : a.out > 0 ? [`no use for ${s(a.out, "turn")}`] : a.waits !== null ? ["its act is put off to the next turn"] : a.limp ? ["does nothing more this turn"] : a.acted ? ["has acted"] : []),
      ...(f.places[a.at] !== undefined && f.places[a.at] !== "plain" ? [`in ${h.tongue.name(f.places[a.at]!)}`] : [])].join(", ");
  };
  const hands = new Map<string, string[]>();
  for (const a of f.arms) { const line = `${state(a)}.${say(a.id) === "" ? "" : ` ${say(a.id)}`}`; hands.set(line, [...(hands.get(line) ?? []), a.id]); }
  const kinds = (ids: readonly string[]): string => { const bare = (id: string): string => name(id).slice(0, -id.length - 1); return ids.every((id) => bare(id) === bare(ids[0]!)) ? `${bare(ids[0]!)} ${ids.join(", ")}` : ids.map(name).join(", "); };
  for (const [line, ids] of hands) out.push(`  ${kinds(ids)}: ${line}`);

  out.push("", "Your bays, from your head to your tail:");
  const stowed = f.things.filter((x) => x.home !== null), whole = (of: typeof stowed): typeof stowed => of.filter((x) => x.kind === "crate" && x.n === h.engine.RULES["crate"]);
  BAYS.forEach((bay, r) => {
    const front = ask.front(r), wound = f.wounds[r]?.n ?? 0, held = onIt(`w${r}`), inside = stowed.filter((x) => x.home === r);
    out.push(`  ${r + 1}, ${bay}: ${[...(front === null ? ["unguarded"] : [`${name(front)} stands before it (${f.things.find((x) => x.id === front)?.n ?? f.foes.find((x) => x.id === front)?.hull ?? 0})`]), ...(wound > 0 ? [`a wound. ${say(`w${r}`)}${held.length === 0 ? " No hand is on it" : ` On it: ${held.join(", ")}`}`] : []), ...(inside.length > 0 ? [`in its cubicles ${[...(whole(inside).length === 0 ? [] : [`Container ${whole(inside).map((x) => x.id).join(", ")}`]), ...inside.filter((x) => !whole(inside).includes(x)).map((x) => `${name(x.id)} (${x.n})`)].join(", ")}`] : [])].join("; ")}.`);
  });
  const loose = f.things.filter((x) => x.home === null);
  if (loose.length > 0) out.push("Out in space:", ...loose.map((x) => { const held = onIt(x.id); return `  ${name(x.id)}, ${x.n}${x.rib === null ? "" : `, before ${BAYS[x.rib]}`}${held.length === 0 ? "" : `, held by ${held.join(", ")}`}.${say(x.id) === "" ? "" : ` ${say(x.id)}`}`; }));
  // What the words of a hand give for a thing at a bay stands on the page as one drags it there.
  const seats = [...new Set(f.arms.flatMap((a) => (a.on === null ? [] : [a.on, ...a.also])))].flatMap((id) => ask.seats(id).flatMap(({ rib, gives, loose: free, drags }) => (gives.length === 0 && free.length === 0 && !drags ? [] : [`${name(id)} before ${BAYS[rib]}: ${[...gives.map((g) => `${name(g.arm)}: ${g.says}`), ...(free.length === 0 ? [] : [`${list(free.map(name))} would come loose`]), ...(drags ? ["it is dragged there past the bays between"] : [])].join("; ")}`])));
  if (seats.length > 0) out.push("Moved there, it comes to this:", ...seats.map((l) => `  ${l.replace(/\.$/, "")}.`));

  const cards = (of: readonly FightCard[]): string => counted(of.map((c) => name(c.id).slice(0, -c.id.length - 1)));
  out.push("", `In your deck, order unknown (${f.deck.length}): ${f.deck.length === 0 ? "nothing" : cards(f.deck)}. Spent (${f.gone.length}): ${f.gone.length === 0 ? "nothing" : cards(f.gone)}.`);
  const seen = new Set(f.arms.map((a) => a.card)), lying = [...new Map([...f.deck, ...f.gone].filter((c) => !seen.has(c.card)).map((c) => [`${c.card} ${c.way}`, c])).values()].map((c) => ({ c, does: [...(wide(c) > 1 ? [`Takes ${wide(c)} places.`] : []), h.words.cardText(door.known, c)].filter((x) => x !== "").join(" ") })).filter(({ does }) => does !== "");
  if (lying.length > 0) out.push(...lying.map(({ c, does }) => `  ${name(c.id).slice(0, -c.id.length - 1)}: ${does}`));
  for (const c of f.deck) if (c.ever["soon"] === 1) out.push(`  ${name(c.id)} is the next to come.`);
  for (const p of f.people) { const { title, words, now = "" } = ask.tell(`q${p.id}`); if (words !== "") out.push(`Aboard: ${title}. ${words} ${now}`.trimEnd()); }
  f.places.forEach((a, i) => { if (a !== "plain") out.push(`Place ${i + 1}, ${whoLine(h, a)}`); });

  const then = h.engine.forecast(door.known, f), told = tellFight(h, namesOver(h, [f, then.state], then.events), then.events.filter((e) => e.t !== "draw"));
  out.push("", `If you end the turn now: ${told.length === 0 ? "nothing happens." : told.join(" ")}`);
  if (then.state.over === "lost") out.push("THIS KILLS YOU: too little blood is left for the end of this turn.");
  else out.push(`After it: blood ${then.state.blood} of ${then.state.max}${then.state.foes.length === 0 ? "" : `; ${then.state.foes.map((x) => `${name(x.id)} hull ${x.hull}`).join(", ")}`}.`);
  // As the page reckons it: with the widest hands on top of her deck and with the narrowest, for which it is nobody knows.
  if (then.state.over === null) {
    const [least = 0, most = 0] = [-1, 1].map((up) => { const by = (of: readonly FightCard[]): FightCard[] => [...of].sort((a, b) => up * (wide(b) - wide(a))); return h.engine.step(door.known, { ...f, deck: [...by(f.gone), ...by(f.deck)], gone: [] }, "end").events.filter((e) => e.t === "draw").length; }).sort((a, b) => a - b);
    out.push(`New hands next turn: ${least === most ? least : `${least} to ${most}, by how many places they take`}.`);
  }
  if (page.next !== undefined || then.state.over === "won") { const pays = door.ask(f).keeps(); out.push(`${f.follows === true ? "Ending the turn breaks the last ship here, and another one follows at once: a new fight, in which no hand holds anything yet. What comes with you" : "Ending the turn wins the fight. What you hold and have in your cubicles is yours"}: ${pays.length === 0 ? "nothing" : counted(pays.map((id) => name(id).replace(/ [a-z]\d+$/, "").replace(/^Wreck, (.*)$/, "Wreck of $1")))}. What drifts is lost.`); }
  out.push("", "What you can do now (any other container can be named the same way, and so can a cubicle):", ...fightList(offers));
  return out;
}

// ---------------------------------------------------------------------------
// The chart.

/** What a fight will cost her, in the page's words. It takes a while, so a session keeps it. */
export type Cost = (stop: SeenStop) => string;
/** What the fight there will about cost her, as the page reckons it: fought some times by an ordinary player, with dice that are not the run's. */
export function costLine(h: Hold, stop: SeenStop): string {
  const m = stop.meets!, cost = h.cost.costOf(m.blood, Array.from({ length: h.cost.DICE }, (_, i) => h.cost.leftOf(h.book.door, m, i + 1)));
  if (cost === "dies") return "This fight may kill you.";
  const about = cost.about === 0 ? "Hardly any blood" : `About ${cost.about} blood`;
  return cost.bad === "dies" ? `${about}. If it goes badly, it kills you.` : cost.bad === null ? `${about}.` : `${about}, ${cost.bad} if it goes badly.`;
}

function stopLines(h: Hold, obs: Seen, x: SeenStop, all: boolean, cost: Cost): string[] {
  const { name } = h.tongue, days = x.days === 0 ? "no days" : s(x.days, "day"), last = x.kind === "boss" && obs.act === obs.acts, bleeds = obs.blood - x.after.blood, out: string[] = [];
  const who = x.group === null ? "" : `: ${groupName(h, x.group, obs.difficulty)}`;
  out.push(`${x.id} ${stopName(x, obs.act, obs.acts)}${who}. ${big(days)} from here${x.halts === null ? "" : `, but you stop at ${x.halts} first`}; ${s(Math.max(0, x.after.lights - x.after.relit), "light")} left then${x.after.relit > 0 ? ` and ${x.after.relit} for what you carry` : ""}${x.after.harder > obs.siege.harder ? `, and each ship's first blow is ${x.after.harder} larger` : ""}.${bleeds > 0 ? ` No light is left to lose: it costs ${bleeds} blood.` : ""} Ways: ${x.lanes.map((l) => `${l.to} (${s(l.days, "day")})`).join(", ")}.`);
  if (x.returns !== null) out.push(`   ${h.said.COMES_BACK.line(x.returns)}`);
  if (x.group === null) out.push(`   ${STOPS[x.kind] ?? ""}${x.kind === "quiet" ? ` ${heals(h, obs, x)}` : ""}`);
  else {
    const kinds = [...new Set(x.foes.map((f) => f.id))], hard = obs.difficulty === "hard" ? { hard: true as const } : {};
    const asks = kinds.flatMap((id) => { const k = h.engine.kindIn(h.book.door.known, hard, id); return k?.asks === undefined ? [] : [`${name(id)}: ${h.fill(k.text, k.n ?? {})}${k.asks.icon === "catch" ? ` Its pull is ${k.pull}.` : ""}`]; });
    const later = x.foes.filter((f) => f.comes !== undefined).map((f) => `${name(f.id)} comes in turn ${f.comes}`);
    out.push(`   ${[...(x.kind === "hard" && x.meets === null ? ["It strikes hard, and can take half your blood."] : []), ...(x.meets === null ? [] : [cost(x)]), ...(x.kind === "fight" ? [] : [`Ships: ${counted(x.foes.map((f) => name(f.id)))}.`].filter((l) => l !== `Ships: ${groupName(h, x.group!, obs.difficulty)}.`)), ...asks, ...(later.length === 0 ? [] : [`${list(later)}.`]), ...(x.back ?? []).map((b) => `${name(b.kind)} comes back there${b.blood > 0 && obs.difficulty !== "hard" ? ` with the ${b.blood} blood it took` : ""}.`), ...(last ? [hullLine(h, obs, x)] : [])].join(" ")}`);
    if (x.pays !== null) {
      const { shows, eat, strip, feasts, kept, person, arm } = x.pays, parts = [...new Set(x.foes.flatMap((f) => f.parts))];
      const gives = kept?.all === true ? `This ship leaves only one wreck, and ${name(kept.by)} keeps it.` : `Each wreck you hold${kept === null ? "" : ` but the smallest, which ${name(kept.by)} keeps,`} gives one of ${shows.join(" or ")} parts, ${eat} blood ${feasts ? "and" : "or"} ${s(strip, "container")}.`;
      out.push(`   ${gives}${arm ? " You grow another arm." : ""}${person === null ? "" : person.is === "person" ? ` Its prisoner asks to come aboard: ${whoLine(h, person.id!)}` : person.is === "stranger" ? " Somebody asks to come aboard." : ` ${s(person.n ?? 0, "container")} lie there.`}`);
      if (kept?.all !== true && parts.length > 0) out.push(`   May carry: ${parts.map((id) => (all ? partLine(h, { id, level: 0, way: null }) : name(id))).join(all ? "\n      " : ", ")}${all ? "" : "."}`);
    }
  }
  const { told } = x, empty = out.indexOf("   ");
  if (empty >= 0) out.splice(empty, 1);
  if (told?.deals) out.push(...told.deals.map((d) => `   ${name(d.who)} wants ${s(d.price, "container")} for: ${goodsLine(h, d.goods)}`));
  if (told?.things) out.push(...told.things.map((t) => `   There lies ${thingLine(h, t)}`));
  if (told?.people) out.push(...told.people.map((id) => `   In it: ${whoLine(h, id)}`));
  if (told?.of === "boss") out.push(`   ${h.said.BEGIN_WORDS["weak"]}.`);
  return out;
}
const heals = (h: Hold, obs: Seen, x: SeenStop): string => { const n = Math.round(h.book.numbers.heal * obs.rules["heal"]!), lacks = obs.bloodMax - x.after.blood; return `A day there gives ${n} blood.${lacks <= 0 ? " You lack none." : lacks < n ? ` You lack ${lacks}.` : ""}`; };
function hullLine(h: Hold, obs: Seen, x: SeenStop): string {
  const k = h.engine.kindIn(h.book.door.known, obs.difficulty === "hard" ? { hard: true } : {}, x.foes[0]?.id ?? "");
  return `${k === undefined || k.tally === true ? "" : `It has ${h.fullHull(k, obs.rules["foeHull"]!)} hull. `}${x.after.lights <= 0 ? "If you go now, no light is left to help in the last fight." : `If you go now, the lights take ${x.after.lights} hull off the last ship every turn.`}${obs.difficulty === "hard" ? " Another ship lies behind it and comes when the first one breaks." : ""}`;
}

function chartLines(h: Hold, obs: Seen, all: boolean, cost: Cost): string[] {
  const stops = [...obs.chart.stops].sort((a, b) => a.x - b.x), here = stops.find((x) => x.here)!, ahead = stops.filter((x) => !x.been && x.kind !== "gate");
  const parts = [...new Set(ahead.filter((x) => x.open && x.pays?.kept?.all !== true).flatMap((x) => x.foes.flatMap((f) => f.parts)))];
  return [
    `THE CHART. You are at ${here.id}. Ways from here: ${here.lanes.map((l) => `${l.to} (${s(l.days, "day")})`).join(", ")}. You can sail through stops you have made (${stops.filter((x) => x.been).map((x) => x.id).join(", ")}), and only a stop ahead that no other lies before can be gone to.`,
    "", "Stops ahead, from the way in to the way out:", ...ahead.flatMap((x) => stopLines(h, obs, x, all, cost)),
    ...(all || parts.length === 0 ? [] : ["", "The parts that ships at the stops you can go to now may carry (show --all has the rest):", ...parts.map((id) => `  ${partLine(h, { id, level: 0, way: null }, false)}`)]),
  ];
}

// ---------------------------------------------------------------------------
// The other pages: a head, and what stands beside each thing that can be done.

type Body = { readonly head: readonly string[]; readonly beside?: (key: string) => string; readonly shut?: readonly string[] };
const shutLine = (what: string, why: string | null): string => `Not now: ${what} (${WHY[why ?? ""] ?? why}).`;

function bodyOf(h: Hold, obs: Seen, page: Exclude<Page, { kind: "fight" }>): Body {
  const { name } = h.tongue, inDeck = (uid: string): CardInDeck => obs.deck.find((c) => c.uid === uid)!, free = Math.max(0, obs.racks.free);
  const takes = free > 0 ? `A part takes a cubicle for good. ${s(free, "cubicle is", "cubicles are")} free.` : "No cubicle is free. You say what is cut loose for a part.";
  const cost = (days: number, a: { readonly lights: number; readonly harder: number; readonly blood: number }): string => `${s(days, "day")}: ${s(Math.max(0, a.lights), "light")} left then${a.harder > obs.siege.harder ? `, and each ship's first blow ${a.harder} larger` : ""}`;
  switch (page.kind) {
    case "chart": return { head: [], beside: (key) => (key === "feed" && page.feed !== null ? `+${page.feed.n} blood, for ${s(page.feed.containers, "container")} and ${cost(page.feed.days, page.feed.after)}` : "") };
    case "wrecks": return {
      head: [`THE WRECKS. One thing for each wreck you hold. ${takes}`, ...page.wrecks.map((w, i) => `  Wreck ${i + 1}, ${name(w.foe)}${w.fate === null ? "" : `: ${{ graft: "grafted", eat: "eaten", strip: "stripped" }[w.fate] ?? w.fate}`}`), ...(page.kept ?? []).map((w) => `  ${name(w.by)} keeps the wreck of ${name(w.foe)}.`)],
      beside: (key) => { const [verb, i, id] = key.split(":"); return verb === "graft" ? partIs(h, page.wrecks[Number(i)]!.parts.find((c) => c.id === id)!) : verb === "eat" ? `+${page.eat} blood${page.feasts ? ` and ${s(page.strip.n, "container")}` : ""}` : `+${s(page.strip.n, "container")}`; },
      shut: page.strip.open || page.feasts ? [] : [shutLine("strip a wreck", page.strip.why)],
    };
    case "aboard": return { head: [page.who.length === 1 ? "SOMEBODY ASKS TO COME ABOARD." : "WHO COMES ABOARD?", ...(page.who.length > 1 ? ["One of them can, and whoever you leave is not met again."] : ["Whoever you leave is not met again."])], beside: (key) => (key === "nobody" ? "" : whoDoes(h, key.slice(4))) };
    case "arm": return { head: [`WHICH ARM DO YOU GROW? You have ${obs.arms.length}. ${page.kinds.every((k) => !("room" in (h.book.arms[k]?.fight?.on ?? {}))) ? "One more is a hand more each turn. " : ""}An empty hand moves into it for nothing, if it fits.`], beside: (key) => whoDoes(h, key.slice(4)) };
    case "parts": return { head: [`${page.from === "grow" ? "WHAT DO YOU GROW?" : "TAKE ONE."} ${takes}`], beside: (key) => (key === "none" ? "" : partIs(h, page.cards.find((c) => c.id === key.slice(5))!)) };
    case "room": return { head: [`WHAT GOES? ${page.card === null ? "You hold more than you have cubicles for: what you name is cut loose." : `${cardName(h, page.card)} needs a cubicle, and none is free: what you name is cut loose.`}`, ...(page.card === null ? [] : [`  ${partLine(h, page.card)}`])], beside: (key) => (key === "over:container" ? `you have ${obs.containers}` : partIs(h, inDeck(key.slice(5)))) };
    case "further": {
      const pays = [...(page.days > 0 ? [`takes ${s(page.days, "day")}`] : []), ...(page.price > 0 ? [`costs ${s(page.price, "container")}`] : [])], one = page.uid === null ? null : inDeck(page.uid);
      return { head: [`${one === null ? "WHICH PART GETS BETTER?" : `WHICH WAY DOES ${cardName(h, one).toUpperCase()} GET BETTER?`}${page.fuses === true ? " It gets better in both ways. Then you use up another part." : ""}${pays.length === 0 ? "" : ` It ${pays.join(" and ")}, once the way is chosen.`}`, ...(one === null ? [] : [`  Now: ${partLine(h, one, false)}`])],
        beside: (key) => (key === "back" ? "" : key.startsWith("pick:") ? partIs(h, inDeck(key.slice(5))) : partIs(h, { id: one!.id, level: 1, way: key.slice(4) as "own" | "metal", ...(one!.way === null ? {} : { both: true as const }) }, false)) };
    }
    case "home": {
      const head = page.days !== undefined ? `WHICH HAND DO YOU SEND OUT? It is back in ${s(page.days, "day")}, by itself.` : page.into !== undefined ? `WHICH PART IS USED UP for ${cardName(h, inDeck(page.into))}? It is gone for good.` : `WHICH PART DO YOU LEAVE HERE? It stays for good.${page.price > 0 ? ` It costs ${s(page.price, "container")}.` : ""} Only a part that joined on the way leaves a cubicle free.`;
      return { head: [head, ...page.brings.map((c) => `  ${h.said.COMES_BACK.where(c)}`)], beside: (key) => { if (key === "back") return ""; const c = page.cards.find((x) => x.uid === key.slice(5))!; return [partIs(h, inDeck(c.uid)), ...(c.frees && page.days === undefined ? ["Leaves a cubicle free."] : []), c.gives].filter((x) => x !== "").join(" "); } };
    }
    case "port": return {
      head: ["A DOCK. Each deal can be made once."],
      beside: (key) => { if (key === "leave") return ""; if (key === "home") return `${page.home.price === 0 ? "free" : `for ${s(page.home.price, "container")}`}. One part stays here for good; if it had a cubicle, that is free again. The next one to stay costs ${s(page.home.next, "container")}`; const d = page.deals.find((x) => x.key === key)!; return `${s(d.price, "container")} for ${d.goods.kind === "blood" ? `${d.gets} blood, which makes ${obs.blood + d.gets} of ${obs.bloodMax}` : goodsLine(h, d.goods)}`; },
      shut: [...page.deals.filter((d) => !d.open).map((d) => shutLine(`${name(d.who)}, ${s(d.price, "container")} for ${goodsLine(h, d.goods)}`, d.why)), ...(page.home.open ? [] : [shutLine("leave a part here", page.home.why)])],
    };
    case "quiet": return {
      head: [`THE DRIFT. The next thing you do here takes ${cost(page.days, page.after)}. The one after it takes ${s(page.days + 1, "day")}.`],
      beside: (key) => ({ heal: `+${page.heal.n} blood, which makes ${page.heal.to} of ${obs.bloodMax}`, further: "one part, in one of two ways", grow: `one of ${page.grow.n} of your own, better already${page.grow.overboard ? ". No cubicle is free: you say what is cut loose" : ""}` })[key] ?? "",
      shut: ([["lie still", page.heal], ["make a part better", page.further], ["grow a new part", page.grow]] as const).filter(([, x]) => !x.open).map(([what, x]) => shutLine(what, x.why)),
    };
    case "graveyard": return {
      head: [`A WRECK FIELD. Take what you can hold: ${page.held} of ${page.hands} hands full. ${takes}`, ...page.things.filter((t) => t.lifted).map((t) => `  Lifted: ${t.card !== null ? cardName(h, t.card) : name(t.salvage!)}`), ...(page.overboard > 0 ? [`  ${s(page.overboard, "cubicle")} too few for what is lifted: you say what is cut loose.`] : []), ...(page.behind > 0 ? [`  ${s(page.behind, "container")} of it would stay here: no cubicle is free.`] : [])],
      beside: (key) => (key === "done" ? "" : thingIs(h, page.things[Number(key.split(":")[1])]!, page.things[Number(key.split(":")[1])]!.words)),
      shut: page.things.filter((t) => !t.open).map((t) => shutLine(`lift ${thingLine(h, t, t.words)}`, t.why)),
    };
    case "signal": {
      const tale = h.signals[page.id]!, comes = (c: (typeof page.choices)[number]): string => [`Price: ${c.price === "" ? "nothing." : c.price}`, `Gain: ${c.gain === "" ? "nothing now." : c.gain}`, ...c.brings.map((b) => h.said.COMES_BACK.where(b)),
        // The part or the person that it gives by name stands beside it on the page.
        ...c.gives.flatMap(({ v, id, way = null }) => (id === undefined ? [] : v === "card" ? [`(${partLine(h, { id, level: way === null ? 0 : 1, way })})`] : v === "gain" ? [`(${whoLine(h, id)})`] : []))].join(" ");
      return { head: [`A SIGNAL: ${h.signalNames[page.id] ?? ""}. ${tale.says.join(" ")}`], beside: (key) => { const c = page.choices.find((x) => key === `choose:${x.id}`); return c === undefined ? "" : comes(c); }, shut: page.choices.filter((c) => !c.open).map((c) => shutLine(`${tale.choices.find((x) => x.id === c.id)!.label}. ${comes(c)}`, c.why)) };
    }
    case "seam": return { head: [`THE END OF ACT ${obs.act}. On the way to ${ACTS[obs.act] ?? "Viviston"} ${page.mends} blood comes back. ${s(obs.lights, "light")} left, ${s(obs.containers, "container")} aboard.`] };
    case "end": return { head: [page.won ? `DELIVERED. The run is won: ${s(page.arrived, "container")} arrived, ${s(obs.lights, "light")} still lit.` : `LOST, in act ${obs.act} on day ${obs.day}. The run is over.`] };
  }
}

/** The whole screen. `all`: the rules, every part and person with their words, and every stop with all that it may carry. */
export function screenOf(h: Hold, state: RunState, all = false, cost: Cost = (stop) => costLine(h, stop)): string {
  const obs = h.run.observe(state), page = pageOf(obs), offers = offersOn(h, state, obs), out = [...top(h, obs, inFight(state) === null ? null : (page as Extract<Page, { kind: "fight" }>).fight)];
  if (page.kind === "fight") out.push("", ...fightScreen(h, obs, page, offers));
  else {
    const { head, beside = () => "", shut = [] } = bodyOf(h, obs, page), listed = offers.filter((o) => o.listed);
    out.push(...hers(h, obs), "", ...(page.kind === "chart" ? chartLines(h, obs, all, cost) : head));
    if (listed.length > 0) out.push("", "What you can do now:", ...listed.map((o, i) => { const more = beside(o.key); return `  ${i + 1}. ${o.words}${more === "" ? "" : /^Price/.test(more) ? `. ${more}` : `: ${more}`}`; }), ...shut.map((l) => `  ${l}`));
  }
  if (all) out.push("", ...everything(h, obs, page, cost));
  return out.join("\n");
}
function everything(h: Hold, obs: Seen, page: Page, cost: Cost): string[] {
  const kinds = [...new Map(obs.deck.map((c) => [cardName(h, c), c])).values()];
  return [
    "THE RULES", ...rulesText(h), "", "ALL YOUR PARTS", ...kinds.map((c) => { const n = obs.deck.filter((x) => cardName(h, x) === cardName(h, c)).length; return `  ${n === 1 ? "" : `${n} x `}${partLine(h, c)}${obs.deck.some((x) => cardName(h, x) === cardName(h, c) && x.from !== "start") ? " Takes a cubicle." : ""}`; }),
    ...(obs.people.length === 0 ? [] : ["", "ABOARD", ...obs.people.map((p) => `  ${whoLine(h, p.id)}`)]),
    ...(obs.arms.every((a) => a === "plain") ? [] : ["", "YOUR ARMS", ...[...new Set(obs.arms)].filter((a) => a !== "plain").map((a) => `  ${whoLine(h, a)}`)]),
    ...(page.kind === "chart" || page.kind === "end" ? [] : ["", "STILL AHEAD ON THE CHART", ...obs.chart.stops.filter((x) => !x.been && x.kind !== "gate").sort((a, b) => a.x - b.x).flatMap((x) => stopLines(h, obs, x, true, cost))]),
  ];
}

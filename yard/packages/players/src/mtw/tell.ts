// The screen in words, out of a page and nothing else: what the page's type (page.ts) does not hold cannot be told here.

import { big, list } from "../hold/say.ts";
import type { Act, Between, Button, Calendar, CardOn, FightPage, HandCard, Line, MtwPage, Offer, Someone, Thing, Tried } from "./page.ts";
import type { TriedPage } from "./page-of.ts";

const of = <T>(xs: readonly T[] | undefined): readonly T[] => xs ?? [];
const line = (...parts: readonly (string | undefined | false)[]): string => parts.filter((x) => typeof x === "string" && x !== "").join(" ");
const count = (n: number): string => n.toLocaleString("en-US");
const thing = ({ name, says }: Thing): string => `${name}: ${says}`;

const brief = (b: Button): string => [b.gives, b.left, b.costs, b.then].filter((x) => x !== undefined).join(", ");
const button = (name: string, b: Button): readonly string[] => [`${name}: ${brief(b)}`, ...of(b.note).map((x) => `  ${x}`)];
/** What every note says of the same thing, and stands under the list of what can be done instead. */
const BY_HAND = /^(Open to relocation|Drag |Press him and he sits down, and works no more)/;

function someone(m: Someone, row: boolean): string {
  const { week: w } = m;
  return line(
    `${m.name}${m.many === undefined ? "" : ` ×${m.many}`}${m.step === undefined ? "" : `, step ${m.step}`}:`, m.does === undefined ? undefined : `${m.does}${m.was === undefined ? "" : ` (${count(m.was)} before it grew)`}.`,
    w === undefined ? undefined : `${count(w.free)}${w.then === undefined ? "" : ` › ${count(w.then)}`} h free of ${count(w.of)}${w.weeks === undefined ? "" : `, +${w.weeks} ${w.weeks === 1 ? "week" : "weeks"}`}.`, row && m.cans !== undefined ? `${m.cans} ${m.cans === 1 ? "can" : "cans"}.` : undefined,
    m.on === undefined ? undefined : `[${m.on.join(" | ")}]`, ...m.note.filter((x) => !BY_HAND.test(x)),
  );
}
const table = (xs: readonly Thing[], whose: string): readonly string[] => (xs.length === 0 ? [] : [`  On ${whose} table: ${xs.map((x) => `${x.name} (${x.says})`).join("; ")}`]);
const rows = ({ room, row }: Pick<FightPage, "room" | "row">): readonly string[] => [
  "", "The room, from left to right:", ...room.who.map((m, i) => `  ${i + 1}. ${someone(m, false)}`), ...table(room.table, "their"),
  "", `Your row, from left to right:${row.seats === undefined ? "" : ` ${row.seats.name}. ${row.seats.says}`}`, ...row.who.map((m, i) => `  ${i + 1}. ${someone(m, true)}`), ...table(row.table, "your"),
];

/** What only says again what the act is called. */
const AGAIN: Readonly<Record<string, RegExp>> = { press: /goes first$/, sit: / (sits|is up)$/, home: /goes home$/, card: /^\S.*: outdone by [^,]*$/ };
const again = (a: Act, x: string): boolean => (a.kind === "card" ? (/ outdoes /.test(a.says) && AGAIN["card"]!.test(x)) || (a.says.startsWith("Set down ") && /sits down$/.test(x)) : AGAIN[a.kind]?.test(x) === true);
/** What an act would do: at once, and then what the buttons say where that is something else. */
function tried(a: Act, t: Tried): string {
  // The energy it takes stands with the card.
  const now = of(t.now).filter((x) => !again(a, x)).filter((x) => !/^energy \d+ › \d+$/.test(x) || Number(/› (\d+)/.exec(x)![1]) > Number(/^energy (\d+)/.exec(x)![1])), buttons = [...(t.end === undefined ? [] : [`END TURN ${brief(t.end)}`]), ...(t.night === undefined ? [] : [`OVERTIME ${brief(t.night)}`])];
  if (t.wins === true) return [...now, "it wins"].join("; ");
  return [...(now.length === 0 ? [] : [now.join("; ")]), ...buttons, ...(buttons.length === 0 ? ["both buttons as they are"] : []), ...(t.draws === undefined ? [] : [t.draws])].join(" | ");
}

const cost = (n: number | undefined): string => (n === undefined ? "can't be played" : `${n} energy`);
const numbered = (acts: readonly Act[]): ((a: Act) => string) => { const listed = acts.filter((a) => a.unlisted === undefined); return (a) => (a.unlisted === true ? "-" : `${listed.indexOf(a) + 1}.`); };
const shown = (a: Act): boolean => a.unlisted === undefined || a.tried !== undefined;
const act = (n: string, a: Act): string => ` ${n} ${a.says}${a.undoes === undefined ? "" : ` (takes back "${a.undoes}")`}${a.tried === undefined ? "" : `: ${tried(a, a.tried)}`}`;

/** The ways to play one card. Those that come to the same stand on one line, the first with what they come to: a row of eight has nine places to sit down on. */
function ways(all: readonly Act[], n: (a: Act) => string): readonly string[] {
  const by = new Map<string, Act[]>();
  for (const a of all) { const to = a.tried === undefined ? a.says : tried(a, a.tried); by.set(to, [...(by.get(to) ?? []), a]); }
  // Of a second way only what is otherwise, from its "behind", "on" or "outdoes" on.
  const short = (a: Act, first: Act): string => { let i = 0; while (i < first.says.length && first.says[i] === a.says[i]) i++; const from = first.says.lastIndexOf(" ", i - 1) + 1, whole = a.says.slice(0, from), lead = /(?:(?:behind|on|outdoes|and|in place of) )?(?:the )?$/.exec(whole)![0]; return a.says.slice(from - lead.length); };
  return [...by.values()].map(([first, ...rest]) => `   ${act(n(first!), { ...first!, says: `${first!.says}${rest.length === 0 ? "" : `, or ${rest.map((a) => `${n(a)} ${short(a, first!)}`).join(", ")}`}` })}`);
}
function hand(f: FightPage, acts: readonly Act[]): readonly string[] {
  const n = numbered(acts), its = (c: HandCard): readonly Act[] => acts.filter((a) => a.card === c.id && shown(a)), many = (c: HandCard): readonly string[] => ((some) => (some.length === 0 || some.some(shown) ? [] : [`    Name two of them, as in "${some[0]!.says}". "try" says what one pair would change, and show --moves what each would.`]))(acts.filter((a) => a.card === c.id)), more = (c: HandCard): number => f.hand.filter((x) => x.like === c.id).length;
  const first = (c: HandCard): HandCard => f.hand.find((x) => x.like === undefined && x.cost === c.cost && x.says === c.says && x.note === c.note && x.cannot === c.cannot)!;
  if (f.hand.length === 0) return ["Your hand is empty."];
  return [
    `Your hand${f.review === undefined ? "" : `. ${f.review}`}`,
    // Of several that do the same under other names the ways to play one of them are told.
    ...f.hand.filter((c) => c.like === undefined && first(c) === c).flatMap((c) => ((all) => [line(`  ${list(all.map((x) => `${more(x) > 0 ? `${more(x) + 1} × ` : ""}${x.name}`))} (${cost(c.cost)}${all.length > 1 ? " each" : ""}):`, c.says, c.note, c.cannot === undefined ? undefined : `Not now: ${c.cannot}`), ...ways(its(c), n), ...many(c)])(f.hand.filter((x) => x.like === undefined && first(x) === c))),
    ...of(f.off).map((x) => `  ${thing(x)}`),
  ];
}
function fight(f: FightPage, acts: readonly Act[]): readonly string[] {
  const { upstairs: up, asked } = f, n = numbered(acts), others = acts.filter((a) => a.card === undefined && shown(a) && a.kind !== "end" && a.kind !== "overtime"), kind = (k: string): readonly Act[] => others.filter((a) => a.kind === k), moves = acts.some((a) => a.kind === "move"), ends = acts.filter((a) => a.kind === "end" || a.kind === "overtime");
  return [
    line(`${f.name}, day ${f.day}.`, f.late === undefined ? undefined : `${f.late}.`, `The boss here: ${f.boss}.`, f.last === true && "The last boss.", f.noise === undefined ? undefined : `The noise: ${f.noise}.`),
    line(`Patience ${f.patience.now} of ${f.patience.most}${f.patience.then === undefined || f.patience.then === f.patience.now ? "" : `, to ${f.patience.then} with END TURN`}.`, f.shrug === undefined ? undefined : `Shrug ${f.shrug}.`, f.energy.now > f.energy.turn ? `Energy ${f.energy.now}, and ${f.energy.turn} more each day.` : `Energy ${f.energy.now} of ${f.energy.turn}.`, f.patience.note),
    ...(f.horn === undefined ? [] : [`The night bus is outside. The horn: ${f.horn.note}`]), "",
    ...(f.end === undefined ? [] : button("END TURN", f.end)), ...(f.night === undefined ? [] : button("OVERTIME", f.night)),
    ...(up === undefined ? [] : ["", `${up.says}:`, ...(up.boss === undefined ? [] : [`  Boss, ${up.boss.comes}: ${someone(up.boss, false)}`]), ...up.others.map((m, i) => `  ${i === 0 ? "next: " : ""}${someone(m, false)}`)]),
    ...rows(f),
    ...(asked === undefined ? [] : ["", `${asked.by} asks: "${asked.says}"`, ...asked.answers.map((a, i) => line(`  ${i + 1}. ${a.says}`, a.gnome === undefined ? undefined : `[the gnome stands here: ${a.gnome}]`, a.silent === undefined ? undefined : `[${a.silent}]`)), ...kind("answer").map((a) => `  ${act(n(a), a)}`)]),
    ...(f.stays === undefined ? [] : ["", "Until you have won:", ...f.stays.map((x) => `  ${thing(x)}`)]),
    "", ...hand(f, acts), `Draw pile, in no order: ${f.piles.draw.length === 0 ? "empty" : counted(f.piles.draw)}. Discard pile: ${f.piles.gone.length === 0 ? "empty" : counted(f.piles.gone)}.`,
    "", "What else you can do:", ...ends.map((a) => act(n(a), a)), ...others.filter((a) => a.kind !== "answer").map((a) => act(n(a), a)),
    ...(moves && kind("move").length === 0 ? [`  Relocate anybody but the boss, in either row (${f.energy.relocates} energy): "move the Lawyer behind Doug", "move the Lawyer to the front". "try" says what one of them would change, and show --moves what each would.`] : []),
  ];
}
const counted = (names: readonly string[]): string => [...names.reduce((by, x) => by.set(x, (by.get(x) ?? 0) + 1), new Map<string, number>())].map(([x, k]) => (k === 1 ? x : `${k} ${x}`)).join(", ");

const card = (c: CardOn): string => line(`${c.name}${c.cost === undefined ? "" : ` (${c.cost} energy)`}${c.rarity === undefined ? "" : `, ${c.rarity}`}:`, c.says, c.better === undefined ? undefined : `[Underlined${c.better.cost !== undefined && c.better.cost !== c.cost ? ` (${c.better.cost} energy)` : ""}: ${c.better.says}]`, c.works === undefined ? undefined : `[Has to do with ${c.works.length} of yours: ${list(c.works)}]`);
const inList = (l: Line): string => `  ${l.n === undefined ? "" : `${l.n} × `}${card(l)}${l.rests === true ? " [has the day off in the next fight]" : ""}`;
const offer = (o: Offer): string => line(`  ${o.card !== undefined ? card(o.card) : o.thing !== undefined ? thing(o.thing) : `${o.name}:`}`, ...of(o.says), o.price === undefined ? undefined : `$${o.price}${o.sale === true ? ", half price" : ""}.`, o.cannot === undefined ? undefined : `Not now: ${o.cannot}`);
function between(b: Between, acts: readonly Act[]): readonly string[] {
  const listed = acts.filter((a) => a.unlisted === undefined);
  return [
    ...(b.place === "map" ? [] : [`${b.title}${/[.?!]$/.test(b.title) ? "" : "."}`]), ...of(b.says).map((x) => `  ${x}`), ...of(b.offers).filter((o) => o.card !== undefined || o.thing !== undefined || o.says !== undefined || o.cannot !== undefined).map(offer), ...of(b.list).map(inList),
    ...(listed.length === 0 ? [] : ["", "What you can do now:", ...listed.map((a, i) => act(`${i + 1}.`, a))]),
  ];
}
const calendar = (m: Calendar): readonly string[] => [
  `The calendar of ${m.day}: ${m.land === undefined ? "" : `${m.land.name} (${m.land.says}), `}${m.city}.${m.sight === undefined ? "" : ` ${m.sight}`} Last appointment: ${m.boss.name}. ${m.boss.says}`, "The arrow says to which stops of the next hour the way leads:",
  // What is the same of every stop of its kind is said once.
  ...m.stops.map((x) => `  ${x.id} ${x.hour} ${x.name}${x.name === x.kind ? "" : ` (${x.kind})`}${x.been === true ? " [you were here]" : x.open === true ? " [you can go there now]" : ""}${x.name === x.kind ? "" : `: ${x.says}`}${x.to === undefined ? "" : ` -> ${x.to.join(", ")}`}`),
  ...[...new Map(m.stops.filter((x) => x.name === x.kind).map((x) => [x.kind, x.says])).entries()].map(([kind, says]) => `  ${kind}: ${says}`),
];

/** The screen of a page. It takes the page and nothing else, which is what keeps the two alike. */
export function tell(page: MtwPage): string {
  const { run: r, at, acts, map } = page, f = at.place === "fight" ? (at as FightPage) : null;
  return [
    ...(page.line === undefined ? [] : [`After line ${page.line} of the log.`]),
    line(`Act ${r.act} of ${r.acts}, on ${big(r.difficulty)}.`, f === null ? `Patience ${r.patience.now} of ${r.patience.most}.` : undefined, `Petty cash $${r.money}.`, `Your list: ${r.deck} lines.`, f === null ? r.starts : undefined),
    ...(r.wears.length === 0 ? [] : [`You wear: ${r.wears.map(thing).join(" ")}`]), ...(r.bag === undefined || f !== null ? [] : [`In your bag: ${r.bag.map(thing).join(" ")}`]), ...of(r.later).map((x) => `Still to come: ${thing(x)}`), "",
    ...(f !== null ? fight(f, acts) : [...(at.place === "map" && map !== undefined ? calendar(map) : []), ...between(at as Between, acts)]),
    ...(r.list === undefined ? [] : ["", "Your list:", ...r.list.map(inList), ...(r.crossed === undefined ? [] : [`  Crossed off: ${r.crossed.join(", ")}.`])]), ...(map !== undefined && at.place !== "map" ? ["", ...calendar(map)] : []),
    ...(page.rules === undefined ? [] : ["", "The rules:", ...page.rules.map((x) => `${x.name}. ${x.says.replace(/\n/g, " ")}`)]), ...(page.words === undefined ? [] : ["", "The words:", ...page.words.map((x) => `${x.name}. ${x.says.replace(/\n/g, " ")}`)]),
  ].join("\n");
}
/** What `try` says. */
export function tellTried({ act: a, tried: t, rows: then }: TriedPage): string {
  const buttons = [...(t.end === undefined ? [] : button("END TURN", t.end)), ...(t.night === undefined ? [] : button("OVERTIME", t.night))];
  return [`Nothing is done yet. ${a}:`, ...of(t.now).map((x) => `  ${x}`), ...(t.wins === true ? ["  It wins."] : []), ...(t.draws === undefined ? [] : [`  ${t.draws}`]), ...buttons, ...(then === undefined ? [] : rows(then))].join("\n");
}

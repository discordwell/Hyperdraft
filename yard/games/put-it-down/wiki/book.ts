// What the frame of the wiki in the game is filled with (packages/shell/src/wiki/frame/), read out of the rules: `wiki/entries.json` beside the page.
// build.ts writes it. It is no entries.ts by name: that file tells the shell's build to make the entries out of a pack of core's, and this game's rules are its own.

import { type Address, type Ask, type CardEntry, type Course, type Entries, type EventEntry, type FightEntry, type FoeEntry, type Marked, type RelicEntry, type Row, type Step, type TurnSign, type WordEntry, noEntries } from "../../../packages/wiki/src/entries.ts";
import { type AskPage, questionLine } from "../../../packages/wiki/src/registry.ts";
import { type Named, foeGoal, markerOf, nameGoal, wordGoal } from "../../../packages/wiki/src/made/mark.ts";
import { MORNING, TURN_MINUTES, book } from "../content/index.ts";
import { ARTIFACTS } from "../content/artifacts.ts";
import { EVENTS } from "../content/events.ts";
import { RESTS, TELLS, TO_AN_ACT, TURN } from "../content/says.ts";
import { BOOK } from "../content/house.ts";
import { GROUP_NAMES, NAMES, STOPS, WAY, stopIn, words } from "../content/words.ts";
import { type Count, type Fight, TIRE, isThing } from "../fight/beam.ts";
import { type By, CARDS, KEPT, type Per } from "../fight/cards.ts";
import { door, makes, wants } from "../fight/door.ts";
import { GROUPS, KINDS, LATER, NAPS, NOON, UPPER, WET, behind, everySo, laterOn, tiredOn } from "../fight/foes.ts";
import { meansOf, willOf } from "../fight/means.ts";
import { hints } from "./hints.ts";
import { ASKS, CORNERS, DOES, STEP, ask, slidesOf } from "./pages.ts";
import { QUESTIONS } from "./questions.ts";
import { terms } from "./terms.ts";

const TITLE = ask.title;

// ---- words that lead somewhere ---------------------------------------------------------------------------------------

const people = Object.entries(KINDS).filter(([, k]) => k.thing !== true);
const cards = KEPT, things = Object.keys(ARTIFACTS) as (keyof typeof ARTIFACTS)[];
const nameOf = (id: string): string => NAMES[id] ?? id;
const named: readonly Named[] = [...cards.map((id) => ({ to: `c:${id}` as const, id })), ...things.map((id) => ({ to: `r:${id}` as const, id })), ...Object.keys(EVENTS).map((id) => ({ to: `v:${id}` as const, id }))].map(({ to, id }) => ({ to, name: nameOf(id), act: 1 }));
const foes = new Set(people.map(([, k]) => k.name));
const marker = markerOf(
  [...terms.terms.map((t) => wordGoal(`t:${t.id}`, t.forms ?? [t.name], TITLE)), ...named.map((n) => nameGoal(n.to, n.name, TITLE)), ...people.map(([id, k]) => foeGoal(`e:${id}`, k.name, TITLE, foes, 1))],
  new Map(named.map((n) => [n.name, n])),
  // A key that is called by one word is not meant where that word opens a sentence: "Shove him into the next one".
  new Set(named.filter((n) => !n.name.includes(" ")).map((n) => n.to)),
);
const { mark } = marker;
/** The first sentence, and what comes after it. */
const parted = (line: string): readonly [string, string] => ((at) => (at < 0 ? [line, ""] : [line.slice(0, at + 1), line.slice(at + 2)]))(line.search(/[.?!] /));
const low = (name: string): string => `${name.charAt(0).toLowerCase()}${name.slice(1)}`;
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

// ---- keys ------------------------------------------------------------------------------------------------------------

const PAYS: Readonly<Record<By, string>> = { his: "His", hers: "Hers", both: "Of both" };
/** What a key counts, in this fight or in the deck. */
const counts = (id: string): readonly Count[] => {
  const of: Readonly<Record<string, Count>> = { fro: "swing", hit: "crate", tune: "music", worn: "rung" };
  return [...new Set((words.face(id, 0).does as readonly { readonly v: string; readonly per?: Per }[]).flatMap((u) => of[u.v] ?? (u.v === "chorus" && u.per !== undefined && u.per !== "one" && u.per !== "sits" ? u.per : [])))];
};
const COUNTED: Readonly<Record<Count, string>> = { swing: "a second throw", crate: "crates", music: "music", rung: "broken rungs" };
/** The way to win a key belongs to is the build most of that way's keys are of. */
const buildOf = (way: (typeof hints.ways)[number]): string => {
  const n = new Map<string, number>();
  for (const id of way.cards ?? []) n.set(CARDS[id]!.build, (n.get(CARDS[id]!.build) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1])[0]![0];
};
const ways = hints.ways.map((way) => ({ ...way, group: buildOf(way) }));
const goesOf = (id: string): readonly Row[] => {
  const row = (head: string, of: readonly Address[]): readonly Row[] => (of.length === 0 ? [] : [{ head, with: of.slice(0, 5) }]);
  const others = cards.filter((x) => x !== id).sort((a, b) => Number(CARDS[a]!.rarity === "starter") - Number(CARDS[b]!.rarity === "starter"));
  return [
    ...counts(id).flatMap((c) => row(`It pays for ${COUNTED[c]}. These bring them:`, others.filter((x) => makes(x, 0).includes(c)).map((x): Address => `c:${x}`))),
    ...makes(id, 0).filter((c) => !counts(id).includes(c)).flatMap((c) => row(`It brings ${COUNTED[c]}. These pay for them:`, others.filter((x) => counts(x).includes(c)).map((x): Address => `c:${x}`))),
    ...row("On the lid it goes well with:", ways.filter((w) => w.group === CARDS[id]!.build).flatMap((w) => (w.relics ?? []).map((r): Address => `r:${r}`))),
  ].slice(0, 3);
};
const keyOf = (id: string): CardEntry => {
  const c = CARDS[id]!, tiers = [0, ...c.up.map((_, i) => i + 1)].map((level) => ((v) => ({ name: `${v.name}${"+".repeat(level)}`, ...(v.cost === null ? {} : { cost: String(v.cost) }), text: [{ text: mark(v.text, `c:${id}`) }] as const }))(words.card(id, level)));
  const starts = book.starter.filter((x) => x === id).length, goes = goesOf(id);
  return {
    id, name: nameOf(id), kind: c.cost === null ? "" : PAYS[c.by], rarity: c.rarity, ...(c.build === "curse" ? {} : { group: c.build }), tiers: tiers as unknown as CardEntry["tiers"],
    words: marker.words(...tiers.map((t) => t.text[0].text)), ...(goes.length === 0 ? {} : { goes }), ...(starts === 0 ? {} : { starts }),
  };
};

// ---- people ----------------------------------------------------------------------------------------------------------

const { regular, hard } = book.numbers.foeHits;
/** How many floors are below the first one a group is met on. */
const under = (group: string): number => (GROUPS[group]!.act === 1 ? 0 : group === "corner" ? 2 * TO_AN_ACT - 1 : NAPS[group] === undefined ? WET : NOON);
/** How many turns of a fight are told. */
const TOLD = 4;
/** A fight as it goes if nobody is thrown, and the two carry whatever there is. */
function goes(group: string, times: number): readonly Fight[] {
  const { act, rank, foes: who } = GROUPS[group]!, strong = { ...book.numbers.rules, his: 99, hers: 99, foeHits: times };
  let f = door.start({ seed: 1, act, rank, group, foes: who, deck: [], artifacts: [], health: book.numbers.health, healthMax: book.numbers.health, own: { late: false, floor: under(group) }, rules: words.rules({ offer: 0, mends: 0, price: 1, rest: 1, ...strong }, []) });
  return Array.from({ length: TOLD }, () => ((now) => ((f = door.step(f, { key: "end", kind: "end", moves: false, text: "" }).state), now))(f));
}
/** What stands over a head, with what is said to whoever points at it. */
const signOf = (f: Fight, uid: string): readonly TurnSign[] => ((m) => (m === null ? [] : [{ sign: m.glyph, say: willOf(f, uid), ...(m.more !== undefined ? { n: `${m.more}` } : m.weight > 0 ? { n: `${m.weight}` } : {}) }]))(meansOf(f, uid));
/** Who came out of the lift since the turn before. */
const cameOut = (seen: readonly Fight[], i: number): readonly TurnSign[] => {
  const before = new Set(seen[i - 1]?.who.map((w) => w.uid));
  const fresh = i === 0 ? [] : seen[i]!.who.filter((w) => !isThing(w) && !before.has(w.uid));
  return fresh.map((w) => ({ sign: "door", say: `${KINDS[w.id]!.name} gets out of it.` }));
};
const sameAs = (a: Course, b: Course): boolean => JSON.stringify(a) === JSON.stringify(b);
const KIND = { fight: "plain", hard: "hard", boss: "boss" } as const;
/** From which floor on so many wait behind the doors. */
const from = (n: number): number => Array.from({ length: TO_AN_ACT }, (_, i) => i).find((i) => laterOn(i) >= n)! + 1;
/** And in a group of its own: "one from floor 2 on, two from floor 6 on". */
const waitFrom = (group: string, on: boolean): string => Array.from({ length: TO_AN_ACT - 1 }, (_, i) => [i + 1, behind(group, i, on).length, i === 0 ? 0 : behind(group, i - 1, on).length] as const).filter(([, n, was]) => n > was).map(([floor, n]) => `${["one", "two", "three"][n - 1]} from floor ${floor} on`).join(", ");
const fightOf = (id: string): FightEntry => {
  const g = GROUPS[id]!, on = [goes(id, regular), goes(id, hard)] as const, later = LATER[id] ?? [];
  const course = (seen: readonly Fight[], nth: number, foe: string): Course => {
    const who = seen[0]!.who.filter((w) => !isThing(w))[nth];
    return { turns: seen.map((f, i) => ({ signs: KINDS[foe]!.way === "lift" ? cameOut(seen, i) : who !== undefined && f.who.some((w) => w.uid === who.uid) ? signOf(f, who.uid) : [] })) };
  };
  const bodies = g.foes.filter((foe) => KINDS[foe]!.way !== "lift");
  let nth = 0;
  return {
    id, name: GROUP_NAMES[id]!, act: g.act, kind: g.soft === true ? "first" : KIND[g.rank], 
    rows: g.foes.map((foe) => {
      const at = bodies.includes(foe) ? nth++ : 0, [r, h] = on.map((seen) => course(seen, at, foe)) as [Course, Course];
      return { foe, regular: r, ...(sameAs(r, h) ? {} : { hard: h }) };
    }),
    lines: later.length === 0 ? [] : [`Behind the doors: ${mark(later.map((x) => low(KINDS[x]!.name)).join(", then "))}.${g.act > 1 ? "" : ` ${waitFrom(id, false) === waitFrom(id, true) ? `${cap(waitFrom(id, true))}.` : `On Regular ${waitFrom(id, false)}. On Hard ${waitFrom(id, true)}.`}`}`],
  };
};
const fights = Object.keys(GROUPS).map(fightOf);

/** How much he wants it on the first floor of an act and on the last one with people on it. */
const wanted = (want: number, on: "regular" | "hard", act = 1): readonly [number, number] => [0, BOOK.last - 1].map((row) => (act - 1) * TO_AN_ACT + row).map((floor) => Math.round(want * book.numbers.foeHits[on] * wants(floor, on === "hard"))) as unknown as readonly [number, number];
const personOf = ([id, k]: (typeof people)[number]): FoeEntry => {
  // What is said large of somebody goes as far as what he does when the turn ends.
  const lift = k.way === "lift", does = id === "cage" ? STEP : DOES[k.way], said = lift ? 1 : does.findIndex((l) => /turn ends/.test(l)) + 1 || 1, rule = does.slice(0, said).join(" "), rest = does.slice(said), [r, h] = [wanted(k.want, "regular"), wanted(k.want, "hard")];
  const in_ = fights.filter((f) => f.rows.some((x) => x.foe === id)), exact = [...(lift ? [] : [`Weighs ${k.weight}. ${slidesOf(k)}`]), ...rest, ...(lift ? [] : [`Wants it ${r[0]} on the first floor and ${r[1]} on the eleventh, on Hard ${h[0]} and ${h[1]}. In the afternoon ${wanted(k.want, "regular", 2).join(" to ")}, on Hard too.`])];
  return {
    id, name: k.name, act: 1, role: lift ? "boss" : "plain", health: lift ? { regular: "" } : { regular: `${r[0]} to ${r[1]}`, hard: `${h[0]} to ${h[1]}` },
    rule, hint: ASKS[id]!, aims: [id], exact: exact.map((l) => mark(l, `e:${id}`)), fights: in_.map((f) => f.id), words: marker.words(rule, ...exact),
  };
};

// ---- things on the lid, and who is met on the stairs -----------------------------------------------------------------

/** Whoever on the stairs gives it. */
const giver = (id: string): readonly Address[] => Object.entries(EVENTS).filter(([, e]) => e.choices.some((c) => (c.gain as readonly { readonly v: string; readonly id?: string }[]).some((u) => u.v === "gain" && u.id === id))).map(([e]): Address => `v:${e}`);
const thingOf = (id: (typeof things)[number]): RelicEntry => {
  const text = words.artifactWords(id), by = giver(id), of = ways.filter((w) => w.relics?.includes(id) === true);
  const goes: readonly Row[] = [...(by.length === 0 ? [] : [{ head: "You get it from:", with: by }]), ...of.map((w): Row => ({ head: `${w.name}: it goes well with these.`, with: (w.cards ?? []).slice(0, 5).map((c): Address => `c:${c}`) }))];
  return { id, name: nameOf(id), text: mark(text, `r:${id}`), rarity: ARTIFACTS[id].tier, words: marker.words(text), ...(goes.length === 0 ? {} : { goes: goes.slice(0, 3) }) };
};
const metOf = ([id, e]: [string, (typeof EVENTS)[string]]): EventEntry => ({
  id, name: nameOf(id), kind: "stairs", pic: `stop/${id}`, says: { text: e.says }, note: `Or walk on. ${TELLS.walk}`,
  ways: e.choices.map((c) => ({ name: e.named[c.id]!, asks: mark(words.words(c.price)), gives: mark(words.words(c.gain)) })),
});

// ---- words -----------------------------------------------------------------------------------------------------------

const AMONG = { piano: "The piano", people: "Who is on it", keys: "Your keys" } as const;
/** Where a word is listed, the sign the pages draw for it, and the place of those that are needed first. */
const WORDS: Readonly<Record<string, { readonly group: keyof typeof AMONG; readonly sign?: string; readonly first?: number }>> = {
  end: { group: "piano" }, slope: { group: "piano", sign: "slope", first: 1 }, rung: { group: "piano", sign: "health", first: 4 }, weight: { group: "piano", sign: "down", first: 3 }, strength: { group: "piano", sign: "energy" }, lid: { group: "piano", sign: "find" },
  slide: { group: "people", sign: "far", first: 2 }, want: { group: "people", sign: "putdown" }, hit: { group: "people", sign: "hitBy" }, inwards: { group: "people" }, crate: { group: "people", sign: "crate" }, swing: { group: "people", sign: "rock" },
  tune: { group: "keys", sign: "upgrade" }, music: { group: "keys", sign: "note" }, stays: { group: "keys" },
};
const wordOf = (t: (typeof terms.terms)[number]): WordEntry => ({ id: t.id, name: t.name, short: mark(t.short, `t:${t.id}`), exact: t.page.slice(1).map((l) => mark(l, `t:${t.id}`)), ...(terms.asks?.[`t:${t.id}`] === undefined ? {} : { asks: terms.asks[`t:${t.id}`]! }), ...WORDS[t.id] });

// ---- how it goes -----------------------------------------------------------------------------------------------------

/** A turn in three pictures of the game itself (12-28: a sign alone on black was taken for a picture that is missing). What a step opens with is its head. */
const HEADS = [["Play keys", "keys"], ["Pull one end down", "pull"], ["End the turn", "turn"]] as const;
const turn = TURN.map(({ says }, i): Step => (([head, scene]) => ({ head, text: mark(says.startsWith(`${head}. `) ? says.slice(head.length + 2) : says), scene: `how/${scene}` }))(HEADS[i]!));
const step = (head: string, text: string, ...signs: readonly string[]): Step => ({ head, text: mark(text), shows: signs.map((s) => `glyph:${s}`) });
/** "14 times, on Regular" beside "6 times" on Hard read as if Regular were the harder one, since it begins lower (12-28): so the numbers themselves. */
const further = ([r1, r11]: readonly [number, number], [h1, h11]: readonly [number, number]): string => `${r1} on the first floor and ${r11} on the eleventh, and on Hard ${h1} and ${h11}`;
const heavy: readonly Step[] = [
  step("Their arms tire", `${everySo(TIRE)} the piano weighs 1 more at each end.`, "down"),
  step("Somebody hears it", `Behind the doors others wait for a place on it: ${from(1) === 2 ? "one" : "more"} from floor ${from(1)} on, two from floor ${from(2)}, three from floor ${from(3)}.`, "door"),
  step("The upper floors", `From floor ${UPPER + 1} on the piano weighs 1 more at each end from the first turn on. Where the stairs say ${STOPS.hard.name}, the first of them gets on as the first turn ends.`, "geton"),
  step("Further up", `Each floor everybody wants it more. ${KINDS["sitter"]!.name} wants it ${further(wanted(KINDS["sitter"]!.want, "regular"), wanted(KINDS["sitter"]!.want, "hard"))}.`, "up"),
  step("Noon", `The morning has ${MORNING / 60} hours, and a turn takes ${TURN_MINUTES} minutes of it. After noon people are home, and each floor has one more of them. Beat the lift and you have five more hours, till five.`, "gold"),
  step("After the lift", `From floor ${NOON + 1} on the piano weighs ${tiredOn(NOON, false, false)} more at each end from the first turn on, on Hard ${tiredOn(NOON, true, false)}.`, "down"),
];
/** The lines of how to play that tell of the run, by what they tell of. */
const run: readonly Step[] = ([["A floor", 0, "floor"], ["Rungs and minutes", 4, "rungs"], ["A new key, and then the lift", 5, "lift"]] as const).map(([head, at, scene]) => ({ head, text: mark(hints.play[at]!), scene: `how/${scene}` }));

// ---- what one gets wrong ---------------------------------------------------------------------------------------------

/** The two as they were painted, one after the other beside what one gets wrong. */
const LOOKS = ["0/high", "1/low", "0/shoulder", "1/hip", "0/low", "1/shoulder", "0/hip", "1/rests", "0/glad", "1/glad"] as const;

/** What the signs over a head are called in the page's own table (client/glyphs.tsx, which only the page can read: change both). */
const SIGNS: Readonly<Record<string, string>> = {
  settles: "Settles down", crate: "Crate", runs: "Runs to the other end", jumps: "Jumps", tugs: "Pulls at it", hangs: "Hangs from it", plays: "Plays, and they want it more", tobed: "Goes to the middle seat, to sleep", climbsout: "Climbs out of the piano", sleeps: "Sleeps", geton: "Gets on", uphill: "Goes up it", door: "Behind the door",
};
const rest = (book.rest ?? []).filter((r) => RESTS[r.id] !== undefined).map((r) => mark(`${RESTS[r.id]}: ${words.words(r.does)}`));
/** As it is said in the morning: on wet stairs a sentence more stands under each. */
const said = new Map(fights.filter((f) => f.act === 1).flatMap((f) => f.rows).flatMap((r) => [r.regular, ...(r.hard === undefined ? [] : [r.hard])]).flatMap((c) => c.turns).flatMap((t) => t.signs).map((s) => [s.sign, s.say]));

/** The page's own lines: the questions it answers stand among `asks`. */
const linesOf = (p: AskPage): readonly string[] => ((asked) => p.text.split("\n").filter((l) => !asked.has(l)))(new Set((p.questions ?? []).map(questionLine)));
/** Where a question stands here: a crate is a word and no person, and what is asked of the building stands at the stop it is of. */
const AT_A_STOP: Readonly<Record<string, Address>> = { "minutes-are-money": "s:shop", "one-open-door": "s:shop", "whole-floor-pays": "s:hard", "stairs-once": "s:unknown" };
const standsOn = (on: string, id: string): Address => (on === "e:crate" ? "t:crate" : on === "u:map" ? (AT_A_STOP[id] ?? "s:fight") : (on as Address));

export const entries: Entries = {
  ...noEntries({ id: terms.game, title: TITLE }),
  say: {
    relic: ask.relic!, upgraded: "Tuned", money: "minutes",
    acts: [{ name: `Floors 1 to ${TO_AN_ACT}`, ground: "bg/fight/whole" }, { name: `Floors ${TO_AN_ACT + 1} to ${2 * TO_AN_ACT}`, ground: "bg/fight/siesta" }],
    rarities: { starter: "The first ten", special: "In your way", plain: "On the way up", event: "From somebody on the stairs" },
    relicHow: { plain: "At a stop of their own, after a whole floor, and behind an open door.", event: "Only from the one who has it." },
    helper: { name: "One of the two", pic: "mover/1/glad" },
  },
  sections: {
    how: { name: "How it goes", pic: "glyph:slope", line: "A turn, in three steps." },
    cards: { name: "Keys", pic: "c:heave" },
    foes: { name: "People", pic: "e:aunt", line: "Who lives here, and who stands with whom." },
    relics: { name: "On the lid", short: "Things", pic: "r:oil", line: "What people give you to take up. It helps in every fight, and it weighs on neither end." },
    events: { name: WAY.name, short: "Stairs", pic: "glyph:map", line: "What lies behind each sign on the way up." },
    words: { name: "Words", pic: "glyph:word", line: "The ones you need first." },
    hints: { name: "Ways to win", short: "Ways", pic: "glyph:straps", line: "What a deck can be about." },
  },
  how: { line: "A turn, in three steps.", turn, hard: heavy, run },
  cards: cards.map(keyOf),
  groups: [{ id: "starter", name: "The first ten", line: "What the two begin with." }, ...ways.filter((w, i) => ways.findIndex((x) => x.group === w.group) === i).map((w) => ({ id: w.group, name: ways.filter((x) => x.group === w.group).map((x, n) => (n === 0 ? x.name : low(x.name))).join(", or "), line: parted(w.lines[0]!)[0] }))],
  foes: people.map(personOf), fights, aims: Object.fromEntries(people.map(([id, k]) => [id, k.way === "lift" ? k.name : slidesOf(k)])),
  relics: things.map(thingOf),
  stops: [
    ...Object.entries(STOPS).map(([id, s]) => ({ id, name: s.name, line: s.says, pic: `glyph:${id}` as const, ...(id === "rest" ? { text: rest } : {}) })),
    ((s) => ({ id: "corner", name: s.name, line: s.says, pic: "glyph:corner" as const, text: CORNERS.map((l) => mark(l)) }))(stopIn("boss", 2)),
  ],
  eventKinds: [{ id: "stairs", name: "Somebody with an offer", line: "You take one of two, or walk on.", stop: "unknown" }],
  events: Object.entries(EVENTS).map(metOf),
  words: terms.terms.map(wordOf), wordGroups: Object.entries(AMONG).map(([id, name]) => ({ id, name })),
  signs: [...said].map(([sign, line]) => ({ sign, name: SIGNS[sign]!, line, under: "Over a head, for when the turn ends" })),
  pages: ask.pages.filter((p) => p.kind === "rule" && p.id !== "u:map").map((p) => ({ id: p.id.slice(2), name: p.title, text: linesOf(p).map((l): Marked => mark(l)), ...(terms.asks?.[p.id] === undefined ? {} : { asks: terms.asks[p.id]! }) })),
  asks: [
    ...Object.entries(QUESTIONS).flatMap(([on, those]) => those.map(({ id, q, a, also }): Ask => ((to) => ({ id, on: to, q, a: mark(a, to), ...(also === undefined ? {} : { also }) }))(standsOn(on, id)))),
    ...Object.entries(hints.helps).map(([id, a]): Ask => ({ id: `helps-${id}`, on: `e:${id}`, q: `What helps against ${low(KINDS[id]!.name)}?`, a: mark(a, `e:${id}`) })),
  ],
  plans: ways.map((w) => ({ name: w.name, text: w.lines.map((l) => mark(l)), group: w.group, begins: [...(w.cards ?? []).map((c): Address => `c:${c}`), ...(w.relics ?? []).map((r): Address => `r:${r}`)] })),
  mistakes: hints.mistakes.map((m, i) => (([head, text]) => ({ head, text: mark(text), pic: `mover/${LOOKS[i % LOOKS.length]}` }))(parted(m))),
};

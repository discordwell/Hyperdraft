// The whole wiki as one file (packages/wiki/src/entries.ts `Entries`), out of the rules and the words of the game: what the frame draws, in
// the game (../client/skin-wiki.tsx) and on a page of its own (../client/wiki-page.tsx). build.ts writes it. It is no entries.ts by name: that
// file tells the kit's build to make the entries out of a pack of core's, and this game's rules are its own.
//
// A new key, thing, person, group or offer has its place in it the day it is written. By hand are only plain.ts, hints.ts, questions.ts, the
// rules in pages.ts, the lines of floors.ts, and the few words below.
//
// What it does not say: what the Deck Chair and the Velvet Cushion go best with (../own.md), and who hung the sign on the lift (../under.md).

import type { Address, Ask, CardEntry, Course, Entries, EventEntry, FightEntry, FoeEntry, Marked, RelicEntry, Row, Step, StopEntry, TurnSign, WordEntry } from "../../../packages/wiki/src/entries.ts";
import { noEntries } from "../../../packages/wiki/src/entries.ts";
import { mistakeOf } from "../../../packages/wiki/src/hints.ts";
import type { Marker, Named } from "../../../packages/wiki/src/made/mark.ts";
import { foeGoal, markerOf, nameGoal, wordGoal } from "../../../packages/wiki/src/made/mark.ts";
import { ARTIFACTS } from "../content/artifacts.ts";
import { EVENTS } from "../content/events.ts";
import { BOOK } from "../content/house.ts";
import { MORNING, TURN_MINUTES, WEDDING, book } from "../content/index.ts";
import { RESTS, TELLS, TO_AN_ACT } from "../content/says.ts";
import { GROUP_NAMES, NAMES, STOPS, WAY, words } from "../content/words.ts";
import { type Count, type Fight, TIRE, isThing } from "../fight/beam.ts";
import { type By, CARDS, KEPT, type Per } from "../fight/cards.ts";
import { BREATH, door, makes } from "../fight/door.ts";
import { GROUPS, KINDS, LASTS, LATER, NAPS, NOON, UPPER, WET, behind, everySo, laterOn, tiredOn } from "../fight/foes.ts";
import { meansOf, willOf } from "../fight/means.ts";
import manifest from "../game.json" with { type: "json" };
import { floors } from "./floors.ts";
import { type OurHints, hints } from "./hints.ts";
import { type Difficulty, num, wanted } from "./numbers.ts";
import { ASKS, DOES, LAST, RULES, rulePages, slidesOf, waits, wantsIn } from "./pages.ts";
import { AMONG, plains } from "./plain.ts";
import { questions } from "./questions.ts";
import { TITLE, terms } from "./terms.ts";

/** What each act is called before and after one has been there. */
const ACTS = [{ name: `Floors 1 to ${TO_AN_ACT}`, ground: "bg/fight" }, { name: `Floors ${TO_AN_ACT + 1} to ${2 * TO_AN_ACT}`, ground: "bg/fight/siesta" }] as const;

const isLast = (id: string): id is "lift" | "cage" => KINDS[id]!.way === "lift";
/** Whom the wiki tells of: everybody but the crate, which is a word. */
const PEOPLE = /* @__PURE__ */ Object.keys(KINDS).filter((id) => KINDS[id]!.thing !== true);
const THINGS = /* @__PURE__ */ Object.keys(ARTIFACTS) as (keyof typeof ARTIFACTS)[];
const nameOf = (id: string): string => NAMES[id] ?? id;
/** The first sentence, and what comes after it. */
const parted = (line: string): readonly [string, string] => ((at) => (at < 0 ? [line, ""] : [line.slice(0, at + 1), line.slice(at + 2)]))(line.search(/[.?!] /));
const low = (name: string): string => `${name.charAt(0).toLowerCase()}${name.slice(1)}`;
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

// ---- words that lead somewhere ---------------------------------------------------------------------------------------

function markers(): Marker {
  const named: readonly Named[] = [...KEPT.map((id) => ({ to: `c:${id}` as const, id })), ...THINGS.map((id) => ({ to: `r:${id}` as const, id })), ...Object.keys(EVENTS).map((id) => ({ to: `v:${id}` as const, id }))].map(({ to, id }) => ({ to, name: nameOf(id), act: 1 }));
  // The lift is a stop on the map, and what it does there is told on another page, which waits.
  const who = PEOPLE.filter((id) => !isLast(id)), names = new Set(who.map((id) => KINDS[id]!.name)), lift: Named = { to: "s:boss", name: STOPS.boss.name, act: 1 };
  return markerOf(
    [...terms.terms.map((t) => wordGoal(`t:${t.id}`, t.forms ?? [t.name], TITLE)), ...named.map((n) => nameGoal(n.to, n.name, TITLE)), ...who.map((id) => foeGoal(`e:${id}`, KINDS[id]!.name, TITLE, names, 1)), foeGoal(lift.to, lift.name, TITLE, names, 1)],
    new Map([...named, lift].map((n) => [n.name, n])),
    // A key that is called by one word is not meant where that word opens a sentence: "Shove him into the next one".
    new Set(named.filter((n) => !n.name.includes(" ")).map((n) => n.to)),
  );
}

// ---- keys ------------------------------------------------------------------------------------------------------------

const PAYS: Readonly<Record<By, string>> = { his: "His", hers: "Hers", both: "Of both" };
/** What a key counts, in this fight or in the deck. */
const counts = (id: string): readonly Count[] => {
  const of: Readonly<Record<string, Count>> = { fro: "swing", hit: "crate", tune: "music", worn: "rung" };
  return [...new Set((words.face(id, 0).does as readonly { readonly v: string; readonly per?: Per }[]).flatMap((u) => of[u.v] ?? (u.v === "chorus" && u.per !== undefined && u.per !== "one" && u.per !== "sits" ? u.per : [])))];
};
const COUNTED: Readonly<Record<Count, string>> = { swing: "a second throw", crate: "crates", music: "music", rung: "broken rungs" };
function goesOf(id: string, ways: OurHints["ways"]): readonly Row[] {
  const row = (head: string, of: readonly Address[]): readonly Row[] => (of.length === 0 ? [] : [{ head, with: of.slice(0, 5) }]);
  const others = KEPT.filter((x) => x !== id).sort((a, b) => Number(CARDS[a]!.rarity === "starter") - Number(CARDS[b]!.rarity === "starter"));
  return [
    ...counts(id).flatMap((c) => row(`It pays for ${COUNTED[c]}. These bring them:`, others.filter((x) => makes(x, 0).includes(c)).map((x): Address => `c:${x}`))),
    ...makes(id, 0).filter((c) => !counts(id).includes(c)).flatMap((c) => row(`It brings ${COUNTED[c]}. These pay for them:`, others.filter((x) => counts(x).includes(c)).map((x): Address => `c:${x}`))),
    ...row("On the lid it goes well with:", [...new Set(ways.filter((w) => w.build === CARDS[id]!.build).flatMap((w) => w.relics ?? []))].map((r): Address => `r:${r}`)),
  ].slice(0, 3);
}
function keyOf(id: string, { mark, words: used }: Marker, ways: OurHints["ways"]): CardEntry {
  const c = CARDS[id]!, tiers = [0, ...c.up.map((_, i) => i + 1)].map((level) => ((v) => ({ name: `${v.name}${"+".repeat(level)}`, ...(v.cost === null ? {} : { cost: String(v.cost) }), text: [{ text: mark(v.text, `c:${id}`) }] as const }))(words.card(id, level)));
  const starts = book.starter.filter((x) => x === id).length, goes = goesOf(id, ways), price = (book.shop?.price.card as Readonly<Record<string, number>> | undefined)?.[c.rarity];
  return {
    id, name: nameOf(id), kind: c.cost === null ? "" : PAYS[c.by], rarity: c.rarity, ...(c.build === "curse" ? {} : { group: c.build }), tiers: tiers as unknown as CardEntry["tiers"],
    words: used(...tiers.map((t) => t.text[0].text)), ...(goes.length === 0 ? {} : { goes }), ...(starts === 0 ? {} : { starts }), ...(price === undefined ? {} : { price: `About ${price}` }),
  };
}

// ---- people ----------------------------------------------------------------------------------------------------------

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
function fightOf(id: string, { mark }: Marker): FightEntry {
  const g = GROUPS[id]!, { regular, hard } = book.numbers.foeHits, on = [goes(id, regular), goes(id, hard)] as const, later = LATER[id] ?? [], last = LASTS[id];
  const course = (seen: readonly Fight[], nth: number, foe: string): Course => {
    const who = seen[0]!.who.filter((w) => !isThing(w))[nth];
    return { turns: seen.map((f, i) => ({ signs: isLast(foe) ? cameOut(seen, i) : who !== undefined && f.who.some((w) => w.uid === who.uid) ? signOf(f, who.uid) : [] })) };
  };
  const bodies = g.foes.filter((foe) => !isLast(foe));
  let nth = 0;
  return {
    id, name: GROUP_NAMES[id]!, act: g.act, kind: g.soft === true ? "first" : KIND[g.rank], ...(last !== undefined ? { waits: waits[last] } : g.act > 1 ? { waits: waits.afternoon } : {}),
    rows: g.foes.map((foe) => {
      const at = bodies.includes(foe) ? nth++ : 0, [r, h] = on.map((seen) => course(seen, at, foe)) as [Course, Course];
      return { foe, regular: r, ...(sameAs(r, h) ? {} : { hard: h }) };
    }),
    lines: later.length === 0 ? [] : [`Behind the doors: ${mark(later.map((x) => low(KINDS[x]!.name)).join(", then "))}.${g.act > 1 ? "" : ` ${waitFrom(id, false) === waitFrom(id, true) ? `${cap(waitFrom(id, true))}.` : `On Regular ${waitFrom(id, false)}. On Hard ${waitFrom(id, true)}.`}`}`],
  };
}

/** What somebody looks like, and what a player calls him who does not know his name: the search finds him by it. */
const LOOKS_LIKE: Readonly<Record<string, readonly [looks: string, ...asks: string[]]>> = {
  sitter: ["a big man in a white shirt who eats out of a tin", "fat man", "lunch man", "big man", "eater"], aunt: ["an old woman in a purple dress with a crate of oranges", "crate lady", "old woman", "oranges"], boy: ["a barefoot boy with his arms in the air", "kid", "child"],
  widow: ["a thin old lady in a green dress with a fan", "old lady", "green dress", "fan", "pianist"], keeper: ["a man in a grey coat and a cap, with keys on his belt", "janitor", "concierge", "grey coat"], sailor: ["a red-bearded man in a striped shirt with a rope", "rope", "beard"],
  night: ["a man in striped pyjamas with a pillow", "sleeper", "pyjamas", "night shift", "sleeping man"], lift: ["a lit cabin behind a folding gate", "elevator", "first boss"], cage: ["an open cabin that hangs too low", "elevator", "broken lift"],
};
function personOf(id: string, { mark, words: used }: Marker, fights: readonly FightEntry[]): FoeEntry {
  const k = KINDS[id]!, self: Address = `e:${id}`, [looks, ...asks] = LOOKS_LIKE[id]!, in_ = fights.filter((f) => f.rows.some((x) => x.foe === id)).map((f) => f.id), told = (l: string): Marked => mark(l, self);
  if (isLast(id)) return { id, name: k.name, act: 1, role: "boss", health: { regular: "" }, rule: LAST[id][0], hint: ASKS[id]!, aims: [id], looks, asks, waits: waits[id], exact: LAST[id].slice(1).map(told), fights: in_, words: used(...LAST[id]) };
  // What is said large of somebody goes as far as what he does when the turn ends.
  const does = DOES[k.way as keyof typeof DOES], said = does.findIndex((l) => /turn ends/.test(l)) + 1 || 1, rule = does.slice(0, said).join(" "), [r, h] = [wantsIn(id, 1, "regular"), wantsIn(id, 1, "hard")];
  const exact = [`Weighs ${k.weight}. ${slidesOf(k)}`, ...does.slice(said), `Wants it ${r[0]} on the first floor and ${r[1]} on the eleventh, on Hard ${h[0]} and ${h[1]}.`];
  return {
    id, name: k.name, act: 1, role: "plain", health: { regular: `${r[0]} to ${r[1]}`, hard: `${h[0]} to ${h[1]}` }, rule, hint: ASKS[id]!, looks, asks, aims: [id], exact: exact.map(told),
    // The afternoon is still ahead of whoever reads this on his first floors.
    later: [`After the lift he wants it ${wantsIn(id, 2, "regular").join(" to ")}, on Hard too.`.replace(/\bhe\b/, id === "aunt" || id === "widow" ? "she" : "he")], fights: in_, words: used(rule, ...exact),
  };
}

// ---- things on the lid, and who is met on the stairs -----------------------------------------------------------------

/** Whoever on the stairs gives it. */
const giver = (id: string): readonly Address[] => Object.entries(EVENTS).filter(([, e]) => e.choices.some((c) => (c.gain as readonly { readonly v: string; readonly id?: string }[]).some((u) => u.v === "gain" && u.id === id))).map(([e]): Address => `v:${e}`);
function thingOf(id: (typeof THINGS)[number], { mark, words: used }: Marker, ways: OurHints["ways"]): RelicEntry {
  const text = words.artifactWords(id), by = giver(id), of = ways.filter((w) => w.relics?.includes(id) === true);
  const row: readonly Row[] = [...(by.length === 0 ? [] : [{ head: "You get it from:", with: by }]), ...of.map((w): Row => ({ head: `${w.name}: it goes well with these.`, with: (w.cards ?? []).map((c): Address => `c:${c}`) }))];
  return { id, name: nameOf(id), text: mark(text, `r:${id}`), rarity: ARTIFACTS[id].tier, words: used(text), ...(row.length === 0 ? {} : { goes: row.slice(0, 3) }) };
}
const metOf = (id: string, { mark }: Marker): EventEntry => ((e) => ({
  id, name: nameOf(id), kind: "stairs", pic: `stop/${id}`, says: { text: e.says }, note: `Or walk on. ${TELLS.walk}${id === "wedding" ? ` Nobody gets married above floor ${WEDDING}.` : ""}`,
  ways: e.choices.map((c) => ({ name: e.named[c.id]!, asks: mark(words.words(c.price)), gives: mark(words.words(c.gain)) })),
}))(EVENTS[id]!);

// ---- the stops, the words, how it goes -------------------------------------------------------------------------------

function stops({ mark }: Marker): readonly StopEntry[] {
  const { shelf, price, removal } = book.shop!, { card, artifact, vary } = price as { readonly card: Readonly<Record<string, number>>; readonly artifact: number; readonly vary: number };
  const keys = shelf.common + shelf.uncommon + shelf.rare + (shelf.build?.n ?? 0), rest = (book.rest ?? []).filter((r) => RESTS[r.id] !== undefined).map((r) => `${RESTS[r.id]}: ${words.words(r.does)}.`.replace(/\.\.$/, "."));
  const more: Readonly<Record<keyof typeof STOPS, readonly string[]>> = {
    fight: [`Afterwards you can take one new key of ${book.numbers.rules!["offer"]}.`],
    hard: ["Afterwards you choose one of two things for the lid, and then a new key as after every fight.", `From floor ${UPPER + 1} on the first of those behind the doors gets on as the first turn ends.`],
    shop: [`${keys} keys: about ${card["common"]} minutes for a common one, ${card["uncommon"]} for an uncommon one and ${card["rare"]} for a rare one, ${Math.round(100 * vary)}% more or less. One of them costs half. A thing for the lid takes about ${artifact}.`, `You can have a key of your deck taken out for ${removal!.price} minutes, and each further one takes ${removal!.more} more.`],
    rest, unknown: ["What an offer takes and what it gives stands on it before you choose, and you can always walk on."], find: ["You are shown two and take up one of them, or none."],
    boss: ["What wins there is something else than on the floors below. When it is behind you the two sit down, what was broken is whole again, on Hard three rungs of four, and they have five more hours."],
  };
  return (Object.keys(STOPS) as (keyof typeof STOPS)[]).map((id) => ({ id, name: STOPS[id].name, line: STOPS[id].says, pic: `glyph:${id}`, text: more[id].map((l) => mark(l, `s:${id}`)) }));
}
const wordsIn = ({ mark }: Marker): readonly WordEntry[] => ((of) => terms.terms.map((t): WordEntry => ({ id: t.id, name: t.name, ...of[t.id]!, short: mark(t.short, `t:${t.id}`), exact: t.page.slice(1).map((l) => mark(l, `t:${t.id}`)) })))(plains());

/** "14 times, on Regular" beside "6 times" on Hard read as if Regular were the harder one, since it begins lower (12-28): so the numbers themselves. */
const further = (who: string): string => ((n) => `${n(1, "regular")} on the first floor and ${n(BOOK.last, "regular")} on the eleventh, and on Hard ${n(1, "hard")} and ${n(BOOK.last, "hard")}`)((floor: number, on: Difficulty) => wanted(who, floor, on));
/** How a turn goes, in the order one does it, and what a run is made of. The first steps' pictures are moments of the game (../art/how.*.webp), and the numbers that are read off them are written here by hand. */
function how({ mark }: Marker): NonNullable<Entries["how"]> {
  const seen = (head: string, text: string, scene: string): Step => ({ head, text: mark(text), scene }), step = (head: string, text: string, ...shows: readonly string[]): Step => ({ head, text: mark(text), shows });
  const [far, each] = [num("shove", "push"), num("shove", "push", "push")], { hers, his } = { his: BREATH[0], hers: BREATH[1] };
  return {
    line: "Two movers, one piano, and people on it. Six steps, and you can start.",
    turn: [
      seen("Read the numbers", "On every floor people get on the piano and want it put down. The number over a head says how much. Take it down to 0, and he goes home. Throwing him off is not enough: whoever fell gets on again.", "how/first"),
      seen("Play your keys", `Your cards are the piano's own keys, ${BOOK.draws} a turn. The black keys on one are its price: he, in red, has ${his} to spend a turn, and she, in blue, ${hers}. This one is ${nameOf("shove")}: it pushes somebody ${far} places towards the middle and takes ${each} off for each, so 40 becomes ${40 - far * each}.`, "how/keys"),
      seen("Pull one end down", "Drag one end down. The dots over a head say from which slope on he slides, here 2. For every place he slides he loses as much as it slopes: 4 places at a slope of 3 are 12, he had 8, and he goes home. A pull that moves somebody is a throw, and you have one a turn.", "how/pull"),
      seen("Look what it costs", `The deeper you pull, the more they lose, and the more the two have to lift when the turn ends. What is too much breaks rungs of their ladders. Those are your health, ${BOOK.rungs} for the whole run, and with the last one you have lost. END TURN says beforehand how many are left, here 11 of 16.`, "how/turn"),
      step("END TURN, and they move", "Now everybody does what the sign over his head says. The aunt puts a crate on, the boy runs to the other end. Whoever fell off gets on again, most of them where they fell, and has to be carried too.", "e:aunt", "e:boy"),
      seen("Go on up", "When nobody is left on it and nobody waits behind the doors, you have won the floor. Take one new key of three, and choose the next door.", "bg/offer"),
    ],
    hard: [
      step("Somebody hears it", `Behind the doors others wait for a place on it: ${from(1) === 2 ? "one" : "more"} from floor ${from(1)} on, two from floor ${from(2)}, three from floor ${from(3)}. When somebody goes home, the next one gets on.`, "glyph:door"),
      step("Each has his trick", "The boy jumps over the first throw of a turn. The sailor holds on by a rope where it is steep. The man off the night shift sleeps, and a slide takes nothing off him.", "glyph:jumps"),
      step("Further up", `Each floor everybody wants it more. ${KINDS["sitter"]!.name} wants it ${further("sitter")}.`, "glyph:up"),
      step("Their arms tire", `${everySo(TIRE)} the piano weighs 1 more at each end. From floor ${UPPER + 1} on it begins with ${tiredOn(UPPER, false, false)} more.`, "glyph:down"),
      step("Noon", `The morning has ${MORNING / 60} hours, and a turn takes ${TURN_MINUTES} minutes of it. From noon on one more of them is on the piano as each fight begins.`, "glyph:gold"),
    ],
    run: [
      seen("Door after door", "The stairs part and meet again. A sign on each door says what is behind it: a fight, a harder one against a whole floor, an open door where you can buy, or a floor where nobody is home.", "bg/house"),
      seen("Rungs and minutes", "Rungs are your health for the whole run, and minutes are your money. Where nobody is home you put the piano down and mend, or have a key tuned, and either takes some of your minutes.", "how/rungs"),
      seen("The lift", `The hardest fight of the first half waits on floor ${TO_AN_ACT}: the lift. It is out of order, and it opens all the same. On floor ${2 * TO_AN_ACT} the run is won.`, "bg/fight/lift"),
    ],
  };
}

/** What players of other games say, each by the word this game has for it. */
const SAME: Readonly<Record<string, string>> = {
  enemy: "people", enemies: "people", monster: "people", monsters: "people", foe: "people", foes: "people", opponent: "people", character: "people", minion: "people",
  hp: "rung", health: "rung", life: "rung", lives: "rung", heart: "rung", hearts: "rung", heal: "rung", healing: "rung", block: "strength", armor: "strength", armour: "strength", shield: "strength", defense: "strength", defence: "strength",
  damage: "slide", attack: "slide", dmg: "slide", relic: "lid", relics: "lid", artifact: "lid", artifacts: "lid", trinket: "lid", item: "lid", items: "lid", upgrade: "tune", upgraded: "tuned", improve: "tune", card: "key", cards: "keys",
  gold: "minutes", money: "minutes", cash: "minutes", coin: "minutes", coins: "minutes", shop: "open", store: "open", merchant: "open", elite: "whole", miniboss: "whole", campfire: "nobody", rest: "nobody", boss: "lift", elevator: "lift", map: "building", box: "crate",
};

// ---- the signs, and all of it ----------------------------------------------------------------------------------------

/** The two as they were painted, one after the other beside what one gets wrong. */
const POSES = ["0/high", "1/low", "0/shoulder", "1/hip", "0/low", "1/shoulder", "0/hip", "1/rests", "0/glad", "1/glad"] as const;
/** What the signs over a head are called in the page's own table (../client/glyphs.tsx, which only the page can read: ../test/wiki.test.ts holds the two together). */
const SIGNS: Readonly<Record<string, string>> = {
  settles: "Settles down", crate: "Crate", runs: "Runs to the other end", jumps: "Jumps", tugs: "Pulls at it", hangs: "Hangs from it", plays: "Plays, and they want it more", tobed: "Goes to the middle seat, to sleep", climbsout: "Climbs out of the piano", sleeps: "Sleeps", geton: "Gets on", uphill: "Goes up it", door: "Behind the door",
};
/** As it is said in the morning, where one does it by himself: what the lift and the afternoon do besides stands on their pages. */
const signsIn = (fights: readonly FightEntry[]): Entries["signs"] =>
  [...new Map(fights.filter((f) => f.waits === undefined).flatMap((f) => f.rows).flatMap((r) => r.regular.turns).flatMap((t) => t.signs).map((s) => [s.sign, s.say])), ["door", "He waits behind his door, and gets on when somebody has gone home."] as const].map(([sign, line]) => ({ sign, name: SIGNS[sign]!, line, under: "Over a head, for when the turn ends" }));

let made: Entries | null = null;
export const entries = (): Entries => (made ??= make());
function make(): Entries {
  const m = markers(), { mark } = m, { ways, mistakes, helps } = hints, fights = Object.keys(GROUPS).map((id) => fightOf(id, m)), builds = [...new Set(ways.map((w) => w.build))];
  return {
    ...noEntries({ id: terms.game, title: TITLE, hook: manifest.hook }),
    say: {
      relic: ["thing on the lid", "things on the lid"], upgraded: "Tuned", money: "minutes", over: "Over a head", acts: ACTS,
      rarities: { starter: "The first ten", special: "In your way", plain: "On the way up", event: "From somebody on the stairs" },
      relicHow: { plain: "At a stop of their own, after a whole floor, and behind an open door.", event: "Only from the one who has it." },
      helper: { name: "One of the two", pic: "mover/1/glad" }, examples: ["how do I win a floor", "why did a rung break", "the boy", "Shove", "how do I get rungs back", "a crate", "what is the clock for"],
    },
    sections: {
      how: { name: "How it goes", pic: "map/two" },
      cards: { name: "Keys", pic: "c:heave" },
      foes: { name: "People", pic: "e:aunt", line: "Who lives here, and who gets on it with whom." },
      relics: { name: "On the lid", short: "Things", pic: "r:oil", line: "What people give you to take up. It helps in every fight, and it weighs on neither end." },
      events: { name: WAY.name, short: "Floors", pic: "bg/house", line: "What each sign on a door means, the house floor by floor, and who is met on the stairs." },
      words: { name: "Words", pic: "glyph:slope", line: "The ones you need first, in plain words." },
      hints: { name: "Hints", pic: "mover/0/cheers", line: "What others have found out. What goes with what is mostly left to you." },
    },
    how: how(m),
    cards: KEPT.map((id) => keyOf(id, m, ways)),
    groups: [{ id: "starter", name: "The first ten", line: "What the two begin with." }, ...builds.map((id) => ((of) => ({ id, name: of.map((x, n) => (n === 0 ? x.name : low(x.name))).join(", or "), chip: of[0]!.name, line: parted(of[0]!.lines[0]!)[0] }))(ways.filter((w) => w.build === id)))],
    foes: PEOPLE.map((id) => personOf(id, m, fights)), fights, aims: Object.fromEntries(PEOPLE.map((id) => [id, isLast(id) ? KINDS[id]!.name : slidesOf(KINDS[id]!)])),
    relics: THINGS.map((id) => thingOf(id, m, ways)),
    stops: stops(m),
    eventKinds: [{ id: "floor", name: "Floor by floor", line: "Who gets on it, and what is new there." }, { id: "stairs", name: "Somebody with an offer", line: "You take one of two, or walk on.", stop: "unknown" }],
    events: [...floors().map((f) => ({ ...f, ...(f.text === undefined ? {} : { text: mark(f.text, `v:${f.id}`) }), ...(f.ways === undefined ? {} : { ways: f.ways.map((w) => ({ ...w, gives: mark(w.gives) })) }) })), ...Object.keys(EVENTS).map((id) => metOf(id, m))],
    words: wordsIn(m), wordGroups: Object.entries(AMONG).map(([id, name]) => ({ id, name })), signs: signsIn(fights),
    pages: rulePages().map(({ lines, ...p }) => ({ ...p, text: lines.map((l) => mark(l, `u:${p.id}`)), under: RULES })),
    // What the game's own pages and older links still open.
    moved: { "s:corner": "v:corner", "u:map": "s:fight" }, same: SAME,
    asks: [
      ...(Object.entries(questions()) as [Address, NonNullable<ReturnType<typeof questions>[Address]>][]).flatMap(([on, those]) => those.map(({ id, q, a, also }): Ask => ({ id, on, q, a: mark(a, on), ...(also === undefined ? {} : { also }) }))),
      ...Object.entries(helps).map(([id, a]): Ask => ({ id: `helps-${id}`, on: `e:${id}`, q: `What helps against ${low(KINDS[id]!.name)}?`, a: mark(a, `e:${id}`) })),
    ],
    plans: ways.map((w) => ({ name: w.name, text: w.lines.map((l) => mark(l)), group: w.build, begins: [...(w.cards ?? []).map((c): Address => `c:${c}`), ...(w.relics ?? []).map((r): Address => `r:${r}`)] })),
    mistakes: mistakes.map((l, i) => (({ wrong, instead }) => ({ head: wrong, text: mark(instead), pic: `mover/${POSES[i % POSES.length]}` }))(mistakeOf(l))),
  };
}

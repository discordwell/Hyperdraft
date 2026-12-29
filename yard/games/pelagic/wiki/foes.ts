// What a foe's page says beside its moves (packages/wiki/src/own.ts `OwnPart`), in the game and on the hosted wiki: who it
// is, what lands turn by turn through its three stages, who comes with it and when, and what it eats. Everything but who it
// is comes from the hunts' own data (content/foes.ts, content/fights.ts), and test/wiki.test.ts plays each hunt
// against its page.
//
// A foe's moves are told here alone (packages/wiki/src/own.ts `foe`): the kit's words for a move give what is written on it,
// and a hunter has Grown before the first one lands.
//
// A page tells of its own act alone, so no line on a foe of an early act names one of a later.

import type { EnemyDef } from "../../../packages/core/src/index.ts";
import type { FightKey, Kin, Turn } from "../content/foes.ts";
import type { OwnWord } from "../mechanics/types.ts";
import { EASIER, FOE_DEFS, HUNTER_SPECS, KIN_SPECS, easierOf, hasMore, kinKey, kinMoves, onHard, onRegular } from "../content/foes.ts";
import { FIGHT_SPECS } from "../content/fights.ts";
import { FIGHTS, KIN, hunterOf } from "../content/keys.ts";
import { KINDS } from "../content/map.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { laterSaid } from "../mechanics/fall/own.ts";
import { FALL_TUNING } from "../mechanics/fall/tuning.ts";
import type { OwnRule } from "../mechanics/types.ts";
import { numberWord, ragesThrough } from "../mechanics/fall/words.ts";

/** A part of a foe's page, and who it is: the wiki's `OwnPart` and `OwnFoe` (packages/wiki/src/own.ts). Written out here, for the client reads this file and the wiki's package is Node's. */
type OwnPart = { readonly title: string; readonly lines: readonly string[]; readonly place?: "moves" };
type OwnFoe = { readonly role: string; readonly line: string };

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const and = (xs: readonly string[]): string => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/**
 * Who each hunter is, as the story has it (bible/story.ts) and as the animal is. The bosses of Acts 1 and 2 are told as the
 * animals they are, with no story of who sent them: the game has one villain (the owner, 2026-12-24).
 */
const WHO: Readonly<Record<FightKey, string>> = {
  "a1-first-stragglers": "A squid from the back of Carmine's pack, left there to see that nobody follows them down.",
  "a1-first-threads": "A jelly whose threads hang across the way down like a curtain, too long to see the end of.",
  "a1-first-fangs": "A long silver fish with a tall sail on its back and a mouth full of fangs.",
  "a1-barracudinas": "Thin silver fish that hang upright in the water and all go for a thing at once.",
  "a1-tiger": "A broad striped shark that swallows whatever it finds.",
  "a1-gannets": "White birds that sit on the water far above, and drop through it one after another with their wings folded.",
  "a1-mackerel": "Long, black and silver. It comes up from the deep under what it hunts, and goes back down.",
  "a1-thresher": "A shark whose tail is as long as the rest of it. It hits with the tail and bites afterwards.",
  "a1-humpback": "It swims in a ring under what it hunts, blowing bubbles nothing will cross, and comes up through the middle with its mouth open.",
  "a1-long": "A chain of lights in the water that goes on and on. It is a siphonophore, hundreds of small bodies that live as one.",
  "a1-shark": "It comes down out of the light above, long and blue, and goes back up there when it has had enough.",
  "a1-biggest": "The biggest squid of Carmine's pack.",
  "boss-1": "A swordfish who hunts squid at the edge of the light every night. When he hits something hard enough, his sword breaks off in it.",
  "boss-1b": "A whitetip shark with long pale fins, slow and polite, who lets his pack do the biting.",
  "boss-1c": "A bull sea lion, as heavy as a small car and quicker than any fish. He would rather take a meal from somebody than catch one.",
  "boss-1d": "Not one animal but four kinds of them, grown together: a sail that carries the rest, a mouth, a tentacle that stings and a brood. None of them can live alone.",
  "a2-first-lamp": "A small light bobbing in the dark, and a fish's open jaws under it.",
  "a2-first-teeth": "A thin fish whose teeth do not fit in its mouth.",
  "a2-first-cold": "Squid of Carmine's pack, cold and tired, who were told to keep going. They are hungry, and quicker than you.",
  "a2-seal": "A big grey seal that dives to a kilometre and sleeps on the way down. It has a black bladder on its nose, and blows it up when it is woken.",
  "a2-oarfish": "A silver ribbon of a fish, longer than a boat, with a red crest. Whoever sees one at the top of the water says it was a sea serpent.",
  "a2-cookies": "Small sharks with a green light under them, who take one round bite out of whatever is bigger and are gone.",
  "a2-blackfish": "A black whale with a round head, which whalers called the blackfish. It chases squid faster than anything else down there, but not for long.",
  "a2-fangtooth": "A small fish. For its size nothing in the sea has bigger teeth.",
  "a2-red": "It hunts by a red light that hardly anything down here can see. If you can see it, it has already seen you.",
  "a2-giant": "A giant squid. Her eye is as big as a dinner plate, the biggest of any animal's, and picks out a glow a long way off.",
  "a2-swallower": "A thin black fish with a stomach that hangs under it like a sack. It can hold a fish ten times its own weight.",
  "a2-phronima": "A small clear shrimp with claws and enormous eyes. It hollows out other animals and sails about in what is left.",
  "boss-2": "An anglerfish as big as the mouth of the canyon she sits in.",
  "boss-2b": "An octopus longer than a boat, right at the bottom of the canyon. In her arms she holds Whisk, a yellow jelly.",
  "boss-2c": "A Dana octopus squid, longer than a tall man. The lamps on two of her arms are the biggest lights any animal has, and she flashes them to blind whatever she is about to eat.",
  "boss-2d": "A giant pyrosome, which means fire body: a tube as long as a bus, open at one end, made of thousands of small animals that swim and glow as one. Touch it, and a wave of light runs from end to end.",
  "a3-first-slime": "Hagfish tied in a knot, in a cloud of their own slime.",
  "a3-first-shells": "A woodlouse of the sea bed, as long as a cat. It can live for years on one meal.",
  "a3-first-frozen": "Squid of Carmine's pack, pale with cold, who do not leave until he says.",
  "a3-rattails": "Fish with big blunt heads and tails as thin as a whip. They smell a dead thing from far off, and dig for food in the mud around it.",
  "a3-lizardfish": "Two eyes and a row of teeth in the mud. The rest of it is under there too, and it does not move until something comes close.",
  "a3-wavers": "A pale crab with no eyes and hairy arms. It waves them to feed what grows in the hair, and eats that.",
  "a3-carrier": "A crab on tall thin legs, holding a live sponge over itself with the last pair. It goes nowhere without it.",
  "a3-unfed": "A giant isopod, thin from hunger. It has had no meal for years.",
  "a3-spider": "A sea spider with very long legs. Its small body hangs high up between them, hard to reach.",
  "a3-brisinga": "A starfish with eleven thin arms held up in the current. Every arm shuts on whatever touches it.",
  "a3-goosebeak": "A whale with a beak and old white scars. No other animal that breathes air goes this deep, and even this one has to go back up.",
  "a3-phantom": "A dark red bell as wide as a room, and under it four arms like ribbons, each as long as a bus.",
  "boss-3": "Maren's cousin, who leads the pack. He wants the whole whale for it, and his pack eats its own slow ones.",
  "boss-3b": "Maren's cousin, who leads the pack. He wants the whole whale for it, and today he has begun on it without them.",
  "boss-3c": "Maren's cousin, who leads the pack. He wants the whole whale for it, and nobody is to see it through his ink.",
};
const KIN_WHO: Readonly<Record<Kin, string>> = {
  "kin-squid": "One of Carmine's pack.",
  "kin-thread": "One of the long threads a jelly fishes with.",
  "kin-light": "A little light in the dark, with a mouth behind it.",
  "kin-drawn": "A small fish that came to a bigger one's light and stayed.",
  "kin-hagfish": "It smells the dead from far off, and ties itself in a knot to pull off a bite.",
  "kin-isopod": "It walks the sea bed, and rolls up in its shell when it is touched.",
  "kin-cookie": "A shark as long as your arm. Its bite is as round as a biscuit.",
  "kin-pack": "One of Carmine's own, pale with cold. It does not leave until he says.",
  "kin-barrel": "An empty body as clear as glass, with a Pram Bug's young inside. She pushes it about like a pram.",
  "kin-waver": "A small crab that waves its arms to feed what grows on them. With every wave they are bigger.",
  "kin-sponge": "A live sponge. The crab holds it in front of whatever comes.",
  "kin-mouth": "The part of the Man o' War that eats for all four.",
  "kin-tentacle": "The part of the Man o' War that fishes. It can be longer than a ship, and stings whatever touches it.",
  "kin-brood": "The part of the Man o' War that makes more of it.",
  "kin-half": "The back half of the Fire Body, once it is broken in two.",
  "kin-silky": "One of the smooth grey sharks that follow Gloves everywhere.",
  "kin-gannet": "One bird of the flock. It drops in beak first, and is up and gone again in one breath.",
};

/** "an Isopod"; "Silkies", "Lightfish". */
const a = (name: string): string => `${/^[AEIOU]/.test(name) ? "an" : "a"} ${name}`;
const several = (name: string): string => (/fish$/i.test(name) ? name : `${name.replace(/y$/, "ie")}s`);

const given = <T>(of: Readonly<Record<string, T | undefined>>, key: string): T => {
  const x = of[key];
  if (x === undefined) throw new Error(`wiki/foes.ts: nothing for ${key}`);
  return x;
};
const huntOf = (key: FightKey) => given(HUNTER_SPECS, key);
/** The same as it is at a difficulty: some have turns of their own there. */
const huntAt = (key: FightKey, hard: boolean) => (hard ? onHard(key) : onRegular(key));
/** Who comes to a fight, one by one, and the turn each comes on. */
const kinOf = (key: FightKey): readonly { readonly turn: number; readonly kin: Kin }[] => Object.entries({ ...given(FIGHT_SPECS, key).kin, ...(({ every }) => (every === undefined ? {} : { 2: every }))(given(FIGHT_SPECS, key)) }).flatMap(([turn, kin]) => [kin].flat().map((k) => ({ turn: Number(turn), kin: k as Kin })));
const actOf = (key: FightKey): 1 | 2 | 3 => FIGHTS.find((f) => f.key === key)!.act;
/** Each fight's hunter as the pack fights with it. */
const HUNTERS: Readonly<Record<string, EnemyDef | undefined>> = Object.fromEntries(FIGHTS.map((f) => [f.key, FOE_DEFS.find((d) => d.id === idOf(hunterOf(f.key)))]));

// ---- a hunter ---------------------------------------------------------------------------------------------------------------

/** A strike's number where each is `less` than on Hard, before anything it has grown. */
const eased = (n: number, less: number): number => Math.max(1, n - less);
/** One strike of a turn: how hard it is on that turn, and what marks it carries. */
export type Blow = { readonly kind: "light strike" | "heavy strike" | "squeeze"; readonly n: number; readonly marks: readonly ("through" | "beckon" | "gape" | "sword" | "stung")[] };
const MARKS = ["through", "beckon", "gape", "sword"] as const;
/** The strikes of a turn when they have grown by `grown`, each `less` than on Hard. `allThrough`: a hunter that frenzies. */
function blowsOf(turn: Turn, grown: number, o: { readonly less: number; readonly allThrough?: boolean }): readonly Blow[] {
  return turn.flatMap((m): Blow[] => {
    if (m.does !== "strike") return [];
    const marks = [...MARKS.filter((x) => m.flags.includes(x) || (x === "through" && o.allThrough === true)), ...(m.flags.includes("sting") ? ["stung" as const] : [])];
    return [{ kind: m.flags.includes("squeeze") ? "squeeze" : m.flags.includes("heavy") ? "heavy strike" : "light strike", n: eased(m.n, o.less) + grown, marks }];
  });
}
const MARKED = { through: "with Through", beckon: "with Beckon", gape: "with Gape", sword: "with his sword", stung: `that leaves its guard Stung ${FALL_TUNING.threads}` } as const;
/** What a turn's moves come to when the hunter's strikes have grown by `grown`: "a light strike for 5". `each`: every strike is made once for so much health it has left. */
function turnSaid(turn: Turn, grown: number, o: { readonly each: number | null; readonly less: number; readonly allThrough?: boolean }): string {
  const quiet = turn.find((m) => m.does === "rest");
  if (quiet !== undefined) return `a ${quiet.called.toLowerCase()}, and nothing strikes`;
  // Every light strike has Through, which is said once over all the turns.
  const strikes = blowsOf(turn, grown, o).map((b) => ({ ...b, more: b.marks.flatMap((x) => (x === "through" && (b.kind !== "heavy strike" || o.allThrough === true) ? [] : [MARKED[x]])).join(" and ") }));
  const [first, ...rest] = strikes;
  const alike = first !== undefined && rest.length > 0 && rest.every((x) => x.kind === first.kind && x.n === first.n && x.more === first.more);
  const one = (x: (typeof strikes)[number]): string => `a ${x.kind} for ${x.n}${x.more === "" ? "" : ` ${x.more}`}`;
  const others = turn.flatMap((m) => (m.does === "rake" ? [`a Rake of ${m.n}`] : m.does === "tail" ? ["a blow of its tail that stuns each follower that struck"] : []));
  if (o.each !== null) return `${strikes.map(one).join(" and ")} for every ${o.each} health it has left`;
  return and([...others, ...(alike ? [`${numberWord(strikes.length)} ${first.kind}s for ${first.n} each`] : strikes.map(one))]);
}
/** What a hunter Grows on turn 1, which every strike of its counts. */
const grownFirst = (turn: Turn): number => turn.reduce((n, m) => n + (m.does === "grow" ? m.n : 0), 0);
const swallows = (turn: Turn): boolean => turn.some((m) => m.does === "swallow");
const stirred = (turn: Turn): number => turn.reduce((n, m) => n + (m.does === "stir" ? m.n : 0), 0);
const eaten = (turn: Turn): number => turn.reduce((n, m) => n + (m.does === "eat" ? m.n : 0), 0);

/** One turn of a hunt as its page draws it. */
export type HuntTurn = {
  readonly on: number;
  readonly blows: readonly Blow[];
  /** How often each of them is made, of one that strikes for the health it has left: here for all of it. */
  readonly times: number;
  readonly eats: number;
  readonly stirs: number;
  readonly rakes: number;
  readonly swallows: boolean;
  readonly tail: boolean;
  /** Nothing strikes and nothing eats. */
  readonly quiet: boolean;
  /** The kin that come as it starts, by id. */
  readonly comes: readonly string[];
};
/**
 * Some turns of a hunt and the one line that tells them. `turn`: one before its frenzy. `awake`: of one that sleeps, round and
 * round from the turn a hit wakes it. `frenzy`: from its first turn on, each `grows` stronger than the one before. `answers`
 * and `turned`: a boss's, once its own rule has turned the hunt.
 */
export type HuntPart = { readonly kind: "turn" | "awake" | "frenzy" | "answers" | "turned"; readonly turns: readonly HuntTurn[]; readonly grows: number; readonly said: string };

/** What lands on each turn, with what its strikes have grown by then counted: a turn each, then its frenzy, then what may turn it. */
function huntParts(key: FightKey, hard: boolean): readonly HuntPart[] {
  const h = huntAt(key, hard);
  const start = grownFirst(h.turns[0]);
  const grows = h.grows ?? 1;
  const from = h.turns.length + 1;
  // One that sleeps has grown with each turn it slept through; every other on turn 1 alone.
  const grown = (on: number): number => (h.own?.word === "sleeps" ? h.own.harder * Math.min(on - 1, h.own.until - 1) : on === 1 ? 0 : start);
  const each = h.own?.word === "fewer" ? h.own.each : null;
  const health = hard ? h.health : given(HUNTERS, key).hp;
  const less = hard ? 0 : easierOf(key).strike;
  const kin = kinOf(key);
  const all = ragesThrough(given(HUNTERS, key));
  const drawn = (t: Turn, on: number, grown: number, allThrough = false): HuntTurn => ({
    on, blows: blowsOf(t, grown, { less, allThrough }), times: each === null ? 1 : Math.ceil(health / each), eats: eaten(t), stirs: stirred(t), rakes: t.reduce((n, m) => n + (m.does === "rake" ? m.n : 0), 0),
    swallows: swallows(t), tail: t.some((m) => m.does === "tail"), quiet: t.every((m) => m.does === "rest" || m.does === "grow"), comes: kin.filter((x) => x.turn === on).map((x) => idOf(kinKey(x.kin, actOf(key)))),
  });
  const one = (t: Turn, on: number, said: string): HuntPart => ({ kind: "turn", turns: [drawn(t, on, grown(on))], grows: 0, said });
  const eats = (t: Turn): string => (swallows(t) ? "It swallows your biggest follower, and then " : eaten(t) === 0 ? "" : `It eats up to ${eaten(t)} food, and then `);
  const sleep = h.own?.word === "sleeps" && h.awake !== undefined ? { until: h.own.until, awake: h.awake } : null;
  // One that sleeps, left alone: it wakes by itself.
  const as = (t: Turn, turn: number): Turn => (sleep === null || turn < sleep.until ? t : sleep.awake[(turn - sleep.until) % sleep.awake.length]!);
  const quiet = (t: Turn): string | null => t.flatMap((m) => (m.does === "rest" ? [`it ${m.called.toLowerCase()}s, and nothing strikes`] : []))[0] ?? null;
  const hunts = h.turns.slice(1).map((t, i) => one(as(t, i + 2), i + 2, `Turn ${i + 2}. ${cap(`${eats(t)}${quiet(as(t, i + 2)) ?? turnSaid(as(t, i + 2), grown(i + 2), { each, less })}`)}.`));
  const woken: readonly HuntPart[] = sleep === null ? [] : [{ kind: "awake", turns: sleep.awake.map((t, i) => drawn(t, i + 1, start)).map((t) => ({ ...t, comes: [] })), grows: 0, said: `Those are its turns if no hit takes ${h.own?.word === "sleeps" ? h.own.from : 0} or more from it. Woken sooner, it makes ${and(sleep.awake.map((t, i) => `${i === 0 ? "" : i === sleep.awake.length - 1 ? "at last " : "then "}${turnSaid(t, start, { each, less })}`))}, a turn each from the turn it wakes, and begins again. Each of those is ${h.own?.word === "sleeps" ? h.own.harder : 0} stronger for every turn it slept.` }];
  const more = `${grows} stronger`;
  const begins = `From turn ${from} it frenzies${all ? ", and all its strikes have Through" : ""}.`;
  const raging = (i: number): string => turnSaid(h.frenzy[i]!, grown(from) + i * grows, { each, less, allThrough: all });
  const meal = swallows(h.frenzy[0]) ? "it swallows your biggest follower, and makes" : eaten(h.frenzy[0]) === 0 ? "it makes" : `it eats up to ${eaten(h.frenzy[0])} food, and makes`;
  const frenzy: HuntPart = {
    kind: "frenzy", turns: h.frenzy.map((t, i) => drawn(t, from + i, grown(from) + i * grows, all)), grows,
    said: h.own?.word === "breath"
      ? `${begins} Turn ${from} is ${raging(0)}, turn ${from + 1} is ${raging(1)}, ${more} every turn, and then it is out of breath, if it was not before, and you win.`
      : h.frenzy.length === 1
      ? `${begins} Every turn ${meal} ${raging(0)}, ${more} with each turn that passes.`
      : `${begins} Turn ${from} is ${raging(0)}, turn ${from + 1} is ${raging(1)}, and so on by turns, ${more} every turn.`,
  };
  const first = one(h.turns[0], 1, `Turn 1. It ${sleep === null ? "circles" : "sleeps"}${start === 0 ? "" : `, and Grows ${start}`}. Nothing strikes and nothing eats.`);
  return [first, ...hunts, ...woken, frenzy, ...turnedParts(key, hard, drawn)];
}

/** The lines of all of them, on Regular, and what Hard adds. */
function turnLines(key: FightKey): string[] {
  // None is less than 1 on Regular.
  const { strike } = easierOf(key);
  // Of these they are other turns there, so they are told one by one.
  if (hasMore(key)) return [...huntParts(key, false).map((p) => p.said), ...huntParts(key, true).slice(1).map((p) => `On Hard, ${p.said.charAt(0).toLowerCase()}${p.said.slice(1)}`)];
  const same = huntOf(key).turns.flatMap((t, i) => (t.some((m) => m.does === "strike" && m.n <= strike) ? [i + 1] : []));
  const hard = `On Hard each strike is ${strike} stronger${same.length === 0 ? "" : `, but ${strike === 1 ? "not" : "less"} on turn${same.length === 1 ? "" : "s"} ${and(same.map(String))}`}.`;
  return [...huntParts(key, false).map((p) => p.said), hard];
}

/** A hunt's turns by its hunter's id, at one difficulty; null for a foe that is no hunter. */
export function huntOfFoe(id: string, hard: boolean): readonly HuntPart[] | null {
  const f = FIGHTS.find((x) => idOf(hunterOf(x.key)) === id);
  return f === undefined ? null : huntParts(f.key, hard);
}

/** What brings a boss's other turns, by the word of its rule. */
const TURNS: Readonly<Partial<Record<OwnWord, string>>> = {
  sword: "From the turn after his sword breaks he frenzies, whatever turn it is",
  mouth: "From the turn after her light goes out she frenzies, whatever turn it is, and no more kin come",
  blood: "On the turn after he is down to that, two more Silkies come and he frenzies, whatever turn it is. From then on he has bled in every turn, so his pack bites him in each",
  clasp: "From the turn after her fifth arm takes hold she lets go of Whisk and frenzies, whatever turn it is, and squeezes every turn. No guard stops a squeeze, and it is one arm more",
  whale: "From the turn after he has eaten the last of the whale he frenzies, whatever turn it is, and no more kin come",
  inks: "From the turn after your draw pile has run out he frenzies, whatever turn it is, and no more kin come",
  steals: "From the turn after he is down to that he takes no more cards and frenzies, whatever turn it is",
  blinds: "From the turn after she is down to that she takes two colours at a time and frenzies, whatever turn it is",
  splits: "From the turn after it has broken both halves strike and it frenzies, whatever turn it is",
  smallest: "From the turn after he falls and rises he has no frenzy, and no more kin come",
};
/** The turns that come once a boss's own rule has turned its hunt, from the first of them on, with what its strikes have grown by then. */
function turnedParts(key: FightKey, hard: boolean, drawn: (t: Turn, on: number, grown: number, allThrough?: boolean) => HuntTurn): readonly HuntPart[] {
  const h = huntAt(key, hard);
  if (h.turned === undefined) return [];
  const { turns, frenzy, answers } = h.turned;
  const less = hard ? 0 : easierOf(key).strike;
  const start = grownFirst(h.turns[0]);
  const grows = h.grows ?? 1;
  // Which turn of the hunt they are is the player's doing, so none is counted and no kin is told with one.
  const alone = (t: HuntTurn): HuntTurn => ({ ...t, comes: [] });
  const said = turns.map((t, i) => turnSaid(t, start + i * grows, { each: null, less, allThrough: frenzy }));
  const more = `${grows} stronger with each turn that passes`;
  const through = frenzy ? " All its strikes have Through." : "";
  const dark: readonly HuntPart[] = answers === undefined ? [] : [{ kind: "answers", turns: [alone(drawn(answers, 1, start, true))], grows: 0, said: `On the turn her light goes out, all swim out and then she strikes on top of what that turn says: ${turnSaid(answers, start, { each: null, less, allThrough: true })}, all with Through.` }];
  return [...dark, {
    kind: "turned", turns: turns.map((t, i) => alone(drawn(t, i + 1, start + i * grows, frenzy))), grows,
    said: `${given(TURNS, h.own!.word)}. ${said.length === 1 ? `Every turn is ${said[0]}, ${more}.` : `The first of those turns is ${said[0]}, ${and(said.slice(1).map((x, i) => `the ${["second", "third", "fourth", "fifth"][i]} ${x}`))}, and it goes on so, ${more}.`}${through}`,
  }];
}

/** Who comes to a hunt, and when. */
function arrivalLines(key: FightKey): string[] {
  const { every } = given(FIGHT_SPECS, key);
  const comes = kinOf(key);
  if (every !== undefined) {
    const { name } = KIN_SPECS[every];
    const first = comes.filter((x) => x.turn === 1).length;
    const there = first === 0 ? "" : `${cap(numberWord(first))} ${several(name)} are there from the start. `;
    return [`${there}One ${there === "" ? name : "more"} comes on turn 2, and one more on every turn after it, while fewer than ${numberWord(FALL_TUNING.floor)} are there.`];
  }
  if (comes.length === 0) return ["No kin come to this fight."];
  return [...new Set(comes.map((x) => x.kin))].map((kin) => {
    const { name } = KIN_SPECS[kin];
    const turns = comes.filter((x) => x.kin === kin).map((x) => x.turn);
    const first = turns[0]!;
    const n = turns.filter((x) => x === first).length;
    const some = n === 1 ? cap(a(name)) : `${cap(numberWord(n))} ${several(name)}`;
    const begins = first === 1 ? `${some} ${n === 1 ? "is" : "are"} there from the start` : `${some} ${n === 1 ? "comes" : "come"} on turn ${first}`;
    // As many on each turn after it.
    const later = [...new Set(turns.slice(n))];
    const many = later.length === 0 ? 0 : (turns.length - n) / later.length;
    return `${begins}${later.length === 0 ? "" : `, and ${numberWord(many)} more on turn${later.length > 1 ? "s" : ""} ${and(later.map(String))}`}.`;
  });
}

/** What a hunter that noses food up brings into the fall: as much on every turn it strikes. */
function stirLines(h: ReturnType<typeof huntOf>): string[] {
  const n = stirred(h.turns[1] ?? h.turns[0]);
  return n === 0 ? [] : [`Each turn from turn 2 on, once it has struck, it noses ${n} food up out of the mud, and that lies on the sand for your next turn.`];
}
/** What a hunt eats, the hunter's own meals and its kin's. */
function mealLines(key: FightKey): string[] {
  const h = huntOf(key);
  const meals = h.turns.flatMap((t, i) => (eaten(t) === 0 ? [] : [{ turn: i + 1, n: eaten(t) }]));
  const kin = [...new Set(kinOf(key).map((x) => x.kin))].flatMap((k) => {
    const n = kinMoves(k, actOf(key)).reduce<number>((most, m) => (typeof m === "object" && "eat" in m ? Math.max(most, m.eat) : most), 0);
    return n === 0 ? [] : [`each ${KIN_SPECS[k].name} up to ${n} at a time`];
  });
  // One that eats every turn from its first meal on is told so once.
  const always = meals.length > 1 && meals.length === h.turns.length - meals[0]!.turn + 1 && [...h.turns.slice(meals[0]!.turn - 1), ...h.frenzy].every((t) => eaten(t) === meals[0]!.n);
  const own = always ? [`If there is food on the sand as a turn starts, from turn ${meals[0]!.turn} on, it eats up to ${meals[0]!.n}, and from the next turn its strikes are 1 stronger for each.`] : meals.map(({ turn, n }) => `If there is food on the sand as turn ${turn} starts, it eats up to ${n}, and from turn ${turn + 1} its strikes are 1 stronger for each.`);
  if (h.own?.word === "whale") return [`He eats up to ${h.own.each} every turn, turn 1 too, as his turn begins and before he strikes.`];
  if (h.own?.word === "smallest") return ["He eats creatures, by his own rule, and no food. Neither do his kin eat any."];
  if (own.length > 0) return [...own, ...(kin.length === 0 ? [] : [`Its kin eat too, ${and(kin)}.`])];
  if (kin.length > 0) return [`Of the hunt only the kin eat, ${and(kin)}.`];
  return ["The hunt eats no food, so all of it is yours."];
}

/** How hard a strike is that a rule adds, with what the hunter Grew on turn 1. */
const owed = (key: FightKey, each: number, start: number, hard: boolean): number => eased(each, hard ? 0 : easierOf(key).strike) + start;
/** At which difficulty a page tells its numbers: the one she plays, or both where no run stands behind the page. */
type At = "regular" | "hard" | "both";
/** What more there is to say of a hunter's own rule than its plate has room for. */
function ownMore(key: FightKey, own: OwnRule, first: Turn, tails: boolean, at: At): string[] {
  const start = grownFirst(first);
  const light = (each: number): string => `a light strike for ${owed(key, each, start, at === "hard")}${at === "both" ? `, or for ${owed(key, each, start, true)} on Hard,` : ""}`;
  if (own.word === "steals")
    return [
      "He takes it as his turn begins, before he strikes: the one that costs most as it stands in your hand. Of two that cost the same he takes the one you have held longer. A card that costs nothing goes last, and so does a source. With an empty hand he takes nothing.",
      "What he drops costs nothing for as long as you hold it. If you bring him down to it in your own turn, the cards are in your hand at once. If your strikes do it as you end the turn, you have them on your next turn. The ones he still has when the fight ends are in your deck again after it.",
    ];
  if (own.word === "parts")
    return [
      "Its health is that of all four together: its sail, its mouth, its tentacle and its brood. You choose which of them each of your strikes goes at. One you do not send at any of them goes at the sail, and once the sail is down at the one with least health. What a strike has over once its target is down is lost, unless it has Through.",
      `What is on the page is what counts: how hard the others strike goes up by ${own.each} at once as one of them falls, in the turn you do it. Each does its own until it is down: the sail's strike goes through your guards, the mouth's is the hardest, the tentacle stings what it strikes and what strikes it, and the brood makes all the strikes harder every turn. None of them blocks, and their wounds do not close.`,
    ];
  if (own.word === "splits")
    return [
      "It breaks as your turn ends, once your followers have struck and its Sting has been taken. So everything you do to it in that turn counts before the break, and nothing you do in the middle of a turn breaks it. If you take all its health in one turn, it does not break at all.",
      "Each half then has the health that was left, so there is twice as much still to do. You choose which half each of your strikes goes at. One you do not send at either goes at the front half, and once that is down at the back one. What a strike has over once its target is down is lost, unless it has Through. Neither half blocks, and their wounds do not close.",
    ];
  if (own.word === "blinds")
    return [
      "All that a card costs you counts for the colour on the card, whichever mana you pay it with. A card of two colours counts for both, and one of no colour for none. If the cards of one colour cost you as much as those of another, she takes neither.",
      "No source of that colour gives you mana through your next turn, not one you lay in it either, and no mana stone of it. A source of two colours gives the other one. Once her second lamp is open she takes the two colours whose cards cost you most, even when they are equal.",
    ];
  if (own.word === "smells") return ["The food is counted as its turn begins, when your followers have eaten. What your guards drop as they sink, and what they stir up, counts from the turn after."];
  if (own.word === "ribbons") return [`${cap(numberWord(own.from))} of its arms are down as the hunt begins, and nothing strikes on turn 1. After that it strikes once for each arm that is down, so an ink before all four are puts off every one still to come by a turn.`];
  if (own.word === "breath")
    return [
      `It has ${numberWord(own.at)} breaths. One goes as each turn ends, and when the last is gone the hunt is won, whatever health it has left.`,
      "A guard that sinks costs it nothing, and neither does one that meets another strike than the first. If the breath it loses so was its last, it goes up at once, and the rest of its strikes do not come.",
    ];
  if (own.word === "feeds") return ["At full health it gets them on top, so the first of yours counts as much as the last. What sinks by your own doing gives it nothing."];
  if (own.word === "wards") return ["Every hit is smaller: a strike, a guard's bite, a Vent, a trick. A hit of no more than they take off does nothing. Its Sting does all it would, for nothing makes Sting smaller."];
  if (own.word === "curls") return ["Only a strike that costs it health curls it up. A Vent, a trick or Sting does not, but while it is curled up they do nothing to it either."];
  if (own.word === "tall") return [`On turn 1 it takes a strike of ${own.at}, and ${own.each} more on every turn after it. The strike counts as it comes, with Shoal and all, so small ones that strike together may reach where one alone does not. Anyone can guard and eat as ever. A Vent, a trick and Sting reach it.`];
  if (own.word === "hooks") return ["One that sinks on guard is not held, and neither is one that guards against its kin."];
  if (own.word === "slimes") return ["The strike itself is made with all its power, and so is the bite of a guard. It eats by your order or with Gulp, and one bite is enough.", "What strikes or guards against its kin alone is not slimed."];
  if (own.word === "carries") return ["That is the biggest by power and toughness of those that strike together, whether or not it sinks the Sponge, and also where nothing can block them. A strike made in the middle of your turn meets it too, and it meets one a turn. What has Through goes on past it.", "If it loses its Sponge it picks up another. You have one whole turn with nothing in the way, and the new one is there as the turn after that starts."];
  if (own.word === "arms") return [`Each of those is ${light(own.each)} and grows with its others. One that strikes more than once still counts as one.`];
  if (tails) return ["One that its tail stuns stays tired through your next turn: it strikes, eats and guards nothing then. The tail is no strike, so no guard stops it and Dazzling the hunter does not dim it."];
  if (own.word === "keeps") return ["One it has swallowed has not sunk, so it leaves no food. Only what hurts the hunter while it holds one counts, and the biggest it holds comes out first: it joins again, unhurt, with all it had grown.", `It has room for ${numberWord(own.most)}. While it is full, whoever it would swallow sinks as in any hunt. The cards of those inside are yours again when the fight is over.`];
  if (own.word === "bites") return ["A guard stops one as it stops any strike, and hits it back: only the bite in it stays. With nobody on your floor they bite you.", "A bitten follower stays that much smaller, whatever becomes of the shark. One that goes back to your hand is whole when you cast it again. One with no toughness left sinks."];
  if (own.word === "cuts") return ["All of them strike with all they have, and are cut as each is done. One that a kin blocks, or whose strike takes nothing off it, is not cut but is counted. It is a hit and no strike: no guard stops it, and Shell makes it smaller."];
  if (own.word === "jets") return [jetMore("it")];
  if (own.word === "inks") return [`The two lie open all through your turn. The first ${own.each} damage he takes in it clears the one you would draw first, and the next ${own.each} the other.`, "One you draw in your turn is safe, and so are both when you look at the top of your draw pile. A card that comes clear is the next you draw.", "A card he has taken lies in no pile, and it is in your deck again after the fight."];
  if (own.word === "whale") return [`He comes after your animals have eaten and your Vents have burned. What they took this turn comes off his part, so ${numberWord(Math.ceil(own.each / FALL_TUNING.eat))} that eat leave him nothing.`, "What sinks falls on the heap and is more for him, and he goes on eating it when the whale is gone."];
  if (own.word === "smallest") return [`${jetMore("he")} He is back for his own turn.`];
  if (own.word === "lamps") return [`Every card you ink with is a cloud, and an ink that happens twice makes two of each. Each lamp is ${light(own.each)} in its next turn and in no other.`, `It has no more than ${numberWord(own.most)} of them lit. What you ink with on the turn that wins costs nothing.`];
  if (own.word === "cannibal") return ["A Squid that sinks leaves no food, whoever sank it.", `Each it has eaten is ${light(own.each)} every turn from then on.`];
  if (own.word === "cap") return ["A strike, a guard's bite, a Vent, a trick and what its Sting takes in one go are a hit each."];
  if (own.word === "sleeps") return [`One hit that takes ${own.from} health off it wakes it, and it strikes in that same turn. Smaller hits do not, and it is awake on turn ${own.until} whatever you do. What its Sting takes in one go is a hit too.`, "The health it puts on is on top of all it came with, and its strikes stay as hard as its sleep has made them."];
  if (own.word === "crowds") return ["They are counted once, as its turn begins: one that sank on a strike or left is not there, and one that sinks on guard was. A strike is that much stronger on a guard too."];
  if (own.word === "lights") return ["That is your strikes, Vents and tricks. Sting is on it already and goes on, and a kin that blocks is struck as ever.", "A Lightfish strikes every turn, so your guards can bite it, and it blocks only on the turn it comes. One that is Dazzled does not shine."];
  if (own.word === "barrels") return ["It does it from turn 2 on, once every strike of the turn is done: whoever guards still guards. The one it takes sinks and leaves its food, and the Pram is a 3/3 whatever that one was.", "One Pram is with it as the fight opens. Sink one and it makes another, so two you leave alone are the last."];
  if (own.word === "buried") return ["Tricks, Vents and Sting find it as ever. It has to come out of the mud to strike, so one of yours that strikes back in its turn finds it too."];
  return [];
}
/** Of one that takes only so much in a turn. */
const jetMore = (who: "it" | "he"): string => `Tricks, Vents and Sting count as strikes do. What is more than ${who} takes is lost, and a strike that comes after finds nothing.`;
/** A mark on a hunter's health as it is on Regular. */
const onRegularHealth = (key: FightKey) => (mark: number): number => Math.round((mark * given(HUNTERS, key).hp) / huntOf(key).health);
/** Its own rule; of a boss also how that turns the hunt, and the body one rises in. */
const onHardHealth = (key: FightKey) => (mark: number): number => Math.round((mark * onHard(key).health) / huntOf(key).health);
const healthAt = (key: FightKey, at: At) => (at === "hard" ? onHardHealth(key) : onRegularHealth(key));
function ruleLines(key: FightKey, at: At): string[] {
  const { own, second, turns } = huntOf(key);
  const health = healthAt(key, at);
  const later = laterSaid(own!, health);
  return [
    own!.says,
    ...(later === null ? [] : [later]),
    ...(at === "both" && (own!.word === "mouth" || own!.word === "blood") ? [`On Hard that is at ${onHardHealth(key)(own!.at)} health.`] : []),
    ...ownMore(key, own!, turns[0], turns.some((t) => t.some((m) => m.does === "tail")), at),
    ...(second === undefined ? [] : [`He rises with ${health(second.health)} health${at === "both" ? `, ${onHardHealth(key)(second.health)} on Hard,` : ""} and ${second.each} more for each he ate.`]),
  ];
}

function hunterParts(key: FightKey, at: At): OwnPart[] {
  const h = huntOf(key);
  const { food, kit } = given(FIGHT_SPECS, key);
  const grows = h.turns[0].some((m) => m.does === "grow");
  return [
    { title: "Who it is", lines: [given(WHO, key)] },
    ...(h.own === undefined ? [] : [{ title: "Its own rule", lines: ruleLines(key, at) }]),
    { title: "Turn by turn", place: "moves", lines: [`${grows ? "The numbers count what it Grows on turn 1. " : ""}Every light strike has Through.${h.own?.word === "smallest" ? " The power of what he eats comes on top." : ""}`, ...turnLines(key), ...(h.dark === true ? ["It is dark, so its numbers show only while a follower with Glow stands on your floor."] : [])] },
    { title: "Who comes", lines: arrivalLines(key) },
    { title: "What it eats", lines: [...(food === undefined ? [] : [kit === true ? `The whale lies here, so the fight opens with ${food} food on the sand.` : `The fight opens with ${food} food on the sand.`]), ...stirLines(h), ...mealLines(key)] },
  ];
}

// ---- a kin ------------------------------------------------------------------------------------------------------------------

/** What a kin does from the turn it comes, round and round. */
function roundLines(kin: Kin, act: 1 | 2 | 3): string[] {
  const k = KIN_SPECS[kin];
  const [power] = k.bodies[act - 1]!;
  const moves = kinMoves(kin, act);
  const grows = moves.some((m) => typeof m === "object" && ("grow" in m || "wave" in m));
  const does = moves.map((m) => (m === "strike" ? (grows ? "strikes for its power" : `strikes for ${power}`) : m === "wait" ? "waits, so it can block in your next turn" : "grow" in m ? `Grows ${m.grow}` : "wave" in m ? `strikes for its power, and then Grows ${m.wave}` : "brood" in m ? `makes every strike of the others ${m.brood} harder for good, and 1 more for each of the four that has fallen` : `eats up to ${m.eat} food`));
  const [first, ...more] = does;
  const always = more.every((x) => x === first);
  const round = always && first!.startsWith("waits") ? "It waits every turn and never strikes, so it can block in each of yours." : k.part === true ? `It ${first} every turn. It never blocks.` : always ? `It ${first} every turn. A strike tires it, so after its first strike it never blocks.` : `On the turn it comes it ${first}. ${more.map((x, i) => `On the ${i === 0 ? "next" : "one after"}, it ${x}.`).join(" ")} Then it begins again.`;
  return [
    round,
    ...(grows ? ["A kin that Grows N gets +N/+N."] : []),
    ...(moves[0] === "wait" ? [] : ["One that is there as the fight starts waits on turn 1 and begins on turn 2."]),
    ...(moves.some((m) => typeof m === "object" && "eat" in m) ? ["If there is no food as your turn starts, it skips its meal and does what comes after it.", "It grows +1/+1 for each food it eats."] : []),
  ];
}

/** The hunters of an act a kin comes with. */
const huntsWith = (kin: Kin, act: 1 | 2 | 3): string[] => FIGHTS.filter((f) => f.act === act && kinOf(f.key).some((x) => x.kin === kin)).map((f) => huntOf(f.key).name);

function kinParts(kin: Kin, act: 1 | 2 | 3): OwnPart[] {
  const k = KIN_SPECS[kin];
  const hunts = huntsWith(kin, act);
  const does = [
    ...(k.threads === undefined ? [] : [`What it hits, or what hits it, is Stung ${k.threads}.`]),
    // One of a pack that goes by blood.
    ...(FIGHTS.some((f) => kinOf(f.key).some((x) => x.kin === kin) && huntOf(f.key).own?.word === "blood") ? ["It strikes whoever has bled this turn, you or the hunter or both, and circles while neither has."] : []),
    ...(k.shell === undefined ? [] : [`It has a shell, so each hit on it is ${k.shell} smaller.`]),
    ...(k.blind === true ? ["It has no eyes, so it cannot be Dazzled."] : []),
  ];
  return [
    { title: "Turn by turn", place: "moves", lines: [...roundLines(kin, act), ...does] },
    { title: "Who it is", lines: [KIN_WHO[kin]] },
    ...(hunts.length === 0 ? [] : [{ title: "Where it comes", lines: [`In this act it comes with ${and(hunts)}.`] }]),
  ];
}

// ---- by id ------------------------------------------------------------------------------------------------------------------

const PARTS: ReadonlyMap<string, (at: At) => readonly OwnPart[]> = new Map([
  ...FIGHTS.map((f) => [idOf(hunterOf(f.key)), (at: At) => hunterParts(f.key, at)] as const),
  ...KIN.flatMap((k) => ([1, 2, 3] as const).map((act) => [idOf(kinKey(k, act)), () => kinParts(k, act)] as const)),
]);

/** What a foe's page says, by its id. */
export const enemyParts = (id: string, at: At = "both"): readonly OwnPart[] => PARTS.get(id)?.(at) ?? [];

/** A hunter is told by the stop it waits at. */
const FIGHT_KIND = { normal: KINDS.fight.word, elite: KINDS.hard.word, boss: "Boss" } as const;
const FOES: ReadonlyMap<string, OwnFoe> = new Map([
  ...FIGHTS.map((f) => [idOf(hunterOf(f.key)), { role: FIGHT_KIND[f.tier], line: given(WHO, f.key) }] as const),
  ...KIN.flatMap((k) => ([1, 2, 3] as const).filter((act) => huntsWith(k, act).length > 0).map((act) => [idOf(kinKey(k, act)), { role: "Kin", line: KIN_WHO[k] }] as const)),
]);

/** What kind of foe it is, by the stop he meets it at, and who it is; null for a kin in an act where no hunt brings it. */
export const foe = (id: string): OwnFoe | null => FOES.get(id) ?? null;

const WAYS: Partial<Readonly<Record<FightKey, string>>> = { "boss-3": "Carmine and his pack", "boss-3b": "Carmine at the whale", "boss-3c": "Carmine in his ink" };
/** What one who fights in several ways is called in RULES, where he stands once for each; null for anybody else. */
export const wayOf = (id: string): string | null => FIGHTS.flatMap((f) => (idOf(hunterOf(f.key)) === id ? [WAYS[f.key as FightKey] ?? null] : []))[0] ?? null;
/** A hunter's own rule, as its plate says it; null for a foe without one. */
export const ruleSaid = (id: string): string | null => {
  const f = FIGHTS.find((x) => idOf(hunterOf(x.key)) === id);
  return f === undefined ? null : (huntOf(f.key).own?.says ?? null);
};

/** What a boss's own rule turns its fight into, at one difficulty; null for a foe whose rule never does. */
export function laterOf(id: string, hard: boolean): string | null {
  const f = FIGHTS.find((x) => idOf(hunterOf(x.key)) === id);
  const own = f && huntOf(f.key).own;
  return f === undefined || own === undefined ? null : laterSaid(own, healthAt(f.key, hard ? "hard" : "regular"));
}

/** How hard each strike is that a hunter's own rule adds to its turns; null for a rule that adds none. */
export function owedBy(id: string, hard: boolean): number | null {
  const f = FIGHTS.find((x) => idOf(hunterOf(x.key)) === id);
  if (f === undefined) return null;
  const { own, turns } = huntOf(f.key);
  return own?.word === "arms" || own?.word === "lamps" || own?.word === "cannibal" ? owed(f.key, own.each, grownFirst(turns[0]), hard) : null;
}

/** What a kin does in one turn. `strikes`: how hard, before what it has grown. */
export type KinTurn = { readonly strikes: number | null; readonly eats: number; readonly grows: number };
/** A kin's body as it comes, and its turns from then on, round and round; null for a foe that is no kin. */
export function kinRound(id: string): { readonly power: number; readonly toughness: number; readonly turns: readonly KinTurn[] } | null {
  for (const kin of KIN)
    for (const act of [1, 2, 3] as const) {
      if (idOf(kinKey(kin, act)) !== id) continue;
      const [power, toughness] = KIN_SPECS[kin].bodies[act - 1]!;
      const turns = kinMoves(kin, act).map((m): KinTurn => (m === "strike" ? { strikes: power, eats: 0, grows: 0 } : m === "wait" ? { strikes: null, eats: 0, grows: 0 } : "grow" in m ? { strikes: null, eats: 0, grows: m.grow } : "wave" in m ? { strikes: power, eats: 0, grows: m.wave } : "brood" in m ? { strikes: null, eats: 0, grows: 0 } : { strikes: null, eats: m.eat, grows: 0 }));
      return { power, toughness, turns };
    }
  return null;
}

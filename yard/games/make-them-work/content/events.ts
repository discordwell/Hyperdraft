// Random encounters, of two kinds, each with its own sign on the map and its own stories. Somebody in an elevator has something
// to say about his list or his money. On a bus there are people, clothes and other streets. A choice shows what it takes (`price`)
// and what it gives (`gain`), in the verbs of the run (words.ts, meet.ts), and a gamble its odds. One that can't be paid for is
// drawn and can't be pressed. Getting out is always there and costs nothing.

import type { Act, CardInDeck, Die, Doing, Look, PageRules, RunState, Use, UseOf } from "../../../packages/run/src/index.ts";
import { lookOf, pick } from "../../../packages/run/src/index.ts";
import { hisPeople } from "../fight/joins.ts";
import { GROUPS, PEOPLE, amid, inSentence, standsIn } from "../fight/people.ts";
import { cityOf, elsewhere, moreOf } from "./cities.ts";
import { GEAR, owns } from "./gear.ts";
import type { Mine } from "./index.ts";
import type { VERBS } from "./words.ts";
import { PARTNER } from "./who.ts";

type Run = RunState<Mine>;
/** `lift`: somebody in an elevator; `ride`: a bus. */
export type Kind = "lift" | "ride";
/** Who and what is there, drawn as he comes in, so that a choice can name them. */
type Drawn = { readonly who?: string; readonly other?: string; readonly mine?: string; readonly his?: string; readonly group?: string; /** He has nearly all his patience: whoever would give him some has something else for him. */ readonly full?: true };
type Uses = readonly UseOf<typeof VERBS>[];
/** `then`: what comes of it, `lost`: what comes of a gamble that goes the other way, `alone`: what comes of somebody who has signed and was not taken along. `more`: it can be done again. */
type Option = { readonly id: string; readonly word: string; readonly price: Uses; readonly gain: Uses; readonly then: string; readonly lost?: string; readonly alone?: string; readonly more?: true };
type Told = { readonly says: string; readonly options: readonly Option[]; /** What going on without any of them is called. */ readonly leave?: string };
type Story = {
  readonly kind: Kind;
  readonly acts?: readonly number[];
  /** Whether it can come at all as things stand. */
  readonly when?: (s: Run) => boolean;
  /** How much likelier it comes than another one; and it comes before those not met in earlier runs too. */
  readonly often?: number;
  readonly draws?: (s: Run, d: Die) => Drawn;
  readonly tells: (at: Drawn & { readonly times: number }) => Told;
};
const lift = (says: string, options: readonly Option[] | ((full: boolean) => readonly Option[]), more: Partial<Pick<Story, "acts" | "when">> = {}): Story => ({ kind: "lift", tells: ({ full }) => ({ says, options: typeof options === "function" ? options(full === true) : options }), ...more });

/** Under so much patience to get back a rest is no choice: "+1", five times in ten fights (two players by hand, 2026-12-29). */
const NEARLY = 8;
const lacks = (s: Pick<Run, "health" | "healthMax">): number => s.healthMax - s.health;

/** Whoever of a rung does not come along yet. */
const others = (s: Run, rung: string): readonly string[] => Object.keys(PEOPLE).filter((id) => PEOPLE[id]!.rung === rung && PEOPLE[id]!.week > 0 && !hisPeople(s).includes(id));
const notHis = (s: Run): readonly string[] => Object.keys(GEAR).filter((id) => !owns(s, id));
/** An office of this city that is on none of its streets, before one that is. */
const officeOf = (s: Run, d: Die): string => {
  const all = Object.keys(GROUPS).filter((id) => GROUPS[id]!.act === s.act && GROUPS[id]!.rank === "fight" && standsIn(id, cityOf(s.chart)) && !s.shown.groups.includes(id)), away = all.filter((id) => !s.chart.stops.some((x) => x.group === id));
  return pick(d, away.length > 0 ? away : all);
};

/** Six lunches: each eaten makes it likelier that somebody comes for them. */
const LUNCHES = 6, eats = (times: number): number => Math.max(20, 80 - 20 * times);

export const EVENTS: Readonly<Record<string, Story>> = {
  accounts: lift("The elevator is stuck. The man beside you opens a spreadsheet.", (full) => [
    { id: "hear", word: "Let him invest $25", price: [{ v: "pay", n: 25 }], gain: [{ v: "owed", by: "accounts", n: 75 }], then: "\"You won't regret it,\" he says. \"Statistically.\"" },
    { id: "yours", word: "Tell him about your day", price: [], ...(full ? { gain: [{ v: "gold", n: 15 }], then: "He gives you $15 and gets out at the next floor." } : { gain: [{ v: "heal", n: 8 }], then: "He gets out at the next floor." }) },
  ], { acts: [1, 2, 3] }),
  mirror: lift("The elevator is all mirrors. Somebody has forgotten their dry cleaning in it.", [
    { id: "bag", word: "Take it", price: [{ v: "hurt", n: 5 }], gain: [{ v: "piece", id: "fleece" }], then: "It is a vest. Of course it is a vest." },
    { id: "speech", word: "Hold up your list", price: [{ v: "hurt", n: 5 }], gain: [{ v: "copy", n: 1 }], then: "It is on there twice now." },
  ]),
  movers: lift("A woman is moving forty boxes by herself. This is box two.", [
    { id: "carry", word: "Help her carry", price: [{ v: "hurt", n: 5 }], gain: [{ v: "piece", id: "jacket" }], then: "\"Keep the jacket,\" she says. \"It's my ex's.\"" },
    { id: "sort", word: "Put something of yours in a box", price: [{ v: "pay", n: 30 }], gain: [{ v: "remove", n: 2 }], then: "She tapes it shut and writes MISC on it." },
  ]),
  clipboard: lift("It is Bring Your Daughter to Work Day. She is nine, she has a clipboard, and you are not on her list.", [
    { id: "form", word: "Show her your list", price: [], gain: [{ v: "change", n: 1 }], then: "She hands it back. There are corrections." },
    { id: "rules", word: "Ask her how she would do it", price: [{ v: "hurt", n: 5 }], gain: [{ v: "card", id: "allhands", up: 1 }], then: "\"Everybody does one thing,\" she says. \"At the same time. I say when.\"" },
  ]),
  voice: {
    kind: "lift",
    when: (s) => lacks(s) >= NEARLY,
    tells: ({ times }) => ({
      says: times === 0 ? "The elevator is stuck, and help has been on its way for some time. A courier lies on the floor with six lunches." : `It was very good. ${times === LUNCHES ? "It was the last one." : `There ${LUNCHES - times === 1 ? "is one" : `are ${LUNCHES - times}`} left.`}`,
      options: [
        ...(times === LUNCHES ? [] : [{ id: "sleep", word: times === 0 ? "Eat one" : "Eat another one", price: [], gain: [{ v: "chance", of: eats(times), win: [{ v: "heal", n: 10 }], lose: [{ v: "hurt", n: 10 }] }], then: "", lost: "The doors open. Six people are standing there, and they are hungry.", more: true } as const]),
        { id: "climb", word: "Climb out through the roof", price: [{ v: "hurt", n: 7 }], gain: [{ v: "piece", id: "driving" }], then: "Somebody has left driving gloves up there." },
      ],
    }),
  },
  pitch: lift("He has until the top floor to explain his company to you. Then the elevator gets stuck.", [
    { id: "hear", word: "Put $30 into it", price: [{ v: "pay", n: 30 }], gain: [{ v: "chance", of: 35, win: [{ v: "gold", n: 120 }], lose: [] }], then: "The company is sold on the eleventh floor.", lost: "The company fails on the eleventh floor. He is already telling you about the next one." },
    { id: "what", word: "Ask him what it does", price: [{ v: "hurt", n: 4 }], gain: [{ v: "remove", n: 1 }], then: "He starts crossing things out. When you leave, he is still at it." },
  ]),
  leaving: lift("Somebody's leaving party has moved into the elevator. Nobody knows who is leaving.", (full) => [
    { id: "slice", price: [], ...(full ? { word: "Take the cake along", gain: [{ v: "card", id: "cake" }], then: "It says GOOD LUCK and a name. The name comes off with a knife." } : { word: "Have a slice", gain: [{ v: "heal", n: 10 }], then: "It said GOOD LUCK and a name. You have eaten the name." }) },
    { id: "you", word: "Say that it is you", price: [{ v: "hurt", n: 6 }], gain: [{ v: "purse", from: 20, to: 80 }], then: "Everybody claps. There is $N in the envelope, and you have to say a few words." },
  ]),
  alarms: lift("A young doctor is asleep on her feet. She has set six alarms.", [
    { id: "off", word: "Turn them all off", price: [{ v: "hurt", n: 5 }], gain: [{ v: "card", id: "sleepin" }], then: "Somebody else takes her shift." },
    { id: "take", word: "Take one along", price: [], gain: [{ v: "card", id: "alarm", up: 1 }], then: "The one for 4:55. Nobody will miss it." },
  ]),
  retired: lift("He retired at forty and has never been busier. It is time for his stretches.", (full) => [
    { id: "join", word: "Stretch with him", price: [{ v: "hurt", n: 6 }], gain: [{ v: "better", n: 2 }], then: "\"You're a natural,\" he says. You bent down once." },
    { id: "after", word: "Ask what comes after this", price: [], ...(full ? { gain: [{ v: "remove", n: 1 }], then: "He looks at the schedule for a long time. Then he lies down on the floor, and you cross something off too." } : { gain: [{ v: "heal", n: 9 }], then: "He looks at the schedule for a long time. Then he lies down on the floor." }) },
  ]),
  sleep: lift("She made an app that helps people sleep. She has been up with it for two nights.", [
    { id: "buy", word: "Start the free trial", price: [{ v: "fee", by: "sleep", n: 8, fights: 4 }], gain: [{ v: "heal", n: 25 }], then: "It is rain on a tent. It works. You never find out how to cancel it." },
    { id: "show", word: "Show her how you do it", price: [], gain: [{ v: "card", id: "snooze", up: 1 }], then: "You shut your eyes. She writes down: \"No app?\"" },
  ], { when: (s) => lacks(s) >= 2 * NEARLY }),
  bet: lift("He keeps a treadmill in the elevator. He bets you that he can run longer than you can stand there.", [
    { id: "stay", word: "Stand there", price: [], gain: [{ v: "chance", of: 60, win: [{ v: "gold", n: 60 }], lose: [{ v: "hurt", n: 12 }] }], then: "By the ninth floor he is out of breath, and you are still standing there. He pays.", lost: "On the top floor he is still running. He is also on a call." },
    { id: "plug", word: "Pull the plug", price: [{ v: "hurt", n: 5 }], gain: [{ v: "card", id: "treadmill", up: 1 }], then: "The belt stops. \"Keep it,\" he says. \"I have one on every floor.\"" },
  ]),
  club: lift("He owns a club, and keeps looking past you for somebody more important. There is nobody else in the elevator.", (full) => [
    ...(full ? [] : [{ id: "past", word: "Look past him too", price: [], gain: [{ v: "heal", n: 9 }], then: "He turns round to see who it is." } as const]),
    { id: "know", word: "Say that you know everybody", price: [{ v: "hurt", n: 6 }], gain: [{ v: "card", id: "seating" }], then: "He asks you to do his seating plan." },
    { id: "join", word: "Become a member", price: [{ v: "pay", n: 50 }], gain: [{ v: "any", rarity: "rare" }], then: "You get a card." },
  ]),

  shuttle: {
    kind: "ride",
    draws: (s, d) => ({ group: officeOf(s, d) }),
    tells: ({ group = "", full }) => ({
      says: "This is a company shuttle. Everybody on it is at work already.",
      options: [
        { id: "along", word: "Ride along to the office", price: [{ v: "office", group }], gain: [{ v: "gold", n: 25 }, { v: "find" }], then: "" },
        { id: "back", word: "Lie down in the back row", price: [], ...(full ? { gain: [{ v: "gold", n: 20 }], then: "Nobody notices. You are marked as attending, and paid for it." } : { gain: [{ v: "heal", n: 10 }], then: "Nobody notices. You are marked as attending." }) },
      ],
    }),
  },
  // The owner, 2026-12-29: "The bus that drops you off at a different stop needs to be optional. It only makes sense if you have multiple paths."
  // He gets off where he likes at the next hour, his own street too; nothing is passed over, and all of it is on the map before he chooses.
  wrongbus: {
    kind: "ride",
    when: (s) => elsewhere(s).length > 0,
    often: 8,
    tells: ({ full }) => ({
      says: "This is the wrong bus. It stops everywhere.",
      options: [
        { id: "stay", word: "Stay on it", price: [], gain: [{ v: "roam" }], then: "" },
        full ? { id: "look", word: "Look under the seats", price: [], gain: [{ v: "gold", n: 18 }], then: "You find $18 and one glove. You leave the glove." } : { id: "sleep", word: "Sleep to the last stop and back", price: [], gain: [{ v: "heal", n: 12 }], then: "You wake up where you got on." },
      ],
    }),
  },
  dayshift: {
    kind: "ride",
    when: (s) => !s.chart.stops.find((x) => x.id === s.path.at(-1))!.next.some((id) => moreOf(s.chart.stops.find((x) => x.id === id)!)?.bus === true),
    tells: ({ full }) => ({
      says: `${PARTNER} has the day shift today. She has kept the front seat for you.`,
      options: [
        { id: "front", word: "Sit with her", price: [], ...(full ? { gain: [{ v: "upgrade", n: 1 }], then: "She reads your list at the red lights. She has suggestions." } : { gain: [{ v: "heal", n: 14 }], then: "You talk all the way. You miss your stop twice." }) },
        { id: "next", word: "Tell her what you are up to", price: [], gain: [{ v: "next", how: "bus" }], then: "She has a bus. She can park where she likes." },
      ],
    }),
  },
  seat: {
    kind: "ride",
    draws: (s, d) => ({ who: pick(d, others(s, "white")) }),
    tells: ({ who = "", full }) => ({
      says: `${inSentence(who)} gives you a seat, and then asks what else there is to do.`,
      options: [
        { id: "come", word: "Think of something", price: [], gain: [{ v: "signs", who }], then: `${inSentence(who)} gets off where you get off.`, alone: `${inSentence(who)} goes to mow your lawn.` },
        { id: "lunch", word: "Ask for lunch", price: [], ...(full ? { gain: [{ v: "gold", n: 15 }], then: "There is a lunch budget. There are also minutes of the lunch budget." } : { gain: [{ v: "heal", n: 12 }], then: "There is lunch. There are also minutes of the lunch." }) },
      ],
    }),
  },
  better: {
    kind: "ride",
    when: (s) => hisPeople(s).some((who) => PEOPLE[who]!.rung !== "owner"),
    draws: (s, d) => ({ who: pick(d, hisPeople(s).filter((x) => PEOPLE[x]!.rung !== "owner")), other: pick(d, others(s, "executive")) }),
    tells: ({ who = "", other = "" }) => ({
      says: `${inSentence(who)} is on the phone. Somebody has made a better offer.`,
      options: [
        { id: "go", word: "Say goodbye", price: [{ v: "quits", who }], gain: [{ v: "gold", n: 80 }], then: "You get a finder's fee." },
        { id: "you", word: "Take the phone", price: [{ v: "quits", who }, { v: "hurt", n: 6 }], gain: [{ v: "signs", who: other }], then: `All you said was "sure". ${inSentence(other)} starts today.`, alone: `All you said was "sure". ${inSentence(other)} starts today, on your lawn.` },
      ],
      leave: "HANG UP",
    }),
  },
  outfit: {
    kind: "ride",
    when: (s) => s.artifacts.length > 0 && notHis(s).length > 0,
    draws: (s, d) => ({ mine: pick(d, s.artifacts.map((x) => x.id)), his: pick(d, notHis(s)) }),
    tells: ({ mine = "", his = "" }) => ({
      says: "The man opposite can't stop looking at what you are wearing.",
      options: [
        { id: "swap", word: "Swap with him", price: [{ v: "strip", id: mine }], gain: [{ v: "piece", id: his }], then: "He changes right there. Nobody looks up." },
        { id: "sell", word: "Name a price", price: [{ v: "strip", id: mine }], gain: [{ v: "gold", n: 50 }], then: "\"Unwashed?\" he asks. He pays." },
      ],
    }),
  },
  gymbag: {
    kind: "ride",
    when: (s) => notHis(s).length > 0,
    tells: () => ({
      says: "Somebody has left a gym bag on the back seat.",
      options: [
        { id: "open", word: "Open it", price: [], gain: [{ v: "chance", of: 65, win: [{ v: "find" }], lose: [{ v: "hurt", n: 10 }] }], then: "There is something in it for you.", lost: "It was protein powder. It is everywhere now." },
        { id: "driver", word: "Give it to the driver", price: [], gain: [{ v: "gold", n: 18 }], then: "There is a reward. It comes with a flyer for the gym." },
      ],
    }),
  },
  interns: {
    kind: "ride",
    tells: () => ({
      says: "Thirty interns are on this bus. They have all been told to get some experience.",
      options: [
        { id: "take", word: "Take two of them", price: [{ v: "hurt", n: 4 }], gain: [{ v: "card", id: "agency", n: 2 }], then: "The other twenty-eight ask what they could have done better." },
        { id: "carry", word: "Let them do something for you", price: [{ v: "hurt", n: 4 }], gain: [{ v: "remove", n: 1 }], then: "It takes all thirty of them. It is done by the next stop." },
      ],
    }),
  },
  race: {
    kind: "ride",
    draws: (s) => ({ who: s.act === 1 ? "rival" : "triathlon" }),
    tells: ({ who = "" }) => ({
      says: `${inSentence(who)} is running beside the bus. The passengers are taking bets.`,
      options: [
        { id: "bus", word: "Put $20 on the bus", price: [{ v: "pay", n: 20 }], gain: [{ v: "chance", of: 70, win: [{ v: "gold", n: 40 }], lose: [] }], then: "The light is green. The bus wins.", lost: `The light is red. ${inSentence(who)} waves.` },
        { id: "him", word: `Put $20 on ${amid(who)}`, price: [{ v: "pay", n: 20 }], gain: [{ v: "chance", of: 30, win: [{ v: "gold", n: 95 }], lose: [] }], then: `The light is red. ${inSentence(who)} wins.`, lost: `The light is green. ${inSentence(who)} is still running.` },
      ],
    }),
  },
  shoulder: {
    kind: "ride",
    draws: (s, d) => ({ who: pick(d, others(s, "executive")) }),
    tells: ({ who = "" }) => ({
      says: `Somebody has fallen asleep on your shoulder. It is ${amid(who)}.`,
      options: [
        { id: "still", word: "Don't move", price: [{ v: "hurt", n: 9 }], gain: [{ v: "signs", who }], then: "\"I haven't slept like that in years. Who do you work for?\"", alone: "\"I haven't slept like that in years. Does anything need mowing?\"" },
        { id: "phone", word: "Answer the phone", price: [], gain: [{ v: "gold", n: 40 }], then: "You say no nine times. There is a bonus for that." },
      ],
    }),
  },
};

// ---------------------------------------------------------------------------
// The page.

/** The encounter he is in. `done`: what he has chosen, and what came of it; until then it stands open. `from`: the cards that came with it begin at this number. */
export type Encounter = { readonly at: "encounter"; readonly id: string; readonly drawn: Drawn; times: number; done: { readonly choice: string; lost: boolean; readonly better: string[]; readonly from: number; /** What was in the envelope. */ got?: number } | null };
export type EncounterSeen = {
  readonly at: "encounter"; readonly id: string; readonly kind: Kind; readonly drawn: Drawn; readonly says: string; readonly leave: string; /** What he has done here already and can do again. */ readonly again: string | null;
  readonly options: readonly { readonly id: string; readonly word: string; readonly pays: readonly Use[]; readonly gives: readonly Use[]; /** The verb of it that can't be done now. */ readonly shut: string | null }[];
  readonly done: { readonly choice: string; readonly lost: boolean; /** The cards that came or got better. */ readonly cards: readonly CardInDeck[] } | null;
};
type Book = Parameters<PageRules<Encounter, Mine>["legal"]>[0];

export const toldOf = ({ id, drawn, times }: Pick<Encounter, "id" | "drawn" | "times">): Told => EVENTS[id]!.tells({ ...drawn, times });
/** Why a choice can't be taken, by its verb: of a gamble, what it can't lose or win. */
const shut = (book: Book, uses: readonly Use[], look: Look): string | null => {
  const v = book.tongue.shut(uses, look);
  return v === "chance" ? uses.flatMap((u) => (u.v === "chance" ? [book.tongue.shut([...(u["win"] as readonly Use[]), ...(u["lose"] as readonly Use[])], look)] : [])).find((x) => x !== null) ?? v : v;
};
/** What came of it, by how it went and what he did on the pages after it. */
const cameOf = (s: Run, took: Option, { lost, got }: NonNullable<Encounter["done"]>): string => {
  const who = took.gain.flatMap((u) => (u.v === "signs" ? [u.who] : []))[0];
  return ((lost ? took.lost : who !== undefined && !s.own.along.includes(who) ? took.alone : undefined) ?? took.then).replace("$N", got === undefined ? "money" : `$${got}`);
};
/** What a choice gives as things stand: 9 patience where 9 are gone, and then `full` says how much it would be. In full where its price changes that first. */
const comes = (book: Book, { price, gain }: Option, look: Look): readonly Use[] => {
  if (price.some((u) => ["hurt", "office"].includes(u.v))) return gain;
  const now = (uses: readonly Use[]): readonly Use[] => book.tongue.comes(uses, look).map((u, i) => (u.v === "heal" && Number(u["n"]) < Number(uses[i]!["n"]) ? { ...u, full: Number(uses[i]!["n"]) } : u));
  return now(gain).map((u) => (u.v === "chance" ? { ...u, win: now(u["win"] as readonly Use[]) } : u));
};

export const ENCOUNTER: PageRules<Encounter, Mine> = {
  legal: (book, s, at) => [
    ...(at.done !== null ? [] : toldOf(at).options.filter((o) => shut(book, [...o.price, ...o.gain], lookOf(book, s)) === null).map((o): Act<Mine> => ({ key: `choose:${o.id}`, do: "choose", id: o.id }))),
    { key: "leave", do: "leave" },
  ],
  act(w, a, at) {
    if (a.do !== "choose") return w.leave();
    const { s } = w, o = toldOf(at).options.find((x) => x.id === a.id)!;
    s.chosen.push({ event: at.id, choice: o.id });
    at.done = { choice: o.id, lost: false, better: [], from: s.nextUid };
    w.say(o.price);
    // A fight is a price paid by winning it, and the page after it says what of its money came from here.
    if (s.place.at === "fight") {
      s.place.then = o.gain.filter((u) => u.v !== "gold");
      return void s.own.later.push(...o.gain.flatMap((u) => (u.v === "gold" ? [{ by: at.id, n: u.n, left: 1 }] : [])));
    }
    w.say(o.gain);
    if (o.more === true && !at.done.lost) [at.done, at.times] = [null, at.times + 1];
    // The map is open again at once, with what he can go to now.
    if (o.gain.some((u) => u.v === "roam")) w.leave();
  },
  see(book, s, at): EncounterSeen {
    const { says, options, leave } = toldOf(at), { kind } = EVENTS[at.id]!, look = lookOf(book, s), took = at.done === null ? undefined : options.find((o) => o.id === at.done!.choice);
    return {
      at: "encounter", id: at.id, kind, drawn: at.drawn, says: took === undefined ? says : cameOf(s, took, at.done!), again: at.times === 0 ? null : (toldOf({ ...at, times: 0 }).options.find((o) => o.more)?.id ?? null), leave: at.done !== null ? "GO ON" : (leave ?? (kind === "lift" ? "WAIT IT OUT" : "GET OFF")),
      options: options.map((o) => ({ id: o.id, word: o.word, pays: o.price, gives: comes(book, o, look), shut: shut(book, [...o.price, ...o.gain], look) })),
      done: at.done === null ? null : { choice: at.done.choice, lost: at.done.lost, cards: s.deck.filter((c) => at.done!.better.includes(c.uid) || Number(c.uid.slice(1)) >= at.done!.from) },
    };
  },
};

/** So many of those met in earlier runs, the longest ago first, are drawn from once there is nothing new. */
const OLDEST = 4;
/** Comes to an encounter of a kind: one this run has not had, before all others one that no run had, and one that can give all it speaks of before one that can't. */
export function meets(w: Doing<Mine>, kind: Kind): void {
  const { s, book } = w, d = w.die("events"), look = lookOf(book, s);
  const all = Object.keys(EVENTS).filter((id) => ((e) => e.kind === kind && (e.acts ?? [s.act]).includes(s.act) && e.when?.(s) !== false)(EVENTS[id]!));
  const now = all.filter((id) => !s.shown.events.includes(id)), left = now.length > 0 ? now : all, known = s.own.met;
  const full: Pick<Drawn, "full"> = lacks(s) < NEARLY ? { full: true } : {};
  const whole = left.filter((id) => EVENTS[id]!.draws !== undefined || toldOf({ id, drawn: full, times: 0 }).options.every((o) => book.tongue.can(o.gain.filter((u) => u.v !== "heal" && u.v !== "chance"), look)));
  const unknown = (of: readonly string[]): readonly string[] => of.filter((id) => !known.includes(id));
  const first = [unknown(whole), unknown(left), known.filter((x) => whole.includes(x)).slice(0, OLDEST), left].find((of) => of.length > 0)!, more = now.filter((id) => EVENTS[id]!.often !== undefined);
  const id = pick(d, [...first.filter((x) => !more.includes(x)), ...more.flatMap((x) => Array.from({ length: EVENTS[x]!.often! }, () => x))]);
  s.shown.events.push(id);
  s.place = { at: "encounter", id, drawn: { ...EVENTS[id]!.draws?.(s, d), ...full }, times: 0, done: null };
}

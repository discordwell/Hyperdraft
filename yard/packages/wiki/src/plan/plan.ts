// What a player plans a run from before he plays it (the owner, 2026-12-22, BRIEF 5.103): every card with its upgrades
// beside it, what each fight and stop gives, where the hard fights stand, and the chance of having seen a card or an
// artifact by any point. `RunPlan` is all of it as data, and the plan page (page.ts) draws nothing else.
//
// A game on core has its plan read from its pack (core.ts `corePlan`). A game with rules of its own writes one in
// `games/<id>/wiki/plan.ts`, exported as `plan`, beside `deal` (held.ts `Deal`), which deals one run along a way by the
// game's own rules. Either way every number in it is read from the table the game deals by, never typed again here, and
// the game's test holds its odds against ten thousand dealt runs (held.ts `held`).
//
// What it leaves out: which things go well together, ranks, advice. Only the decks a game's own hints tell of (`aims`) say
// what to go for, in the hints' words, and they stand first on the page (2026-12-24: it opened on a card nobody had
// picked). A surprise (what an event does, the last boss) goes under `hidden`, which the page opens only on a press.

import { laidAt, standsAt } from "./odds.ts";

/** A kind of stop: "fight", "hard", "shop", or any other id of the game's own. */
export type StopId = string;
/** A group a pool is drawn by, in the game's own words: "common", "rare". */
export type Rarity = string;

/** One thing a run can bring: a card, an artifact, a part of the ship. */
export type Thing = {
  /** Its page in the wiki: `c:<id>` for a card, `r:<id>` for an artifact. */
  readonly id: string;
  /** Which list it stands in: the id of one of `RunPlan.kinds`. */
  readonly kind: string;
  readonly name: string;
  readonly rarity?: Rarity;
  /** What it says at each step, as the game's own faces say it: as he finds it first, then each upgrade in order. One form: nothing improves it. */
  readonly forms: readonly Form[];
  /** One short line where no offer of the plan brings it: "You start with four.", "Only the second boss gives it." */
  readonly from?: string;
  /** Its picture, as an address the page can load. */
  readonly picture?: string;
  /** A thing the story brings: the list keeps it shut until he presses. */
  readonly hidden?: true;
};

/** What a thing says at one step. The steps' own names ("Upgraded", "The metal's way") are its kind's (`Kind.steps`). */
export type Form = {
  /** Its name at this step, where that differs: "Hull Plate+". */
  readonly name?: string;
  readonly text: string;
  /** Its price to play and any other figure its face carries outside its words, each named: `{ Cost: "2", Strength: "3" }`. */
  readonly figures?: Readonly<Record<string, string>>;
};

/** What a draw is made from. */
export type Pool = {
  readonly holds: readonly Held[];
  /**
   * What does not come again: `owned`, a thing he already has; `seen`, a thing he has been offered, until the pool holds
   * nothing else; `left`, a thing he already has, and one he was offered in a choice and left, until the pool holds
   * nothing else (a shop may still sell it). Absent: everything may come again.
   */
  readonly leaves?: "owned" | "seen" | "left";
  /**
   * In a pool that `leaves` what he has, `owned`: a thing he has been shown, by any offer, does not come again in the same act
   * while this many others are left as an offer is laid. Absent: it may (Only Skating, 2026-12-22: its parts, by core's
   * `offersRelics`, and the plan's chances were 2 to 10 points low).
   */
  readonly rests?: number;
  /**
   * One of this rarity that he was offered in a choice and left does not come again until the pool holds no other of it (a
   * shop may still sell it); one he took may. Absent: it may come again (Harrow, 2026-12-25: its rares, by core's
   * `raresLeftLast`, and the plan's chance of one was 6 to 8 points low).
   */
  readonly leftLast?: Rarity;
};

/** A thing in a pool. `weight`: how many times likelier it comes than another of its rarity (absent, 1). `acts`: the acts it is in the pool (absent, every act). */
export type Held = {
  readonly id: string;
  readonly weight?: number;
  readonly acts?: readonly number[];
  /**
   * In the run's last act, what must still lie ahead of him for it to be in the pool: rows of kinds of stop, each to come
   * in its order, any one of them enough. A game that offers nothing he could not use any more. Absent: nothing need.
   */
  readonly atLast?: readonly (readonly StopId[])[];
  /**
   * Its weight once he has taken anything of a set (`RunPlan.sets`): a game that deals by what the deck can pay for.
   * `beside`: it has that weight as well once a thing of the set lies in the same offer. `acts`: the acts it waits so in; in
   * any other it has that weight from the start (absent, every act).
   */
  readonly leans?: { readonly once: string; readonly weight: number; readonly beside?: true; readonly acts?: readonly number[] };
  /** Shown once a run, wherever that is, whatever its pool lets go of (core `RelicDef.is`; the Beast's trophies that are SCPs, 2026-12-25). */
  readonly unique?: true;
  /**
   * Of all in the pool that name the same here, one offer lays no second while the pool holds others (core `RelicDef.apart`).
   * Absent: it lies beside any (Harrow, 2026-12-25: its two that take the Hunch stood in 50 runs of a hundred, and come in 46).
   */
  readonly apart?: string;
};

/** One thing drawn. Its rarity is rolled by `odds`, then one of that rarity by weight; with no `odds`, any of the pool. */
export type Draw = {
  readonly pool: string;
  /** The chance of each rarity, in any unit (60, 35, 5). Where the pool holds none left of the rarity rolled, any thing left may come. */
  readonly odds?: Readonly<Record<Rarity, number>>;
  /**
   * The luck that moves `odds` from one draw to the next: the id of one of `RunPlan.luck`. What this draw brings moves the
   * luck in turn, though the odds be such that the luck cannot move them (three rares start the wait for a rare over).
   */
  readonly luck?: string;
  /** So many draws alike, one after another (absent, 1). */
  readonly times?: number;
};

/** What a stop lays before him at once. No thing stands in one offer twice. */
export type Offer = {
  /** `choose`: he takes `take` of them. `given`: he gets them all, and none is his to pick. `buy`: they are for sale. `trade`: a card of his pays for one. */
  readonly how: "choose" | "given" | "buy" | "trade";
  readonly draws: readonly Draw[];
  /** How many of them he may take (absent, 1). */
  readonly take?: number;
  /** The least and the most it shows, where how he fights decides it: the page says these, and the odds count the `draws`. */
  readonly span?: { readonly least: number; readonly most: number };
  /** How often the stop makes this offer, out of 1 (absent, always). Offers of one stop are rolled apart. */
  readonly chance?: number;
  /** The acts it is made in, of those its stop stands in (absent, all of them). */
  readonly acts?: readonly number[];
  /** What each costs, by rarity, as the page says it: `{ common: "50", rare: "150" }`. */
  readonly price?: Readonly<Record<Rarity, string>>;
  /** The chance that a thing of it comes improved, by act, out of 1. */
  readonly improved?: readonly number[];
  /** The id of one of `RunPlan.keeps`: one place of the offer, one of its last draw's, may be kept for a group of things he has enough of. */
  readonly keeps?: string;
  /** One line for what the fields above cannot say. */
  readonly note?: string;
};

/** How a game brings more of what he has: once he has taken `of` things of one group, an offer keeps a place for another of it with this chance. */
export type Keep = {
  /** The groups, each a pool: the place kept is drawn from it, by the odds of the draw whose place it takes. */
  readonly pools: readonly string[];
  readonly of: number;
  /** How often an offer keeps the place, out of 1, while he has enough of any group: for one of those, each as likely as he has things of it. */
  readonly chance: number;
};

/** A chance that climbs until it is used: a rare comes likelier with every common, and starts over when one comes. */
export type Luck = {
  /** The rarity whose chance moves. */
  readonly raises: Rarity;
  /** The rarity that gives up what it gains; absent, all the others in proportion. */
  readonly from?: Rarity;
  /** What is added to the chance as a run starts, and each time it starts over: in the unit of the draws' `odds`. */
  readonly start: number;
  /** What each thing drawn adds, by its rarity. */
  readonly adds: Readonly<Record<Rarity, number>>;
};

/** A kind of stop and all it gives. */
export type Stop = {
  readonly id: StopId;
  /** The game's word for it: "Hard fight". */
  readonly name: string;
  /** What it is, for its mark on the page and for the counts ("fights", "hard fights"). */
  readonly as: "fight" | "hard" | "boss" | "shop" | "event" | "rest" | "treasure" | "other";
  /**
   * The game's own mark of it, as its map draws it: the inside of an SVG 24 units square, in `currentColor`. The page
   * draws the game's where every stop has one, and its own (`as`) where one has none, never some of each.
   */
  readonly sign?: string;
  /** What it pays or does besides its offers, a line each with the game's own numbers: "Pays 26 to 36 gold.", "Heals three tenths of your health, or improves one card." */
  readonly gives?: readonly string[];
  readonly offers?: readonly Offer[];
  /** The stop this one is another of: what the two give alike the page says once, there (words.ts `besideLike`). */
  readonly like?: StopId;
  /** No one of `Act.who` stands at this kind of stop twice in an act. */
  readonly once?: true;
  /**
   * It may pay more than `Act.pays` counts of it, by what he does there or by what it turns out to be: what a way pays in all
   * names the stop, or, where the game has a name for what pays more, that: "what the cells you shut pay".
   */
  readonly mayPay?: true | string;
  /** What the page keeps shut of it. `offers`: those it makes that the page tells only there; the odds count them all the same. */
  readonly hidden?: readonly (Hidden & { readonly offers?: readonly Offer[] })[];
};

/** So much of a game's money, or of any other thing that is counted: `{ what: "gold", least: 10, most: 20 }`. */
export type Pay = {
  /** Its name as it stands after a number: "gold", "lake-iron ore". */
  readonly what: string;
  readonly least: number;
  readonly most: number;
  /** Some that may stand at the stop pay otherwise, which `Stop.gives` says of each. */
  readonly but?: true;
};

/** Something the page keeps shut until he presses it: the title says what is behind, and gives none of it away. */
export type Hidden = {
  readonly title: string;
  readonly lines: readonly string[];
  /**
   * How often each of those the lines name stands there: the page then gives every name once, with its chance and the way
   * to its page, in the place of the lines that are one. Regression (2026-12-22): a stop he could see said "SCP-173 38%",
   * and the same rooms behind a press were nine names alone.
   */
  readonly who?: readonly Who[];
  /** What has a name of its own behind it, after the lines: a choice with its answers, a boss's next form with its moves. */
  readonly named?: readonly { readonly name: string; readonly lines: readonly string[] }[];
};

/** Who may stand at a stop: a fight by name, and how often it is the one, out of 1. */
export type Who = {
  readonly name: string;
  readonly chance: number;
  /** Its page in the wiki. */
  readonly page?: string;
  /** What this one gives beside what its kind of stop does: the parts this foe carries. */
  readonly offers?: readonly Offer[];
  /** Who is in the fight and how much each can take: those it opens with, then those who come in later. */
  readonly foes?: readonly Foes[];
  /** What the game says of this one beside them, a line each: "Won, it gives the King's horn." */
  readonly says?: readonly string[];
};

/** Some foes who come at once. `when`: for those who come in later, the opening words of a line: "Once the room is clear". */
export type Foes = { readonly when?: string; readonly foes: readonly Foe[] };

/** One kind of foe in a fight. */
export type Foe = {
  readonly name: string;
  /** Its page in the wiki: `e:<id>`. */
  readonly page?: string;
  /** How many of it come (absent, 1). */
  readonly n?: number;
  /** Its health in this fight as the game shows it, and on Hard where that is another. */
  readonly health: string;
  readonly hard?: string;
  /** What must be so for it to be there: "only if you have the King's horn". */
  readonly only?: string;
};

export type Act = {
  readonly name: string;
  /**
   * The stops one after another, as a run passes them: for each, the chance of every kind that may stand there, out of
   * all the stops laid at that point. A run that is not laid out ahead gives the chance of what comes next. Absent: a
   * chart he goes about as he likes, whose stops come in any order; `holds` then says what is on it.
   */
  readonly rows?: readonly Readonly<Record<StopId, number>>[];
  /** How many of a kind the whole act holds. */
  readonly holds: Readonly<Record<StopId, Count>>;
  /** How many of a kind one way through it passes, and how many stops in all. */
  readonly passes?: Readonly<Record<StopId, Count>>;
  readonly length?: Count;
  /** Where a kind of stop stands, a line each, for what the rows cannot say: "A hard fight never stands beside a port." */
  readonly where?: readonly string[];
  /** Ways through the act that the game really deals, a kind for each stop: the usual one first, then others by name ("Most hard fights"). */
  readonly ways: readonly { readonly name: string; readonly stops: readonly StopId[] }[];
  /** What a stop of a kind pays here, for the sum of a way; one that is not named pays nothing, or cannot say what (`Stop.mayPay`). */
  readonly pays?: Readonly<Record<StopId, readonly Pay[]>>;
  /** Who stands at a kind of stop in this act. */
  readonly who?: Readonly<Record<StopId, readonly Who[]>>;
  readonly hidden?: readonly Hidden[];
};

export type Count = { readonly least: number; readonly most: number; readonly mean: number };

/** One of the lists of things. */
export type Kind = {
  readonly id: string;
  /** The game's word for one, and for several: "card", "cards". */
  readonly one: string;
  readonly many: string;
  /** What each step of its things is called, the first as he finds it: `["As found", "Upgraded"]`, `["As it joins", "Its own way", "The metal's way"]`. */
  readonly steps?: readonly string[];
};

/** A deck to go for, as the game's hints tell it (../hints.ts `Way`), and the things it is built on, in their order. */
export type Aim = { readonly name: string; readonly lines: readonly string[]; readonly things: readonly string[] };

export type RunPlan = {
  readonly game: string;
  readonly title: string;
  /** Absent, or none: the game's hints tell of no deck, and the page starts on the map. */
  readonly aims?: readonly Aim[];
  /** What the game calls a foe's health (`Foe.health`); absent, "health". */
  readonly health?: string;
  /** What it calls a card made better, as a card "comes" so (`Offer.improved`): "refitted"; absent, "upgraded". */
  readonly better?: string;
  /** The lists of things, in the page's order. */
  readonly kinds: readonly Kind[];
  readonly things: readonly Thing[];
  readonly pools: Readonly<Record<string, Pool>>;
  /** Groups of things by name, one of which taken changes what comes after it (`Held.leans`). */
  readonly sets?: Readonly<Record<string, readonly string[]>>;
  readonly keeps?: Readonly<Record<string, Keep>>;
  readonly luck?: Readonly<Record<string, Luck>>;
  /** Every kind of stop, in the page's order. */
  readonly stops: readonly Stop[];
  readonly acts: readonly Act[];
  /** What every run sets out with, a line each: his health, his money, his deck. */
  readonly starts?: readonly string[];
  /** What a run is given before its first stop. */
  readonly opens?: readonly Offer[];
  /** What the setting Hard changes of all this, a line each. Every number of the plan is Regular's. */
  readonly hard?: readonly string[];
  /** What the odds take for granted beside "one thing taken wherever one may be, nothing bought", in one line. */
  readonly taken?: string;
};

/** A way through the run: the stops he passes, act by act. One who stands at a stop by name is `<stop>@<name>`: "fight@Picket". */
export type Route = readonly (readonly StopId[])[];

/** The usual way through every act. */
export const usualRoute = (plan: RunPlan): Route => plan.acts.map((a) => a.ways[0]?.stops ?? []);

/**
 * What is wrong with a plan, each in a sentence; none for one the page can draw: every id it names is there, every chance
 * is one, every way has a stop for each row, and nothing drawn lacks a rarity the draw rolls.
 */
export function planFaults(plan: RunPlan): string[] {
  const out: string[] = [];
  const things = new Map(plan.things.map((t) => [t.id, t]));
  const kinds = new Set(plan.kinds.map((k) => k.id));
  const stops = new Set(plan.stops.map((s) => s.id));
  const share = (n: number): boolean => Number.isFinite(n) && n >= 0 && n <= 1;
  if (things.size !== plan.things.length) out.push("two things have one id");
  const bare = plan.stops.filter((s) => s.sign === undefined).map((s) => s.name);
  if (bare.length > 0 && bare.length < plan.stops.length) out.push(`${bare.join(", ")}: no sign of the game's, which the other stops have, so the page draws its own for all`);
  for (const t of plan.things) {
    if (!kinds.has(t.kind)) out.push(`${t.id} is a ${t.kind}, which is none of the plan's kinds`);
    if (t.forms.length === 0) out.push(`${t.id} says nothing: it has no form`);
  }
  for (const [id, p] of Object.entries(plan.pools)) {
    if (p.holds.length === 0) out.push(`the pool ${id} holds nothing`);
    if (p.rests !== undefined && p.leaves !== "owned") out.push(`the pool ${id} rests what it has shown and does not leave what he has`);
    for (const h of p.holds) {
      if (!things.has(h.id)) out.push(`the pool ${id} holds ${h.id}, which is no thing of the plan`);
      if (h.weight !== undefined && !(h.weight >= 0)) out.push(`${h.id} weighs ${h.weight} in the pool ${id}`);
      for (const stop of new Set((h.atLast ?? []).flat())) if (!stops.has(stop)) out.push(`${h.id} waits in the pool ${id} for a ${stop}, which is no stop of the plan`);
      if (h.leans === undefined) continue;
      if (plan.sets?.[h.leans.once] === undefined) out.push(`${h.id} leans on ${h.leans.once} in the pool ${id}, which is no set of the plan`);
      if (!(h.leans.weight >= 0)) out.push(`${h.id} comes to weigh ${h.leans.weight} in the pool ${id}`);
    }
  }
  for (const [id, of] of Object.entries(plan.sets ?? {})) for (const t of of) if (!things.has(t)) out.push(`the set ${id} holds ${t}, which is no thing of the plan`);
  for (const [id, k] of Object.entries(plan.keeps ?? {})) {
    if (!share(k.chance)) out.push(`${id} keeps a place with the chance ${k.chance}: a chance is from 0 to 1`);
    for (const p of k.pools) if (plan.pools[p] === undefined) out.push(`${id} keeps a place for ${p}, which is no pool of the plan`);
  }
  for (const a of plan.aims ?? []) for (const t of a.things) if (!things.has(t)) out.push(`the deck "${a.name}" is built on ${t}, which is no thing of the plan`);
  const offer = (at: string, o: Offer): void => {
    if (o.keeps !== undefined && plan.keeps?.[o.keeps] === undefined) out.push(`an offer of ${at} keeps a place by ${o.keeps}, which the plan does not have`);
    if (o.draws.length === 0) out.push(`an offer of ${at} draws nothing`);
    if (o.chance !== undefined && !share(o.chance)) out.push(`an offer of ${at} has the chance ${o.chance}: a chance is from 0 to 1`);
    for (const d of o.draws) {
      const pool = plan.pools[d.pool];
      if (pool === undefined) {
        out.push(`${at} draws from ${d.pool}, which is no pool of the plan`);
        continue;
      }
      if (d.luck !== undefined && plan.luck?.[d.luck] === undefined) out.push(`${at} draws by the luck ${d.luck}, which the plan does not have`);
      for (const [r, n] of Object.entries(d.odds ?? {})) {
        if (!(n >= 0)) out.push(`${at} draws a ${r} at ${n}`);
        if (n > 0 && !pool.holds.some((h) => things.get(h.id)?.rarity === r)) out.push(`${at} draws a ${r} from ${d.pool}, which holds none`);
      }
    }
  };
  for (const o of plan.opens ?? []) offer("the run's start", o);
  for (const s of plan.stops) {
    if (s.like !== undefined && (s.like === s.id || !stops.has(s.like))) out.push(`${s.name} is like a ${s.like}, which is no other stop of the plan`);
    for (const o of laidAt(s)) {
      offer(s.name, o);
      for (const act of o.acts ?? []) if ((plan.acts[act - 1]?.holds[s.id]?.most ?? 0) === 0) out.push(`${s.name} offers something in act ${act}, where it never stands`);
    }
  }
  for (const a of plan.acts)
    for (const [stop, pays] of Object.entries(a.pays ?? {})) {
      if (!stops.has(stop)) out.push(`${a.name} says what a ${stop} pays, which is no stop of the plan`);
      for (const p of pays) if (!(p.least >= 0 && p.least <= p.most)) out.push(`a ${stop} of ${a.name} pays ${p.least} to ${p.most} ${p.what}`);
    }
  for (const k of plan.kinds) {
    const most = Math.max(0, ...plan.things.filter((t) => t.kind === k.id).map((t) => t.forms.length));
    if (k.steps !== undefined && most > k.steps.length) out.push(`a ${k.one} has ${most} forms and the plan names ${k.steps.length} steps`);
  }
  const crew = (at: string, all: readonly Who[]): void => {
    const whole = all.reduce((x, w) => x + w.chance, 0);
    if (all.some((w) => !share(w.chance)) || Math.abs(whole - 1) > 0.001) out.push(`the chances of ${at} add up to ${whole.toFixed(3)}, not 1`);
    if (new Set(all.map((w) => w.name)).size !== all.length) out.push(`two of ${at} have one name`);
  };
  const shut = (at: string, all: readonly Hidden[]): void => all.forEach((h) => h.who !== undefined && crew(`"${h.title}" of ${at}`, h.who));
  for (const s of plan.stops) shut(s.name, s.hidden ?? []);
  plan.acts.forEach((a) => {
    shut(a.name, a.hidden ?? []);
    for (const [k, n] of Object.entries(a.holds)) {
      if (!stops.has(k)) out.push(`${a.name} holds a ${k}, which is no stop of the plan`);
      if (!(n.least >= 0 && n.least <= n.mean && n.mean <= n.most)) out.push(`${a.name} holds ${n.least} to ${n.most} of ${k}, ${n.mean} on the whole`);
    }
    for (const [k, all] of Object.entries(a.who ?? {})) {
      if (!stops.has(k)) out.push(`${a.name} says who stands at a ${k}, which is no stop of the plan`);
      crew(`who stands at a ${k} of ${a.name}`, all);
      for (const w of all) for (const o of w.offers ?? []) offer(w.name, o);
    }
    a.rows?.forEach((row, i) => {
      for (const [k, n] of Object.entries(row)) {
        if (!stops.has(k)) out.push(`stop ${i + 1} of ${a.name} may be a ${k}, which is no stop of the plan`);
        if (!share(n)) out.push(`stop ${i + 1} of ${a.name} is a ${k} with the chance ${n}: a chance is from 0 to 1`);
      }
      const all = Object.values(row).reduce((x, y) => x + y, 0);
      if (Math.abs(all - 1) > 0.001) out.push(`the chances of stop ${i + 1} of ${a.name} add up to ${all.toFixed(3)}, not 1`);
    });
    if (a.ways.length === 0) out.push(`${a.name} has no way through it`);
    for (const w of a.ways) {
      if (a.rows !== undefined && w.stops.length !== a.rows.length) out.push(`the way "${w.name}" of ${a.name} passes ${w.stops.length} stops of ${a.rows.length}`);
      w.stops.forEach((stop, i) => {
        const { kind, who } = standsAt(stop);
        const may = a.rows === undefined ? (a.holds[kind]?.most ?? 0) : (a.rows[i]?.[kind] ?? 0);
        if (!(may > 0)) out.push(`the way "${w.name}" of ${a.name} passes a ${kind} at stop ${i + 1}, where none may stand`);
        if (who !== undefined && !(a.who?.[kind] ?? []).some((x) => x.name === who)) out.push(`the way "${w.name}" of ${a.name} meets ${who} at a ${kind}, where none of that name stands`);
      });
    }
  });
  return out;
}

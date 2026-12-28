// The run's rules as the shell reads them: the session keeps the state, takes actions by key and draws what `observe`
// lets a player see. Needs no page, so a recorded run is replayed through it in Node.

import { book, run, tongue } from "../content/game.ts";
import type { ActionKey, Engine, Legal, Log, LogEntry, ShellState } from "../../../packages/shell/src/game.ts";
import { stateHash } from "../../../packages/protocol/src/runlog/hash.ts";
import type { RunMark } from "../../../packages/protocol/src/runlog/marks.ts";
import { type FightAct, type Since, TAKE_BACK } from "../rules/fight-door.ts";
import { KINDS } from "../content/foes.ts";
import { GROUPS } from "../content/groups.ts";
import { broughtUpFight } from "../fight/older.ts";
import type { State as Fighting } from "../fight/types.ts";
import type { Door } from "../fight/door.ts";
import { deed, didAct, type Deed } from "../fight/words.ts";
import type { Fight } from "./fight/seam.ts";
import type { Observation } from "../rules/observe.ts";
import { SHAPE, broughtUp } from "../rules/older.ts";
import { plusOf } from "../rules/plus.ts";
import { groupOn, meetingOf } from "../rules/reckon.ts";
import type { Act, CardInDeck, CardOffer, Difficulty, RunEvent, RunState } from "../rules/types.ts";
import type { Local, Msg } from "./local.ts";
import { signalWords } from "./say.ts";
import { BOSS_STARTS } from "./boss-starts.ts";
import { ROAD_STARTS } from "./road-starts.ts";
import look from "./look-run.json" with { type: "json" };
import type { Profile } from "./streak.ts";
import { profiles } from "./streak.ts";
import { knows } from "../look/soon.ts";
import { ABOARD, ARM, ARRIVAL, CHART, FIGHT as FIGHT_WORDS, FURTHER, GRAVES, HOME, PARTS, PORT, QUIET, ROOM, SAID, SEAM, SIGNAL, STOPS, WRECKS, amid, goesWords } from "./words.ts";

/** The numbers of the bar, which move while a step plays. */
export type Purse = { readonly blood: number; readonly bloodMax: number; readonly containers: number; /** In a fight: the colour of each of them. */ readonly paints?: readonly (string | null)[]; readonly lights: number; readonly day: number };

/** An act of the fight, with what the fight said it did: what the board plays. */
export type Fought = { readonly e: "fought"; readonly key: string; readonly kind: string; readonly events: readonly unknown[]; readonly over: boolean; readonly near: Near | null };
/** What the ship that the battle is called after still had, and what it began with, when a boss's fight was lost; of one that is many ships, the largest. `ships`: it is several of one kind, and these are counted. */
export type Near = { readonly left: number; readonly of: number; readonly ships?: true };
/** `kinds`: every ship of its group; `comes`: those that are not there yet. */
export function nearOf(foes: readonly { readonly id: string; readonly kind?: string; readonly hull: number; readonly max: number }[], events: readonly unknown[], kinds: readonly string[] = [], comes: readonly { readonly kind: string }[] = [], group = ""): Near | null {
  // "Against Infernal Course. It had 161 of 161 left": that was the Maul beside it, which is the larger one (a player, 2026-12-27).
  const big = kinds.includes(group) ? foes.find((f) => f.kind === group) : [...foes].sort((a, b) => b.max - a.max)[0];
  if (big === undefined) return null;
  const hullOf = (f: { readonly id: string; readonly hull: number }): number => (events as readonly { readonly t: string; readonly id?: string; readonly left?: number }[]).findLast((e) => e.t === "hurt" && e.id === f.id)?.left ?? f.hull;
  const of = kinds.filter((k) => k === big.kind).length;
  if (of > 1) return { left: [...foes.filter((f) => hullOf(f) > 0), ...comes].filter((f) => f.kind === big.kind).length, of, ships: true };
  return { left: hullOf(big), of: big.max };
}
export type PageEvent =
  | Exclude<RunEvent, { readonly e: "fight" }>
  | Fought
  /** Ends every step: the numbers as they are now, and whether it showed something that was hidden. */
  | { readonly e: "now"; readonly purse: Purse; readonly reveals: boolean };

export type Model = {
  /** The page being shown: while a step plays, the one it began on. */
  readonly obs: Observation | null;
  /** The run as it is, which a playing step is on its way to. */
  readonly newest: Observation | null;
  readonly purse: Purse;
  readonly legal: ReadonlySet<string>;
  readonly local: Local;
  readonly shell: ShellState;
  readonly profile: Profile;
};
export type Shape = {
  readonly state: RunState;
  readonly obs: Observation;
  readonly action: Act;
  readonly event: PageEvent;
  readonly view: Purse;
  readonly profile: Profile;
  readonly model: Model;
  readonly local: Local;
  readonly msg: Msg;
  readonly place: string;
};

export const nameOf = (id: string): string => tongue.name(id);
const COUNT = ["", "", "two", "three", "four", "five", "six"] as const;
/** The ones there is only one of, wherever she meets them. */
const THE = new Set(["bailiff", "bosun", "bouncer", "clerk", "duellist", "relief"]);
/** The Orders' ships of a group as we speak of them: "The Bailiff, a Picket and two Tagalongs". A named one is only its name. */
export function groupName(id: string, difficulty: Difficulty): string {
  const dealt = GROUPS[id];
  if (dealt === undefined || dealt.rank !== "fight") return nameOf(id);
  const group = groupOn(dealt, difficulty), kinds = [...new Set(group.foes)].map((foe) => {
    const n = group.foes.filter((x) => x === foe).length;
    const name = nameOf(foe);
    return n > 1 ? `${COUNT[n] ?? n} ${name}${/(s|x|ch|sh)$/.test(name) ? "es" : "s"}` : `${THE.has(foe) ? "the" : /^[AEIOU]/.test(name) ? "an" : "a"} ${name}`;
  });
  const all = [kinds.slice(0, -1).join(", "), kinds.at(-1)].filter((x) => x !== "").join(" and ");
  return all.charAt(0).toUpperCase() + all.slice(1);
}
/** The same where it is spoken of: one that is only its name is the one there is, "against the Flayer" (asked for so, 2026-12-23). A boss's name has its "The" or wants none: "against Appeal". */
export function groupSaid(id: string, difficulty: Difficulty): string { const name = groupName(id, difficulty); return nameOf(id) === name && GROUPS[id]?.rank !== "boss" && !name.startsWith("The ") ? `The ${name}` : name; }
export const cardName = (c: Pick<CardInDeck, "id" | "way" | "both">): string => `${tongue.name(c.id)}${plusOf(c)}`;

/** A short print of everything a saved run depends on: one saved under other numbers or words is brought up to this build and asked whether it can go on (`goesOn`). */
function print(x: unknown): string {
  let h = 0x811c9dc5;
  for (const c of JSON.stringify(x)) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return h.toString(16).padStart(8, "0");
}
const { tongue: _t, door: _d, ...pages } = book;
// The ships by their whole rule: as they stand in the book only their wrecks and prisoners are said, and a fight saved under other rules was gone on with unasked.
export const contentOf = (kinds: object): string => print([SHAPE, pages, kinds]);
const CONTENT = contentOf(KINDS);

/** Her acts of this turn in a save of another build: hers to take back still, where they lead to the same fight by the rules of this one. UNDO plays them again and compares: with the list left out it was gone after every new build (2026-12-24). */
function sinceIn(fight: Fighting, had: Since<unknown> | undefined): { readonly since?: Since<unknown> } {
  if (had === undefined) return {};
  try {
    const from: unknown = broughtUpFight(KINDS, had.from as Fighting), now = had.acts.reduce((f, key) => book.door.step(f, book.door.read(f, key) as FightAct).state, from);
    return stateHash(now) === stateHash(fight) ? { since: { from, acts: had.acts } } : {};
  } catch { return {}; }
}
/** Whether a run that another build saved can go on in this one: everything it names is still there, and every act it offers can be done. */
function goesOn(s: RunState): boolean {
  const known = (all: object, ...ids: readonly (string | null | undefined)[]): boolean => ids.every((id) => id == null || id in all);
  try {
    const { place } = s, fight = place.at === "fight" ? (place.fight as Fighting | null) : null;
    return (
      known(book.cards, ...[...s.deck, ...(s.out ?? []).map((o) => o.card)].map((c) => c.id)) && known(book.people, ...s.people.map((p) => p.id)) && known(book.arms, ...s.arms.filter((k) => k !== "plain")) && known(book.groups, ...s.chart.stops.map((x) => x.group)) && known(book.signals, ...[...s.promises, ...s.returns].map((p) => p.id)) &&
      (fight === null || (known(book.cards, ...[...fight.arms, ...fight.deck, ...fight.gone].map((c) => c.card)) && known(book.foes, ...fight.foes.map((x) => x.kind)))) &&
      run.observe(s).legal.every((a) => run.step(s, a.key).ok)
    );
  } catch { return false; }
}

function purseOf(s: RunState): Purse {
  const at = s.place.at === "fight" && s.asks.length === 0 ? book.door.health(s.place.fight) : null;
  return { blood: at?.you ?? s.blood, bloodMax: at?.youMax ?? s.bloodMax, containers: s.containers, lights: s.lights, day: s.day };
}

/** What the keys of the fight's acts start with; the rest is the fight's own key. */
export const FIGHT = "f:";
/** What the board is given to offer, by the fight's own keys: all that can be sent now and can be done in the fight that `obs` shows. While an act plays, or waits for the ships of a new fight, that is the one before it, and `legal` is of the one after: a throw of what no hand there held yet broke the page (2026-12-24). */
export const fightKeys = ({ obs, legal }: Pick<Model, "obs" | "legal">): ReadonlySet<string> => new Set((obs?.legal ?? []).flatMap(({ key }) => (key.startsWith(FIGHT) && legal.has(key) ? [key.slice(FIGHT.length)] : [])));
/** The act that takes back a hand's last one, alone or with what the hand does instead; null: this key is another's. */
function takesBack({ fight, since }: { readonly fight: unknown; readonly since?: Since<unknown> }, key: string): Act | null {
  if (!key.startsWith(FIGHT + TAKE_BACK)) return null;
  const own = key.slice(FIGHT.length), [, hand = "", ...rest] = own.split(":"), a = (fight as Fighting).arms.find((x) => x.id === hand), was = since === undefined || rest.length === 0 ? null : book.door.without(since, hand), instead = was === null ? null : book.door.read(was.state, rest.join(":"));
  return { key, do: "fight", fight: { key: own, kind: "back", moves: true, text: `${FIGHT_WORDS.back(a === undefined ? "" : `${nameOf(a.card)}${plusOf(a)}`)}${instead === null ? "" : `. ${instead.text}`}` } satisfies FightAct };
}
function actOf(s: RunState, key: string): Act {
  const back = s.place.at === "fight" ? takesBack(s.place, key) : null;
  if (back !== null) return back;
  if (s.place.at === "fight" && s.asks.length === 0) return { key, do: "fight", fight: book.door.read(s.place.fight, key.slice(FIGHT.length)) } as Act;
  return run.legal(s).find((a) => a.key === key) as Act;
}
const eventsOf = (log: Log<PageEvent>): PageEvent[] => log.filter((x: LogEntry<PageEvent>): x is PageEvent => "e" in x);

/** What is offered, by its name. */
const offered = (id: string, of: readonly CardOffer[] | undefined): string => { const c = of?.find((x) => x.id === id); return c === undefined ? nameOf(id) : cardName(c); };
/** One of hers by its uid, or undefined where none is asked for. */
export const partNamed = (obs: Observation, uid: string | undefined): string | undefined => { const c = obs.deck.find((x) => x.uid === uid); return c === undefined ? undefined : cardName(c); };
/** What an action is called: a control's name for a reader of the screen, and its tooltip where it has no other. */
function said(obs: Observation, a: Act): string {
  const { page } = obs;
  const cardOf = (uid: string): string => partNamed(obs, uid) ?? "";
  switch (a.do) {
    case "go": { const stop = obs.chart.stops.find((x) => x.id === a.stop); return stop === undefined ? "" : stop.group === null ? STOPS[stop.kind].name : groupName(stop.group, obs.difficulty); }
    case "feed": return CHART.feed.title;
    case "graft": return `${WRECKS.graft}: ${offered(a.card, "ask" in page && page.ask === "wrecks" ? page.wrecks[a.wreck]?.parts : undefined)}`;
    case "eat": return WRECKS.eat;
    case "strip": return WRECKS.strip;
    case "arm": return nameOf(a.kind);
    case "take": return offered(a.card, "ask" in page && page.ask === "parts" ? page.cards : undefined);
    case "none": return "ask" in page && page.ask === "room" && page.card !== null ? ROOM.old(cardName(page.card)) : PARTS.none;
    case "pick": return cardOf(a.uid);
    case "way": return FURTHER[a.way];
    case "goHome": return `${("ask" in page && page.ask === "home" ? goesWords(page.days, page.into) : HOME).bye}: ${cardOf(a.uid)}`;
    case "over": return `${ROOM.goes}: ${a.uid === null ? ROOM.container : cardOf(a.uid)}`;
    case "back": return "Back";
    case "deal": { const d = "at" in page && page.at === "port" ? page.deals[a.deal] : undefined; return d === undefined ? "" : nameOf(d.who); }
    case "home": return PORT.home.title;
    case "heal": return QUIET.heal.title;
    case "further": return QUIET.further.title;
    case "grow": return QUIET.grow.title;
    case "yes": return ABOARD.yes(nameOf(a.who));
    case "nobody": return ABOARD.nobody.act;
    case "lift": return GRAVES.lift;
    case "down": return GRAVES.down;
    case "done": return GRAVES.done;
    case "choose": return "at" in page && page.at === "signal" ? signalWords(page.id, page.about).choice(a.id) : a.id;
    case "leave": return "at" in page && page.at === "port" ? PORT.leave : SIGNAL.leave;
    case "on": return "at" in page && page.at === "arrival" ? ARRIVAL.fight : "ask" in page ? WRECKS.on : SEAM.on;
    case "fight": { const act = a.fight as FightAct; return act.kind === "end" ? FIGHT_WORDS.end.title : act.text; }
  }
}

/** What the player did by an act, for the way back on Hard: "Before you grafted Casting Rod" (asked for so, 2026-12-24). */
function didBy(obs: Observation, a: Act): Deed {
  const { page } = obs, ask = "ask" in page ? page : null;
  /** A ship where one speaks of it: "the Slick", "the Harrow", "Appeal". */
  const theShip = (kind: string): string => amid(groupSaid(kind, obs.difficulty));
  const part = (uid: string | null | undefined): string => (uid == null ? "a container" : (partNamed(obs, uid) ?? "a part"));
  const wreck = (i: number): string => { const foe = ask?.ask === "wrecks" ? ask.wrecks[i]?.foe : undefined; return foe === undefined ? "a wreck" : `the wreck of ${theShip(foe)}`; };
  const lifted = (i: number): string => { const x = "at" in page && page.at === "graveyard" ? page.things[i] : undefined; return x === undefined ? "a part" : x.card === null ? amid(nameOf(x.salvage)) : cardName(x.card); };
  switch (a.do) {
    case "go": { const stop = obs.chart.stops.find((x) => x.id === a.stop); return deed("set", stop === undefined ? "out" : stop.group === null ? `out for ${STOPS[stop.kind].name.charAt(0).toLowerCase()}${STOPS[stop.kind].name.slice(1)}` : `out against ${theShip(stop.group)}`); }
    case "feed": return deed("eat", "a container");
    case "graft": return deed("graft", said(obs, a).slice(`${WRECKS.graft}: `.length));
    case "eat": return deed("eat", wreck(a.wreck));
    case "strip": return deed("strip", wreck(a.wreck));
    case "arm": return deed("grow", amid(nameOf(a.kind)));
    case "take": return deed("take", said(obs, a));
    case "none": return ask?.ask === "room" && ask.card !== null ? deed("let", `the old ${cardName(ask.card)} go`) : deed("take", "none of them");
    case "pick": return deed("pick", part(a.uid));
    case "way": return deed("make", `${part(ask?.ask === "further" ? ask.uid : null)} better`);
    case "goHome": return ask?.ask === "home" && ask.days !== undefined ? deed("send", `${part(a.uid)} out`) : ask?.ask === "home" && ask.into !== undefined ? deed("use", `${part(a.uid)} up`) : deed("leave", `${part(a.uid)} here`);
    case "over": return deed("cut", `${part(a.uid)} loose`);
    case "back": return deed("go", "back");
    case "deal": return deed("pay", amid(said(obs, a)));
    case "home": return deed("choose", "to leave a part here");
    case "heal": return deed("lie", "still");
    case "further": return deed("choose", "to make a part better");
    case "grow": return deed("choose", "to grow a new part");
    case "yes": return deed("take", `${amid(nameOf(a.who))} aboard`);
    case "nobody": return deed("leave", "them where they are");
    case "lift": return deed("lift", lifted(a.thing));
    case "down": return deed("put", `${lifted(a.thing)} down`);
    case "choose": return deed("choose", `\u201c${said(obs, a)}\u201d`);
    case "leave": return "at" in page && page.at === "port" ? deed("undock") : deed("go", "on");
    case "done": case "on": return deed("go", "on");
    case "fight": return "at" in page && page.at === "fight" ? didAct((book.door as Door).known, page.fight as Fighting, a.key.slice(FIGHT.length), theShip) : deed("fight");
  }
}

function told(e: PageEvent): string | null {
  switch (e.e) {
    case "blood": return SAID.blood(e.n);
    case "containers": return SAID.containers(e.n);
    case "behind": return SAID.behind(e.n);
    // Lights that come on or go without a day are seen in the city.
    case "days": return e.n === 0 ? null : SAID.days(e.n);
    case "stronger": return SAID.stronger(e.n, cardName(e));
    case "relit": return SAID.relit(e.n);
    case "part": return SAID[e.what](cardName(e));
    case "person": return SAID[e.what](nameOf(e.id));
    case "arm": return SAID.arm(nameOf(e.kind));
    case "fightBegun": return SAID.fight(groupName(e.group, e.difficulty));
    case "fightWon": return SAID.won(groupName(e.group, e.difficulty));
    case "act": return CHART.act[e.act - 1] ?? null;
    default: return null;
  }
}

/** The usual way to set out, by a name: the page of the game itself says it, since beside a kept run of another way "none" would mean that one. */
export const USUAL = "usual";

/** The act of a key on this page; in a fight also one that takes a hand's act back. */
const actAt = (obs: Observation, key: string): Act | null => obs.legal.find((a) => a.key === key) ?? ("at" in obs.page && obs.page.at === "fight" ? takesBack(obs.page, key) : null);

export const engine: Engine<Shape> = {
  schema: 1,
  contentHash: (variant) => (variant === null || variant === USUAL || Object.hasOwn(book.starts, variant) ? CONTENT : null),
  // A build that says one sentence otherwise is another content, and every run that was saved before it was refused, and written over by the next one (2026-12-22).
  migrateSave(state) {
    try {
      const s = broughtUp(book, state as RunState);
      if (s.place.at === "fight" && s.place.fight !== null) { const { since, ...place } = s.place, fight = broughtUpFight(KINDS, place.fight as Fighting); s.place = { ...place, fight, ...sinceIn(fight, since) }; }
      return goesOn(s) ? s : null;
    } catch { return null; }
  },
  variants: [{ name: USUAL, title: "The usual start", isDefault: true }, ...Object.entries(book.starts).map(([name, { title }]) => ({ name, title, isDefault: false }))],
  variantOf: (s) => s.start ?? null,
  // A made-up run, one press before a fight with three corvettes, for the trial of the new look (asked for so, 2026-12-23).
  starts: { look: () => broughtUp(book, look as unknown as RunState), ...BOSS_STARTS, ...ROAD_STARTS },
  newRun: ({ seed, difficulty, variant }, { events, people, ships }) => run.newRun({ seed, difficulty, start: variant === USUAL ? null : variant, before: { events, people, ships } }),
  observe: (s) => { knows(s); return run.observe(s); },
  legal: (obs) => obs.legal.map((action): Legal<Shape> => ({ key: action.key as ActionKey, action })),
  step(s, key) {
    const r = run.step(s, key);
    if (!r.ok) return { ok: false, reason: r.why };
    const action = actOf(s, key);
    const events = r.events.flatMap((e) => (e.e === "fight" ? [e.event] : []));
    const rest = r.events.filter((e): e is Exclude<RunEvent, { e: "fight" }> => e.e !== "fight");
    const over = r.state.place.at !== "fight" || r.state.asks.length > 0 || (s.place.at === "fight" && r.state.place.group !== s.place.group);
    // "It should also let you undo shopping decisions and choices when you haven't moved on yet" (asked for so, 2026-12-24): on Regular that holds also for a choice that showed something, until she sets out; and where a fight comes after it at the same stop, into that fight.
    const chosen = s.difficulty === "regular" && (s.place.at !== "fight" || s.place.fight === null) && action.do !== "go" && action.do !== "on";
    const near = run.ended(r.state) !== null && s.place.at === "fight" && s.place.rank === "boss" ? nearOf((s.place.fight as Fight | null)?.foes ?? [], events, meetingOf(book, s, s.place.rank, s.place.group).foes, (s.place.fight as Fight | null)?.comes, s.place.group) : null;
    const fought: readonly Fought[] = action.do === "fight" ? [{ e: "fought", key: key.slice(FIGHT.length), kind: (action.fight as FightAct).kind, events, over, near }] : [];
    return { ok: true, state: r.state, action, log: [...fought, ...rest, { e: "now", purse: purseOf(r.state), reveals: r.reveals && !chosen }] };
  },
  present: purseOf,
  fold(p, e) {
    if (e.e === "now") return e.purse;
    // The days of a journey go by while she sails.
    if (e.e === "days") return { ...p, day: p.day + e.n, lights: p.lights - e.lights };
    return p;
  },
  differ: (a, b) => (JSON.stringify(a) === JSON.stringify(b) ? null : `${JSON.stringify(a)} is not ${JSON.stringify(b)}`),
  shown: (log) => log,
  name(obs, key) {
    const act = actAt(obs, key);
    return act === null ? "" : said(obs, act);
  },
  did(obs, key) {
    const act = actAt(obs, key);
    return act === null ? null : didBy(obs, act);
  },
  narrate: (log) => eventsOf(log).flatMap((e) => told(e) ?? []),
  own: (a) => !(a.do === "fight" && (a.fight as FightAct | undefined)?.kind === "end"),
  undoable: (_a, log) => !eventsOf(log).some((e) => e.e === "end" || (e.e === "now" && e.reveals)),
  ended(log) {
    const end = eventsOf(log).find((e) => e.e === "end");
    return end?.e === "end" ? (end.won ? "won" : "lost") : null;
  },
  closesChunk: (log) => eventsOf(log).some((e) => e.e === "fightWon" || e.e === "act" || e.e === "end"),
  marks: (log, _before, after) =>
    eventsOf(log).flatMap((e): RunMark[] => {
      if (e.e === "fightBegun") return [{ t: "fight", id: e.group, name: groupName(e.group, e.difficulty), hp: after.blood }];
      if (e.e === "fightWon") return [{ t: "fought", result: "won", hp: after.blood, turns: e.turns, ...(e.rank === "boss" ? { act: true as const } : {}) }];
      return e.e === "end" && !e.won ? [{ t: "fought", result: "lost", hp: 0, turns: 0 }] : [];
    }),
  seedIfOver: (s) => (run.ended(s) === null ? null : s.dice.seed),
  profiles,
};

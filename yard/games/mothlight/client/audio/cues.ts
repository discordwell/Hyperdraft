// What is heard, and when: the rules from what the engine says happened to the sounds the page plays. Laid over the
// stage's own cue table (`heard`), so a sound lands on the beat it belongs to and moves with it. Pure.

import type { GameEvent } from "../../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, CueTable, SoundAsk } from "../../../../packages/shell/src/game.ts";
import { cards } from "../../content/cards.ts";
import { ashCards } from "../../content/cards/ash.ts";
import { brineCards } from "../../content/cards/brine.ts";
import { glowCards } from "../../content/cards/glow.ts";
import { guardCards } from "../../content/cards/guard.ts";
import { tideCards } from "../../content/cards/tide.ts";
import { wingCards } from "../../content/cards/wing.ts";
import { wickOf } from "../../mechanics/wick.ts";
import type { MothObs, Shape } from "../engine.tsx";
import { actorOf, buriedIn, burnsDown, rowOf } from "../beats.tsx";
import { FELT_MS, comersWith, fallBy, felledByBlow } from "../fell.ts";
import { deedOf } from "../road/deed.ts";
import { TAKEN_MS } from "../pace.ts";
import { HEAVY, holdOf } from "../skin/heft.ts";
import { BEACON, aimsOf, say, struckOf } from "../skin/light.ts";
import { HUSHED, HUSH_MS, TORN_MS } from "../skin/quake.ts";
import { COMES, fromTheSea } from "../skin/rise.ts";
import { HURT } from "../skin/tells.ts";
import { enemyId, halvesBy, marksOf, weightOf } from "../table.tsx";
import { comesIn, helpedIn } from "../rises.tsx";
import { GOES_MS } from "../taken.ts";
import { LANDS, TURNS } from "../turning.ts";
import { deedAsks } from "./answers.ts";
import { biteOf } from "./bites.ts";
import { COMING } from "./blows.ts";
import { climb, struck } from "./light.ts";
import { hz, semitones } from "./kit.ts";
import { mixed } from "./mix.ts";
import type { SoundName } from "./table.ts";
import { BITE, CLAP, GOING, MOVES, PLANKED, voiceOf } from "./voices.ts";

/** A sound asked for by a name the table has. */
export type Ask = SoundAsk & { readonly sound: SoundName };
type At = Parameters<CueTable<Shape>["beats"]>[1];
type Event<K extends GameEvent["e"]> = Extract<GameEvent, { readonly e: K }>;
type Within = readonly Block<GameEvent>[];

const plans = { wick: glowCards, wall: guardCards, ash: ashCards, brine: brineCards, tide: tideCards, wing: wingCards } as const;
type Plan = keyof typeof plans | "first";
/** Each card's plan, by the name its play is labelled with. */
const PLAN: ReadonlyMap<string, Plan> = new Map((Object.keys(plans) as (keyof typeof plans)[]).flatMap((p) => plans[p].map((c) => [c.name, p] as const)));

const JUNK: ReadonlySet<string> = new Set(cards.filter((c) => c.type === "junk").map((c) => c.id));

const flat = (x: GameEvent | Block<GameEvent>): GameEvent[] => ("children" in x ? x.children.flatMap(flat) : [x]);
const fightOf = (o: MothObs | null | undefined) => (o?.screen.view === "encounter" ? o.screen : null);
const blockOf = (within: Within, kind: Block<GameEvent>["block"]) => within.find((b) => b.block === kind) ?? null;

/** What foe `uid` is, by what the step began or ended with. */
const foeOf = (uid: number, at: At): string | null => [at.obs, at.before].flatMap((o) => fightOf(o)?.enemies ?? []).find((e) => e.uid === uid)?.enemy ?? null;

/** How much of your health `n` is. */
const share = (n: number, at: At): number => n / Math.max(1, (at.obs ?? at.before)?.run.maxHp ?? 1);
/** How many cards the turn has played, this one with them. */
const playNumber = (at: At): number => (fightOf(at.before) === null ? 0 : wickOf(fightOf(at.before)!)?.played ?? 0);
/** How far a card's rise is over the first of the turn, in semitones: on the notes the climb is of (light.ts). The fifth is an octave up. */
const RISEN = [0, 2, 5, 7] as const;
/** The least there is between two ticks, in ms: any nearer they are one. */
const TICKS_MS = 45;
/** A tick for each card left in the hand that this play helps, as its light comes in, each higher and louder than the one before. */
function rises(at: At): Ask[] {
  const n = helpedIn(fightOf(at.before)?.hand ?? [], fightOf(at.obs)?.hand ?? []), top = 2 * RISEN.length - 1;
  const from = Math.min(playNumber(at), Math.max(0, top - n + 1)), to = Math.min(top, from + n - 1);
  const ticks: Ask[] = [];
  for (let i = n - 1, next = Infinity; i >= 0; i--) {
    const after = comesIn(i, n), step = n === 1 ? from : Math.round(from + ((to - from) * i) / (n - 1));
    if (next - after < TICKS_MS) continue;
    ticks.unshift({ sound: step < RISEN.length ? "card.rise" : "card.rises", after, rate: semitones(RISEN[step % RISEN.length]!), gain: n === 1 ? 0 : i === n - 1 ? 2 : -5 + (4 * i) / (n - 1) });
    next = after;
  }
  return ticks;
}
/** Whether this energy counts as 1. */
const isOne = (n: number | null, at: At): boolean => {
  const fight = fightOf(at.obs) ?? fightOf(at.before);
  return n !== null && ((fight === null ? null : wickOf(fight)?.ones) ?? [1]).includes(n);
};

/** From how heavy (skin/heft.ts) a hit is felt, by what is laid under it, how far the music gives way and how long the sea goes on after it. */
const FELT = [[0.85, "weight.3", 9], [HEAVY, "weight.2", 6], [0.25, "weight.1", 4]] as const;
/** A heavy one comes with a rush of air, longer before it the heavier it is, and the sea it threw up falls back after it. */
const rush = (heft: number): Ask[] => (heft < HEAVY ? [] : [{ sound: "blow.comes", lands: COMING, rate: semitones(3 - 6 * heft), gain: -8 * (1 - heft) }]);
const seaAfter = (heft: number): Ask[] => (heft < HEAVY ? [] : [{ sound: "blow.falls", after: holdOf(heft) + 40, rate: semitones(4 - 5 * heft), gain: -9 * (1 - heft) }]);
/** How heavy what the stage shows for a cue is. */
const heftIn = (seen: readonly Beat[], of: typeof struckOf | typeof aimsOf): number => Math.max(0, ...seen.map((b) => (b.beat === "own" ? of(b.move)?.heft ?? 0 : 0)));

/**
 * A hit of yours. Its stuff is the card's plan's; its pitch falls with its size (three semitones for each doubling past
 * eight, an octave at most) and climbs with the turn and through a card of many hits; its last hit is the one that lands. A hit no card
 * struck comes in rows (one for each card drawn, say): each is lighter and higher than the one before.
 */
function blow(e: Event<"hit">, within: Within, at: At, heft: number): Ask[] {
  const play = blockOf(within, "play");
  const all = within[0] === undefined ? [e] : flat(play ?? within[0]);
  // A play's own hits come first; what a Power or a relic answers it with comes once its words are done.
  const answered = all.findIndex((x) => x.e === "triggered");
  const byCard = play !== null && blockOf(within, "trigger") === null && (answered < 0 || all.indexOf(e) < answered);
  const hits = (play === null || answered < 0 ? all : byCard ? all.slice(0, answered) : all.slice(answered)).filter((x): x is Event<"hit"> => x.e === "hit" && x.target.unit === "enemy");
  const k = Math.max(0, hits.indexOf(e)), felt = FELT.find(([from]) => heft >= from);
  // One that falls on every foe in the same frame is heard as one.
  const row = rowOf(e, { t: "event", event: e, within }, at), last = row.includes(hits.at(-1)!);
  if (row[0] !== e) return [];
  if (!byCard) {
    const n = k / row.length, rate = Math.min(1.8, semitones(Math.min(9, 1.2 * n) - Math.log2(Math.max(2, e.amount) / 8)));
    return [{ sound: e.amount > 0 && e.amount <= e.absorbed ? "blow.held" : "blow.stray", rate, gain: -Math.min(11, 2 * n), ...(k === 0 ? { dip: 3 } : {}) }, ...(k === 0 && felt !== undefined ? [{ sound: felt[1], dip: felt[2] }, ...seaAfter(heft)] : [])];
  }
  const plan = PLAN.get(play.label) ?? "first";
  const climbed = Math.min(5, 0.3 * playNumber(at)) + Math.min(6, (0.7 * k) / row.length);
  const rate = Math.max(0.5, Math.min(1.7, semitones(climbed - 3 * Math.log2(Math.max(2, e.amount) / 8))));
  const through = e.amount - e.absorbed;
  // It goes past, and is heard far off.
  if (e.amount <= 0) return k === 0 ? [{ sound: `blow.${plan}`, rate, gain: -14 }] : [];
  if (through <= 0) return [{ sound: "blow.held", rate: semitones(Math.min(6, k)), gain: -k }, { sound: `blow.${plan}`, rate, gain: -10 }];
  // Half of it is lost in a shell, in fog or in a wave: a dull knock over a blow that is less loud.
  const half = e.target.unit === "enemy" && halvesBy(marksOf(at.before ?? null, e.target.uid)) !== null;
  // Through a turn each play's blow lands louder than the last one's.
  const gain = Math.min(3, 0.7 * playNumber(at)) - (last ? 0 : Math.min(5, 1.5 + 0.5 * k)) - (half ? 4 : 0);
  const out: Ask[] = [{ sound: `blow.${plan}`, rate, gain, dip: last ? 4 : 2 }, ...(half ? [{ sound: "blow.held" as const, rate: semitones(Math.min(6, k) - 3), gain: -2 - k }] : [])];
  if (felt !== undefined && (k === 0 || last)) out.push({ sound: felt[1], gain, dip: felt[2] });
  if (last) out.push(...seaAfter(heft));
  return out;
}

/** From this share of all your health on a hit on you is a hard one. */
const HARD = 0.2;
/** What a foe strikes with, on the frame it lands: each of its blows a little off the last, and the last the loudest. */
function bite(e: Event<"hit">, within: Within, at: At): Ask[] {
  const act = within.at(-1), who = act?.block !== "enemyAct" || !e.attack ? null : actorOf(act, within.slice(0, -1), at);
  const foe = (fightOf(at.before)?.enemies ?? []).find((x) => enemyId(x.uid) === who), own = foe === undefined ? null : biteOf(foe.enemy, foe.intent?.action ?? null);
  // The clam's bite is heard in its own voice.
  if (own === null || foe?.intent?.action === BITE) return [];
  const hits = flat(act!).filter((x) => x.e === "hit" && x.attack && x.target.unit === "player"), k = hits.indexOf(e), last = k === hits.length - 1;
  return [{ sound: own.sound, rate: own.rate * semitones(last ? 0 : [0.8, -0.7, 0.3][k % 3]!), gain: last ? 0 : -2 }];
}
/** A hit on you: what struck, how much of your health it takes under it, and the sea goes quiet round a hard one. */
function hurt(e: Event<"hit">, within: Within, at: At, heft: number): Ask[] {
  const through = e.amount - (e.taken ?? 0) - e.absorbed, struck = bite(e, within, at);
  if (through <= 0) return e.amount > 0 ? [...struck.map((a) => ({ ...a, gain: (a.gain ?? 0) - 7 })), { sound: "hurt.held", rate: semitones(-Math.min(5, e.amount / 5)) }] : [];
  const part = share(through, at);
  const felt: Ask = part >= HUSHED ? { sound: "hurt.4", gain: 2, dip: 16 }
    : part >= HARD ? { sound: "hurt.3", gain: 2, dip: 10 }
    : part >= 0.08 ? { sound: "hurt.2", gain: struck.length > 0 ? -2 : 0, rate: semitones(1.5 - 12 * (part - 0.08)), dip: 7 }
    : { sound: "hurt.1", gain: struck.length > 0 ? -5 : 0, rate: semitones(2 - 40 * part), dip: 4 };
  // The silk tears, and then the rest of the blow is felt.
  const falls = seaAfter(heft);
  return e.absorbed > 0 ? [...struck, { sound: "hurt.torn", rate: semitones(-Math.min(4, e.absorbed / 6)) }, { ...felt, after: TORN_MS }, ...falls.map((a) => ({ ...a, after: a.after! + TORN_MS }))] : [...struck, felt, ...falls];
}

/** Your health going under a third, where Pip's wings begin to give out (hurt.ts), or going down further from there. */
function low(e: Event<"hp">, at: At): Ask[] {
  if (e.unit.unit !== "player" || e.delta >= 0 || e.after <= 0 || share(e.after, at) >= HURT) return [];
  return [{ sound: "hurt.low", after: 600, gain: share(e.after - e.delta, at) >= HURT ? 0 : -6 }];
}

/** Foe `def` heard: `rate` over its own, `gain` under a blow. */
function call(def: string, gain: number, rate = 1): Ask[] {
  const own = voiceOf(def);
  return own === null ? [] : [{ sound: own.sound, rate: own.rate * rate, gain }];
}

/** The figure the wick asks grows a note for each fight in a row it was kept through. It goes on from the two notes `wick.catch` has in it, which play no quicker at Fast. */
const ASKED = ["A5", "D6", "A6"] as const;

/** The foes whose fog lies over them. */
const fogged = (o: MothObs | null | undefined): readonly number[] => (o == null ? [] : (fightOf(o)?.enemies ?? []).flatMap((x) => (marksOf(o, x.uid).some((m) => m.id === "fog" && m.n === null) ? [x.uid] : [])));

/** The clam's shell, once what the turn or the card did is done: open at the second card, shut as the next turn comes. */
function shells(at: At): Ask[] {
  const [was, is] = [at.before, at.obs].map((o) => new Map((fightOf(o)?.enemies ?? []).map((x) => [x.uid, marksOf(o!, x.uid).some((m) => m.id === "shut")])));
  const turned = [...is!].filter(([uid, shut]) => was!.has(uid) && was!.get(uid) !== shut);
  if (turned[0] === undefined) return [];
  // The lid is some way coming down (theatre.tsx eases it), and claps as it lands.
  return turned[0][1] ? [{ sound: "shell.shuts", after: 130, real: true }] : [{ sound: "shell.opens" }];
}

function energy(e: Event<"energy">, within: Within, at: At): Ask[] {
  const play = blockOf(within, "play");
  if (play === null || flat(play).filter((x) => x.e === "energy").at(-1) !== e) return [];
  const was = fogged(at.before), closes = fogged(at.obs).some((uid) => !was.includes(uid));
  return [...lamp(e, at), ...(closes ? [{ sound: "foe.fog", after: 140 } as const] : [])];
}
function lamp(e: Event<"energy">, at: At): Ask[] {
  const before = fightOf(at.before)?.energy ?? null;
  // The wick says itself that it catches (`caught`).
  if (isOne(e.after, at)) return [];
  if (e.after === 0 && isOne(before, at)) return [{ sound: "wick.out" }];
  return e.delta > 0 ? [{ sound: "flame.up", rate: 1.3, gain: -8 }] : [];
}

/** Each time the wick catches; the figure it asks is heard once a play. */
function caught(e: Event<"mech">, within: Within, at: At): Ask[] {
  const play = blockOf(within, "play");
  if (play !== null && flat(play).find((x) => x.e === "mech" && x.ev === "catch") !== e) return [{ sound: "wick.catch" }];
  const lit = Math.min(ASKED.length, at.obs?.lantern.lit ?? 0);
  return [{ sound: "wick.catch", dip: 5 }, ...ASKED.slice(0, lit).map((n, i): Ask => ({ ...struck(hz(n)), gain: -5 - i, after: 290 + 115 * i, real: true }))];
}

function status(e: Event<"status">, within: Within): Ask[] {
  if (e.delta <= 0) return [];
  if (e.status === "grit") {
    // A newcomer that brings its Flame along is heard by its own voice.
    if (comersWith(e, within).length > 0) return [];
    if (e.unit.unit !== "player") return [{ sound: "flame.up", rate: 0.75, gain: -5 }];
    if (blockOf(within, "endTurn") !== null) return [{ sound: "wick.spark" }];
    // The lantern's own flame has its sound where the lantern says so (`mech`).
    if (within.some((b) => flat(b).some((x) => x.e === "mech" && x.ev === "carried"))) return [];
    return [{ sound: "flame.up", rate: semitones(-Math.min(6, e.after / 3)) }];
  }
  if (e.unit.unit === "player") return [{ sound: "mark.you" }];
  return e.status === "bleeding" ? [{ sound: "mark.bleed" }] : e.status === "exposed" ? [{ sound: "mark.open" }] : e.status === "shaken" ? [{ sound: "mark.shake" }] : [];
}

function moved(e: Event<"cardMoved">, within: Within): Ask[] {
  const alike = (within.at(-1)?.children ?? []).filter((x): x is Event<"cardMoved"> => "e" in x && x.e === "cardMoved" && x.from === e.from && x.to === e.to);
  const k = Math.max(0, alike.indexOf(e));
  if (e.to === "exhausted") return [{ sound: "card.burn", gain: -Math.min(6, 2 * k), after: Math.min(240, 60 * k) }];
  if (e.to === "habits") return [{ sound: "habit" }];
  if (e.to === "taken") return buriedIn(e, within) ? [] : [{ sound: "card.gulp", rate: semitones(-2 * k), gain: -2 * k, after: 90 * k }];
  if (e.to === "hand" && e.from !== "resolving") return [{ sound: "card.draw", rate: semitones(Math.min(9, k)), gain: -Math.min(3, k / 2) }];
  if (e.from === "hand" && e.to === "discard") return k > 5 ? [] : [{ sound: "card.drop", rate: semitones(-k), gain: -k, after: 38 * k }];
  return [];
}

/** A fight won, as the stage tells its end (beats.tsx `endOf`): a keeper's beacon first, then, as its sound thins, what became of the lantern. */
function won(at: At): Ask[] {
  const boss = (fightOf(at.before)?.enemies ?? []).some((x) => weightOf(x.enemy) === "boss");
  const last = at.obs?.lantern.last;
  const lamp = last === "lit" || last === "kept" || last === "given" ? "lantern.kept" : last === "out" ? "lantern.out" : "fight.won";
  if (!boss) return [{ sound: lamp, after: 160, dip: last === "lit" ? 6 : 3 }];
  // After the third the night's end is heard, and nothing over it.
  return [{ sound: "beacon", after: BEACON.wick, dip: 12, alone: 8500 }, ...(last === "dark" || at.obs?.run.act === 3 ? [] : [{ sound: lamp, after: 5200, real: true, gain: -3 } as const])];
}

const FIGHTS = ["fight.1", "fight.2", "fight.3"] as const;
/** How long after the blow that ends a fight its tune's last chord is struck, ms: the splash first. */
const CHORD_MS = FELT_MS + 300;
/** The last foe of a fight gone, and the fight won: its act's tune stops there and ends on its chord, `after` ms on. A keeper's has its beacon. */
function ends(fall: Event<"defeated">, within: Within, at: At, after: number): Ask[] {
  const before = fightOf(at.before);
  if (before === null || fightOf(at.obs) !== null || (at.obs?.run.hp ?? 0) <= 0 || before.enemies.some((x) => isBoss(x.enemy))) return [];
  if (within[0] === undefined || flat(within[0]).filter((x) => x.e === "defeated").at(-1) !== fall) return [];
  const act = at.before!.run.act;
  return [{ sound: act === 3 ? "won.3" : act === 2 ? "won.2" : "won.1", after, alone: 3800 }];
}

/** The run lost: the light goes out for good. */
const LOST: Ask = { sound: "run.lost", dip: 14, alone: 5200 };

const isBoss = (foe: string | null): boolean => foe !== null && weightOf(foe) === "boss";

/** A foe going down into the sea, and its own voice with it. */
const falls = (foe: string | null, after = 0): Ask[] => [{ sound: "foe.falls" } as const, ...(foe === null ? [] : call(foe, -5, GOING))].map((a) => (after === 0 ? a : { ...a, after }));

/** When what is taken on a page gets to where it is kept, as the page sends it there (turning.ts, taken.ts), in ms at the plain speed; null where nothing flies. */
function landsAt(at: At): number | null {
  const view = at.level === "off" ? undefined : at.before?.screen.view;
  return view === "reward" ? LANDS * TURNS.flies : view === "study" ? TURNS.sews + LANDS * TURNS.flies : view === "fence" ? LANDS * GOES_MS : null;
}
/** Something taken: it is lifted, and heard for what it is as it lands. */
function taken(lift: Ask, is: Ask, at: At): Ask[] {
  const lands = landsAt(at);
  return lands === null ? [is] : [lift, { ...is, after: Math.round(lands) + (is.after ?? 0) }];
}
/** What a fight paid is heard one by one as it gets to the boat (taken.ts `pour`), and so is what a shop gives for a light. */
const poured = (at: At): boolean => at.level !== "off" && (at.before?.screen.view === "fence" || (fightOf(at.before) !== null && at.obs?.screen.view === "reward"));
/** A foe's mark by its name, as a page has it. */
const marked = (o: MothObs | null | undefined, uid: number, mark: string): boolean => marksOf(o ?? null, uid).some((m) => m.id === mark);
/** The hit that puts the Albatross out of your reach: its wings are heard to come open. */
const takesWing = (e: Event<"hit">, within: Within, at: At): boolean =>
  e.target.unit === "enemy" && marked(at.before, e.target.uid, "wing") && marked(at.obs, e.target.uid, "aloft") && within[0] !== undefined && flat(within[0]).findLast((x) => x.e === "hit" && x.target.unit === "enemy" && x.amount - (x.taken ?? 0) > x.absorbed) === e;

function ofEvent(e: GameEvent, within: Within, at: At, seen: readonly Beat[]): Ask[] {
  switch (e.e) {
    case "hit": {
      const heft = heftIn(seen, struckOf);
      if (e.target.unit !== "enemy") return hurt(e, within, at, heft);
      const fell = fallBy(e, within);
      return [
        ...(e.absorbed <= 0 || foeOf(e.target.uid, at) !== PLANKED ? blow(e, within, at, heft) : [...blow(e, within, at, heft).filter((s) => s.sound !== "blow.held"), { sound: "planks.off", rate: semitones(3 - Math.min(8, e.absorbed / 3)) } as const]),
        ...(fell === null || isBoss(foeOf(e.target.uid, at)) ? [] : [...falls(foeOf(e.target.uid, at), FELT_MS), ...ends(fell, within, at, CHORD_MS)]),
        ...(takesWing(e, within, at) ? [{ sound: "wings.open", after: 90 } as const] : []),
      ];
    }
    case "hp":
      if (e.cause === "heal") return e.delta > 0 ? [{ sound: "heal" }] : [];
      return [...(e.cause === "bleeding" ? [{ sound: burnsDown(e) ? "wax.sinks" : "bleed.toll" } as const] : []), ...low(e, at)];
    case "block":
      if (e.delta <= 0) return [];
      if (e.unit.unit === "enemy" && foeOf(e.unit.uid, at) === PLANKED) return [{ sound: "planks.on", rate: semitones(3 - Math.min(8, e.after / 6)) }];
      return [{ sound: "block", rate: semitones(e.unit.unit === "player" ? 2 - Math.min(9, e.after / 5) : -5), gain: e.unit.unit === "player" ? 0 : -6 }];
    case "energy":
      return energy(e, within, at);
    case "status":
      return status(e, within);
    case "cardMoved":
      return moved(e, within);
    case "shuffled":
      // The deck a keeper's fight begins with is laid out before it is seen.
      if (blockOf(within, "encounterStart") !== null && isBoss(fightOf(at.obs)?.enemies[0]?.enemy ?? null)) return [];
      return [{ sound: "card.shuffle", gain: e.from === "deck" ? -6 : 0 }];
    case "cardGained":
      return taken({ sound: "card.draw" }, { sound: JUNK.has(e.def) ? "card.shadow" : "card.gain" }, at);
    case "cardUpgraded":
      return at.before?.screen.view === "study" && landsAt(at) !== null ? taken({ sound: "card.better" }, { sound: "card.stow" }, at) : [{ sound: "card.better" }];
    case "cardRemoved":
      // A fight's own cards go with the fight, unheard.
      return fightOf(at.before) === null ? taken({ sound: "card.draw" }, { sound: "card.gone", after: -60 }, at) : [];
    case "relic":
      return taken({ sound: "take.up" }, { sound: "relic" }, at);
    case "gold":
      return e.delta === 0 || (e.delta > 0 && poured(at)) ? [] : [{ sound: e.delta > 0 ? "gold.in" : "gold.out" }];
    case "intent":
      return e.hesitate && blockOf(within, "play") !== null ? [{ sound: "hush" }] : [];
    case "mech":
      // A room of the Nautilus lights up: each one deeper in is a note higher.
      if (e.by === "foes" && e.ev === "learns") return [{ sound: "foe.learns", rate: semitones([0, 5, 7, 12, 17, 19, 24][Math.min(6, e.n - 1)]!), gain: -Math.min(4, e.n - 1), after: 60 }];
      // The light is drawn off, and is there with a gulp (skin/theatre.tsx `EBBS_MS`).
      if (e.by === "foes" && e.ev === "ebbs") return [{ sound: "blow.comes", rate: semitones(-4), gain: -3 }, { sound: "card.gulp", rate: semitones(-6), after: 580, real: true }];
      if (e.by === "foes" && e.ev === "steals") return [{ sound: "card.draw", rate: semitones(-5) }];
      if (e.by === "foes" && e.ev === "buries") return [{ sound: "card.draw", rate: semitones(-5) }, { sound: "card.buried", after: TAKEN_MS }];
      if (e.by === "foes" && e.ev === "sleeps") return e.about?.foe === undefined || speaks(e.about.foe, at) ? [] : call(foeOf(e.about.foe, at) ?? "", -7, semitones(-5));
      if (e.by === "foes") return e.ev === "locks" ? [{ sound: "lock.shut" }] : e.ev === "opens" ? [{ sound: "lock.open", dip: 3 }] : [];
      if (e.by !== "wick") return [];
      // It comes, and goes by.
      if (e.ev === "missed") return [{ sound: "blow.comes", rate: semitones(5), gain: -4 }];
      // The lens turns.
      if (e.ev === "beam") return [{ sound: "lantern.carried", rate: semitones(7), gain: -7 }];
      // Every light that is spent sets out a note higher than the one before (spend.tsx `APART_MS`).
      if (e.ev === "spends") return Array.from({ length: Math.min(7, e.n) }, (_, i) => ({ sound: "lantern.carried" as const, rate: semitones([0, 2, 4, 7, 9, 12, 14][i]!), gain: -3, after: 90 * i }));
      if (e.ev === "wave") return [{ sound: "blow.falls", rate: semitones(2), dip: 4 }];
      return e.ev === "carried" ? [{ sound: "lantern.carried", dip: 4 }] : e.ev === "catch" ? caught(e, within, at) : [];
    case "arrived": {
      // A slow frame may bring several of a kind at once, and the shell plays one sound once in 40 ms: each is heard.
      const kin = within[0] === undefined ? [] : flat(within[0]).filter((x) => x.e === "arrived" && x.def === e.def);
      return call(e.def, -2).map((a) => ({ ...a, after: 45 * Math.max(0, kin.indexOf(e)), real: true }));
    }
    case "defeated": {
      const foe = foeOf(e.enemy, at);
      if (e.how === "fled" && marked(at.before, e.enemy, "hatches")) return [{ sound: "egg.opens", real: true }];
      // A keeper that comes back as something else has not fallen yet: its great fall is for the fight's end.
      if (isBoss(foe) && fightOf(at.obs) === null) return [{ sound: "keeper.falls", dip: 10, alone: 4000 }];
      return felledByBlow(e, within) && !isBoss(foe) ? [] : [...falls(foe), ...ends(e, within, at, 300)];
    }
    case "turnStarted":
      return (fightOf(at.obs)?.enemies ?? []).some((x) => marked(at.obs, x.uid, "wave") !== marked(at.before, x.uid, "wave") && marked(at.before, x.uid, "wave") !== marked(at.before, x.uid, "tide")) ? [{ sound: "tide.turns", real: true }] : [];
    case "encounterStarted":
      return [{ sound: (fightOf(at.obs)?.enemies ?? []).some((x) => weightOf(x.enemy) !== "medium") ? "fight.hard" : FIGHTS[(at.obs?.run.act ?? 1) - 1]!, dip: 4 }];
    case "day":
      return [{ sound: "oar" }];
    case "actStarted":
      return [{ sound: "act" }];
    case "runEnded":
      // A light put out in a fight is heard as it goes out there (`encounterEnd`), not on the page after it.
      return e.result === "won" ? [{ sound: "run.won", after: 1500, dip: 14, alone: 9000 }] : fightOf(at.before) === null ? [LOST] : [];
    default:
      return [];
  }
}

/**
 * Whether the foe `uid` is heard as it moves: they take turns at it, one of a group each turn and one alone every other,
 * for a voice on every move is soon a noise.
 */
function speaks(uid: number, at: At): boolean {
  const fight = fightOf(at.before);
  if (fight === null) return false;
  return (fight.turn - 1 + fight.enemies.findIndex((e) => e.uid === uid)) % Math.max(2, fight.enemies.length) === 0;
}

/** The sounds of one cue; `seen` is what the stage shows for it. */
export function soundsFor(cue: Cue<GameEvent>, at: At, seen: readonly Beat[]): readonly Ask[] {
  const comes = seen.filter((b) => b.beat === "own" && (b.move === say.awaits || b.move === say.rises)), up = comes.some((b) => b.beat === "own" && b.move === say.rises);
  // One bell in the quiet, let ring to its end before the music comes with the cards. Whoever comes up is heard over the water.
  if (comes.length > 0 && !up) return [{ sound: "keeper.bell", after: 160, alone: COMES.dark + COMES.all - 160 }];
  if (up && at.level !== "off" && cue.t === "event") return [...(fromTheSea(cue.event.e === "arrived" ? cue.event.def : "") ? [{ sound: "keeper.rises", dip: 6 } as const] : []), ...ofEvent(cue.event, cue.within, at, seen).map((a) => ({ ...a, after: (a.after ?? 0) + 420 }))];
  // An answer to the dark water is heard part by part, as it is seen: its events add nothing.
  const day = cue.t === "block" ? cue.block : cue.t === "event" ? cue.within.at(-1) : undefined, deed = day?.block === "day" ? deedOf(at.before, at.obs) : null;
  if (deed !== null) return cue.t === "block" && cue.edge === "start" ? deedAsks(deed, at.level === "off") : [];
  if (cue.t === "event") return ofEvent(cue.event, cue.within, at, seen);
  if (cue.t !== "block") return [];
  if (cue.edge === "end") return cue.within.length === 0 && (cue.block.block === "play" || cue.block.block === "turnStart") ? shells(at) : [];
  if (cue.block.block === "play") {
    // A play that waits on a choice goes on in a second block of its own; the card is laid once.
    const laid = flat(cue.block).some((e) => e.e === "cardMoved" && e.to === "resolving");
    return laid ? [{ sound: "card.lay" }, ...rush(heftIn(seen, aimsOf)), ...climb(playNumber(at) + 1, fightOf(at.before)?.turn ?? 1), ...rises(at)] : [];
  }
  if (cue.block.block === "endTurn") return [{ sound: "turn.over" }];
  if (cue.block.block === "encounterEnd") {
    const end = flat(cue.block).find((e) => e.e === "encounterEnded");
    return end?.result === "victory" ? won(at) : end?.result === "loss" ? [{ ...LOST, after: 160 }] : [];
  }
  if (cue.block.block !== "enemyAct") return [];
  const who = seen.find((b) => b.beat === "turn")?.who;
  const foe = (fightOf(at.before)?.enemies ?? []).find((e) => enemyId(e.uid) === who);
  if (foe === undefined) return [];
  if (foe.intent?.action === BITE && !foe.intent.hesitate) return call(foe.enemy, 0).map((a) => ({ ...a, lands: CLAP }));
  const own = MOVES[foe.intent?.action ?? ""];
  const hush: Ask[] = seen.some((b) => b.beat === "own" && b.move === say.hush) ? [{ sound: "hurt.hush", lands: HUSH_MS, dip: 26 }] : [];
  return [...hush, ...rush(heftIn(seen, aimsOf)), ...(speaks(foe.uid, at) ? call(foe.enemy, -5) : []), ...(own === undefined || foe.intent?.hesitate === true ? [] : [{ sound: own }])];
}

/** Which time this is, for what is not to be heard twice alike (mix.ts): each day, turn and play is another, and each of a turn's hits on you. */
function timesOn(cue: Cue<GameEvent>, at: At): number {
  const hit = cue.t === "event" && cue.event.e === "hit" && cue.event.target.unit !== "enemy" && cue.within[0] !== undefined ? flat(cue.within[0]).filter((x) => x.e === "hit").indexOf(cue.event) : 0;
  return (at.before?.run.day ?? 0) + 5 * (fightOf(at.before)?.turn ?? 0) + playNumber(at) + Math.max(0, hit);
}

/** The stage's cue table with its sounds. */
export const heard = (table: CueTable<Shape>): CueTable<Shape> => ({
  ...table,
  beats: (cue, at) => {
    const seen = table.beats(cue, at), n = timesOn(cue, at);
    return [...seen, ...soundsFor(cue, at, seen).map((s): Beat => ({ beat: "sound", ...mixed(s, n) }))];
  },
});

// The fight itself, asked by the board through its door, on what the page was shown. What she cannot know (a card that was
// drawn, a rib nobody has seen) is taken out of what an act would come to.

import { ARMS } from "../../content/arms.ts";
import { CARDS, PARTS } from "../../content/cards.ts";
import { makerOf, orders } from "../../content/parts/peoples.ts";
import { begun, doings } from "../../fight/whose.ts";
import { KINDS } from "../../content/foes.ts";
import { glassOn, lastOfRow } from "../../content/foes/glasshouse.ts";
import { book, tongue } from "../../content/game.ts";
import { PEOPLE } from "../../content/people.ts";
import { shortOf } from "../../content/shorts.ts";
import type { Asked, Door, Seating } from "../../fight/door.ts";
import { Fight as Engine, RULES, bruise, can, copy, forecast, guess, heldBy, keys as legal, kindIn, racksIn, cubiclesIn, step } from "../../fight/engine.ts";
import { type Arm, type Card, type Did, GUARDED, NEVER, onHard, piecesOf, repays, type State, type Thing as EngineThing } from "../../fight/types.ts";
import { habitOf, mostOf } from "../../fight/habit.ts";
import { doerOf } from "../../fight/without.ts";
import { grownTo } from "../face.ts";
import { comesWith, getsIn, inTurns, inWords, plans, softBy } from "../../fight/words.ts";
import type { Habit, Since } from "../../rules/fight-door.ts";
import { fill } from "../../rules/fill.ts";
import { plusOf } from "../../rules/plus.ts";
import { PER, stormOf } from "../../rules/siege.ts";
import { does, foretell } from "./foretell.ts";
import type { Icon } from "../../look/icons.ts";
import { BATTLE } from "../words.ts";
import { C, OWED } from "./ink.ts";
import type { Act, Ev, Fight, Foe, Hand, Move, Next, Reach, Refusal, Rules, Sign, Tried } from "./seam.ts";
import { fewerIn, foeOf, handOf, isWound, moveOf, once, open, outFor, stowedIn, thingOf } from "./seam.ts";
import { nextTurn } from "./laid.ts";
import { lateAs, lateSlot } from "./late.ts";

const door = book.door as Door;
const state = (f: Fight): State => f as unknown as State;
const tried = (it: { readonly state: State; readonly events: readonly unknown[] }): Tried => ({ state: it.state as unknown as Fight, events: it.events as readonly Ev[] });
/** How this hand comes to its full grip, where it has gone on growing on the way here. */
function fedIn(f: Fight, hand: Hand): string { const { uid, card, way } = hand as unknown as Arm, fed = uid === null ? undefined : state(f).fed?.[uid], how = fed === undefined ? null : grownTo({ id: card, way: way as "own" | "metal" | "both" | null, fed }); return how === null ? "" : `Full grip: ${how}.`; }

/** The cubicles in which nothing stands; those of what is only out of them are the last to be taken. */
const free = (s: State): readonly number[] => { const full = new Set(racksIn(s).values()), out = new Set(s.things.flatMap((x) => (x.home === null && x.rack !== undefined ? [x.rack] : []))), all = cubiclesIn(s).filter((n) => !full.has(n)), nobodys = all.filter((n) => !out.has(n)); return nobodys.length > 0 ? nobodys : all; };
const asked = new WeakMap<Fight, Asked>();
/** Many small blows of one ship in a sentence. */
const rained = (n: number, bays: number, blunt: boolean, /** They come down a turn later, and are the missiles of this kind of ship. */ flies?: string, /** More of them than bays: some bay is struck again. */ blows = bays, soft: string | null = null, /** Said where a grip stops none of them, so that it is known before a hand is spent on that (asked for so, 2026-12-25). */ stays = false): string => (flies !== undefined ? `${KINDS[flies]?.lobs === undefined ? "Lets" : "Throws"} ${["no", "one", "two", "three", "four", "five"][bays] ?? bays} ${KINDS[flies]?.lobs === undefined ? `missiles of ${n} go` : `lumps of ${KINDS[flies].lobs.toLowerCase()} of ${n}`}, each at another bay. They land next turn.` : `Strikes ${["no", "one", "two", "three", "four", "all five"][bays] ?? bays} bays for ${n} each${blows > bays ? `, ${["six", "seven", "eight", "nine", "ten"][blows - 6] ?? ["three", "four", "five"][blows - 3] ?? blows} blows in all` : ""}${stays ? ", caught or not" : ""}.`) + ` ${getsIn(blunt, soft)}`;
/** Whether it is said of a blow that it lands though a grip catches its ship: on Hard alone, for Regular keeps its words (asked for so, 2026-12-25). */
const lands = (f: Fight, foe: Foe, a: Act): boolean => f.hard === true && a.always === true && rules.pull(f, foe) !== null;
const fallen = (all: readonly Act[], blunt: boolean, soft: string | null): string => { const wait = all[0]?.in ?? 0; return `Falls on all five bays${wait <= 0 ? "" : ` ${inTurns(wait)}`}, ${all.reduce((n, q) => n + (q.n ?? 0), 0)} in all. ${getsIn(blunt, soft)}`; };
const readied = new WeakMap<Fight, ReadonlyMap<number, ReturnType<Rules["ready"]>>>();
const blunts = new WeakMap<Act, boolean>(), bruised = new WeakMap<Fight, Map<string, { readonly n: number; readonly hand: string } | null>>();
/** Each is five acts tried on the board, and asked for in every picture while something is carried. */
const seen = new WeakMap<Fight, Map<string, readonly Seating[]>>();
const seated = (f: Fight, id: string): readonly Seating[] => { let all = seen.get(f); if (all === undefined) seen.set(f, (all = new Map())); let it = all.get(id); if (it === undefined) all.set(id, (it = ask(f).seats(id))); return it; };
const ask = (f: Fight): Asked => { let a = asked.get(f); if (a === undefined) asked.set(f, (a = door.ask(state(f)))); return a; };

const ended = new WeakMap<Fight, Tried>(), noticed = new WeakMap<Foe, Map<Act, string>>(), payment = new WeakMap<Fight, Fight>();
/** Acts the board shows by a number, or that are nothing yet. Every other one has a red ring on the hand or the thing it is for, or else a sign, for as long as it will be done: what a caught ship will not do is gone (asked for so by the lead, 2026-12-22). */
const SHOWN: ReadonlySet<string> = new Set(["shot", "lob", "blast", "graze", "load", "none", /* its number falls by one */ "haul"]);
/** The acts that an icon says (`look/icons.ts`). */
const ICON_OF: Readonly<Record<string, Icon>> = { call: "comes", seize: "takes", lift: "takes", stick: "clasps", cut: "weakens", squeeze: "weakens", mend: "mends", nurse: "mends", light: "dims", leave: "leaves", needles: "pricks", /* what the Orchard does with a fruit nobody picked */ drinks: "mends", stiffens: "catch", spreads: "edge", swells: "swells", thick: "thick",
  /* (asked for so, 2026-12-24) */ snip: "cuts", press: "away", queue: "answers", shrug: "limits", snuff: "sleeps", shutsIn: "clasps", tidy: "drops", noThrowing: "noThrow", noHolding: "far", noSqueezing: "noSqueeze", /* what Talok is ready for */ threw: "noThrow", held: "noSqueeze", kept: "passes", past: "weak" };
/** What a ship says of itself, whole. */
const line = (kind: string): string => { const k = KINDS[kind]; return k === undefined ? "" : fill(k.text, k.n as Record<string, number>); };
/** The same as it is in this fight: on Hard some say more. */
const lineIn = (f: Fight, foe: Pick<Foe, "kind" | "memo">): string => { const k = kindIn(door.known, state(f), foe.kind, foe.memo?.["blood"]); return k === undefined ? "" : fill(k.text, k.n as Record<string, number>); };
/** What stands at the two that are no ships of their own, and was written there: what a hand does on the Cable, and which shutter opens next. The open one is seen (asked for so, 2026-12-24). */
const PARTS_OF: Readonly<Record<string, (foe: Foe, says: string, caught: boolean) => readonly Sign[]>> = {
  /* nobody could say what it does, for nothing stood at it: the others' blows were twice as many (2026-12-26) */ bosun: (_foe, says, caught) => (caught ? [] : [{ icon: "swells", n: KINDS["bosun"]?.n["times"] as number, says }]),
  cable: () => [{ icon: "hauls", n: KINDS["cable"]?.n["haul"] as number, says: line("cable") }],
  station: (foe) => (foe.acts.some((a) => a.t === "load") ? [{ icon: "block", dots: 1, says: "Opens next turn and strikes, unless a hand or Swarmers hold it shut." }] : []),
};
/** In the turn one of the row breaks nothing hurts the others on Hard: the sign of a limit, with 0, until the turn ends (asked for so, 2026-12-25). No other ship keeps `gone`. */
const spared = (f: Fight, foe: Foe): readonly Sign[] => (foe.memo?.["gone"] === f.turn ? [{ icon: "limits", n: 0, says: "Can't be hurt this turn: one of the row broke." }] : []);
/** What the city takes off it as this turn ends, seen before it comes: its hull fell from 431 to 146 in the look ahead, and that was taken for the work of a hand just laid on (two players, 2026-12-27). */
const struck = (foe: Foe, end: Tried | null): readonly Sign[] => {
  const at = end?.events.find((e) => e.t === "storm" && (e.to as unknown as readonly string[]).includes(foe.id)), n = end?.events.reduce((k, e) => k + (e.t === "hurt" && e.id === foe.id && e.by === "storm" ? (e.n ?? 0) : 0), 0) ?? 0;
  return at === undefined || n === 0 ? [] : [{ icon: "missile", n: `−${n}`, color: C.good, says: BATTLE.willStrike(n, Number(at.at)) }];
};
/** At Appeal, by how much it makes each of their blows larger as things lie: nothing at it said that a hand there takes something off, and its text alone was read once and forgotten (asked for so by the lead, 2026-12-27). */
const hardens = (f: Fight, foe: Foe): readonly Sign[] => {
  if (foe.kind !== "appeal" || ask(f).caught(foe.id)) return [];
  const n = Math.max(0, ask(f).pull(foe.id) - ask(f).gripOn(foe.id));
  return [{ icon: "edge", n: `+${n}`, says: `Each ship it sends hits ${n} harder. A hand on it takes its grip off that at once.` }];
};
/** What stands at an icon where the act itself has no number for it, or its own words leave out what then happens. The number is what comes of it as things lie. */
const TOLD: Readonly<Record<string, (f: Fight, foe: Foe, a: Act, end: Tried) => Partial<Sign>>> = {
  snip: () => ({ says: "Cuts the strongest hand that's holding: it lets go, and is no use next turn." }),
  press: (f, foe) => ({ says: lineIn(f, foe) }),
  snuff: (f, foe, a) => ({ n: a.id === undefined ? 0 : 1, says: lineIn(f, foe) }),
  shutsIn: (f, foe, a) => { const n = foe.acts.filter((q) => q.t === "shutsIn" && q.id !== undefined).length; return { n: a.id === undefined ? 0 : 1, says: `${n === 0 ? "None of your hands is" : n === 1 ? "One of your hands is" : `${n} of your hands are`} shut in as this turn ends. ${lineIn(f, foe).split(/(?<=[.!?])\s+/).find((q) => q.includes("shuts in")) ?? ""}` }; },
  tidy: (_f, foe, _a, end) => ({ n: Number(foeOf(end.state, foe.id)?.memo?.["opened"] ?? 0), says: "Every hand lets go as the turn ends, and your containers go back. Each hand that does makes its next blow larger." }),
  queue(f, _foe, a) {
    const n = Math.max(0, (a.n ?? 0) - state(f).did.filter((d) => d.verb !== "drop").length);
    return { n, says: `${n === 0 ? "Each further act of yours this turn is one more blow." : `${fill(n === 1 ? "One more act of yours is" : "{n:word} more acts of yours are", { n })} free this turn. Each one after that is one more blow.`} Letting go is free.` };
  },
  noHolding: () => ({ dots: 1 }),
  /* The outline of a ship with a plus was taken for a white hand, and never understood (two players, 2026-12-27). */ call: (_f, _foe, a) => { const of = (a as { readonly of?: string }).of; return of === undefined ? {} : { n: rules.who(of).replace(/^The /, "") }; },
  past: (_f, foe) => ({ n: KINDS[foe.kind]?.n["twice"] as number }),
};
/** What a ship of the Court will do next turn, if this one ends as things lie; null: nobody knows, or it breaks before that. */
const foretold = new WeakMap<Fight, Map<string, readonly Act[] | null>>();
function ahead(f: Fight, id: string): readonly Act[] | null {
  let all = foretold.get(f); if (all === undefined) foretold.set(f, (all = new Map()));
  let is = all.get(id); if (is !== undefined) return is;
  const { state: then } = rules.ends(f), e = new Engine(door.known, state(then)), x = then.over === null ? e.foe(id) : undefined;
  all.set(id, (is = x === undefined ? null : (e.ahead(x) as readonly Act[] | null))); return is;
}
/** The same as icons: each with the dot of what comes a turn later. What it gets ready for is shown with that dot already. */
function comesNext(f: Fight, foe: Foe): readonly Sign[] {
  const all: Sign[] = [], says = "Next turn: ", LATER = "#c9b8b4";
  if (foe.acts.some((a) => a.t === "load" && a.n !== undefined)) return all;
  for (const a of ahead(f, foe.id) ?? []) {
    if ((a.in ?? 0) > 0 || a.t === "load" || a.t === "none") continue;
    const icon: Icon | undefined = a.t === "shot" ? (rules.blunt(f, foe, a) ? "block" : "edge") : ICON_OF[a.t]; if (icon === undefined) continue;
    const text = `${says}${plansOf(f, foe, a)}`, twin = all.findIndex((q) => q.icon === icon && (a.t !== "shot" || q.n === a.n));
    if (twin >= 0) { const q = all[twin] as Sign; all[twin] = { ...q, ...(a.t === "shot" ? { times: (q.times ?? 1) + 1 } : {}), says: q.says === text ? text : `${q.says} ${plansOf(f, foe, a)}` }; continue; }
    all.push({ icon, dots: 1, size: 0.86, color: LATER, says: text, ...(a.t === "shot" && a.n !== undefined ? { n: a.n } : {}) });
  }
  return all;
}
const plansOf = (f: Fight, foe: Foe, a: Act): string => plans(door.known, state(f), foe as never, [a]);
/** What it takes and what it leaves with is ours: "Takes Container." is how a machine talks (2026-12-22; both lines were asked for so by the lead). */
function spoils(s: State, x: Foe, a: Act): string | null {
  if (a.t === "seize") { const it = s.things.find((q) => q.id === a.id); return it === undefined ? null : `Takes your ${inWords(door.known, it)}.`; }
  const has = a.t === "leave" ? (s.foes.find((q) => q.id === x.id)?.has ?? []) : [];
  return has.length === 0 ? null : has.length > 1 ? "Leaves with all it took." : `Leaves with your ${inWords(door.known, has[0]!)}.`;
}
/** One act of a foe in the words of the fight, whatever holds the foe. `arms`: her hands count: whom they break this turn is not there when somebody is called. */
const actOf = (f: Fight, x: Foe, a: Act, arms = false): string => spoils(state(f), x, a) ?? door.ask({ ...state(f), ...(arms ? {} : { arms: [] }), foes: state(f).foes.map((q) => (q.id === x.id ? { ...q, acts: [a], still: 0, kept: 0, thin: null } : q)) } as unknown as State).tell(x.id).now ?? "";

/** A part as it has grown. */
const faceOf = (a: Hand): { readonly grip?: number; readonly places?: number } | null | undefined => { const { card, way } = a as unknown as Arm, it = CARDS[card]; return (way === null || way === undefined ? it : way === "both" ? it?.both : it?.ways?.[way]) ?? it; };
/** The hands an act drew are not shown, and a rib nobody had seen is not seen. */
function hidden(before: State, after: State): State {
  const drawn = new Set(before.deck.map((c) => c.id)), blind = new Set(before.foes.filter((x) => x.acts.some((a) => a.rib === null)).map((x) => x.id));
  return { ...after, arms: after.arms.filter((a) => !drawn.has(a.id)), foes: after.foes.map((x) => (blind.has(x.id) ? { ...x, acts: x.acts.map((a) => (a.rib === undefined ? a : { ...a, rib: null })) } : x)) };
}

/** Whether some ship keeps every hand off this one, and every throw. A plain hand asks: what a hand has of its own is said by that hand. */
function barred(s: State, id: string): { readonly grab: boolean; readonly hit: boolean } {
  const e = new Engine(door.known, s), x = e.foe(id), a = s.arms[0], by = (h: "canGrab" | "canHit"): boolean => x !== undefined && s.foes.some((g) => { const k = e.kind(g); return (h === "canHit" ? k.hooks.canHit?.(e, g, k.n, x) : a === undefined ? undefined : k.hooks.canGrab?.(e, g, k.n, x, a)) === false; });
  return { grab: by("canGrab"), hit: by("canHit") };
}
const drawn = new WeakMap<Fight, Map<string, number | null>>();
const reached = new WeakMap<Fight, Map<string, Reach | null>>();
/** Whom it waits for is found by trying: the ship that, once it is caught or gone, leaves this one in reach (2026-12-22, planned a turn on a Tagalong that looked like all others). */
function reach(f: Fight, id: string): Reach | null {
  const s = state(f), no = barred(s, id);
  if (!no.grab || f.arms.some((a) => a.on === id)) return null;
  const the = (x: Foe): string => tongue.name(x.kind).replace(/^(The )?/, "the "), others = f.foes.filter((x) => x.id !== id), free = (foes: State["foes"]): boolean => !barred({ ...s, foes }, id).grab;
  const chain = foeOf(f, id)?.kind === "capstan" ? others.find((x) => x.kind === "chain") : undefined; if (chain !== undefined) return { says: "can't be grabbed", why: "No hand can grab it. Take hold of its chain.", by: chain.id };
  const held = others.find((x) => free(s.foes.map((q) => (q.id === x.id ? { ...q, kept: 99 } : q)))), gone = others.find((x) => free(s.foes.filter((q) => q.id !== x.id)));
  if (held !== undefined && held.kind !== "blockship") return { says: "out of reach", why: `Out of reach until ${the(held)} is caught.`, by: held.id };
  if (gone === undefined) return { says: "out of reach this turn", why: HAD[foeOf(f, id)?.kind ?? ""] ?? "Out of reach this turn.", by: null };
  return no.hit ? { says: "out of reach", why: `Out of reach until ${the(gone)} is ${gone.kind === "cable" ? "hauled in" : "gone"}.`, by: gone.id } : { says: "can't be grabbed", why: `No hand can grab it while ${the(gone)} is there, but a throw hits it.`, by: gone.id };
}

const possible = new WeakMap<Fight, readonly string[]>();
/** The keys of all that can be done now. */
const may = (f: Fight): readonly string[] => { let it = possible.get(f); if (it === undefined) possible.set(f, (it = legal(door.known, state(f), true))); return it; };
/** Whether what is held cannot be thrown yet, and can be in the next turn if she still has it. */
function flings(f: Fight, id: string): boolean {
  const throws = (s: Fight): boolean => may(s).some((key) => key.startsWith(`throw:${id}:`)), next = rules.ends(f).state;
  return f.over === null && next.over === null && !throws(f) && throws(next);
}
/** What a hand or a card is called, with its sign when it was made better (`rules/plus.ts`). */
const partName = (a: Pick<Card, "card" | "way">): string => `${tongue.name(a.card)}${plusOf(a)}`;
const refused = new WeakMap<Fight, Map<string, Refusal | null>>();
/** Why not, and what to do instead. */
/** Whoever lets something be done only so often says that it has been done; its own line is about the turn as a whole (asked for so by the lead, 2026-12-22). */
const HAD: Readonly<Record<string, string>> = { duellist: "One hand a turn, whether it holds, throws or hits. It has had its one.", cable: "Only hands haul it in.", /* on Hard, the turn after it went by */ wipeYourFeet: "No hand can grab it this turn." };
/** What somebody aboard says to a hand that may not. */
const whyNot = (id: string): string | undefined => (PEOPLE as Readonly<Record<string, { readonly fight?: { readonly asks?: { readonly no?: string } } }>>)[id]?.fight?.asks?.no;
/** Somebody of ours is in this ship, and until she is out it is not thrown (Moira Finch, 2026-12-27). It is said as soon as she is in, and not when the throw is refused. */
const boarded = (f: Fight, foe: Foe): readonly Sign[] => { const since = foe.memo?.["moira"]; return typeof since !== "number" || f.turn > since + 1 ? [] : [{ icon: "noThrow", says: whyNot("moira") ?? "" }]; };
/** The parts that take hold of a bare bay, and what else each of them asks of it. */
const OF_BAYS: Readonly<Record<string, string | null>> = { thickSkin: "No blow comes to this bay.", falseRib: "Fewer than {ships:word} ships strike this bay.", cork: null, nip: null };
/** Whether this hand could do it, empty as it came, if it had not done it in this fight already (2026-12-27: a Shutter Trap that had had its blow was told that there was nothing to hold). */
function usedUp(s: State, a: Arm, to: string): boolean {
  if (Object.keys(a.ever).length === 0) return false;
  const fresh = (more: Partial<Arm>): State => ({ ...s, arms: s.arms.map((q) => (q.id === a.id ? { ...q, ever: {}, ...more } : q)) });
  return a.on === to ? !can(door.known, s, `use:${a.id}:${to}`) && can(door.known, fresh({}), `use:${a.id}:${to}`) : can(door.known, fresh({ on: null, also: [] }), `grab:${a.id}:${to}`) && !can(door.known, { ...s, arms: s.arms.map((q) => (q.id === a.id ? { ...q, on: null, also: [] } : q)) }, `grab:${a.id}:${to}`);
}
/** What these do they do to the ship they hold, and to nothing else. */
const FOR_SHIPS: ReadonlySet<string> = new Set(["kettleLid", "dogLead", "goodSilver", "halfABridge", "gullet", "holdStill", "hug", "keelhaul", "captainsChair", "convoyLine", "burningGlass", "deadAhead", "politeCough", "cargoVise"]);
const has = (way: string | null, which: "own" | "metal"): boolean => way === which || way === "both";
function refusal(f: Fight, who: string, to: string): Refusal | null {
  const s = state(f), e = new Engine(door.known, s), a = e.hand(who), foe = e.foe(to), can = may(f).map((key) => key.split(":"));
  // The first sentence of a ship's own words is the one that says how it is to be had.
  const said = (x: Pick<Foe, "kind" | "memo">): string => lineIn(f, x).split(/(?<=[.!?])\s+/)[0] ?? "";
  const no = (text: string, light: readonly string[] = []): Refusal => ({ text, light }), called = (a: Card): string => { const name = partName(a); return /^The /.test(name) ? name : `The ${name}`; };
  const stuck = (id: string, hand: string, by: { readonly out?: number } | undefined): Refusal => { const name = tongue.name(e.foe(id)?.kind ?? ""); if ((by?.out ?? 0) > 0) return no(`${name} has shut ${hand} in: ${outFor(by as Hand)}.`, [id]); return no(`${name} has ${hand} fast. Catch ${name} with other hands.`, [id]); };
  // It is let go of at home, and no cubicle takes it.
  if (to === "n") { const has = s.arms.find((q) => q.on === who || q.also.includes(who)), is = e.thing(who)?.kind; /* a lump of iron was pulled into her, over a bay, and the words sent it to a bay (a player, 2026-12-28) */ if (is !== undefined && is !== "crate" && is !== "wreck") return no(`Only containers and wrecks go into a cubicle. Throw the ${inWords(door.known, e.thing(who) as EngineThing)}, or let go of it below.`); return e.thing(who) === undefined ? null : e.stower(who) !== undefined ? no(noRoom(f)) : /* "Bring it to a ship, or to a bay." was all it said (2026-12-27) */ (e.thing(who)?.bag.length ?? 0) > 1 ? no("Several bundled together don't fit into one cubicle.") : has === undefined ? null : refusal(f, has.id, has.id); }
  // A thing or a ship that is pulled at itself and does not come (2026-12-26: a wreck that drifted was pulled, and nothing said why it stayed).
  if (who === to && a === undefined) {
    const has = s.arms.find((q) => q.on === who || q.also.includes(who)); if (has !== undefined) return refusal(f, has.id, has.id) ?? no("Its hand has had its act this turn.");
    const by = (verb: string): readonly string[] => can.flatMap(([v, hand = "", on]) => (v === verb && on === who ? [hand] : [])), free = by("grab"), full = by("move");
    return free.length > 0 ? no("Bring a hand to it.", free) : full.length > 0 ? no("No empty hand can take it. Bring a full one: it lets go of what it holds.", full) : no("No hand can take it now.");
  }
  /** The hands that can do what this one cannot: take hold of the thing, or do anything at all. */
  const anything = who === to || a === undefined, able = (...verbs: readonly string[]): readonly string[] => [...new Set(can.flatMap(([verb = "", by = "", on]) => ((verbs.includes(verb) || (anything && verb === "strike")) && (anything || on === to) && by !== who && by !== to ? [by] : [])))];
  // One that holds something can go over to it as well; first come those that hold nothing.
  const empty = able("grab"), others = [...new Set([...empty, ...able("move")])];
  // Two turns were planned on a throw of Cold Hands (2026-12-22).
  const load = a === undefined ? who : a.on, never = foe === undefined || load === null || isWound(load) || (foe.id === load) ? null : e.neverThrown(load);
  if (never !== null) return no(never.who === null ? `${called(never.hand)} can't throw what it holds.` : (whyNot(never.who) ?? `${tongue.name(never.who)} never lets that hand let go.`));
  // Somebody aboard who lets no hand near this (2026-12-27).
  if (a !== undefined && who !== to) { const by = e.keepsFrom(a, to), why = by === null ? undefined : whyNot(by); if (why !== undefined) return no(why); }
  if (a !== undefined) {
    const else_ = (why: string): Refusal => no(others.length > 0 ? `${why} Use another hand.` : can.some(([verb]) => verb !== "end" && verb !== "drop") ? why : `${why} End the turn.`, others);
    if (a.waits !== null) return else_("It does that next turn.");
    if (a.stuck !== null) return stuck(a.stuck, "it", a);
    if (to[0] === "r" && rules.hauls(f, a as unknown as Hand)) return no("Catch the ship first. Then this hand can drag it along your bays.");
    // By name: of two that lie over each other it must be plain which is meant (asked for so by the lead, 2026-12-22).
    const it = called(a);
    // A hand lets go too when another throws what both held: why it may do nothing more was not said (a player, 2026-12-28, of one in the Great Shoulder).
    if (a.limp) return else_(a.on === null && !a.acted ? `${it} let go this turn, and is done until the next.` : `${it} is done for this turn.`);
    if ((a.out ?? 0) > 0) return else_(`${it} is ${outFor(a as unknown as Hand)}.`);
    if (a.acted && a.on === null) return else_(`${it} has had its act this turn.`);
    if (a.on !== null) {
      if (a.on === to || a.also.includes(to)) return usedUp(s, a, to) ? no("Not again in this fight.") : null;
      // What it took this turn it throws from the next on: that is why, and not that it is full (asked for so by the lead, 2026-12-22: a player let the turn end and thought the throw was laid on).
      // Of a ship in its grip it is not the throw that is asked for: the hand is pulled alone, and wants to go over.
      if (foe !== undefined && e.foe(a.on) === undefined && flings(f, a.on)) return no("It can throw this next turn.");
      // Until it has acted it can go over to something else.
      if (a.acted) return else_(`${it} has had its act this turn.`);
      // Which hand holds what: "It holds something already." was read three times (asked for so by the lead, 2026-12-22).
      const load = a.on, foe_ = e.foe(load), hand_ = e.hand(load), name = foe_ !== undefined ? tongue.name(foe_.kind) : hand_ !== undefined ? partName(hand_) : "", holds = `${it} holds ${name !== "" ? (/^The /.test(name) || foeOf(f, a.on) !== undefined ? name : `the ${name}`) : isWound(a.on) ? "a wound" : ({ crate: "a container", wreck: "a wreck", shell: "a missile" } as Readonly<Record<string, string>>)[e.thing(a.on)?.kind ?? ""] ?? "something"} already.`;
      if (!may(f).includes(`drop:${who}`)) return others.length > 0 ? no(`${holds} Use ${empty.length > 0 ? "an empty" : "another"} hand.`, empty.length > 0 ? empty : others) : no(rules.arm(f, a as unknown as Hand)?.text ?? "This hand is full until its grip runs out.");
      // It could let go for this, and then it would not get it: what it holds is what keeps this one in reach.
      if (foe !== undefined) {
        const open = step(door.known, s, `drop:${who}`).state;
        if (!open.foes.some((x) => x.id === to)) return no("It breaks as soon as this hand lets go.");
        if (!barred(s, to).grab && barred(open, to).grab) return no(`Once this hand lets go of ${/^The /.test(name) ? name : `the ${name}`}, that one is out of reach.`, [load]);
      }
    }
    if (who === to) return null;
  }
  const taker = a === undefined ? e.hand(to) : undefined;
  if (taker !== undefined) {
    const takers = [...new Set(can.flatMap(([verb, by = "", on]) => (verb === "pass" && on === who ? [by] : [])))], why = taker.limp ? "That hand is done for this turn." : (taker.out ?? 0) > 0 ? `That hand is ${outFor(taker as unknown as Hand)}.` : taker.acted ? "That hand has had its act this turn." : taker.on !== null ? "That hand is full." : null;
    return taker.stuck !== null ? stuck(taker.stuck, "that hand", taker) : why === null ? null : no(takers.length > 0 ? `${why} Use an empty one.` : why, takers);
  }
  const by = a ?? s.arms.find((q) => q.on === who || q.also.includes(who));
  // Out of reach: until when, by name (asked for so by the lead, 2026-12-22).
  const away = by === undefined || foe === undefined ? null : rules.reach(f, foe as unknown as Foe);
  if (away !== null && foe !== undefined && (a !== undefined || barred(s, foe.id).hit)) return no(away.why, away.by === null ? [] : [away.by]);
  // A foe that will not have it, whether it speaks for itself or for another: in its own words.
  if (by !== undefined) for (const g of s.foes) {
    const k = e.kind(g), did: Did = { verb: a === undefined ? "throw" : "grab", hand: by.id, on: a === undefined ? who : to, at: a === undefined ? to : null };
    if (k.hooks.forbids?.(e, g, k.n, did) === true || (foe !== undefined && (a === undefined ? k.hooks.canHit?.(e, g, k.n, foe) : k.hooks.canGrab?.(e, g, k.n, foe, by)) === false)) return no(HAD[g.kind] ?? said(g));
  }
  // Another hand can shut a wound that this one cannot: "There is nothing to hold here." sent a player away from it (2026-12-22; the words were asked for so by the lead).
  if (a !== undefined && a.on === null) { const d = e.def(a); if (d.on.canGrab?.(e, a, d.n, "w0") === false) return foe !== undefined && barred(s, foe.id).hit ? no(HAD[foe.kind] ?? said(foe), others) : no("This hand holds nothing. It only hits.", others); }
  // One that gives orders, to a hand that takes none: it has had one, or it can still act by itself (2026-12-27).
  const told = a === undefined || makerOf(a.card) !== "court" ? undefined : e.hand(to);
  if (told !== undefined && told.out <= 0 && told.stuck === null) { if (told.memo["ordered"] === s.turn) return no("Not again this turn: that hand has had its order."); if (!told.acted && !rules.forHand(a as unknown as Hand)) return no("That hand can still act. It takes an order once it has acted."); }
  // "Pull it to a ship, a wound or a container." sent Squeeze Engine, brought to an empty hand, away to a ship, where it gives nothing (asked for so, 2026-12-23).
  if (a !== undefined && rules.forHand(a as unknown as Hand) && e.hand(to)?.on === null) return no("That hand is empty. Let it hold something first, then put this one on it.", s.arms.filter((q) => q.id !== who && q.on !== null).map((q) => q.id));
  if (a !== undefined && handOf(f, to) !== undefined) return no(rules.tosses(a as unknown as Hand) ? "It throws another hand, if that one is empty." : "Pull it to a ship, a wound or a container.");
  const flies = e.foe(who), under = e.thing(to);
  if (flies !== undefined && foe !== undefined) return !e.caught(flies) ? no("Catch it first. Then it can be thrown.") : flies.tame ? null : no(foeOf(rules.ends(f).state, flies.id) === undefined ? /* what to do next is said too (2026-12-26) */ (rules.ends(f).state.things.some((q) => q.kind === "wreck" && !f.things.some((x) => x.id === q.id) && rules.ends(f).state.arms.some((h) => h.on === q.id && handOf(f, h.id)?.on === flies.id)) ? "Caught this turn. It breaks as the turn ends, and next turn you can throw its wreck." : "Caught this turn, and gone as the turn ends.") : "Caught this turn. Hold on, and throw it next turn.");
  // A container that was only just taken, brought to a ship: three of nine let go of it there, and nothing came of it and nothing was said (2026-12-26).
  if (a === undefined && foe !== undefined && by !== undefined && e.thing(who) !== undefined && !can.some(([verb, id]) => verb === "throw" && id === who)) return no(flings(f, who) ? "Only just taken. It can be thrown next turn." : by.acted && !rules.ends(f).state.things.some((q) => q.id === who) ? /* what breaks, and why it is no throw: neither was said (a player, 2026-12-28) */ `Its hand has had its act this turn, and the ${rules.noun(thingOf(f, who)!)} breaks as the turn ends.` : by.acted ? "Its hand has had its act this turn." : "It can't be thrown now.");
  // Brought to nothing at all: to a rib ("r2"), or into the empty sky ("").
  if (to === "" || /^([rw]\d$|x)/.test(to)) {
    if (a !== undefined && usedUp(s, a, to)) return no("Not again in this fight.");
    const asks = a === undefined || to[0] !== "r" ? undefined : OF_BAYS[a.card], bay = Number(to[1]);
    if (a !== undefined && asks !== undefined && a.on === null) { if (e.front(bay) !== undefined) return no("Something stands in front of this bay already."); if (asks !== null) return no(fill(asks, e.def(a).n)); }
    if (a !== undefined) return no("There is nothing to hold here.");
    // Brought to a wound, it is the hand that was meant, and not the ship in it (2026-12-22).
    if (flies !== undefined && !e.caught(flies) && by !== undefined && to[0] === "w") return no(empty.length > 0 ? "That hand is busy with the ship. Use an empty one." : "That hand is busy with the ship, and no other is free.", empty);
    // On a Hostage Line it stands before a bay uncaught, as the words of that hand say: "Catch it first" denied them (2026-12-26).
    const stands = flies !== undefined && (flies.rib !== null || can.some(([verb, id]) => verb === "put" && id === who)); if (flies !== undefined && stands && to === "" && !e.caught(flies)) return no("Bring it to a bay. Once it is caught, it can be thrown.");
    if (flies !== undefined && !stands && !e.caught(flies)) return no("Catch it first. Then it can be thrown, or stand before a bay.");
    if (to === "") return no("Bring it to a ship, or to a bay.");
    // "It stands here already." was said of a rib where the Fourth Warden lets nothing stand, and cost 30 blood (2026-12-22): it is said only where the thing does stand, and otherwise whose words are in the way.
    const shot = to[0] === "x" ? /^x(.+)\.(\d+)$/.exec(to) : null, at = shot === null ? Number(to[1]) : (foeOf(f, shot[1])?.acts[Number(shot[2])]?.rib ?? null);
    if (at !== null && (e.thing(who) ?? flies)?.rib === at) return no("It stands here already.");
    const off = at === null ? null : e.keepsOff(who, at), hand = off === null ? undefined : e.hand(off), place = hand === undefined ? undefined : s.places[hand.at];
    if (off !== null) return no(hand === undefined ? `${tongue.name(off)} lets nothing stand here.` : `What ${place === undefined ? partName(hand) : tongue.name(place)} holds stands before no bay.`);
    return no("It can't stand before a bay.");
  }
  return null;
}

/** Whether a caught ship cannot be thrown yet, and can be in the next turn, if she still has it: the ring for a throw is missing, and nothing else said why (asked for so by the lead, 2026-12-22). */
const waits = (f: Fight, x: Foe): boolean => rules.caught(f, x) && f.foes.length > 1 && foeOf(rules.ends(f).state, x.id) !== undefined && flings(f, x.id);
/** The next turn is tried with decks that lie in other orders than hers: what comes out the same with each of them hangs on no card that she cannot know. A hand that takes two places leaves room for fewer: one of the orders has all of those on top, and one has them last. */
function decks(s: State): State[] {
  const e = new Engine(door.known, s), wide = (c: State["deck"][number]): number => e.def(c).places, order = (up: 1 | -1, of: State["deck"]): State["deck"] => of.slice().sort((a, b) => up * (wide(a) - wide(b)));
  // Those that are spent come round under them.
  const by = (up: 1 | -1): State => ({ ...s, dice: up + 7, deck: [...order(up, s.gone), ...order(up, s.deck)], gone: [] });
  return [by(1), by(-1), ...Array.from({ length: 16 }, (_, seed) => guess(door.known, s, seed + 1))];
}
const nexts = new WeakMap<Fight, Next | null>();
function begins(f: Fight): Next | null {
  if (f.over !== null || rules.ends(f).state.over !== null) return null;
  const all = decks(state(f)).map((s) => { const it = step(door.known, s, "end"), at = it.state as unknown as Fight, now = /* what is on a card is not what it takes: a hand in tow takes none */ new Engine(door.known, it.state), came = new Set((it.events as readonly Ev[]).flatMap((e) => (e.t === "draw" ? [e.arm] : []))); return { at, fewer: fewerIn(it.events as readonly Ev[], (by) => rules.took(at, by)), ask: door.ask(it.state), came: came.size, stay: it.state.arms.reduce((n, a) => n + (came.has(a.id) ? 0 : now.placesOf(a)), 0) }; });
  /** What every one of them says; null: they do not agree. */
  const sure = <T>(of: (q: (typeof all)[number]) => T): T | null => { const [one, ...more] = all.map(of); return one !== undefined && more.every((x) => x === one) ? one : null; };
  if (sure(({ at }) => at.over) !== null) return null;
  const free = f.foes.flatMap((x) => (rules.caught(f, x) && sure(({ at, ask: q }) => foeOf(at, x.id) !== undefined && !q.caught(x.id)) === true ? [[x.id, { grip: sure(({ ask: q }) => q.gripOn(x.id)), pull: sure(({ ask: q }) => (q.pull(x.id) >= 90 ? null : q.pull(x.id))) }] as const] : []));
  const grips = f.arms.flatMap((a) => { const g = a.on === null ? null : sure(({ at, ask: q }) => (handOf(at, a.id)?.on == null ? null : q.power(a.id))); return g === null ? [] : [[a.id, g] as const]; });
  const came = all.map((q) => q.came), to = new Set(f.arms.flatMap((a) => (a.waits == null ? [] : (foeOf(f, moveOf(a.waits)?.to)?.id ?? []))));
  const late = [...to].flatMap((id) => (sure(({ at }) => foeOf(at, id) !== undefined) !== true ? [] : [[id, { grip: sure(({ ask: q }) => q.gripOn(id)), pull: sure(({ ask: q }) => (q.pull(id) >= 90 ? null : q.pull(id))), hull: sure(({ at }) => foeOf(rules.ends(at).state, id)?.hull ?? 0) }] as const]));
  return { hands: [Math.min(...came), Math.max(...came)], fewer: sure((q) => q.fewer?.n ?? 0) === null ? null : all[0]!.fewer, stay: Math.max(...all.map((q) => q.stay)), full: sure(({ at }) => at.arms.every((a) => a.on !== null)) === true, free: new Map(free), grips: new Map(grips), late: new Map(late) };
}
/** What somebody aboard takes off a ship as the turn ends: 9 went from every ship at the end of a third turn, and only that person's own card said why (2026-12-22). */
function aboard(f: Fight, x: Foe): { readonly name: string; readonly n: number }[] {
  const by = new Map<string, number>();
  for (const e of rules.ends(f).events) if (e.t === "hurt" && e.id === x.id && e.by?.[0] === "q") by.set(e.by, (by.get(e.by) ?? 0) + (e.n ?? 0));
  return [...by].map(([who, n]) => ({ name: rules.took(f, who), n }));
}
const added = new WeakMap<Fight, Map<string, number>>();
/** By how much the words of a hand make the ship it holds lose more as the turn ends, against the same hand without them (asked for so by the lead, 2026-12-22: "3 more" was read as 3 for each hand). */
function adds(f: Fight, hand: Hand): number {
  if (f.over !== null || foeOf(f, hand.on) === undefined || hand.card === "palm") return 0;
  let known = added.get(f);
  if (known === undefined) added.set(f, (known = new Map()));
  let n = known.get(hand.id);
  if (n === undefined) {
    const lost = (it: Tried): number => it.events.reduce((k, e) => k + (e.t === "hurt" && e.id === hand.on ? (e.n ?? 0) : 0), 0), bare = { ...f, arms: f.arms.map((a) => (a.id === hand.id ? { ...a, card: "palm", way: null, learned: [] } : a)) };
    known.set(hand.id, (n = lost(rules.ends(f)) - lost(tried(forecast(door.known, state(bare), true)))));
  }
  return n;
}
/** Why a hand waits, of a ship that puts off what she does: one that had turned grey was pointed at, and gave no reason (asked for so, 2026-12-24). */
const putsOff = (kind: string): string | null => { const k = KINDS[kind], late = (k?.n as Record<string, number> | undefined)?.["late"]; return k?.on?.putsOff === undefined || late === undefined ? null : fill(`${tongue.name(kind)} puts off your first {late:word} grabs or throws of each turn.`, { late }); };
const putOffBy = (f: Fight): string => f.foes.flatMap((x) => putsOff(x.kind) ?? []).join(" ");
/** Whether her hold takes this from the hand that has it: into a free cubicle, for a container that comes out in its stead, or not at all. Null: no hand could bring it in now. */
const takenIn = (f: Fight, id: string): "free" | "swap" | "full" | null => {
  const key = may(f).find((k) => k.startsWith(`stow:${id}:`)), s = state(f); if (key !== undefined) return [...racksIn(s).values()].includes(Number(key.split(":")[2])) ? "swap" : "free";
  return thingOf(f, id)?.home === null && new Engine(door.known, s).stower(id) !== undefined ? "full" : null;
};
/** Whether a hand that takes this now can bring it in as well. */
const bringsHome = (f: Fight, hand: string, id: string): boolean => { const e = new Engine(door.known, state(f)), a = e.hand(hand), x = e.thing(id); return a !== undefined && x !== undefined && x.home === null && (x.kind === "wreck" || x.kind === "crate") && x.card === null && x.bag.length < 2 && e.bringsInto(a, id).length > 0; };
/** Why nothing goes in: every place has grown shut, or only a wreck changes places with what stands there. */
const noRoom = (f: Fight): string => ([...racksIn(state(f)).keys()].some((q) => thingOf(f, q)?.kind === "crate") ? "No cubicle is free." : /* asked for so, 2026-12-27 */ "No room: every place is an arm's.");
/** What can still be done with a container or a wreck, now, by what the fight allows (asked for so, 2026-12-24). */
const canBe = (f: Fight, id: string): string => {
  const all = may(f), of = (verb: string): boolean => all.some((key) => key.startsWith(`${verb}:${id}:`)), n = thingOf(f, id)?.n ?? 0, hit = open(f, rules), into = takenIn(f, id) === "swap" ? "stowed: then its hand comes out with a container" : "stowed in a free cubicle", takes = all.find((key) => key.startsWith("grab:") && key.endsWith(`:${id}`));
  // Of one that a hand has already: where it can stand, and what it takes there (asked for so, 2026-12-24).
  const stands = !of("put") ? "" : hit === null || !all.includes(`put:${id}:${hit.rib}`) ? "It can stand in front of a bay." : `In front of the bay that is hit it takes ${n >= hit.n ? "all" : n} of the ${hit.n}.`;
  if (stands !== "") return [stands, of("throw") ? `It can be thrown${of("stow") ? `, or ${into}` : ""}.` : of("stow") ? `It can be ${into}.` : ""].filter((q) => q !== "").join(" ");
  return of("throw") ? `It can be thrown${of("stow") ? `, or ${into}` : ""}.` : of("stow") ? `It can be ${into}.` : takes === undefined ? "" : bringsHome(f, takes.split(":")[1]!, id) ? "A hand can take it, and stow it at once." : "A hand can take it.";
};
/** What a wreck is for after the fight: one could throw it, stand it before a bay and stow it, and no word said why one would stow it (a player, 2026-12-28). The last battle brings nothing home. */
const brings = (f: Fight, x: { readonly kind: string }): string => (x.kind === "wreck" && state(f).battle === undefined ? "Held or stowed as the fight ends, it gives you a part, blood or a container." : "");
/** What a hand that waits will do with this, or has it for (asked for so, 2026-12-24). */
function awaited(f: Fight, id: string): string {
  const m = f.arms.flatMap((a) => (a.waits == null ? [] : (moveOf(a.waits) ?? []))).find((q) => q.who === id || (q.to === id && thingOf(f, id) !== undefined));
  return m === undefined ? "" : `${m.who === id ? "It is thrown next turn." : "A hand takes it next turn."} ${putOffBy(f)}`.trim();
}
/** A hand by name in the middle of a sentence. */
const named = (a: Hand): string => { const name = partName(a as unknown as Arm); return /^The /.test(name) ? name : `the ${name}`; };
export const rules: Rules = {
  doings: (f, key, events) => doings(door.known, state(f), key, events), begun: (f) => begun(door.known, state(f)),
  tries(f, key) { const it = step(door.known, state(f), key); return tried({ ...it, state: hidden(state(f), it.state) }); },
  can: (f, key) => can(door.known, state(f), key),
  takesBack(since, hand) {
    const r = door.without(since as unknown as Since<State>, hand), did = since.acts.findLast((key) => doerOf(key) === hand); if (r === null || did === undefined) return null;
    const without = tried({ state: r.state, events: [] }).state; return { state: without, keys: may(without), did, goes: [...new Set(r.goes.flatMap((key) => doerOf(key) ?? []))], names: r.names };
  },
  ends(f) { let it = ended.get(f); if (it === undefined) ended.set(f, (it = tried(forecast(door.known, state(f), true)))); return it; },
  power: (f, a, on) => ask(f).power(a.id, on),
  gripOn: (f, id) => ask(f).gripOn(id),
  // A foe that nothing holds says so with a pull no hands can reach.
  pull: (f, x) => { const p = ask(f).pull(x.id); return p >= NEVER ? null : p; },
  tows: (f) => {
    const { arms, foes } = state(f), all = new Map<string, { from: string; to: string }>();
    for (const a of arms) if ([a, ...a.learned].some((l) => l.card === "convoyLine") && foes.some((g) => g.id === a.on)) {
      const most = ask(f).pull(a.on as string);
      for (const g of foes) if (g.id !== a.on && g.pull < NEVER && (g.pull > most || Number(g.memo["towed"] ?? 0) > 0)) all.set(g.id, { from: a.on as string, to: g.id });
    }
    return [...all.values()];
  },
  ties: (f) => state(f).arms.flatMap((a) => {
    const ship = state(f).foes.find((g) => heldBy(a).includes(g.id))?.id, to = ship === undefined || ![a, ...a.learned].some((l) => l.card === "inTow") ? undefined : ask(f).bays(a.id).map((rib) => ask(f).front(rib)).find((id) => id !== null);
    return ship === undefined || to == null ? [] : [{ hand: a.id, ship, to }];
  }),
  guarded: (f, x) => ask(f).pull(x.id) >= GUARDED,
  caught: (f, x) => ask(f).caught(x.id),
  reach(f, foe) {
    let known = reached.get(f);
    if (known === undefined) reached.set(f, (known = new Map()));
    if (!known.has(foe.id)) known.set(foe.id, reach(f, foe.id));
    return known.get(foe.id) ?? null;
  },
  aims(f, foe, a) {
    if (a.rib === undefined || (a.t !== "shot" && a.t !== "lob") || (a.in ?? 0) > 0) return a.rib;
    let known = drawn.get(f);
    if (known === undefined) drawn.set(f, (known = new Map()));
    const i = foe.acts.indexOf(a), key = `${foe.id} ${i} ${a.rib}`;
    if (!known.has(key)) {
      // What a shot before it breaks may be the thing it was drawn to: the end of the turn knows, for each shot.
      const told = f.over !== null ? undefined : rules.ends(f).events.find((q) => (q.t === "aim" || q.t === "unknown") && q.by === foe.id && q.at === i);
      const e = new Engine(door.known, state(f)), x = e.foe(foe.id);
      known.set(key, told !== undefined ? (told.rib ?? null) : x === undefined || a.rib === null ? a.rib : e.aimedAt(a.rib, x));
    }
    return known.get(key);
  },
  goesOn: (f, foe) => /even caught|caught or not/i.test(lineIn(f, foe)),
  front: (f, rib) => ask(f).front(rib),
  keeps: (f) => ask(f).keeps(),
  kept: (f) => new Map(f.things.flatMap((x) => { const by = x.memo?.["whose"]; return typeof by === "string" && x.memo?.["pays"] === 0 ? [[x.id, by] as const] : []; })),
  paid(f) {
    let it = payment.get(f);
    if (it === undefined) {
      const end = rules.ends(f).state;
      if (end.over === null) { const e = new Engine(door.known, copy({ ...state(end), foes: [] })); e.peek = true; e.win(); it = e.s as unknown as Fight; } else it = end;
      payment.set(f, it);
    }
    return it;
  },
  pays(f, id) { const s = state(f), it = door.result({ ...s, things: s.things.filter((x) => x.id === id) }); return /* containers of hers that are tied to a wreck are told as those */ s.things.some((x) => x.id === id && x.kind === "wreck") ? it.wrecks.length : it.containers; },
  // Two parts of her first body have a hand painted for themselves; the others are drawn by what they look like.
  looks: (a) => ({ looks: a.card === "seam" || a.card === "sling" ? a.card : (CARDS[a.card]?.looks ?? "plain"), metal: PARTS[a.card]?.family === "taken" || (a as unknown as Arm).way === "metal" }),
  name: (a) => partName(a as unknown as Arm),
  plus: (a) => plusOf(a as unknown as Arm),
  fresh: (a) => faceOf(a)?.grip ?? 3,
  places: (a) => faceOf(a)?.places ?? 1,
  grown: (a) => { const { card, way } = a as unknown as Arm; return way === null ? null : (tongue.card(card, way).called ?? null); },
  changes: (f, a) => may(f).some((key) => { const [verb, by, to = ""] = key.split(":"); return verb === "move" && by === a.id && handOf(f, to) === undefined; }),
  relieves: (f, a) => new Engine(door.known, state(f)).relieves(a as unknown as Arm),
  orders: (f, a, b) => makerOf((a as unknown as Arm).card) === "court" && can(door.known, state(f), `grab:${a.id}:${b.id}`) && orders(new Engine(door.known, state(f)), a, b.id) !== undefined,
  word: (a) => PARTS[(a as unknown as Arm).card]?.trait?.name ?? null,
  // The Override hung on the last ship, and nothing came of it and no word said so (found 2026-12-27). Which these are was found by trying every part beside a Palm of the same grip, on every kind of thing, for three turns.
  idle(f, id, to) {
    const a = f.arms.find((q) => q.id === id) as unknown as (Hand & { readonly way: string | null }) | undefined, foe = foeOf(f, to); if (a === undefined || to === null) return null;
    if (foe === undefined) return FOR_SHIPS.has(a.card) && (isWound(to) || (thingOf(f, to) !== undefined && !(a.card === "captainsChair" && has(a.way, "metal")))) ? "ships" : null;
    if (rules.pull(f, foe) !== null || foe.kind === "cable") return null;
    return a.card === "coatHooks" ? "hook" : a.card === "hug" && !has(a.way, "metal") ? "choke" : ["gullet", "keelhaul", "convoyLine"].includes(a.card) || (a.card === "holdStill" && !has(a.way, "metal")) || (a.card === "captainsChair" && !has(a.way, "own") && /* the Absolute: its open shutters strike it */ foe.kind !== "everythingInItsPlace") ? "caught" : null;
  },
  flails(f, id, to) {
    const a = handOf(f, id); if (a?.card !== "somebodysAnchor" || handOf(f, a.on) === undefined || foeOf(f, to) === undefined) return null;
    let on = a.on; for (let i = 0; i < 60 && handOf(f, on) !== undefined; i++) on = handOf(f, on)!.on; if (on === to) return "held";
    return (new Engine(door.known, state(f)).hand(id)?.turns ?? 1) < 1 ? "next" : null;
  },
  crown: (kind) => KINDS[kind]?.storms !== undefined,
  strikesFirst(f) {
    const many = Math.floor((f.battle?.stormed ?? 0) / PER), ship = f.foes.find((x) => KINDS[x.kind]?.storms !== undefined); if (many === 0 || f.turn !== 1 || ship === undefined) return [];
    const all = (KINDS[ship.kind]!.storms === "itself" ? [ship] : f.foes.filter((x) => x.memo?.["blood"] !== undefined)).map((x) => ({ id: x.id, n: stormOf(x.max), left: x.hull, max: x.max })).filter((x) => x.left + many * x.n <= x.max);
    return all.length === 0 ? [] : Array.from({ length: many }, (_, i): Ev[] => [{ t: "storm", id: ship.id, to: all.map((x) => x.id) as unknown as string, n: all.reduce((n, x) => n + x.n, 0) }, ...all.map((x) => ({ t: "hurt", id: x.id, n: x.n, by: "storm", left: x.left + (many - 1 - i) * x.n }))]).flat();
  },
  // "Adds nothing" stood at a hand that would not have tired any more, and sent whoever had Oksana aboard away from what she is for (2026-12-27).
  lends(before, then, id) {
    const [a, b] = [before, then].map((f) => new Engine(door.known, state(f))) as [Engine, Engine], held = handOf(then, id), was = handOf(before, id); if (held === undefined || was === undefined || then.over !== null) return "";
    let at = held.on; for (let i = 0; i < 40 && handOf(then, at) !== undefined; i++) at = handOf(then, at)!.on;
    const more = foeOf(then, at) === undefined || foeOf(before, at) === undefined ? 0 : rules.gripOn(then, at!) - rules.gripOn(before, at!); if (more > 0) return `+${more} grip`;
    const [x, y] = [a.hand(id), b.hand(id)]; if (x !== undefined && y !== undefined && b.placesOf(y) < a.placesOf(x)) return b.placesOf(y) === 0 ? "Takes no place" : "Takes less place";
    const [p, q] = [before, then].map((f) => handOf(rules.ends(f).state, id)); return q !== undefined && (p === undefined || (q.on === held.on && (p.on !== was.on || q.grip > p.grip))) ? "Stops tiring" : "";
  },
  forHand: (a) => { const { card, way } = a as unknown as Arm, it = PARTS[card]; return it?.gives === "hand" && !(way === "both" ? [it.own, it.metal] : way === null ? [] : [it[way]]).some((w) => w?.gives === "anywhere"); },
  hauls: (f, hand) => { const e = new Engine(door.known, state(f)), a = e.hand(hand.id), foe = e.foe(a?.on ?? null); return a !== undefined && foe !== undefined && e.def(a).on.hauls !== undefined && !e.caught(foe); },
  tosses: (a) => { const { card, way } = a as unknown as Arm, kit = door.known.parts.get(card); return kit !== undefined && kit[way ?? "base"].on.tosses !== undefined; },
  arm(f, a) {
    const kind = state(f).places[(a as unknown as Arm).at], it = kind === undefined ? undefined : (ARMS as Readonly<Record<string, { readonly looks: string; readonly fight?: { readonly text: string; readonly n: object } }>>)[kind];
    return kind === undefined || it?.fight === undefined ? null : { kind, name: tongue.name(kind), text: fill(it.fight.text, it.fight.n as Record<string, number>) };
  },
  slot: (a) => { const { card, way } = a as unknown as Arm; return `part/${card}${way === null ? "" : way === "metal" ? "-metal" : "-own"}`; },
  took(f, by) {
    const a = handOf(f, by); if (a !== undefined) return partName(a as unknown as Arm);
    const id = by[0] === "q" ? by.slice(1) : by.startsWith("place") ? state(f).places[Number(by.slice(5))] : foeOf(f, by)?.kind;
    return id === undefined ? "" : tongue.name(id);
  },
  who: (kind) => tongue.name(kind),
  noun: (x) => inWords(door.known, x as EngineThing),
  notice(f, foe, end) {
    let texts = noticed.get(foe);
    if (texts === undefined) noticed.set(foe, (texts = new Map()));
    const caught = ask(f).caught(foe.id), said = foe.acts.flatMap((a) => {
      const ringed = a.id !== undefined && foeOf(f, a.id) === undefined || (a.t === "lift" && end?.events.some((e) => e.t === "seize" && e.by === foe.id) === true);
      if (SHOWN.has(a.t) || ringed || end === null || (a.in ?? 0) > 0 || !does(foe, a, end, ask(f).caught)) return [];
      let text = texts.get(a);
      if (text === undefined) texts.set(a, (text = actOf(f, foe, a, a.t === "call" && !caught).split(/(?<=[.!?])\s+/)[0] ?? ""));
      return text === "" ? [] : [text];
    });
    // The same thing done twice is said once: Curfew's sign was as tall as a ship and lay on the next one (the lead, 2026-12-23).
    const often = [...new Set(said)].map((text) => { const n = said.filter((q) => q === text).length; return n === 1 ? text : `${n === 2 ? "Twice" : `${n} times`}: ${text.charAt(0).toLowerCase()}${text.slice(1)}`; });
    return often.length === 0 ? null : often.join(" ");
  },
  signs(f, foe, end) {
    const caught = ask(f).caught(foe.id), icons: Sign[] = [...(PARTS_OF[foe.kind]?.(foe, lineIn(f, foe), caught) ?? []), ...hardens(f, foe), ...struck(foe, end), ...spared(f, foe), ...boarded(f, foe)], words: string[] = [];
    for (const a of foe.acts) {
      // What Talok is ready for is written out beside him (`swarm.tsx`), and no sign on his ship says it again: nobody read the crossed-out one (2026-12-27).
      if (SHOWN.has(a.t) || (foe.kind === "talok" && a.t in BATTLE.means) || (foe.kind === "talok" && a.t === "past") || end === null || (a.in ?? 0) > 0 || !does(foe, a, end, ask(f).caught)) continue;
      const text = actOf(f, foe, a, a.t === "call" && !caught), icon = ICON_OF[a.t]; if (text === "") continue;
      if (icon === undefined) { words.push(text); continue; }
      const of = (a as { readonly of?: string }).of, twin = icons.findIndex((q) => q.icon === icon && q.of === of), it: Sign = { icon, says: text, ...(a.n === undefined ? {} : { n: a.n }), ...(of === undefined ? {} : { of }), ...TOLD[a.t]?.(f, foe, a, end) }, { says } = it;
      // The same thing done twice is one icon and how often.
      if (twin >= 0) { const q = icons[twin] as Sign; icons[twin] = { ...q, n: typeof it.n === "string" ? `${it.n} ×${1 + (Number(/×(\d+)$/.exec(String(q.n))?.[1] ?? 1))}` : Number(q.n ?? 1) + Number(it.n ?? 1) }; continue; }
      icons.push(it);
      if (a.t === "leave" && foe.has?.some((q) => q.kind === "crate") === true) icons.push({ icon: "box", says, ...(foe.has.length > 1 ? { n: foe.has.length } : {}) });
    }
    icons.push(...comesNext(f, foe));
    // What it took is hers again once it is broken for good.
    icons.push(...rules.owes(Number(foe.memo?.["blood"] ?? 0)));
    return { icons, words: words.length === 0 ? null : [...new Set(words)].join(" ") };
  },
  returns(f, id) {
    const it = (f.comes ?? []).find((q) => q.again === id);
    return it === undefined ? null : { icon: "comes", of: it.kind, dots: it.in, apart: true, says: `It breaks, and is back whole ${inTurns(Math.max(1, it.in))}.` };
  },
  gets: getsIn,
  blunt(f, foe, a) {
    if (a === undefined) return KINDS[foe.kind]?.blunt ?? false;
    // It is asked in every frame.
    let is = blunts.get(a); if (is === undefined) blunts.set(a, (is = new Engine(door.known, state(f)).blunt(foe as never, a))); return is;
  },
  bruises(f, rib, x, by) {
    // It is asked in every frame, for every bay that is struck.
    let all = bruised.get(f); if (all === undefined) bruised.set(f, (all = new Map())); const key = `${rib} ${x} ${by}`; let is = all.get(key);
    if (is === undefined) { const it = bruise(door.known, state(f), rib, x, by); all.set(key, (is = it === null ? null : { n: it.n, hand: tongue.name(it.hand.card) })); } return is;
  },
  weakest: (f) => foeOf(f, ask(f).weakest()),
  overNext(f, foe) {
    // Of one that strikes several bays the sign at the ship says enough, and one that will be held strikes none.
    const { state: then } = rules.ends(f), x = foeOf(then, foe.id); if (x === undefined || then.over !== null || rules.caught(then, x)) return null;
    const blows = (ahead(f, foe.id) ?? []).filter((a) => a.t === "shot" && !((a.in ?? 0) > 0)), [one] = blows;
    return blows.length !== 1 || one?.rib == null || one.n === undefined || one.n <= 0 ? null : { rib: one.rib, n: one.n, blunt: rules.blunt(f, foe, one) };
  },
  ready(f, slot) {
    // It is asked in every frame.
    let all = readied.get(f); if (all === undefined) readied.set(f, (all = new Map((state(f).comes ?? []).map((x) => { const a = comesWith(door.known, state(f), x); return [x.slot, a === null ? null : { n: a.n ?? 0, times: a.times, blunt: a.blunt ?? KINDS[x.kind]?.blunt ?? false, says: ask(f).tell(lateAs(x.slot)).now ?? "" }]; }))));
    return all.get(slot) ?? null;
  },
  pieces: (f, foe) => { const k = kindIn(door.known, state(f), foe.kind, foe.memo?.["blood"]); return k === undefined ? null : piecesOf(k, { ...foe, lost: foe.lost ?? 0 }); },
  haulers: (kind) => { const k = KINDS[kind], n = (k?.n as Record<string, number> | undefined)?.["hands"]; return k?.bars === 1 && n !== undefined ? n : null; },
  glass(f, foe) {
    const s = state(f), fall = (kindIn(door.known, s, foe.kind, foe.memo?.["blood"])?.n as Record<string, number> | undefined)?.["fall"] ?? 0; if (fall === 0 || !lastOfRow(foe.hull)) return null;
    const n = glassOn({ s }, { weak: s.foes.find((x) => x.id === foe.id)?.weak ?? 0 }, fall); return { icon: "edge", n, dots: 1, says: `When this plate breaks, its row falls on every bay next turn: ${n} each, caught or not.` };
  },
  means(f, foe, icon, a) {
    const own = (): string => lineIn(f, foe).split(/(?<=[.!?])\s+/)[0] ?? "";
    switch (icon) {
      case "catch": { const grip = rules.gripOn(f, foe.id); return `Grip ${rules.pull(f, foe) ?? ""} catches it.${grip > 0 ? ` Your hands have ${grip} on it.` : ""}`; }
      case "caught": { const goes = foe.acts.filter((q) => q.always).map((q) => actOf(f, foe, q)).filter((q) => q !== ""); return goes.length === 0 ? "Caught. It does nothing while you hold it." : `Caught. It still does this: ${goes.join(" ")}`; }
      case "never": { if (rules.guarded(f, foe)) return "Can't be caught until Appeal is."; const away = rules.reach(f, foe); if (away !== null) return away.why; const why = own(); return /^Can't be caught/.test(why) ? why : `Can't be caught. ${why}`; }
      case "hands": return fill("It takes {hands:word} hands at once to haul it away, whatever their grip.", { hands: rules.haulers(foe.kind) ?? 0 });
      case "far": return rules.reach(f, foe)?.why ?? "Out of reach.";
      case "burn": { const it = foe.acts.find((q) => q.t === "graze"); return `Burns you for ${it?.n ?? 0} as the turn ends${it?.always === true && rules.pull(f, foe) !== null ? ", even caught" : ""}.`; }
      case "blow": return a === undefined ? "" : /* all of Sentence comes down at once: its number is that of all bays */ foe.acts.some((q) => q.t === "falls") ? fallen(foe.acts.filter((q) => q.t === "shot"), rules.blunt(f, foe, a), softBy(door.known, state(f))) : a.t === "load" ? `Strikes for ${a.n ?? 0} ${inTurns(Math.max(1, a.in ?? 1))}. ${getsIn(rules.blunt(f, foe, a), softBy(door.known, state(f)))}` : ((all, bays = new Set(all).size) => (bays > 1 ? rained(a.n ?? 0, bays, rules.blunt(f, foe, a), a.t === "lob" ? foe.kind : undefined, all.length, softBy(door.known, state(f)), lands(f, foe, a)) : actOf(f, foe, a)))(a.t === "shot" || a.t === "lob" ? foe.acts.flatMap((q) => (q.t === a.t && q.n === a.n && (q.in ?? 0) <= 0 && rules.blunt(f, foe, q) === rules.blunt(f, foe, a) ? (rules.aims(f, foe, q) ?? []) : [])) : []);
      default: { const other: never = icon; return other; }
    }
  },
  owes: (blood) => (blood === 0 ? [] : [{ icon: "gives", n: repays(blood), color: OWED, says: `It took ${blood} blood from you in this run. You get ${repays(blood)} back when it breaks.` }]),
  short: (a) => { const { card, way } = a as unknown as Arm; return shortOf(card, way); },
  // Hulls go from 13 to 265: the root keeps the small ones apart and the large ones on the page.
  bulk: (kind) => KINDS[kind]?.tally === true ? 1.9 : Math.max(0.7, Math.min(1.9, 0.35 + 0.112 * Math.sqrt(KINDS[kind]?.hull ?? 30))),
  tell(f, id) {
    if (id === "city") return { title: "Viviston", words: `From turn ${RULES.dark} on, each turn a fight goes on puts out one of its lights.`, now: f.turn >= RULES.dark - 1 ? `One goes out as ${f.turn >= RULES.dark ? "this" : "the next"} turn ends, unless the fight is won by then.` : "" };
    if (lateSlot(id) !== null) return ask(f).tell(id);
    const lie = id === "d" ? state(f).deck : id === "o" ? state(f).gone : null;
    if (lie === null) {
      const it = ask(f).tell(id), will = foretell(f, id, rules.ends(f), { took: (by) => rules.took(f, by), left: (x) => rules.pieces(f, x)?.left ?? null, adds: (x) => [...f.arms.flatMap((a) => { const n = a.on === x.id ? adds(f, a) : 0; return n > 0 ? [{ name: named(a), n }] : []; }), ...aboard(f, x)], caught: (x) => rules.caught(f, x), goesOn: (x) => rules.goesOn(f, x), act: (x, a) => actOf(f, x, a), blunt: (x, a) => rules.blunt(f, x, a), rain: (n, bays, blunt, flies, blows, stays) => rained(n, bays, blunt, flies, blows, softBy(door.known, state(f)), stays), stays: (x, a) => lands(f, x, a), who: (kind) => tongue.name(kind), grip: (a) => rules.next(f)?.grips.get(a.id) ?? null }), hand = handOf(f, id), sits = hand === undefined ? null : rules.arm(f, hand), thing = thingOf(f, id);
      const foe = foeOf(f, id.startsWith("x") ? id.slice(1).split(".")[0] : id), pull = foe === undefined ? null : rules.pull(f, foe);
      if (isWound(id)) return { title: it.title, words: "", now: will };
      if (foe !== undefined) return once({ title: it.title, words: [/* whom it waits for is said by name under that */ rules.reach(f, foe) === null ? it.words : it.words.replace(/Out of reach until [^.]*\.\s*/, ""), pull === null ? "" : `Grip ${pull} catches it.`].filter((q) => q !== "").join(" "), now: [rules.reach(f, foe)?.why ?? "", will, id === foe.id && waits(f, foe) ? "It can be thrown from the next turn on." : "", awaited(f, foe.id), /* what the sign on it says, for a phone has no other place for it */ ...(id !== foe.id ? [] : (rules.battle(f)?.shades ?? []).flatMap((x) => (x.id === id ? [BATTLE.shades(x.n)] : [])))].filter((q) => q !== "").join(" "), ...((next) => (next === "" ? {} : { next: `Next turn: ${next}` }))(it.next ?? plans(door.known, state(f), foe as never, ahead(f, foe.id) ?? [])) });
      if (hand !== undefined) return { title: `${[it.title, rules.grown(hand) ?? ""].filter((q) => q !== "").join(", ")}, grip ${rules.power(f, hand)}`, words: [it.words, sits === null ? "" : `In ${sits.name}: ${sits.text}`].filter((q) => q !== "").join(" "), now: [it.now ?? "", fedIn(f, hand), hand.stuck != null ? `${tongue.name(foeOf(f, hand.stuck)?.kind ?? "")} has ${(hand.out ?? 0) > 0 ? `shut it in: ${outFor(hand)}` : "it fast"}.` : hand.limp ? "Done for this turn." : (hand.out ?? 0) > 0 ? `It is ${outFor(hand)}.` : hand.waits != null ? `${nextTurn(moveOf(hand.waits) as Move)}. ${putOffBy(f)}`.trim() : hand.acted && hand.on === null ? (stowedIn(hand) === null ? "It has had its act." : "It has had its act. It stays, and can act again next turn.") : /* it was taken for one that is done (asked for so, 2026-12-24) */ hand.on === null && typeof (hand as unknown as Arm).memo["stowed"] === "number" ? "It can act again. It stayed after stowing, so no new hand came for it." : "", will, adds(f, hand) > 0 ? `It adds ${adds(f, hand)} to what all hands on it do together, once.` : ""].filter((q) => q !== "").join(" ") };
      const full = thing !== undefined && takenIn(f, id) === "full" ? noRoom(f) : "";
      return thing === undefined ? it : { title: it.title, words: [it.words, brings(f, thing)].filter((q) => q !== "").join(" "), now: [it.now ?? "", awaited(f, id), will, full, canBe(f, id)].filter((q) => q !== "").join(" ") };
    }
    const names = new Map<string, number>();
    for (const c of lie) names.set(partName(c), (names.get(partName(c)) ?? 0) + 1);
    // "3 or 4 new hands next turn": two testers asked why "or" (2026-12-22).
    const e = new Engine(door.known, state(f)), wide = [...new Set([...state(f).deck, ...state(f).gone].filter((c) => e.def(c).places > 1).map(partName))].sort(), [least, most] = id === "d" ? (rules.next(f)?.hands ?? [0, 0]) : [0, 0];
    const why = least === most || wide.length === 0 ? "" : `. ${wide.length > 1 ? `${wide.slice(0, -1).join(", ")} and ${wide.at(-1)} take two places each` : `${wide[0]} takes two places`}, so fewer hands may come.`;
    return { title: id === "d" ? `${lie.length} still to come` : `${lie.length} spent`, words: `${[...names].sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, n]) => (n > 1 ? `${name} ×${n}` : name)).join(", ")}${why}` };
  },
  refuses(f, who, to) {
    // It is asked in every frame of a drag, and reads all that can be done.
    let had = refused.get(f);
    if (had === undefined) refused.set(f, (had = new Map()));
    const key = `${who}>${to}`;
    if (!had.has(key)) had.set(key, refusal(f, who, to));
    return had.get(key) ?? null;
  },
  best(f, keys) {
    const worth = (s: Fight): number => door.value(state(s.over === null ? rules.ends(s).state : s));
    let top = -Infinity, best: string | null = null;
    for (const key of keys) if (key !== "end" && !key.startsWith("drop:")) { const v = worth(rules.tries(f, key).state); if (v > top) { top = v; best = key; } }
    return best;
  },
  next(f) { let it = nexts.get(f); if (it === undefined) nexts.set(f, (it = begins(f))); return it; },
  keepsOff(f) {
    const { rib, turns } = PEOPLE.claire.fight.n, left = turns - f.turn + 1;
    return left > 0 && state(f).people.some((p) => p.id === "claire") ? { who: "claire", rib, turns: left, says: `No blow lands where Claire stands, for ${left === 1 ? "this turn" : left === 2 ? "this turn and the next" : `this turn and ${left - 1} more`}.` } : null;
  },
  // Asked for so by the lead, 2026-12-23: Sunny's bet, and how often Ifeoma still answers, stand where the player decides.
  stands(f) {
    const s = state(f), says: { says: string; lost: boolean }[] = [];
    if (s.people.some((p) => p.id === "ifeoma")) {
      const left = PEOPLE.ifeoma.fight.n.quiet + new Engine(door.known, s).holders("qifeoma").length - Number(s.notes["ifeoma.had"] ?? 0);
      says.push(left > 0 ? { says: `Ifeoma: ${left} quiet ${left === 1 ? "turn" : "turns"} left`, lost: false } : { says: "Ifeoma: no quiet turns left", lost: true });
    }
    if (s.people.some((p) => p.id === "sunny")) {
      const { by, late } = PEOPLE.sunny.fight.n;
      says.push(f.turn <= by ? { says: `Sunny's bet: win by turn ${by}`, lost: false } : { says: `Bet lost. Sunny takes a container${f.turn <= late ? ` if you don't win by turn ${late}` : ""}`, lost: true });
    }
    return says;
  },
  cargo: book.numbers.start.containers,
  relights: book.numbers.relights,
  dark: RULES.dark, crates: { n: RULES.crate }, racks: (f) => racksIn(state(f)), free: (f) => free(state(f)), seats: (f, id) => seated(f, id), bays: (f, hand) => ask(f).bays(hand), stows: (f) => may(f).filter((key) => key.startsWith("stow:")),
  battle(f) {
    const it = ask(f).battle(); if (it === null) return null;
    // A turn that ends the battle otherwise changes no light.
    const was = f.lights ?? 0, end = rules.ends(f).events.find((e) => e.t === "lights") as { readonly grows: number; readonly left: number; readonly by: readonly { readonly id: string; readonly n: number }[] } | undefined;
    /* whom this turn breaks puts none out any more: the sign for it stood on a shutter that said "3, broken" (a player, 2026-12-28) */ return { ...it, shades: end?.by ?? [], lights: { was, left: end?.left ?? was, grows: end?.grows ?? 0, by: (end?.by ?? []).toSorted((a, b) => b.n - a.n).map(({ id, n }) => ({ name: tongue.name(f.foes.find((q) => q.id === id)?.kind ?? ""), n })) } };
  },
  readies(f) {
    const foe = f.foes.find((q) => q.kind === "talok"), now = foe?.memo?.["ready"]; if (foe === undefined || now === undefined) return null;
    const { what } = mostOf(habitOf(state(f).did)); return { id: foe.id, says: actOf(f, foe, { t: String(now), always: true, sign: true }).replace(/^[^:]*: (.)/, (_, c: string) => c.toUpperCase()), now: now as keyof Habit, next: what === "" ? null : what, times: foe.acts.some((a) => a.t === "past") ? (KINDS["talok"]?.n["twice"] as number) : 1 };
  },
  dims: (f) => rules.ends(f).events.some((e) => e.t === "dark"),
  behind: (f) => { const s = state(f); return Math.max(0, door.result(s).containers - cubiclesIn(s).length); },
  takes(f) { const at = rules.paid(f); return rules.keeps(at).some((id) => { const x = thingOf(at, id); return x?.kind === "wreck" || (x !== undefined && x.home === null); }); },
  over(f) {
    const end = f.over === null ? rules.ends(f).state.over : null;
    if (end === "lost") return "lost";
    if (end === null || f.foes.some((x) => KINDS[x.kind]?.meek !== true)) return null;
    const { act, rank, follows } = state(f);
    return act === 3 && rank === "boss" ? (follows === true ? "next" : "in") : "take";
  },
};

// What an end of the turn does, worked out before its press on a copy of the fight: the door, its price, the hits after it,
// the bars that are left and the dares it judges. The page draws it under its ends (client/turn.tsx), and both the page and
// the text game say it in the words of end-words.ts. What is shown is what happens. Reads the fight; changes nothing.

import type { Game, GameState, MechEvent } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, endTurnPlan, forecastTurn, planOf, runTurnEnd, step } from "../../../../packages/core/src/index.ts";
import type { CageState, DoorPayload } from "../types.ts";
import { CAGE, DARE } from "../types.ts";
import { outIn, signIn } from "./foes/forecast.ts";
import type { DoorsDo } from "./gate.ts";
import { doorsAhead } from "./gate.ts";
import { FILMED } from "./ops/show.ts";
import { HEALS_AT_DOOR } from "./plain.ts";
import type { CageView } from "./words.ts";

/** The cage's own state in a fight, or null off one. */
function cageStateOf(state: GameState): CageState | null {
  const s = state.screen;
  return s.screen === "encounter" ? ((s.enc.mech?.[CAGE] as unknown as CageState | null | undefined) ?? null) : null;
}

/** A module's events of a plan, by module and event, each its number. */
const said = (mech: readonly MechEvent[], by: string, ev: string): number[] => mech.flatMap((m) => (m.by === by && m.ev === ev ? [m.n] : []));

/** What an end needs of what a player is shown of a thing: that it makes no move on its own turn (SCP-173), and how many bars the move it shows cuts. */
export type MoveShown = { readonly uid: number; readonly idle: boolean; readonly cuts: number };

/**
 * What one end of the turn the game offers now does (cage `endTurn.menu`: `press` always in a fight turn, `hold` only while the
 * cage is short and holding would not end the run), as the press would play it. Read from core's `endTurnPlan(game,
 * state, payload)` and its `mech` events and the cage's `DoorForecast`. What is shown
 * is what happens: the frames runner and `screen.truth` hold every number here to the step.
 */
export type TurnEnd = {
  readonly payload: DoorPayload;
  /** What the door does: nothing (the cage is empty), shuts (the bars hold, or he holds it), or bursts. `holds`: only what stays in the cage is in there (`stays`), and it is kept in. `open`: the bars hold and Foot in the Door keeps the door open, so what is in the cage waits there (2026-12-24). */
  readonly does: "none" | "shut" | "burst" | "holds" | "open";
  /** The Fright a cage that bursts at this end gives everything (Stampede, 2026-12-24); absent with none. */
  readonly tramples?: number;
  /** The Fright the door this end shuts gives everything still loose, up to 1 short of breaking (Baby Monitor, 2026-12-28); absent with none. */
  readonly gives?: number;
  /** Whoever gets out of the burst makes no move (Stampede, 2026-12-24; Beast Mode, 2026-12-25). */
  readonly stuns?: true;
  /** Holding the door takes his foot out of it first (Foot in the Door, 2026-12-24). */
  readonly footOut?: true;
  /** After it nobody is left to move: all there is is shut in, waits in the cage, got out of it and is stopped (`stuns`), or does nothing on its own turn. */
  readonly still?: true;
  /** What stays in the cage whatever the door does (SCP-2317, 2026-12-24): how many bars it breaks at this end, what it `hits` for past them as they burst, before his Block, and whether one more chain then comes off it. */
  readonly stays?: { readonly name: string; readonly breaks: number; readonly hits: number; readonly loosens: boolean };
  /** Who stays in the cage (videos.ts), by name: `gone`, this end lets it out, for the `next` one shut in to take its place, or the `last` where the act ends with this room; `counts`, it is one more head in the cell this door shuts; `down`, this door is the one that leaves it there. Absent with nobody there. */
  readonly sits?: { readonly name: string; readonly gone?: "next" | "last"; readonly counts?: true; readonly down?: true };
  /** The health holding costs (Block does not stop it); 0 for any end that is not `hold`. */
  readonly takes: number;
  /** The Hype holding takes before any health (Crowd Barrier), and the Hype the hits after this end give him (Reaction Shot), a move hidden from him left out. */
  readonly hype: { readonly pays: number; readonly gets: number };
  /**
   * What this end takes from his health, as the one number its control says (main's fresh player, 2026-12-22): a held
   * door's price (`takes`), what gets past the bars and his Block (`hits.afterBlock`) and the forfeit of a dare it loses,
   * whenever that is taken. With `hits.unknown`, the part he can know.
   */
  readonly costs: number;
  /** What a trophy heals him as this end's door shuts, off `costs` already; absent for nothing. */
  readonly heals?: number;
  /** How much of `costs` he still has after it, for it is taken as his next fight starts (`dare.owed`); absent for none. */
  readonly later?: number;
  /** The things the door shuts in as one cell, and the things a burst lets out (each Cornered once more). By uid. */
  readonly caught: readonly number[];
  readonly out: readonly number[];
  /** Those of `caught` and `out` that are loose now and walk into the cage by themselves before the door is judged (SCP-650). By uid. */
  readonly walksIn: readonly number[];
  /** How many get out of the door as it shuts, by a rule of their own (mechanics/cage/foes `slips`). */
  readonly slips: number;
  /** Who rams him for a door that shuts without them (mechanics/cage/foes/third_chair.ts), by name, and what for in all, which `hits` counts; absent where nobody does. */
  readonly rams?: { readonly who: readonly string[]; readonly n: number };
  /** The door clears the room: the fight is won at the press, and nothing hits him first (mechanics/cage/foes `last`). */
  readonly clears: boolean;
  /** Who comes in because this end's door shuts on the last one here, by name, with a cage that then stands empty (2026-12-27); absent where nobody does. */
  readonly brings?: readonly string[];
  /**
   * The things' hits on him after this end: all of it, what gets past his Block, and how many of them hide a move that may add to it (0: all of it is known); and
   * `bars`, what the bars take of it first (A4 r3; LN704, LN719: a thing that got out breaks a bar for each point of its
   * hits, and only the rest reaches his Block), core's plan `taken`.
   */
  readonly hits: { readonly total: number; readonly bars: number; readonly afterBlock: number; readonly unknown: number };
  /**
   * The bars that stand once the door has shut (`does: "shut"`), or, after a burst, once what got out has broken its share
   * of them on the things' turn (A4 r3; LN717: the bars past its hits stay up), or, with nothing in the cage, all of them
   * but those a guard cuts. For a shut door: none where the cell takes every bar, more under
   * Scaffolding, whose cell takes only the bars it needs, or The Perfect Lock, whose door leaves half the bars it did not
   * need, and any that go up as the door shuts (Folding Fence, Scaffolding past the first). The module's own turn end,
   * on a copy.
   */
  readonly barsLeft: number;
  /**
   * What the cell takes of the bars standing as the door shuts (`does: "shut"`; none otherwise), so its line gives the
   * reason the rules give: `spare`, the bars past the push, which the cell did not need; `kept`, those of the standing
   * bars it leaves (none, all of `spare` under Scaffolding, half of them under The Perfect Lock, every bar under No Bar
   * Wasted where the door needs them all); `taken`, the rest of them. The
   * rest of `barsLeft` went up as the door shut. Regression (A3 r2, the verifier): the line named The Perfect Lock while
   * another card left the bars, and said the cell took only what it needed of bars Folding Fence put up.
   */
  readonly cellBars: { readonly spare: number; readonly kept: number; readonly taken: number };
  /** What this end does to the Doorman by his own doors (mechanics/cage/gate.ts `doorsAhead`; 2026-12-22); null with nothing. */
  readonly doors: DoorsDo | null;
  /** This end takes the last of his health, so the run ends, never told from a hidden move. */
  readonly endsRun: boolean;
  /** The card SCP-106 takes with him as this end is pressed (mechanics/cage/foes/scp_106.ts), by its name; absent where he takes none. */
  readonly sinks?: { readonly card: number; readonly name: string };
  /** The dares this end judges: each won one's pay, each lost one's forfeit (next turn's start), each owed at the next fight. */
  readonly dare: { readonly won: readonly number[]; readonly lost: readonly number[]; readonly owed: readonly number[] };
  /** In a room one hand long, which this end ends: whether it only walks on (mechanics/cage/one-hand.ts `walksOn`), and the signs whose prize he then takes home. */
  readonly oneHand?: { readonly walks: boolean; readonly pays: NonNullable<CageView["oneHand"]>["rungs"] };
};

/**
 * The bars that stand once an end's door has played: the modules' own turn end (core `runTurnEnd`) run on a copy, so
 * the cell takes what the rules make it take (every bar; only those it needs under Scaffolding; all but half the rest
 * under The Perfect Lock; none for a burst, which leaves none). Regression (T7 r10 p1, looker-first-timer 2,
 * 2026-12-15): with The Old Padlock, END TURN said "The cell takes every bar" where the door left 8 of 12 standing.
 */
function barsAfterEnd(game: Game, state: GameState, payload: DoorPayload): number {
  const copy = cloneState(state);
  runTurnEnd(encSim({ game, state: copy, log: createLog(false) }), payload);
  return cageStateOf(copy)?.bars ?? 0;
}

/**
 * The bars an end leaves standing on his next turn where no door is shut, `most` of them at the most: its press stepped on
 * a copy, so a move that cuts the bars has taken its own. A move he cannot see is not told: they are then `most` less the
 * cuts he is shown. Regression (2026-12-25): where the cage burst beside SCP-106, the bars he then cuts were said to stay.
 */
function barsStanding(game: Game, state: GameState, payload: DoorPayload, shown: readonly MoveShown[], unknown: boolean, most: number): number {
  if (most === 0) return 0;
  if (unknown) return Math.max(0, most - shown.reduce((n, x) => n + x.cuts, 0));
  const r = step(game, state, { t: "endTurn", payload }, { events: false });
  return r.ok ? Math.min(most, cageStateOf(r.state)?.bars ?? 0) : most;
}

/**
 * One end of the turn, as its press would play it (core `endTurnPlan` on a copy): what the door does (the cage's `shut`
 * or `burst` event, nothing on an empty cage), the health a held door takes (its `held` event) and all this end takes, who it shuts in or lets
 * out (everything in the cage as the door is judged), whether it clears the room, the hits after
 * it, the bars left standing, whether it ends the run, and the dares it judges. Null when the pack does not take this
 * end now.
 */
export function turnEnd(game: Game, state: GameState, payload: DoorPayload, cage: CageView, shown: readonly MoveShown[]): TurnEnd | null {
  const p = endTurnPlan(game, state, payload);
  if (p === null) return null;
  const mech = p.mech ?? [];
  // Who gets out as the door shuts, by a thing's own rule (cage/foes): a door that shuts on nobody left is one.
  const outs = mech.flatMap((e) => outIn(e) ?? []);
  // What stays in the cage whatever the door does (SCP-2317 on its chains, 2026-12-24), and what this end has it do.
  const huge = cage.things.find((x) => x.uid === cage.door.stays?.uid);
  const sitter = cage.things.find((x) => x.sits === true), downs = mech.find((m) => m.by === CAGE && m.ev === "sitsDown")?.about?.foe as unknown as number | undefined;
  const down = cage.things.find((x) => x.uid === downs);
  const breaksIn = mech.some((e) => signIn(e)?.kind === "breaksIn");
  const does = said(mech, CAGE, "burst").length > 0 || breaksIn ? "burst" : said(mech, CAGE, "shut").length > 0 || (outs.length > 0 && cage.door.press !== "none") ? "shut" : said(mech, CAGE, "build:waits").length > 0 ? "open" : huge !== undefined ? "holds" : "none";
  // Who is in the cage as the door is judged: what walks in by itself then too (cage/foes).
  const now = cageStateOf(state)?.inCage ?? [];
  const inside = (cage.door.then?.inside ?? now).filter((uid) => uid !== huge?.uid && uid !== sitter?.uid);
  const takes = said(mech, CAGE, "held").reduce((a, n) => a + n, 0);
  const heals = HEALS_AT_DOOR.flatMap((ev) => said(mech, CAGE, ev)).reduce((a, n) => a + n, 0);
  const unknown = p.unknown.length > 0;
  // Those still there to make the move they hide. Regression (a reader, 2026-12-26): "One of them hides its move" stood there where two did.
  const hiding = p.actors.filter((a) => a.unknown && a.acts).length;
  // A4 r3 (LN704, LN719): what got out breaks the bars first on the things' turn, the only share any module of the pack
  // takes of a hit before Block (cage index.ts `beforeBlock`).
  // And what stays in the cage breaks them as they give, before anybody moves.
  const up = cage.door.then?.bars ?? cage.bars;
  const broken = huge === undefined || does === "shut" ? 0 : Math.min(up, does === "holds" && payload === "hold" ? up : huge.push);
  const bars = (p.taken ?? 0) + (breaksIn ? broken : 0);
  /** The bars up behind the hits of a burst; with the fight over, nobody cuts them. */
  const behind = Math.max(0, up - bars);
  // What hits him before they move is his to lose too: the Fox Breacher's ram as the door shuts (cage/foes; 2026-12-22).
  const [total, afterBlock] = [p.total + (p.early?.total ?? 0), p.afterBlock + (p.early?.afterBlock ?? 0)];
  const rams = mech.flatMap((e) => ((s) => (s?.kind === "rams" ? [s] : []))(signIn(e)));
  const tramples = said(mech, CAGE, "crowd:tramples")[0];
  const gives = said(mech, CAGE, "trophies:baby_monitor")[0];
  const stuns = tramples !== undefined || said(mech, CAGE, "stunned").length > 0;
  // One that does nothing on its own turn (SCP-173).
  const idle = new Set(shown.filter((x) => x.idle).map((x) => x.uid));
  const dare = { won: said(mech, DARE, "won"), lost: said(mech, DARE, "lost"), owed: said(mech, DARE, "owed") };
  // As asked, 2026-12-24: a dare this press loses is in its price also where the same door clears the room, whose plan ends before the forfeit lands.
  const later = dare.owed.reduce((a, n) => a + n, 0);
  const caught = does === "shut" ? inside.filter((uid) => !outs.includes(uid)) : [];
  // The wave a cleared room lets in is on the plan's board once the door has shut on the last one here.
  const brings = !p.closes && caught.length > 0 && cage.things.every((x) => caught.includes(x.uid)) ? p.actors.flatMap((a) => (a.arrival === null ? [] : [a.arrival.name])) : [];
  return {
    payload,
    does,
    takes,
    hype: hypeAt(game, state, payload),
    ...(tramples === undefined ? {} : { tramples }),
    ...(gives === undefined ? {} : { gives }),
    ...(stuns ? { stuns: true as const } : {}),
    ...(payload === "hold" && cage.door.foot === true ? { footOut: true as const } : {}),
    costs: Math.max(0, p.lost) + later,
    ...(heals === 0 ? {} : { heals }),
    ...(later === 0 ? {} : { later }),
    caught,
    out: does === "burst" ? inside : [],
    ...(down === undefined ? {} : { sits: { name: down.name, down: true as const } }),
    ...(sitter === undefined ? {} : { sits: { name: sitter.name, ...(does === "burst" ? { gone: cageStateOf(state)?.video?.final === true ? ("last" as const) : ("next" as const) } : does === "shut" && inside.some((uid) => !outs.includes(uid)) ? { counts: true as const } : {}) } }),
    walksIn: inside.filter((uid) => !now.includes(uid)),
    slips: does === "shut" ? inside.filter((uid) => outs.includes(uid)).length : 0,
    ...(rams.length === 0 ? {} : { rams: { who: rams.map((s) => cage.things.find((x) => x.uid === s.foe)?.name ?? "It"), n: rams.reduce((n, s) => n + (s.n ?? 0), 0) } }),
    clears: p.closes,
    ...(brings.length === 0 ? {} : { brings }),
    // Any part that cannot be known (a hidden intent, a card not yet seen): the numbers are then the known part.
    hits: { total, bars, afterBlock, unknown: unknown ? Math.max(1, hiding) : 0 },
    barsLeft: does === "shut" ? barsAfterEnd(game, state, payload) : does !== "burst" ? barsStanding(game, state, payload, shown, unknown, cageStateOf(state)?.bars ?? 0) : p.falls || p.closes ? behind : barsStanding(game, state, payload, shown, unknown, behind),
    cellBars: does === "shut" ? cellBarsOf(cage, mech) : NO_CELL_BARS,
    ...(huge === undefined ? {} : { stays: { name: huge.name, breaks: broken, hits: breaksIn ? cage.door.stays!.hits : 0, loosens: breaksIn && (huge.foe?.chains?.off ?? 0) < (huge.foe?.chains?.of ?? 0) } }),
    doors: doorsAhead(encSim({ game, state, log: createLog(false) }), payload),
    ...sinksIn(mech, cage),
    endsRun: p.falls,
    ...(cage.things.every((x) => x.sits === true || (x.inCage || inside.includes(x.uid) ? does === "open" || stuns || (does === "shut" && !outs.includes(x.uid)) : false) || idle.has(x.uid)) ? { still: true as const } : {}),
    dare,
    ...(cage.oneHand === undefined ? {} : { oneHand: { walks: cage.oneHand.walks && does === "none", pays: cage.oneHand.rungs.filter((r) => r.now === "got" || (r.now === "held" && does === "shut")) } }),
  };
}

/** What an end does to his Hype by the cards that lie there for it (`TurnEnd.hype`), heard on the forecast's own copy. */
function hypeAt(game: Game, state: GameState, payload: DoorPayload): TurnEnd["hype"] {
  const show = cageStateOf(state)?.fam?.show;
  if (show?.shots === undefined && show?.holds === undefined) return { pays: 0, gets: 0 };
  const es = encSim({ game, state, log: createLog(false) });
  const by = new Map<number, number>();
  let pays = 0;
  const turn = forecastTurn(es, {
    payload,
    listen: (e) => {
      if (e.e !== "mech" || e.by !== CAGE) return;
      if (e.ev === "hypeSpent") pays += e.n;
      const foe = e.ev === FILMED ? e.about?.foe : undefined;
      if (typeof foe === "number") by.set(foe, (by.get(foe) ?? 0) + e.n);
    },
  });
  for (const a of planOf(es, turn).actors) if (a.unknown && a.uid !== null) by.delete(a.uid as unknown as number);
  return { pays, gets: [...by.values()].reduce((n, x) => n + x, 0) };
}

/** The card SCP-106 takes with him in an end's plan: the one he is behind now. */
function sinksIn(mech: readonly MechEvent[], cage: CageView): Pick<TurnEnd, "sinks"> {
  const on = mech.flatMap((e) => signIn(e) ?? []).find((s) => s.kind === "sinks")?.on;
  const at = cage.things.flatMap((x) => x.foe?.behind ?? []).find((b) => on !== undefined && "card" in on && b.card === on.card);
  return at === undefined ? {} : { sinks: { card: at.card, name: at.name } };
}

const NO_CELL_BARS: TurnEnd["cellBars"] = { spare: 0, kept: 0, taken: 0 };

/**
 * What the cell a door shuts takes of the bars standing (`TurnEnd.cellBars`): the bars past the push, and those it
 * leaves, as the plan's own `taken` says it (rules.ts `door`). The bars and the push are those the door is judged on
 * (`DoorForecast.then`).
 */
function cellBarsOf(cage: CageView, mech: readonly MechEvent[]): TurnEnd["cellBars"] {
  const taken = said(mech, CAGE, "taken").reduce((a, n) => a + n, 0);
  const { bars, push } = cage.door.then ?? cage;
  return { spare: Math.max(0, bars - push), kept: Math.max(0, bars - taken), taken };
}

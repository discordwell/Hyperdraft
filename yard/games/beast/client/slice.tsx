// Beast's slice of the shell's store (packages/shell/src/game.ts `Slice`), the client template's without the dug rows:
// the run is travelled on the Site's plan, which is the observation's, so a reload keeps nothing of the view's own and
// `kept` is absent. What a view holds before an action: the card picked up and waiting for its target; a rest just
// taken, shown on its own page until the next step (or over the page the run went straight on to, until it is
// pressed); and how far the player has gone through the scenes the run plays now. A step clears the pick and the
// scenes gone through; a pick whose card left the hand goes; Escape lets go of it. A reload shows a scene again.
//
// G2 (the architect, 2026-12-17): a step that ends an act keeps its seam (seam.ts `seamOf`), drawn before the row's
// scenes and gone through by the same count; the deck drawer's raised toggle and the past video open are the page's
// own; the plans of the acts a run has left ride its save (`kept`, history.tsx `plansAfter`), and the device keeps its
// past videos and the Site's book (`device`, history.tsx `historyAfter`), written once a run ends.

import type { CaseId, GameEvent, View } from "../../../packages/core/src/index.ts";
import type { Block, Committed, Delivered, Log, Slice } from "../../../packages/shell/src/game.ts";
import { OPENS } from "./last-opens.ts";
import { BEFORE_LAST } from "../content/act3/index.ts";
import { CAGE, DARE } from "../mechanics/types.ts";
import { BOSSES_LATER, isRisen } from "./acts.ts";
import { NO_HISTORY, historyAfter, plansAfter, readHistory, readPlans, withScenes, writeHistory } from "./history.tsx";
import { airTold } from "./name-sign.tsx";
import { playing, seamAt, seamOf, unseen } from "./seam.ts";
import { scriptTurn } from "./script-shots.ts";
import { worked } from "./trophy-lives.ts";
import type { RoomAct } from "./skin/room-acts.ts";
import { backIn, outIn, signIn } from "../mechanics/cage/foes/forecast.ts";
import { HYPE_GAINS } from "../mechanics/cage/words.ts";
import { HERO, ZONE, isMade, thingFigure } from "./shape.tsx";
import type { BeastEvent, BeastObs, CageTold, DareTold, Healed, Local, LostRoom, PastVideo, Shape, WasCut, WonRoom } from "./shape.tsx";

const NONE: Local = { aim: null, rest: null, scene: 0, told: null };

/** What the device's text says where it holds a past video, and a page of the book (history.tsx `writeHistory`). */
const HELD = { videos: '"videos":[{', book: '"book":["' } as const;
const A_VIDEO: PastVideo = { n: 1, seed: 1, difficulty: "regular", result: "lost", plans: [], caged: [], left: 0 };

/** What each moment of the front gate's chain gives way to as the next thing is told, later in the replay. */
const AFTER: { readonly [K in NonNullable<CageTold["gate"]>]?: NonNullable<CageTold["gate"]> } = { changes: "free" };

/**
 * The cage's events that change one of its counts by their `n`: which count, and which way. Each is heard as it is told.
 * What brings Hype is the rules' own list. Regression (a reader, 2026-12-25): this one had a list of its own, so what On
 * Camera and Live Stream brought was heard and counted only as the step ended, as were the bars of Whistle and Poker Chip.
 */
const COUNTS_BY: Readonly<Partial<Record<string, readonly ["bars" | "hype", 1 | -1]>>> = {
  barsUp: ["bars", 1], barsDown: ["bars", -1], cut: ["bars", -1], breaks: ["bars", -1], taken: ["bars", -1],
  "trophies:toolbox": ["bars", 1], "trophies:whistle": ["bars", 1], "trophies:night_vision": ["bars", 1], "trophies:folding_chairs": ["bars", 1],
  "plain:whistle": ["bars", 1], "crowd:helped": ["bars", 1], "giveaway:tape": ["bars", 1], "dares:chip": ["bars", 1],
  ...Object.fromEntries([...HYPE_GAINS].map((ev) => [ev, ["hype", 1] as const])), hypeSpent: ["hype", -1],
};

/**
 * What the dare's words say of a dare judged. One lost as its room clears is told `owed` (mechanics/dare `settle`).
 * Regression (the coordinator's walk of One to One, 2026-12-23): that was not told here, so two lost dares were heard,
 * and their chips stood open until the page was gone.
 */
const JUDGED: Readonly<Record<string, DareTold["now"] | undefined>> = { won: "won", lost: "lost", owed: "lost" };

/**
 * Who the cage holds as a replay's cues are delivered (shape.tsx `CageTold`): a thing that runs in is added; a burst
 * lets out everything in the cage; a dare judged is told in order; a thing whose blow lands on him has struck. A door shut is the view's (`cagedOf`), and the newest
 * observation takes over on settle.
 */
export function toldAfter(told: CageTold | null, d: Pick<Delivered<BeastEvent>, "cue"> & Partial<Pick<Delivered<BeastEvent>, "beats" | "at">>): CageTold | null {
  for (const b of d.beats ?? []) if (b.beat === "arrive" && b.by?.pose === "allAlong") return { ...(told ?? { ran: [], burst: false }), lamps: "out", lampsAt: d.at ?? 0 };
  for (const b of d.beats ?? []) if (b.beat === "card" && b.to === ZONE.palm) return { ...(told ?? { ran: [], burst: false }), palm: b.uid, palmAt: d.at ?? 0 };
  for (const b of d.beats ?? []) if (b.beat === "sound" && b.sound.startsWith("tape.")) return { ...(told ?? { ran: [], burst: false }), quiet: "tape", quietAt: d.at ?? 0 };
  const poses = (name: RoomAct): boolean => d.beats?.some((b) => b.beat === "pose" && b.pose === name) === true;
  for (const b of d.beats ?? []) if (b.beat === "attack" && b.at.includes(HERO)) return { ...(told ?? { ran: [], burst: false }), strikes: b.who, ...(b.sends === undefined ? {} : { sends: b.sends }), ...(poses("laysHand") ? { lays: true as const } : {}), ...(poses("wipesClean") ? { wipes: true as const } : {}) };
  for (const b of d.beats ?? []) if (b.beat === "pose" && (b.pose === "strikes" || b.pose === "snaps")) return { ...(told ?? { ran: [], burst: false }), strikes: b.who, ...(b.pose === "snaps" ? { snaps: true as const } : {}) };
  // The replay waits as a fight ends only for how it is won (beats.tsx `wonBeats`).
  if (d.cue.t === "block" && d.cue.edge === "start" && d.cue.block.block === "encounterEnd" && d.beats?.some((b) => b.beat === "hold") === true) return { ...(told ?? { ran: [], burst: false }), won: true };
  if (told?.struckAt !== undefined && (d.at ?? 0) > told.struckAt) {
    const { struckAt, ...was } = told;
    return toldAfter({ ...was, blowOver: true }, d);
  }
  if (d.cue.t === "block" && d.cue.block.block === "play") {
    const { plays: _, ...was } = told ?? { ran: [], burst: false };
    const out = d.cue.block.children.flatMap((x) => ("e" in x && x.e === "cardMoved" && x.from === "hand" && x.to === "resolving" ? [x.card as unknown as number] : []))[0];
    return d.cue.edge === "start" && out !== undefined ? { ...was, plays: out } : told === null ? null : was;
  }
  if (d.cue.t !== "event") return told;
  const e = d.cue.event;
  if (e.e === "actEnded") return { ...(told ?? { ran: [], burst: false }), actOver: true };
  if (e.e === "mech" && e.by === CAGE && e.ev === "script") {
    const line = told?.script?.turn === e.n ? told.script.line + 1 : 0;
    return { ...(told ?? { ran: [], burst: false }), script: { turn: e.n, line, at: d.at ?? 0 } };
  }
  // What shows nothing of its own is told with the line before it (stage/timeline.ts), and is not yet what follows it.
  if (told?.script !== undefined && told.script.over !== true && (d.at ?? 0) > told.script.at) return toldAfter({ ...told, script: { ...told.script, over: true } }, d);
  const next = told?.gate === undefined ? undefined : AFTER[told.gate];
  if (told !== null && next !== undefined && (d.at ?? 0) > (told.gateAt ?? 0)) return toldAfter({ ...told, gate: next, gateAt: d.at ?? 0 }, d);
  if (told?.lamps !== undefined && (d.at ?? 0) > (told.lampsAt ?? 0)) {
    const { lamps, lampsAt, ...was } = told;
    return toldAfter(was, d);
  }
  if (told?.threw !== undefined && told.threw.gone !== true && e.e === "turnStarted") return toldAfter({ ...told, threw: { ...told.threw, gone: true } }, d);
  if (told?.wipes !== undefined && e.e === "turnStarted") {
    const { wipes, ...was } = told;
    return toldAfter(was, d);
  }
  // Once his sign has lit up the camera goes back to all of the room, while the hand is dealt.
  if (told?.opens !== undefined && !(e.e === "mech" && e.by === CAGE && (e.ev === "fieldUp" || e.ev === "beastMode"))) {
    const { opens, ...was } = told;
    if (opens.on !== "back" && (d.at ?? 0) > opens.at) return { ...was, opens: { on: "back", at: d.at ?? 0 } };
    if (opens.on === "back" && (d.at ?? 0) > opens.at + OPENS.back.ms) return toldAfter(was, d);
  }
  // The field's own word is the wipe, and what shows nothing of its own is told in the same moment: the card is gone with the first after that.
  if (told?.palm !== undefined && e.e === "mech" && e.by === CAGE && e.ev === "field") return { ...told, palmAt: d.at ?? 0 };
  if (told?.palm !== undefined && (d.at ?? 0) > (told.palmAt ?? 0)) {
    const { palm, palmAt, ...was } = told;
    return toldAfter(was, d);
  }
  if (told?.quiet !== undefined && (d.at ?? 0) > (told.quietAt ?? 0)) {
    const { quiet, quietAt, ...was } = told;
    return toldAfter(was, d);
  }
  if (e.e === "hit" && e.target.unit === "player" && told?.strikes !== undefined) {
    const { strikes, sends: _, ...was } = told;
    return { ...was, struck: [...(was.struck ?? []), strikes], struckAt: d.at ?? 0 };
  }
  if (e.e === "mech" && e.by === DARE && e.ev === "forfeit") {
    const was = told ?? { ran: [], burst: false };
    return { ...was, forfeits: [...(was.forfeits ?? []), e.n] };
  }
  const dare = e.e === "mech" && e.by === DARE ? JUDGED[e.ev] : undefined;
  if (e.e === "mech" && dare !== undefined) {
    const was = told ?? { ran: [], burst: false };
    return { ...was, dares: [...(was.dares ?? []), { now: dare, n: e.n }] };
  }
  // What a won fight pays is counted on its own page (views.tsx `usePurseWaits`).
  if (e.e === "gold" && !d.cue.within.some((b) => b.block === "encounterEnd")) return { ...(told ?? { ran: [], burst: false }), purse: e.after };
  if (e.e === "cardUpgraded" && d.cue.within.some((b) => b.block === "play")) return { ...(told ?? { ran: [], burst: false }), better: e.card as unknown as number };
  // Out of a cell again by a card of his, it stands in the open cage at once (Group Photo, 2026-12-24).
  const back = backIn(e as unknown as GameEvent);
  if (back !== null) return { ...(told ?? { ran: [], burst: false }), ran: [...(told?.ran ?? []), back.uid] };
  // Ruth is on her feet from when she comes in until the computer wakes under her hands (skin/ruth.ts).
  if (e.e === "arrived" && e.def === BOSSES_LATER.enemies.terminal) return { ...(told ?? { ran: [], burst: false }), ruth: "stands" };
  if (e.e === "arrived" && isRisen(e.def)) return { ...(told ?? { ran: [], burst: false }), gate: "open" };
  // Half of it goes with the health it loses, as its egg stands there.
  if (e.e === "hp" && e.unit.unit === "enemy" && told?.laying === (e.unit.uid as unknown as number)) {
    const { laying, ...was } = told;
    return { ...was, laid: [...(was.laid ?? []), laying] };
  }
  if (e.e !== "mech" || e.by !== CAGE) return told;
  const was = told ?? { ran: [], burst: false };
  if (e.ev === "crowd:letsIn") return { ...was, pizza: true };
  if (e.ev === "sitsDown" || e.ev === "sitsOut") return { ...was, seat: e.ev === "sitsDown" ? "taken" : "left" };
  if (e.ev === "unlocked") return { ...was, gate: "changes", gateAt: d.at ?? 0 };
  if (e.ev === "terminalWakes") return { ...was, ruth: "sits" };
  if ((e.ev === "fieldUp" || e.ev === "beastMode") && d.beats?.some((b) => b.beat === "hold") === true) return { ...was, opens: { on: e.ev === "fieldUp" ? "field" : "beast", at: d.at ?? 0 } };
  const sign = signIn(e);
  if (sign !== null && isMade(sign.kind) && "card" in sign.on) return { ...was, made: { foe: sign.foe, card: sign.on.card, kind: sign.kind } };
  if (sign?.kind === "eatsMoney" || sign?.kind === "coughsUp") return { ...was, coins: { foe: sign.foe, n: (sign.kind === "eatsMoney" ? -1 : 1) * (sign.n ?? 0), nth: (was.coins?.nth ?? 0) + 1 } };
  if (sign?.kind === "sinks" && "card" in sign.on) return { ...was, sunk: [...(was.sunk ?? []), sign.on.card] };
  if (sign?.kind === "comesUp" && "card" in sign.on) return { ...was, behind: sign.on.card };
  // The bars it breaks go as it pushes: this sign is all that tells of them, where one that comes through has `breaks` told.
  if (sign?.kind === "leans") return { ...was, heaves: { does: "pushes", at: d.at ?? 0 }, bars: (was.bars ?? 0) - (sign.n ?? 0) };
  if (sign?.kind === "eatsBar") return { ...was, bars: (was.bars ?? 0) - (sign.n ?? 0) };
  if (sign?.kind === "breaksIn") return { ...was, heaves: { does: "hits", at: d.at ?? 0 } };
  if (sign?.kind === "throws") return { ...was, strikes: thingFigure(sign.foe), threw: { foe: sign.foe } };
  if (sign?.kind === "chainOff") {
    const { heaves: _, ...rest } = was;
    return { ...rest, loosened: (was.loosened ?? 0) + 1 };
  }
  if (sign?.kind === "givesBack") return { ...was, gaveBack: [...(was.gaveBack ?? []), sign.foe] };
  if (sign?.kind === "lays") return { ...was, laying: sign.foe };
  if (sign?.kind === "hatches") return { ...was, hatched: [...(was.hatched ?? []), sign.foe] };
  // One that got out by a thing's own rule stands where it stood (mechanics/cage/foes).
  const out = outIn(e);
  if (out !== null) return { ...was, ran: was.ran.filter((uid) => uid !== out), out: [...(was.out ?? []), out] };
  if (e.ev === "ran" && e.about?.foe !== undefined) {
    const uid = e.about.foe as unknown as number;
    return { ...was, ran: [...was.ran, uid], ...(was.out === undefined ? {} : { out: was.out.filter((x) => x !== uid) }) };
  }
  if (e.ev === "prized" && e.about?.foe !== undefined) return { ...was, prized: [...(was.prized ?? []), e.about.foe as unknown as number] };
  if (e.ev === "crowd:hides" || e.ev === "crowd:comesOut") return { ...was, hides: e.ev === "crowd:hides" };
  if (e.ev === "burst") return { ...was, ran: [], burst: true };
  // A door shuts on everything in the cage (rules.ts `door`: `shut`, then the bars its cell `taken`).
  if (e.ev === "shut") return { ...was, shut: was.shut ?? 0 };
  if (e.ev === "taken" && was.shut !== undefined) return { ...was, shut: was.shut + e.n };
  const counts = COUNTS_BY[e.ev];
  if (counts !== undefined) return { ...was, [counts[0]]: (was[counts[0]] ?? 0) + counts[1] * e.n };
  return told;
}

/** The cards he was cut for, as a cue tells of Law's Left Hand's stamp on them: two Left Hands' cuts for one card are one number. */
export function cutsAfter(cuts: readonly WasCut[], d: Pick<Delivered<BeastEvent>, "cue">): readonly WasCut[] {
  const sign = d.cue.t === "event" ? signIn(d.cue.event) : null;
  if (sign === null || sign.kind !== "cuts" || !("cards" in sign.on)) return cuts;
  const { cards } = sign.on;
  return [...cuts.filter((c) => !cards.includes(c.card)), ...cards.map((card) => ({ card, n: (sign.n ?? 0) + (cuts.find((c) => c.card === card)?.n ?? 0) }))];
}

/**
 * Escape (`Slice.cancel`): the pick goes; else his deck opened over the Shop shuts, nothing taken out and nothing
 * spent (LN539, 2026-12-19); else nothing is held.
 */
export const cancel = (l: Local): Local | null => (l.aim !== null ? { ...l, aim: null } : l.removing === true ? { ...l, removing: false } : null);

/**
 * What a step healed the hero before a fight began in it, or null: a heal off a fight, and on a run that goes straight
 * on from a stop with one way on, the fight it came to in the same step (ask beast T7-rest-seen: the heal happened off
 * screen, the page opening on the next fight).
 */
function healedBefore(shown: Log<GameEvent>): number | null {
  let heal = 0;
  const walk = (xs: readonly (GameEvent | Block<GameEvent>)[]): boolean => {
    for (const x of xs) {
      if ("children" in x) {
        if (walk(x.children)) return true;
        continue;
      }
      if (x.e === "encounterStarted") return true;
      if (x.e === "hp" && x.cause === "heal" && x.unit.unit === "player" && x.delta > 0) heal += x.delta;
    }
    return false;
  };
  walk(shown);
  return heal > 0 ? heal : null;
}

/**
 * What a step healed him off a fight, and what healed him (shape.tsx `Healer`), or null for none: the Rest room's sleep
 * (the step's rest, core `offDuty`, even where it mends nothing); else what it healed before a fight began in it
 * (`healedBefore`), by a step from the page between fights: the heal between acts (a step that ends an act, seam.ts
 * `seamOf`), a room's bonus taken on its reward page (a module's act the page it left offered, by its name), or a heal
 * the page names by its number alone. A step from a fight heals in the fight, which says it.
 * Regression (LN674, 2026-12-20): every heal off a fight was the Rest room's, so after Fetch it a blanket the page said
 * "YOU SLEPT.", and after an act's boss room the heal between acts stood over the seam as a sleep.
 */
function healedOf(step: Pick<Committed<Shape>, "key" | "action" | "before" | "after" | "shown">): Healed | null {
  if (step.action.t === "offDuty" && step.action.what === "rest") return { heal: step.after.run.hp - step.before.run.hp, by: "rest" };
  if (step.before.screen.view === "encounter") return null;
  const heal = healedBefore(step.shown);
  if (heal === null) return null;
  if (seamOf(step.shown) !== null) return { heal, by: "acts" };
  const bonus = step.before.screen.view === "reward" ? (step.before.screen.hub ?? []).find((h) => (h.key as string) === (step.key as string)) : undefined;
  return { heal, by: bonus === undefined ? "other" : { bonus: bonus.name } };
}

/** The pages a won fight's room stands behind: what it pays, and a card made better for it. */
export const OVER_THE_ROOM: ReadonlySet<BeastObs["screen"]["view"]> = new Set(["reward", "study"]);

/**
 * The room just won, as a step leaves it (`Local.won`): the one this step wins, its last picture still to be told
 * (`onCue`); the same one while what it pays is taken, and till the last of that is told, for its page stands that long
 * (`onSettle`); none once the run is anywhere else.
 * Regression (seen on film, 2026-12-24): it went at the press that took the card, so the room behind the offer was black
 * and the cards sprang to the page's middle before the one taken had left it.
 */
function wonAfter(step: Pick<Committed<Shape>, "before" | "after" | "shown">, won: WonRoom | undefined): WonRoom | undefined {
  const paid = OVER_THE_ROOM.has(step.after.screen.view);
  if (step.before.screen.view !== "encounter") return paid || won === undefined ? won : { ...won, leaves: true };
  return paid ? { shown: step.before, obs: step.after, view: null, told: null, ...(paidBonus(step.shown) ? { bonus: true as const } : {}) } : undefined;
}

/** Whether a won fight paid its room's bonus (mechanics/cage/steps.ts `pay`). */
const paidBonus = (shown: Log<GameEvent>): boolean => {
  const said = (xs: readonly (GameEvent | Block<GameEvent>)[]): boolean => xs.some((x) => ("children" in x ? said(x.children) : x.e === "mech" && x.by === CAGE && x.ev === "step"));
  return said(shown);
};

/** What is told, with his camera on (filming.tsx). */
function filmed<T extends CageTold | null>(told: T): T | Omit<CageTold, "film"> {
  if (told?.film === undefined) return told;
  const { film: _film, ...rest } = told;
  return rest;
}

/** The room being won or lost as a cue of its last step lands: as the page shows it then, until the fight's end takes it off the page. */
const roomTold = <R extends WonRoom | LostRoom>(room: R, view: View | undefined, told: CageTold | null): R => (view === undefined || view.encounter === null ? room : { ...room, view, told });

/**
 * What the replay has folded, with the fight as it was last seen while the run is being won in it: the fold takes the fight
 * away before the page turns to the ending. Regression (filmed, 2026-12-24): for one picture the last limb's shut cage
 * stood open on the page, its bars thin.
 */
export const lastSeen = (view: View | null, ends: WonRoom | undefined): View | null => (view === null || view.encounter !== null || ends?.view == null ? view : { ...view, encounter: ends.view.encounter });

/** The stages of SCP-3125's two fights: a run lost in one of them ends as the script there says it. */
const SCRIPTED: ReadonlySet<string> = new Set(["part", "script", "done"]);

/** The room a step lost the run in (`Local.lost`), its last picture still to be told; none in SCP-3125's room. */
export function lostIn(step: Pick<Committed<Shape>, "before" | "after" | "ended">): LostRoom | undefined {
  const gate = step.before.turn?.cage.gate;
  return step.ended !== "lost" || step.before.screen.view !== "encounter" || (gate != null && SCRIPTED.has(gate.stage)) ? undefined : { shown: step.before, obs: step.after, view: null, told: null, tape: "blow" };
}

/**
 * The room just won, with what a cue after its fight healed him: a trophy's heal, told on the page of what the fight
 * paid. Regression (seen in Act 2, 2026-12-23): the Never-Ending Pizza Box healed 4 behind the lockers, where no health is drawn, so
 * the heal was heard and never seen.
 */
export function healedWon(won: WonRoom, d: Pick<Delivered<BeastEvent>, "cue">, view: View | undefined): WonRoom {
  if (view === undefined || view.encounter !== null || d.cue.t !== "event") return won;
  const e = d.cue.event;
  return e.e === "hp" && e.cause === "heal" && e.unit.unit === "player" && e.delta > 0 ? { ...won, healed: (won.healed ?? 0) + e.delta } : won;
}

/** The one of SCP-3125's fights a step began, for the page that stands before it. */
function beganLast(step: Committed<Shape>): Pick<Local, "before"> {
  const at = (o: BeastObs | null): CaseId | null => (o?.screen.view === "encounter" ? o.screen.case.id : null), now = at(step.after);
  return now === null || now === at(step.before) || BEFORE_LAST[now] === undefined ? {} : { before: now };
}

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({
    obs: i.obs,
    shown: i.shown,
    view: lastSeen(i.view, i.local.ends),
    legal: i.legal,
    aim: i.local.aim,
    over: i.local.over ?? null,
    play: i.local.play ?? null,
    heard: i.local.heard ?? null,
    rest: i.local.rest,
    scene: i.local.scene,
    told: i.local.told,
    cuts: i.local.cuts ?? [],
    shell: i.shell,
    seam: i.local.seam ?? null,
    raised: i.local.raised ?? false,
    history: i.local.history ?? NO_HISTORY,
    video: i.local.video ?? null,
    removing: i.local.removing ?? false,
    won: i.local.won ?? null,
    lost: i.local.lost ?? null,
    plans: i.local.plans ?? [],
    script: i.local.script ?? null,
    after: i.local.after ?? null,
    before: i.local.before ?? null,
  }),
  update: (local, msg, obs) => {
    switch (msg.t) {
      case "aim":
        return { ...local, aim: msg.card };
      case "drop":
        return { ...local, aim: null };
      case "heard":
        return { ...local, heard: { n: (local.heard?.n ?? 0) + 1, what: msg.what, ...(msg.step === undefined ? {} : { step: msg.step }) } };
      case "lit":
        return local.told?.lamps === undefined ? local : { ...local, told: { ...local.told, lamps: "lit" } };
      case "films":
        return local.told === null || (local.told.film === undefined) === msg.on ? local : { ...local, told: msg.on ? filmed(local.told) : { ...local.told, film: "off" } };
      case "named":
        return local.told?.quiet === undefined ? local : { ...local, told: { ...local.told, quiet: "named" } };
      case "said":
        return { ...local, history: withScenes(local.history ?? NO_HISTORY, [msg.id]) };
      case "after":
        return local.after === "hum" ? local : { ...local, after: msg.part };
      case "counted":
        return local.won === undefined ? local : { ...local, won: { ...local.won, counted: true } };
      case "closes":
        return local.told?.script === undefined ? local : { ...local, told: { ...local.told, script: { ...local.told.script, part: msg.part } } };
      case "over":
        return { ...local, over: msg.on, play: msg.play };
      case "tape":
        return local.lost === undefined ? local : { ...local, lost: { ...local.lost, tape: msg.at } };
      case "rested":
        return { ...local, rest: { heal: msg.heal, by: "rest" } };
      case "restSeen":
        return { ...local, rest: null };
      case "scene": {
        const scene = msg.to ?? local.scene + 1;
        const was = local.history ?? NO_HISTORY;
        const plays = playing(local.seam ?? null, obs, was.scenes);
        const history = scene < plays.pictures ? was : withScenes(was, plays.ids);
        return { ...local, scene, ...(history === was ? {} : { history }) };
      }
      case "raised":
        return { ...local, raised: !(local.raised ?? false) };
      case "video":
        return { ...local, video: msg.n };
      case "seamAt":
        return { ...local, seam: seamAt(obs), scene: 0 };
      case "history":
        return { ...local, history: msg.history, video: null };
      case "removing":
        return { ...local, removing: msg.open };
    }
  },
  // A heal off a fight is kept with what healed him (`healedOf`): the Rest room's sleep (core `offDuty` rest, the map's
  // either stop, LN125) opens the rest page; a bonus, the heal between acts or a step that went straight on into what
  // came next stands over the page it came to. The scenes a step comes to are the step's own: none of their pictures
  // has been gone on from yet.
  // G2: a step that ends an act keeps its seam, over the scenes of the row it comes to; the plans of the acts left and,
  // once the run ends, the device's history move on with the step (history.tsx). The deck's toggle stays as it was.
  onStep: (step, local) => {
    const healed = healedOf(step);
    const seam = unseen(seamOf(step.shown), local.history?.scenes);
    const plans = plansAfter(local.plans ?? [], step);
    const history = historyAfter(local.history ?? NO_HISTORY, step, plans);
    // Each G2 field is set only where it holds something, so a step with none leaves the slice's four fields alone.
    // His deck shuts over the Shop with any step: a card taken out, or a buy, leaves its page as it now is (LN539).
    const { seam: _seam, plans: _plans, history: _history, removing: _removing, cuts: _cuts, won: before, lost: _lost, ends: _ends, after: _after, before: _before, ...kept } = local;
    const won = wonAfter(step, before), lost = lostIn(step);
    const script = scriptTurn(step.after);
    return {
      ...kept,
      ...(script === null || script === scriptTurn(step.before) ? {} : { script }),
      aim: null,
      over: null,
      play: null,
      rest: healed,
      scene: 0,
      told: null,
      ...(seam === null ? {} : { seam }),
      ...(plans.length === 0 ? {} : { plans }),
      ...(local.history === undefined && history === NO_HISTORY ? {} : { history }),
      ...(won === undefined ? {} : { won }),
      ...beganLast(step),
      ...(lost === undefined ? {} : { lost }),
      ...(step.ended === "won" && step.before.screen.view === "encounter" ? { ends: { shown: step.before, obs: step.after, view: null, told: null } } : {}),
    };
  },
  onCue: (d, local, view) => {
    const told = airTold(worked(toldAfter(filmed(local.told), d), d.cue), d.cue);
    const was = local.cuts ?? [];
    const cuts = cutsAfter(was, d);
    const won = local.won === undefined || local.won.leaves === true ? local.won : healedWon(roomTold(local.won, view, told), d, view);
    const lost = local.lost === undefined ? undefined : roomTold(local.lost, view, told);
    const ends = local.ends === undefined ? undefined : roomTold(local.ends, view, told);
    return told === local.told && cuts === was && won === local.won && lost === local.lost && ends === local.ends ? local : { ...local, told, ...(cuts === was ? {} : { cuts }), ...(won === undefined ? {} : { won }), ...(lost === undefined ? {} : { lost }), ...(ends === undefined ? {} : { ends }) };
  },
  // The page draws the newest observation from here, which holds who is in the cage.
  onSettle: (obs, { won, ends: _ends, ...local }) => ({ ...local, ...(won === undefined || won.leaves === true ? {} : { won }), told: null, aim: local.aim !== null && obs.screen.view === "encounter" && obs.screen.hand.some((h) => h.uid === local.aim) ? local.aim : null }),
  cancel,
  // G2: the plans of the acts this run has left, over a reload (`Local.plans`); a save with none reads as none, and a
  // plan that does not read whole is dropped (history.tsx `readPlans`).
  kept: {
    write: (local) => ({ plans: local.plans ?? [] }),
    read: (raw) => ({ ...NONE, plans: readPlans(typeof raw === "object" && raw !== null ? (raw as { readonly plans?: unknown }).plans : undefined) }),
  },
  // G2: this device's past videos and the Site's book (`Local.history`).
  device: {
    write: (local) => writeHistory(local.history ?? NO_HISTORY),
    read: (raw, local) => ({ ...local, history: readHistory(raw) }),
    // The cover has PAST VIDEOS where there are any and THE BOOK where it holds a page (cover.tsx).
    titles: [
      { has: [HELD.videos, HELD.book], as: { videos: [A_VIDEO], book: ["warden"] } },
      { has: [HELD.videos], as: { videos: [A_VIDEO], book: [] } },
      { has: [HELD.book], as: { videos: [], book: ["warden"] } },
    ],
  },
};

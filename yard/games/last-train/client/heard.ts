// What the train and its foes are heard to do, laid onto the beats that show it (beats.tsx): which body a blow has, what
// struck it, who speaks before he strikes and how he falls, what holds, what breaks, and what becomes of the train. It
// reads the beats and never a time of its own, so a sound is where its picture is, whatever the beats come to be.

import type { Beat, CueTable, FigureId, SoundAsk } from "../../../packages/shell/src/game.ts";
import { isBlock } from "../../../packages/shell/src/game.ts";
import { LANDS } from "../audio/blows.ts";
import type { Size, Stuff } from "../audio/blows.ts";
import type { Mark } from "../audio/marks.ts";
import type { Fall, Voice } from "../audio/voices.ts";
import { SPEAKS_MS } from "../audio/voices.ts";
import { STRENGTH } from "../content/foes.ts";
import { game } from "../content/index.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { TRAIN, flatActs } from "../mechanics/types.ts";
import type { Sound } from "./audio.ts";
import type { LtEvent, LtObs, Shape } from "./shape.tsx";
import { FIG } from "./shape.tsx";

type Table = CueTable<Shape>;
type At = Parameters<Table["beats"]>[1];
type Told = Parameters<Table["beats"]>[0];
type Strike = keyof typeof LANDS;
type SoundBeat = Extract<Beat, { readonly beat: "sound" }>;

// ---- who sounds like what -----------------------------------------------------------------------------------------------

type Foe = {
  readonly voice: Voice;
  /** What a blow on him lands on. */
  readonly on: Stuff;
  readonly falls: Fall;
  /** What he strikes with, where his move does not say (`BY_HOW`), or whatever it says. */
  readonly by?: Strike | "ram";
  /** How large he is beside others of his voice: under 1 lower and slower. */
  readonly rate?: number;
};

const MAN: Foe = { voice: "voice.man", on: "flesh", falls: "falls.man" };
const CLERK: Foe = { voice: "voice.clerk", on: "flesh", falls: "falls.man", by: "by.stamp" };
const RIDER: Foe = { voice: "voice.horse", on: "hide", falls: "falls.horse", by: "by.whip" };
const ENGINE: Foe = { voice: "voice.engine", on: "iron", falls: "falls.engine", by: "ram" };
const MACHINE: Foe = { voice: "voice.machine", on: "iron", falls: "falls.machine" };

/** Every kind of foe there is, by what he is drawn as. */
export const FOES: Readonly<Record<string, Foe>> = {
  yard_bull: { voice: "voice.bull", on: "hide", falls: "falls.beast", by: "by.club" },
  heeler: { voice: "voice.dog", on: "hide", falls: "falls.dog", by: "by.jaws" },
  brand_hand: { ...MAN, by: "by.fire" },
  brand_hand_rear: { ...MAN, by: "by.fire" },
  fence_rider: { ...RIDER, rate: 1.16 },
  rustler: { ...MAN, rate: 1.12 },
  cow_tipper: { ...MAN, rate: 0.82 },
  notice_imp: { ...CLERK, rate: 1.15 },
  gandy_dancer: { ...MAN, rate: 0.9, by: "by.club" },
  // He wears a barrel.
  rodeo_clown: { voice: "voice.clown", on: "wood", falls: "falls.man", by: "by.club" },
  bronc_rider: RIDER,
  brand_inspector: { ...CLERK, rate: 0.86, by: "by.fire" },
  ramrod: { voice: "voice.ram", on: "hide", falls: "falls.beast", by: "by.club" },
  milk_train: { ...ENGINE, voice: "voice.milk" },
  hangman: { ...ENGINE, rate: 0.9 },
  hook_car: { voice: "voice.crane", on: "iron", falls: "falls.machine", by: "by.hook" },

  model_one: MACHINE,
  rail_gang: { ...MAN, rate: 0.94, by: "by.club" },
  committee_man: CLERK,
  // An armchair, and a very small man in it.
  chair: { ...CLERK, on: "wood", rate: 1.2 },
  wire_stringer: { voice: "voice.wire", on: "wood", falls: "falls.machine", by: "by.whip" },
  fence: { voice: "voice.wire", on: "wood", falls: "falls.machine", by: "by.whip", rate: 1.2 },
  repo_man: { ...MAN, rate: 0.95 },
  bailiff: { ...CLERK, rate: 0.8 },
  slag_ladle: { ...MACHINE, voice: "voice.ladle", by: "by.fire" },
  tuba: { voice: "voice.tuba", on: "iron", falls: "falls.machine" },
  drum: { voice: "voice.drum", on: "hide", falls: "falls.man" },
  cold_front: { voice: "voice.cold", on: "flesh", falls: "falls.man" },
  model_two: { ...MACHINE, rate: 0.8, by: "by.hammer" },
  auditor: { ...CLERK, rate: 0.92 },
  turntable: { ...MACHINE, voice: "voice.horn" },
  company_town: { ...ENGINE, rate: 0.78 },
  town_model: { ...MACHINE, voice: "voice.motor", rate: 1.15 },

  outrider: RIDER,
  outrider_white: { ...RIDER, rate: 1.06 },
  outrider_yellow: { ...RIDER, rate: 0.94 },
  tie_burner: { ...MAN, rate: 0.88, by: "by.fire" },
  coyote: { voice: "voice.coyote", on: "hide", falls: "falls.dog", by: "by.jaws" },
  hound: { voice: "voice.hound", on: "hide", falls: "falls.dog", by: "by.jaws", rate: 0.9 },
  night_rider: { ...RIDER, voice: "voice.hush" },
  night_herd: { voice: "voice.herd", on: "hide", falls: "falls.beast", by: "by.club" },
  vulture: { voice: "voice.bird", on: "hide", falls: "falls.bird", by: "by.jaws" },
  mail_engine: { ...ENGINE, rate: 1.2 },
  gun_car: { voice: "voice.crane", on: "iron", falls: "falls.machine", by: "by.gun" },
  mail_van: { ...MACHINE, voice: "voice.motor", on: "wood", rate: 0.84 },
  drover: { ...RIDER, rate: 0.84 },
  trestle_foreman: { ...MAN, on: "wood", rate: 0.8, by: "by.club" },
  sawyer: { voice: "voice.saw", on: "hide", falls: "falls.beast", rate: 1.1 },
  hangmans_widow: { ...ENGINE, rate: 1.1 },
  her_hook: { voice: "voice.crane", on: "iron", falls: "falls.machine", by: "by.hook", rate: 1.12 },
  devil: { ...RIDER, voice: "voice.devil" },
  devil_aboard: { voice: "voice.devil", on: "flesh", falls: "falls.devil", by: "by.whip" },
};

/** How a foe's hits are done (content `how`), heard. */
const BY_HOW: Readonly<Record<string, Strike>> = { club: "by.club", fist: "by.club", bite: "by.jaws", flame: "by.fire", gun: "by.gun", hook: "by.hook", knife: "by.whip", reach: "by.whip", water: "by.steam" };

/** How long the Devil is let be before he strikes, ms, and how far the music goes for it: there is nothing to hear, and that is what is heard. */
const SILENCE = { ms: 450, dip: 24, again: [130, 260] } as const;

/** What a carriage, or Daisy with a card, strikes with, by the card's kind; any other by what it runs on. */
const BY_CARD: Readonly<Record<string, Strike>> = {
  headbutt: "by.brow", ram: "by.brow", cowcatcher: "by.brow", cow_tipping: "by.brow", stampede: "by.brow", cowlossus: "by.brow", mad_cow: "by.brow", bull_bar: "by.brow", get_off_my_train: "by.brow",
  buckshot: "by.shot", buffalo_gun: "by.shot", rivet_gun: "by.shot", slag_shot: "by.shot", powder_car: "by.shot", slingshot: "by.whip", cattle_prod: "by.whip",
  steam_hammer: "by.hammer", trip_hammer: "by.hammer", ratchet: "by.hammer", crankshaft: "by.hammer", flywheel: "by.hammer", coupling_rod: "by.hammer",
  wrecking_crane: "by.hook", ticket_punch: "by.stamp", moving_violation: "by.stamp",
};
export function strikesWith(kind: string | null): Strike {
  const own = BY_CARD[kind ?? ""];
  if (own !== undefined) return own;
  const k = (KINDS as Readonly<Record<string, (typeof KINDS)[keyof typeof KINDS] | undefined>>)[kind ?? ""];
  if (k === undefined) return "by.iron";
  if (k.paint === "ash") return "by.fire";
  return flatActs([...k.played[0], ...k.coupled[0]]).some((a) => a.do === "heat" || (a.do === "spend" && a.what === undefined)) ? "by.steam" : "by.iron";
}

// ---- what a cue holds -------------------------------------------------------------------------------------------------

const ENEMIES = game.content.enemies as Readonly<Record<string, { readonly role: string; readonly pattern?: { readonly actions: readonly { readonly id: string; readonly how?: string }[] } } | undefined>>;

/** The foe a figure is, as the step saw it. */
function foeOf(who: FigureId, at: At): { readonly enemy: string; readonly action: string | null } | null {
  for (const o of [at.before?.inner, at.obs?.inner]) {
    const e = o?.screen.view === "encounter" ? o.screen.enemies.find((x) => FIG.foe(x.uid as number) === who) : undefined;
    if (e !== undefined) return { enemy: e.enemy, action: e.intent?.action ?? null };
  }
  return null;
}

const isFoe = (who: FigureId): boolean => /^e\d+$/.test(who);
const isCar = (who: FigureId): boolean => who.startsWith("car:");
const kindOf = (who: FigureId, at: At): Foe => FOES[foeOf(who, at)?.enemy ?? ""] ?? MAN;
const stuffOf = (who: FigureId, at: At): Stuff => (isFoe(who) ? kindOf(who, at).on : isCar(who) ? "wood" : "boiler");

/** A scratch (to 5), a hit (to 14), a heavy blow (to 29), and one that crushes, or fells. */
export const sizeOf = (n: number, fells = false): Size => (fells || n >= 30 ? 3 : n >= 15 ? 2 : n >= 6 ? 1 : 0);

const ask = (sound: Sound, how: Omit<SoundAsk, "sound"> = {}): SoundBeat => ({ beat: "sound", sound, ...how });

/** Those a cue's block fells, by what is told after the blow of it. */
function felled(cue: Told): ReadonlySet<FigureId> {
  if (cue.t !== "event") return new Set();
  const told = cue.within.at(-1)?.children.filter((x): x is LtEvent => !isBlock(x)) ?? [];
  const out = new Set<FigureId>();
  for (const e of told.slice(told.indexOf(cue.event) + 1)) {
    const x = e as { readonly e: string; readonly after?: number; readonly unit?: { readonly unit: string; readonly enemy?: number } };
    if (x.e === "hit" || x.e === "words") break;
    if (x.e === "hp" && (x.after ?? 1) <= 0 && x.unit?.unit === "enemy") out.add(FIG.foe(x.unit.enemy!));
  }
  return out;
}

/** Whether what a foe's hit has left goes on past Block, to a carriage or to Daisy (shape.tsx `SoakEvent`, `ThroughEvent`). */
const goesOn = (cue: Told): boolean => cue.t === "event" && cue.event.e === "hit" && ((cue.event as { readonly taken?: number }).taken ?? 0) > 0;
/** What Block had taken of a hit whose rest is shown in the same beat. */
const partHeld = (cue: Told): boolean => {
  if (cue.t !== "event" || cue.event.e !== "hit") return false;
  const h = cue.event as { readonly amount: number; readonly absorbed: number };
  return h.absorbed > 0 && h.amount > h.absorbed;
};

/** The train's word that a carriage is off it, by whatever took it. */
const LOST: ReadonlySet<string> = new Set(["loose", "saved", "pull", "tip", "cut", "kick"]);
const mechIn = (cue: Told): string | null => (cue.t === "event" && cue.event.e === "mech" && (cue.event as { readonly by?: string }).by === TRAIN ? (cue.event as { readonly ev: string }).ev : null);
/** Whether a carriage goes off the train in this cue: where the picture has it torn off (scenery `torn`), else where its card leaves. */
const isTorn = (cue: Told, beats: readonly Beat[]): boolean =>
  beats.some((b) => b.beat === "scenery" && b.cue === "torn") || (LOST.has(mechIn(cue) ?? "") && beats.some((b) => b.beat === "card" && b.from.startsWith("car:") && b.to === "discard"));

// ---- the beats, heard -------------------------------------------------------------------------------------------------

/** How much of each sound is left on a carriage's second turn of the train, and on every one after: they go by at twice the pace, and at four times. */
const QUIETER = (pace: number): number => (pace >= 4 ? -6 : pace >= 2 ? -3 : 0);

/** The blows of a cue: one body for each thing struck, the first whole and any other a moment after it, under it. */
function blows(cue: Told, at: At, beats: readonly Beat[], how: Omit<SoundAsk, "sound">): readonly SoundBeat[] {
  const fells = felled(cue);
  const out: SoundBeat[] = [];
  const heard = new Set<Stuff>();
  const hits = beats.filter((b): b is Extract<Beat, { readonly beat: "hit" }> => b.beat === "hit" && b.amount > 0);
  const gain = how.gain ?? 0;
  if (hits.length > 0 && hits.every((b) => b.blocked)) {
    const most = Math.max(...hits.map((b) => b.amount));
    // It rings and holds; or there is more to come than it holds, and it breaks.
    return [goesOn(cue) ? ask("held.breaks", { ...how, dip: 4 }) : ask(`held.${Math.min(2, sizeOf(most)) as 0 | 1 | 2}`, { ...how, dip: 2 + 2 * Math.min(2, sizeOf(most)) })];
  }
  const held = partHeld(cue);
  if (held) out.push(ask("held.breaks", { ...how, gain: gain - 3 }));
  for (const b of [...hits].sort((x, y) => y.amount - x.amount)) {
    const on = stuffOf(b.who, at);
    if (b.blocked || heard.has(on)) continue;
    const i = heard.size;
    heard.add(on);
    out.push(ask(`${on}.${sizeOf(b.amount, fells.has(b.who))}`, { ...how, gain: gain - 3 * i, ...(held || i > 0 ? { after: (held ? 45 : 0) + 22 * i } : {}) }));
  }
  return out;
}

/** What the train strikes with, on its way as the blow lands. */
function trainStrikes(b: Extract<Beat, { readonly beat: "attack" }>, beats: readonly Beat[]): readonly SoundBeat[] {
  const pace = beats.find((x): x is Extract<Beat, { readonly beat: "pace" }> => x.beat === "pace")?.rate ?? 1;
  // Past twice the pace there is no room for it before the blow.
  if (pace >= 4) return [];
  const by = strikesWith(beats.find((x): x is Extract<Beat, { readonly beat: "pose" }> => x.beat === "pose" && x.who === b.who)?.pose ?? null);
  return [ask(by, { lands: LANDS[by], gain: QUIETER(pace) })];
}

/** A foe's turn: he is heard, then his blow. */
function foeActs(who: FigureId, at: At, hits: boolean): readonly Beat[] {
  const foe = foeOf(who, at);
  const it = FOES[foe?.enemy ?? ""] ?? MAN;
  const rate = it.rate ?? 1;
  if (!hits) return it.voice === "voice.devil" ? [ask(it.voice)] : [ask(it.voice, { rate: rate * 1.04, gain: -7 })];
  const how = ENEMIES[foe?.enemy ?? ""]?.pattern?.actions.find((a) => a.id === foe?.action)?.how;
  const by = it.by ?? BY_HOW[how ?? ""] ?? "by.club";
  const strike = by === "ram" ? ask("train.couple", { lands: 0, rate: 0.72, gain: -4 }) : ask(by, { lands: LANDS[by] });
  if (it.voice === "voice.devil") return [{ beat: "hold", ms: SILENCE.ms }, ask(it.voice, { dip: SILENCE.dip }), ...SILENCE.again.map((after) => ask(it.voice, { after, gain: -24, dip: SILENCE.dip })), strike];
  // His cue is as long as it takes to hear who he is, however slowly he says it.
  return [{ beat: "hold", ms: SPEAKS_MS }, ask(it.voice, { lands: SPEAKS_MS * rate, rate, gain: 2.5, dip: 3 }), strike];
}

/** What is laid on a figure, by its glyph; anything else is harm. */
const MARK: Readonly<Record<string, Mark>> = { heat: "mark.heat", drag: "mark.drag", [STRENGTH]: "mark.strong" };

/** Which of the cue's own sounds stand no longer: what this file says in their place. */
const REPLACED: ReadonlySet<string> = new Set(["hit.attack", "hit.blocked"] satisfies Sound[]);

export function withSound(cue: Told, at: At, beats: readonly Beat[]): readonly Beat[] {
  if (beats.length === 0) return beats;
  const torn = isTorn(cue, beats);
  const out: Beat[] = [];
  let how: Omit<SoundAsk, "sound"> = {};
  for (const b of beats) {
    if (b.beat === "sound" && REPLACED.has(b.sound)) {
      // How loud and how high this one is to be, by how often the train has gone by already (beats.tsx `hurried`).
      how = { ...(b.rate === undefined ? {} : { rate: b.rate }), ...(b.gain === undefined ? {} : { gain: b.gain }) };
      continue;
    }
    if (b.beat === "sound" && b.sound === "status.bleed") {
      out.push({ ...b, sound: "mark.heals" satisfies Sound });
      continue;
    }
    // A carriage torn off is no card put away.
    if (torn && b.beat === "sound" && b.sound === "card.slide") continue;
    out.push(b);
  }
  out.push(...blows(cue, at, beats, how));
  if (torn) out.push(ask("train.torn", { dip: 10 }));
  if (mechIn(cue) === "hook") out.push(ask("train.hooked", { dip: 6 }));
  let turns: FigureId | null = null;
  let strikes = false;
  for (const b of beats) {
    if (b.beat === "turn" && b.who !== null && isFoe(b.who)) turns = b.who;
    if (b.beat === "attack" && b.hits > 0) {
      strikes = true;
      if (!isFoe(b.who)) out.push(...trainStrikes(b, beats));
    }
    if (b.beat === "guard") out.push(ask(`plates.${b.amount >= 13 ? 2 : b.amount >= 6 ? 1 : 0}`, isFoe(b.who) ? { rate: 0.84, gain: -5 } : {}));
    // Between fights the page says itself when her health is heard: as it gets to the bar.
    if (b.beat === "heal" && !out.some((x) => x.beat === "sound" && x.sound === "mark.heals")) out.push(ask("mark.heals"));
    if (b.beat === "status" && b.delta > 0) out.push(ask(MARK[b.glyph] ?? "mark.harm"));
    if (b.beat === "defeat") {
      const it = kindOf(b.who, at);
      out.push(ask(it.falls, { rate: it.rate ?? 1, dip: b.weight === "boss" ? 14 : 8 }));
    }
    if (b.beat === "arrive" && isFoe(b.who)) {
      const it = kindOf(b.who, at);
      out.push(ask(it.voice, { rate: it.rate ?? 1, gain: -4 }));
    }
    if (b.beat === "scenery" && b.cue === "highball") out.push(ask("train.clatter", { after: (b.after ?? 0) + 60, real: true }));
    if (b.beat === "scenery" && b.cue === "wide") out.push(ask("train.roar", { after: 260, real: true }));
  }
  if (turns !== null) out.push(...foeActs(turns, at, strikes));
  return out;
}

/** The cue table with what each cue is heard as. */
export const heardIn = (table: Table): Table => ({ ...table, beats: (cue, at) => withSound(cue, at, table.beats(cue, at)) });

/** Who waits in a fight, as its page comes: the first of them says so. */
export function waits(o: LtObs | null): SoundAsk | null {
  if (o === null || o.inner.screen.view !== "encounter") return null;
  const it = FOES[o.inner.screen.enemies[0]?.enemy ?? ""];
  return it === undefined ? null : { sound: it.voice, rate: it.rate ?? 1, gain: -3, after: 520 };
}

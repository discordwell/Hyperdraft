// What the train and its foes are heard to do, laid onto the beats that show it (beats.tsx): which body a blow has, what
// struck it, who speaks before he strikes and how he falls, what holds, what breaks, and what becomes of the train. It
// reads the beats and never a time of its own, so a sound is where its picture is, whatever the beats come to be.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Beat, Block, CueTable, FigureId, SoundAsk } from "../../../packages/shell/src/game.ts";
import { isBlock } from "../../../packages/shell/src/game.ts";
import { hashString } from "../../../packages/shell/src/audio/synth.ts";
import { BLOWS, LANDS } from "../audio/blows.ts";
import type { Stuff } from "../audio/blows.ts";
import type { Give } from "../audio/gives.ts";
import type { Fall, Voice } from "../audio/voices.ts";
import { SPEAKS_MS, VOICES, thrownBy } from "../audio/voices.ts";
import { STRENGTH } from "../content/foes.ts";
import type { Ground } from "../content/foes/rows.ts";
import type { FoeKey } from "../content/keys.ts";
import { standsOf } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { TRAIN, flatActs } from "../mechanics/types.ts";
import type { Sound } from "./audio.ts";
import { nearEnd } from "./beds.ts";
import { UP_AGAIN_MS } from "./arrival.ts";
import type { Shot, Size } from "./blow.ts";
import { LAYS_MS, PLATE_SITS_MS, POPS_MS, TEARS_MS, shotOf, sizeOf, sizeTold } from "./blow.ts";
import { GAIN_MS } from "./gains.tsx";
import { COAL, isThrownSign } from "./thrown.tsx";
import type { Stumbler } from "./rail/ride.ts";
import { flungOf } from "./flung.ts";
import { CLANKS_MS, gaitOf, stumblerOf } from "./rail/ride.ts";
import type { LtEvent, Shape } from "./shape.tsx";
import { FIG } from "./shape.tsx";
import { BOSSES } from "./said.ts";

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
  readonly by?: Strike;
  /** How large he is beside others of his voice: under 1 lower and slower. */
  readonly rate?: number;
  /** They come in packs, each with a throat of his own (`PACK`). */
  readonly pack?: true;
};

const MAN: Foe = { voice: "voice.man", on: "flesh", falls: "falls.man" };
const CLERK: Foe = { voice: "voice.clerk", on: "flesh", falls: "falls.man", by: "by.stamp" };
const RIDER: Foe = { voice: "voice.horse", on: "hide", falls: "falls.horse", by: "by.whip" };
const ENGINE: Foe = { voice: "voice.engine", on: "iron", falls: "falls.engine", by: "by.steam" };
const MACHINE: Foe = { voice: "voice.machine", on: "iron", falls: "falls.machine", by: "by.iron" };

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
  // Her chips land as a club does, and her boat is of wood.
  riverboat_queen: { ...ENGINE, on: "wood", rate: 0.82, by: "by.club" },

  // A gramophone's horn for his patter, a wagon of boards, and a fairground mallet.
  medicine_show: { voice: "voice.horn", on: "wood", falls: "falls.machine", by: "by.club", rate: 1.12 },

  model_one: MACHINE,
  rail_gang: { ...MAN, rate: 0.94, by: "by.club" },
  committee_man: CLERK,
  // An old man on a throne, and the bell he strikes with.
  chair: { ...CLERK, on: "wood", by: "by.hammer", rate: 1.2 },
  wire_stringer: { voice: "voice.wire", on: "wood", falls: "falls.machine", by: "by.whip" },
  fence: { voice: "voice.wire", on: "wood", falls: "falls.machine", by: "by.whip", rate: 1.2 },
  repo_man: { ...MAN, rate: 0.95 },
  bailiff: { ...CLERK, rate: 0.8 },
  slag_ladle: { ...MACHINE, voice: "voice.ladle", by: "by.fire" },
  tuba: { voice: "voice.tuba", on: "iron", falls: "falls.machine" },
  drum: { voice: "voice.drum", on: "hide", falls: "falls.man" },
  cold_front: { voice: "voice.cold", on: "wood", falls: "falls.machine", by: "by.club" },
  model_two: { ...MACHINE, rate: 0.8, by: "by.hammer" },
  auditor: { ...CLERK, rate: 0.92 },
  turntable: { ...MACHINE, rate: 0.9, by: "by.club" },
  company_town: { ...ENGINE, rate: 0.78 },
  bessemer: { ...ENGINE, rate: 0.7, by: "by.fire" },
  copy_works: { ...MACHINE, rate: 0.82, by: "by.hammer" },
  town_model: { ...MACHINE, rate: 1.15, by: "by.hammer" },
  company_house: { voice: "voice.horn", on: "wood", falls: "falls.machine" },

  outrider: RIDER,
  outrider_white: { ...RIDER, rate: 1.06 },
  outrider_yellow: { ...RIDER, rate: 0.94 },
  tie_burner: { ...MAN, rate: 0.88, by: "by.fire" },
  coyote: { voice: "voice.coyote", on: "hide", falls: "falls.dog", by: "by.jaws" },
  hound: { voice: "voice.hound", on: "hide", falls: "falls.dog", by: "by.jaws", rate: 0.9, pack: true },
  night_rider: { ...RIDER, voice: "voice.hush" },
  night_herd: { voice: "voice.herd", on: "hide", falls: "falls.beast", by: "by.club" },
  vulture: { voice: "voice.bird", on: "hide", falls: "falls.bird", by: "by.jaws" },
  mail_engine: { ...ENGINE, rate: 1.2, by: "by.fire" },
  gun_car: { voice: "voice.crane", on: "iron", falls: "falls.machine", by: "by.gun" },
  mail_van: { ...MACHINE, voice: "voice.motor", on: "wood", by: "by.club", rate: 0.84 },
  drover: { ...RIDER, rate: 0.84 },
  trestle_foreman: { ...MAN, rate: 0.8, by: "by.club" },
  sawyer: { voice: "voice.saw", on: "hide", falls: "falls.beast", rate: 1.1 },
  hangmans_widow: { ...ENGINE, rate: 1.1 },
  her_hook: { voice: "voice.crane", on: "iron", falls: "falls.machine", by: "by.hook", rate: 1.12 },
  devil_table: { voice: "voice.devil", on: "iron", falls: "falls.machine" },
  devil: { ...RIDER, voice: "voice.devil" },
  devil_aboard: { voice: "voice.devil", on: "flesh", falls: "falls.devil", by: "by.whip" },
  devil_moon: { voice: "voice.devil", on: "flesh", falls: "falls.devil", by: "by.whip" },
};

/** One with no row here yet: a boss by what it goes on (content/foes/rows.ts `stands`), any other a man. */
const BY_GROUND: Readonly<Record<Ground, Foe>> = { rails: ENGINE, road: MACHINE, water: ENGINE, sky: { voice: "voice.cold", on: "iron", falls: "falls.machine" } };
export const foeHeard = (enemy: string): Foe => {
  const on = standsOf(enemy)?.on;
  return FOES[enemy] ?? (on === undefined ? MAN : BY_GROUND[on]);
};

type GoesBy = { readonly lies: Sound; readonly parts: readonly (readonly [sound: Sound, after: number, how?: Omit<SoundAsk, "sound" | "after">])[] };
/**
 * How an act's boss goes, part by part (rail/falls.ts), each so many ms of the stage from his fall on; and what is heard
 * where the page stands still and he only lies there. The music stops with the Devil's horse, and comes back with his hat.
 */
const GOES_BY: Readonly<Record<string, GoesBy>> = {
  hangman: { lies: "goes.bursts", parts: [["goes.bell", 0, { dip: 14 }], ["goes.screams", 60], ["goes.ploughs", 217, { dip: 10 }], ["goes.bursts", 640, { dip: 18 }]] },
  hook_car: { lies: "falls.machine", parts: [["train.couple", 310, { rate: 0.8 }], ["falls.machine", 610]] },
  company_town: { lies: "goes.bursts", parts: [["goes.screams", 0, { dip: 14, rate: 0.86, gain: -3 }], ["goes.house", 340, { dip: 8 }], ["goes.house", 600, { rate: 0.92, dip: 8 }], ["goes.ploughs", 820, { gain: -2 }], ["goes.bursts", 1000, { rate: 0.94, dip: 18 }]] },
  // Its boards come down, and her wheels go over them.
  company_house: { lies: "goes.house", parts: [["goes.house", 60, { dip: 8 }], ["train.clatter", 430]] },
  bessemer: { lies: "goes.bursts", parts: [["goes.screams", 0, { dip: 14, rate: 0.7, gain: -2 }], ["goes.house", 60, { rate: 0.8, dip: 8 }], ["goes.bursts", 360, { rate: 0.86, dip: 18 }], ["goes.ploughs", 460, { gain: -2 }], ["train.couple", 580, { rate: 0.7 }]] },
  copy_works: { lies: "goes.house", parts: [["voice.machine", 0, { dip: 14, rate: 0.8 }], ["by.hammer", 310, { rate: 1.1, dip: 6 }], ["fire.catch", 370, { rate: 0.8 }], ["goes.screams", 830, { rate: 0.7, gain: -5 }], ["goes.house", 1300, { rate: 0.86, dip: 16 }], ["goes.ploughs", 1910, { gain: -5 }]] },
  // His carriage rolls back past hers, and her whistle goes after it.
  devil_table: { lies: "train.torn", parts: [["train.brake", 0, { rate: 0.8, dip: 14 }], ["train.clatter", 700, { rate: 0.7, gain: -2 }], ["train.clatter", 1250, { rate: 0.62, gain: -6 }], ["whistle.long", 1500, { dip: 10 }]] },
  riverboat_queen: { lies: "goes.bursts", parts: [["whistle.long", 0, { rate: 0.8, gain: -6, dip: 14 }], ["goes.bursts", 170, { rate: 1.1, dip: 18 }], ["goes.house", 390, { dip: 8 }], ["goes.ploughs", 630], ["falls.machine", 900, { rate: 0.85, gain: -3 }]] },
  // His corks, each a little higher than the one before; he sits down in the road; his wagon goes over and the great flask is on him; and what that does to him.
  medicine_show: { lies: "goes.house", parts: [["voice.clown", 0, { dip: 14, rate: 0.9 }], ...POPS_MS.map((t, i): GoesBy["parts"][number] => ["by.shot", t, { rate: 1.5 + 0.09 * i, gain: -5 }]), ["goes.thrown", 900], ["goes.house", 1480, { dip: 16 }], ["goes.bursts", 1480, { rate: 1.35, gain: -3 }], ["voice.tuba", 1660, { rate: 0.62, gain: -2 }], ["voice.clown", 2060, { rate: 0.75, gain: -4 }]] },
  devil: { lies: "goes.horse", parts: [["goes.horse", 0, { alone: UP_AGAIN_MS + 250 }], ["goes.thrown", 480], ["goes.hat", UP_AGAIN_MS]] },
  devil_aboard: { lies: "goes.devil", parts: [["falls.devil", 0, { dip: 14 }], ["goes.devil", 700, { dip: 18 }], ["whistle.long", 1050, { gain: -5 }]] },
  // He drops, and she whistles as she takes the moon; a cow is heard at the top of it, and each carriage as it is down again.
  devil_moon: { lies: "goes.devil", parts: [["falls.devil", 0, { dip: 10, gain: -4 }], ["whistle.long", 520, { dip: 14 }], ["cow.moo", 1060, { rate: 0.9 }], ...[1150, 1290, 1430, 1570, 1710].map((after, i) => ["train.couple", after, { rate: 0.82 + 0.05 * i, gain: -2 }] as const), ["train.clatter", 1800]] },
} satisfies Partial<Record<FoeKey, GoesBy>>;
/** A boss with no fall of its own yet (rail/falls.ts `fallOf`). */
const GOES_DOWN: GoesBy = { lies: "goes.bursts", parts: [["goes.screams", 200, { dip: 14 }], ["goes.ploughs", 500, { dip: 10 }], ["goes.bursts", 900, { dip: 18 }]] };

/** How a foe's hits are done (content `how`), heard. */
const BY_HOW: Readonly<Record<string, Strike>> = { club: "by.club", fist: "by.club", bite: "by.jaws", flame: "by.fire", gun: "by.gun", hook: "by.hook", knife: "by.whip", reach: "by.whip", water: "by.steam" };

/** How long the Devil is let be before he strikes, ms, and how far the music goes for it: there is nothing to hear, and that is what is heard. */
const SILENCE = { ms: 450, dip: 24, again: [130, 260] } as const;

/** What a card that throws steam, embers or shot (blow.ts `shotOf`) strikes with, where that is not by what it runs on. */
const BY_CARD: Readonly<Record<string, Strike>> = { cowcatcher: "by.brow", slingshot: "by.whip", coupling_rod: "by.hammer" };
const BY_SHOT: Readonly<Record<Shot, Strike>> = { iron: "by.iron", steam: "by.steam", shot: "by.shot", ember: "by.fire" };
/** What a carriage, or Daisy with a card, strikes with: what is seen to come at him (flung.ts), or else crosses to him (blow.ts). */
export function strikesWith(kind: string | null, played = false): Strike {
  return flungOf(kind, played)?.by ?? BY_CARD[kind ?? ""] ?? BY_SHOT[shotOf(kind)];
}

// ---- what a cue holds -------------------------------------------------------------------------------------------------

const ENEMIES = game.content.enemies as Readonly<Record<string, { readonly role: string; readonly pattern?: { readonly actions: readonly { readonly id: string; readonly how?: string }[] } } | undefined>>;

/** The foe a figure is, as the step saw it. */
function foeOf(who: FigureId, at: At): { readonly enemy: string; readonly action: string | null; readonly hp: number } | null {
  for (const o of [at.before?.inner, at.obs?.inner]) {
    const e = o?.screen.view === "encounter" ? o.screen.enemies.find((x) => FIG.foe(x.uid as number) === who) : undefined;
    if (e !== undefined) return { enemy: e.enemy, action: e.intent?.action ?? null, hp: e.hp };
  }
  return null;
}

/** The case of the fight a step is in, or "". */
const caseOf = (at: At): string => (at.obs?.inner.screen.view === "encounter" ? (at.obs.inner.screen.case.id as string) : "");

/** A foe's own voice. */
export function voiceOf(enemy: string, how: Omit<SoundAsk, "sound"> = {}): SoundAsk {
  const it = foeHeard(enemy);
  return { sound: it.voice, rate: it.rate ?? 1, ...how };
}

const isFoe = (who: FigureId): boolean => /^e\d+$/.test(who);
const isCar = (who: FigureId): boolean => who.startsWith("car:");
const kindOf = (who: FigureId, at: At): Foe => foeHeard(foeOf(who, at)?.enemy ?? "");
const stuffOf = (who: FigureId, at: At): Stuff => (isFoe(who) ? kindOf(who, at).on : isCar(who) ? "wood" : "boiler");

const ask = (sound: Sound, how: Omit<SoundAsk, "sound"> = {}): SoundBeat => ({ beat: "sound", sound, ...how });

/** Whether what a foe's hit has left goes on past Block, to a carriage or to Daisy (shape.tsx `SoakEvent`, `ThroughEvent`). */
const goesOn = (cue: Told): boolean => cue.t === "event" && cue.event.e === "hit" && ((cue.event as { readonly taken?: number }).taken ?? 0) > 0;
/** What Block had taken of a hit whose rest is shown in the same beat. */
const partHeld = (cue: Told): boolean => {
  if (cue.t !== "event" || cue.event.e !== "hit") return false;
  const h = cue.event as { readonly amount: number; readonly absorbed: number };
  return h.absorbed > 0 && h.amount > h.absorbed;
};

/** Whether the blow a cue tells is the one that ends the run: her health, told next, is gone. */
function isLast(cue: Told): boolean {
  if (cue.t !== "event") return false;
  const told = (cue.within.at(-1)?.children ?? []).filter((x): x is LtEvent => !isBlock(x));
  const hp = told.slice(told.indexOf(cue.event) + 1).find((x) => x.e === "hp") as Extract<GameEvent, { e: "hp" }> | undefined;
  return hp?.unit.unit === "player" && hp.after <= 0;
}

/** The train's word that a carriage is off it, by whatever took it. */
const LOST: ReadonlySet<string> = new Set(["loose", "saved", "pull", "tip", "cut", "kick"]);
const mechIn = (cue: Told): string | null => (cue.t === "event" && cue.event.e === "mech" && (cue.event as { readonly by?: string }).by === TRAIN ? (cue.event as { readonly ev: string }).ev : null);
/** Whether a carriage goes off the train in this cue: where the picture has it torn off (scenery `torn`), else where its card leaves. */
const isTorn = (cue: Told, beats: readonly Beat[]): boolean =>
  beats.some((b) => b.beat === "scenery" && b.cue === "torn") || (LOST.has(mechIn(cue) ?? "") && beats.some((b) => b.beat === "card" && b.from.startsWith("car:") && b.to === "discard"));

// ---- the beats, heard -------------------------------------------------------------------------------------------------

/** How much of each sound is left on a carriage's second turn of the train, and on every one after: they go by at twice the pace, and at four times. */
const QUIETER = (pace: number): number => (pace >= 4 ? -6 : pace >= 2 ? -3 : 0);

/** Her last blow: from it on there is no music, and her wheels are heard no more (audio.ts `hush`). */
const HER_LAST = { dip: 40, alone: 3000 } as const;

/**
 * What gives under one who is scratched (rail/stumble.ts), and how long after the blow it is heard, ms: as his foot or his
 * wheel is down again.
 */
const GIVES: Readonly<Record<Stumbler, { readonly sound: Give; readonly after: number; readonly rate?: number }>> = {
  dog: { sound: "gives.claws", after: 45 },
  runner: { sound: "gives.boots", after: 55 },
  rider: { sound: "gives.hooves", after: 60 },
  man: { sound: "gives.handcar", after: CLANKS_MS },
  post: { sound: "gives.handcar", after: CLANKS_MS },
  machine: { sound: "gives.springs", after: 55 },
  boat: { sound: "gives.hull", after: 60 },
  flier: { sound: "gives.wings", after: 40 },
};
/** `under`: how much quieter it is asked for than it is made, dB; `most`: how many kinds are heard for one cue. */
const GIVEN = { under: -3, most: 2 } as const;

/** What each comes down on after his own blow at her, or off a hard one of hers, heard as his picture lands (rail/bearing.ts): lower and fuller than when it only gives. */
const COMES_DOWN: Partial<Readonly<Record<Stumbler, { readonly sound: Give; readonly rate: number; readonly gain: number }>>> = {
  dog: { sound: "gives.paws", rate: 1, gain: -2 },
  runner: { sound: "gives.boots", rate: 0.9, gain: 0 },
  rider: { sound: "gives.hooves", rate: 0.88, gain: 0 },
  man: { sound: "gives.handcar", rate: 0.84, gain: 0 },
  post: { sound: "gives.handcar", rate: 0.74, gain: 0 },
};

/** The foe of that kind comes down beside her again: what is heard as his picture lands, or null for one who has nothing to come down on. */
export function comesDownOn(foe: string): SoundAsk | null {
  const how = COMES_DOWN[stumblerOf(`enemy/${foe}`) ?? "flier"];
  return how === undefined ? null : { sound: how.sound, rate: how.rate * (foeHeard(foe).rate ?? 1), gain: how.gain };
}
/** The handcar of `who`, one of `n` on the line, goes over a joint of the rail: each has its own height, and more of them are no louder. */
export const jointOn = (who: FigureId, n: number): SoundAsk => ({ sound: "gives.joint" satisfies Give, rate: JOINTS[hashString(who) % JOINTS.length]!, gain: -10 * Math.log10(Math.max(1, n)) });
/** A foe grown stronger is seen to draw himself up, from now on: the first in a fight, or one after him. */
export const strongHeard = (again: boolean): SoundAsk => ({ sound: "mark.strong" satisfies Sound, after: GAIN_MS.leaves, real: true, ...(again ? { gain: SAID_AGAIN } : {}) });

const JOINTS = [0.9, 1.06, 0.98, 1.14] as const;

/** One handcar gives no two times running at the same height. */
const CLANKS = [0.92, 0.97, 1.03] as const;
/** Which of them this is: how many blows like the step's first on him he had left as it began, and how many of the step's have landed on him since. */
function clankOf(cue: Told, b: Extract<Beat, { readonly beat: "hit" }>, hp: number): number {
  if (cue.t === "panel") return 1;
  const inside = (x: readonly (LtEvent | Block<LtEvent>)[]): readonly LtEvent[] => x.flatMap((e) => (isBlock(e) ? inside(e.children) : [e]));
  const his = inside(cue.within[0]?.children ?? []).flatMap((e) => (e.e === "hit" && e.target.unit === "enemy" && FIG.foe(e.target.uid as number) === b.who ? [e as Extract<GameEvent, { e: "hit" }>] : []));
  const now = cue.t === "event" ? Math.max(0, his.indexOf(cue.event as Extract<GameEvent, { e: "hit" }>)) : 0;
  return CLANKS[(Math.floor(hp / (his[0]?.amount ?? b.amount)) + now) % CLANKS.length]!;
}

/** What gives under those a cue scratches, one of a kind: the first time the train goes by, and not again on its later turns, which are heard quieter. */
function given(cue: Told, at: At, hits: readonly (Extract<Beat, { readonly beat: "hit" }>)[], how: Omit<SoundAsk, "sound">): readonly SoundBeat[] {
  if (at.level === "off" || (how.gain ?? 0) < 0) return [];
  const sounds = new Map<Sound, SoundBeat>();
  for (const b of hits) {
    if (b.light !== true || b.blocked || !isFoe(b.who)) continue;
    const { enemy = "", hp = 0 } = foeOf(b.who, at) ?? {};
    const aboard = Object.values(at.view.boarders).some((uid) => FIG.foe(uid) === b.who);
    const kind = stumblerOf(`enemy/${enemy}`, aboard);
    if (kind === null) continue;
    const { sound, after } = GIVES[aboard && kind === "man" ? "runner" : kind];
    if (!sounds.has(sound)) sounds.set(sound, ask(sound, { rate: (foeHeard(enemy).rate ?? 1) * (sound === "gives.handcar" ? clankOf(cue, b, hp) : 1), gain: GIVEN.under, after }));
  }
  return [...sounds.values()].slice(0, GIVEN.most);
}

/** The blows of a cue: one body for each thing struck, the first whole and any other a moment after it, under it. Where Block gives, iron tears, then the wound. */
function blows(cue: Told, at: At, beats: readonly Beat[], how: Omit<SoundAsk, "sound">): readonly SoundBeat[] {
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
  if (held) out.push(ask("held.breaks", how));
  for (const b of [...hits].sort((x, y) => y.amount - x.amount)) {
    const on = stuffOf(b.who, at);
    if (b.blocked || heard.has(on)) continue;
    const i = heard.size;
    heard.add(on);
    out.push(ask(`${on}.${sizeTold(b)}`, { ...how, gain: gain - 3 * i, ...(held ? { after: TEARS_MS + 22 * i, real: true } : i > 0 ? { after: 22 * i } : {}), ...(b.who === FIG.hero && isLast(cue) ? HER_LAST : {}) }));
  }
  out.push(...given(cue, at, hits, how));
  return out;
}

/** What the train strikes with, on its way as the blow lands. */
function trainStrikes(b: Extract<Beat, { readonly beat: "attack" }>, beats: readonly Beat[]): readonly SoundBeat[] {
  const pace = beats.find((x): x is Extract<Beat, { readonly beat: "pace" }> => x.beat === "pace")?.rate ?? 1;
  // Past twice the pace there is no room for it before the blow.
  if (pace >= 4) return [];
  const by = strikesWith(beats.find((x): x is Extract<Beat, { readonly beat: "pose" }> => x.beat === "pose" && x.who === b.who)?.pose ?? null, b.who === FIG.hero);
  return [ask(by, { lands: LANDS[by], gain: QUIETER(pace) })];
}

/**
 * The throats of a pack, one each, his for the whole fight: how high, and how loud. Regression (filmed, 2026-12-23): three
 * hounds howled with one voice, one after another, as one dog three times.
 */
const PACK = [{ rate: 1, gain: 0 }, { rate: 1.13, gain: -2.5 }, { rate: 0.88, gain: -1.5 }] as const;

/** A foe's turn: he is heard, then his blow. */
function foeActs(who: FigureId, at: At, hits: boolean): readonly Beat[] {
  const foe = foeOf(who, at);
  const it = foeHeard(foe?.enemy ?? "");
  const own = it.pack === true ? PACK[Number(who.slice(1)) % PACK.length]! : PACK[0];
  const rate = (it.rate ?? 1) * own.rate;
  if (!hits) return it.voice === "voice.devil" ? [ask(it.voice)] : [ask(it.voice, { rate: rate * 1.04, gain: -7 + own.gain })];
  const how = ENEMIES[foe?.enemy ?? ""]?.pattern?.actions.find((a) => a.id === foe?.action)?.how;
  const machine = gaitOf(foe?.enemy ?? "") === "wheels";
  const by = it.by ?? BY_HOW[how ?? ""] ?? (machine ? "by.iron" : "by.club");
  // A machine is stopped hard on its rail as what it strikes with lands (rail/drives.ts).
  const strike = [ask(by, { lands: LANDS[by] }), ...(machine ? [ask("train.couple", { lands: 10, rate: 0.72, gain: -8 })] : [])];
  if (it.voice === "voice.devil") return [{ beat: "hold", ms: SILENCE.ms }, ask(it.voice, { dip: SILENCE.dip }), ...SILENCE.again.map((after) => ask(it.voice, { after, gain: -24, dip: SILENCE.dip })), ...strike];
  // His cue is as long as it takes to hear who he is, however slowly he says it.
  return [{ beat: "hold", ms: SPEAKS_MS }, ask(it.voice, { lands: SPEAKS_MS * rate, rate, gain: 2.5 + own.gain, dip: 3 }), ...strike];
}

/** How much quieter what is said every turn is from the second time on, dB. */
const SAID_AGAIN = -6;
/** What is laid on a figure, by its glyph; anything else is harm. */
const MARK: Readonly<Record<string, Sound>> = { heat: "mark.heat", drag: "mark.drag", [COAL.falls]: "ash.cinder", [COAL.pours]: "ash.cinder", [STRENGTH]: "mark.strong" };

/**
 * Beside each sound's three takes: the same voice and the same blow come round the same only after fifteen (a hand's sounds
 * have as many: touch.ts). The blows of one card, or of one foe's turn, are all at one pitch.
 */
const WANDER = [1, 1.025, 0.975, 1.04, 0.985] as const;
const wanders = (sound: string): boolean => sound in VOICES || sound in BLOWS;
function wanderOf(cue: Told, at: At): number {
  if (cue.t === "panel") return 1;
  const [inside, beside] = cue.t === "block" ? [cue.block, cue.within.at(-1)] : [cue.within.at(-1), cue.within.at(-2)];
  const was = at.before?.inner;
  const foes = was?.screen.view === "encounter" ? [was.screen.turn, ...was.screen.enemies.map((e) => e.hp)] : [];
  return WANDER[hashString([inside?.block, inside?.label, inside === undefined ? 0 : beside?.children.indexOf(inside), was?.run.hp, ...foes].join()) % WANDER.length]!;
}

/** The size of the largest blow a block tells, or null with none. */
function mostOf(cue: Told): Size | null {
  if (cue.t !== "block") return null;
  const hits = cue.block.children.flatMap((x) => (!isBlock(x) && x.e === "hit" ? [(x as Extract<GameEvent, { e: "hit" }>).amount] : []));
  return hits.length === 0 ? null : sizeOf(Math.max(...hits));
}

/** Whether somebody in the fight had this on him before the step: it has been heard, and is said again under its breath. */
const known = (status: string, at: At): boolean => at.before?.inner.screen.view === "encounter" && at.before.inner.screen.enemies.some((e) => ((e.statuses as Readonly<Record<string, number | undefined>>)[status] ?? 0) > 0);

/** A cue's sounds as they are asked for: never the same twice running, no voice over the scratch it comes before, and what is said every turn softer from the second time on. */
function settled(cue: Told, at: At, beats: readonly Beat[]): readonly Beat[] {
  const scratch = mostOf(cue) === 0;
  return beats.map((b) => {
    if (b.beat !== "sound") return b;
    if (b.sound === ("mark.strong" satisfies Sound)) return known(STRENGTH, at) ? { ...b, gain: (b.gain ?? 0) + SAID_AGAIN } : b;
    if (!wanders(b.sound)) return b;
    const w = wanderOf(cue, at);
    // A voice begins as long before its blow at any pitch; a blow lands at its front.
    const says = b.sound in VOICES;
    return { ...b, rate: (b.rate ?? 1) * w, ...(says && b.lands !== undefined ? { lands: b.lands * w } : {}), ...(says && scratch ? { gain: (b.gain ?? 0) - 4 } : {}) };
  });
}

/** Which of the cue's own sounds stand no longer: what this file says in their place. */
const REPLACED: ReadonlySet<string> = new Set(["hit.attack", "hit.blocked"] satisfies Sound[]);

export function withSound(cue: Told, at: At, beats: readonly Beat[]): readonly Beat[] {
  if (beats.length === 0) return beats;
  const torn = isTorn(cue, beats);
  const she = at.before ?? at.obs;
  const spent = she !== null && nearEnd(she);
  const out: Beat[] = [];
  let how: Omit<SoundAsk, "sound"> = {};
  for (const b of beats) {
    if (b.beat === "sound" && REPLACED.has(b.sound)) {
      // How loud and how high this one is to be, by how often the train has gone by already (beats.tsx `hurried`).
      how = { ...(b.rate === undefined ? {} : { rate: b.rate }), ...(b.gain === undefined ? {} : { gain: b.gain }) };
      continue;
    }
    if (b.beat === "sound" && b.sound === "whistle.short" && spent) {
      out.push({ ...b, sound: "whistle.spent" satisfies Sound });
      continue;
    }
    // A carriage torn off is no card put away.
    if (torn && b.beat === "sound" && b.sound === "card.slide") continue;
    out.push(b);
  }
  out.push(...blows(cue, at, beats, how));
  if (torn) out.push(ask("train.torn", { dip: 6 }));
  if (mechIn(cue) === "hook") out.push(ask("train.hooked", { dip: 6 }));
  let turns: FigureId | null = null;
  let strikes = false;
  for (const b of beats) {
    // A card laid is heard as it is down on its flatcar.
    if (b.beat === "card" && b.to.startsWith("lay:")) out.push(ask("train.lay", { after: LAYS_MS }));
    if (b.beat === "turn" && b.who !== null && isFoe(b.who)) turns = b.who;
    if (b.beat === "attack" && b.hits > 0) {
      strikes = true;
      if (!isFoe(b.who)) out.push(...trainStrikes(b, beats));
    }
    if (b.beat === "guard") out.push(ask(`plates.${b.amount >= 13 ? 2 : b.amount >= 6 ? 1 : 0}`, isFoe(b.who) ? { rate: 0.84, gain: -5 } : at.level === "off" ? {} : { after: PLATE_SITS_MS, real: true }));
    // Between fights the page says itself when her health is heard: as it gets to the bar.
    if (b.beat === "heal" && !out.some((x) => x.beat === "sound" && x.sound === "mark.heals")) out.push(ask("mark.heals"));
    // One taken out of the ash pan is heard where it gets to, as a fitting's sign is, and one thrown away as a card is.
    if (b.beat === "status" && b.glyph === COAL.tossed) out.push(ask("card.slide"));
    // A foe's is heard as he is seen to draw himself up, which is when he is home from his blow (rail/bearing.ts).
    else if (b.beat === "status" && b.glyph === STRENGTH && isFoe(b.who) && at.level !== "off") continue;
    else if (b.beat === "status" && b.delta > 0 && b.glyph !== COAL.out && b.glyph !== COAL.fed && !isThrownSign(b.glyph)) out.push(ask(MARK[b.glyph] ?? "mark.harm", b.glyph === STRENGTH ? { after: GAIN_MS.leaves } : {}));
    if (b.beat === "defeat") {
      const it = kindOf(b.who, at);
      const goes = b.by === undefined ? undefined : (GOES_BY[foeOf(b.who, at)?.enemy ?? ""] ?? GOES_DOWN);
      // The last of them comes down beside her as she stops, and is heard to where he does (rail/down.ts).
      const last = at.level !== "off" && beats.some((x) => x.beat === "sound" && x.sound === ("case.closed" satisfies Sound));
      if (goes === undefined) out.push(ask(last ? thrownBy(it.falls) : it.falls, { rate: it.rate ?? 1, dip: b.weight === "boss" ? 14 : 8 }));
      else out.push(...(at.level === "off" ? [ask(goes.lies, { dip: 14 })] : goes.parts.map(([sound, after, how]) => ask(sound, { after, ...how }))));
    }
    // A boss is heard as he stands beside her, which the page knows (board.tsx).
    // One who comes by a move of his own is heard at the end of it.
    if (b.beat === "arrive" && isFoe(b.who) && !(at.view.inner.encounter?.turn === 0 && BOSSES.has(caseOf(at)))) out.push({ beat: "sound", ...voiceOf(foeOf(b.who, at)?.enemy ?? "", { gain: -4, ...(b.by === undefined ? {} : { after: b.by.ms }) }) });
    if (b.beat === "scenery" && b.cue === "highball") out.push(ask("train.clatter", { after: (b.after ?? 0) + 60, real: true }));
    if (b.beat === "scenery" && b.cue === "wide") out.push(ask("train.roar", { after: 260, real: true }));
  }
  if (turns !== null) out.push(...foeActs(turns, at, strikes));
  return settled(cue, at, out);
}

/** The cue table with what each cue is heard as. */
export const heardIn = (table: Table): Table => ({ ...table, beats: (cue, at) => withSound(cue, at, table.beats(cue, at)) });

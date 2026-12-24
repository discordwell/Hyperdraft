// What a game's sound table asks for (game.ts `GameAudio`), read pure: the sounds a cue plays, the bed under a page, and
// the mix with the first game's numbers where the game leaves a part out. The player (player.ts) plays what these say.

import type { AudioMix, Beat, BedAt, Delivered, EventOf, FallAhead, GameAudio, GameShape, HeardAs, ObsOf, PageKind, SoundAsk, SoundBus } from "../game.ts";

/** A sound a cue asks for, and which rule named it: the event's own values, one of its beats, the page's turning, the player's hand on it, or nobody's asking. */
export type Asked = SoundAsk & { readonly from: "event" | "beat" | "page" | "touch" | "far" };

/**
 * The sounds a delivered cue plays: every one its cue table asks for by a `sound` beat, as it asks; then, unless one of
 * those stands in their place (`instead`), the one `event` names for an event's own values; where it names none (or the
 * cue is a block's edge or a panel), the one `beat` names for each of the cue's other beats, each once. A fall that went
 * with the blow it is from is heard with it, as it begins.
 */
export function soundsOf<G extends GameShape>(audio: GameAudio<G>, d: Pick<Delivered<EventOf<G>>, "cue" | "beats" | "falls" | "fell">): readonly Asked[] {
  if (d.fell === true) return [];
  if (d.falls === undefined) return soundsIn(audio, d);
  return [...soundsIn(audio, { cue: d.cue, beats: d.beats.filter((b) => b.beat !== "defeat" || b.after === undefined) }), ...d.falls.flatMap((f) => soundsIn(audio, f).map((a) => asItFalls(a, f)))];
}

/** A sound of a fall's own cue, asked for with the blow: as much later as the figure begins to fall, or with its loudest as it is down. */
function asItFalls({ lands, ...a }: Asked, f: FallAhead<EventOf<GameShape>>): Asked {
  return { ...a, after: f.after + (lands === undefined ? (a.after ?? 0) : Math.max(0, f.dur - lands / (a.rate ?? 1))) };
}

function soundsIn<G extends GameShape>(audio: GameAudio<G>, d: Pick<Delivered<EventOf<G>>, "cue" | "beats">): readonly Asked[] {
  const out: Asked[] = [];
  let own = true;
  for (const b of d.beats) {
    if (b.beat !== "sound") continue;
    const { beat: _, instead, ...ask } = b;
    out.push({ ...ask, from: "beat" });
    if (instead === true) own = false;
  }
  if (!own) return out;
  if (d.cue.t === "event" && audio.event !== undefined) {
    const s = audio.event(d.cue.event);
    if (s !== null) return [...out, { sound: s, from: "event" }];
  }
  if (audio.beat === undefined) return out;
  for (const b of d.beats) {
    if (b.beat === "sound") continue;
    const s = audio.beat(b);
    if (s !== null && !out.some((a) => a.sound === s)) out.push({ sound: s, from: "beat" });
  }
  return out;
}

/** Before a run: no act, no boss. */
export const NO_RUN: BedAt = { act: null, boss: false };

/** Where the run stands (`GameAudio.at`). */
export const placeOf = <G extends GameShape>(audio: GameAudio<G>, obs: ObsOf<G> | null): BedAt => (obs === null || audio.at === undefined ? NO_RUN : audio.at(obs));

/** The beds a page plays together: the table's for the page's kind and where the run stands (none off a run). */
export function bedsWanted<G extends GameShape>(audio: GameAudio<G>, page: PageKind, obs: ObsOf<G> | null): readonly string[] {
  const bed = audio.bed(page, placeOf(audio, obs));
  return bed === null ? [] : typeof bed === "string" ? [bed] : bed;
}

/** How the page's tunes are heard (`GameAudio.heard`): null for as they were made. */
export function heardAs<G extends GameShape>(audio: GameAudio<G>, page: PageKind, obs: ObsOf<G> | null): HeardAs | null {
  return audio.heard?.(page, placeOf(audio, obs)) ?? null;
}

/** The drawn beds to have ready from here (`GameAudio.soon`): none before a run. */
export function bedsSoon<G extends GameShape>(audio: GameAudio<G>, page: PageKind, obs: ObsOf<G> | null): readonly string[] {
  return obs === null || audio.at === undefined ? [] : (audio.soon?.(page, audio.at(obs)) ?? []);
}

/** The file beds whose files are fetched from here (`GameAudio.fetches`). */
export function bedsFetched<G extends GameShape>(audio: GameAudio<G>, page: PageKind, obs: ObsOf<G> | null): readonly string[] {
  return audio.fetches?.(page, placeOf(audio, obs)) ?? [];
}

/** The far sound of a page now (`GameAudio.far`); null for none. */
export function farWanted<G extends GameShape>(audio: GameAudio<G>, page: PageKind, obs: ObsOf<G> | null): SoundAsk | null {
  return audio.far?.sound(page, obs === null || audio.at === undefined ? NO_RUN : audio.at(obs), obs) ?? null;
}

/** A middling blow, as a game's beats name the sound of one. */
const A_BLOW: Beat = { beat: "hit", who: "", amount: 8, blocked: false, by: null };

/** The blow a volume is tried by as it is let go in the settings (`GameAudio.blow`); null for none. */
export function triedBy<G extends GameShape>(audio: GameAudio<G>): SoundAsk | null {
  if (audio.blow !== undefined) return audio.blow;
  const sound = audio.beat?.(A_BLOW) ?? null;
  return sound === null ? null : { sound };
}

/** The mix a game plays with: its own parts over the first game's (packages/client skin-a.ts `audio`). */
export type Mix = {
  readonly busPeak: Readonly<Record<SoundBus, number>>;
  readonly momentaryUnderPeak: number;
  readonly truePeak: number;
  readonly gain: Readonly<Record<"master" | "music" | "effects" | "ui", number>>;
  readonly crossfadeMs: number;
  readonly riseMs: number;
  readonly groundUnder: number;
  readonly ringOn: boolean;
  readonly giveWay: number;
  readonly voices: number;
};

export const MIX: Mix = {
  busPeak: { effects: -10, ui: -16 },
  momentaryUnderPeak: 12,
  // A whole turn is heard at some -21 LUFS, as loud as a game in a browser is played at; it stood 5 dB under that until
  // 2026-12-23. The browser's limiter lets a little by in the first milliseconds of a blow, so the ceiling is at -2.
  truePeak: -2,
  gain: { master: 2, music: -6, effects: 0, ui: -4 },
  crossfadeMs: 700,
  riseMs: 700,
  groundUnder: 0,
  ringOn: false,
  giveWay: 6,
  voices: 6,
};

export function mixOf(m: AudioMix | undefined): Mix {
  if (m === undefined) return MIX;
  return {
    busPeak: m.busPeak ?? MIX.busPeak,
    momentaryUnderPeak: m.momentaryUnderPeak ?? MIX.momentaryUnderPeak,
    truePeak: m.truePeak ?? MIX.truePeak,
    gain: { ...MIX.gain, ...m.gain },
    crossfadeMs: m.crossfadeMs ?? MIX.crossfadeMs,
    riseMs: m.riseMs ?? m.crossfadeMs ?? MIX.riseMs,
    groundUnder: m.groundUnder ?? MIX.groundUnder,
    ringOn: m.ringOn ?? MIX.ringOn,
    giveWay: m.giveWay ?? MIX.giveWay,
    voices: m.voices ?? MIX.voices,
  };
}

/** What a blow takes that the beds give way to whole, and the share of it the lightest gets. */
const HEAVY = 18;
const LEAST = 1 / 3;

/** How far the beds give way to a cue's beats, 0 to 1 of the mix's `giveWay`: by the heaviest blow in it that gets through, or a figure's fall. Pure. */
export function wayGiven(beats: readonly Beat[]): number {
  let most = 0;
  for (const b of beats) {
    if (b.beat === "defeat" && b.how !== "flee") most = Math.max(most, b.weight === "boss" ? 1 : 0.8);
    if (b.beat !== "hit" || b.blocked || b.amount <= 0) continue;
    const heavy = b.by === "heavy" || b.by === "boss" ? 0.6 : 0;
    most = Math.max(most, LEAST + (1 - LEAST) * Math.max(heavy, Math.min(1, b.amount / HEAVY)));
  }
  return most;
}

/**
 * A cue's sounds with the way the beds give to its blow: on the first of its effects, where the cue has a blow and none
 * of its sounds says how far the beds sink itself (`SoundAsk.dip`). A blow with no sound of its own moves nothing. Pure.
 */
export function givingWay(asked: readonly Asked[], beats: readonly Beat[], mix: Pick<Mix, "giveWay">, isEffect: (sound: string) => boolean): readonly Asked[] {
  if (mix.giveWay <= 0 || asked.some((a) => a.dip !== undefined)) return asked;
  const way = wayGiven(beats);
  const first = way === 0 ? -1 : asked.findIndex((a) => isEffect(a.sound));
  return first < 0 ? asked : asked.map((a, i) => (i === first ? { ...a, dip: mix.giveWay * way } : a));
}

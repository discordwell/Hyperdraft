// What a game's sound table asks for (game.ts `GameAudio`), read pure: the sounds a cue plays, the bed under a page, and
// the mix with the first game's numbers where the game leaves a part out. The player (player.ts) plays what these say;
// the heard check (harness/checks/audio) holds the page to them.

import type { AudioMix, BedAt, Delivered, EventOf, GameAudio, GameShape, ObsOf, PageKind, SoundAsk, SoundBus } from "../game.ts";

/** A sound a cue asks for, and which rule named it: the event's own values, one of its beats, or the page's turning. */
export type Asked = SoundAsk & { readonly from: "event" | "beat" | "page" };

/**
 * The sounds a delivered cue plays: every one its cue table asks for by a `sound` beat, as it asks; then the one `event`
 * names for an event's own values; where it names none (or the cue is a block's edge or a panel), the one `beat` names
 * for each of the cue's other beats, each once.
 */
export function soundsOf<G extends GameShape>(audio: GameAudio<G>, d: Delivered<EventOf<G>>): readonly Asked[] {
  const out: Asked[] = [];
  for (const b of d.beats) {
    if (b.beat !== "sound") continue;
    const { beat: _, ...ask } = b;
    out.push({ ...ask, from: "beat" });
  }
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

/** The beds a page plays together: the table's for the page's kind and where the run stands (none off a run). */
export function bedsWanted<G extends GameShape>(audio: GameAudio<G>, page: PageKind, obs: ObsOf<G> | null): readonly string[] {
  const at = obs === null || audio.at === undefined ? NO_RUN : audio.at(obs);
  const bed = audio.bed(page, at);
  return bed === null ? [] : typeof bed === "string" ? [bed] : bed;
}

/** The drawn beds to have ready from here (`GameAudio.soon`): none before a run. */
export function bedsSoon<G extends GameShape>(audio: GameAudio<G>, page: PageKind, obs: ObsOf<G> | null): readonly string[] {
  return obs === null || audio.at === undefined ? [] : (audio.soon?.(page, audio.at(obs)) ?? []);
}

/** The mix a game plays with: its own parts over the first game's (packages/client skin-a.ts `audio`). */
export type Mix = {
  readonly busPeak: Readonly<Record<SoundBus, number>>;
  readonly momentaryUnderPeak: number;
  readonly truePeak: number;
  readonly gain: Readonly<Record<"master" | "music" | "effects" | "ui", number>>;
  readonly crossfadeMs: number;
  readonly groundUnder: number;
  readonly ringOn: boolean;
};

export const MIX: Mix = {
  busPeak: { effects: -10, ui: -16 },
  momentaryUnderPeak: 12,
  truePeak: -1,
  gain: { master: -3, music: -6, effects: 0, ui: -4 },
  crossfadeMs: 700,
  groundUnder: 0,
  ringOn: false,
};

export function mixOf(m: AudioMix | undefined): Mix {
  if (m === undefined) return MIX;
  return {
    busPeak: m.busPeak ?? MIX.busPeak,
    momentaryUnderPeak: m.momentaryUnderPeak ?? MIX.momentaryUnderPeak,
    truePeak: m.truePeak ?? MIX.truePeak,
    gain: { ...MIX.gain, ...m.gain },
    crossfadeMs: m.crossfadeMs ?? MIX.crossfadeMs,
    groundUnder: m.groundUnder ?? MIX.groundUnder,
    ringOn: m.ringOn ?? MIX.ringOn,
  };
}

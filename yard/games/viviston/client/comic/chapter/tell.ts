// Which beats a page tells. Every beat that is true of the act competes; the rarer it is over all runs, the sooner it is
// told, for what hardly any run has is this run's story. Never two of a sort on a page while there is another, never one
// twice in a run, always the boss, and always what waits.

import { BEATS, type Beat, type BeatId } from "../../../story/comic/beats.ts";
import type { Facts } from "./facts.ts";
import type { Beaten, Told } from "./ledger.ts";
import { type Slots, WHEN } from "./when.ts";

/** In so many of a hundred runs each was true at an act's end (players/comics.ts counts them). */
export const SHARE: Partial<Readonly<Record<BeatId, number>>> = {};
const share = (id: BeatId): number => SHARE[id] ?? 12;
/** The more there is to tell, the more is told: from so many true ones on, one panel more. */
const PANELS = { least: 3, most: 4, rich: 7 } as const;

export type True = { readonly id: BeatId; readonly beat: Beat; readonly slots: Slots };
/** All that is true of the act, but for the boss, the rarest first. */
export function truths(f: Facts): readonly True[] {
  const all = (Object.keys(BEATS) as BeatId[]).flatMap((id): True[] => { const beat: Beat = BEATS[id]; if (beat.group === "boss" || (beat.after !== undefined && beat.after !== f.act)) return []; const slots = WHEN[id](f); return slots === null ? [] : [{ id, beat, slots }]; });
  return all.sort((a, b) => Number(b.beat.own === true) - Number(a.beat.own === true) || share(a.id) - share(b.id));
}

/** The words that have rested longest on this device; `used` counts each form that was ever shown (`id/form`). */
export function formOf(beat: Beat, id: string, slots: Slots, used: Readonly<Record<string, number>>): number {
  const can = beat.forms.map((f, i) => ({ f, i })).filter(({ f }) => (f.if === undefined || Boolean(slots[f.if])) && (f.not === undefined || !slots[f.not]));
  return can.sort((a, b) => (used[`${id}/${a.i}`] ?? 0) - (used[`${id}/${b.i}`] ?? 0) || a.i - b.i)[0]?.i ?? 0;
}

/** What the page of this act tells. `drawn`: whether there is a picture for a beat yet; one without is not chosen. */
export function tell(f: Facts, before: readonly Told[], used: Readonly<Record<string, number>>, drawn: (id: string) => boolean): Told {
  const had = new Set(before.flatMap((t) => t.beats.map((b) => b.id))), all = truths(f).filter((t) => drawn(t.id) && !had.has(t.id)), many = all.length >= PANELS.rich ? PANELS.most : PANELS.least, on: True[] = [];
  for (const once of [true, false]) for (const t of all) if (on.length < many && !on.includes(t) && !(once && on.some((o) => o.beat.group === t.beat.group))) on.push(t);
  const boss = (["bossCrushed", "bossHard", "bossFair"] as const).flatMap((id): True[] => { const slots = WHEN[id](f); return slots === null || !drawn(id) ? [] : [{ id, beat: BEATS[id], slots }]; })[0];
  const beats = [...on.sort((a, b) => a.slots.day - b.slots.day), ...(boss === undefined ? [] : [boss])].map(({ id, beat, slots }): Beaten => ({ id, form: formOf(beat, id, slots, used), slots }));
  return { act: f.act, day: f.day, beats, form: (f.day * 7 + f.end.city + f.act) % 97, ...waits(f) };
}

/** Whom the next act ends with, and what she is known by there. */
function waits(f: Facts): Pick<Told, "waits" | "lights"> {
  const boss = f.next?.chart.stops.find((s) => s.kind === "boss")?.group ?? f.next?.last ?? f.end.last ?? null, worst = Object.entries(f.end.cost).sort((a, b) => b[1] - a[1])[0];
  return { waits: boss === null ? null : { id: boss, slots: { ...(worst === undefined ? {} : { foe: worst[0] }), ...(f.end.deck.find((c) => c.from !== "start") === undefined ? {} : { a: f.end.deck.findLast((c) => c.from !== "start")!.id }) } }, lights: f.end.lights };
}

// Which beats a page tells. Every beat that is true of the act competes; the rarer it is over all runs, the sooner it is
// told, for what hardly any run has is this run's story. Never two of a sort on a page while there is another, never one
// twice in a run, always the boss, and always what waits.

import { BEATS, type Beat, type BeatId } from "../../../story/comic/beats.ts";
import type { Facts } from "./facts.ts";
import type { Beaten, Told } from "./ledger.ts";
import { type Slots, WHEN } from "./when.ts";
import SHARE from "./share.json" with { type: "json" };

/** In so many of a hundred runs a beat was true at the end of act 1 and of act 2 (`players/comics.ts --share` counts them and writes this). */
const often = (id: BeatId, act: number): number => (SHARE as Partial<Record<string, readonly number[]>>)[id]?.[act - 1] ?? 5;
/** From 0 to 1, the same for the same run. */
const lot = (id: BeatId, run: number): number => { let h = run >>> 0; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0; return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
/** The rarer the sooner; but of two that are about as common now the one is told and now the other, by the run's own number. */
const share = (id: BeatId, act: number, run: number): number => often(id, act) * (0.55 + 0.9 * lot(id, run));
/** Whoever cannot come again goes before the others. But somebody whom most runs meet would then be on most pages, and has to wait like anything else. */
const COMMON = 35, first = ({ id, beat }: True, act: number): boolean => beat.own === true && often(id, act) <= COMMON;
/** The more there is to tell, the more is told: from so many true ones on, one panel more. */
const PANELS = { least: 3, most: 4, rich: 7 } as const;

export type True = { readonly id: BeatId; readonly beat: Beat; readonly slots: Slots };
/** All that is true of the act, but for the boss, the rarest first. */
export function truths(f: Facts): readonly True[] {
  const all = (Object.keys(BEATS) as BeatId[]).flatMap((id): True[] => { const beat: Beat = BEATS[id]; if (beat.group === "boss" || (beat.after !== undefined && beat.after !== f.act)) return []; const slots = WHEN[id](f); return slots === null ? [] : [{ id, beat, slots }]; });
  return all.sort((a, b) => Number(first(b, f.act)) - Number(first(a, f.act)) || share(a.id, f.act, f.end.city + f.act) - share(b.id, f.act, f.end.city + f.act));
}

/** The words that have rested longest on this device; `used` counts each form that was ever shown (`id/form`). */
export function formOf(beat: Beat, id: string, slots: Slots, used: Readonly<Record<string, number>>): number {
  const can = beat.forms.map((f, i) => ({ f, i })).filter(({ f }) => (f.if === undefined || Boolean(slots[f.if])) && (f.not === undefined || !slots[f.not]));
  return can.sort((a, b) => (used[`${id}/${a.i}`] ?? 0) - (used[`${id}/${b.i}`] ?? 0) || a.i - b.i)[0]?.i ?? 0;
}

/** What the page of this act tells. `drawn`: whether there is a picture for a beat yet; one without is not chosen. */
export function tell(f: Facts, before: readonly Told[], used: Readonly<Record<string, number>>, drawn: (id: string) => boolean): Told {
  const had = new Set(before.flatMap((t) => t.beats.map((b) => b.id))), all = truths(f).filter((t) => drawn(t.id) && !had.has(t.id)), many = all.length >= PANELS.rich ? PANELS.most : PANELS.least, on: True[] = [];
  // What this device has shown least comes first, so that the next run is told differently, and of each group one before any has two.
  const shown = (t: True): number => t.beat.forms.reduce((n, _, i) => n + (used[`${t.id}/${i}`] ?? 0), 0), least = Math.min(...all.map(shown));
  for (const [fresh, once] of [[true, true], [false, true], [false, false]] as const) for (const t of all) if (on.length < many && !on.includes(t) && !(fresh && shown(t) > least) && !(once && on.some((o) => o.beat.group === t.beat.group))) on.push(t);
  const boss = (["bossCrushed", "bossHard", "bossFair"] as const).flatMap((id): True[] => { const slots = WHEN[id](f); return slots === null || !drawn(id) ? [] : [{ id, beat: BEATS[id], slots }]; })[0];
  const beats = [...on.sort((a, b) => a.slots.day - b.slots.day), ...(boss === undefined ? [] : [boss])].map(({ id, beat, slots }): Beaten => ({ id, form: formOf(beat, id, slots, used), slots }));
  return { act: f.act, day: f.day, boxes: f.end.containers, last: f.end.last, beats, form: (f.day * 7 + f.end.city + f.act) % 97, ...waits(f) };
}

/** Whom the next act ends with, and what she is known by there. */
function waits(f: Facts): Pick<Told, "waits" | "lights"> {
  const boss = f.end.bosses[f.act] ?? null, worst = Object.entries(f.end.cost).sort((a, b) => b[1] - a[1])[0];
  return { waits: boss === null ? null : { id: boss, slots: { ...(worst === undefined ? {} : { foe: worst[0] }), ...(f.end.deck.find((c) => c.from !== "start") === undefined ? {} : { a: f.end.deck.findLast((c) => c.from !== "start")!.id }) } }, lights: f.end.lights };
}

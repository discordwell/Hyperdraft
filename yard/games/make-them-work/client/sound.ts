// What is heard, as the shell takes it: ../audio/ made whole, and here what it has to know of this run and of a fight.
// Every fight is about a noise. It comes near when it goes badly and goes away when it goes well; when the last of them
// has signed it stops, there is nothing for a moment, and one hears the birds of that town (letters 699 to 701, 2026-12-27).

import type { Beat, EventOf, SoundAsk } from "../../../packages/shell/src/game.ts";
import { type Standing, gameAudio } from "../audio/game.ts";
import { badly, stands, wins } from "../audio/now.ts";
import { round, roundMs } from "../audio/overtime.ts";
import { type Sound, handed, loses, shrugs } from "../audio/sounds.ts";
import { FIGHTS, wakes } from "../audio/where.ts";
import { cityOf } from "../content/cities.ts";
import { type Slot, slotOf } from "../content/gear.ts";
import { type Fight, type Shown, door } from "../fight/door.ts";
import { lay } from "../fight/pace.ts";
import type { Ev } from "../fight/rules.ts";
import type { Model, Shape } from "./engine.ts";
import { FILES } from "./song-files.gen.ts";
import { SONGS } from "./songs.gen.ts";
import { groupAt } from "./town.ts";

/** How full the weeks of all who were to sign are, 0 to 1: theirs who sit with him by now, too. */
function full(f: Fight): number {
  const { foes, foesMax } = door.health(f), signed = f.crew.slice(f.along + 1).filter((m) => m.card === undefined).reduce((n, m) => n + m.week, 0);
  return 1 - foes / Math.max(1, foesMax + signed);
}
/** How badly a fight goes as it stands, once for each moment of it, for the turn is played ahead for it. */
const stood = new WeakMap<Fight, number>();
function badlyIn(f: Fight): number {
  const had = stood.get(f);
  if (had !== undefined) return had;
  const then = f.over === null ? door.forecast(f).patience : f.patience, n = badly(f.patience / Math.max(1, f.most), (f.patience - then) / Math.max(1, f.patience), full(f));
  stood.set(f, n);
  return n;
}
/** Whoever sits there and waits for work, by the days since: those who came along since the first, and the last who signed since today. No more than so many are heard at once. */
const KNEES = 4;
const waiting = (f: Fight): readonly number[] => f.crew.slice(1).map((_, i, all) => Math.round((f.day - 1) * (i < f.along ? 1 : (all.length - 1 - i) / Math.max(1, all.length - f.along)))).slice(0, KNEES);

/** The turn that wins a fight, until the last of them has signed in it. */
let winning: Shown | null = null;
const quiet = (): void => { winning = null; wins(); };
/** The page plays a turn and tells of every event as it shows it: the noise follows, and it stops as the last one signs. `v`: the fight as it is then. */
export function follows(e: Ev, v: Fight, { ev, fight }: Shown): void {
  if (fight.over === "won" && e.t === "full" && !ev.slice(ev.indexOf(e) + 1).some((x) => x.t === "full")) quiet();
  else if (winning !== null || (e.t === "strike" && e.side === 1) || e.t === "full" || e.t === "join") stands({ badly: badly(v.patience / Math.max(1, v.most), 0, full(v)) });
}

function read(o: NonNullable<Model["obs"]>, m?: Model): Standing {
  const { page } = o, city = cityOf(o.chart), is = { act: o.act, city, far: o.own.far };
  if ("at" in page && page.at === "end") return { ...is, scene: page.won ? "won" : "lost" };
  if ("at" in page && page.at === "seam") return { ...is, scene: "bus" };
  if ("at" in page && page.at === "fight") {
    const shown = m?.view?.moment, is_ = { ...is, boss: page.group === o.chart.boss, noise: FIGHTS[page.group] ?? "mower" };
    if (shown === null || shown === undefined) return is_;
    if (shown.ev.length === 0) return { ...is_, badly: badlyIn(shown.fight), waits: waiting(shown.fight) };
    if (shown.fight.over === "won") winning = shown;
    return is_;
  }
  // Whoever passes over the turn that won it hears it stop as the next page comes.
  if (winning !== null) quiet();
  // Until he has gone anywhere in a city he has only just woken up in it.
  const next = o.chart.stops.filter((s) => s.open).flatMap((s) => FIGHTS[groupAt(o, s) ?? ""] ?? []);
  return { ...is, next, ...(o.chart.at === null ? { scene: "wakes", noise: wakes(city) } : {}) };
}

const WEARS: Readonly<Record<Slot, Sound>> = { head: "wear.head", torso: "wear.torso", pants: "wear.pants", feet: "wear.feet", gloves: "wear.gloves" };
function event(e: EventOf<Shape>): Sound | null {
  switch (e.e) {
    case "gold": return e.n < 0 ? "cash.out" : "cash.in";
    case "artifact": return WEARS[slotOf(e.id)];
    case "card": return e.what === "added" ? "work.sheet" : "card.lay";
    default: return null;
  }
}
const songs = Object.fromEntries(Object.entries(SONGS).map(([name, cuts]) => [name, { files: FILES[name as keyof typeof SONGS], cuts }]));
export const audio = gameAudio<Shape>({ read, event, songs, hears: ({ shell: { settings } }) => settings.sound && settings.music > 0 });

type Heard = SoundAsk & { readonly sound: Sound };
/** Of what comes this close together, ms, one is heard, and hours that are handed over as close are one pile. */
const CLOSE = { same: 70, pile: 110 } as const;
/** What a turn is heard as, each thing as the page shows it (fight/pace.ts). */
export function heardIn({ ev, fight }: Shown, far: number): readonly Beat[] {
  const { at, ms } = lay(ev, fight.over), out: Heard[] = [], put = (t: number, ...all: readonly Heard[]): void => void out.push(...all.map((a) => ({ ...a, after: t + (a.after ?? 0) })));
  const nights = ev.findIndex((e) => e.t === "night"), day = nights < 0 ? Infinity : nights;
  /** Hours that go the same way one after the other: to them, or off his patience. */
  let pile: { t: number; to: number; n: number; left: number } | null = null;
  const lands = (): void => { if (pile !== null) put(pile.t, pile.to === 0 ? handed(pile.n) : loses(pile.n, pile.left)); pile = null; };
  const add = (t: number, to: 0 | 1, n: number, left: number): void => { if (pile !== null && (pile.to !== to || t - pile.t > CLOSE.pile)) lands(); if (pile === null) pile = { t, to, n, left }; else { pile.n += n; pile.left = left; } };
  ev.forEach((e, i) => {
    const t = at[i]!, night = i > day && !ev.slice(day, i).some((x) => x.t === "theirs");
    switch (e.t) {
      case "card": return put(t, { sound: "card.lay" });
      case "horn": return put(t, { sound: "bus.horn" });
      case "step": return put(t, { sound: "week.day", rate: 1 + 0.12 * e.step });
      case "make": return e.what === "shrug" && e.side === 0 ? put(t, ...shrugs(far)) : undefined;
      case "strike": return e.side === 0 ? (night ? undefined : add(t, 0, e.n - e.held, 0)) : e.n > e.held ? add(t, 1, e.n - e.held, e.left) : put(t, { sound: "shrug.holds" });
      case "tired": return e.n > 0 ? add(t, 1, e.n, e.left) : undefined;
      case "sleep": return ev[i - 1]?.t === "sleep" ? undefined : put(t, { sound: "burned.out", gain: -4 });
      case "poach": return put(t, { sound: "chair" });
      case "seat": return put(t, { sound: "chair", gain: -4 });
      case "turned": return put(t, { sound: "chair" }, { sound: "chair", after: 140, gain: -3 });
      case "join": return put(t, { sound: "week.full", gain: -3 }, { sound: "signs", after: 180, gain: night ? -3 : 0 });
      case "full": return put(t, ...(night ? [{ sound: "ot.executive" as const }] : []), { sound: "week.full" });
      case "theirs": return night ? undefined : put(t, { sound: "turn.ends" });
      case "night": return put(t, { sound: "ot.dark", dip: 40 });
      case "round": {
        // The round as it was written, in the time the page has for it, by whoever works in it.
        const to = ev.findIndex((x, j) => j > i && (x.t === "round" || x.t === "theirs")), last = to < 0 ? ev.length : to, long = (at[last] ?? ms) - t;
        const seats = ev.slice(i, last).flatMap((x) => (x.t === "work" && x.side === 0 ? [x.id % 6] : [])), n = Math.max(0, e.r - 1);
        return put(t, ...round(n, seats.slice(0, 8)).map((a) => ({ ...a, after: (a.after * Math.min(long, roundMs(n))) / roundMs(n) })));
      }
      default: return undefined;
    }
  });
  lands();
  if (fight.over === "lost") put(at.at(-1) ?? 0, { sound: "patience.gone", after: 200 });
  const last = new Map<Sound, number>();
  return out.sort((a, b) => a.after! - b.after!).filter(({ sound, after }) => { const near = after! - (last.get(sound) ?? -Infinity) < CLOSE.same; if (!near) last.set(sound, after!); return !near; }).map((a) => ({ beat: "sound", ...a }));
}

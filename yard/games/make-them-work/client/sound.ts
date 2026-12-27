// What is heard, as the shell takes it: ../audio/ made whole, and here what it has to know of this run and of a fight.
// Every fight is about a noise. It comes near when it goes badly and goes away when it goes well; when the last of them
// has signed it stops, there is nothing for a moment, and one hears the birds of that town (letters 699 to 701, 2026-12-27).

import type { Beat, CueTable, EventOf } from "../../../packages/shell/src/game.ts";
import { type Standing, gameAudio } from "../audio/game.ts";
import { badly, wins } from "../audio/now.ts";
import { type Sound, handed, loses, shrugs } from "../audio/sounds.ts";
import { FIGHTS, wakes } from "../audio/where.ts";
import { cityOf } from "../content/cities.ts";
import { type Slot, slotOf } from "../content/gear.ts";
import { type Fight, type Shown, door } from "../fight/door.ts";
import type { Model, Shape } from "./engine.ts";
import { groupAt } from "./town.ts";

/** How a fight stands, by what every fight says of itself at the run's door: once for each moment of it, for the turn is played ahead for it. */
const stood = new WeakMap<Fight, number>();
function badlyIn(f: Fight): number {
  const had = stood.get(f);
  if (had !== undefined) return had;
  const { you, youMax, foes, foesMax } = door.health(f), over = door.over(f) !== null, then = over ? you : door.health(door.forecast(f)).you;
  const n = badly(you / Math.max(1, youMax), (you - then) / Math.max(1, you), 1 - foes / Math.max(1, foesMax));
  stood.set(f, n);
  return n;
}

function read(o: NonNullable<Model["obs"]>, m?: Model): Standing {
  const { page } = o, city = cityOf(o.chart), is = { act: o.act, city, far: o.own.far };
  if ("at" in page && page.at === "end") return { ...is, scene: page.won ? "won" : "lost" };
  if ("at" in page && page.at === "seam") return { ...is, scene: "bus" };
  if ("at" in page && page.at === "fight") {
    const f = m?.view?.moment?.fight;
    if (f !== undefined && door.over(f) === "won") wins();
    return { ...is, boss: page.group === o.chart.boss, noise: FIGHTS[page.group] ?? "mower", ...(f === undefined ? {} : { badly: badlyIn(f) }) };
  }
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
export const audio = gameAudio<Shape>({ read, event });

type At = Parameters<CueTable<Shape>["beats"]>[1];
/** What a moment of the stand-in fight is heard as, by the fight before it. The fight that is on its way says what happened, and each of its events has a sound of its own. */
export function heardIn(shown: Shown, { obs, before, log = [] }: At): readonly Beat[] {
  const moments = log.flatMap((x) => ("e" in x && x.e === "moment" ? [x.shown] : [])), page = before?.page;
  const was = moments[moments.indexOf(shown) - 1]?.fight ?? (page !== undefined && "at" in page && page.at === "fight" ? (page.fight as Fight) : null), now = shown.fight, far = obs?.own.far ?? 0;
  if (was === null) return [];
  const lost = was.you.health - now.you.health, shrug = now.you.shrug - was.you.shrug, sounds: Omit<Extract<Beat, { readonly beat: "sound" }>, "beat">[] = [];
  if (lost > 0) sounds.push(loses(lost, now.you.health));
  else if (shrug < 0 && now.turn === was.turn) sounds.push({ sound: "shrug.holds" satisfies Sound });
  if (shrug > 0) sounds.push(...shrugs(far));
  for (const [i, x] of now.foes.entries()) {
    const hours = (was.foes[i]?.health ?? 0) - x.health;
    if (hours > 0) sounds.push(handed(hours), ...(x.health <= 0 ? [{ sound: "week.full" satisfies Sound, after: 120 }, { sound: "signs" satisfies Sound, after: 420 }] : []));
  }
  if (now.turn !== was.turn) sounds.push({ sound: "card.draw" satisfies Sound });
  if (now.horn?.now === true && was.horn?.now !== true) sounds.push({ sound: "bus.horn" satisfies Sound });
  return sounds.map((s) => ({ beat: "sound", ...s }));
}

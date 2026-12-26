// What is heard when: laid over the game's own cue table (../beats.tsx), so that every cue it has is heard as what it is, by the foe's own
// matter and by how much there is of it. The lights are ten steps of one scale, so one hears how much is left.

import type { Beat, CueTable, SoundAsk } from "../../../../packages/shell/src/game.ts";
import { PATCHES, type SantaSound } from "../../audio/patches.ts";
import type { Shape } from "../engine.tsx";
import { lastIn } from "../last.ts";
import { HERO, encounterOf, enemyId } from "../table.tsx";

type At = Parameters<CueTable<Shape>["beats"]>[1];
export type Heard = SoundAsk & { readonly sound: SantaSound };

/** G minor from the G over the middle C: the first light is the last to go, and it is home. */
const SCALE = [67, 69, 70, 72, 74, 75, 77, 79, 81, 82] as const;
/** The note of the n-th light, 1 to 10 and on. */
const pitch = (n: number): number => 2 ** ((SCALE[(n - 1) % 10]! + 12 * Math.floor((n - 1) / 10) - 72) / 12);
/** Lights that go out, one after the other, or come on, faster. */
export const lights = (before: number, after: number, gap = 38): Heard[] =>
  after < before
    ? Array.from({ length: before - after }, (_, i) => ({ sound: "light.off", rate: pitch(before - i), after: i * 62, gain: -1.5 * i }))
    : Array.from({ length: after - before }, (_, i) => ({ sound: "light.on", rate: pitch(before + i + 1), after: i * gap, gain: -4 + 0.4 * i }));

/** What a foe is made of, by its id: its own, or the plainest there is. */
const FOES = Object.keys(PATCHES).filter((k) => k.endsWith(".struck")).map((k) => k.slice(0, -".struck".length));
/** The same thing in another size, by how its id ends. */
const SIZE: Readonly<Record<string, number>> = { mid: 1.05, small: 1.24, last: 1.6, big: 0.84, green: 1.06, white: 1.14 };
/** One of its sounds, for a blow so hard; none for one that never strikes. */
function its(what: "strikes" | "struck", who: string, at: At, how: Omit<SoundAsk, "sound">): Heard[] {
  const [is, size] = madeOf(who, at), sound = `${is}.${what}`;
  return sound in PATCHES ? [{ ...how, sound: sound as SantaSound, rate: (how.rate ?? 1) * size }] : [];
}
function madeOf(who: string, at: At): readonly [is: string, size: number] {
  for (const o of [at.before, at.obs]) {
    const e = o?.screen.view === "encounter" ? o.screen.enemies.find((x) => enemyId(x.uid) === who) : undefined;
    // One with several bodies or sizes has them as merge2 or timeout_big: what it is stands first. What is left of a zombie is snow too.
    const id = e === undefined ? undefined : e.enemy === "body" ? "zombie" : (e.enemy as string);
    const is = id === undefined ? undefined : FOES.find((f) => id.startsWith(f));
    if (is !== undefined) return [is, SIZE[id!.split("_")[1] ?? ""] ?? 1];
  }
  return ["legacy", 1];
}
/** A small blow is lighter and higher, a great one lower and with all its force. */
const weighed = (amount: number): Pick<SoundAsk, "rate" | "gain"> => ({ rate: 1.12 - 0.26 * Math.min(1, amount / 26), gain: -1.5 + 4.5 * Math.min(1, amount / 20) });

/** Who is at it now: a blow at him sounds like whoever strikes. */
let acts: string | null = null;

function asks(b: Beat, at: At): readonly Heard[] {
  switch (b.beat) {
    case "turn":
      acts = b.who === HERO ? null : b.who;
      // It hits nobody: it rings, and somebody comes.
      return b.who === HERO ? [{ sound: "clock.hand" }] : acts !== null && madeOf(acts, at)[0] === "pager" ? [{ sound: "pager.strikes" }] : [];
    case "attack":
      // Some of them strike in his turn.
      if (b.who !== HERO) acts = b.who;
      return [];
    case "card":
      return b.to === "hand" ? [{ sound: "card.draw" }] : b.from === "hand" ? [{ sound: "card.away" }] : [];
    case "hit": {
      if (b.who !== HERO) return b.blocked ? [{ sound: "door.holds", rate: 1.25, gain: -4 }] : [{ sound: "he.hits", ...weighed(b.amount), gain: (weighed(b.amount).gain ?? 0) - 1 }, ...its("struck", b.who, at, weighed(b.amount))];
      const how = weighed(b.amount), by = (gain: number): Heard[] => (acts === null ? [] : its("strikes", acts, at, { ...how, gain: (how.gain ?? 0) + gain }));
      if (b.blocked) return [{ sound: "door.holds", ...how }, ...by(-9)];
      return [...by(0), { sound: "cold", after: 70, gain: -6 + 7 * Math.min(1, b.amount / 18) }];
    }
    case "guard":
      return [b.who === HERO ? { sound: "door.shuts", rate: 1.08 - 0.012 * Math.min(14, b.amount) } : { sound: "door.shuts", rate: 1.3, gain: -7 }];
    case "heal":
      return [{ sound: "night.back" }];
    case "arrive":
      // One more of them sets its foot down.
      return b.who === HERO ? [] : its("struck", b.who, at, { rate: 0.9, gain: -5, after: 260 });
    case "status":
      return b.delta > 0 ? [{ sound: "mark", rate: b.who === HERO ? 0.84 : 1.12 }] : [];
    case "defeat":
      // An ant has nothing to fall with.
      return b.how === "flee" ? [{ sound: "card.away", rate: 0.6, gain: 4 }] : [...(madeOf(b.who, at)[0] === "ant" ? [] : [{ sound: "falls" as const, rate: b.weight === "boss" ? 0.7 : 1 }]), ...its("struck", b.who, at, { rate: 0.72, after: 40 })];
    default:
      return [];
  }
}

/** The game's cue table, and what each cue of it is heard as. */
export const heardIn = (cues: CueTable<Shape>): CueTable<Shape> => ({
  ...cues,
  beats: (cue, at) => {
    const seen = cues.beats(cue, at), out: Heard[] = seen.flatMap((b) => asks(b, at));
    const e = cue.t === "event" ? cue.event : null;
    // What the developers send as the last fight opens is heard token by token, as each comes in (last.tsx).
    if (e?.e === "energy" && !(e.delta > 0 && at.obs !== null && lastIn(at.obs) !== null && encounterOf(at.obs)?.turn === 1)) out.push(...lights(e.after - e.delta, e.after));
    if (e?.e === "mech" && e.by === "limit" && e.ev === "opened") out.push({ sound: "paper.opens", gain: 1 });
    if (e?.e === "cardMoved" && e.from === "hand" && (e.to as string) === "resolving") out.push({ sound: "card.play" });
    if (e?.e === "gold") out.push(e.delta < 0 && (at.before ?? at.obs)?.screen.view === "fence" ? { sound: "vends" } : { sound: "cookies" });
    if (e?.e === "encounterEnded" && e.result === "victory") out.push({ sound: "won", dip: 12, dipFor: 2600 });
    if (e?.e === "runEnded" && e.result === "lost") out.push({ sound: "lost", dip: 14, dipFor: 3000 });
    return out.length === 0 ? seen : [...seen, ...out.map((a): Beat => ({ beat: "sound", ...a }))];
  },
});

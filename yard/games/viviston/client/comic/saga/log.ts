// What the run remembers of its fights for its comic, beside its state: how every turn stood as she ended it, what it cost,
// and what each hand, each person and each container did. A step writes its own part, with a print of where she stood after
// it: UNDO tells nobody, and at the next step whatever was written behind the point she stands at now is dropped.
// Nothing here is ever sent anywhere; it lies in the run's save. Pure, and it reads only what the player may see: the
// game's own players write one just as well (players/sagas.ts).

import { aboutOf } from "./about.ts";
import type { Observation } from "../../../rules/observe.ts";
import type { Rank } from "../../../rules/types.ts";
import type { Door } from "../../../fight/door.ts";
import { forecast } from "../../../fight/engine.ts";
import type { State } from "../../../fight/types.ts";
import { book } from "../../../content/game.ts";
import type { Seen } from "../../../fight/types.ts";
import type { PageEvent } from "../../engine.ts";
import type { Arrival } from "../../../story/comic/pages/arrival.ts";
import type { Told } from "./story.ts";

/** Who did it: `c:<card>` a part, by its id; `p:<id>` somebody aboard; `box` a container that was thrown; `ship` a ship of theirs, thrown or held in the way. */
export type Who = string;
/** `hull` taken off ships; `broke` a ship; `stopped` of their blows, by whatever or whoever stood in the way or kept that ship from striking; `closed` of her wounds, or kept from bleeding; `blows` so many of theirs that came to nothing; `hands` so many more of hers that came; `once` the most ships that broke by it in one go. */
/** `rule`: so often the rule of somebody aboard was called, whatever it does. */
/** How a ship ended: its kind, and whose doing that was; `thrown:` and the kind of ship it was thrown at, where that broke it. */
export type Ended = readonly [kind: string, by: Who | null];
export type Deed = "hull" | "broke" | "stopped" | "closed" | "blows" | "hands" | "once" | "rule";
export type Did = readonly [who: Who, deed: Deed, n: number];

/** A ship of theirs as it stood: its kind, what was left of its hull, and of how much. */
export type Foe = readonly [id: string, kind: string, hull: number, max: number];
/** A container and the cubicle it stands in: the cubicle's number, and by the hundreds which container of the fight it is, from 1 on, for it has a colour of its own. Under 100: an older build wrote down the cubicle alone. */
export type Stood = number;
const stoodIn = (f: Seen): readonly Stood[] => f.things.flatMap((x) => (x.kind === "crate" && x.rack !== undefined && x.home !== null ? [x.rack + (/^c\d+$/.test(x.id) ? 100 * (Number(x.id.slice(1)) + 1) : 0)] : []));
/** A turn as she ended it, and what came of it. */
export type Turn = {
  readonly n: number;
  /** Her blood before it ended and after, and what it can be at most. */
  readonly was: number; readonly blood: number; readonly max: number;
  /** Her wounds by bay, 0 at her bow: as she ended the turn, and after it. */
  readonly open: readonly number[]; readonly cut: readonly number[];
  readonly foes: readonly Foe[];
  /** Her hands, each with what it had hold of: a ship's id, `w2` a wound, another thing, or nothing. */
  readonly hands: readonly (readonly [card: string, on: string | null])[];
  /** The cubicles in which a container stood. */
  readonly boxes: readonly Stood[];
  /** Blows that came through: whose, on which bay, how hard; 1: a blunt one, that leaves no wound. */
  readonly hits: readonly (readonly [kind: string, rib: number | null, n: number, blunt: 0 | 1])[];
  /** What the turn cost her, by the kind of ship whose doing it was, the most first: how much, and in how many blows or wounds. The fight counts it so itself, also what bleeds later and what a missile does whose ship is gone. Not in a run that an older build wrote down. */
  readonly cost?: readonly (readonly [kind: string, n: number, times: number])[];
  /** So many quarters of the city were lit after it, in the last battle. */
  readonly lights?: number;
  /** What the next turn would bring if she did nothing: her wounds and every blow that is shown. */
  readonly due: number;
  /** The last ship was broken before any of this blood was lost: the wounds went on (one did, from 48 to 17, and that was the story; 2026-12-26). */
  readonly after?: true;
  /** As the next turn began: the blood it would have cost her to end it as it stood, as the page says it over the button; how many of her hands had hold of a ship then, and how many she had. */
  readonly next?: Looming;
  /** The same of this turn, and what was done in it: put here when the fights are read. */
  /** The city fired at the flagship in it, with so many districts lit: 10, 20 or 30. */
  readonly storm?: number;
  readonly loomed?: Looming; readonly did?: readonly Did[]; /** The kinds of ship that were broken in it. */ readonly fell?: readonly string[]; readonly ends?: readonly Ended[];
  /** What made it so bad was a part of hers: it drew the blows to one bay, it was still holding what went off, or it opened the wound (one player lost 49 blood at one bay to their own Lure Magnet, and the page did not say why; 2026-12-27). */
  readonly fault?: string; readonly own?: readonly (readonly [part: string, n: number])[];
};
/** `by`: whose doing it would have been, by kind, once for each ship that struck, the most first; `held`: the kinds of ship that her hands had hold of. Neither is in a run that an older build wrote down. */
export type Looming = readonly [blood: number, tied: number, hands: number, by?: readonly string[], held?: readonly string[]];
/** What was thrown: a kind of ship, `box`, `wreck` or `missile`; and at which kind. */
export type Throw = readonly [what: string, at: string];

export type Note =
  | { readonly n: "begun"; /** The city had fired by then: at so many lights. */ readonly stormed?: number; readonly group: string; readonly rank: Rank; readonly day: number; readonly blood: number; readonly max: number; readonly boxes?: number; /** Where they stood as it began. */ readonly at?: readonly Stood[]; readonly next?: Looming }
  /** What a step of a fight did. */
  | { readonly n: "act"; readonly did?: readonly Did[]; /** The city fired at the flagship: with so many of its districts lit. */ readonly storm?: number; /** What of it was done by a part that she has made better, where she has others of its kind. */ readonly better?: readonly Did[]; readonly broke?: readonly string[]; readonly ends?: readonly Ended[]; /** Wounds that a hand of hers opened, by the part, and how large. */ readonly own?: readonly (readonly [part: string, n: number])[]; readonly threw?: readonly Throw[]; /** Of the containers among them the number of each, and at which kind. */ readonly crates?: readonly (readonly [no: number, at: string])[]; readonly robbed?: readonly string[]; /** Hands that took hold of a hand of hers, or were taken hold of by one. */ readonly linked?: readonly string[]; /** Parts whose own act was used on a ship, and on which kind. */ readonly used?: readonly (readonly [part: string, on: string])[]; /** The ships that struck in it, each once, by their kind. */ readonly strikes?: readonly string[]; /** The greatest thing that was done to one ship in this step. */ readonly feat?: Feat }
  | { readonly n: "turn"; readonly it: Turn }
  | { readonly n: "won"; readonly group: string; readonly rank: Rank; readonly day: number; readonly turns: number; readonly blood: number; readonly boxes: number; readonly fled?: readonly string[]; readonly held?: readonly string[]; /** What was in every hand of hers then. */ readonly hands?: readonly string[] }
  /** What was given for a choice found no room in her, and stayed behind. */
  | { readonly n: "behind"; readonly day: number }
  | { readonly n: "lost"; readonly day: number }
  /** A day began, and she carried so many containers then. */
  | { readonly n: "day"; readonly day: number; readonly boxes: number; /** The lights of Viviston that were lit then. */ readonly lights?: number }
  /** A part came off this kind of wreck. */
  | { readonly n: "cut"; readonly id: string; readonly of: string; readonly day: number }
  /** What was chosen at a signal, `signal.choice`, and whom of this run it was about, by their ids. */
  | { readonly n: "event"; readonly day: number; readonly id: string; readonly about?: Readonly<Record<string, string>> }
  /** She lay still, or was mended: a day on which her blood came back. */
  | { readonly n: "rest"; readonly day: number; readonly days: number; readonly from: number; readonly to: number };
type Step = { readonly at: string; readonly notes?: readonly Note[] };

/** A fight from its first turn to its last. */
/** What was done to one ship by one of hers in one go: `turned`: with that ship's own blows; `threw`: with what was thrown, a kind of ship, `box`, `wreck` or `missile`. */
export type Feat = { readonly who: Who; readonly on: string; readonly n: number; readonly turned?: true; readonly threw?: string };
export type Fought = {
  readonly group: string; readonly rank: Rank; readonly act: number; readonly day: number;
  /** Her blood as it began, the most she can hold, her lowest, and what she had when it was over. */
  readonly blood: number; readonly max: number; readonly low: number; readonly left: number;
  readonly turns: readonly Turn[];
  /** How many turns it took, also where they were not written down one by one. */
  readonly long: number;
  readonly end: "won" | "lost" | "on";
  /** With so many districts lit, or more, the city had fired at the ship before her first turn: 10, 20 or 30. */
  readonly stormed?: number;
  readonly did: readonly Did[]; readonly better?: readonly Did[]; readonly broke: readonly string[]; readonly threw: readonly Throw[]; readonly robbed: readonly string[]; readonly linked?: readonly string[]; readonly used?: readonly (readonly [part: string, on: string])[];
  /** Every ship that broke, in that order, and who did it. */
  readonly ends?: readonly Ended[]; readonly feats?: readonly Feat[];
  /** The ships that were still there as the flagship broke: they turned and ran. And the parts that had hold of it then. */
  readonly fled?: readonly string[]; readonly held?: readonly string[]; readonly hands?: readonly string[];
  /** The kinds of ship that struck, once for each step and ship. */ readonly strikes?: readonly string[];
  /** The containers that were thrown, by their number, and at which kind: a blue one went into the Eclipse, and the page had an orange one (a player, 2026-12-28). */
  readonly crates?: readonly (readonly [no: number, at: string])[];
  /** So much blood it would have cost to end the turn in which it was won. */
  readonly loomed?: number;
  /** Who dealt the last blow, and to what kind of ship. */
  readonly last: { readonly who: Who; readonly kind: string } | null;
  /** Containers that were aboard as it began and as it was over. */
  readonly boxes: number;
  /** Where they stood then. */
  readonly at?: readonly Stood[];
};

export type Log = {
  readonly v: 2;
  /** The act that is being written, and whether it was written from its first day on. */
  readonly act: number; readonly whole: boolean;
  /** The print of where its first step was taken, and the steps since. */
  readonly from: string; readonly steps: readonly Step[];
  /** The fights of the acts before it, and the parts that were cut off wrecks in them. */
  readonly past: readonly Fought[]; readonly cuts: readonly Extract<Note, { n: "cut" }>[];
  /** Days of the acts before it, and how many containers she carried as each began. */
  readonly days?: readonly (readonly [day: number, boxes: number])[];
  /** The acts that have had their page: what was told, so that it is the same when it is read again. */
  readonly told: readonly Told[];
  /** How she came to the city, where she did. */
  readonly came?: Arrival;
};
export const EMPTY: Log = { v: 2, act: 0, whole: false, from: "", steps: [], past: [], cuts: [], told: [] };

/** One step as the page has it. */
export type Taken = { readonly key: string; readonly before: Observation; readonly after: Observation; readonly events: readonly PageEvent[] };
type Ev = { readonly t: string; readonly who?: string; readonly back?: number; readonly at?: number; readonly id?: string; readonly arm?: string; readonly to?: string | null; readonly from?: string; readonly by?: string | null; readonly rib?: number | null; readonly n?: number; readonly why?: string; readonly hands?: readonly (readonly [string | null, number])[] };

/** Where she stands, in eight signs. */
export function print(obs: Observation): string {
  const { page } = obs, fight = fightIn(obs);
  const all = [obs.act, obs.day, obs.lights, obs.blood, obs.containers, obs.deck.map((c) => `${c.uid}${c.way}${c.both ?? ""}`), obs.people.map((p) => p.id), obs.arms.length, obs.chart.at, obs.tally.turns, fight === null ? page : [fight.turn, fight.blood, fight.arms.map((a) => [a.id, a.on, a.grip]), fight.foes.map((f) => [f.id, f.hull, f.rib]), fight.things.map((x) => [x.id, x.n, x.rib])]];
  let h = 0x811c9dc5;
  for (const c of JSON.stringify(all)) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return h.toString(36);
}
const fightIn = (obs: Observation): Seen | null => ("at" in obs.page && obs.page.at === "fight" ? (obs.page.fight as Seen | null) : null);
/** What a ship is about to do to her now, as it says itself. */
const shots = (f: Seen["foes"][number]): number => f.acts.reduce((n, a) => n + (a.t === "shot" && (a.in ?? 0) === 0 ? (a.n ?? 0) : 0), 0);

/**
 * What a step of a fight did, out of the fight's own events.
 * Hull: a squeeze says what each hand gave; a thing that was thrown counts for the hand that threw it, and once more as what
 * it was; what a person's rule did counts for that person. Stopped: a blow that a thing or a held ship took counts for
 * whoever holds that; and a ship that had a blow ready, was held, and did not strike: all of that blow, for the hands that
 * were on it, by their grip. Closed: what a wound lost under the hands on it, in equal shares.
 */
function actOf(was: Seen, now: Seen | null, said: readonly Ev[], ends: boolean): Extract<Note, { n: "act" }> | null {
  let storm: number | null = null; const did: Did[] = [], ends_: Ended[] = [], own: (readonly [string, number])[] = [], flew = new Map<string, string>(), broke: string[] = [], threw: Throw[] = [], crates: (readonly [number, string])[] = [], robbed: string[] = [], arms = new Map(was.arms.map((a) => [a.id, a.card])), holds = new Map(was.arms.map((a) => [a.id, a.on]));
  for (const a of now?.arms ?? []) if (!arms.has(a.id)) arms.set(a.id, a.card);
  const kinds = new Map([...was.foes, ...(now?.foes ?? [])].map((f) => [f.id, f.kind])), things = new Map(was.things.map((x) => [x.id, x.kind])), grip = new Map(was.arms.map((a) => [a.id, a.grip]));
  for (const x of now?.things ?? []) if (!things.has(x.id)) things.set(x.id, x.kind);
  /** Which of her containers it is; of several that are tied together, the first of them. */
  const lays = new Map([...(now?.things ?? []), ...was.things].map((x) => [x.id, x.memo?.["lay"]] as const)), crateNo = (id: string): number | undefined => { const n = (/^c(\d+)$/.exec(id) ?? /(?:^| )c(\d+),/.exec(String(lays.get(id) ?? "")))?.[1]; return n === undefined ? undefined : Number(n); };
  // One that she has made better is told apart from the others of its kind until the end of this: `+`.
  const ways = new Map([...was.arms, ...(now?.arms ?? [])].map((a) => [a.id, a.way] as const));
  const hand = (arm: string | undefined | null): Who | null => { const card = arm == null ? undefined : arms.get(arm); return card === undefined ? null : `c:${card}${ways.get(arm!) == null ? "" : "+"}`; };
  const on = (id: string): readonly string[] => [...holds].flatMap(([arm, what]) => (what === id ? [arm] : [])), put = (who: Who | null, deed: Deed, n: number): void => { if (who !== null && n > 0) did.push([who, deed, n]); };
  const share = (id: string, deed: Deed, n: number, ids = on(id)): void => { const all = ids.reduce((s, a) => s + Math.max(1, grip.get(a) ?? 1), 0); for (const a of ids) put(hand(a), deed, (n * Math.max(1, grip.get(a) ?? 1)) / all); };
  const chained = (arms: Seen["arms"]): readonly string[] => { const held = new Set(arms.map((a) => a.on)), ids = new Set(arms.map((a) => a.id)); return arms.flatMap((a) => (held.has(a.id) || (a.on !== null && ids.has(a.on)) ? [a.card] : [])); }, had = chained(was.arms), linked = [...new Set(chained(now?.arms ?? []))].filter((card) => !had.includes(card)), used: (readonly [string, string])[] = [];
  // In one go: a blade that is turned on its own ship five times has done one thing.
  const feats = new Map<string, Feat>(), feat = (who: Who | null, id: string | undefined, n: number, how: Pick<Feat, "turned" | "threw"> = {}): void => { const kind = kinds.get(id ?? ""); if (who === null || kind === undefined || n <= 0) return; const by = who.replace(/\+$/, "") as Who, k = `${by} ${id} ${how.threw ?? ""} ${how.turned === true}`; feats.set(k, { who: by, on: kind, n: (feats.get(k)?.n ?? 0) + n, ...how }); };
  const turning = new Map<string, Who>(); /** What was thrown last: the other of the two that met did not fly. */ let flying: string | null = null, person: string | null = null, squeezed: Ev | null = null, thrower: string | null = null, struck: { readonly id: string; readonly by: Who | null } | null = null; const fell = new Map<string, Who | null>(), /* broken by the grip of all hands on it */ gripped = new Set<string>(), fired = new Set<string>();
  for (const [i, e] of said.entries()) {
    if (e.t === "person") { person = e.id ?? null; if (person !== null) put(`p:${person}`, "rule", 1); continue; }
    if (["part", "aim", "act", "draw", "spent", "bleed", "foe"].includes(e.t)) person = null;
    switch (e.t) {
      case "use": { const card = arms.get(e.who ?? ""), kind = kinds.get(e.to ?? ""); if (card !== undefined && kind !== undefined) used.push([card, kind]); break; }
      case "grab": case "pass": if (e.arm !== undefined) holds.set(e.arm, e.to ?? e.id ?? null); if (e.t === "pass" && e.from !== undefined) holds.set(e.from, null); break;
      case "letgo": if (e.arm !== undefined) { if (e.why === "throw") thrower = e.arm; holds.set(e.arm, null); } break;
      case "squeeze": squeezed = e; break;
      // A ship of theirs strikes one of theirs, or itself: whoever turned it did that (a player had Talok struck down by his own blade, and the page named the hand that held him; 2026-12-27).
      case "gun": { if (e.to == null || things.get(e.id ?? "") === "gun") break; const its = (a: string): boolean => TURNS.has(arms.get(a) ?? ""), arm = on(e.id ?? "").find(its) ?? [...holds].find(([a, what]) => what !== null && its(a))?.[0] ?? thrower, who: Who | null = person !== null ? `p:${person}` : hand(arm); if (who !== null) turning.set(e.id ?? "", who); break; }
      case "throw": { const what = kinds.get(e.id ?? "") ?? ({ crate: "box", wreck: "wreck", shell: "missile" } as Readonly<Record<string, string>>)[things.get(e.id ?? "") ?? ""], at = kinds.get(e.to ?? ""); thrower = on(e.id ?? "")[0] ?? null; flying = e.id ?? null; if (what !== undefined && at !== undefined) threw.push([what, at]); const no = what === "box" ? crateNo(e.id ?? "") : undefined; if (no !== undefined && at !== undefined) crates.push([no, at]); if (e.id !== undefined && kinds.has(e.id) && at !== undefined) flew.set(e.id, at); break; }
      case "hurt": {
        const by = e.by ?? "", n = e.n ?? 0, first = by[0] ?? "";
        // What hands do to the Winch's chain is taken off the Winch: it counts for them whichever ship it is that is hurt by it.
        if (by === "hands" && squeezed !== null) {
          const all = squeezed.hands ?? [], sum = all.reduce((s, [, x]) => s + x, 0) || 1;
          for (const [arm, x] of all) put(arm === null ? (was.people.some((p) => p.id === "ulla") ? "p:ulla" : null) : hand(arm), "hull", (n * x) / sum);
          if (person !== null) put(`p:${person}`, "hull", n);
          struck = { id: e.id ?? "", by: hand([...all].sort((a, b) => b[1] - a[1])[0]?.[0]) };
        } else if (turning.has(by)) { const who = turning.get(by)!;
          // Whoever has had their name said for it has it counted below, as what never came to us.
          if (first === "f") put("ship", "hull", n); if (who === "p:lucian") { put("p:lucian", "blows", 1); put("p:lucian", "stopped", n); } else put(who, "hull", n);
          if (by === e.id) feat(who, e.id, n, { turned: true }); struck = { id: e.id ?? "", by: who };
        } else if (first === "q") { put(`p:${by.slice(1)}`, "hull", n); feat(`p:${by.slice(1)}`, e.id, n); struck = { id: e.id ?? "", by: `p:${by.slice(1)}` }; }
        else if (first === "a") { put(hand(by), "hull", n); feat(hand(by), e.id, n); if (person !== null) put(`p:${person}`, "hull", n); struck = { id: e.id ?? "", by: hand(by) }; }
        // The districts that have risen fire together ("storm"): that is nobody's aboard.
        else if (by === "storm") { put("storm", "hull", n); struck = { id: e.id ?? "", by: "storm" }; }
        // What a shutter took its wall took as well: that is told once, and whoever struck the one had the other.
        else if (by === "shutter") struck = { id: e.id ?? "", by: (struck as { readonly by: Who | null } | null)?.by ?? null };
        // The city strikes where a hand of hers has called it to: that hand did it (a container was praised for it, for the name begins with the same letter; found 2026-12-27).
        else if (by === "city") { const arm = [...arms].find(([a, card]) => card === "burningGlass" && holds.get(a) === e.id)?.[0]; put(hand(arm), "hull", n); feat(hand(arm), e.id, n); struck = { id: e.id ?? "", by: hand(arm) }; }
        else {
          const what: Who | null = first === "f" ? "ship" : things.get(by) === "crate" || /^c\d/.test(by) ? "box" : null;
          put(what, "hull", n); if (thrower !== null) { put(hand(thrower), "hull", n); if (by === flying && by !== e.id) feat(hand(thrower), e.id, n, { threw: kinds.get(by) ?? ({ crate: "box", wreck: "wreck", shell: "missile" } as Readonly<Record<string, string>>)[things.get(by) ?? ""] ?? "wreck" }); } struck = { id: e.id ?? "", by: /* what a ship did to itself nobody threw at it */ by === e.id ? null : (what ?? hand(thrower)) };
        }
        fell.set(struck.id, struck.by); if (by === "hands") gripped.add(struck.id); else if (by !== "shutter") gripped.delete(struck.id);
        break;
      }
      case "break": { const kind = kinds.get(e.id ?? ""); if (kind !== undefined) { broke.push(kind); const by = fell.get(e.id ?? "") ?? null; /* `arm` is only the hand that had the best hold of it: where another blow broke it, it was that one (Tam's stroke broke three, and two were counted; of Talok's end the page named the Great Arm, and it was the city; both found 2026-12-27) */ const who = by !== null && !gripped.has(e.id ?? "") ? by : e.arm === undefined ? by : hand(e.arm), at = flew.get(e.id ?? ""); put(who, "broke", 1); ends_.push([kind, at !== undefined ? `thrown:${at}` : (who?.replace(/\+$/, "") ?? null)]); } break; }
      case "block": { fired.add(e.by ?? ""); const id = e.id ?? ""; if (kinds.has(id)) put("ship", "stopped", e.n ?? 0); else if (things.get(id) === "crate") put("box", "stopped", e.n ?? 0); if (on(id).length > 0) share(id, "stopped", e.n ?? 0); break; }
      case "blank": fired.add(e.by ?? ""); /* what comes right after somebody's name is theirs; a blow later in the same breath may be nothing of theirs */ if (person !== null && ["person", "blank"].includes(said[i - 1]?.t ?? "")) { put(`p:${person}`, "blows", 1); put(`p:${person}`, "stopped", e.n ?? 0); } break;
      case "still": if (person !== null) put(`p:${person}`, "blows", 1); break;
      case "again": case "back": case "born": if (person !== null) put(`p:${person}`, "hands", 1); break;
      case "room": case "more": if (person !== null) put(`p:${person}`, "hands", e.n ?? 0); break;
      case "aim": case "wound": case "batter": fired.add(e.by ?? ""); if (e.t === "wound" && e.by != null && arms.has(e.by)) own.push([arms.get(e.by)!, e.n ?? 0]); break;
      case "knit": { const id = `w${e.rib}`; if (person !== null) put(`p:${person}`, "closed", e.n ?? 0); else share(id, "closed", e.n ?? 0); break; }
      case "storm": if (e.at !== undefined) storm = e.at; break;
      // With the flagship gone the others run, and have robbed nobody.
      case "leave": if (!said.some((q) => q.t === "flees") && (was.foes.find((f) => f.id === e.id)?.has.length ?? 0) > 0) robbed.push(kinds.get(e.id!)!); break;
      default: break;
    }
  }
  // Agnieszka keeps a wound with a hand on it from bleeding, and no event says so: what is left of it is what it would have bled.
  if (ends && was.people.some((p) => p.id === "agnieszka")) was.wounds.forEach((w, rib) => { if (was.arms.some((a) => a.on === `w${rib}`)) put("p:agnieszka", "closed", Math.max(0, w.n - did.filter(([, deed]) => deed === "closed").reduce((n, [, , x]) => n + x, 0))); });
  if (ends) for (const f of was.foes) { const ids = was.arms.filter((a) => a.on === f.id).map((a) => a.id), n = shots(f); if (n > 0 && ids.length > 0 && !fired.has(f.id)) share(f.id, "stopped", n, ids); }
  // What one did several times is one entry, and rounded only here.
  const better = summed(did.flatMap(([who, deed, n]): Did[] => (who.endsWith("+") ? [[who.slice(0, -1) as Who, deed, n]] : [])));
  const all = new Map<string, Did>(); for (const [as, deed, n] of did) { const who = as.replace(/\+$/, "") as Who, k = `${who} ${deed}`; all.set(k, [who, deed, (all.get(k)?.[2] ?? 0) + n]); }
  for (const [who, deed, n] of [...all.values()]) if (deed === "broke") all.set(`${who} once`, [who, "once", n]);
  const it = { ...(all.size === 0 ? {} : { did: [...all.values()].map(([w, d, n]): Did => [w, d, Math.round(n * 10) / 10]) }), ...(better.length === 0 ? {} : { better }), ...(broke.length === 0 ? {} : { broke, ends: ends_ }), ...(own.length === 0 ? {} : { own }), ...(threw.length === 0 ? {} : { threw }), ...(crates.length === 0 ? {} : { crates }), ...((all) => (all.length === 0 ? {} : { strikes: all }))([...fired].flatMap((id) => kinds.get(id) ?? [])), ...(robbed.length === 0 ? {} : { robbed }), ...(storm === null ? {} : { storm }), ...(linked.length === 0 ? {} : { linked }), ...(used.length === 0 ? {} : { used }), ...((all) => (all.length === 0 ? {} : { feat: all.reduce((a, b) => (b.n > a.n ? b : a)) }))([...feats.values()].filter((x) => x.n >= GREAT)) };
  return Object.keys(it).length === 0 ? null : { n: "act", ...it };
}

type Costs = Readonly<Record<string, number>>;
/** What a turn cost by the kind of ship whose doing it was: what the fight had counted after it, less what it had before. `over`: what the run has counted of the whole fight, where that ended with it. */
function costOf(was: Seen, now: Seen | null, over: Costs, said: readonly Ev[]): NonNullable<Turn["cost"]> {
  const then: Costs = now?.cost ?? over, had: Costs = was.cost ?? {}, kinds = new Map(was.foes.map((f) => [f.id, f.kind])), times = (kind: string): number => said.filter((e) => (e.t === "batter" && kinds.get(e.by ?? "") === kind) || (e.t === "bleed" && e.rib != null && was.wounds[e.rib]?.of === kind)).length;
  return Object.entries(then).flatMap(([kind, n]): (readonly [string, number, number])[] => (n > (had[kind] ?? 0) ? [[kind, n - (had[kind] ?? 0), Math.max(1, times(kind))]] : [])).sort((a, b) => b[1] - a[1]);
}
const door = book.door as Door;
/** What a turn would cost if it ended as it begins: the engine's own reckoning, on what the player sees. */
function loomsIn(now: Seen): Looming {
  const { state: then, events } = forecast(door.known, now as unknown as State), out = now.arms.filter((a) => a.out <= 0), kinds = new Map(now.foes.map((f) => [f.id, f.kind])), held = out.flatMap((a) => kinds.get(a.on ?? "") ?? []);
  const struck = new Set((events as readonly Ev[]).flatMap((e) => (["batter", "wound", "aim"].includes(e.t) && kinds.has(e.by ?? "") ? [e.by!] : []))), had: Costs = now.cost ?? {};
  // A cut takes nothing yet: it opens a wound, and that bleeds as the next turn ends. It counts with all of its size, or the commonest close call of all was none (three players missed it, 2026-12-26).
  const cuts = (events as readonly Ev[]).filter((e) => e.t === "wound" && kinds.has(e.by ?? "")), would = new Map(Object.entries(then.cost ?? {}).map(([kind, n]) => [kind, n - (had[kind] ?? 0)] as const)); for (const e of cuts) { const kind = kinds.get(e.by!)!; would.set(kind, (would.get(kind) ?? 0) + (e.n ?? 0)); }
  const by = [...would].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).flatMap(([kind]) => Array.from({ length: Math.max(1, [...struck].filter((id) => kinds.get(id) === kind).length) }, () => kind));
  return [Math.max(0, now.blood - Math.max(0, then.blood)) + cuts.reduce((n, e) => n + (e.n ?? 0), 0), held.length, out.length, by, [...new Set(held)]];
}
/** Whether she bled only when no ship was left. */
function bled(was: Seen, now: Seen | null, said: readonly Ev[]): boolean {
  const first = said.findIndex((e) => e.t === "bleed" && (e.n ?? 0) > 0); if (first < 0 || (now !== null && now.foes.length > 0)) return false;
  return was.foes.length === 0 || (said.some((e) => e.t === "break") && said.findLastIndex((e) => e.t === "break") < first && !said.some((e) => e.t === "batter" || e.t === "wound"));
}
/** The turn as she ended it. */
function turnOf(was: Seen, now: Seen | null, blood: number, said: readonly Ev[], over: Costs): Turn {
  const kinds = new Map(was.foes.map((f) => [f.id, f.kind])), open = was.wounds.map((w) => w.n);
  const hits = said.flatMap((e): Turn["hits"] => ((e.t === "wound" || e.t === "batter") && kinds.has(e.by ?? "") ? [[kinds.get(e.by!)!, e.rib ?? null, e.n ?? 0, e.t === "batter" ? 1 : 0]] : []));
  // Every blow went to one bay, and a Lure Magnet of hers was at work; or a Fuse went off while a hand still had hold of it.
  const bays = new Map<number, number>(); for (const [, rib, n] of hits) if (rib !== null) bays.set(rib, (bays.get(rib) ?? 0) + n); const drawn = hits.length > 1 && Math.max(0, ...bays.values()) >= 0.7 * hits.reduce((a, [, , n]) => a + n, 0) && ((was.lure ?? null) !== null || was.arms.some((a) => a.card === "readingLamp" && a.on !== null)), fuses = new Set(was.foes.filter((f) => f.kind === "fireship").map((f) => f.id));
  const fault = drawn ? "readingLamp" : hits.some(([kind]) => kind === "fireship") && was.arms.some((a) => a.on !== null && fuses.has(a.on)) ? "fireship" : undefined;
  return {
    ...(fault === undefined ? {} : { fault }), n: was.turn, was: was.blood, blood, max: was.max, open, cut: now?.wounds.map((w) => w.n) ?? open, foes: was.foes.map((f): Foe => [f.id, f.kind, f.hull, f.max]), hands: was.arms.filter((a) => a.out <= 0).map((a) => [a.card, a.on]),
    ...(was.battle === undefined || now === null ? {} : { lights: now.lights }), boxes: stoodIn(was), hits, cost: costOf(was, now, over, said), due: now === null ? 0 : now.foes.reduce((n, f) => n + shots(f), 0) + now.wounds.reduce((n, w) => n + w.n, 0), ...(now === null || now.over !== null ? {} : { next: loomsIn(now) }), ...(bled(was, now, said) ? { after: true } : {}),
  };
}

/** Less than this in one go is nothing that anybody tells of. */
const GREAT = 20;
/** Parts that make a ship strike its own side, or itself, with what it had ready for us. */
const TURNS: ReadonlySet<string> = new Set(["captainsChair", "falseRib", "growingPains", "jackInTheBox"]);
/** Nothing has happened in this run yet. */
const isNew = (obs: Observation): boolean => obs.act === 1 && obs.day === 1 && obs.story.length === 0 && obs.road.length <= 1 && obs.tally.turns === 0;
/** Days without a stop on which her blood came back by so much are a rest that is told. */
const RESTS = 8;

/** Who was still there as the flagship broke, or as the lights had driven it off; and which of her parts had hold of it then. */
function leftAt(was: Seen, said: readonly Ev[], group: string): { readonly fled?: readonly string[]; readonly held?: readonly string[]; readonly hands: readonly string[] } {
  const its = was.foes.find((f) => f.kind === group)?.id, gone = new Set<string | undefined>(), holds = new Map(was.arms.map((a) => [a.id, a.on])), cards = new Map(was.arms.map((a) => [a.id, a.card])); let held: readonly string[] | null = null;
  const now = (): readonly string[] => [...holds].flatMap(([a, on]) => (on !== null && on === its ? [cards.get(a)!] : []));
  for (const e of said) { if (e.t === "break" && e.back === undefined) { if (e.id === its) held ??= now(); gone.add(e.id); } if ((e.t === "grab" || e.t === "pass") && e.arm !== undefined) holds.set(e.arm, e.to ?? e.id ?? null); if (e.t === "letgo" && e.arm !== undefined) holds.set(e.arm, null); }
  const fled = was.foes.flatMap((f) => (f.id === its || gone.has(f.id) ? [] : [f.kind])), all = held ?? now(); return { ...(fled.length === 0 ? {} : { fled }), ...(all.length === 0 ? {} : { held: all }), hands: was.arms.filter((a) => a.out <= 0).map((a) => a.card) };
}
/** The log after one step. */
export function noted(had: Log, { key, before, after, events }: Taken): Log {
  const stands = print(before), l: Log = isNew(before) ? { ...EMPTY, act: 1, whole: true, from: stands } : had.act !== before.act ? { ...had, act: before.act, whole: false, from: stands, steps: [] } : had;
  // Behind the point she stands at everything was taken back.
  const at = l.steps.length === 0 || l.steps.at(-1)!.at === stands ? l.steps.length : l.from === stands ? 0 : l.steps.findLastIndex((s) => s.at === stands) + 1, notes: Note[] = [];
  const was = fightIn(before), now = fightIn(after), said = events.flatMap((e) => (e.e === "fought" ? (e.events as readonly Ev[]) : []));
  if (was !== null && said.length > 0) {
    const ends = key === "f:end" && was.over === null, act = actOf(was, now, said, ends);
    if (act !== null) notes.push(act);
    if (ends) notes.push({ n: "turn", it: turnOf(was, now, now?.blood ?? after.blood, said, Object.fromEntries(Object.entries(after.cost).map(([kind, n]) => [kind, n - (before.cost[kind] ?? 0)]))) });
  }
  for (const e of events) {
    if (e.e === "fightBegun") notes.push({ n: "begun", group: e.group, rank: e.rank, day: after.day, blood: after.blood, max: after.bloodMax, boxes: after.containers, ...(now === null ? {} : { at: stoodIn(now), next: loomsIn(now) }), ...((n) => (n > 0 ? { stormed: n } : {}))((now?.battle as { readonly stormed?: number } | undefined)?.stormed ?? 0) });
    if (e.e === "fightWon") notes.push({ n: "won", group: e.group, rank: e.rank, day: before.day, turns: e.turns, blood: after.blood, boxes: after.containers, ...(e.rank === "boss" && was !== null ? leftAt(was, said, e.group) : {}) });
    if (e.e === "behind" && !events.some((q) => q.e === "containers" && q.n > 0)) notes.push({ n: "behind", day: before.day });
    if (e.e === "end" && !e.won && was !== null) notes.push({ n: "lost", day: before.day });
  }
  for (const x of after.chosen.slice(before.chosen.length)) if (x.choice !== null) { const about = aboutOf((x as { readonly about?: unknown }).about); notes.push({ n: "event", day: before.day, id: `${x.signal}.${x.choice}`, ...(about === undefined ? {} : { about }) }); }
  if (at === 0 && isNew(before)) notes.push({ n: "day", day: before.day, boxes: before.containers, lights: before.lights });
  if (after.day !== before.day) notes.push({ n: "day", day: after.day, boxes: after.containers, lights: after.lights });
  if ("ask" in before.page && before.page.ask === "wrecks" && key.startsWith("graft:")) { const [, at_ = "", id = ""] = key.split(":"), of = before.page.wrecks[Number(at_)]?.foe; if (of !== undefined) notes.push({ n: "cut", id, of, day: before.day }); }
  if (was === null && now === null && after.day > before.day && after.blood - before.blood >= RESTS && "at" in before.page && before.page.at === "quiet") notes.push({ n: "rest", day: before.day, days: after.day - before.day, from: before.blood, to: after.blood });
  return { ...l, steps: [...l.steps.slice(0, at), { at: print(after), ...(notes.length === 0 ? {} : { notes }) }] };
}

/** The fights that were written down in these steps. */
export function foughtIn(steps: Log["steps"], act: number): readonly Fought[] {
  const all: Fought[] = [];
  type Open = { -readonly [K in keyof Fought]: Fought[K] extends readonly (infer T)[] ? T[] : Fought[K] };
  let open: Open | null = null, looms: Looming | undefined, did: Did[] = [], fell: string[] = [], ends: Ended[] = [], own: (readonly [string, number])[] = [], storm: number | undefined;
  const shut = (more: Partial<Open>): void => { if (open !== null) all.push({ ...open, ...more, did: summed(open.did), ...(open.better === undefined ? {} : { better: summed(open.better) }) }); open = null; };
  for (const x of steps.flatMap((s) => s.notes ?? [])) {
    if (x.n === "begun") { shut({}); looms = x.next; did = []; fell = []; ends = []; own = []; storm = undefined; open = { group: x.group, rank: x.rank, act, day: x.day, blood: x.blood, max: x.max, low: x.blood, left: x.blood, turns: [], long: 0, end: "on", did: [], broke: [], threw: [], robbed: [], last: null, boxes: x.boxes ?? 0, ...(x.at === undefined ? {} : { at: x.at }), ...(x.stormed === undefined ? {} : { stormed: x.stormed }) }; continue; }
    if (open === null) continue;
    const it: Open = open;
    if (x.n === "act") { if (x.feat !== undefined) it.feats = [...(it.feats ?? []), x.feat]; if (x.linked !== undefined) it.linked = [...new Set([...(it.linked ?? []), ...x.linked])]; if (x.used !== undefined) it.used = [...(it.used ?? []), ...x.used]; it.did.push(...(x.did ?? [])); if (x.better !== undefined) it.better = [...(it.better ?? []), ...x.better]; did.push(...(x.did ?? [])); fell.push(...(x.broke ?? [])); ends.push(...(x.ends ?? [])); own.push(...(x.own ?? [])); storm = x.storm ?? storm; it.threw.push(...(x.threw ?? [])); if (x.strikes !== undefined) it.strikes = [...(it.strikes ?? []), ...x.strikes]; if (x.crates !== undefined) it.crates = [...(it.crates ?? []), ...x.crates]; it.robbed.push(...(x.robbed ?? [])); if (x.broke !== undefined) { it.broke.push(...x.broke); const who = x.ends !== undefined ? x.ends.at(-1)?.[1] ?? undefined : x.did?.findLast(([, deed]) => deed === "broke")?.[0]; it.ends = [...(it.ends ?? []), ...(x.ends ?? x.broke.map((k): Ended => [k, null]))]; it.last = who === undefined ? null : { who, kind: x.broke.at(-1)! }; } }
    if (x.n === "turn") { it.turns.push({ ...x.it, ...(looms === undefined ? {} : { loomed: looms }), did: summed(did), fell, ...(ends.length === 0 ? {} : { ends }), ...(own.length === 0 ? {} : { own }), ...(storm === undefined ? {} : { storm }) }); looms = x.it.next; did = []; fell = []; ends = []; own = []; storm = undefined; it.long = x.it.n; it.low = Math.min(it.low, x.it.blood); it.left = x.it.blood; }
    // An older build wrote down only how a fight began and ended: then its end is its one turn, and of a ship with a name of its own we know who it was.
    if (x.n === "won" && it.turns.length === 0) it.turns.push({ n: x.turns, was: it.blood, blood: x.blood, max: it.max, open: [0, 0, 0, 0, 0], cut: [0, 0, 0, 0, 0], foes: it.rank === "fight" ? [] : [["f1", it.group, 0, 1]], hands: [], boxes: [], hits: [], due: 0 });
    if (x.n === "won") shut({ end: "won", long: x.turns, left: x.blood, low: Math.min(it.low, x.blood), ...(x.fled === undefined ? {} : { fled: x.fled }), ...(x.held === undefined ? {} : { held: x.held }), ...(x.hands === undefined ? {} : { hands: x.hands }), ...(looms === undefined ? {} : { loomed: looms[0] }) });
    if (x.n === "lost") shut({ end: "lost", left: 0, low: 0 });
  }
  shut({});
  return all;
}
function summed(did: readonly Did[]): Did[] { const all = new Map<string, Did>(); for (const [who, deed, n] of did) { const k = `${who} ${deed}`, had = all.get(k)?.[2] ?? 0; all.set(k, [who, deed, deed === "once" ? Math.max(had, n) : Math.round((had + n) * 10) / 10]); } return [...all.values()]; }
export const restsIn = (steps: Log["steps"]): readonly Extract<Note, { n: "rest" }>[] => steps.flatMap((s) => s.notes ?? []).filter((x): x is Extract<Note, { n: "rest" }> => x.n === "rest");

export const cutsIn = (l: Log): Log["cuts"] => [...l.cuts, ...l.steps.flatMap((s) => s.notes ?? []).filter((x): x is Log["cuts"][number] => x.n === "cut")];

/** What she carried as this day began; null: nobody wrote it down. */
export function boxesOn(l: Log, day: number): number | null {
  const all = [...(l.days ?? []), ...l.steps.flatMap((s) => s.notes ?? []).flatMap((x): (readonly [number, number])[] => (x.n === "day" ? [[x.day, x.boxes]] : []))], on = all.findLast(([d]) => d <= day);
  return on === undefined ? null : on[1];
}

/** The act is told, or not: what comes next is written from here on, and its fights are kept for what they say later. */
export const turned = (l: Log, now: Observation): Log => ({ ...l, act: now.act, whole: true, from: print(now), steps: [], cuts: cutsIn(l), days: [...(l.days ?? []), ...l.steps.flatMap((s) => s.notes ?? []).flatMap((x): (readonly [number, number])[] => (x.n === "day" ? [[x.day, x.boxes]] : []))], past: [...l.past, ...foughtIn(l.steps, l.act).map((f) => ({ ...f, turns: f.turns.filter((t, i) => i === 0 || t.blood === f.low).slice(0, 2) }))] });
export const tells = (l: Log, told: Told): Log => ({ ...l, told: [...l.told.filter((t) => t.act !== told.act), told] });

/** A log out of a save. One of an older build is put into this form as far as it goes: it knew of fights only what they cost, and its pages were made of other things. */
export function read(raw: unknown): Log {
  if (typeof raw !== "object" || raw === null) return EMPTY;
  const l = raw as { readonly v?: number; readonly steps?: unknown; readonly began?: { readonly act: number } | null; readonly from?: string; readonly came?: Arrival };
  if (l.v === 2 && Array.isArray(l.steps)) return raw as Log;
  if (l.v !== 1 || !Array.isArray(l.steps)) return EMPTY;
  const steps = (l.steps as readonly { readonly at: string; readonly notes?: readonly { readonly n: string }[] }[]).map((s): Step => { const notes = (s.notes ?? []).filter((x): x is Note => ["begun", "won"].includes(x.n)); return { at: s.at, ...(notes.length === 0 ? {} : { notes }) }; });
  return { ...EMPTY, act: l.began?.act ?? 0, whole: false, from: l.from ?? "", steps, ...(l.came === undefined ? {} : { came: l.came }) };
}

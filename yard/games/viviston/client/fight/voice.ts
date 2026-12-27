// What is heard of the fight: the sound for each thing that happens, said as it happens. Whoever is alongside is known by
// ear, so a voice learns what every ship is, and what every wreck was.

import type { People } from "../peoples.ts";
import { peopleOf } from "../peoples.ts";
import { momentsOf } from "../sound/bosses.ts";
import { AT } from "../sound/numbers.ts";
import type { Bite } from "../sound/which.ts";
import { biteOf } from "../sound/which.ts";
import type { How } from "../sound/mouth.ts";
import { sound } from "../sound/mouth.ts";
import type { Nears } from "../sound/often.ts";
import { LANDS } from "../../look/hauled.ts";
import { weighs } from "../../ship/struck.ts";
import { KNOCKS } from "./quill.ts";
import type { Weapon } from "../weapons.ts";
import { isOfNewLook, takesOf, weaponOf } from "../weapons.ts";
import type { Ev, Fight, Foe, Thing } from "./seam.ts";
import { torn } from "./shows.ts";
import { great } from "./voice-great.ts";

/** Between two lights that go out together. */
const LIGHT = 520;
/** So much lower and slower one hears a boss come. */
const GREAT = 0.84;
/** And between two hands that come out of her. */
const NEXT = 60;
/** The blow is in the armour, and then in her: near enough to be one. */
const BEHIND = 25;
/** What has no edge and no teeth: before a blunt blow only such a one is heard, and whoever strikes bluntly with something else is heard by the blow alone (asked for so, 2026-12-23). */
const DULL: ReadonlySet<Weapon | Bite> = new Set<Weapon | Bite>(["ram", "hammer", "weight", "press", "missile", "lurker.look", "scavenger.look", "fuse.look", "precedent.look", "harrow.look", "capstan.look", "muster.look", "stone.look"]);
/** The blows of one ship that come within so many ms of each other are one row, and each after the first is so many dB softer: four together are no louder than one that is heavy (asked for so, 2026-12-23). */
const ROW = 1600, SOFTER = [4, 5.5, 6.5] as const;
/** From when a thing stands in her until the hand that brought it slackens. ms */
const TIRED = 420;
/** Until a hand that was let go is back at her, or as good as. ms */
const HOMES = 240;
/** Shields that burn within this of each other are one burning. */
const ONE = 900;
/** So long is the chord her voices close on. */
const CHORD = 2900;
/** What a ship does to her hands with an edge or a weight, by the name of the act (content/foes). */
const EDGES: Readonly<Record<string, Weapon>> = { snip: "shears", needles: "saw", squeeze: "press", tidy: "blade" };

/** In the new look: whose missile, or who as one, comes nearer all the while. */
const NEARS: ReadonlySet<string> = new Set(["tagalong", "fireship"]);


/** Who sent a missile is known of it, though nothing that is drawn asks for it. */
type Sent = Thing & { readonly by?: string | null };

export type Voice = { readonly knows: (f: Fight) => void; readonly say: (e: Ev) => void };
/** Who is on the way, and comes in a later turn. */
type Expects = { readonly comes?: readonly { readonly kind: string }[] };
/** What only the board knows: whether somebody wants it quick, and whether a ship is held fast. */
type Asks = { readonly brief: () => boolean; readonly caught: (f: Fight, x: Foe) => boolean };
export function voice({ brief, caught }: Asks = { brief: () => false, caught: () => false }): Voice {
  const kinds = new Map<string, string>();
  /** What each ship was built with. */
  const whole = new Map<string, number>();
  const whose = (id: string | null | undefined): { readonly whose: People } => ({ whose: peopleOf(kinds.get(id ?? "") ?? "") ?? "melk" });
  let burnt = -ONE, closed = -CHORD;
  /** Who has been known to be on the way, and is not here yet. A turn's board is told before the turn is played, and whoever came in it is not on the way there any more. */
  const due: string[] = [];
  /** What was something else before it was a container. */
  const boxes = new Set<string>(), isBox = (id: string): boolean => id[0] === "c" || boxes.has(id);
  /** What is put away, by its id. */
  const away = (id: string): "box" | "wreck" => (isBox(id) ? "box" : "wreck");
  const last = great(caught);
  /** What was thrown last. */
  let thrown: string | null = null;

  /** Who comes in silence now: with its touch that is over, and the touch is the heavier for it. If it never comes the music is back by itself as its time is up (`sound.thins`). */
  let looms: string | null = null;
  const touches = (by: string | null | undefined): boolean => { if (looms === null || by !== looms) return false; looms = null; sound.thins(0); return true; };

  /** The last ship of the act in the new look: nothing is heard of it as it comes, its jaw is as loud whatever it costs, and its ram is the heaviest blow of the act (asked for so, 2026-12-23). */
  const isHarrow = (id: string | null | undefined): boolean => { const kind = kinds.get(id ?? ""); return kind === "usualChannels" && isOfNewLook(kind); };
  /** It stands open over her and waits, from when it tore itself loose until it has struck or is held again: the music stands back (asked for so, 2026-12-23). `strained`: so often it has hauled at her hands with nothing in between; `flung`: so many hands it has thrown off since it tore itself loose. */
  let waits: string | null = null, strained = 0, flung: number | null = null, rammed = -ONE;
  const waitsFor = (id: string | null): void => { waits = id; sound.waits(id !== null); };
  const gapes = (f: Fight): string | null => {
    const x = f.over !== null ? undefined : f.foes.find((q) => isHarrow(q.id)); if (x === undefined || caught(f, x)) return null;
    // The board of the turn after it is said before that turn is played: until its ram has touched her it is waited for.
    return torn(x, f) !== null || (waits === x.id && torn(x, { turn: f.turn - 1 }) === "rams") ? x.id : null;
  };

  /** What stood open over her and waited strikes: that is the ram, or the press of the Capstan. */
  const rams = (by: string | null | undefined): boolean => { if (waits === null || by !== waits) return false; waitsFor(null); rammed = performance.now(); return true; };

  /** Whose blow was the last, when, and which of its row it was. */
  const NONE = { by: "", at: -ROW, nth: 0 };
  let row = NONE;
  /** How softly one more blow is heard that comes after others of the same ship. */
  const inRow = (by: string | null | undefined, order = ""): How => { const at = performance.now(), /* those of the Muster strike as one, and are one row; a blow that another one gave the order for is none of the row before it */ who = kinds.get(by ?? "") === "muster" ? "muster" : (by ?? "") + order, nth = who !== "" && who === row.by && at - row.at < ROW ? row.nth + 1 : 0; row = { by: who, at, nth }; return nth === 0 ? {} : { less: SOFTER[Math.min(nth, SOFTER.length) - 1]! }; };

  /** What somebody strikes her with is in the rib now; what has no weapon is heard by the wound alone. */
  const strikes = (by: string | null | undefined, n: number, how: How = {}, blunt = false): void => {
    const kind = kinds.get(by ?? "") ?? "", weapon = weaponOf(kind), heavy = touches(by);
    // One that goes off has been heard as it went ("blast").
    if (rams(by)) return kind === "capstan" ? sound.presses(n, how) : sound.rams(n, how);
    // What a container has stopped in part is one blow.
    if (isHarrow(by) && performance.now() - rammed < ONE) return;
    if (blunt && !DULL.has(isOfNewLook(kind) ? biteOf(kind) : (weapon ?? "blade"))) return;
    if (isOfNewLook(kind)) return kind === "fireship" ? undefined : sound.bite(biteOf(kind), n, heavy || isHarrow(by) ? { ...how, gain: 0, dip: 9 } : how);
    if (weapon !== null) sound.blow(weapon, n, { ...how, ...whose(by) });
  };
  /** One more blow of theirs lands, and how what it does is heard. With what a ship strikes is heard with the first of its row alone: it is one gesture along her, however often it hits (asked for so, 2026-12-23). */
  const hits = ({ by, order }: Ev, n: number, blunt = false): How => { const how = inRow(by, order); if (how.less === undefined || waits === by) strikes(by, n, {}, blunt); return how; };
  const takes = (by: string | null | undefined): void => {
    const kind = kinds.get(by ?? "") ?? "", tool = takesOf(kind);
    if (isOfNewLook(kind)) return kind === "wrecker" ? sound.taking("magnet") : sound.bite(biteOf(kind));
    if (tool !== null) sound.taking(tool);
  };

  /** When the page shows that it touches. */
  const meets = (e: Ev): { readonly in?: number } => (typeof e.in === "number" ? { in: e.in } : {});
  /** How near a ship is to breaking once this hand has pressed it: one more such would do it, it has lost half, or it is far from it; 0: it breaks (asked for so, 2026-12-24). */
  const nears = ({ id = "", n = 0, left }: Ev): 0 | Nears => (left === undefined ? 1 : left <= 0 ? 0 : left <= n ? 3 : left <= (whole.get(id) ?? 0) / 2 ? 2 : 1);
  /** A hand closes on something: on a wound, a container, a wreck, a ship. */
  const holds = (id: string, e: Ev): void => {
    if (id[0] === "w") return sound.shut();
    if (isBox(id)) return sound.leaves();
    sound.grip({ ...whose(id), ...meets(e), ...(e.large === undefined ? {} : { large: e.large }) });
  };
  /** From here on `id` is heard as `from` is. */
  const alike = (id: string | null | undefined, from: string | null | undefined): void => {
    const kind = kinds.get(from ?? "");
    if (id != null && kind !== undefined) kinds.set(id, kind);
  };
  const says = (e: Ev): void => {
    const n = e.n ?? 0, id = e.id ?? e.to ?? "";
    switch (e.t) {
      // Her hands.
      case "touch": return sound.take();
      // The pointer lies on something, or the arrow keys have gone to it.
      case "over": return sound.feels(id[0] === "a");
      // A new one, the `n`th that comes now, in so many ms: near as they follow each other, each is heard by itself.
      case "joins": return sound.out(n, { after: Math.max(Number(e.in ?? 0), n * NEXT) });
      // A tired hand is asked for more; a ship that is pressed is only being read.
      case "refused": return id[0] === "a" ? sound.no() : undefined;
      // It was let go over nothing, or over somebody who does not take it, and goes home (asked for so, 2026-12-23).
      case "homes": return sound.skin({ after: HOMES });
      case "grab": case "pass": return holds(id, e);
      // Each hand by itself; where there are several each is a step higher than the one before.
      case "grips": return n > 0 ? sound.squeeze(n, { ...whose(id), nears: nears(e), ...meets(e), ...(e.at === undefined ? {} : { step: e.at }) }) : undefined;
      // A blow runs up a chain of hands: each a step higher.
      case "passes": return sound.squeeze(Math.min(20, n), { step: Number(e.at ?? 0) });
      case "caught": return sound.caught(whose(id));
      case "strike": return sound.arm({ gain: 3 });
      case "slip": return sound.letGo();
      // Struck aside before it could do it.
      case "putoff": return sound.knocks({ after: 1000 * KNOCKS });
      // A hand that slipped has been heard, and one that throws, passes on, or loses what it held is heard by that.
      case "letgo": if (e.why === "made" && flung !== null && isHarrow(e.from)) return sound.thrown(flung++); return e.why === "drop" ? sound.letGo() : undefined;
      // The last ship of the act hauls at the hands that hold it, and tears itself loose of them.
      case "strains": return isHarrow(id) ? sound.strains(strained++) : undefined;
      case "tears": if (!isHarrow(id)) return; flung = 0; return sound.tears();
      // Where it stands now a hand of hers has more of it (asked for so, 2026-12-24).
      case "gains": return sound.grip({ ...whose(id), in: 50, gain: -3 });
      case "put": return isBox(id) ? sound.rack() : sound.lay();
      // Put away. A hand carries a thing in, which is quiet: it is heard as it stands ("down"), and after it the hand, which is weaker now. What the words put into her is there at once (asked for so, 2026-12-23). What her hands still hold as a fight is won has no cubicle (`rib`): it is only laid by.
      case "stow": return e.arm !== undefined ? undefined : e.rib != null ? sound.stows(away(id)) : isBox(id) ? sound.rack() : sound.lay();
      // What is brought down into her, by a hand that puts it away or as she hauls in what is left of a ship, stands there in `in` ms.
      case "down": return sound.stows(away(id), meets(e));
      case "stowed": return sound.letGo({ after: TIRED, gain: -8, rate: 0.88 });
      case "sit": return sound.lay();
      // Taken up, and put back where it was.
      case "laid": return sound.lay({ gain: -8 });
      case "born": case "become": return sound.grow();
      // What a ship does to itself out there nobody feels.
      case "grow": return id[0] === "f" ? undefined : sound.more(n);
      case "drink": return n >= 4 ? sound.eat({ gain: -6 }) : undefined;
      // What she throws.
      case "throw": thrown = id; return sound.tumble(id[0] === "f" ? { rate: 0.86 } : {});
      // A container that is no more bursts, whatever it was thrown at; the hull it struck says so by itself.
      case "gone": return isBox(id) ? sound.burst(10) : undefined;
      case "blast": return isOfNewLook(kinds.get(id) ?? "") ? sound.bite(biteOf(kinds.get(id) ?? ""), n + 8, { gain: 2 }) : sound.blow("missile", n + 8, { ...whose(id), gain: 2 });
      // A loose piece of a ship of the Court is down, so heavy; and in `up` ms it goes up again, if it does (asked for so, 2026-12-24).
      case "seals": return sound.stone(n, e.up);
      // Or it slides level to its place, and is there in `in` ms.
      case "slides": return sound.slab(n, meets(e));
      // Sentence is down on her, with all that its five blows come to.
      case "falls": rams(id); return sound.downs(n);
      case "gun": return strikes(id, n, { gain: -5 });
      case "lob": return sound.tumble();
      // It is held at her shield, and does not get in.
      case "blank": touches(e.by); return sound.stops(rams(e.by) ? { gain: 3, rate: 0.8, dip: 9 } : {});
      // It has set out, and touches her in `n` ms: nothing of it is heard before.
      case "looms": looms = e.by ?? null; return sound.thins(n);
      // She goes for a ship with all she has: her breath, held.
      case "ram": return sound.brace({ gain: -2 });
      // A line goes out from ship to ship and is taut at once.
      case "strung": return sound.taut({ gain: -3 });
      // The city asks for a quarter of itself, over the radio; the ship it hits says the rest.
      case "city": return sound.word();
      // What holds is heard as a weight that she takes in the bone; what does not says so as it is gone (asked for so, 2026-12-23).
      case "block": { const how = hits(e, n); return !isBox(id) || e.left === 0 ? undefined : sound.blocks(how); }
      // What her hands do to a hull is heard as they press.
      case "hurt": {
        if (n <= 0 || e.by === "hands" || e.by === "bleeding") return;
        // One clear sound for all the missiles of the city.
        if (e.by === "storm") return sound.blow("missile", 40, { gain: 4, dip: 9 });
        // A tick for 1; the more it takes off, the deeper, the longer and the louder (asked for so, 2026-12-23).
        const k = Math.min(1, n / 22), heft = { rate: 1.22 - 0.42 * k, gain: -9 + 10 * k, dip: n >= 6 ? 3 + 4 * k : 0 };
        // A ship thrown at a ship: the blow itself, the one that is hit, and a little after it the one that was thrown.
        if (id === thrown) return sound.dent(n, { ...whose(id), ...heft, after: 70, gain: -7 });
        if (e.by === "ram") sound.blow("ram", n, { ...heft, gain: 2 });
        if (e.by === thrown && thrown?.[0] === "f") sound.blow("ram", n, { ...whose(thrown), gain: -6 + 5 * k });
        return sound.dent(n, { ...whose(id), ...heft });
      }
      // The last of them is about to break: nothing sounds. It has a name of its own: the rules call it `still` when a ship is kept from acting, and with Ifeoma aboard that ended the music of a whole fight (2026-12-23).
      case "lull": sound.still(60); sound.creeps(null); return sound.hush();
      // The last one is the loudest thing there is, and then her voices close; for a boss there are more of them, and lower.
      case "break": {
        // The last ship of the act has an end of its own: it comes down on her, and only when her hands are rid of it do her voices close. Who wants it quick has the next page by then.
        const own = e.why === undefined ? null : momentsOf(kinds.get(id) ?? ""), later = brief() ? 0 : isHarrow(id) ? AT.off : (own?.off ?? 0);
        if (id === waits) waitsFor(null);
        if (isHarrow(id)) sound.sinks(); else if (own !== null) sound.great(last.onHer(id) ? (own.onHer ?? own.breaks) : own.breaks); else sound.hull({ ...whose(id), ...meets(e), ...(e.why === undefined ? {} : { gain: 3 }) });
        if (e.why !== undefined) { closed = performance.now() + later; sound.chord({ after: (/* not before what is left of it lies in her */ own === null && !isHarrow(id) ? 1000 * LANDS : 420) + later }); }
        return e.why === "boss" ? sound.chord({ after: 330 + later, rate: 0.75, gain: -2 }) : undefined;
      }
      case "gold": return sound.rack({ gain: -9 - 0.4 * n, rate: 0.9 + 0.035 * n });
      // Her wounds.
      case "wound": { const was = rammed, how = hits(e, n, e.soft !== undefined);
        // It came as a blunt blow, and Thin Skin made a wound of it: the blow first, and then the cut opens in it (asked for so, 2026-12-24).
        if (e.soft !== undefined) { sound.batter(n, { ...how, gain: -4 }); return sound.wound(n, { ...how, after: 190, gain: -3 }); }
        // All that a heavy blow does to her is in the ram already: with it both together were over the ceiling.
        if (rammed !== was) return sound.wound(n, { after: 80, gain: -5 });
        sound.wound(n, { ...how, after: 80 }); return weighs(n).stop > 0 ? sound.deep(n, { ...how, after: 1000 * weighs(n).stop }) : undefined; }
      // A blunt one opens nothing: what it is struck with leads, and all of her is pushed by it. Nothing of it rings on, however heavy it is (asked for so, 2026-12-23).
      case "batter": { const was = rammed, how = hits(e, n, true); return sound.batter(n, { ...how, after: BEHIND, ...(rammed !== was ? { gain: -5 } : {}) }); }
      case "knit": return e.left === 0 ? sound.seal() : sound.shut({ gain: -4 });
      // They are about to strike: she holds her breath.
      case "ends": return n > 0 ? sound.brace({ gain: -4 }) : undefined;
      // One that was known to come later is an arrival; whoever is called out of another ship only comes alongside (asked for so, 2026-12-23).
      case "enter": { const at = due.indexOf(e.kind ?? ""); if (at < 0) return sound.comes(whose(id)); due.splice(at, 1); return sound.arrives(whose(id)); }
      // Before a boss she holds her breath: its music, which the shell begins with the page, waits until it is there, and nothing goes on by itself; her heart beats once, low (asked for so, 2026-12-23).
      case "hushed": sound.hold(true); return sound.still(0);
      // The shadow of the last ship of the first act goes over her in silence: not even her heart is heard (asked for so, 2026-12-23).
      case "beats": return isHarrow(id) ? undefined : sound.once({ gain: 2, rate: 0.8 });
      // Then it shuts its rake once over her, before anybody has moved.
      case "snaps": return isHarrow(id) ? sound.snaps() : undefined;
      case "pushes": sound.hold(false); sound.again(); { const own = momentsOf(kinds.get(id) ?? ""); return isHarrow(id) ? undefined : own !== null ? sound.great(own.comes) : sound.comes({ ...whose(id), gain: 2, rate: GREAT }); }
      case "undone": return sound.again();
      // The music goes. Her heart beats twice more; then nothing is heard, until she goes.
      case "lost": sound.blood(null); sound.open(0); sound.creeps(null); return sound.still(500);
      // She lets her breath go; not into the chord.
      case "won": return performance.now() - closed < CHORD ? undefined : sound.breath({ gain: -2 });
      case "heart": return sound.beat(n === 0 ? { gain: 4 } : { gain: 1, rate: 0.88 });
      case "goes": return sound.drifts();
      // Swallowed whole: the arm hauls it down, and then the gulp (Gullet: asked for so, 2026-12-24).
      case "swallow": sound.eat({ after: 520, gain: 5, rate: 0.7 }); return sound.arm({ gain: 3, rate: 0.85 });
      // Dragged past her bays: heard at each of them (Keelhaul: asked for so, 2026-12-24).
      case "haul": return sound.drags(n, meets(e));
      case "seize": takes(e.by); return sound.leaves({ gain: -3 });
      case "stick": return takes(e.by);
      case "cut": return sound.knocks({ gain: -4, rate: 1.12 });
      // The saw has gone through: there are two.
      case "make": return e.off === undefined ? undefined : sound.knocks({ gain: -4, rate: 1.12 });
      case "act": {
        if (e.act === "graze") {
          const again = performance.now() - burnt < ONE;
          burnt = performance.now();
          return sound.burn(again ? { gain: -8 } : {});
        }
        const edge = EDGES[e.act ?? ""];
        // What they do among themselves does not touch her, and nothing is heard of it.
        return edge !== undefined ? sound.blow(edge, 6, whose(e.by)) : e.act === "press" || e.act === "haul" ? takes(e.by) : undefined;
      }
      case "dark": for (let i = 0; i < n; i++) sound.day({ after: i * LIGHT }); return;
      default: return undefined;
    }
  };
  return {
    knows: (f) => {
      for (const x of f.foes) { kinds.set(x.id, x.kind); whole.set(x.id, x.max); }
      const things: readonly Sent[] = f.things;
      for (const x of things) if (x.kind === "crate") boxes.add(x.id); else if (x.of) kinds.set(x.id, x.of); else alike(x.id, x.by);
      const { comes = [] } = f as Fight & Expects; for (const { kind } of comes) if (!due.includes(kind)) due.push(kind);
      sound.creeps(creeping(f));
      last.knows(f);
      const open = last.waits(f) ?? gapes(f); if (open !== waits) waitsFor(open);
    },
    say: (e) => {
      if (e.t !== "strains" && e.t !== "over") strained = 0;
      // Whoever sets out anew, and every new turn, begins a row of its own.
      if (e.t === "looms" || e.t === "ends") row = NONE;
      if (e.t === "enter" && e.id !== undefined && e.kind !== undefined) kinds.set(e.id, e.kind);
      if (e.t === "break") alike(e.wreck, e.id);
      if (e.t === "snatch") alike(e.id, e.from);
      if (e.t === "lob") alike(e.id, e.by);
      if (e.t === "change" && e.kind === "crate" && e.id !== undefined) boxes.add(e.id);
      if (!last.says(e)) says(e);
    },
  };
}

/** How near the nearest thing is that creeps toward her, 0 to 1; null: nothing does. It comes nearer as her hands are spent, and by the turn. */
export function creeping(f: Fight): number | null {
  const spent = f.arms.length === 0 ? 1 : f.arms.filter((a) => a.acted || a.on !== null).length / f.arms.length;
  const all = f.foes.filter((x) => weaponOf(x.kind) === "missile" || (isOfNewLook(x.kind) && NEARS.has(x.kind))).flatMap((x) => x.acts.filter((a) => a.t === "shot" || a.t === "blast").map((a) => (0.25 + 0.75 * spent) / (1 + (a.in ?? 0))));
  return f.over !== null || all.length === 0 ? null : Math.max(...all);
}

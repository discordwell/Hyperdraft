// What only the last ship of an act does, as it is heard (asked for so, 2026-12-23): each of them has events of its own, or does with the common ones what nobody else does. The voice
// of the fight asks here first (voice.ts); what is said here is not said there again.

import { PANE, paneLeft, panes } from "../../content/foes/glasshouse.ts";
import { biteOf } from "../sound/which.ts";
import type { Case, Fruit } from "../sound/mouth.ts";
import { sound } from "../sound/mouth.ts";
import { peopleOf } from "../peoples.ts";
import { isOfNewLook, weaponOf } from "../weapons.ts";
import { HANGS, left as until } from "./blocks.ts";
import { RIPE } from "./fruit.ts";
import type { Ev, Fight, Foe } from "./seam.ts";

/** What happens to several within this of each other happens to them at once. ms */
const ATONCE = 700;
/** The first four of the Muster fall off it so long after one another (`apart` in entry.ts). ms */
const PARTS = 200;
/** From when a case of Appeal is broken until the wall it stood in splits. ms */
const SPLITS = 250;
/** What Sentence breaks as it comes down is gone within so long. ms */
const ONEBLOW = 300;

/** How many of them it has happened to just now, the one that is asked about not among them. */
function counter(): (what: string) => number {
  const last = new Map<string, { readonly at: number; readonly n: number }>();
  return (what) => { const at = performance.now(), was = last.get(what), n = was !== undefined && at - was.at < ATONCE ? was.n + 1 : 0; last.set(what, { at, n }); return n; };
}

export type Great = {
  readonly knows: (f: Fight) => void;
  /** Says what is to be heard of it; true: that is all there is to hear. */
  readonly says: (e: Ev) => boolean;
  /** Who stands over her now and waits to strike, if one of them does. */
  readonly waits: (f: Fight) => string | null;
  /** This one lay on her as it came to its end, and it was not her hands that broke it. */
  readonly onHer: (id: string) => boolean;
};
export function great(caught: (f: Fight, x: Foe) => boolean): Great {
  const nth = counter(), kinds = new Map<string, string>(), is = (id: string | null | undefined, kind: string): boolean => kinds.get(id ?? "") === kind;

  // The Orchard: what hangs on it by its id, and what is in it; which of it is ripe; and what has fallen out of it.
  const hung = new Map<string, Fruit>(), fell = new Set<string>();
  let ripe: ReadonlySet<string> = new Set();
  const orchard = (e: Ev & { readonly of?: string }): boolean => {
    const id = e.id ?? e.to ?? "", of = hung.get(id);
    if (e.t === "hangs") { hung.set(id, e.of as Fruit); return true; }
    if (e.t === "stow" && fell.delete(id)) { sound.stows("box"); return true; }
    // As it comes its fruit swells one after another, and only the last of them is ripe.
    if (e.t === "swells") { const [first] = ripe; if (e.n === RIPE && first !== undefined) sound.ripens(hung.get(first)!); return true; }
    if (of === undefined) return false;
    switch (e.t) {
      // It grows in silence, and says so once it is ripe.
      case "grow": {
        if (!ripe.has(id)) return true;
        const i = nth("ripens"); if (i === 0 && ripe.size > 2) sound.bears();
        sound.ripens(of, i); return true;
      }
      case "grab": case "pass": hung.delete(id); sound.picks(of); return true;
      case "gone": hung.delete(id); sound.eaten(of, nth("eaten")); return true;
      // It still hung there as the ship broke: its glass bursts, and it is a container.
      case "change": hung.delete(id); fell.add(id); sound.falls(of, 0); return true;
      default: return false;
    }
  };

  // The Capstan: so many lengths of its chain are still out; and when its press shut, for the chain runs out again with that.
  let out = 0, shut = -Infinity, waiting: string | null = null;
  const capstan = (e: Ev): boolean => {
    if (e.t === "hooked") { sound.hooked(); return true; }
    // As it comes, each haul as it is seen, at whatever pace; and then its press, on nothing.
    if (e.t === "tugs") { sound.tugs(e.n ?? 1); return true; }
    if (e.t === "clacks") { sound.clacks(); return true; }
    if (e.by != null && waiting === e.by && (e.t === "batter" || e.t === "block" || e.t === "blank")) shut = performance.now();
    if (e.t === "act" && e.act === "haul") { if (performance.now() - shut > 4000) sound.hauls(out); return true; }
    if (!is(e.id, "chain")) return false;
    if (e.t === "caught") sound.stands();
    return e.t === "caught" || e.t === "hurt" || e.t === "mend";
  };

  // The Glasshouse: what is hit is a pane, and it holds or it goes; the last one is its breaking (bosses.ts). Its planters by their ids, and whether one of them is on its way down.
  const pots = new Set<string>(); let falls = false;
  const glasshouse = (e: Ev): boolean => {
    if (e.t === "lob" && e.id != null && is(e.by, "glasshouse")) { pots.add(e.id); sound.plants(nth("plants")); return true; }
    // It breaks with its blow, whether that gets through or not; what the blow does to her is heard with it.
    if (e.t === "land") falls = pots.has(e.id ?? "");
    else if (falls && (e.t === "batter" || e.t === "block" || e.t === "blank")) { falls = false; sound.potted(nth("potted")); }
    else if (e.t === "hurt" && pots.has(e.by ?? "")) sound.potted(0, { gain: -4 });
    if (!is(e.id, "glasshouse")) return false;
    if (e.t === "mend") { sound.heals(); return true; }
    if (e.t !== "hurt" || (e.n ?? 0) <= 0 || e.left === undefined || e.left <= 0) return false;
    if (paneLeft(e.left) === PANE) sound.goes(panes(e.left).filter((x) => x > 0).length, nth("goes")); else sound.creaks();
    return true;
  };

  // The Muster: so many of them are there.
  let small = 0;
  const muster = (e: Ev): boolean => {
    if (e.t === "enter" && e.kind === "muster") { sound.loose(nth("loose")); return true; }
    // As it comes it is one ship, until the first three fall off it.
    if (e.t === "parts" && is(e.id, "muster")) { for (const i of [0, 1, 2, 3]) sound.loose(i, { after: i * PARTS }); return true; }
    // The last of the twelve has an end of its own (bosses.ts).
    if (e.t !== "break" || e.why !== undefined || !is(e.id, "muster")) return false;
    sound.one(small); return true;
  };

  // Appeal: who it is; the three ships it has in it, in the order in which they come out; and on whom her hands lie.
  let wall: string | null = null, cases: readonly Case[] = [], left: readonly string[] = [], held: ReadonlySet<string> = new Set(), due: ReadonlySet<string> = new Set();
  const caseOf = (kind: string): Case => ({ by: isOfNewLook(kind) ? biteOf(kind) : weaponOf(kind), whose: peopleOf(kind) ?? "melk" });
  const appeal = (e: Ev): boolean => {
    if (wall === null) return false;
    // As it comes, each of the three is seen in its niche; the first of them is let out at once.
    if (e.t === "niche" || e.t === "lets") { const one = cases[e.at ?? 0]; if (one !== undefined) sound[e.t === "lets" ? "retried" : "tried"](one); return true; }
    if (e.t === "enter" && due.has(e.kind ?? "")) { sound.retried(caseOf(e.kind ?? "")); return true; }
    if (e.t === "mend") { sound.mends(held.has(e.id ?? "") || held.has(wall)); return true; }
    // With each of the three a third of the wall goes; with the last of them all of it, and that says so itself.
    if (e.t === "break" && e.id !== wall && left.some((id) => id !== e.id)) sound.third({ after: SPLITS });
    return e.t === "hurt" && e.id === wall;
  };

  // Sentence: in which turn it was about to fall, until it has; when it was down on her; and that it has come to its end there, which its breaking itself does not tell.
  let hangs: { readonly id: string; readonly turn: number } | null = null, down = -Infinity, ended: string | null = null;
  const sentence = (e: Ev): boolean => {
    switch (e.t) {
      case "sinks": sound.nears(e.n ?? 0); return true;
      case "sheds": sound.sheds(nth("sheds")); return true;
      case "falls": hangs = null; down = performance.now(); return false;
      case "break": if (e.id === hangs?.id) hangs = null; return false;
      case "act":
        if (!is(e.by, HANGS)) return false;
        if (e.act === "ends") ended = e.by ?? null; else if (e.act === "rises") { sound.lifts(); return true; }
        return false;
      // Its five blows are one, and what they break is broken in it.
      case "batter": case "block": case "blank": case "wound": return is(e.by, HANGS);
      case "gone": return performance.now() - down < ONEBLOW;
      default: return false;
    }
  };

  return {
    knows: (f) => {
      const { comes = [] } = f as Fight & { readonly comes?: readonly { readonly kind: string }[] };
      for (const x of f.foes) kinds.set(x.id, x.kind);
      for (const x of f.things) if (x.kind === "fruit") hung.set(x.id, x.of as Fruit);
      // Ripe is what the ship is about to do something with.
      ripe = new Set(f.foes.flatMap((x) => x.acts.flatMap((a) => (a.id !== undefined && hung.has(a.id) ? [a.id] : []))));
      small = f.foes.filter((x) => x.kind === "muster").length;
      wall = f.foes.find((x) => x.kind === "appeal")?.id ?? null;
      held = new Set(f.arms.flatMap((a) => (a.on === null ? [] : [a.on])));
      // The board after a turn is told before the turn is played: whoever comes in it was on the way until now.
      if (wall !== null) { due = new Set([...due, ...comes.map((x) => x.kind)]); cases = [...f.foes.filter((x) => x.id !== wall), ...comes].map((x) => caseOf(x.kind)); left = [...f.foes.map((x) => x.id).filter((id) => id !== wall), ...comes.map((x) => x.kind)]; }
    },
    says: (e) => {
      if (e.t === "enter" && e.id !== undefined && e.kind !== undefined) kinds.set(e.id, e.kind);
      return [orchard, capstan, glasshouse, muster, appeal, sentence].some((it) => it(e));
    },
    waits: (f) => {
      // In the turn in which it falls all stands back until it is down. The board after that turn is told before the turn is played.
      const wall = f.foes.find((q) => q.kind === HANGS); if (wall !== undefined && f.over === null && until(wall) === 0) hangs = { id: wall.id, turn: f.turn }; else if (hangs !== null && f.turn > hangs.turn + 1) hangs = null;
      if (hangs !== null) return hangs.id;
      const x = f.over !== null ? undefined : f.foes.find((q) => q.kind === "chain"), ship = f.foes.find((q) => q.kind === "capstan"), was = out; out = x?.hull ?? 0;
      // One length is left, and nobody holds it: the ship behind it waits. In the board after that the chain has run out again, and that is told before its press has shut.
      return (waiting = x !== undefined && ship !== undefined && ((x.hull === 1 && !caught(f, x)) || (waiting === ship.id && x.hull > was)) ? ship.id : null);
    },
    onHer: (id) => ended === id,
  };
}

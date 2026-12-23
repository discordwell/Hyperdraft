// Plays a card's steps through the fight's own engine, on a small board of its own, and says after each what there is to
// draw. In a fight the board has the player's own hands and the ships that are there, as they are at this moment.

import { book } from "../../content/game.ts";
import type { Door } from "../../fight/door.ts";
import { can, copy, Fight, lay, step } from "../../fight/engine.ts";
import type { Arm, Card, Face, Foe, State, Thing } from "../../fight/types.ts";
import type { Cast, Role, Scene, Step } from "./scenes.ts";
import { SCENES } from "./scenes.ts";

const K = (book.door as Door).known;

/** One that plays, as a step shows it. */
export type Body = {
  readonly role: Role;
  readonly is: "hand" | "ship" | "box";
  /** Its grip, its hull or its number. */
  readonly n: number;
  /** Its number is what the last act has left of it. */
  readonly changed: boolean;
  /** What a hand holds. */
  readonly on: Role | null;
  /** A hand that is done for this turn. */
  readonly limp: boolean;
  /** A ship: the grip on it, and what catches it. */
  readonly grip?: number;
  readonly pull?: number;
  readonly caught?: boolean;
};
export type Frame = {
  readonly says: string;
  /** Who is there. */
  readonly bodies: readonly Body[];
  readonly arrow: readonly [from: Role, to: Role] | null;
  /** What the one that the arrow goes to loses by it, hit by hit. Its number is still the one from before. */
  readonly hits: readonly number[];
};

const ROLES: readonly Role[] = ["me", "b", "c", "f", "g", "box"];
type Ids = Readonly<Partial<Record<Role, string>>>;
type Board = { readonly s: State; readonly ids: Ids };
type Me = Pick<Card, "card" | "way">;

const wants = (cast: Cast): readonly Role[] => ROLES.filter((r) => r === "me" || cast[r] !== undefined);
const isHand = (r: Role): r is "me" | "b" | "c" => r === "me" || r === "b" || r === "c";
/** They only stand there: what a ship does by itself is not what the card shows. */
const quiet = (f: Fight): State => {
  for (const x of f.s.foes) Object.assign(x, { acts: [], next: null, still: 99, has: [] });
  f.look();
  return copy(f.s);
};
const laid = (deck: readonly Me[], containers: number): State => lay({
  seed: 1, group: "", act: 1, rank: "fight", foes: [], deck: deck.map((c) => ({ uid: null, id: c.card, way: c.way })), people: [], places: ["plain", "plain", "plain", "plain", "plain"],
  blood: 70, max: 70, containers, lights: 40, city: 0, hits: 1, begins: [], carry: {},
});

/** The plain example of a cast. */
function plain(me: Me, cast: Cast): Board {
  const hands = wants(cast).filter(isHand), ids: Partial<Record<Role, string>> = {};
  const f = new Fight(K, laid(hands.map((r) => (r === "me" ? me : { card: cast[r] as string, way: null })), cast.box === undefined ? 0 : 1));
  for (const [i, r] of hands.entries()) { const card = f.s.deck.find((c) => c.id === `a${i}`); if (card !== undefined && f.fetch(card) !== undefined) ids[r] = card.id; }
  for (const r of ["f", "g"] as const) {
    const at = cast[r], x = at === undefined ? undefined : (f.enter("picket") as Foe | undefined);
    if (at === undefined || x === undefined) continue;
    x.hull = x.max = at[0]; x.pull = at[1];
    ids[r] = x.id;
  }
  const box = f.s.things[0];
  if (cast.box !== undefined && box !== undefined) { box.n = cast.box; ids.box = box.id; }
  return { s: quiet(f), ids };
}

/** The boards that this moment of a fight has for a cast, the likeliest first: her own hands with their grips, and ships that are there. */
function* moments(s: State, me: string, cast: Cast): Generator<Board> {
  const mine = s.arms.find((a) => a.id === me), roles = wants(cast);
  if (mine === undefined || mine.out > 0 || mine.grip < 1) return;
  // The strongest hands and the largest ships last longest, so there is most to see of them.
  const others = s.arms.filter((a) => a.id !== me && a.stuck === null && a.out === 0 && a.grip > 1).sort((a, b) => b.grip - a.grip).slice(0, 4);
  const ships = [...s.foes].sort((a, b) => b.hull - a.hull).slice(0, 4), crates = s.things.filter((x) => x.kind === "crate" && x.land === null).slice(-1);
  const pool = (r: Role): readonly string[] => (isHand(r) ? others : r === "box" ? crates : ships).map((x) => x.id);
  function* fill(at: number, ids: Ids): Generator<Ids> {
    const r = roles[at];
    if (r === undefined) return yield ids;
    if (r === "me") return yield* fill(at + 1, { ...ids, me });
    for (const id of pool(r)) if (!Object.values(ids).includes(id)) yield* fill(at + 1, { ...ids, [r]: id });
  }
  for (const ids of fill(0, {})) {
    const there = new Set(Object.values(ids)), t = copy(s);
    Object.assign(t, {
      arms: t.arms.filter((a) => there.has(a.id)).map((a): Arm => ({ ...a, on: null, also: [], turns: 0, acted: false, threw: false, limp: false, waits: null, fresh: false, memo: {} })),
      foes: t.foes.filter((x) => there.has(x.id)).map((x): Foe => ({ ...x, tame: false, kept: 0, turns: 0, lost: 0, bleeds: 0, rib: null })),
      things: t.things.filter((x) => there.has(x.id)).map((x): Thing => ({ ...x, home: x.home ?? 0, rib: null, left: null, stands: false, held: 0 })),
      wounds: t.wounds.map(() => ({ n: 0, was: 0, by: null })),
      // What comes next is hidden from her, so nothing of it is played.
      deck: [], gone: [], later: [], dice: 1, blood: t.max, city: 0, over: null,
    });
    yield { s: quiet(new Fight(K, t)), ids };
  }
}

type Look = ReadonlyMap<Role, Body>;
/** Everybody on the board, as the engine has them. */
function look(s: State, ids: Ids): Look {
  const f = new Fight(K, copy(s)), there = new Map<Role, Body>();
  const roleOf = (id: string | null): Role | null => ROLES.find((r) => id !== null && ids[r] === id) ?? null;
  for (const role of ROLES) {
    const id = ids[role], a = f.s.arms.find((x) => x.id === id), x = f.s.foes.find((y) => y.id === id), t = f.s.things.find((y) => y.id === id), as = { role, changed: false, on: null, limp: false };
    if (a !== undefined) there.set(role, { ...as, is: "hand", n: a.grip, on: roleOf(a.on), limp: a.limp });
    else if (x !== undefined) there.set(role, { ...as, is: "ship", n: x.hull, grip: f.gripOn(x.id), pull: f.pullOf(x), caught: f.caught(x) });
    else if (t !== undefined) there.set(role, { ...as, is: "box", n: t.n });
  }
  return there;
}
type Ev = { readonly t: string; readonly id?: string; readonly n?: number };

/** Plays the steps on this board; null: here they cannot be done, or show nothing. */
function plays(steps: readonly Step[], { s, ids }: Board): readonly Frame[] | null {
  let at = s, was = look(s, ids), hurt: readonly Ev[] = [];
  const frames: Frame[] = [];
  for (const { says, acts, during = false, arrow, caught = [] } of steps) {
    let last: Frame["arrow"] = null;
    for (const act of acts) {
      const [verb = "", from, to] = act.split(":") as [string, Role?, Role?], key = [verb, ...[from, to].flatMap((r) => (r === undefined ? [] : [ids[r]]))].join(":");
      if (!can(K, at, key)) return null;
      const it = step(K, at, key);
      was = look(at, ids);
      at = it.state;
      hurt = (it.events as readonly Ev[]).filter((e) => e.t === "hurt");
      if (from !== undefined && to !== undefined) last = [from, to];
    }
    const is = look(at, ids);
    // A hand or a ship that is lost on the way shows something else than the card.
    if (ROLES.some((r) => r !== "box" && ids[r] !== undefined && !is.has(r)) || caught.some((r) => is.get(r)?.caught !== true)) return null;
    const goes = arrow ?? last, to = goes?.[1], hits = hurt.flatMap((e) => (to !== undefined && e.id === ids[to] ? [e.n ?? 0] : []));
    const bodies = [...(during ? was : is).values()].map((b): Body => { const now = b.role === to && hits.length > 0 ? (was.get(b.role) ?? b) : b; return { ...now, changed: b === now && !during && hurt.some((e) => e.id === ids[b.role]) }; });
    frames.push({ says, bodies, arrow: goes, hits });
  }
  return frames;
}

const sceneOf = (card: string, way: Face): Scene | null => { const it = SCENES[card]; return it === undefined ? null : ((way === null ? undefined : it[way === "both" ? "own" : way]) ?? it.as); };
const known = new Map<string, readonly Frame[] | null>();
/** The steps of a card anywhere but in a fight; null: its words say it. */
export function steps(card: string, way: Face): readonly Frame[] | null {
  const key = `${card} ${way ?? ""}`;
  let it = known.get(key);
  if (it === undefined) { const scene = sceneOf(card, way); known.set(key, (it = scene === null ? null : plays(scene.steps, plain({ card, way }, scene.cast)))); }
  return it;
}
/** So many boards of a moment are tried before the plain example is shown. */
const TRIES = 12;
const seen = new WeakMap<object, Map<string, readonly Frame[] | null>>();
/** The steps of a hand in a fight, with what is there. `s` is the fight as the page shows it. */
export function stepsNow(s: object, hand: string): readonly Frame[] | null {
  let all = seen.get(s);
  if (all === undefined) seen.set(s, (all = new Map()));
  let it = all.get(hand);
  if (it === undefined) {
    const f = s as State, a = f.arms.find((x) => x.id === hand), scene = a === undefined ? null : sceneOf(a.card, a.way);
    it = null;
    if (a !== undefined && scene !== null) {
      let n = 0;
      for (const b of moments(f, hand, scene.cast)) if ((it = plays(scene.steps, b)) !== null || ++n >= TRIES) break;
      it ??= steps(a.card, a.way);
    }
    all.set(hand, it);
  }
  return it;
}

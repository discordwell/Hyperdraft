// Plays a card's steps through the fight's own engine, on a small board of its own, and says after each what there is to
// draw. In a fight the board has the player's own hands and the ships that are there, as they are at this moment.

import { book } from "../../content/game.ts";
import type { Door } from "../../fight/door.ts";
import { can, copy, Fight, keys, lay, step } from "../../fight/engine.ts";
import type { Act, Arm, Card, Face, Foe, State, Thing } from "../../fight/types.ts";
import type { Cast, Role, Scene, Step } from "./scenes.ts";
import { SCENES } from "./scenes.ts";

const K = (book.door as Door).known;

/** One that plays, as a step shows it. */
export type Body = {
  readonly role: Role;
  readonly is: "hand" | "ship" | "wreck" | "box" | "rib" | "wound" | "person";
  /** Of a person: who it is. */
  readonly who?: string;
  /** Its grip, its hull or its number; a person has none, nor has a rib without a wound. */
  readonly n: number | null;
  /** Its number is what the last act has left of it. */
  readonly changed: boolean;
  /** What the last act takes from its number or puts to it, one after another. The number is still the one from before. */
  readonly hits: readonly number[];
  /** What a hand holds. */
  readonly on: readonly Role[];
  /** A hand that is done for this turn, and one that is out of the fight. */
  readonly limp: boolean;
  readonly gone?: true;
  /** A ship: the grip on it, and what catches it. */
  readonly grip?: number;
  readonly pull?: number;
  readonly caught?: boolean;
  /** A ship: the blows it will strike as the turn ends. */
  readonly blows?: readonly number[];
  /** A thing in the air: the ship it comes down on. */
  readonly over?: Role;
  /** A container on her back. */
  readonly back?: boolean;
};
export type Frame = {
  readonly says: string;
  /** Who is there. */
  readonly bodies: readonly Body[];
  readonly arrow: readonly [from: Role, to: Role] | null;
  /** New hands that the last act brought. */
  readonly hands: number;
  /** Her blood, and what the last act took of it or gave. */
  readonly blood: { readonly n: number; readonly by: number } | null;
  /** The places her hands take, of those there are. */
  readonly places: { readonly n: number; readonly of: number } | null;
};

const ROLES: readonly Role[] = ["me", "b", "c", "f", "g", "box", "s", "t", "w", "p", "q"];
type Ids = Partial<Record<Role, string>>;
type Blow = { readonly by: string; readonly ns: readonly number[]; readonly at: Role | null; readonly blunt: boolean };
type Board = { readonly s: State; readonly ids: Readonly<Ids>; readonly blow: Blow | null };
type Me = Pick<Card, "card" | "way">;

const wants = (cast: Cast): readonly Role[] => ROLES.filter((r) => r === "me" || cast[r] !== undefined);
const isHand = (r: Role): r is "me" | "b" | "c" => r === "me" || r === "b" || r === "c";
const isBox = (r: Role): r is "box" | "s" | "t" => r === "box" || r === "s" || r === "t";
const part = (said: string): Me => { const [card = "", way] = said.split("+"); return { card, way: (way ?? null) as Face }; };
const strikes = (x: Act): x is Act & { readonly n: number } => (x.t === "shot" || x.t === "lob" || x.t === "blast") && (x.n ?? 0) > 0 && (x.in ?? 0) === 0;
/** Ships do nothing by themselves here, for that is not what the card shows; but the one whose blow it is about strikes on every turn, and where the scene has it. */
const poise = (s: State, ids: Readonly<Ids>, blow: Blow | null): State => {
  const f = new Fight(K, s);
  for (const x of f.s.foes) {
    if (blow?.by !== x.id) { Object.assign(x, { acts: [], next: null, still: 99, has: [] }); continue; }
    // At what it is meant for, or where nothing is.
    const at = blow.at === null ? undefined : ids[blow.at], there = blow.at === "w" ? Number(at?.slice(1)) : [...f.s.things, ...f.s.foes].find((y) => y.id === at)?.rib, rib = there ?? [3, 2, 1, 0].find((q) => f.front(q) === undefined && f.s.wounds[q]?.n === 0) ?? 0;
    Object.assign(x, { acts: blow.ns.map((n): Act => ({ t: "shot", rib, n, ...(blow.blunt ? { blunt: true } : {}) })), next: null, has: [] });
  }
  f.look();
  return copy(f.s);
};
const laid = (deck: readonly Me[], containers: number, more: Partial<State> = {}): State => ({ ...lay({
  seed: 1, group: "", act: 1, rank: "fight", foes: [], deck: deck.map((c, i) => ({ uid: `u${i}`, id: c.card, way: c.way })), people: [], places: ["plain", "plain", "plain", "plain", "plain"],
  blood: 70, max: 70, containers, lights: 40, city: 0, hits: 1, begins: [], carry: {},
}), ...more });
/** What comes next is hidden from her, so these come for it, and only where the card brings new hands. */
const drawn = (cast: Cast): Card[] => (cast.deck === true ? laid(Array.from({ length: 30 }, () => part("palm")), 0).deck.map((c, i) => ({ ...c, id: `a${900 + i}` })) : []);
const enter = (f: Fight, [hull, pull]: readonly [number, number]): string => { const x = f.enter("picket") as Foe; x.hull = x.max = hull; x.pull = pull; return x.id; };

/** The plain example of a cast. */
function plain(card: Me, cast: Cast): Board {
  const me = cast.me === undefined ? card : part(cast.me), hands = wants(cast).filter(isHand), boxes = ROLES.filter(isBox).filter((r) => cast[r] !== undefined), ids: Ids = {};
  const f = new Fight(K, laid(hands.map((r) => (r === "me" ? me : part(cast[r] ?? ""))), boxes.length, { people: [cast.p, cast.q].flatMap((id) => (id === undefined ? [] : [{ id, counts: {} }])), ...(cast.blood === undefined ? {} : { blood: cast.blood }) }));
  for (const [i, r] of hands.entries()) {
    const of = f.s.deck.find((c) => c.id === `a${i}`);
    if (of === undefined) continue;
    ids[r] = of.id;
    if (r === "me" && cast.lies === true) { f.s.deck = f.s.deck.filter((c) => c !== of); f.s.gone = [of]; } else f.fetch(of);
  }
  for (const r of ["f", "g"] as const) if (cast[r] !== undefined) ids[r] = enter(f, cast[r]);
  // Without a ship there is no fight. This one is not in the picture.
  if (f.s.foes.length === 0) enter(f, [99, 99]);
  // The one that is taken first lies on top.
  for (const [i, r] of [...boxes].reverse().entries()) { const x = f.s.things[i]; if (x !== undefined) { x.n = cast[r] as number; ids[r] = x.id; } }
  if (cast.w !== undefined) { ids.w = "w4"; f.s.wounds[4] = { n: cast.w, was: cast.w, by: null }; }
  for (const r of ["p", "q"] as const) if (cast[r] !== undefined) ids[r] = `q${cast[r]}`;
  f.s.deck = [...f.s.deck, ...drawn(cast)];
  const blow = cast.blow === undefined ? null : { by: ids[cast.blow.by] as string, ns: cast.blow.ns, at: cast.blow.at ?? null, blunt: cast.blow.blunt === true };
  return { s: poise(copy(f.s), ids, blow), ids, blow };
}

/** The boards that this moment of a fight has for a cast, the likeliest first: her own hands with their grips, and ships that are there. */
function* moments(s: State, me: string, cast: Cast): Generator<Board> {
  const mine = s.arms.find((a) => a.id === me), roles = wants(cast);
  if (mine === undefined || mine.out > 0 || mine.grip < 1) return;
  // The strongest hands and the largest ships last longest, so there is most to see of them.
  const others = s.arms.filter((a) => a.id !== me && a.stuck === null && a.out === 0 && a.grip > 1).sort((a, b) => b.grip - a.grip).slice(0, 4);
  const ships = [...s.foes].sort((a, b) => b.hull - a.hull).slice(0, 4), crates = s.things.filter((x) => x.kind === "crate" && x.land === null && x.home !== null).reverse();
  const front = new Set(s.things.map((x) => x.rib)), ribs = s.wounds.map((w, i) => ({ id: `w${i}`, n: w.n, bare: w.n === 0 && !front.has(i) })).filter((x) => (cast.w === 0 ? x.bare : x.n > 0)).sort((a, b) => b.n - a.n).slice(0, 1);
  const pool = (r: Role): readonly { readonly id: string }[] => (isHand(r) ? others : r === "f" || r === "g" ? ships : r === "w" ? ribs : r === "p" || r === "q" ? s.people.map((p) => ({ id: `q${p.id}` })) : crates.slice(["box", "s", "t"].indexOf(r)).slice(0, 1));
  function* fill(at: number, ids: Ids): Generator<Ids> {
    const r = roles[at];
    if (r === undefined) return yield ids;
    if (r === "me") return yield* fill(at + 1, { ...ids, me });
    for (const { id } of pool(r)) if (!Object.values(ids).includes(id)) yield* fill(at + 1, { ...ids, [r]: id });
  }
  for (const ids of fill(0, {})) {
    const there = new Set(Object.values(ids)), t = copy(s), by = cast.blow === undefined ? undefined : t.foes.find((x) => x.id === ids[cast.blow?.by ?? "f"]);
    // As hard as it strikes now, or as the hardest that it has shown.
    const n = by === undefined ? 0 : Math.max(by.most, ...by.acts.filter(strikes).map((x) => x.n));
    if (cast.blow !== undefined && n === 0 || cast.blow?.blunt === true && by !== undefined && !by.acts.some((x) => strikes(x) && new Fight(K, t).blunt(by, x))) continue;
    const arms = t.arms.filter((a) => there.has(a.id)).map((a): Arm => ({ ...a, on: null, also: [], turns: 0, acted: false, threw: false, limp: false, waits: null, fresh: false, memo: {} })), it = arms.find((a) => a.id === me);
    Object.assign(t, {
      arms: cast.lies === true ? arms.filter((a) => a !== it) : arms,
      foes: t.foes.filter((x, i) => there.has(x.id) || i === 0 && cast.f === undefined && cast.g === undefined).map((x): Foe => ({ ...x, tame: false, kept: 0, turns: 0, lost: 0, bleeds: 0, rib: null })),
      things: t.things.filter((x) => there.has(x.id) || cast.all === true && crates.includes(x)).map((x): Thing => ({ ...x, home: x.home ?? 0, rib: null, left: null, stands: false, held: 0 })),
      wounds: t.wounds.map((w, i) => (ids.w === `w${i}` ? w : { n: 0, was: 0, by: null })), people: t.people.filter((p) => there.has(`q${p.id}`)),
      deck: drawn(cast), gone: cast.lies === true && it !== undefined ? [it] : [], later: [], dice: 1, city: 0, over: null, ...(cast.blood === undefined ? { blood: t.max } : {}),
    });
    const blow = cast.blow === undefined ? null : { by: ids[cast.blow.by] as string, ns: cast.blow.ns.map(() => n), at: cast.blow.at ?? null, blunt: cast.blow.blunt === true };
    yield { s: poise(t, ids, blow), ids, blow };
  }
}

type Look = ReadonlyMap<Role, Body>;
/** Everybody on the board, as the engine has them. */
function look(s: State, ids: Readonly<Ids>): Look {
  const f = new Fight(K, copy(s)), there = new Map<Role, Body>();
  const roleOf = (id: string | number | null): Role | undefined => ROLES.find((r) => id !== null && ids[r] === id);
  for (const role of ROLES) {
    const id = ids[role], as = { role, changed: false, hits: [], on: [], limp: false } as const;
    if (id === undefined) continue;
    const a = f.s.arms.find((x) => x.id === id), x = f.s.foes.find((y) => y.id === id), t = f.s.things.find((y) => y.id === id);
    if (a !== undefined) there.set(role, { ...as, is: "hand", n: a.on === null ? a.grip : f.power(a), on: (a.on === null ? [] : [a.on, ...a.also]).flatMap((q) => roleOf(q) ?? []), limp: a.limp });
    else if (x !== undefined) { const caught = f.caught(x); there.set(role, { ...as, is: "ship", n: x.hull, grip: f.gripOn(x.id), pull: f.pullOf(x), caught, blows: caught || x.still > 0 ? [] : x.acts.filter(strikes).map((q) => q.n) }); }
    else if (t !== undefined) { const over = roleOf(t.land); there.set(role, { ...as, is: t.kind === "crate" ? "box" : "wreck", n: t.n, ...(over === undefined ? {} : { over }), back: t.home !== null }); }
    else if (role === "w") { const n = f.s.wounds[Number(id.slice(1))]?.n ?? 0; there.set(role, { ...as, is: n > 0 ? "wound" : "rib", n: n > 0 ? n : null }); }
    else if (role === "p" || role === "q") there.set(role, { ...as, is: "person", n: null, who: id.slice(1) });
  }
  return there;
}
type Ev = { readonly t: string; readonly id?: string | null; readonly n?: number | null; readonly rib?: number | null; readonly wreck?: string | null; readonly by?: string | null; readonly at?: number | string | null };
/** What the last act did to the number of this one, one after another. */
const done = (events: readonly Ev[], id: string | undefined, by?: string): readonly number[] => events.flatMap((e) => {
  if (by !== undefined && e.by !== by) return [];
  const n = e.n ?? 0, its = e.id === id, rib = id !== undefined && id === `w${e.rib}`;
  return n === 0 ? [] : its && (e.t === "hurt" || e.t === "block") || rib && e.t === "knit" ? [-n] : its && e.t === "grow" || rib && e.t === "wound" ? [n] : [];
});
/** The next fight: what was kept for it, and another ship. */
function next(s: State, ids: Readonly<Ids>): { readonly s: State; readonly ids: Ids } {
  // Down the chain from her hand: the others are in the deck, and not in the picture.
  const chain = s.arms.filter((a) => a.id === ids.me);
  for (let on = chain[0]?.on ?? null; on !== null; on = chain.at(-1)?.on ?? null) { const b = s.arms.find((a) => a.id === on); if (b === undefined) break; chain.push(b); }
  const deck = chain.map((a, i): Card => ({ id: `a${i}`, uid: a.uid, card: a.card, way: a.way, plus: 0, learned: [], ever: {} }));
  const f = new Fight(K, laid([], s.things.filter((x) => x.kind === "crate").length, { carry: s.carry, deck }));
  f.begin([]);
  const role = (id: string | null | undefined): Role | undefined => ROLES.find((r) => id !== undefined && ids[r] === id), at: Ids = { f: enter(f, [24, 9]) };
  chain.forEach((a, i) => { const r = role(a.id), now = f.hand(`a${i}`), thing = role(a.on); if (r !== undefined) at[r] = `a${i}`; if (thing !== undefined && now?.on != null) at[thing] = now.on; });
  return { s: copy(f.s), ids: at };
}

/** Plays the steps on this board; null: here they cannot be done, or show nothing. */
function plays({ cast, steps }: Scene, { s, ids: first, blow }: Board): readonly Frame[] | null {
  const ids: Ids = { ...first }, become = new Map<Role, "gone" | "wreck">(cast.lies === true ? [["me", "gone"]] : []);
  let at = s, was = look(s, ids), old = s, before: Readonly<Ids> = first, events: readonly Ev[] = [];
  const frames: Frame[] = [];
  for (const { says, acts, during = false, arrow, hits = [], caught = [], now = {}, hands = false, lost, since, by: who } of steps) {
    let last: Frame["arrow"] = null;
    for (const act of acts) {
      was = look(at, ids);
      old = at;
      before = { ...ids };
      if (act === "next") { const it = next(at, ids); for (const r of ROLES) if (it.ids[r] === undefined) delete ids[r]; Object.assign(ids, it.ids); at = poise(it.s, ids, blow); events = []; continue; }
      const [verb = "", ...who] = act.split(":") as [string, ...Role[]], [from, to] = who;
      // Which cubicle it goes to, the fight says.
      const key = verb === "stow" ? (keys(K, at).find((k) => k.startsWith(`stow:${from === undefined ? "" : ids[from]}:`)) ?? "") : [verb, ...who.map((r) => (r !== "w" ? ids[r] : verb === "put" ? ids.w?.slice(1) : look(at, ids).get("w")?.is === "rib" ? `r${ids.w?.slice(1)}` : ids.w))].join(":");
      if (!can(K, at, key)) return null;
      const it = step(K, at, key);
      events = it.events as readonly Ev[];
      for (const e of events) if (e.t === "break" && typeof e.wreck === "string") for (const r of ROLES) if (ids[r] === e.id) ids[r] = e.wreck;
      // A container made anew in place of one that is gone takes its part.
      for (const e of events) if (e.t === "stow" && typeof e.id === "string" && !Object.values(ids).includes(e.id)) { const r = (["s", "t", "box"] as const).find((q) => ids[q] !== undefined && !it.state.things.some((x) => x.id === ids[q])); if (r !== undefined) ids[r] = e.id; }
      at = poise(it.state, ids, blow);
      if (from !== undefined && to !== undefined) last = [from, to];
    }
    // What is made on the way, and nobody plays yet, takes the part that the step says is here.
    for (const e of events) if (e.t === "make" && typeof e.id === "string") { const r = ROLES.find((q) => isBox(q) && now[q] === "here" && ids[q] === undefined); if (r !== undefined) ids[r] = e.id; }
    for (const [r, it] of Object.entries(now) as [Role, "gone" | "wreck" | "here"][]) if (it === "here") become.delete(r); else become.set(r, it);
    const is = look(at, ids);
    // A hand or a ship that is lost on the way shows something else than the card, unless the card is about that.
    for (const r of ROLES) if (first[r] !== undefined && !isBox(r)) { const x = is.get(r), it = x === undefined ? "gone" : x.is === "wreck" ? "wreck" : undefined; if (it !== become.get(r)) return null; }
    if (caught.some((r) => is.get(r)?.caught !== true)) return null;
    const doer = who === undefined ? undefined : ids[who], came = during && acts.at(-1) === "end", heard = since === undefined ? events : events.slice(events.findIndex((e) => e.t === since) + 1), by = new Map(hits.map((r) => [r, done(heard, before[r], doer)] as const));
    if ([...by.values()].some((x) => x.length === 0)) return null;
    const bodies = [...(during ? was : is).values()].map((b): Body => {
      const its = by.get(b.role) ?? [];
      // As a turn ends, the blows that did come.
      const blows = came && b.is === "ship" ? events.flatMap((e) => (e.t === "aim" && e.by === before[b.role] ? (old.foes.find((x) => x.id === e.by)?.acts[Number(e.at)]?.n ?? []) : [])) : b.blows;
      return { ...b, ...(blows === undefined ? {} : { blows }), n: b.n === null || during ? b.n : b.n - its.reduce((p, q) => p + q, 0), hits: its, changed: !during && its.length === 0 && done(events, ids[b.role]).length > 0 };
    });
    const out = lost === undefined || is.has(lost) ? undefined : was.get(lost);
    if (out !== undefined) bodies.push({ ...out, on: [], gone: true });
    const f = new Fight(K, copy(during ? old : at));
    frames.push({
      says, bodies, arrow: arrow === undefined ? last : arrow, hands: hands === "more" ? events.reduce((n, e) => n + (e.t === "more" ? (e.n ?? 0) : 0), 0) : hands ? events.filter((e) => e.t === "draw").length : 0,
      blood: cast.blood === undefined ? null : { n: during ? old.blood : at.blood, by: during ? events.reduce((n, e) => n - (e.t === "bleed" ? (e.n ?? 0) : 0), 0) : 0 },
      places: cast.places === true ? { n: f.taken(), of: f.s.places.length } : null,
    });
    if (hands && frames.at(-1)?.hands === 0) return null;
  }
  return frames;
}

const sceneOf = (card: string, way: Face): Scene | null => { const it = SCENES[card]; return it === undefined ? null : ((way === null ? undefined : it[way === "both" ? "own" : way]) ?? it.as); };
const known = new Map<string, readonly Frame[] | null>();
/** The steps of a card anywhere but in a fight; null: its words say it. */
export function steps(card: string, way: Face): readonly Frame[] | null {
  const key = `${card} ${way ?? ""}`;
  let it = known.get(key);
  if (it === undefined) { const scene = sceneOf(card, way); known.set(key, (it = scene === null ? null : plays(scene, plain({ card, way }, scene.cast)))); }
  return it;
}
/** What happens, without the numbers: who is there, what holds what, who is hurt. */
const course = (frames: readonly Frame[]): string => JSON.stringify(frames.map((f) => [f.hands > 0, f.bodies.map((b) => [b.role, b.is, b.on, b.limp, b.gone === true, b.hits.length > 0]).sort()]));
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
    it = a === undefined ? null : steps(a.card, a.way);
    if (it !== null && scene !== null && scene.cast.me === undefined) {
      // The numbers are of the moment, and what happens is what the card is about: with much blood, for one, hers does not run out.
      const wanted = course(it);
      let n = 0;
      for (const b of moments(f, hand, scene.cast)) { const now = plays(scene, b); if (now !== null && course(now) === wanted) { it = now; break; } if (++n >= TRIES) break; }
    }
    all.set(hand, it);
  }
  return it;
}

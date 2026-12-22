// A host with guests (rules.md 6), with nothing drawn. A Guest is played on to a follower: aboard it takes no place, and
// the two are one creature with both bodies, so a host's own `power` and `toughness` here are the sum of them all. When it
// sinks, its guests are unhurt and join by themselves. The turn is played as the engine plays it: strikers gulp and do what
// they do as they strike, the kin choose, the strikes land one by one, then the hunt's Sting, then its strikes.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { OrderChoice, StrikeRef } from "../../client/shape.tsx";
import type { BlockWhy } from "../../mechanics/types.ts";
import { cardDef } from "../base/cards.ts";
import type { Ended, Fates, Fight, Fish, FishFate, Held, Hunter, Kin, StrikeFate } from "../base/fight.ts";
import { FLOOR, Run, begin, figOf, kinPower, kinTough, moveOf, paid, powerOf, strikeOf, takeOut, toughOf } from "../base/fight.ts";
import type { Gift } from "./cards.ts";
import { MOST, STING, bodyOf, giftOf } from "./cards.ts";

/** Who rides on whom, by the host's id, in the order they came; and each foe's Sting, by its uid. */
export type Aboard = { readonly on: Record<number, Held[]>; readonly stung: Record<number, number> };
export type GuestFight = Fight<Aboard>;
export const NONE_ABOARD: Aboard = { on: {}, stung: {} };

// ---- a host ----------------------------------------------------------------------------------------------------------

export const guestsOf = (f: GuestFight, id: number): readonly Held[] => f.x.on[id] ?? [];
export const hasRoom = (f: GuestFight, id: number): boolean => guestsOf(f, id).length < MOST;
const count = (f: GuestFight, id: number, gift: Gift): number => guestsOf(f, id).filter((g) => giftOf(g.key) === gift).length;

export const gulpOf = (f: GuestFight, x: Fish): number => count(f, x.id, "gulp") * guestsOf(f, x.id).length;
export const stingOf = (f: GuestFight, x: Fish): number => count(f, x.id, "sting") * STING;
export const stillGuards = (f: GuestFight, x: Fish): boolean => count(f, x.id, "wake") > 0;
export const strikesOf = (f: GuestFight, x: Fish): number => (x.key === "deep-mantis-shrimp" ? 1 + guestsOf(f, x.id).length : 1);
const sizeOf = (x: Fish): number => powerOf(x) + toughOf(x);

/** What a creature's guests give it, each kind summed once: what its line says. */
export type Given = { readonly what: Gift; readonly n: number };
export function givenOf(f: GuestFight, x: Fish): readonly Given[] {
  const all: readonly Given[] = [
    { what: "gulp", n: gulpOf(f, x) },
    { what: "wake", n: count(f, x.id, "wake") },
    { what: "sting", n: stingOf(f, x) },
    { what: "ward", n: count(f, x.id, "ward") },
    { what: "fry", n: count(f, x.id, "fry") },
  ];
  return all.filter((g) => g.n > 0);
}

/** What one guest gives the host it is on: its own part of that line. */
export function givesOf(f: GuestFight, x: Fish, g: Held): readonly Given[] {
  switch (giftOf(g.key)) {
    case "gulp": return [{ what: "gulp", n: guestsOf(f, x.id).length }];
    case "sting": return [{ what: "sting", n: STING }];
    case "wake": return [{ what: "wake", n: 1 }];
    case "ward": return [{ what: "ward", n: 1 }];
    case "fry": return [{ what: "fry", n: 1 }];
    case null: return [];
  }
}

/** A guest's figure while it is aboard: it is no creature of its own, so the stage has none for it. */
export const riderFig = (g: Held): FigureId => `g${g.uid}`;

/** Things done one after another, with guests in them. */
export class Water extends Run<Aboard> {
  /** Takes a guest off its host: its body is no longer in the host's numbers. */
  private off(x: Fish, g: Held): void {
    const [p, t] = bodyOf(g.key);
    x.power -= p;
    x.toughness -= t;
    const left = guestsOf(this.f, x.id).filter((q) => q.uid !== g.uid);
    if (left.length === 0) delete this.f.x.on[x.id];
    else this.f.x.on[x.id] = left;
  }
  aboard(x: Fish, card: Held): void {
    const [p, t] = bodyOf(card.key);
    this.f.x.on[x.id] = [...guestsOf(this.f, x.id), card];
    x.power += p;
    x.toughness += t;
    this.f.joined++;
  }
  /** `room`: it goes to make room, which no guest can do in its place. */
  override sink(x: Fish, room = false): void {
    const { f } = this;
    if (!f.fish.includes(x)) return;
    const ward = room ? undefined : guestsOf(f, x.id).find((g) => giftOf(g.key) === "ward");
    if (ward !== undefined) {
      x.damage = 0;
      this.off(x, ward);
      f.spent.push(ward);
      f.sunk++;
      f.food += Math.min(3, bodyOf(ward.key)[1]);
      this.say({ t: "own", what: "ward", who: riderFig(ward), n: Math.min(3, bodyOf(ward.key)[1]), secs: 0.34 });
      return;
    }
    const guests = guestsOf(f, x.id);
    for (const g of guests) this.off(x, g);
    super.sink(x);
    if (guests.length > 0) this.say({ t: "own", what: "off", who: figOf(x), n: guests.length, secs: 0.3 });
    // They swim on, unhurt: new, and each has joined.
    for (const g of guests) Object.assign(this.join(g.key, g), { tapped: x.tapped });
  }
  /** As the base's, but whoever goes from a full floor is the smallest fry, or the smallest there is; of two the same, the last to join. */
  override join(key: string, card: Held | null = null): Fish {
    const { f } = this;
    const def = cardDef(key);
    const [power, toughness] = bodyOf(key);
    const x: Fish = { id: f.next++, card, key, name: def.name, art: def.figure ?? def.art, power, toughness, grown: 0, pump: 0, damage: 0, fresh: true, tapped: false, order: { kind: "w" } };
    f.fish.push(x);
    this.say({ t: "join", who: figOf(x) });
    f.joined++;
    if (f.fish.length > FLOOR) {
      const fry = f.fish.filter((y) => y.key === "fry");
      this.sink((fry.length > 0 ? fry : f.fish).reduce((a, b) => (sizeOf(b) <= sizeOf(a) ? b : a)), true);
    }
    return x;
  }
  eat(x: Fish, most: number): number {
    const n = Math.min(most, this.f.food);
    if (n <= 0) return 0;
    this.f.food -= n;
    x.grown += n;
    this.say({ t: "eat", who: figOf(x), n });
    return n;
  }
}

// ---- a card played ---------------------------------------------------------------------------------------------------

/** A card cast on open water, or on the foe `on`: a guest is a plain follower there. */
export function cast(f: GuestFight, uid: number, on: FigureId | null): Water {
  const r = new Water(f);
  const card = takeOut(r as Run, uid);
  const def = cardDef(card.key);
  r.f.mana = paid(r.f.mana, def)!;
  if (def.kind === "follower") {
    r.join(card.key, card);
    return r.done();
  }
  r.f.tricks++;
  r.f.spent.push(card);
  def.cast?.(r as Run, on);
  r.sweep();
  for (const y of r.f.fish) cardDef(y.key).trick?.(r as Run, y);
  return r.done();
}

/** A guest played on to one of her followers. */
export function board(f: GuestFight, uid: number, host: number): Water {
  const r = new Water(f);
  const card = takeOut(r as Run, uid);
  r.f.mana = paid(r.f.mana, cardDef(card.key))!;
  const x = r.f.fish.find((q) => q.id === host)!;
  r.aboard(x, card);
  if (x.order.kind === "s" && x.order.guards === undefined && stillGuards(r.f, x)) x.order = strikeAndGuard(r.f, x);
  return r;
}

// ---- orders ----------------------------------------------------------------------------------------------------------

const withOrder = (f: GuestFight, id: number, order: OrderChoice): GuestFight => ({ ...f, fish: f.fish.map((x) => (x.id === id ? { ...x, order } : x)) });

/** Every strike the hunt shows for this round. */
export const strikesShown = (f: GuestFight): readonly StrikeRef[] => ["h", ...f.kin.filter((k) => moveOf(k) === "strike" && !k.dazzled).map((k) => k.uid)];

/** The strike one that strikes goes back to: the one it saves Maren the most by, and lives; where that would save her nothing, none. */
function strikeAndGuard(f: GuestFight, x: Fish): OrderChoice {
  const worth = (order: OrderChoice): number => {
    const { f: then } = endTurn(withOrder(f, x.id, order));
    return then.maren.hp + (then.over === "dies" ? -10000 : 0) + (then.fish.some((y) => y.id === x.id) ? 1000 : 0);
  };
  let best: OrderChoice = { kind: "s" };
  let most = worth(best);
  for (const guards of strikesShown(f)) {
    const n = worth({ kind: "s", guards });
    if (n > most) [best, most] = [{ kind: "s", guards }, n];
  }
  return best;
}

/** An order given to one that can strike and still guard: put to strike it keeps the strike it stood before, or takes one. Null: it is as any other. */
export function ordered(f: GuestFight, id: number, o: OrderChoice): GuestFight | null {
  const x = f.fish.find((q) => q.id === id);
  if (x === undefined || o.kind !== "s" || !stillGuards(f, x)) return null;
  if (x.order.kind === "s") return f;
  return withOrder(f, id, x.order.kind === "g" ? { kind: "s", guards: x.order.guards! } : strikeAndGuard(f, x));
}
/** The strike one goes back to once it has struck, or none. */
export function guardsToo(f: GuestFight, id: number, guards: StrikeRef | null): GuestFight {
  const x = f.fish.find((q) => q.id === id);
  if (x === undefined || (x.order.guards ?? null) === guards) return f;
  return withOrder(f, id, guards === null ? { kind: "s" } : { kind: "s", guards });
}

// ---- the end of the turn ---------------------------------------------------------------------------------------------

/** What a turn does to a follower beyond the base's fates: the strikes that go on past the kin that held it and what they come to, the power of each of its strikes, the fry that join, and its numbers as the hunt's turn begins (null: it has sunk). */
export type More = { through: number; past: number; readonly hits: number[]; fry: number; back: { readonly power: number; readonly toughness: number } | null };
export type GuestEnd = Ended<Aboard> & { readonly more: ReadonlyMap<number, More>; /** Guests that come off alive, and those that sink for their hosts, by their uids. */ readonly off: ReadonlySet<number>; readonly wards: ReadonlySet<number> };

type Bout = { readonly kills: boolean; readonly lives: boolean; readonly past: number };
/** A hand is never more than this (rules.md 2: "You keep eight cards"); with no way to give one up here, no more are drawn. */
const KEEPS = 8;

/** How a striker's strikes go before this kin if nothing else happens (the engine's `bout`). */
function bout(f: GuestFight, k: Kin, x: Fish): Bout {
  let hp = kinTough(k);
  let left = toughOf(x);
  let past = 0;
  for (let i = 0; i < strikesOf(f, x) && left > 0; i++) {
    if (hp <= 0) {
      past += powerOf(x);
      continue;
    }
    hp -= powerOf(x);
    left -= kinPower(k);
  }
  return { kills: left <= 0, lives: hp > 0, past };
}
/** The power of each strike it would strike with if nothing gulped: one that guards strikes nobody. */
export const strikesNow = (f: GuestFight, x: Fish): readonly number[] => Array.from({ length: x.order.kind === "g" ? 1 : strikesOf(f, x) }, () => powerOf(x));
const whole = (f: GuestFight, x: Fish): number => powerOf(x) * strikesOf(f, x);

/** Whom each kin blocks (rules.md 5, the engine's `blocksNow` and `saving`). */
function blocks(f: GuestFight, strikers: readonly Fish[]): ReadonlyMap<Kin, { readonly x: Fish; readonly why: BlockWhy }> {
  const kin = f.kin.filter((k) => !k.tapped && !k.dazzled).sort((a, b) => kinPower(b) + kinTough(b) - kinPower(a) - kinTough(a));
  const open = [...strikers].sort((a, b) => sizeOf(b) - sizeOf(a) || a.id - b.id);
  let out = new Map<Kin, { x: Fish; why: BlockWhy }>();
  const looks: readonly [BlockWhy, (b: Bout) => boolean][] = [["kills", (b) => b.kills && b.lives], ["lives", (b) => b.lives], ["trades", (b) => b.kills]];
  for (const k of kin)
    for (const [why, ok] of looks) {
      const x = open.find((q) => ok(bout(f, k, q)));
      if (x === undefined) continue;
      out.set(k, { x, why });
      open.splice(open.indexOf(x), 1);
      break;
    }
  const stops = (k: Kin, x: Fish): number => whole(f, x) - bout(f, k, x).past;
  const first = out;
  while (strikers.reduce((n, x) => n + whole(f, x), 0) - [...out].reduce((n, [k, b]) => n + stops(k, b.x), 0) >= f.hunter.hp) {
    const x = strikers.filter((y) => ![...out.values()].some((b) => b.x === y)).sort((a, b) => whole(f, b) - whole(f, a) || a.id - b.id)[0];
    if (x === undefined) return first;
    let best: { readonly k: Kin; readonly more: number } | null = null;
    for (const k of [...kin].reverse()) {
      const at = out.get(k);
      const more = stops(k, x) - (at === undefined ? 0 : stops(k, at.x));
      if (more > (best?.more ?? 0)) best = { k, more };
    }
    if (best === null) return first;
    out = new Map(out).set(best.k, { x, why: "saves" });
  }
  return out;
}

/** END TURN, on a copy; the fight as her next turn starts. */
export function endTurn(f0: GuestFight): GuestEnd {
  const r = new Water(f0);
  const { f } = r;
  const fates: Fates = { fish: new Map(f.fish.map((x) => [x.id, { ate: 0, strike: null, takes: 0, dies: null }])), kin: new Map(f.kin.map((k) => [k.uid, { takes: 0, dies: null, holds: null }])), strikes: [] };
  const more = new Map<number, More>(f.fish.map((x) => [x.id, { through: 0, past: 0, hits: [], fry: 0, back: null }]));
  const spare: FishFate = { ate: 0, strike: null, takes: 0, dies: null };
  const fate = (x: Fish): FishFate => fates.fish.get(x.id) ?? spare;
  const kinFate = (k: Kin) => fates.kin.get(k.uid)!;
  const settle = (when: "end" | "hunt"): void => {
    const [fish, kin] = [[...f.fish], [...f.kin]];
    r.sweep();
    for (const x of fish) if (!f.fish.includes(x)) fate(x).dies ??= when;
    for (const k of kin) if (!f.kin.includes(k)) kinFate(k).dies ??= when;
  };
  /** A foe's blow on a follower, and what the follower and its guests do about it. */
  const struck = (x: Fish, n: number, foe: Kin | Hunter): void => {
    x.damage += n;
    fate(x).takes += n;
    const back = cardDef(x.key).hitBack ?? 0;
    if (back > 0) {
      if ("hp" in foe) r.hurtHunter(back);
      else {
        foe.damage += back;
        kinFate(foe).takes += back;
      }
    }
    const sting = stingOf(f, x);
    if (sting > 0 && (("hp" in foe) || kinTough(foe) > 0)) {
      f.x.stung[foe.uid] = (f.x.stung[foe.uid] ?? 0) + sting;
      r.say({ t: "own", what: "stung", who: figOf(foe), n: sting, secs: 0.16 });
    }
  };
  /** It sets out: it gulps, and its guests do what they do as it strikes. */
  const setsOut = (x: Fish): void => {
    fate(x).ate += r.eat(x, gulpOf(f, x));
    for (let i = count(f, x.id, "fry"); i > 0 && f.fish.includes(x); i--) {
      r.say({ t: "own", what: "fry", who: figOf(x), n: 1, secs: 0.24 });
      const fry = r.join("fry");
      const m = more.get(x.id);
      if (m !== undefined && f.fish.includes(fry)) m.fry++;
    }
  };

  for (const x of f.fish.filter((q) => q.order.kind === "e")) {
    x.tapped = true;
    fate(x).ate = r.eat(x, 2);
  }

  const strikers = f.fish.filter((x) => x.order.kind === "s");
  for (const x of strikers) if (f.fish.includes(x)) setsOut(x);
  const out = strikers.filter((x) => f.fish.includes(x));
  const held = blocks(f, out);
  const meets = out.map((x) => {
    const [k, b] = [...held].find(([, q]) => q.x === x) ?? [null, null];
    if (k !== null) kinFate(k).holds = { fish: x.id, why: b!.why };
    fate(x).strike = { n: powerOf(x), at: k === null ? "h" : k.uid, parts: [{ by: "power", n: powerOf(x) }] };
    return { x, k };
  });
  for (const { x, k } of meets) r.say({ t: "lunge", who: figOf(x), to: figOf(k ?? f.hunter), n: powerOf(x) });
  for (const { x, k } of meets) {
    const times = strikesOf(f, x);
    for (let i = 0; i < times && f.over === null && f.fish.includes(x); i++) {
      if (i > 0) {
        setsOut(x);
        if (!f.fish.includes(x)) break;
      }
      const at = k !== null && f.kin.includes(k) ? k : null;
      if (i > 0) r.say({ t: "lunge", who: figOf(x), to: figOf(at ?? f.hunter), n: powerOf(x) });
      const n = powerOf(x);
      more.get(x.id)?.hits.push(n);
      if (at === null) {
        r.hurtHunter(n, false);
        r.say({ t: "land", who: figOf(x), to: figOf(f.hunter), n });
        if (k !== null) {
          more.get(x.id)!.through++;
          more.get(x.id)!.past += n;
        }
        continue;
      }
      at.damage += n;
      kinFate(at).takes += n;
      r.say({ t: "land", who: figOf(x), to: figOf(at), n });
      struck(x, kinPower(at), at);
      settle("end");
    }
    x.tapped = true;
  }
  for (const x of f.fish) {
    const m = more.get(x.id);
    if (m !== undefined) m.back = { power: powerOf(x), toughness: toughOf(x) };
  }

  if (f.over === null) hunt(r, fates, struck, settle);
  const aboard = (g: GuestFight): readonly Held[] => Object.values(g.x.on).flat();
  const off = new Set(aboard(f0).filter((g) => f.fish.some((x) => x.card?.uid === g.uid)).map((g) => g.uid));
  const wards = new Set(aboard(f0).filter((g) => r.events.some((e) => e.t === "own" && e.what === "ward" && e.who === riderFig(g))).map((g) => g.uid));
  if (f.over !== null) return { f, events: r.done().events, fates, more, off, wards };
  begin(r as Run, KEEPS);
  return { f, events: r.events, fates, more, off, wards };
}

/** The hunt's turn: each foe takes its Sting, then the hunter strikes, then its kin from left to right. */
function hunt(r: Water, fates: Fates, struck: (x: Fish, n: number, foe: Kin | Hunter) => void, settle: (when: "hunt") => void): void {
  const { f } = r;
  r.say({ t: "hunt" });
  for (const k of f.kin) k.tapped = false;
  for (const foe of [f.hunter, ...f.kin]) {
    const n = f.x.stung[foe.uid] ?? 0;
    if (n === 0) continue;
    if (n > 1) f.x.stung[foe.uid] = n - 1;
    else delete f.x.stung[foe.uid];
    if ("hp" in foe) r.hurtHunter(n);
    else {
      r.hurtKin(foe, n);
      fates.kin.get(foe.uid)!.takes += n;
    }
  }
  if (f.over !== null) return;
  settle("hunt");
  // Those that struck and still guard are back in their places before it comes.
  if (f.fish.some((x) => x.order.kind === "s" && x.order.guards !== undefined && stillGuards(f, x))) r.say({ t: "own", what: "back", who: "hero" as FigureId, n: 0, secs: 0.4 });

  const blow = (foe: Kin | Hunter, ref: StrikeRef, n: number): void => {
    const guard = f.fish.filter((x) => x.order.guards === ref && ((x.order.kind === "g" && !x.tapped) || (x.order.kind === "s" && stillGuards(f, x)))).sort((a, b) => sizeOf(a) - sizeOf(b))[0];
    const met: StrikeFate = { ref, foe: foe.uid, amount: n, comes: true, lands: n, reaches: guard === undefined ? n : 0, guards: guard === undefined ? [] : [{ follower: guard.id, takes: n }] };
    fates.strikes.push(met);
    if (guard === undefined) f.maren.hp = Math.max(0, f.maren.hp - n);
    r.say({ t: "wind", who: figOf(foe), to: guard === undefined ? "hero" : figOf(guard), n });
    if (guard === undefined) {
      if (f.maren.hp === 0) f.over = "dies";
      return;
    }
    if (!("hp" in foe)) {
      foe.damage += powerOf(guard);
      fates.kin.get(foe.uid)!.takes += powerOf(guard);
    }
    struck(guard, n, foe);
    settle("hunt");
  };
  const n = strikeOf(f.hunter);
  f.hunter.at++;
  blow(f.hunter, "h", n);
  for (const k of [...f.kin]) {
    if (f.over !== null || !f.kin.includes(k)) continue;
    const does = moveOf(k);
    k.at++;
    if (does !== "strike") continue;
    k.tapped = true;
    blow(k, k.uid, kinPower(k));
  }
  for (const uid of Object.keys(f.x.stung).map(Number)) if (uid !== f.hunter.uid && !f.kin.some((k) => k.uid === uid)) delete f.x.stung[uid];
}

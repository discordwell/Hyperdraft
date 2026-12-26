// A turn worked out, and what an order changes of it. The page draws the turn from one table (play/grid/board/sight.js): where everybody
// lies when it is over, what it takes and from whom, and what the next one can take. The same table is told here in words, once more
// for each order: what is different with it is what the page shows while a card is held over a bay or a ship over a foe.

import { only } from "../../../protocol/src/only.ts";
import { cardName } from "./game.ts";
import type { Bay, Cell, Fight, Future, Great, Seen, Ship, Side, Sight, Way as Run } from "./game.ts";
import type { Meets, ShipAct, Way } from "./page.ts";
import { list, small, wayIs, when } from "./say.ts";
import { bayName, heading, namesIn, partOfHer, place, spotOf } from "./words.ts";
import type { Choice, Names } from "./words.ts";

/** `v` as it stands, `q` what End turn does now, `F` the turns that were played for it. */
export type Turn = { readonly f: Fight; readonly v: Seen; readonly F: Future; readonly q: Sight; readonly names: Names };
/** `far`: with all that he can do in the turn after, which takes up to half a second. Without it, for the many orders of the list, only what this turn and the next bring as things stand. */
export function turnOf(g: Ship, f: Fight, far: boolean): Turn {
  if (far) for (const _ of g.fight.looming(f));
  const v = g.fight.see(f), turns = far ? 3 : 2, F = g.future(g.fight, g.fight.veiled(f), turns);
  return { f, v, F, q: g.sight(F, far ? g.fight.loomed(f) ?? null : null, g.fight.losses(f, turns)), names: namesIn(g, v, F.turns.flatMap((x) => x.events), F.turns.map((x) => x.after)) };
}

const sum = (of: readonly { readonly n: number }[]): number => of.reduce((n, x) => n + x.n, 0);

/** All that a turn comes to, each under a name of its own: what it says, and what is to be said where it is gone. Places are told from her as she lies in `here`. (A view is never copied with `...`: that would think out all that he can do next turn.) */
function facts(g: Ship, t: Turn, here: Seen): Map<string, readonly [is: string, gone: string]> {
  const { q, v, F, names } = t, out = new Map<string, readonly [string, string]>(), turn = F.turns[0];
  const now = sum(q.now), next = q.next.reduce((n, x) => n + x.from, 0);
  if (turn?.over === "won") out.set("over", [v.him === null ? "the fight is won" : "he is beaten", "the fight goes on"]);
  if (turn?.over === "lost") out.set("over", ["she breaks up", "she holds together"]);
  if (now > 0) out.set("me", [`this turn costs her ${now} hull`, "this turn costs her no hull"]);
  for (const x of q.now) for (const id of x.lost) out.set(`lost ${x.part}`, [`${cardName(g, id)} at ${partOfHer(g, x.part)} is lost`, `${cardName(g, id)} at ${partOfHer(g, x.part)} is not lost`]);
  if (next > 0) out.set("next", [`next turn then costs her ${next} hull as things stand`, "next turn then costs her no hull as things stand"]);
  for (const m of q.his) out.set(`him ${m.part}`, [m.n > 0 ? `he loses ${m.n} hull (${m.part})` : `${m.all} on his ${m.part}, no hull lost`, `nothing reaches his ${m.part}`]);
  for (const b of q.blows) if (b.to === "him" && typeof b.part === "number" && b.lost === true) { const id = v.him?.bays[b.part]?.id; if (id != null) out.set(`his ${b.part}`, [`his ${cardName(g, id)} at ${bayName(g, b.part)} is lost`, `his ${cardName(g, id)} at ${bayName(g, b.part)} is not lost`]); }
  for (const m of q.small) if (m.of !== null) out.set(`small ${names(m.id)}`, [`${m.took ?? m.n} of ${m.of} on ${names(m.id)}`, `nothing on ${names(m.id)}`]); else if (m.n > 0) out.set(`small ${names(m.id)}`, [`${names(m.id)} loses ${m.n}`, `${names(m.id)} loses nothing`]);
  for (const x of q.gone) if (x.id !== "me" && x.id !== "him") { const by = g.lostBy(F, x.id, g.words); out.set(`gone ${names(x.id)}`, [`${names(x.id)} is ${x.mine ? "lost" : "broken"}${by === null || !x.mine ? "" : ` (${by})`}`, `${names(x.id)} is not ${x.mine ? "lost" : "broken"}`]); }
  for (const x of q.doomed) if (x.bay === null) { const who = `${x.mine ? "her" : v.him === null ? "their" : "his"} ${names(x.id)}`; out.set(`doomed ${who}`, [`${who} is crushed next turn`, `${who} is not crushed next turn`]); }
  for (const id of ["me", "him"] as const) { const it = turn?.after[id]; if (it != null && turn!.over === null) out.set(`lies ${id}`, [`${id === "me" ? "she" : "he"} comes to lie at ${place(here, it.at)}, heading ${heading(here, it.face)}`, ""]); }
  return out;
}
/** What `is` has that `was` had not, told in the places of `was`. */
function changes(g: Ship, was: Turn, is: Turn): string[] {
  const a = facts(g, was, was.v), b = facts(g, is, was.v), out: string[] = [];
  for (const [k, [text]] of b) if (a.get(k)?.[0] !== text) out.push(text);
  for (const [k, [, gone]] of a) if (!b.has(k) && gone !== "" && !b.has(k.replace("small", "gone"))) out.push(gone);
  return out;
}

export const WAYS: readonly Cell[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
/** The side of him that a torpedo on this way strikes, null where that can't be told: by its last space, and by how he lies when it comes. It runs before he goes. */
export function strikes(him: Great | null, it: { readonly at?: Cell; readonly run?: readonly Run[] }, turn: number): Side | null {
  const [a, b] = [...(it.at === undefined ? [] : [it.at]), ...(it.run ?? []).slice(0, turn).flatMap((r) => r.cells)].slice(-2);
  if (him === null || a === undefined || b === undefined) return null;
  // Its last space stands there twice: it has run as far as it goes, and he comes on into it.
  if (String(a) === String(b)) return "bow";
  const step = WAYS.findIndex(([x, y]) => x === b[0] - a[0] && y === b[1] - a[1]), face = turn === 1 ? him.face : (him.then?.face ?? him.face);
  return step < 0 ? null : (["stern", "port", "bow", "starboard"] as const)[(step - face + 4) % 4]!;
}
/** Where a torpedo runs and whom it meets. Against a captain it depends on his swing, which nobody knows: `windows` has each way he may go. */
export function wayOf(v: Seen, names: Names, it: Pick<Bay, "run" | "windows"> & { readonly at?: Cell }): Way {
  const hit = it.run?.find((r) => r.meets !== null), ends = (it.run ?? []).slice(0, Math.min(3, hit?.in ?? 3)).map((r) => r.cells.at(-1)).filter((c): c is Cell => c !== undefined), runs = ends.length === 0 ? {} : { runs: ends.map((c) => spotOf(v, c)) };
  const side = hit?.meets === "him" ? (strikes(v.him, it, hit.in) ?? undefined) : undefined, meets = (who: string, at: Side | undefined, turn: number, n: number): Meets => only<Meets>({ who, side: at, in: turn - 1, damage: n > 0 ? n : undefined });
  const all = it.windows ?? [];
  if (all.length === 0 || (hit !== undefined && hit.meets !== "him")) return { ...runs, ...(hit === undefined ? {} : { meets: meets(hit.meets === "me" ? "her" : hit.meets === "him" ? "him" : names(hit.meets!), side, hit.in, hit.n) }) };
  return { ...runs, his: all.map((w) => ({ ...(w.by === 0 ? {} : { turns: w.by < 0 ? ("port" as const) : ("starboard" as const) }), ...(w.in === null ? {} : { meets: meets("him", w.in === hit?.in && (w.by === 0 || w.in < 3) ? side : undefined, w.in, w.n) }) })) };
}

/** A Close Gun waits for no Fire. */
export const byItself = (g: Ship, b: Bay): boolean => b.id !== null && g.run.plain(b.id) === "close";
export const canFire = (g: Ship, f: Fight): boolean => g.fight.legal(f).some((x) => x.key === "fire");
/** The turn with Fire ordered as well, where that can be. */
export const withFire = (g: Ship, t: Turn): Turn => (canFire(g, t.f) ? turnOf(g, g.fight.step(t.f, "fire").state, false) : t);
/** Whom the gun in this bay goes off at, by the turn as it was played ahead. */
export function shotAt(t: Turn, bay: number | null): readonly string[] {
  const events = t.F.turns[0]?.events ?? [], i = events.findLastIndex((e) => e.t === "gun" && e["id"] === "me" && e["bay"] === bay), who: string[] = [];
  if (i < 0) return who;
  for (const e of events.slice(i + 1)) { const to = e.t === "hit" && e["by"] === events[i]!["card"] ? e["to"] : e.t === "gone" ? e["id"] : null; if (typeof to !== "string") break; if (who.length === 0 || e.t === "hit") who.push(to === "him" ? "him" : t.names(to)); }
  return [...new Set(who)];
}
/** Who lies before a gun next turn, by where everybody is when this one is over. Guns keep clear of flights, and of a Grapple that hangs on somebody; a Close Gun does not. */
function reached(g: Ship, t: Turn, bay: Bay): string {
  const close = byItself(g, bay), flies = (q: { readonly kind: string; readonly card?: string }): boolean => q.kind === "flight" || q.card === "claw" || (q.card !== undefined && g.fight.ROAD.cards[g.run.plain(q.card)]?.[0] === 0);
  const cells = new Set((bay.reach ?? []).filter((r) => r.in === 2).flatMap((r) => r.cells.map(String))), has: string[] = [];
  if (cells.size === 0) return "";
  const lie = (id: string, at: readonly Cell[]): readonly Cell[] => { const p = t.q.pale.find((x) => x.id === id); return p === undefined ? at : (p.cells ?? [p.at]); };
  if (t.v.him !== null && lie("him", t.v.him.cells).some((c) => cells.has(String(c)))) has.push("him");
  for (const q of t.v.foes) if ((close || !flies(q)) && lie(q.id, q.cells).some((c) => cells.has(String(c)))) has.push(t.names(q.id));
  for (const q of t.v.ships) if (!q.mine && (close || !flies(q)) && lie(q.id, [q.cell]).some((c) => cells.has(String(c)))) has.push(t.names(q.id));
  return `in its reach next turn, from where they lie then: ${has.length === 0 ? "nobody" : list(has)}`;
}

/** What an order comes to, in a few words, and where the ship that it lays goes. `base` is the turn as it stands, without what he can do in the next; `marked` has why the page marks a space. */
export function comesOf(g: Ship, base: Turn, fired: () => Turn, o: Choice, marked: ReadonlyMap<string, string>): Pick<ShipAct, "comes" | "lies"> {
  const [verb = "", who = "", to = ""] = o.key.split(":");
  // What the end of the turn brings stands on the page by itself.
  if (verb === "end") return {};
  const { state, events } = g.fight.step(base.f, o.key), draws = events.some((e) => e.t === "draw") ? ["cards come into her hand, and nothing before it can be taken back"] : [];
  if (g.fight.over(state) !== null) return { comes: ["the fight is over at once"] };
  const is = turnOf(g, state, false), v = base.v, out: string[] = [];
  let spot: Cell | null = null;
  /** Null for one that is gone by the end of the turn, spent and home too. */
  const lies = (id: string): Cell | null => { const { ships, small } = is.F.turns[0]!.after; return ships.find((q) => q.id === id)?.cell ?? small.find((q) => q.id === id)?.at ?? null; };
  /** Most guns do nothing without Fire: what it would do with it is what one lays it or loads it for. */
  const gun = (i: number): string[] => {
    const bay = is.v.me.bays[i]!, asIs = v.me.fires === true || byItself(g, bay) || shotAt(is, i).length > 0, can = !asIs && canFire(g, state), next = reached(g, is, bay);
    const has = can ? changes(g, fired(), withFire(g, is)) : changes(g, base, is);
    return [`${asIs ? "" : can ? "with Fire: " : is.v.me.silent === "no orders left" ? "no order is left for Fire: " : `${is.v.me.silent ?? "no Fire"}: `}${has.length === 0 ? "it hits nobody this turn" : has.join(", ")}`, ...(next === "" ? [] : [next])];
  };
  if (verb === "load" && /^[0-5]$/.test(who)) return { comes: gun(Number(who)) };
  if (verb === "card" && (/^[0-5]$/.test(to) || to === "bow")) {
    const bay = to === "bow" ? is.v.me.tube : is.v.me.bays[Number(to)];
    if (bay?.holds === "torpedo") return { comes: [bay.next === undefined ? "it stays in this turn, somebody lies right before the bay then" : wayIs(wayOf(v, is.names, bay)), ...changes(g, base, is), ...draws] };
    if (bay?.holds === "gun") return { comes: [...gun(Number(to)), ...draws] };
    const born = events.find((e) => e.t === "new")?.["piece"]?.id as string | undefined, then = is.q.pale.find((p) => p.from?.of === "me" && p.from.bay === Number(to));
    if (born !== undefined) spot = lies(born); else if (then !== undefined) spot = then.at;
    out.push(born !== undefined ? `goes out at once, as ${is.names(born)}` : then !== undefined ? "goes out when the turn ends" : bay?.holds === "out" || bay?.holds === "mine" ? "stays in this turn: its way is blocked, or no more ships can be out" : bay?.holds === "ball" ? "hangs there until she swings" : "");
    const other = changes(g, base, is);
    if (born !== undefined && spot === null && !other.some((x) => x.startsWith(`${is.names(born)} is `))) out.push("is gone when the turn ends");
    out.push(...other, ...draws);
  } else if (verb === "send") {
    const it = is.v.ships.find((q) => q.id === who), why = marked.get(o.key);
    if (it === undefined) out.push("in the hand at once");
    else out.push(...(it.does === "" ? [] : [it.does]), ...(why === "before the torpedo" || why === "clear" && to[0] !== "s" ? [why === "clear" ? "stands clear" : why] : []));
    out.push(...changes(g, base, is));
  } else {
    const had = new Set(v.me.orders.map((x) => x.text));
    out.push(...is.v.me.orders.filter((x) => !had.has(x.text)).map((x) => `${x.text} (${when(x.in - 1)})`), ...changes(g, base, is), ...draws);
    if (verb === "fire" && out.length < 2) out.push(small(g.signs["none"]!.says));
  }
  const comes = out.filter((x) => x !== "");
  return { comes: comes.length > 0 ? comes : ["changes nothing this turn"], ...(spot === null ? {} : { lies: spotOf(v, spot) }) };
}

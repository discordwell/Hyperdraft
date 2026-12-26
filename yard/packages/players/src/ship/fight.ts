// The screen of a fight. The page draws the turn from one table (play/grid/board/sight.js): where everybody lies when it is over, what
// it takes and from whom, and what the next one can take. The same table is told here in words, and once more for each order of the
// list: what is different with it is what the page shows while a card is held over a bay or a ship over a foe.

import { cardName, partName } from "./game.ts";
import type { Bay, Cell, Fight, Future, Great, Run, Seen, Ship, Side, Sight, Small, Way } from "./game.ts";
import { bayName, spotOf, heading, namesIn, partOfHer, place, spaces } from "./words.ts";
import type { Choice, Names } from "./words.ts";

export const count = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
export const list = (of: readonly string[]): string => (of.length < 2 ? of.join("") : `${of.slice(0, -1).join(", ")} and ${of.at(-1)}`);
export const big = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);
const small = (x: string): string => x.charAt(0).toLowerCase() + x.slice(1);
export const counted = (names: readonly string[]): string => [...names.reduce((by, n) => by.set(n, (by.get(n) ?? 0) + 1), new Map<string, number>())].map(([n, k]) => (k === 1 ? n : `${k} ${n}`)).join(", ");
const dot = (x: string): string => (/[.!?]$/.test(x) ? x : `${x}.`);
const SIDES: readonly Side[] = ["port", "starboard", "bow", "stern"];

/** A turn worked out: `v` as it stands, `q` what End turn does now, `F` the turns that were played for it. */
export type Turn = { readonly f: Fight; readonly v: Seen; readonly F: Future; readonly q: Sight; readonly names: Names };
/** `far`: with all that he can do in the turn after, which takes up to half a second. Without it, for the many orders of the list, only what this turn and the next bring as things stand. */
export function turnOf(g: Ship, f: Fight, far: boolean): Turn {
  if (far) for (const _ of g.fight.looming(f));
  const v = g.fight.see(f), turns = far ? 3 : 2, F = g.future(g.fight, g.fight.veiled(f), turns);
  return { f, v, F, q: g.sight(F, far ? g.fight.loomed(f) ?? null : null, g.fight.losses(f, turns)), names: namesIn(g, v, F.turns.flatMap((x) => x.events), F.turns.map((x) => x.after)) };
}

// ---------------------------------------------------------------------------
// What an order changes.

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
  for (const x of q.doomed) if (x.bay === null) out.set(`doomed ${names(x.id)}`, [`${names(x.id)} is crushed next turn`, `${names(x.id)} is not crushed next turn`]);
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

/** Whom the way of a torpedo meets. Against a captain it depends on his swing, which nobody knows: `windows` has each way he may go. */
const WAYS: readonly Cell[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
/** The side of him that a torpedo on this way strikes, "" where that can't be told: by its last space, and by how he lies when it comes. It runs before he goes. */
export function strikes(him: Great | null, it: { readonly at?: Cell; readonly run?: readonly Way[] }, turn: number): string {
  const [a, b] = [...(it.at === undefined ? [] : [it.at]), ...(it.run ?? []).slice(0, turn).flatMap((r) => r.cells)].slice(-2);
  if (him === null || a === undefined || b === undefined) return "";
  // Its last space stands there twice: it has run as far as it goes, and he comes on into it.
  if (String(a) === String(b)) return "bow";
  const step = WAYS.findIndex(([x, y]) => x === b[0] - a[0] && y === b[1] - a[1]), face = turn === 1 ? him.face : (him.then?.face ?? him.face);
  return step < 0 ? "" : ["stern", "port", "bow", "starboard"][(step - face + 4) % 4]!;
}
function meets(g: Ship, v: Seen, names: Names, it: Pick<Bay, "run" | "windows"> & { readonly at?: Cell }): string {
  const hit = it.run?.find((r) => r.meets !== null), ends = (it.run ?? []).slice(0, Math.min(3, hit?.in ?? 3)).map((r) => r.cells.at(-1)).filter((c): c is Cell => c !== undefined), way = ends.length === 0 ? "" : `runs to ${ends.map((c) => place(v, c)).join(" > ")}`;
  const side = hit?.meets === "him" ? strikes(v.him, it, hit.in) : "", at = side === "" ? "" : ` at his ${side}`;
  const who = hit === undefined ? "" : `meets ${hit.meets === "me" ? "her" : hit.meets === "him" ? `him${at}` : names(hit.meets!)} ${g.when(hit.in - 1)}${hit.n > 0 ? ` for ${hit.n}` : ""}`;
  const windows = it.windows ?? [], says = (w: (typeof windows)[number]): string => (w.in === null ? "does not meet him within 3 turns" : `meets him${w.in === hit?.in && (w.by === 0 || w.in < 3) ? at : ""} ${g.when(w.in - 1)}${w.n > 0 ? ` for ${w.n}` : ""}`);
  if (windows.length === 0) return [way, who || "meets nobody on that way"].filter((x) => x !== "").join(", ");
  if (hit !== undefined && hit.meets !== "him") return `${way}, ${who}`;
  const all = windows.map(says);
  return `${way}, ${all.every((x) => x === all[0]) ? all[0] : windows.map((w, i) => `${w.by === 0 ? "if he goes straight on" : `if he swings to ${w.by < 0 ? "port" : "starboard"}`} ${all[i]}`).join(", ")}`;
}

const key = (o: Choice): readonly string[] => o.key.split(":");
/** What an order comes to, in a few words; `spot` is where that ship goes, and stands behind its bay. `base` is the turn as it stands, without what he can do in the next. */
export type Line = readonly [Choice, says: string, spot?: string];
function preview(g: Ship, base: Turn, fired: () => Turn, o: Choice, marked: ReadonlyMap<string, string>): Line {
  const [verb = "", who = "", to = ""] = key(o);
  if (verb === "end") return [o, "the turn is played as told above"];
  const { state, events } = g.fight.step(base.f, o.key), draws = events.some((e) => e.t === "draw") ? ["cards come into her hand, and nothing before it can be taken back"] : [];
  if (g.fight.over(state) !== null) return [o, "the fight is over at once"];
  const is = turnOf(g, state, false), v = base.v, out: string[] = [];
  let spot: string | undefined;
  const lies = (id: string): string | null => { const now = is.v.ships.find((q) => q.id === id) ?? is.v.small.find((q) => q.id === id), then = is.q.pale.find((p) => p.id === id); return then !== undefined && !then.dead ? place(v, then.at) : now === undefined ? null : place(v, "cell" in now ? now.cell : now.at); };
  /** Most guns do nothing without Fire: what it would do with it is what one lays it or loads it for. */
  const gun = (i: number): string[] => {
    const bay = is.v.me.bays[i]!, asIs = v.me.fires === true || byItself(g, bay) || shotAt(is, i).length > 0, can = !asIs && g.fight.legal(state).some((x) => x.key === "fire"), next = reached(g, is, bay);
    const has = can ? changes(g, fired(), withFire(g, is)) : changes(g, base, is);
    return [`${asIs ? "" : can ? "with Fire: " : is.v.me.silent === "no orders left" ? "no order is left for Fire: " : `${is.v.me.silent ?? "no Fire"}: `}${has.length === 0 ? "it hits nobody this turn" : has.join(", ")}`, ...(next === "" ? [] : [next])];
  };
  if (verb === "load" && /^[0-5]$/.test(who)) return [o, gun(Number(who)).join("; ")];
  if (verb === "card" && (/^[0-5]$/.test(to) || to === "bow")) {
    const bay = to === "bow" ? is.v.me.tube : is.v.me.bays[Number(to)];
    if (bay?.holds === "torpedo") return [o, [bay.next === undefined ? "it stays in this turn, somebody lies right before the bay then" : meets(g, v, is.names, bay), ...changes(g, base, is), ...draws].join("; ")];
    if (bay?.holds === "gun") return [o, [...gun(Number(to)), ...draws].join("; ")];
    const born = events.find((e) => e.t === "new")?.["piece"]?.id as string | undefined, then = is.q.pale.find((p) => p.from?.of === "me" && p.from.bay === Number(to));
    if (born !== undefined) spot = lies(born) ?? undefined; else if (then !== undefined) spot = place(v, then.at);
    out.push(born !== undefined ? `goes out at once, as ${is.names(born)}` : then !== undefined ? "goes out when the turn ends" : bay?.holds === "out" || bay?.holds === "mine" ? "stays in this turn: its way is blocked, or no more ships can be out" : bay?.holds === "ball" ? "hangs there until she swings" : "");
    out.push(...changes(g, base, is), ...draws);
  } else if (verb === "send") {
    const it = is.v.ships.find((q) => q.id === who), why = marked.get(o.key);
    if (it === undefined) out.push("in the hand at once");
    else out.push(...(it.does === "" ? [] : [it.does]), ...(why === "before the torpedo" || why === "clear" && to[0] !== "s" ? [why === "clear" ? "stands clear" : why] : []));
    out.push(...changes(g, base, is));
  } else {
    const had = new Set(v.me.orders.map((x) => x.text));
    out.push(...is.v.me.orders.filter((x) => !had.has(x.text)).map((x) => `${x.text} (${g.when(x.in - 1)})`), ...changes(g, base, is), ...draws);
    if (verb === "fire" && out.length < 2) out.push(small(g.signs["none"]!.says));
  }
  const said = out.filter((x) => x !== "");
  const says = said.length > 0 ? said.join("; ") : "changes nothing this turn";
  return spot === undefined ? [o, says] : [o, says, spot];
}
/** A Close Gun waits for no Fire. */
const byItself = (g: Ship, b: Bay): boolean => b.id !== null && g.run.plain(b.id) === "close";
/** The turn with Fire ordered as well, where that can be. */
const withFire = (g: Ship, t: Turn): Turn => (g.fight.legal(t.f).some((x) => x.key === "fire") ? turnOf(g, g.fight.step(t.f, "fire").state, false) : t);
/** Whom the gun in this bay goes off at, by the turn as it was played ahead. */
function shotAt(t: Turn, bay: number | null): readonly string[] {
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

// ---------------------------------------------------------------------------
// The screen.

const SHUT: Readonly<Record<string, string>> = { steam: "shut this turn, it has fired", hit: "shut this turn, it was hit", boarded: "held shut by a ship of his", taken: "taken for the rest of the fight" };
/** Why a bay is shut. A number: so many turns until it wakes (Cold Start). */
const shutIs = (g: Ship, shut: string | number): string => (typeof shut === "number" ? `asleep and silent, wakes ${g.when(shut)}` : (SHUT[shut] ?? `shut (${shut})`));
function bayIs(g: Ship, t: Turn, b: Bay, i: number | null, fired: () => Turn): string {
  const what = b.id === null ? "" : cardName(g, b.id), shut = b.shut === null ? "" : shutIs(g, b.shut);
  // Some go off without Fire: a Close Gun, and what a part of hers fires.
  const gun = (): string => {
    const now = shotAt(t, i), can = now.length === 0 && t.v.me.fires !== true && !byItself(g, b) && g.fight.legal(t.f).some((x) => x.key === "fire"), who = can ? shotAt(fired(), i) : now;
    return `${what}, loaded, brings ${b.n}; ${can ? "with Fire: " : ""}${who.length > 0 ? `goes off at ${list(who)} this turn` : can || t.v.me.fires === true || byItself(g, b) ? "nobody before it this turn" : "does not go off this turn, Fire is not ordered"}`;
  };
  const holds = b.holds === null ? (b.empty === undefined ? "empty" : `${cardName(g, b.empty)}, fired and not loaded`) : b.holds === "gun" ? gun() : b.holds === "torpedo" ? `${what}, ${b.next === undefined ? "stays in this turn, somebody lies right before the bay then" : meets(g, t.v, t.names, b)}` : b.holds === "out" ? `${what}, ${b.next === undefined ? "stays in this turn: its way is blocked, or no more ships can be out" : `goes out to ${place(t.v, b.next)} when the turn ends`}` : b.holds === "mine" ? `${what}, goes out when the turn ends` : what;
  return [holds, shut].filter((x) => x !== "").join("; ");
}
/** What lies in a bay of his. */
const hisIs = (g: Ship, { v, names }: Turn, b: Bay): string => (b.holds === null ? "empty" : `${cardName(g, b.id!)}${b.holds === "gun" ? `, loaded, brings ${b.n}` : b.holds === "torpedo" && b.run !== undefined ? `, ${meets(g, v, names, { run: b.run })}` : b.holds === "out" ? (b.next === undefined ? ", stays in this turn" : ", goes out when the turn ends") : ""}`);
const armor = (it: Great): string => (it.armor === null ? "" : ` Armor: ${SIDES.map((s) => { const a = it.armor![s]; return `${s} ${a.armor}${a.of !== undefined && a.of > a.armor ? ` of ${a.of}` : ""}`; }).join(", ")}.`);
const ordered = (g: Ship, it: Great): string => it.orders.map((o) => `${o.text} (${g.when(o.in - 1)})`).join("; ");

/** The spaces that the rule of an act's last captain is about, and what is there. */
function ruled(v: Seen): { readonly cells: readonly Cell[]; readonly is: string } | null {
  const e = v.him?.end ?? null, cells = e?.line ?? e?.cells ?? e?.sweeps ?? [];
  return cells.length === 0 ? null : { cells, is: e?.line != null ? "the cable" : e?.cells !== undefined ? "ice comes there when the turn ends" : e?.arms !== undefined ? "an arm of his goes over it when the turn ends" : "his back runs over it" };
}
/** Bow up, three letters a space. Only what lies there now, and the outline of where the two great ships go. */
function map(g: Ship, v: Seen): string[] {
  const from = (its: Seen, c: Cell): readonly [number, number] => { const { ahead, starboard } = spotOf(its, c); return [ahead, starboard]; }, at = new Map<string, string>(), put = (c: Cell, sign: string, over = true): void => { const k = from(v, c).join(); if (over || !at.has(k)) at.set(k, sign); };
  const BAYS = ["PB", "PM", "PS", "SB", "SM", "SS"], ARROW = ["^", ">", "v", "<"];
  for (const c of v.mass?.cells ?? []) put(c, "@@");
  for (const c of v.rubble) put(c, "##");
  const great = (it: Great, mine: boolean): void => {
    for (const c of it.cells) put(c, mine ? "||" : "**");
    for (const [i, b] of it.bays.entries()) for (const c of b.cells) put(c, mine ? BAYS[i]! : BAYS[i]!.toLowerCase());
    const [x, y] = it.at, [u, w] = it.facing, face = (((it.face - v.me.face) % 4) + 4) % 4;
    if (it.cells.some((c) => String(c) === String([x + 3 * u, y + 3 * w]))) put([x + 3 * u, y + 3 * w], ARROW[face]!.repeat(2));
  };
  if (v.him !== null) great(v.him, false);
  great(v.me, true);
  for (const q of v.foes) for (const c of q.cells) put(c, q.id);
  for (const q of v.small) put(q.at, q.id);
  for (const q of v.ships) put(q.cell, q.id);
  for (const c of ruled(v)?.cells ?? []) put(c, "::", false);
  const solid = [...at.keys()].filter((k) => at.get(k) !== "##" && at.get(k) !== "@@").map((k) => k.split(",").map(Number) as unknown as Cell);
  for (const [it, sign] of [[v.me, "+"], [v.him, "x"]] as const) for (const c of it?.then?.cells ?? []) { put(c, sign, false); solid.push(from(v, c)); }
  const hi = Math.max(...solid.map((c) => c[0])), lo = Math.min(...solid.map((c) => c[0])), left = Math.min(...solid.map((c) => c[1])) - 1, right = Math.max(...solid.map((c) => c[1])) + 1;
  const cols = Array.from({ length: right - left + 1 }, (_, i) => left + i), cell = (x: string): string => x.padStart(4);
  return [`     ${cols.map((o) => cell(String(Math.abs(o)))).join("")}`, ...Array.from({ length: hi - lo + 1 }, (_, i) => hi - i).map((a) => `${String(Math.abs(a)).padStart(3)}${a < 0 ? "a" : " "} ${cols.map((o) => cell(at.get(`${a},${o}`) ?? "")).join("")}`.trimEnd())];
}

/** The words of everything that is there, each once. */
function whatIs(g: Ship, v: Seen, more: readonly string[]): string[] {
  const cards = [...new Set([...v.hand.map((c) => c.id), ...v.ships.map((q) => q.card), ...v.small.map((q) => q.card ?? ""), ...[...v.me.bays, ...(v.me.tube ? [v.me.tube] : []), ...(v.him?.bays ?? []), ...(v.him?.tube ? [v.him.tube] : [])].flatMap((b) => [b.id ?? "", b.empty ?? ""]), ...more])].filter((id) => g.words.cards[id] !== undefined);
  const kinds = [...new Set([...v.foes.map((q) => q.kind), ...v.comes.map((q) => q.kind), ...v.small.filter((q) => q.card === undefined).map((q) => q.kind)])].filter((id) => g.words.cards[id] === undefined && g.words.kinds[id] !== undefined);
  return [...cards.map((id) => cardLine(g, id)), ...kinds.map((id) => `${g.words.kinds[id]!.name}: ${g.words.kinds[id]!.text}`)];
}
/** A card without its name: how rare, of which family, what it costs and does. */
export const cardIs = (g: Ship, id: string): string => { const c = g.words.cards[id]!, k = g.fight.ROAD.cards[g.run.plain(id)]; return `${k === undefined ? "" : `${g.table.RARE[k[1]]}, ${g.fight.ROAD.trades[k[0]]}, `}costs ${count(c.cost, "order")}. ${c.text}`; };
export const cardLine = (g: Ship, id: string): string => `${cardName(g, id)}: ${cardIs(g, id)}`;

/** Where a great ship is when the turn is over. */
const lies = (v: Seen, who: string, is: Pick<Great, "at" | "face">, then: Pick<Great, "at" | "face">): string => (String(is.at) === String(then.at) ? (is.face === then.face ? `${who} stays there as this turn ends` : `${who} swings there and is then heading ${heading(v, then.face)}`) : `${who} comes to lie at ${place(v, then.at)}, heading ${heading(v, then.face)}`);
const ways = (g: Ship, v: Seen): string => {
  const him = v.him!, then = him.then, cone = him.cone ?? [];
  if (then === null) return "";
  const here = lies(v, "He", him, then);
  if (cone.length < 2) return `${here}.`;
  // `cone` has the cells and not where the bow points: a swing turns it a quarter, about the middle.
  return `${here}. The turn after that he goes on, or swings to ${list(cone.filter((c) => c.by !== 0).map((c) => (c.by < 0 ? "port" : "starboard")))}: ${him.sealed ? "which of it is sealed" : "nothing is sealed"}.`;
};

function outLine(g: Ship, t: Turn, id: string): string {
  const { v, q, names } = t, it = v.ships.find((x) => x.id === id)!, then = q.pale.find((p) => p.id === id), end = it.ends === null ? "" : ({ fuel: "lost when the turn ends, no fuel", home: "comes aboard when the turn ends", spent: "gone when the turn ends", lost: "lost when the turn ends", crushed: "crushed when the turn ends", destroyed: "broken when the turn ends" }[it.ends] ?? `gone when the turn ends (${it.ends})`);
  const with_ = it.on === null ? "" : it.on === "me" || it.on === "him" ? `with ${it.on === "me" ? "her" : "him"}${it.with == null ? "" : `, ${partOfHer(g, it.with)}`}` : [...v.ships, ...v.foes].some((x) => x.id === it.on) ? `with ${names(it.on)}` : "";
  return `${names(id)}: at ${place(v, it.cell)}; ${[with_, it.hull < it.of || it.of > 1 ? `hull ${it.hull} of ${it.of}` : "", it.fuel === null ? "" : `fuel for ${count(it.fuel, "turn")}`, it.mine ? `goes ${it.move}` : "", it.mine && it.sent ? "sent this turn, can be sent anew" : "", it.done ? "has done its work" : "", it.twice ? "works twice" : "", it.held > 0 ? "held" : it.hook === true ? "held from the next turn" : "", it.cover === true ? "in rubble" : "", it.does === "" ? "does nothing this turn" : small(it.does), end !== "" ? end : then === undefined ? "stays there" : `then at ${place(v, then.at)}`].filter((x) => x !== "").join(", ")}`;
}
function smallLine(g: Ship, t: Turn, p: Small): string {
  const { v, names } = t;
  const lost = t.q.gone.some((x) => x.id === p.id) && (p.run ?? []).every((r) => r.meets === null);
  return `${names(p.id)}: at ${place(v, p.at)}${lost ? `, heading ${heading(v, p.face)}; lost when the turn ends` : p.kind === "mine" ? "; lies there" : `, heading ${heading(v, p.face)}; ${meets(g, v, names, p as Pick<Bay, "run" | "windows"> & { readonly at: Cell })}${p.hull > 1 ? `; it takes ${p.hull} hits to stop it` : ""}`}`;
}

export function fightScreen(g: Ship, s: Run, f: Fight, offers: readonly Choice[], all: boolean): string[] {
  const base = turnOf(g, f, false);
  let kept: Turn | null = null;
  const fired = (): Turn => (kept ??= withFire(g, base));
  const t = turnOf(g, f, true), { v, q, F, names } = t, him = v.him, out: string[] = [], turn = F.turns[0], end = turn?.after;
  const who = s.fighting === null ? "" : him === null ? `${g.fight.ROAD.trades[g.run.stopAt(s).trade ?? 0]} of theirs` : him.name;
  out.push(`${g.words.title}, ${s.hard === "hard" ? "Hard" : "Regular"}. Act ${s.act + 1}, ${g.table.ACTS[s.act]!.name}, stop ${Math.min(s.at, g.run.rows(s))} of ${g.run.rows(s)}. Fight: ${who}. Turn ${v.turn}.`, g.words.turns(v), "");

  out.push(`SHE: hull ${v.me.hull} of ${v.me.hullMax}. Orders left ${v.crew[0]} of ${v.crew[1]}. Ships out ${v.out[0]} of ${v.out[1]}. Goes ${v.me.speed} ahead a turn.${armor(v.me)}`);
  if (v.me.orders.length > 0) out.push(`Ordered: ${ordered(g, v.me)}.`);
  for (const p of v.me.parts) out.push(`Part, ${p.bay === undefined ? "" : `${bayName(g, p.bay)}: `}${partName(g, p.id)}: ${p.bay === undefined ? g.words.parts[p.id]!.text : g.words.hung(p.id, p.bay).text}`);
  const bays = [...v.me.bays.map((b, i) => [bayName(g, i), b, i] as const), ...(v.me.tube ? [["tube at her bow", v.me.tube, null] as const] : [])], open = bays.filter(([, b]) => b.holds === null && b.shut === null && b.empty === undefined);
  out.push(...bays.filter((b) => !open.includes(b)).map(([n, b, i]) => `Bay, ${n}: ${bayIs(g, t, b, i, fired)}.`), ...(open.length === 0 ? [] : [`Empty and open: ${list(open.map(([n]) => n))}.`]));
  out.push(`Cards to draw: ${counted(v.piles.of.draw.map((id) => cardName(g, id))) || "none"}. Used: ${counted(v.piles.of.spent.map((id) => cardName(g, id))) || "none"}.${v.gone.length === 0 ? "" : ` Out for this fight: ${counted(v.gone.map((id) => cardName(g, id)))}.`}`);
  if (him !== null) {
    const cap = g.run.captain(s.fighting ?? "", s.left, s.lost);
    out.push("", `HE, ${him.name}: hull ${him.hull} of ${him.hullMax}. Middle at ${place(v, him.at)}, heading ${heading(v, him.face)}, goes ${him.speed} a turn.${armor(him)} Ships out ${him.out[0]} of ${him.out[1]}. Holds ${count(him.cards, "card")}.`);
    if (him.orders.length > 0) out.push(`He has ordered: ${ordered(g, him)}.`);
    if (ways(g, v) !== "") out.push(ways(g, v));
    for (const x of him.also) out.push(`He can also ${x.by === 0 ? `go ${x.go}` : `swing to ${x.by < 0 ? "port" : "starboard"}`} next turn in the open, with ${list(x.needs.map((id) => g.called(id, g.words)))}.`);
    const his = him.bays.map((b, i) => [i, b] as const).filter(([, b]) => b.holds !== null || b.shut !== null);
    out.push(his.length === 0 ? "His bays are all empty and open." : `His bays: ${his.map(([i, b]) => `${bayName(g, i)}: ${hisIs(g, t, b)}${b.shut === null ? "" : ` (${shutIs(g, b.shut)})`}`).join("; ")}. The others are empty.`);
    if (him.tube?.holds != null) out.push(`The tube at his bow: ${hisIs(g, t, him.tube)}.`);
    for (const p of him.parts) { const w = g.words.parts[p.id]!; out.push(`His part: ${w.name}: ${w.his ?? w.text}`); }
    if (him.later?.told === true) out.push(`He gets ${list(him.later.parts.map((id) => partName(g, id)))} ${g.when(him.later.in)}: ${him.later.parts.map((id) => g.words.parts[id]!.his ?? g.words.parts[id]!.text).join(" ")}`);
    for (const x of him.signs) out.push(`${g.signs[x.id]?.name ?? x.id}${(x.n ?? null) === null ? "" : ` ${x.n}`}${x.turns === undefined ? "" : `, ${g.when(x.turns - 1)}`}: ${g.signs[x.id]?.says ?? ""}${x.more === undefined ? "" : ` ${x.more}`}`);
    if (him.end?.arms !== undefined) out.push(`His arms: ${him.end.arms.map((on, i) => `${SIDES[i]} ${on ? "there" : "broken off"}`).join(", ")}.`);
    if (v.turn === 1 || all) out.push(`Of him: ${dot(cap.asks ?? cap.does ?? cap.about)}`, `His whole deck: ${counted(him.deck.map((id) => cardName(g, id)))}.`);
  }

  out.push("", `MAP. Her bow is up. All places, the later ones too, are told from her middle as she lies now: "3 ahead, 2 port". a: astern; left of 0 is port. PB PM PS, SB SM SS: her bays${him === null ? "" : "; small letters: his"}; an arrow: a bow; ## rubble; +${him === null ? "" : " x"}: where she${him === null ? " lies" : " and he lie"} when the turn is over${ruled(v) === null ? "" : `; :: ${ruled(v)!.is}`}.`, ...map(g, v));
  const ships = [...v.ships.filter((x) => x.mine), ...v.ships.filter((x) => !x.mine)];
  if (ships.some((x) => x.mine)) out.push("", "HER SHIPS THAT ARE OUT", ...ships.filter((x) => x.mine).map((x) => outLine(g, t, x.id)));
  if (ships.some((x) => !x.mine)) out.push("", "HIS SHIPS THAT ARE OUT", ...ships.filter((x) => !x.mine).map((x) => outLine(g, t, x.id)));
  if (v.foes.length > 0) out.push("", "FOES", ...v.foes.map((x) => { const then = q.pale.find((p) => p.id === x.id); return `${names(x.id)}: at ${spaces(v, x.cells)}, heading ${heading(v, x.face)}; size ${x.size}, ${x.reached === 0 ? "nothing reaches it" : `${x.reached} reach it`} this turn${x.shell === undefined ? "" : `, ${x.shell === "shut" ? "closed" : "open"}`}${x.does ? `; ${x.does}` : ""}${x.ends !== null ? `; ${{ destroyed: "broken", crushed: "crushed", taken: "taken", left: "leaves" }[x.ends] ?? x.ends} when the turn ends` : then === undefined ? "; stays there" : `; then at ${spaces(v, then.cells ?? [then.at])}`}`; }));
  const loose = v.small.filter((x) => x.ship !== true && !v.ships.some((y) => y.id === x.id));
  if (loose.length > 0) out.push("", "TORPEDOES AND MINES", ...loose.map((x) => `${x.mine ? "Hers" : "Theirs"}: ${smallLine(g, t, x)}`));
  for (const x of v.falls) out.push(`A shot of ${x.by === undefined ? "theirs" : names(x.by)} comes down ${g.when(x.in - 1)} for ${x.n} at ${spaces(v, x.cells)}.`);
  for (const x of v.comes) out.push(`${g.called(x.kind, g.words)}, size ${x.size}, comes ${g.when(x.in - 1)} at ${spaces(v, x.cells)}.`);
  if (v.rubble.length > 0) out.push(`Rubble: ${g.words.rubble.text.join(" ")}${v.drift === null ? "" : ` ${g.words.rubble.drifts} It goes ${heading(v, WAYS.findIndex((d) => String(d) === String(v.drift)))}.`}`);
  if (v.mass !== null) out.push(`${g.words.mass.name}, its middle at ${place(v, v.mass.at)} (@@): ${g.words.mass.text.join(" ")} The line lies ${Math.max(...v.mass.pulls.map((c) => Math.max(Math.abs(c[0] - v.mass!.at[0]), Math.abs(c[1] - v.mass!.at[1]))))} spaces from its middle.`);

  out.push("", "IF THE TURN ENDS NOW");
  if (turn?.over === "won") out.push(him === null ? "The fight is won." : "He is beaten.");
  if (turn?.over === "lost") out.push("SHE BREAKS UP, AND THE RUN IS LOST.");
  if (end !== undefined) {
    const marks = g.taken(F).marks;
    out.push(`Her hull ${v.me.hull} to ${Math.max(0, end.me.hull)}.${him === null || end.him == null ? "" : ` His hull ${him.hull} to ${Math.max(0, end.him.hull)}.`}${turn!.over === null ? ` ${lies(v, "She", v.me, end.me)}.` : ""}`);
    for (const m of marks) {
      const b = g.boxOf(F, m, g.words, g.fight.gripped), whose = m.to === "me" ? `Her ${partOfHer(g, m.place)}` : m.to === "him" ? `His ${partOfHer(g, m.place)}` : names(m.to), n = g.amount(m);
      out.push(`${whose}: ${m.to === "him" || m.to === "me" ? (m.n > 0 ? `${n} hull` : `no hull lost${n.endsWith("short") ? `, ${n} of it` : ""}`) : n}. ${[...b.lines, ...(b.stops === "" ? [] : [b.stops.replace(/\.$/, "")]), ...(m.lost.length === 0 ? [] : [`Lost there: ${list(m.lost.map((id) => cardName(g, id)))}`])].join(". ")}.`);
    }
    // The page says this only of ships of hers: "he crushes it".
    for (const x of q.gone) if (x.id !== "me" && x.id !== "him") { const by = x.mine ? g.lostBy(F, x.id, g.words) : g.lostBy(F, x.id, g.words)?.replace("he crushes it", "she crushes it") ?? null; out.push(`${x.mine ? "Lost" : "Broken"}: ${names(x.id)}${by === null ? "" : ` (${by})`}.`); }
    for (const id of q.leaves) out.push(`${names(id)} leaves.`);
    for (const x of q.doomed) out.push(x.bay === null ? `Crushed the turn after, as things stand: ${names(x.id)}.` : `Lost the turn after, as things stand: what lies at her ${bayName(g, x.bay)}.`);
    if (marks.length === 0 && q.gone.length === 0) out.push("Nothing is hit.");
  }
  if (turn?.over === null) {
    // Whoever he could still lay is not on the board, and has an id that nobody knows.
    const { top } = q, laid = g.fight.loomed(f)?.laid?.cards ?? [];
    out.push(top.to === 0 ? "Next turn can take nothing from her hull." : `Next turn takes ${top.from >= top.to ? top.to : top.from > 0 ? `${top.from}, on its way already, up to ${top.to}` : `up to ${top.to}`} from her hull${top.lost ? ", ALL THAT SHE HAS LEFT" : ""}: ${q.next.map((x) => `${partOfHer(g, x.part)} ${x.from >= x.to ? x.to : `${x.from} to ${x.to}`}${x.by.length === 0 ? "" : ` (${list([...new Set(x.by.map((id) => (/^[sf]\d+$/.test(id) && names(id) === id ? (laid.length === 0 ? "a card he may hold" : `${list(laid.map((c) => cardName(g, c)))} if he holds it`) : names(id))))])})`}`).join("; ")}.`);
    if (q.swings.length > 0) out.push(`By the way he turns then: ${q.swings.map((x) => `to ${x.by < 0 ? "port" : "starboard"} up to ${x.n}`).join(", ")}.`);
    for (const x of q.after) out.push(`In 2 turns, as things stand: ${x.n} hull at ${partOfHer(g, x.part)}.`);
  }
  if (turn?.over === "lost") out.push(g.fight.saves(f).length > 0 ? "There is an order that still saves her." : "No single order saves her any more.");
  const threats = g.fight.stops(f).filter((x) => x.hurts > 0), offered = (k: string): string | undefined => offers.find((o) => o.key === k)?.words;
  for (const x of threats) { const by = [...new Set(x.by.flatMap((b) => { const w = b.keys.map(offered); return w.some((y) => y === undefined) ? [] : [w.map((y) => `"${y}"`).join(" and ")]; }))]; out.push(`${big(names(x.id))} (${x.hurts} hull): ${by.length === 0 ? "nothing of hers that is here stops it" : `less comes of it with ${by.slice(0, 6).join(", or ")}`}.`); }

  out.push("", "HER HAND AND WHAT IS HERE");
  out.push(`Hand: ${counted(v.hand.map((c) => cardName(g, c.id))) || "empty"}.`, ...whatIs(g, v, all ? [...(him?.deck ?? []), ...s.deck] : him !== null && v.turn === 1 ? him.deck : []));
  if (all && him !== null) {
    const brings = g.fight.brings(f);
    if (brings !== null) out.push("", "WHAT COULD REACH EACH SIDE OF HIM THIS TURN", ...SIDES.map((x) => { const b = brings[x]; return `${big(x)}, armor ${b.armor}: ${b.now} as things stand, ${b.all} with all that is out${b.can.some((c) => c.n > 0) ? ` (${b.can.filter((c) => c.n > 0).map((c) => `${c.id === "fire" ? "Fire" : names(c.id)} ${c.n}`).join(", ")})` : ""}.`; }));
  }
  out.push("", ...offerList(g, base, fired, offers));
  if (v.me.silent) out.push(`Fire can't be ordered: ${v.me.silent}.`);
  const mine = v.ships.filter((x) => x.mine && offers.some((o) => o.key.startsWith(`send:${x.id}:c`)));
  if (mine.length > 0) out.push(`A ship can be sent to any free place it can reach, as in "${names(mine[0]!.id)} to 3 ahead, 2 port". Orders to ships that are out cost nothing. Its number can be left out where she has only one of that name out.`);
  for (const x of mine) { const takes = [...new Set(offers.filter((o) => new RegExp(`^send:${x.id}:[^:]+:c`).test(o.key)).map((o) => o.head.replace(/ to $/, "")))]; if (takes.length > 0) out.push(`Also: ${takes.map((h) => `"${h} to PLACE"`).join(", ")}.`); }
  return out;
}

/** The numbered list. Orders of one card or ship that come to the same stand in one line. */
function offerList(g: Ship, base: Turn, fired: () => Turn, offers: readonly Choice[]): string[] {
  const marked = new Map(g.fight.worth(base.f).map((w) => [w.key, w.why])), listed = offers.filter((o) => o.listed);
  return ["WHAT CAN BE DONE. Type the words before the colon, one of those between the strokes; the number will do for the first command of a call.", ...joined(listed.map((o) => (o.key === "undo" ? [o, "takes back the last order"] : preview(g, base, fired, o, marked))))];
}
/** Lines "3-5. Gun at port bow / port middle / port stern: ...". */
export function joined(all: readonly Line[]): string[] {
  const out: { from: number; to: number; words: string; head: string; says: string }[] = [];
  for (const [i, [o, says, spot]] of all.entries()) {
    const last = out.at(-1), at = spot === undefined ? "" : ` (${spot})`;
    if (last !== undefined && o.tail !== "" && last.head === o.head && last.says === says) { last.to = i + 1; last.words += ` / ${o.tail}${at}`; } else out.push({ from: i + 1, to: i + 1, words: `${o.words}${at}`, head: o.head, says });
  }
  return out.map((x) => `${x.from === x.to ? x.from : `${x.from}-${x.to}`}. ${x.words}${x.says === "" ? "" : `: ${x.says}`}`);
}

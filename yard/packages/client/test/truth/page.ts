// What the fight's page says of the turn's end, read off its markup, and what the end of the turn then did, read off its
// events: the two sides foretold.ts holds against each other.

import type { EventBlock, GameEvent, LogEntry } from "@yard/core";

/** One row of signs: whose, whether it is of the turn after, and its blows; one that wears a plus is the `least` of what comes. */
export type Row = { readonly of: string; readonly later: boolean; readonly nothing: boolean; readonly hits: { readonly n: number; readonly least: boolean }[] };

export type Told = {
  readonly rows: readonly Row[];
  /** The health his bar says the turn takes, whether that wears a plus (it is the least of it), and why something of it cannot be known. */
  readonly loss: number;
  readonly least: boolean;
  readonly unknown: string | null;
  readonly closes: boolean;
  /** The boxes of the rival's meter that are filled, and that would be; `ends`: full, it ends the fight. */
  readonly meter: { readonly filled: number; readonly next: number; readonly size: number; readonly ends: boolean } | null;
  /** The symbols on each step as the turn ends, and how many it takes. */
  readonly steps: ReadonlyMap<string, { readonly then: number; readonly of: number }>;
  /** Whom each sign at a door brings, and whom the turn brings in as it is planned. */
  readonly doors: readonly string[];
  readonly planned: string;
  /** Who waits at the door for his turn, and when he comes in: "now" where the room is about to be empty. */
  readonly tell: { readonly who: string; readonly comes: string } | null;
  /** What the room's own count comes to. */
  readonly count: number | null;
  /** The health each foe's bar says he has once the turn is over, by his number: whose bar says so. */
  readonly foes: ReadonlyMap<number, number>;
  /** All its words, those under the pointer too. */
  readonly words: readonly string[];
};

const attr = (tag: string, name: string): string | null => new RegExp(` ${name}="([^"]*)"`).exec(tag)?.[1] ?? null;
export const sorted = (xs: readonly string[]): string => [...xs].sort().join(" ");
const counted = (xs: readonly string[]): string => sorted([...new Set(xs)].map((k) => `${k}:${xs.filter((x) => x === k).length}`));

/** Whether a sign at a door names everybody in `who`, as many of each: "goon:1 usher:2". */
export function holds(door: string, who: string): boolean {
  const at = new Map(door.split(" ").map((x) => x.split(":") as [string, string]));
  return who.split(" ").map((x) => x.split(":")).every(([k, n]) => Number(at.get(k!) ?? 0) >= Number(n));
}

export function told(page: string): Told {
  const markup = page.replace(/<style>[^]*?<\/style>/g, "");
  const rows: Row[] = [], steps = new Map<string, { then: number; of: number }>(), doors: string[] = [], planned: string[] = [], foes = new Map<number, number>();
  let foe = 0, step = "", loss = 0, least = false, unknown: string | null = null, tell: Told["tell"] = null, count: number | null = null;
  let row: Row | null = null, meter: Told["meter"] = null;
  for (const t of markup.match(/<[a-z]+\s[^>]*>/g) ?? []) {
    const arrival = attr(t, "data-arrival-of"), next = attr(t, "data-ahead-of");
    const of = attr(t, "data-intent-of") ?? arrival ?? next ?? (attr(t, "data-scene-chips") === null ? null : "room");
    if (arrival !== null) planned.push(arrival);
    if (of !== null) rows.push((row = { of, later: next !== null || attr(t, "data-just-in") === "true", nothing: attr(t, "data-nothing") !== null, hits: [] }));
    // His other move and what would stop him stand in his row too, behind his own.
    else if (attr(t, "data-second-of") !== null || attr(t, "data-answer-of") !== null) row = null;
    const hit = attr(t, "data-chip-hit"), n = attr(t, "data-chip-n") ?? "", atLeast = /[+?]$/.test(n);
    if (hit !== null && row !== null && (attr(t, "data-chip-later") !== null) === row.later) for (let k = Number(attr(t, "data-chip-hits")); k > 0; k--) row.hits.push({ n: atLeast ? parseInt(n, 10) || 0 : Number(hit), least: atLeast });
    const brings = attr(t, "data-door-brings");
    if (brings !== null) doors.push(sorted(brings.split(" ")));
    step = attr(t, "data-step-key") ?? step;
    const [placed, size] = attr(t, "data-pips")?.split("/").map(Number) ?? [];
    if (placed !== undefined && !steps.has(step)) steps.set(step, { then: placed + Number(attr(t, "data-ghost") ?? 0), of: size! });
    const [filled, boxes] = attr(t, "data-meter")?.split("/").map(Number) ?? [];
    if (filled !== undefined) meter = { filled, next: Number(attr(t, "data-meter-next")), size: boxes!, ends: attr(t, "data-meter-end") !== null };
    foe = Number(attr(t, "data-enemy-uid") ?? foe);
    const cut = attr(t, "data-hp-cut");
    if (cut !== null && cut !== "flees") foes.set(foe, Number(cut));
    if (attr(t, "data-heart-tag") !== null) [loss, least, unknown] = [Number(attr(t, "data-heart-tag")), attr(t, "data-heart-least") !== null, attr(t, "data-heart-unknown")];
    const comes = attr(t, "data-tell-comes");
    if (comes !== null) tell = { who: sorted(brings!.split(" ")), comes };
    if (attr(t, "data-sign-then") !== null) count = Number(attr(t, "data-sign-then"));
  }
  const words = [...markup.matchAll(/ (?:aria-label|data-tip|data-tip-line)="([^"]+)"|>([^<]*[A-Za-z][^<]*)</g)].map((m) => (m[1] ?? m[2])!);
  return { rows, loss, least, unknown, closes: markup.includes(">CLOSE THE CASE<"), meter, steps, doors, planned: counted(planned), tell, count, foes, words };
}

const inBlock = (x: LogEntry): x is EventBlock => "block" in x;
/** Every event of a step, with the blocks it stands in. */
const flat = (entries: readonly LogEntry[], within: readonly string[] = []): { readonly e: GameEvent; readonly within: readonly string[] }[] => entries.flatMap((x) => (inBlock(x) ? flat(x.children, [...within, x.block]) : [{ e: x, within }]));

/** The events of a step up to the start of your next turn: what that does (a Habit of yours fells the last man) no page says before. */
export const before = (events: readonly LogEntry[]): GameEvent[] => flat(events).flatMap((x) => (x.within.includes("turnStart") ? [] : [x.e]));
/** Whether the start of the turn put something on somebody: a relic, a Habit. */
export const startDoes = (events: readonly LogEntry[]): boolean => flat(events).some((x) => x.within.includes("turnStart") && (x.e.e === "triggered" || x.e.e === "status"));

/** The blows that fell on him as others moved, and the health he is down as his next turn deals its cards. */
export function landed(events: readonly LogEntry[]): { readonly hits: readonly number[]; readonly lost: number } {
  const hits: number[] = [];
  let lost = 0, next = false, done = false, traded = false;
  for (const { e, within } of flat(events)) {
    if (e.e === "turnStarted") next = true;
    // What he sleeps off once the case is over is the day's, not the turn's.
    if ((next && e.e === "cardMoved") || e.e === "encounterEnded") done = true;
    // Changing places with somebody is no blow: the page says it beside the number, not in it.
    if (e.e === "mech" && e.ev === "trade") traded = true;
    if (e.e === "hit" && e.target.unit === "player" && within.some((b) => b === "enemyTurn" || b === "enemyAct" || b === "sceneAct")) hits.push(e.amount);
    if (!done && e.e === "hp" && e.unit.unit === "player") {
      if (!traded) lost -= e.delta;
      traded = false;
    }
  }
  return { hits, lost: Math.max(0, lost) };
}

/** The bars that said what the turn's end leaves a foe, and were wrong: his health after his last loss, or after what mended him then. */
export function barsWrong(p: Told, events: readonly LogEntry[]): string[] {
  const all = before(events).flatMap((e) => (e.e === "hp" && e.unit.unit === "enemy" ? [{ uid: e.unit.uid as number, after: e.after, loss: e.delta < 0 }] : []));
  return [...p.foes].flatMap(([uid, n]) => {
    const his = all.filter((x) => x.uid === uid), left = [his.at(-1), his.findLast((x) => x.loss)].map((x) => x?.after);
    return left.includes(n) ? [] : [`the bar of ${uid} says ${n} are left him, and ${left[0] ?? "nothing came off"}${left[0] === undefined ? "" : " are"}`];
  });
}

/** What may stand between two who come in together: the move each shows, and what a relic gives or does to him. */
const AS_HE_COMES: ReadonlySet<string> = new Set(["intent", "status", "hit", "hp", "block", "triggered", "mech"]);

/** Each wave a step of the game brought in before your next turn, why, and whom it brought, itself and with the others of that step. */
export function cameIn(events: readonly LogEntry[]): { readonly why: string; readonly who: string; readonly all: string }[] {
  const all = before(events);
  const waves = all.flatMap((w, i) => {
    if (w.e !== "waveIn") return [];
    const men: string[] = [];
    for (const a of all.slice(i + 1)) {
      if (a.e !== "arrived" && !AS_HE_COMES.has(a.e)) break;
      if (a.e === "arrived") men.push(a.def);
    }
    return men.length === 0 ? [] : [{ why: w.why, men }];
  });
  return waves.map((w) => ({ why: w.why, who: counted(w.men), all: counted(waves.flatMap((x) => x.men)) }));
}

// What a run counts as it is played for its last page (end.tsx): the biggest landing and what stood as she fell (slice.tsx
// `onStep`), kept in the save beside the ending, since core's last page holds the run and no fight; and what beat her, for
// the runs this browser remembers.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { Block, Committed } from "../../../packages/shell/src/game.ts";
import { isBlock } from "../../../packages/shell/src/game.ts";
import type { RunSaid } from "../../../packages/shell/src/session/past.ts";
import { game } from "../content/index.ts";
import { LINE, LINE_EV } from "../mechanics/types.ts";
import { cardLanding } from "./playback.ts";
import type { Shape, SkateObs } from "./shape.tsx";
import { mechOf } from "./shape.tsx";
import { whole } from "./sum.tsx";

/** The run's biggest landing: what it dealt, and the foe it is told by with that foe's most health: the most of a foe it felled, or the one it was landed on. */
export type Best = { readonly deals: number; readonly on: string; readonly of: number };
/** The boss she fell to: what it had left, of its most; `held` for Velvet at 1, whose holder never came out; `line`, what the line she still held would have dealt it. */
export type Left = { readonly name: string; readonly hp: number; readonly of: number; readonly held: boolean; readonly line: number };

/** A case's tier on the pack. */
const tierOf = (id: string): string | undefined => (game.content.cases as Readonly<Record<string, { readonly tier?: string } | undefined>>)[id]?.tier;

type Step = Pick<Committed<Shape>, "key" | "before" | "after" | "shown">;

const flat = (xs: readonly (GameEvent | Block<GameEvent>)[]): GameEvent[] => xs.flatMap((x) => (isBlock(x) ? flat(x.children) : [x]));

/** The run's biggest landing, this step's counted in: the line landed as her turn ended, or by a card in the middle of it. */
export function bestOf(step: Step, was: Best | null): Best | null {
  const b = step.before.screen;
  if (b.view !== "encounter") return was;
  const told = (l: { readonly deals: number; readonly fells: readonly number[] }, foe: number): Best => {
    const felled = b.enemies.filter((e) => l.fells.includes(e.uid as number)).sort((x, y) => y.maxHp - x.maxHp)[0];
    const on = felled ?? b.enemies.find((e) => (e.uid as number) === foe);
    return { deals: l.deals, on: on?.name ?? "", of: on?.maxHp ?? 0 };
  };
  const m = /^endTurn:land:(\d+)$/.exec(step.key as string);
  const ended = m === null ? undefined : mechOf(step.before)?.line.lands.find((l) => l.foe === Number(m[1]));
  const own = flat(step.shown).flatMap((e) => {
    const landing = cardLanding(e)?.landing;
    return landing === undefined || e.e !== "mech" ? [] : [told(landing, (e.about?.foe as number | undefined) ?? 0)];
  });
  const all = [...(ended === undefined ? [] : [told(ended.landing, ended.foe)]), ...own];
  return all.reduce<Best | null>((best, x) => (x.deals > (best?.deals ?? 0) ? x : best), was);
}

/** The boss who stood as a run was lost, with what it had left after the step that lost it; null where no boss stood. */
export function leftOf(step: Step): Left | null {
  const b = step.before.screen;
  const a = step.after.screen;
  if (b.view !== "encounter" || a.view !== "over" || a.result === "won") return null;
  const lands = (step.key as string).startsWith("endTurn:land:") ? [] : (mechOf(step.before)?.line.lands ?? []);
  const hp = new Map(b.enemies.map((e) => [e.uid as number, { name: e.name, hp: e.hp, of: e.maxHp, line: lands.find((l) => l.foe === (e.uid as number))?.landing.deals ?? 0 }]));
  for (const e of flat(step.shown)) if (e.e === "hp" && e.unit.unit === "enemy") {
    const x = hp.get(e.unit.uid as number);
    if (x !== undefined) x.hp = e.after;
  }
  const boss = [...hp.values()].filter((x) => x.hp > 0).sort((x, y) => y.of - x.of)[0];
  return boss === undefined || tierOf(String(b.case.id)) !== "boss" ? null : { ...boss, held: boss.hp === 1 && boss.of > 1 && b.enemies.some((e) => e.name === boss.name && e.hp === 1) };
}

// Read back from a save, each part checked.
const part = (raw: unknown, key: string): Readonly<Record<string, unknown>> | null => {
  const x = typeof raw === "object" && raw !== null ? (raw as Readonly<Record<string, unknown>>)[key] : null;
  return typeof x === "object" && x !== null ? (x as Readonly<Record<string, unknown>>) : null;
};
export function bestRead(raw: unknown): Best | null {
  const x = part(raw, "best");
  return typeof x?.["deals"] === "number" && typeof x["on"] === "string" ? { deals: x["deals"], on: x["on"], of: typeof x["of"] === "number" ? x["of"] : 0 } : null;
}
export function leftRead(raw: unknown): Left | null {
  const x = part(raw, "left");
  return typeof x?.["name"] === "string" && typeof x["hp"] === "number" && typeof x["of"] === "number" ? { name: x["name"], hp: x["hp"], of: x["of"], held: x["held"] === true, line: typeof x["line"] === "number" ? x["line"] : 0 } : null;
}

/** The blow that took her last health, as a lost step's own log has it: the act it fell in, and what the line said just before it. */
type Blow = { readonly act: string | null; readonly said: string | null; readonly by: Extract<GameEvent, { readonly e: "hp" }>["by"] };
function lastBlow(shown: readonly (GameEvent | Block<GameEvent>)[]): Blow | null {
  let blow: Blow | null = null;
  const walk = (xs: readonly (GameEvent | Block<GameEvent>)[], act: string | null): void => {
    let said: string | null = null;
    for (const x of xs) {
      if (isBlock(x)) walk(x.children, x.block === "enemyAct" ? x.label : act);
      else if (x.e === "mech" && x.by === LINE) said = x.ev;
      else if (x.e === "hp" && x.unit.unit === "player") blow = x.after <= 0 ? { act, said, by: x.by } : null;
    }
  };
  walk(shown, null);
  return blow;
}

/** What took her last health where it was no foe's own act, by what the line said as it fell. */
const BLOWS: Readonly<Record<string, string>> = { [LINE_EV.rode]: "Closing in", [LINE_EV.closedIn]: "Closing in", [LINE_EV.heldLanded]: "Dead Hang", [LINE_EV.wipedOut]: "The pavement" };

type Foes = Extract<SkateObs["screen"], { readonly view: "encounter" }>["enemies"];
/** The biggest of those who stand: he stands for the lot where they close in together. */
const front = (foes: Foes): Foes[number] | undefined => [...foes].filter((e) => e.hp > 0).sort((x, y) => y.maxHp - x.maxHp)[0];
/** The foe of `foes` whose own act a blow fell in. */
const actor = (foes: Foes, blow: Blow | null): Foes[number] | undefined => (blow?.act == null ? undefined : foes.find((e) => game.content.enemies[e.enemy]?.name === blow.act));

/** Who stands over her as a run is lost: whoever's blow took her last health, and where that was nobody's own, the biggest of them. */
export function overHer(step: { readonly before: Pick<SkateObs, "screen">; readonly shown: Committed<Shape>["shown"] }): Foes[number] | null {
  const b = step.before.screen;
  return b.view !== "encounter" ? null : (actor(b.enemies, lastBlow(step.shown)) ?? front(b.enemies) ?? null);
}

/** Where a run stands, and on a lost one what beat it: whoever's blow took her last health. */
export function runSaid(o: SkateObs, end: Committed<Shape> | null): RunSaid {
  const where = `in Act ${o.run.act}`;
  const b = end?.before.screen;
  const blow = end === null ? null : lastBlow(end.shown);
  if (b?.view !== "encounter" || blow === null) return { where, by: null };
  const { enemies, relics } = game.content;
  if (blow.act !== null) {
    const id = actor(b.enemies, blow)?.enemy ?? Object.entries(enemies).find(([, d]) => d.name === blow.act)?.[0];
    return { where, by: { name: blow.act, foe: id === undefined ? null : String(id) } };
  }
  const biggest = front(b.enemies);
  const own = blow.by?.src === "card" ? o.run.deck.find((c) => c.uid === (blow.by as { readonly card: unknown }).card) : undefined;
  const name = own !== undefined ? cardLabel(own) : blow.by?.src === "relic" ? relics[blow.by.relic as keyof typeof relics]?.name : BLOWS[blow.said ?? ""];
  return { where, by: name === undefined ? null : { name, foe: name === BLOWS[LINE_EV.rode] && biggest !== undefined ? String(biggest.enemy) : null } };
}

/** The line she fell with, where it was worth something: one that wins it says so, and a small one is left out. */
export const heldWords = (l: Left): string | null => (l.held || l.line * 4 < l.hp ? null : l.line >= l.hp ? `You were holding ${whole(l.line)}. That wins it.` : `You were holding ${whole(l.line)}.`);

// What a run counts as it is played for its last page (end.tsx): the biggest landing and what stood as she fell (diary.ts),
// since core's last page holds the run and no fight; and what beat her, for the runs this browser remembers.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { Block, Committed } from "../../../packages/shell/src/game.ts";
import { isBlock } from "../../../packages/shell/src/game.ts";
import type { RunSaid } from "../../../packages/shell/src/session/past.ts";
import { game } from "../content/index.ts";
import type { Landing } from "../mechanics/types.ts";
import { LINE, LINE_EV } from "../mechanics/types.ts";
import { cardLanding, madeOf } from "./playback.ts";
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

/** What a landing of No Brakes came to, and the rounds that lay in its line. */
export type Rounds = { readonly n: number; readonly sum: number };
/** Those of the last landing of a step, or null where it went round none. */
export function roundsOf(step: Pick<Step, "key" | "before" | "shown">): Rounds | null {
  const m = /^endTurn:land:(\d+)$/.exec(step.key as string), own = flat(step.shown).flatMap((e) => cardLanding(e)?.landing ?? []).at(-1);
  const l = own ?? (m === null ? undefined : mechOf(step.before)?.line.lands.find((x) => x.foe === Number(m[1]))?.landing);
  return l?.rounds === undefined ? null : { n: l.rounds, sum: madeOf(l) };
}

/** The run's biggest landing, this step's counted in: the line landed as her turn ended, or by a card in the middle of it. */
export function bestOf(step: Step, was: Best | null): Best | null {
  const b = step.before.screen;
  if (b.view !== "encounter") return was;
  const told = (l: Pick<Landing, "deals" | "comes" | "fells">, foe: number): Best => {
    const felled = b.enemies.filter((e) => l.fells.includes(e.uid as number)).sort((x, y) => y.maxHp - x.maxHp)[0];
    const on = felled ?? b.enemies.find((e) => (e.uid as number) === foe);
    return { deals: madeOf(l), on: on?.name ?? "", of: on?.maxHp ?? 0 };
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
  const stood = [...hp.values()].filter((x) => x.hp > 0).sort((x, y) => y.of - x.of)[0];
  // Two of him are one boss (the Two Brothers): what both had left, of what both came with.
  const twice = stood === undefined ? 0 : (game.content.cases[b.case.id]?.enemies.filter((e) => game.content.enemies[e.enemy]?.role === "boss" && game.content.enemies[e.enemy]?.name === stood.name).length ?? 0);
  const boss = stood === undefined || twice < 2 ? stood : { ...stood, hp: [...hp.values()].reduce((n, x) => n + (x.name === stood.name ? Math.max(0, x.hp) : 0), 0), of: stood.of * twice };
  return boss === undefined || tierOf(String(b.case.id)) !== "boss" ? null : { ...boss, held: boss.hp === 1 && boss.of > 1 && b.enemies.some((e) => e.name === boss.name && e.hp === 1) };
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

/** What took her last health where it was no foe's own act, by what the line said as it fell: its name, and the sentence for a run it ended. */
type NoFoe = { readonly name: string; readonly says: string };
/** All of them together, as they close in. */
const CLOSING: NoFoe = { name: "The foes closing in", says: "They closed in." };
const BLOWS: Readonly<Record<string, NoFoe>> = { [LINE_EV.rode]: CLOSING, [LINE_EV.closedIn]: CLOSING, [LINE_EV.heldLanded]: { name: "Dead Hang", says: "What was hanging landed on you." }, [LINE_EV.wipedOut]: { name: "The pavement", says: "You wiped out." } };

type Foes = Extract<SkateObs["screen"], { readonly view: "encounter" }>["enemies"];
/** The biggest of those who stand: he stands for the lot where they close in together. */
const front = (foes: Foes): Foes[number] | undefined => [...foes].filter((e) => e.hp > 0).sort((x, y) => y.maxHp - x.maxHp)[0];
/** The foe of `foes` whose own act a blow fell in. */
const actor = (foes: Foes, blow: Blow | null): Foes[number] | undefined => (blow?.act == null ? undefined : foes.find((e) => game.content.enemies[e.enemy]?.name === blow.act));

/** Who stands over her as a run is lost: whoever's blow took her last health; as they close in the first of them, whose boot it is (beats.tsx); and where it was nobody's, the biggest. */
export function overHer(step: { readonly before: Pick<SkateObs, "screen">; readonly shown: Committed<Shape>["shown"] }): Foes[number] | null {
  const b = step.before.screen;
  if (b.view !== "encounter") return null;
  const blow = lastBlow(step.shown), boot = BLOWS[blow?.said ?? ""] === CLOSING ? b.enemies.find((e) => e.hp > 0) : undefined;
  return actor(b.enemies, blow) ?? boot ?? front(b.enemies) ?? null;
}

/** Where a run stands, its biggest landing, and on a lost one what beat it: whoever's blow took her last health. */
export function runSaid(o: SkateObs, end: Committed<Shape> | null): RunSaid {
  const best = o.diary?.best?.deals ?? 0;
  return { ...endSaid(o, end), ...(best > 0 ? { best } : {}) };
}
function endSaid(o: SkateObs, end: Committed<Shape> | null): Pick<RunSaid, "where" | "by"> {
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
  const name = own !== undefined ? cardLabel(own) : blow.by?.src === "relic" ? relics[blow.by.relic as keyof typeof relics]?.name : undefined;
  if (name !== undefined) return { where, by: { name, foe: null } };
  const nobody = BLOWS[blow.said ?? ""];
  // One who closes in alone has done it himself.
  if (nobody === CLOSING && biggest !== undefined && b.enemies.filter((e) => e.hp > 0).length === 1) return { where, by: { name: biggest.name, foe: String(biggest.enemy) } };
  return { where, by: nobody === undefined ? null : { ...nobody, foe: nobody === CLOSING && biggest !== undefined ? String(biggest.enemy) : null } };
}

/** The foe whose own blow ended a run, by his name, out of what is said to have beaten it (`endSaid`): null where they closed in on her, or where a card, a part or the pavement did it. */
export const whoseBlow = (by: string | null, foe: string | null): string | null => (by !== null && foe !== null && (game.content.enemies as Readonly<Record<string, { readonly name: string } | undefined>>)[foe]?.name === by ? by : null);

/** The line she fell with, where it was worth something: one that wins it says so, and a small one is left out. */
export const heldWords = (l: Left): string | null => (l.held || l.line * 4 < l.hp ? null : l.line >= l.hp ? `You were holding ${whole(l.line)}. That wins it.` : `You were holding ${whole(l.line)}.`);

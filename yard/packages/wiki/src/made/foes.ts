// The foes of a wiki and the fights they stand in: health on both difficulties, their rules, what they do turn by turn
// (turns.ts), what they have their eye on, and what of them waits.

import type { CaseDef, EnemyDef, Game } from "@yard/core";
import { opsIn } from "@yard/core";
import { firstMet } from "../ask.ts";
import { foeHealth, foeRules, healthIn, healthMet, movesOf } from "../behaviour.ts";
import type { Address, Course, FightEntry, FightRow, FoeEntry, TurnSign, Waits } from "../entries.ts";
import { signsIn } from "../entries.ts";
import type { OwnEntries } from "../entries-own.ts";
import { standsIn } from "../entries-own.ts";
import type { WikiOwn } from "../own.ts";
import { placed } from "../own.ts";
import { foeMoves } from "../said.ts";
import { calledIn } from "./called.ts";
import { habitOf } from "./habits.ts";
import type { Marker } from "./mark.ts";
import type { Reader } from "./turns.ts";
import { aloneIn, fightRows, rowsOf } from "./turns.ts";

const KIND = { normal: "plain", elite: "hard", boss: "boss" } as const;

/**
 * Every fight of the pack, with each foe's turns, and after them those it brings only when something happens, by the turns
 * they have on their own. One that somebody stands in whose name is not said yet waits as they do.
 */
export function fightsOf(from: FoesFrom, m: Marker): FightEntry[] {
  const { game, own, read, fightParts, nextLot } = from;
  const c = game.content;
  const waiting = (id: string): boolean => foeWaits(from, c.enemies[id as keyof typeof c.enemies]!)?.unsaid === true;
  const alone = new Map<string, FoeEntry["alone"]>();
  const aloneOf = (def: EnemyDef): FoeEntry["alone"] => {
    if (!alone.has(def.id)) alone.set(def.id, aloneRow(from, def));
    return alone.get(def.id);
  };
  // One that is called in is told from its first move: the turn it would sit out at the start of a fight is no turn of its.
  const moving = (x: Course): Course => (x.turns.length > 1 && x.turns[0]!.name === undefined ? { ...x, turns: x.turns.slice(1) } : x);
  const called = (f: CaseDef, rows: readonly FightRow[]): FightRow[] => calledIn(game, f, new Set(rows.map((r) => r.foe)), new Set(rows.flatMap((r) => (r.when === undefined ? [] : [r.foe]))), nextLot).filter((x) => !waiting(x.foe)).flatMap(({ foe, when, onHard }) => {
    const its = aloneOf(c.enemies[foe]!);
    if (its === undefined) return [];
    const [regular, hard] = [moving(its.regular), its.hard === undefined ? undefined : moving(its.hard)];
    return [{ foe, when: own.when?.(f.id, foe) ?? when, regular: onHard ? (hard ?? regular) : regular, ...(onHard || hard === undefined ? {} : { hard }) }];
  });
  const opens = new Set<string>(c.acts.flatMap((a) => (a.act === 1 ? a.coldOpens : [])));
  /** A foe's health in one fight, where its page says another. */
  const healthOf = (id: string, f: CaseDef): Pick<FightRow, "health"> => {
    const def = c.enemies[id as keyof typeof c.enemies]!, [least, most] = healthMet(game, def, "regular"), shown = healthShown(from, def);
    if (least === most) return {};
    const [regular, hard] = (["regular", "hard"] as const).map((d) => [...new Set(healthIn(game, def, d, f))].join(" to ")) as [string, string];
    return regular === shown.regular && hard === (shown.hard ?? regular) ? {} : { health: { regular, ...(hard === regular ? {} : { hard }) } };
  };
  const withHealth = (f: CaseDef, rows: readonly FightRow[]): FightRow[] => rows.map(({ foe, from, when, ...r }) => ({ foe, ...(from === undefined ? {} : { from }), ...(when === undefined ? {} : { when }), ...healthOf(foe, f), ...(own.foes?.[foe]?.turns === false ? { regular: { turns: [] } } : r) }));
  return Object.values(c.cases).map((f): FightEntry => {
    const [where, event] = [own.where?.[f.id], own.toldIn?.[f.id]];
    const { rows, or } = event === undefined ? fightRows(game, f.id, read) : { rows: f.enemies.map((e): FightRow => ({ foe: e.enemy, regular: { turns: [] } })) };
    const lines = own.fightLines?.(f.id) ?? (fightParts?.(f.id, game) ?? []).flatMap((p) => p.lines);
    const hidden = f.enemies.map((e) => foeWaits(from, c.enemies[e.enemy]!)).find((w) => w?.unsaid === true);
    return {
      id: f.id, name: f.name, act: f.act, kind: opens.has(f.id) ? "first" : KIND[f.tier], ...(where === undefined ? {} : { where }), ...(event === undefined ? {} : { event }), rows: withHealth(f, [...rows, ...(event === undefined ? called(f, [...rows, ...(or ?? []).flat()]) : [])]), ...(or === undefined ? {} : { or: or.map((x) => withHealth(f, x)) }), ...(lines.length === 0 ? {} : { lines: lines.map((x) => m.mark(x, undefined, f.act, rows.map((r): Address => `e:${r.foe}`))) }), ...(hidden !== undefined ? { waits: hidden } : f.act > 1 ? { waits: { act: f.act } } : {}),
    };
  });
}

/**
 * What part a foe plays: a boss or a hard one where the pack calls it that; else a helper, if it only ever comes in later,
 * stands beside a boss alone, or stands in no fight.
 */
function roleOf(def: EnemyDef, stands: readonly FightEntry[]): FoeEntry["role"] {
  if (def.role === "boss") return "boss";
  if (def.role === "elite") return "hard";
  const later = (f: FightEntry): boolean => f.rows.filter((r) => r.foe === def.id).every((r) => (r.from ?? 1) > 1 || r.when !== undefined);
  if (stands.every((f) => f.kind === "boss" || later(f))) return "helper";
  return stands.every((f) => f.kind === "hard") ? "hard" : "plain";
}

/** `unsaid`: foes by id, and entries by address, whose name is not said before they have been met. */
export type FoesFrom = { readonly game: Game; readonly own: OwnEntries; readonly read: Reader; readonly parts?: WikiOwn["enemyParts"]; readonly fightParts?: WikiOwn["caseParts"]; readonly nextLot?: WikiOwn["nextLot"]; readonly health?: WikiOwn["health"]; readonly unsaid: ReadonlySet<string>; readonly comesBack: Readonly<Record<string, readonly string[]>> };

/** What holds a foe back: the act it is first met in, and for one that another comes back as, that it has stood. */
export function foeWaits({ game, unsaid, comesBack }: Pick<FoesFrom, "game" | "unsaid" | "comesBack">, def: EnemyDef): Waits | undefined {
  const act = firstMet(def);
  const opens = Object.values(game.content.cases).some((c) => c.enemies.some((e) => e.enemy === def.id));
  const meant = unsaid.has(def.id);
  const back = meant || (!opens && Object.values(comesBack).some((ids) => ids.includes(def.id)));
  const hidden = unsaid.has(`e:${def.id}`) || back;
  if (act <= 1 && !hidden) return undefined;
  return { ...(act > 1 ? { act } : {}), ...(back ? { met: [def.id] } : {}), ...(hidden ? { unsaid: true } : {}) };
}

/** What its page says of its health: a game's own word for it, or the numbers of its fights. */
function healthShown(from: FoesFrom, def: EnemyDef): { readonly regular: string; readonly hard: string | null } {
  const own = from.health?.(def.id, null) ?? null;
  return own === null ? foeHealth(from.game, def) : { regular: own, hard: null };
}

/** What a foe no fight sends does turn by turn, in the fight it comes into or on its own; no turn of one whose book says that none is known beforehand (entries-own.ts `comesInto`, `turns`). */
function aloneRow({ game, own, read }: FoesFrom, def: EnemyDef): FoeEntry["alone"] {
  const { turns, comesInto } = own.foes?.[def.id] ?? {};
  if (turns === false) return { regular: { turns: [] } };
  const at = comesInto === undefined ? aloneIn(game, def.id, firstMet(def)) : { game, caseId: comesInto.fight };
  const row = rowsOf(at.game, at.caseId, read, undefined, comesInto).find((r) => r.foe === def.id);
  return row === undefined ? undefined : { regular: row.regular, ...(row.hard === undefined ? {} : { hard: row.hard }) };
}

/** What a move of numbers hits for, all its hits together; what a game's own words do has no number here. */
const hitsFor = (a: EnemyDef["pattern"]["actions"][number]): number =>
  opsIn(a.effect).reduce((n, o) => (o.op === "attack" && typeof o.amount === "number" ? n + o.amount * (typeof o.times === "number" ? o.times : 1) : n), 0);

/** The traits so many foes share that they tell none from another. */
function shared(game: Game): ReadonlySet<string> {
  const all = Object.values(game.content.enemies);
  const n = new Map<string, number>();
  for (const t of all.flatMap((d) => d.traits ?? [])) n.set(t.id, (n.get(t.id) ?? 0) + 1);
  return new Set([...n].filter(([, k]) => k > all.length / 5).map(([id]) => id));
}

const whole = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}${/[.!?]["”]?$/.test(s) ? "" : "."}`;
/**
 * What makes a foe another than the rest, where nobody wrote it: the first of its traits that is its own, else what its
 * moves come to (habits.ts), else what it does as something happens, else the hardest of its moves.
 */
function ruleBy(game: Game, def: EnemyDef, common: ReadonlySet<string>, lines: readonly string[], tells: (line: string) => boolean): string {
  const own = (def.traits ?? []).find((t) => !common.has(t.id) && !tells(t.says));
  if (own !== undefined) return whole(own.says);
  const habit = habitOf(game, def);
  if (habit !== null) return habit;
  if (lines[0] !== undefined && def.traits === undefined) return lines[0];
  const hardest = [...movesOf(def.pattern)].sort((a, b) => hitsFor(b) - hitsFor(a))[0]!;
  const does = foeMoves(game, def).find((m) => m.name === hardest.name)?.text ?? hardest.name;
  return does === hardest.name ? `One of its moves is ${hardest.name}.` : `Its hardest move is ${hardest.name}: ${does}`;
}

export function foesOf(from: FoesFrom, fights: readonly FightEntry[], m: Marker): FoeEntry[] {
  const { game, own } = from;
  const common = shared(game);
  const unsaid = Object.values(game.content.enemies).filter((d) => foeWaits(from, d)?.unsaid === true);
  return Object.values(game.content.enemies).filter((d) => standsIn(own, `e:${d.id}`)).map((def): FoeEntry => {
    const to = `e:${def.id}` as Address;
    const said = own.foes?.[def.id] ?? {};
    const act = firstMet(def);
    const waits = foeWaits(from, def);
    const health = healthShown(from, def);
    const stands = fights.filter((f) => f.rows.some((r) => r.foe === def.id));
    const alone = stands.length > 0 ? undefined : aloneRow(from, def);
    // What stands at the head of its page is its book's; the rest are its rules.
    const parts = placed(from.parts?.(def.id) ?? []);
    const all = [...[...parts.moves, ...parts.after].flatMap((p) => p.lines), ...foeRules(game, def)];
    const told = [...parts.first.flatMap((p) => p.lines), ...all.filter((x) => own.lineIs?.(x, def.id) === "told")];
    const lines = all.filter((x) => own.lineIs?.(x, def.id) === undefined);
    // A line that names somebody whose name is not said yet stands behind a press of its own.
    const tells = (line: string): boolean => own.later?.(line, def.id) === true || (waits?.unsaid !== true && unsaid.some((d) => line.includes(d.name.replace(/^The /, ""))));
    const later = lines.filter(tells);
    const exact = lines.filter((x) => !later.includes(x));
    const rows = stands.flatMap((f) => [f.rows, ...(f.or ?? [])].flat()).filter((r) => r.foe === def.id);
    const signs: TurnSign[] = [...rows, ...(alone === undefined ? [] : [alone])].flatMap((r) => signsIn(r.regular));
    const aims = [...new Set([...(said.aims ?? []), ...signs.flatMap((s) => own.aimOf?.(s) ?? [])])];
    const words = m.words(...exact);
    return {
      id: def.id, name: def.name, ...(waits === undefined ? {} : { waits }), ...(said.asks === undefined ? {} : { asks: said.asks }), ...(said.looks === undefined ? {} : { looks: said.looks }),
      act, role: roleOf(def, stands),
      health: { regular: health.regular, ...(health.hard === null ? {} : { hard: health.hard }) }, rule: said.rule ?? ruleBy(game, def, common, exact, tells), ...(said.hint === undefined ? {} : { hint: said.hint }), ...(aims.length === 0 ? {} : { aims }),
      ...(told.length === 0 ? {} : { told: told.map((x) => m.mark(x, to, act)) }), ...(said.from === undefined ? {} : { from: said.from }),
      ...(exact.length === 0 ? {} : { exact: exact.map((x) => m.mark(x, to, act)) }), ...(later.length === 0 ? {} : { later: later.map((x) => m.mark(x, to)) }), fights: stands.map((f) => f.id), ...(alone === undefined ? {} : { alone }), ...(words.length === 0 ? {} : { words }),
    };
  });
}

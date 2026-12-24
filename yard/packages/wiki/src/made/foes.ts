// The foes of a wiki and the fights they stand in: health on both difficulties, their rules, what they do turn by turn
// (turns.ts), what they have their eye on, and what of them waits.

import type { CaseDef, EnemyDef, Game } from "@yard/core";
import { opsIn } from "@yard/core";
import { firstMet } from "../ask.ts";
import { foeHealth, foeRules, healthIn, healthMet, movesOf } from "../behaviour.ts";
import type { Address, FightEntry, FightRow, FoeEntry, TurnSign, Waits } from "../entries.ts";
import { signsIn } from "../entries.ts";
import type { OwnEntries } from "../entries-own.ts";
import type { WikiOwn } from "../own.ts";
import { placed } from "../own.ts";
import { foeMoves } from "../said.ts";
import type { Marker } from "./mark.ts";
import type { Reader } from "./turns.ts";
import { aloneIn, fightRows, rowsOf } from "./turns.ts";

const KIND = { normal: "plain", elite: "hard", boss: "boss" } as const;

/** Every fight of the pack, with each foe's turns. One that somebody stands in whose name is not said yet waits as they do. */
export function fightsOf({ game, own, read, fightParts, ...held }: FoesFrom, m: Marker): FightEntry[] {
  const c = game.content;
  const opens = new Set<string>(c.acts.flatMap((a) => (a.act === 1 ? a.coldOpens : [])));
  /** A foe's health in one fight, for one that has another in the next. */
  const healthOf = (id: string, f: CaseDef): Pick<FightRow, "health"> => {
    const def = c.enemies[id as keyof typeof c.enemies]!, [least, most] = healthMet(game, def, "regular");
    if (least === most) return {};
    const [regular, hard] = (["regular", "hard"] as const).map((d) => [...new Set(healthIn(game, def, d, f))].join(" to ")) as [string, string];
    return { health: { regular, ...(hard === regular ? {} : { hard }) } };
  };
  const withHealth = (f: CaseDef, rows: readonly FightRow[]): FightRow[] => rows.map(({ foe, from, ...r }) => ({ foe, ...(from === undefined ? {} : { from }), ...healthOf(foe, f), ...r }));
  return Object.values(c.cases).map((f): FightEntry => {
    const { rows, or } = fightRows(game, f.id, read);
    const [where, event] = [own.where?.[f.id], own.toldIn?.[f.id]];
    const lines = own.fightLines?.(f.id) ?? (fightParts?.(f.id, game) ?? []).flatMap((p) => p.lines);
    const hidden = f.enemies.map((e) => foeWaits({ game, ...held }, c.enemies[e.enemy]!)).find((w) => w?.unsaid === true);
    const turns = event === undefined ? { rows: withHealth(f, rows), ...(or === undefined ? {} : { or: or.map((x) => withHealth(f, x)) }) } : { event, rows: rows.map(({ foe, from }) => ({ foe, ...(from === undefined ? {} : { from }), regular: { turns: [] } })) };
    return {
      id: f.id, name: f.name, act: f.act, kind: opens.has(f.id) ? "first" : KIND[f.tier], ...(where === undefined ? {} : { where }), ...turns, ...(lines.length === 0 ? {} : { lines: lines.map((x) => m.mark(x, undefined, f.act)) }), ...(hidden !== undefined ? { waits: hidden } : f.act > 1 ? { waits: { act: f.act } } : {}),
    };
  });
}

/** What part a foe plays: one that only ever comes in later, or stands in no fight, is a helper, unless the pack itself calls it a boss. */
function roleOf(def: EnemyDef, stands: readonly FightEntry[]): FoeEntry["role"] {
  if (stands.length === 0) return def.role === "boss" ? "boss" : "helper";
  if (stands.every((f) => f.rows.filter((r) => r.foe === def.id).every((r) => (r.from ?? 1) > 1))) return "helper";
  if (stands.some((f) => f.kind === "boss")) return "boss";
  return stands.every((f) => f.kind === "hard") ? "hard" : "plain";
}

/** `unsaid`: foes by id, and entries by address, whose name is not said before they have been met. */
export type FoesFrom = { readonly game: Game; readonly own: OwnEntries; readonly read: Reader; readonly parts?: WikiOwn["enemyParts"]; readonly fightParts?: WikiOwn["caseParts"]; readonly health?: WikiOwn["health"]; readonly unsaid: ReadonlySet<string>; readonly comesBack: Readonly<Record<string, readonly string[]>> };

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

/** What a foe no fight sends does turn by turn, on its own; nothing for one that never shows a sign, whose rules say what it does. */
function aloneRow({ game, read }: FoesFrom, def: EnemyDef): FoeEntry["alone"] {
  const at = aloneIn(game, def.id, firstMet(def));
  const row = rowsOf(at.game, at.caseId, read).find((r) => r.foe === def.id);
  return row === undefined || signsIn(row.regular).length === 0 ? undefined : { regular: row.regular, ...(row.hard === undefined ? {} : { hard: row.hard }) };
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
 * What makes a foe another than the rest, where nobody wrote it: the first of its traits that is its own, else what it
 * does as something happens, else the hardest of its moves.
 */
function ruleBy(game: Game, def: EnemyDef, common: ReadonlySet<string>, lines: readonly string[], tells: (line: string) => boolean): string {
  const own = (def.traits ?? []).find((t) => !common.has(t.id) && !tells(t.says));
  if (own !== undefined) return whole(own.says);
  if (lines[0] !== undefined && def.traits === undefined) return lines[0];
  const hardest = [...movesOf(def.pattern)].sort((a, b) => hitsFor(b) - hitsFor(a))[0]!;
  const does = foeMoves(game, def).find((m) => m.name === hardest.name)?.text;
  return does === undefined ? "" : `Its hardest move is ${hardest.name}: ${does}`;
}

export function foesOf(from: FoesFrom, fights: readonly FightEntry[], m: Marker): FoeEntry[] {
  const { game, own } = from;
  const common = shared(game);
  const unsaid = Object.values(game.content.enemies).filter((d) => foeWaits(from, d)?.unsaid === true);
  return Object.values(game.content.enemies).filter((d) => own.without?.[`e:${d.id}` as Address] === undefined).map((def): FoeEntry => {
    const to = `e:${def.id}` as Address;
    const said = own.foes?.[def.id] ?? {};
    const act = firstMet(def);
    const waits = foeWaits(from, def);
    const sized = from.health?.(def.id, null) ?? null;
    const health = sized === null ? foeHealth(game, def) : { regular: sized, hard: null };
    const stands = fights.filter((f) => f.rows.some((r) => r.foe === def.id));
    const alone = stands.length > 0 ? undefined : aloneRow(from, def);
    // What stands at the head of its page is its book's; the rest are its rules.
    const parts = placed(from.parts?.(def.id) ?? []);
    const told = parts.first.flatMap((p) => p.lines);
    const lines = [...[...parts.moves, ...parts.after].flatMap((p) => p.lines), ...foeRules(game, def)];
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
      ...(told.length === 0 ? {} : { told: told.map((x) => m.mark(x, to, act)) }),
      ...(exact.length === 0 ? {} : { exact: exact.map((x) => m.mark(x, to, act)) }), ...(later.length === 0 ? {} : { later: later.map((x) => m.mark(x, to)) }), fights: stands.map((f) => f.id), ...(alone === undefined ? {} : { alone }), ...(words.length === 0 ? {} : { words }),
    };
  });
}

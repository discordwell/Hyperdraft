// The foes of a wiki and the fights they stand in: health on both difficulties, their rules, what they do turn by turn
// (turns.ts), what they have their eye on, and what of them waits.

import type { EnemyDef, Game } from "@yard/core";
import { firstMet } from "../ask.ts";
import { foeHealth, foeRules } from "../behaviour.ts";
import type { Address, FightEntry, FoeEntry, TurnSign, Waits } from "../entries.ts";
import type { OwnEntries } from "../entries-own.ts";
import type { WikiOwn } from "../own.ts";
import type { Marker } from "./mark.ts";
import type { Reader } from "./turns.ts";
import { aloneIn, rowsOf } from "./turns.ts";

const KIND = { normal: "plain", elite: "hard", boss: "boss" } as const;

/** Every fight of the pack, with each foe's turns. */
export function fightsOf(game: Game, own: OwnEntries, read: Reader): FightEntry[] {
  const c = game.content;
  const opens = new Set<string>(c.acts.flatMap((a) => (a.act === 1 ? a.coldOpens : [])));
  return Object.values(c.cases).map((f): FightEntry => {
    const [where, event] = [own.where?.[f.id], own.toldIn?.[f.id]];
    const rows = rowsOf(game, f.id, read);
    return {
      id: f.id, name: f.name, act: f.act, kind: opens.has(f.id) ? "first" : KIND[f.tier], ...(where === undefined ? {} : { where }), ...(event === undefined ? { rows } : { event, rows: rows.map(({ foe, from }) => ({ foe, ...(from === undefined ? {} : { from }), regular: { turns: [] } })) }), ...(f.act > 1 ? { waits: { act: f.act } } : {}),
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

export type FoesFrom = { readonly game: Game; readonly own: OwnEntries; readonly read: Reader; readonly parts?: WikiOwn["enemyParts"]; readonly health?: WikiOwn["health"]; readonly unsaid: ReadonlySet<string>; readonly comesBack: Readonly<Record<string, readonly string[]>> };

/** What holds a foe back: the act it is first met in, and for one that another comes back as, that it has stood. */
export function foeWaits({ game, unsaid, comesBack }: Pick<FoesFrom, "game" | "unsaid" | "comesBack">, def: EnemyDef): Waits | undefined {
  const act = firstMet(def);
  const opens = Object.values(game.content.cases).some((c) => c.enemies.some((e) => e.enemy === def.id));
  const back = !opens && Object.values(comesBack).some((ids) => ids.includes(def.id));
  const hidden = unsaid.has(`e:${def.id}`) || back;
  if (act <= 1 && !hidden) return undefined;
  return { ...(act > 1 ? { act } : {}), ...(back ? { met: [def.id] } : {}), ...(hidden ? { unsaid: true } : {}) };
}

/** What a foe no fight sends does turn by turn, on its own; nothing for one that never shows a sign, whose rules say what it does. */
function aloneRow({ game, read }: FoesFrom, def: EnemyDef): FoeEntry["alone"] {
  const at = aloneIn(game, def.id, firstMet(def));
  const row = rowsOf(at.game, at.caseId, read).find((r) => r.foe === def.id);
  return row === undefined || !row.regular.turns.some((t) => t.signs.length > 0) ? undefined : { regular: row.regular, ...(row.hard === undefined ? {} : { hard: row.hard }) };
}

export function foesOf(from: FoesFrom, fights: readonly FightEntry[], m: Marker): FoeEntry[] {
  const { game, own } = from;
  return Object.values(game.content.enemies).filter((d) => own.without?.[`e:${d.id}` as Address] === undefined).map((def): FoeEntry => {
    const to = `e:${def.id}` as Address;
    const said = own.foes?.[def.id] ?? {};
    const act = firstMet(def);
    const waits = foeWaits(from, def);
    const sized = from.health?.(def.id, null) ?? null;
    const health = sized === null ? foeHealth(game, def) : { regular: sized, hard: null };
    const stands = fights.filter((f) => f.rows.some((r) => r.foe === def.id));
    const alone = stands.length > 0 ? undefined : aloneRow(from, def);
    const lines = [...(from.parts?.(def.id) ?? []).flatMap((p) => p.lines), ...foeRules(game, def)];
    const later = lines.filter((x) => own.later?.(x, def.id) === true);
    const exact = lines.filter((x) => !later.includes(x));
    const signs: TurnSign[] = stands.flatMap((f) => f.rows.filter((r) => r.foe === def.id).flatMap((r) => r.regular.turns.flatMap((t) => t.signs))).concat((alone?.regular.turns ?? []).flatMap((t) => t.signs));
    const aims = [...new Set([...(said.aims ?? []), ...signs.flatMap((s) => own.aimOf?.(s) ?? [])])];
    const words = m.words(...exact);
    return {
      id: def.id, name: def.name, ...(waits === undefined ? {} : { waits }), ...(said.asks === undefined ? {} : { asks: said.asks }), ...(said.looks === undefined ? {} : { looks: said.looks }),
      act, role: roleOf(def, stands),
      health: { regular: health.regular, ...(health.hard === null ? {} : { hard: health.hard }) }, rule: said.rule ?? lines[0] ?? "", ...(said.hint === undefined ? {} : { hint: said.hint }), ...(aims.length === 0 ? {} : { aims }),
      ...(exact.length === 0 ? {} : { exact: exact.map((x) => m.mark(x, to, act)) }), ...(later.length === 0 ? {} : { later: later.map((x) => m.mark(x, to)) }), fights: stands.map((f) => f.id), ...(alone === undefined ? {} : { alone }), ...(words.length === 0 ? {} : { words }),
    };
  });
}

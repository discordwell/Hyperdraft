// What a foe is like that nobody wrote a sentence for: read from its moves, said without its name, since "it" is no word
// for a man and the pack does not say who is one.

import type { EnemyDef, Game, Op } from "@yard/core";
import { andList, article, opsIn, statusTableOf } from "@yard/core";
import { movesOf } from "../behaviour.ts";

type Move = EnemyDef["pattern"]["actions"][number];
const ops = (a: Move): readonly Op[] => opsIn(a.effect);
const strikes = (a: Move): boolean => ops(a).some((o) => o.op === "attack");
const covers = (a: Move): boolean => ops(a).some((o) => o.op === "gainBlock" && o.target.sel === "self");

/** The clauses that hold of a foe, what tells it most from another first. A move of a game's own mechanic says nothing here. */
function clausesOf(game: Game, def: EnemyDef): string[] {
  const { cards, enemies } = game.content, moves = movesOf(def.pattern), all = moves.flatMap(ops);
  const name = (id: string): string => statusTableOf(game).find((s) => s.id === id)?.name ?? id;
  const calls = [...new Set(all.flatMap((o) => (o.op === "summon" ? [enemies[o.enemy]!.name] : [])))];
  const junk = [...new Set(all.flatMap((o) => (o.op === "addJunk" ? [cards[o.card]!.name] : [])))];
  const onYou = [...new Set(all.flatMap((o) => (o.op === "applyStatus" && o.target.sel === "player" ? [name(o.status)] : [])))];
  const onAll = [...new Set(all.flatMap((o) => (o.op === "applyStatus" && o.target.sel === "allEnemies" ? [name(o.status)] : [])))];
  const onSelf = [...new Set(all.flatMap((o) => (o.op === "applyStatus" && o.target.sel === "self" ? [o.status] : [])))];
  const grows = moves.some((a) => strikes(a) && ops(a).some((o) => o.op === "applyStatus" && o.target.sel === "self" && onSelf.includes(o.status) && statusTableOf(game).find((s) => s.id === o.status)?.behaviour === "hitBonus"));
  const own = [
    ...(calls.length === 0 ? [] : [`calls in ${andList(calls.map((n) => (/^The /.test(n) ? n : article(n))))}`]),
    ...(junk.length === 0 ? [] : [`puts ${andList(junk.map(article))} among your cards`]),
    ...(onAll.length === 0 ? [] : [`gives everybody on that side ${andList(onAll)}`]),
    ...(all.some((o) => o.op === "gainBlock" && o.target.sel === "allEnemies") ? ["gives the whole side Block"] : []),
    ...(onYou.length === 0 ? [] : [`leaves you ${andList(onYou)}`]),
  ];
  if (!moves.some(strikes)) return own.length === 0 ? [] : ["never hits you", ...own];
  const always = moves.every(strikes), hides = moves.some(covers);
  return [
    ...own,
    ...(grows ? ["hits harder with every blow"] : onSelf.length > 0 && !hides && own.length === 0 ? [`gains ${andList(onSelf.map(name))} between blows`] : []),
    ...(always && !hides ? ["hits you every turn and never takes cover"] : hides && own.length < 2 ? ["takes cover between blows"] : []),
  ];
}

/** At most two of them as one sentence; null for a foe whose moves say nothing in core's own words. */
export function habitOf(game: Game, def: EnemyDef): string | null {
  const [one, two] = clausesOf(game, def);
  if (one === undefined) return null;
  const said = two === undefined ? one : `${one}, ${one === "never hits you" ? "but" : "and"} ${two}`;
  return `${said.charAt(0).toUpperCase()}${said.slice(1)}.`;
}

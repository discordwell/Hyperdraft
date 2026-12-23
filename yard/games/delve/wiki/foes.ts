// What a player plans a run from about the foes: who stands in each fight and their health, the foes whose own rule
// speaks of what his deck is made of, and the night things of each act. All of it is read from the pack and from the
// foes' own rules (mechanics/course/foes/), so none of it can fall behind them.

import type { CaseDef, EnemyDef, EnemyId } from "../../../packages/core/src/index.ts";
import { enemyMaxHp } from "../../../packages/core/src/index.ts";
import type { OwnPart } from "../../../packages/wiki/src/own.ts";
import { game } from "../content/index.ts";
import { KIT, KIT_DOES, KIT_FLAGS, pieceOf } from "../content/kit.ts";
import { caseData, isNight } from "../mechanics/course/data.ts";
import { ruleOf } from "../mechanics/course/foes/index.ts";

const FOES: readonly EnemyDef[] = Object.values(game.content.enemies);
const LAST = game.content.acts.at(-1)!.act;
const DIFFICULTIES = ["regular", "hard"] as const;
/** The first act a foe stands in: the act its page is of, and shut with where that is the last. */
const firstAct = (e: EnemyDef): number => Math.min(...e.acts);

// ---- who stands in a fight ---------------------------------------------------------------------------------------------

/** Some foes in a line, each kind once: "Starving Wolf ×2 (16 each)", "Crawler (33, on Hard 65)". */
function standing(foes: readonly EnemyId[], fight: CaseDef): string {
  return [...new Set(foes)].map((id) => {
    const foe = FOES.find((e) => e.id === id)!, n = foes.filter((x) => x === id).length;
    const [regular, hard] = DIFFICULTIES.map((difficulty) => enemyMaxHp(game, { difficulty, day: 1 }, foe, fight));
    return `${foe.name}${n === 1 ? "" : ` ×${n}`} (${regular}${n === 1 ? "" : " each"}${regular === hard ? "" : `, on Hard ${hard}`})`;
  }).join(", ");
}

/** A keeper's thing, as the fight that gives it says it; what it does to the last boss is said in his own act alone. */
const given = (fight: CaseDef): string[] =>
  fight.onClose.flatMap((op) => {
    const piece = op.op === "setFlag" ? pieceOf(op.flag) : null;
    if (piece === null) return [];
    const name = KIT_FLAGS.find((f) => f.id === KIT[piece])!.name!;
    return [`Won, it gives ${name.replace(/^The /, "the ")}.${fight.act === LAST ? ` ${KIT_DOES[piece]}` : ""}`];
  });

const KINDS = { normal: "", elite: " (hard fight)", boss: " (boss)" } as const;

/** Every fight of an act by name, the hard fights and the boss last, each with its foes, their health, and the keeper's thing it gives. */
export function fightsOf(act: number): { readonly name: string; readonly lines: readonly string[] }[] {
  const order = Object.keys(KINDS);
  return Object.values(game.content.cases)
    .filter((c) => c.act === act)
    .sort((a, b) => order.indexOf(a.tier) - order.indexOf(b.tier) || (a.name < b.name ? -1 : 1))
    .map((c) => {
      const waves = c.waves.map((w) => ` ${w.turn === null ? "Once the room is clear" : `On turn ${w.turn}, or once the room is clear`}: ${standing(w.enemies.map((s) => s.enemy), c)}.`);
      return { name: `${c.name}${KINDS[c.tier]}`, lines: [`${standing(c.enemies.map((s) => s.enemy), c)}.${waves.join("")}`, ...given(c)] };
    });
}

/** What a kind of foe asks in one fight in place of its own question (`mech.course.asks`), by the fight's name, for its page. */
export const roomsOf = (enemy: EnemyId): OwnPart[] =>
  Object.values(game.content.cases).flatMap((c) => {
    const as = caseData(game, c.id)?.asks?.[enemy.replace(/^delve_/, "")];
    return as === undefined ? [] : [{ title: `In ${c.name}`, lines: ruleOf(as) }];
  });

// ---- the foes whose own rule names a thing -----------------------------------------------------------------------------

/** What a deck is made of, as a foe's rule names it. "The dark" of the noise's rule is no light's. */
const NAMED = { cracks: /\bCracks\b/, light: /\b(?:lights?|lit|lamplight)\b/, wall: /\bwalls?\b/, ore: /\bore\b/ } as const;
type Named = keyof typeof NAMED;

export const foesNaming = (thing: Named, act: (first: number) => boolean): readonly string[] => [
  ...new Set(FOES.filter((e) => act(firstAct(e)) && [...ruleOf(e.id), ...roomsOf(e.id).flatMap((r) => r.lines)].some((line) => NAMED[thing].test(line))).map((e) => e.name)),
];
export const inLastAct = (first: number): boolean => first === LAST;

/** The line of a word's glossary entry: the foes whose own rule names it, and how many more the last act holds, whose names the plan of a run keeps behind its press. */
export function namedLine(thing: Named, said: string): string[] {
  const open = foesNaming(thing, (act) => !inLastAct(act)), shut = foesNaming(thing, inLastAct).length;
  return open.length === 0 ? [] : [`Foes whose own rule names ${said}: ${open.join(", ")}${shut === 0 ? "" : `, and ${shut} more in Act ${LAST}`}. Each one's page says how.`];
}

/** The night things first met in an act, by name. */
export const nightThings = (act: number): readonly string[] => FOES.filter((e) => firstAct(e) === act && isNight(game, e.id)).map((e) => e.name);

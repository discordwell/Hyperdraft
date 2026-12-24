// What a player plans a run from about the foes beside who stands in each fight and their health, which the kit reads
// from the pack: what a keeper's fight gives, the foes whose own rule speaks of what his deck is made of, and the night
// things of each act. All of it is read from the pack and from the foes' own rules (mechanics/course/foes/), so none of
// it can fall behind them.

import type { CaseDef, EnemyDef, EnemyId } from "../../../packages/core/src/index.ts";
import type { KingsWay } from "../content/act3/ways.ts";
import { KING_COMES } from "../content/act3/ways.ts";
import { game } from "../content/index.ts";
import type { Piece } from "../content/kit.ts";
import { KIT, KIT_DOES, KIT_FLAGS, pieceOf } from "../content/kit.ts";
import { caseData, isNight } from "../mechanics/course/data.ts";
import { ruleOf } from "../mechanics/course/foes/index.ts";

const FOES: readonly EnemyDef[] = Object.values(game.content.enemies);
const LAST = game.content.acts.at(-1)!.act;
/** The first act a foe stands in: the act its page is of, and shut with where that is the last. */
const firstAct = (e: EnemyDef): number => Math.min(...e.acts);

// ---- what a fight gives ------------------------------------------------------------------------------------------------

const HE_COMES: Readonly<Record<KingsWay, string>> = { men: "behind his men", house: "in his house", gold: "in gold" };
/** What a thing does to The King, by the ways he comes (2026-12-24): the wiki is read beside any run, so it says all three, those it does the same in together. */
const doesTo = (piece: Piece): string[] =>
  [...new Set(Object.values(KIT_DOES[piece]))].map((does) => `Against the King ${KING_COMES.filter((k) => KIT_DOES[piece][k.way] === does).map((k) => HE_COMES[k.way]).join(" and ")}: ${does}`);

/** A keeper's thing, as the fight that gives it says it; what it does to the last boss is said in his own act alone. */
const given = (fight: CaseDef): string[] =>
  fight.onClose.flatMap((op) => {
    const piece = op.op === "setFlag" ? pieceOf(op.flag) : null;
    if (piece === null) return [];
    const name = KIT_FLAGS.find((f) => f.id === KIT[piece])!.name!;
    return [`Won, it gives ${name.replace(/^The /, "the ")}.`, ...(fight.act === LAST ? doesTo(piece) : [])];
  });

/** The fights that give a keeper's thing, each by its id with what the plan of a run says of it after its foes. */
export const KEEPERS: Readonly<Record<string, readonly string[]>> = Object.fromEntries(Object.values(game.content.cases).flatMap((c) => (given(c).length === 0 ? [] : [[c.id, given(c)]])));

/** What a kind of foe asks in one fight in place of its own question (`mech.course.asks`), by the fight's name, for its page. */
export const roomsOf = (enemy: EnemyId): { readonly title: string; readonly lines: readonly string[] }[] =>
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

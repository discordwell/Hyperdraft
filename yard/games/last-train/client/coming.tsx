// What a foe does after the move over its head, on the card a pointer opens on it: each move by the signs it will stand over
// it by, in their order, and round again. By their names alone (until 2026-12-24) nobody knew what any of them did.
// 2026-12-24, asked for: "A sign and a number each, as over his head". The number is the one that will stand there then, with
// the Strength the foes' own moves have brought it by that turn (core's `movesToCome`), written as it is there. On a card that
// is held each sign opens its own words, as it does over his head.

import type { ReactNode } from "react";
import { useContext } from "react";
import type { EnemyId, EnemyView, MoveToCome, MovesToCome } from "../../../packages/core/src/index.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { ExplainContext } from "../../../packages/shell/src/ui/explain.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { Glyph, useGlyphTitle } from "../../../packages/shell/src/ui/Glyph.tsx";
import { InWord } from "../../../packages/shell/src/ui/Words.tsx";
import { chipNumber } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { thingPageNamed } from "../../../packages/shell/src/wiki/pages.ts";
import { game } from "../content/index.ts";
import { foeDataOf } from "../mechanics/train/data.ts";
import { keptLine } from "../mechanics/train/foe-words/moon.ts";
import { glyphs } from "./glyphs.tsx";
import { FOR_EACH } from "./foe-signs.ts";
import { NOW, holdsFor, intentOf, sameEachTurn, strengthOf } from "./table.tsx";

/** `says`: its words over the foe's head, or by how much for each of what it counts: how many there will be by then nobody knows. */
type Sign = { readonly glyph: string; readonly n: string; readonly says: string };
/** A foe's order as its card shows it: the moves that come once more, and the round after them. */
type Order = { readonly once: readonly (readonly Sign[])[]; readonly round: readonly (readonly Sign[])[] };

/**
 * A move's signs with their numbers: the ones that stand over the foe when its turn comes (table.tsx `intentOf`). A hit that
 * counts something as it lands says how much for each, as the foe's page in the wiki does, and the Strength it adds to the
 * whole: how many there will be by then nobody knows. So does one that drinks the bottles left, and each hit of the Devil's in
 * the moon, by the cards she keeps.
 */
function signsOf(kind: string, move: MoveToCome, hard: boolean): readonly Sign[] {
  const does = game.content.enemies[kind as keyof typeof game.content.enemies]?.pattern.actions.find((a) => a.id === move.action);
  const effect = (hard ? does?.hardEffect : undefined) ?? does?.effect ?? [];
  const words = effect.flatMap((op) => (op.op === "mech" ? [op] : []));
  const hits = effect.flatMap((op) => (op.op === "attack" && typeof op.amount === "number" ? [op.amount] : []));
  const kept = foeDataOf(game, kind as EnemyId, hard ? "hard" : "regular")?.moon?.kept;
  const chips = intentOf(move, false, null, holdsFor(kind))!.chips;
  const strength = strengthOf({ statuses: move.has });
  // The parts and their chips stand in one order, one for one: a move that draws more for a part (a bet, a town's work) is its foe's only one, and is told in words.
  return move.parts.map((p, i): Sign => {
    const { glyph } = chips[i]!;
    const says = chips[i]!.tip.replace(NOW, "");
    const word = p.part === "mech" || (p.part === "hit" && p.text !== undefined) ? words.shift() : undefined;
    const each = word === undefined ? undefined : FOR_EACH[word.ev];
    if (each !== undefined && typeof word!.n === "number") return { glyph, says: word!.ev === "drinks" ? `${move.name}: drinks the bottles you leave, for ${word!.n} Strength each.` : says, n: `${word!.n}${each}${strength > 0 && p.part === "hit" ? ` + ${strength}` : ""}` };
    if (kept !== undefined && p.part === "hit") {
      const own = hits.shift()! + strength;
      return { glyph, says: `${says.replace(/\d+ damage/, `${own} damage`)}\n${keptLine(kept)}`, n: `${own} + ${kept} a card` };
    }
    return { glyph, says, n: chipNumber(chips[i]!) };
  });
}

/** The order as signs, or null where the foe's card says it in words (table.tsx `enemyPlate`). */
export function orderOf(e: EnemyView, c: MovesToCome | undefined, hard: boolean): Order | null {
  if (c === undefined || sameEachTurn(c)) return null;
  const signs = (m: MoveToCome): readonly Sign[] => signsOf(String(e.enemy), m, hard);
  return { once: c.once.map(signs), round: c.round.map(signs) };
}

/** Each move by its signs' names, for whoever cannot see them. */
function inWords(o: Order): string {
  const said = (m: readonly Sign[]): string => m.map((s) => `${glyphs[s.glyph as keyof typeof glyphs]?.title ?? s.glyph} ${s.n}`.trim()).join(", ");
  return `Next: ${[...o.once, ...o.round].map(said).join(". Then ")}. Then round again${o.once.length === 0 ? "" : ` from ${said(o.round[0]!)}`}.`;
}

/** The arrow every number to come stands behind (packages/shell/src/ui/plate/PlateParts.tsx `HpAfter`). */
const Then = () => (
  <svg width={8} height={12} viewBox="0 0 9 13" aria-hidden="true" style={{ flex: "none", opacity: 0.8 }}>
    <path d="M1 1L8 6.5L1 12Z" fill="currentColor" />
  </svg>
);
/** Round again: an arrow that comes back to where it set out. */
const Again = (props: { readonly px: number }) => (
  <svg data-round-again="" width={props.px} height={props.px} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none", opacity: 0.8 }}>
    <path d="M19.5 12a7.5 7.5 0 1 1-2.6-5.7" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" />
    <path d="M19.8 2.2v6.6h-6.6Z" fill="currentColor" />
  </svg>
);

/**
 * A sign and its number. On a held card it goes on in to its own words, as a word there does (shell `InWord`). Regression (a
 * stranger's look, 2026-12-24): a hit on a carriage two turns on said nothing of which one, and pointing at it told nothing.
 */
function SignOf(props: { readonly sign: Sign; readonly px: number }) {
  const { glyph, n, says } = props.sign;
  const at = useContext(ExplainContext);
  const title = useGlyphTitle(glyph);
  const drawn = (
    <>
      <Glyph name={glyph} size={props.px} style={{ marginRight: n === "" ? 0 : 2 }} />
      {n}
    </>
  );
  return (
    <span data-coming-sign={glyph} data-coming-n={n}>
      {at?.held === true ? <InWord text={drawn} words={{ title, line: says }} page={thingPageNamed(title)} depth={at.depth} /> : drawn}
    </span>
  );
}

function Coming(props: { readonly order: Order }) {
  const px = useForm() === "phone" ? 15 : 19;
  const held = useContext(ExplainContext)?.held === true;
  const move = (m: readonly Sign[], key: string): ReactNode => (
    <span key={key} data-coming-move="" style={{ display: "inline-flex", alignItems: "center", gap: 7, whiteSpace: "nowrap" }}>
      <Then />
      {m.map((s, i) => (
        <SignOf key={i} sign={s} px={px} />
      ))}
    </span>
  );
  const row = { display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 9, rowGap: 3 } as const;
  const { once, round } = props.order;
  return (
    <div data-coming="" role={held ? "group" : "img"} aria-label={inWords(props.order)} style={{ ...row, fontWeight: 700, fontSize: px * 0.84, lineHeight: 1.1, fontVariantNumeric: "tabular-nums" }}>
      {once.map((m, i) => move(m, `once${i}`))}
      {/* What comes once stands before the round, which is bracketed off where there is any of it. */}
      <span data-coming-round="" style={{ ...row, ...(once.length === 0 ? {} : { borderLeft: "2px solid currentColor", paddingLeft: 7 }) }}>
        {round.map((m, i) => move(m, `round${i}`))}
        <Again px={px} />
      </span>
    </div>
  );
}

/** The row as a foe's card holds it, or nothing where its order is said in words. `hard`: the run is one on Hard. */
export function comingExtra(e: EnemyView, c: MovesToCome | undefined, hard: boolean): TipWords["extra"] {
  const order = orderOf(e, c, hard);
  return order === null ? undefined : { key: JSON.stringify(order), node: <Coming order={order} /> };
}

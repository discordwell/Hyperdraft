// What stands on a figure on a phone: its intent over its head, its health, Block and statuses under its feet, small
// enough for a foe's share of a narrow sea, and one press over all of it that says each of them in words.

import type { ReactNode } from "react";
import type { EncounterView } from "../../../../packages/core/src/index.ts";
import { cardLabel } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GlyphSet, PlateModel, Rect, StatusChip } from "../../../../packages/shell/src/game.ts";
import { useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { HpBar, HpNumbers, valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { arrivedStyle, useAlong } from "../../../../packages/shell/src/ui/presence.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { wickOf } from "../../mechanics/wick.ts";
import { waitsNow } from "../fight.tsx";
import { glyphs } from "../glyphs.tsx";
import { BARE, lightOn } from "../skin/aim.ts";
import { habitLine } from "../table.tsx";
import type { Over, Row } from "./words.tsx";
import { listed } from "./words.tsx";

const BLOCK = { own: "Absorbs damage before you lose health. Clears at the start of your turn.", foe: "Taken off a hit before health." } as const;

const titled = (glyph: string): string => (glyphs as GlyphSet)[glyph]?.title ?? glyph;
const worded = (s: StatusChip): string => s.title ?? titled(s.glyph);
const named = (s: StatusChip): string => `${worded(s)}${s.shown === "none" ? "" : ` ${s.n}`}`;

/** Everything that stands on a figure, a row each. */
export function rowsOf(p: PlateModel): readonly Row[] {
  const intent = p.intent === null ? [] : p.intent.unread ? [{ glyph: "unknown", name: "Hidden.", line: "Its next move is hidden." }] : p.intent.chips.map((c) => ({ glyph: c.glyph, name: "Next.", line: c.tip }));
  const block = p.block > 0 ? [{ glyph: "guard", name: `Block ${p.block}.`, line: p.owner === "hero" ? BLOCK.own : BLOCK.foe }] : [];
  return [...intent, ...block, ...p.statuses.map((s) => ({ glyph: s.glyph, name: `${named(s)}.`, line: s.tip }))];
}

/** What Pip has set to happen: Powers in play, one played twice once and counted, and what comes with his next turn. */
export function setRows(enc: EncounterView): readonly Row[] {
  const times = new Map<string, number>();
  for (const h of enc.habits) times.set(`${cardLabel(h)}\n${habitLine(h)}`, (times.get(`${cardLabel(h)}\n${habitLine(h)}`) ?? 0) + 1);
  return [
    ...[...times].map(([said, n]) => ({ glyph: "habit", name: `${said.split("\n")[0]}${n > 1 ? ` ×${n}` : ""}.`, line: said.split("\n")[1]! })),
    ...waitsNow(wickOf(enc)).map((line) => ({ glyph: "later", name: "Now.", line })),
    ...enc.nextTurn.map((line) => ({ glyph: "later", name: "Next turn.", line: line.replace(/^Next turn: /, "") })),
  ];
}

/**
 * How close a row of statuses is set so that it ends within its plate, a foe's third of a narrow sea, and how many of
 * them it then holds: the rest are a count at its end, and the press lists them all.
 */
export function chipsIn(row: readonly StatusChip[], w: number, names = false): { readonly tight: "some" | "most" | undefined; readonly shown: number } {
  const long = (each: number, n = row.length) => row.slice(0, n).reduce((sum, s) => sum + each + (names ? 7 * worded(s).length : 0) + (s.shown === "none" ? 0 : 8 * String(s.n).length), 0);
  if (long(28) <= w) return { tight: undefined, shown: row.length };
  if (long(19) <= w) return { tight: "some", shown: row.length };
  let shown = row.length;
  while (shown > 1 && long(16, shown) + (shown < row.length ? 20 : 0) > w) shown--;
  return { tight: "most", shown };
}

export function PhonePlate({ plate: p, name, rect, more }: { readonly plate: PlateModel; readonly name: string; readonly rect: Rect; readonly more?: ReactNode }) {
  const arrived = useAlong(p.figure);
  const names = useSnap().shell.settings.labels;
  const { tight, shown } = chipsIn(p.statuses, rect.w, names);
  return (
    <div data-plate-of={p.figure} data-plate-owner={p.owner} role="group" aria-label={`${name}, health ${p.hp} of ${p.maxHp}`} className="ph-plate" style={{ ...at(rect), ...arrivedStyle(arrived) }}>
      <span className="ph-health">
        {p.block > 0 && (
          <span className="ph-block display" data-long={p.block > 99 ? "" : undefined}>
            <svg viewBox="0 0 24 26" preserveAspectRatio="none" aria-hidden="true"><path d="M12 1L22 5V12C22 18 17.5 22.5 12 25C6.5 22.5 2 18 2 12V5Z" /></svg>
            <span data-value-of={valueField.block(p.figure)}>{p.block}</span>
          </span>
        )}
        <HpNumbers figure={p.figure} hp={p.hp} max={p.maxHp} u={0.72} />
        <HpBar hp={p.hp} max={p.maxHp} owner={p.owner} height={9} label={`${name}: health ${p.hp} of ${p.maxHp}`} />
      </span>
      <span data-status-row={p.figure} className="ph-chips display" data-tight={tight}>
        {p.statuses.slice(0, shown).map((s) => (
          <span key={s.glyph} data-status-of={p.figure} data-status={s.glyph} role="img" aria-label={named(s)}>
            <Glyph name={s.glyph} size={15} />
            {names && worded(s)}
            {s.shown !== "none" && <span>{s.n}</span>}
          </span>
        ))}
        {shown < p.statuses.length && <span>+{p.statuses.length - shown}</span>}
        {more}
      </span>
    </div>
  );
}

/**
 * The press over a figure. With a card lifted that can go there (`plays`), a tap plays it and a hold says the words; at
 * any other time a tap says them.
 */
export function Column(props: { readonly figure: string; readonly name: string; readonly line: string; readonly rows: readonly Row[]; readonly rect: Rect; readonly plays: ActionKey | null; readonly ringed: boolean; /** It would fall to the card held. */ readonly falls: boolean; /** A card is held over it. */ readonly lit: boolean; readonly over: Over }) {
  const arrived = useAlong(props.figure);
  const tip = useTip(listed(props.name, props.rows.length === 0 ? props.line : "", props.rows, props.over), { acts: props.plays !== null, focusable: props.plays !== null });
  if (!arrived) return null;
  const style = { ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", ...BARE, ...(props.ringed ? lightOn(props.figure, props.lit, props.falls) : {}) } as const;
  if (props.plays !== null) return <ActionButton actionKey={props.plays} tip={tip} control="aim-at" attrs={{ "data-column-of": props.figure }} className="ph-column" style={style}>{null}</ActionButton>;
  return <div {...tip} data-tip-through="" data-column-of={props.figure} role="img" aria-label={props.name} className="ph-column" style={style} />;
}

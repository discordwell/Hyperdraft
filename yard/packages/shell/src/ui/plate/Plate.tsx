// The plate under a figure (ui-v2 D1, D6, D8; game.ts `PlateModel`): one plate for any figure, the player's or a foe's.
// It carries no name (D8: "The picture says who it is"): health as numbers and a bar in the owner's ink, Block's
// shield, the status row under it; the figure's name is its tooltip. Its intent stands over the figure's head
// (IntentChips.tsx), placed by the game's view. A plate that takes an action (a foe aimed at) is a button with the
// action's key.
//
// The page contract (page.ts): `data-plate-of` marks the plate, the one element per figure, and `data-plate-owner` whose
// it is ("hero" or "enemy"), so a reader finds the hero by its plate whatever id the game gives its figure.

import type { CSSProperties, ReactNode } from "react";
import type { PlateModel, Rect } from "../../game.ts";
import { useForm } from "../../app/box.ts";
import { useStore } from "../../app/context.tsx";
import { PHONE } from "../../theme/css.ts";
import { ActionButton } from "../Button.tsx";
import { at } from "../place.ts";
import { arrivedStyle, useAlong } from "../presence.ts";
import type { TipWords } from "../Tip.tsx";
import { useTip } from "../Tip.tsx";
import { RUN } from "./Fill.tsx";
import { useUnder } from "./under.ts";
import { AfterRoom, HpAfter, HpBar, HpNumbers, Shield, StatusRow, rowFit, usePlateText } from "./PlateParts.tsx";

/** The shield's words where the game gives none (GameWords.block): Block, taken off a hit before health. */
export const BLOCK_WORDS = { word: "Block", line: "Taken off a hit before health." } as const;

/** The shield's tooltip: the game's word and its line (ask T7-plate-guard: delve's is Guard on every screen). */
export const BLOCK_TIP = (n: number, words: { readonly word: string; readonly line: string } = BLOCK_WORDS): TipWords => ({ title: `${words.word} ${n}`, line: words.line });

const OVER: CSSProperties = { opacity: 0, transition: `opacity 120ms linear ${RUN.stands}ms` };

export function Plate(props: {
  readonly plate: PlateModel;
  /** Who it is: the tooltip's title. */
  readonly name: string;
  /** Where it stands in the design box; absent, it flows where the view puts it. */
  readonly rect?: Rect | undefined;
  readonly u?: number | undefined;
  /** The key a press on it sends (a target), or null. */
  readonly actionKey?: string | null | undefined;
  /** A press on it does nothing and opens no page, for one who presses among others whose press acts (ui/Tip.tsx `TipOpts.acts`). */
  readonly acts?: true | undefined;
  /** Every tooltip stands clear of it (`data-tip-clear`, ui/Tip.tsx `placeTip`): its numbers are what the player weighs. */
  readonly clear?: boolean | undefined;
  /**
   * It is as high as its `rect` whatever it holds: a game that stands its one row in the middle of it, or draws into it
   * under the row. Absent, it is as high as what it says: one row, and under that a second while there is something in it.
   */
  readonly tall?: boolean | undefined;
  /** What stands under its words: the signs that lie on it and take no press of their own (a phone's plate), each with its words. */
  readonly extra?: TipWords["extra"];
  readonly attrs?: Readonly<Record<string, string>> | undefined;
  /**
   * The plate is one row, what the turn leaves at its end, and its statuses hang under it from its left, chips of their
   * own: a chip that comes or goes moves nothing, and where there is none the ground is seen. `rect` is the row's.
   */
  readonly hung?: boolean | undefined;
  /** Whose plate it is is down for good: it goes once its bar has run out, so nothing of him stands over his body. */
  readonly over?: boolean | undefined;
  readonly style?: CSSProperties | undefined;
}) {
  const p = props.plate;
  const u = props.u ?? 1;
  // Its figure first: a plate never stands under an empty spot (ui/presence.ts).
  const arrived = useAlong(p.figure);
  const health = `${p.hp} of ${p.maxHp}`;
  const said = useStore().game.words.block, block = said?.foe === undefined || p.owner === "hero" ? said : { ...said, line: said.foe };
  // A foe is a thing with a page where the game names it (`PlateModel.page`, `e:<foe>`; the kit's GRAMMAR.md).
  const tip = useTip({ title: props.name, line: p.tip ?? `Health ${health}.`, ...(props.extra === undefined ? {} : { extra: props.extra }) }, { focusable: props.actionKey == null, ...(p.page === undefined ? {} : { page: p.page }), ...(props.acts === undefined ? {} : { acts: true }) });
  const fs = usePlateText();
  const phone = useForm() === "phone";
  const hung = props.hung === true;
  const mark = p.mark !== undefined && (
    <span data-plate-mark={p.figure} style={{ minWidth: 16 * u, textAlign: "center", fontWeight: 700, fontSize: fs(13 * u), lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
      {p.mark}
    </span>
  );
  const bar = (height: number, low?: boolean): ReactNode => (p.instead === undefined || p.instead.bar === true) && <HpBar hp={p.hp} max={p.maxHp} owner={p.owner} height={height} {...(low === undefined ? {} : { low })} label={`${props.name}: health ${health}`} after={p.after?.hp ?? undefined} {...(p.soon === undefined ? {} : { soon: p.soon })} {...(p.part === undefined ? {} : { part: p.part })} {...(p.notch === undefined ? {} : { notch: p.notch })} />;
  const hpRow = (
    <>
      {mark}
      <Shield figure={p.figure} n={p.block} u={u} tip={BLOCK_TIP(p.block, block)} gap={6 * u} then={p.blockThen} />
      {p.instead?.drawn ?? <HpNumbers figure={p.figure} hp={p.hp} max={p.maxHp} u={u} />}
      {bar(12 * u)}
    </>
  );
  const after = p.after === undefined ? null : <HpAfter figure={p.figure} after={p.after} u={u} />;
  // An empty row is none: on a phone it wrapped under the health of a narrow plate, on a desk the plate had an empty half.
  const under = useUnder(phone || hung ? 0 : p.statuses.length + (after === null ? 0 : 1), p, 5 * u);
  const statuses = p.statuses.length === 0 && (after !== null || !under.stands) ? null : <StatusRow figure={p.figure} statuses={p.statuses} u={u} {...(after === null ? { row: under.row } : {})} />;
  // On a phone the box is short: the statuses stand in the health's row, after its bar, so a plate is one row in a
  // tap's height (a tap shows who it is), and wraps to a second only when its statuses leave the bar too short; a game
  // that stands a line of its own under it brings the two closer (`--plate-rows` in `style`). On a desk, under it.
  const body = phone ? (
    <span style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: `var(--plate-rows, ${6 * u}px) ${6 * u}px`, width: "100%", textAlign: "left" }}>
      {hpRow}
      {after}
      {statuses}
    </span>
  ) : (
    <span style={{ display: "flex", flexDirection: "column", gap: 5 * u, width: "100%", textAlign: "left" }}>
      <span style={{ display: "flex", alignItems: "center", gap: 6 * u }}>{hpRow}</span>
      {after === null ? (
        statuses
      ) : (
        <span ref={under.row} style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 6 * u, minHeight: 27 * u }}>
          {statuses ?? <span />}
          {after}
        </span>
      )}
    </span>
  );
  // A finger's size about a row lower than one, over and under it.
  const reach = phone && props.rect !== undefined ? Math.max(0, (PHONE.tap - props.rect.h) / 2) : 0;
  const fit = props.rect === undefined ? { u, low: false, tight: false, shield: u } : rowFit(props.rect.w, p.maxHp, u, fs);
  const gap = 6 * fit.u;
  const oneRow = (
    <span style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 1, width: "100%", textAlign: "left" }}>
      {reach > 0 && <span aria-hidden="true" style={{ position: "absolute", inset: `${-reach}px 0` }} />}
      <span style={{ display: "flex", alignItems: "center", gap, ...(fit.low ? { height: 20 * fit.u } : {}) }}>
        {mark}
        <Shield figure={p.figure} n={p.block} u={fit.shield} tip={BLOCK_TIP(p.block, block)} gap={gap} then={p.blockThen} />
        {p.instead?.drawn ?? <HpNumbers figure={p.figure} hp={p.hp} max={p.maxHp} u={fit.u} still bare={fit.tight && p.block > 0} />}
        {fit.low ? <span style={{ flex: 1, marginLeft: -gap }} /> : bar(12 * fit.u, false)}
        <AfterRoom figure={p.figure} max={p.maxHp} after={p.after} u={fit.u} gap={gap} />
      </span>
      {fit.low && bar(5 * fit.u, true)}
    </span>
  );
  const place: CSSProperties = props.rect === undefined ? {} : at(props.rect, hung ? {} : { height: undefined, ...(props.tall === true ? { minHeight: props.rect.h } : {}) });
  return (
    <div {...(props.actionKey == null ? tip : {})} {...props.attrs} data-plate-of={p.figure} data-plate-owner={p.owner} data-tip-clear={props.clear === true ? "" : undefined} className="plate" role="group" aria-label={`${props.name}, ${p.instead?.said ?? `health ${health}`}`} style={{ ...place, display: "flex", alignItems: "flex-start", padding: 3 * u, zIndex: "var(--z-live)", ...(hung ? { boxSizing: "border-box", alignItems: "center", padding: `0 ${7 * u}px 0 ${4 * u}px` } : phone ? { minHeight: Math.max(PHONE.tap, props.rect?.h ?? 0), alignItems: "center" } : {}), ...props.style, ...arrivedStyle(arrived), ...(props.over === true ? OVER : {}) }}>
      {props.actionKey != null ? (
        <ActionButton actionKey={props.actionKey} tip={tip} style={{ flex: 1, width: "100%", padding: 2, textTransform: "none", background: "var(--plate)", color: "var(--on-plate)", border: "none", minHeight: phone && !hung ? PHONE.tap : 0, ...(hung ? { padding: 0 } : {}) }}>
          {hung ? oneRow : body}
        </ActionButton>
      ) : (
        hung ? oneRow : body
      )}
      {hung && p.statuses.length > 0 && (
        <span data-plate-hung={p.figure} style={{ position: "absolute", left: "calc(-1 * var(--stroke))", top: "100%", marginTop: `calc(${4 * u}px + var(--stroke))`, width: "max-content" }}>
          <StatusRow figure={p.figure} statuses={p.statuses} u={u} />
        </span>
      )}
    </div>
  );
}

// Fable's place beside the hand (asked for by the owner, 2026-12-25: "a place to the side of your hand you could drag the fable card to"): the
// card laid there is not thrown away with the hand and costs 1 less in the next turn (content/things.ts `hold`).

import type { ReactNode } from "react";
import type { ActionKey, Rect, Send } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { Side } from "../../../packages/shell/src/ui/hand/side.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { FABLES } from "../content/signs.ts";
import { isDeer } from "../content/things.ts";
import type { Model, Shape, Tried } from "./engine.tsx";
import { Cost } from "./light.tsx";
import { encounterOf } from "./table.tsx";

export const KEEPS = "keep";
const FABLE = "fable";

/** The run as the page has it in this turn: the newest, but while the turn's end still plays. */
function now(m: Model): Tried | null {
  const [o, newest] = [m.shown ?? m.obs, m.obs], turn = encounterOf(o)?.turn;
  return (newest !== null && turn !== undefined && encounterOf(newest)?.turn === turn ? newest : o) as Tried | null;
}

/** The card in Fable's place. */
export function keptIn(m: Model): number | null {
  const o = now(m), uid = o?.rule?.holds ?? null;
  return uid !== null && encounterOf(o)?.hand.some((h) => h.uid === uid) === true ? uid : null;
}

const keyOf = (m: Model, uid: number): ActionKey | null => m.legal.find((l) => l.action.t === "mech" && l.action.payload === `hold:${uid}`)?.key ?? null;

function Empty({ w, h, line }: { readonly w: number; readonly h: number; readonly line: string }) {
  const tip = useTip({ title: "Fable", line }), wide = Math.min(w * 0.72, 100);
  return (
    <div {...tip} style={{ width: w, height: h, boxSizing: "border-box", border: "2.5px dashed var(--game-mid)", borderRadius: "var(--radius-card)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: h > 150 ? 10 : 4, pointerEvents: "auto" }}>
      <Art artKey={`relic/${FABLE}`} w={wide} h={wide * 0.71} fit="contain" style={{ width: wide, height: wide * 0.71 }} />
      <span className="display" style={{ fontSize: h > 150 ? 20 : 17, lineHeight: 1, color: "var(--game-ice)", whiteSpace: "nowrap" }}>KEEP ONE</span>
    </div>
  );
}

/** What is said of the card that lies there: what it costs in the next turn. */
function Next({ n, phone }: { readonly n: number | null; readonly phone: boolean }) {
  return (
    <span data-region="next-cost" className="display" style={{ position: "absolute", left: 0, right: 0, ...(phone ? { top: -SIGN.phone, height: SIGN.phone, fontSize: 14 } : { top: -SIGN.desk, height: SIGN.desk, fontSize: 17 }), display: "flex", alignItems: "center", justifyContent: "center", gap: phone ? 3 : 5, background: "var(--ink)", color: "var(--paper)", lineHeight: 1, whiteSpace: "nowrap" }}>
      {!phone && <Art artKey={`relic/${FABLE}`} w={34} h={24} fit="contain" style={{ width: 34, height: 24, flex: "none" }} />}
      {n === null ? "STAYS" : <>NEXT TURN {phone ? <span style={{ color: n === 0 ? "var(--paper)" : "var(--game-light)", fontSize: 16 }}>{n}</span> : <Cost n={n} />}</>}
    </span>
  );
}

/** What stands over the card there, in the row and not over it: the plate of the last foe comes down to the row. Regression (a player, 2026-12-27): it read "EXT TURN 10". */
const SIGN = { desk: 27, phone: 17 } as const;
const W = { desk: 142, phone: 92 } as const, GAP = { desk: 18, phone: 10 } as const;

/** How the row gives up its right end for it. */
export const rowBeside = (row: Rect, phone: boolean): { readonly row: Rect; readonly place: Rect } => {
  const w = phone ? W.phone : W.desk, over = phone ? SIGN.phone : SIGN.desk;
  return { row: { ...row, w: row.w - w - (phone ? GAP.phone : GAP.desk) }, place: { x: row.x + row.w - w, y: row.y + over, w, h: row.h - over } };
};

/** The place as the hand takes it (packages/shell/src/ui/hand/side.ts). */
export function sideOf(m: Model, send: Send<Shape>, at: { readonly place: Rect; readonly lay: Side["lay"]; readonly phone: boolean }): Side {
  const o = now(m), holds = keptIn(m), { place, phone } = at;
  const fable = o?.run.relics.find((r) => isDeer(r.relic, FABLE));
  const act = (uid: number | null): void => ((key) => void (key !== null && send({ kind: "act", key })))(uid === null ? null : keyOf(m, uid));
  const sign: ReactNode = holds === null ? undefined : <Next n={o?.told?.next ?? null} phone={phone} />;
  return {
    name: KEEPS, says: FABLES.title, line: FABLES.line, near: 40, rect: place, lay: at.lay, holds, narrow: phone,
    // One act for both: it lets go of the one that lies there.
    put: act, back: () => act(holds),
    empty: <Empty w={place.w} h={place.h} line={fable?.text ?? ""} />,
    sign,
  };
}

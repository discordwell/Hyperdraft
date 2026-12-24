// Carmine's ink on the page (mechanics/fall/own.ts `inks`): the cards of her draw pile it lies over stand open in it, and it
// creeps up each as far as the plan leaves it: what she does this turn is seen to clear one, or not, before she ends it.

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { idOf } from "../mechanics/fall/data.ts";
import type { Board } from "./board/board.ts";
import { inkedAt } from "./board/boss.ts";
import type { Covered } from "./board/fate.ts";
import type { Measure } from "./board/measure.ts";
import { printedFaceOf } from "./cards.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { Model } from "./shape.tsx";
import { THING, ZONE } from "./shape.tsx";

/** One card's size in his ink, in px. */
const SIZE = { desk: { w: 132, h: 184 }, phone: { w: 58, h: 78 } } as const;
/** How long one takes to go under for good, in ms at the common pace. */
const DROWNS = 620;

type At = Rect;
type Lies = { readonly card: Covered; readonly at: At };

/** The cards under his ink, where he is one who inks. While a turn plays, each is there until it is drawn, looked at or gone. */
export function Inked(props: { readonly m: Pick<Model, "view">; readonly board: Board; readonly u: Measure; readonly stage: Rect; readonly pace: number }) {
  const { m, board, u, stage, pace } = props;
  const fate = board.hunter?.fate;
  const pile = m.view?.encounter;
  const lie = fate?.word !== "inks" ? [] : fate.lie.filter((c) => pile == null || pile.window.some((uid) => (uid as number) === c.card));
  const { w, h } = u.phone ? SIZE.phone : SIZE.desk;
  const spot = (i: number): At => ((p) => ({ x: stage.x + p.x * u.k - w / 2, y: stage.y + p.y * u.k - h / 2, w, h }))(inkedAt(board, u, i));
  const first = fate?.word === "inks" ? fate.lie : [];
  const there: readonly Lies[] = lie.map((card) => ({ card, at: spot(first.indexOf(card)) }));
  // One that leaves the pile for good goes black where it lies; one she has instead is on its way to her hand.
  const was = useRef<readonly Lies[]>([]);
  const [drowned, drowns] = useState<readonly Lies[]>([]);
  const now = there.map((x) => x.card.card).join();
  useEffect(() => {
    const lost = was.current.filter((x) => pile?.exhausted.some((uid) => (uid as number) === x.card.card) === true);
    was.current = there;
    if (lost.length === 0 || pace === 0) return;
    drowns(lost);
    const timer = window.setTimeout(() => drowns([]), DROWNS * pace);
    return () => window.clearTimeout(timer);
  }, [now]); // eslint-disable-line react-hooks/exhaustive-deps
  if (fate?.word !== "inks") return null;
  const [a, b] = [spot(0), spot(1)];
  return (
    <div data-region="inked" role="group" aria-label={lie.length === 0 ? "None of your cards is under his ink" : `Under his ink: ${lie.map((c) => c.name).join(", ")}`}>
      <style>{SINKS}</style>
      {/* Where a card goes to as it comes off her draw pile. */}
      <span data-zone={ZONE.inked} aria-hidden="true" style={{ position: "absolute", left: a.x, top: a.y, width: b.x + b.w - a.x, height: h, pointerEvents: "none" }} />
      {there.map((x) => <Under key={x.card.card} {...x} phone={u.phone} live={!board.playing} />)}
      {drowned.map((x) => <Under key={`gone ${x.card.card}`} {...x} phone={u.phone} live={false} gone />)}
    </div>
  );
}

const SINKS = `@keyframes inked-goes { to { transform: translateY(26px) scale(.86); opacity: 0; } }
[data-inked-gone] { animation: inked-goes calc(${DROWNS}ms * var(--pace, 1)) cubic-bezier(.5,0,.9,.5) forwards; }`;

/** The edge of the ink over a card, in hundredths of it: it stands in tongues. */
const TONGUES = "M-4 14C4 -2 10 4 15 12S26 22 32 9S43 -6 50 8S61 20 67 10S78 -4 85 9S98 14 104 4V104H-4Z";

function Under(props: Lies & { readonly phone: boolean; readonly live: boolean; readonly gone?: boolean }) {
  const { card, at, phone, live, gone = false } = props;
  const face = printedFaceOf(card.kind, card.tier);
  const clear = card.lacks === 0 && !gone;
  const tip = useTip(
    {
      title: card.name,
      line: clear ? "It comes clear as this turn ends, and stays on your draw pile." : `The next of your draw pile. As this turn ends his ink takes it for this fight. ${card.lacks} more damage to him clears it, or draw it now.`,
      ...(face === null ? {} : { extra: { key: `${card.kind}${card.tier}`, node: <Card face={face} w={168} h={234} />, wide: 230 } }),
    },
    { page: THING.card(idOf(card.kind)) },
  );
  if (face === null) return null;
  const style: CSSProperties = {
    position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, zIndex: 3, borderRadius: 8, overflow: "visible",
    boxShadow: clear ? "0 0 0 3px var(--game-glow), 0 0 16px 4px var(--game-glow)" : "0 0 0 2px #0b0916, 0 4px 14px #0b0916",
    transition: "box-shadow calc(.25s * var(--pace, 1))",
  };
  // Its price and picture stand above the ink until it is gone, and its name is said again on it.
  const over = gone ? 104 : clear ? 0 : 38 + 8 * card.under;
  return (
    <div {...tip} data-inked={card.card} data-lacks={card.lacks} {...(gone ? { "data-inked-gone": "" } : {})} style={style}>
      <Card face={{ ...face, uid: card.card }} w={at.w} h={at.h} zone={ZONE.inked} brief kindWord={false} tips={false} />
      <span aria-hidden="true" style={{ position: "absolute", inset: 0, borderRadius: 8, overflow: "hidden", pointerEvents: "none" }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: `${over}%`, transition: `height calc(${gone ? 260 : 320}ms * var(--pace, 1)) ease-out`, overflow: "visible" }}>
          <path d={TONGUES} fill="#0d0a1a" fillOpacity={0.94} />
        </svg>
      </span>
      {!gone && !clear && !phone && (
        <span className="display" style={{ position: "absolute", left: 5, right: 5, bottom: 42, color: "var(--paper)", fontSize: 16, lineHeight: 1.05, textAlign: "center", textWrap: "balance", pointerEvents: "none" }}>{face.title}{card.tier > 0 ? "+" : ""}</span>
      )}
      {live && !clear && (
        <span className="display" style={{ position: "absolute", left: "50%", bottom: phone ? 2 : 7, transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: phone ? 1 : 4, padding: "0 .35em", borderRadius: 99, background: "#0d0a1a", color: "var(--paper)", fontSize: phone ? 18 : 30, lineHeight: 1.1, pointerEvents: "none" }}>
          <Glyph name="strike" size={phone ? 15 : 25} />{card.lacks}
        </span>
      )}
    </div>
  );
}

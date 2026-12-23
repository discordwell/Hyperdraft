// What stops an enemy's move, at the end of his row (core engine/answer.ts; docs/yard/four-dollars/fights.md, part 8):
// a dashed slot, the spend tray's own look, holding the symbol a card must show; a card dragged there, or raised and
// then the slot pressed, answers him, and he does nothing this turn. A price is a coin and its number, and a press
// pays it; where he takes your dearest card in its place, the card goes in the same slot. The slot takes only the card that answers: beside it, on his row, his figure or his plate, a card plays.

import { answerThing } from "@yard/core";
import { useSyncExternalStore } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { Sym, chipColours } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { answerFor, answerKey, answerTakes } from "./answer.ts";
import { dragOf } from "./drag.ts";
import type { EncounterModel } from "./model.ts";

export function AnswerSlot(props: { readonly m: EncounterModel; readonly uid: number; readonly reduced: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const drag = dragOf(store);
  const dragging = useSyncExternalStore(drag.subscribe, drag.get, drag.get);
  const { m, uid } = props;
  const u = m.layout.u;
  const a = answerFor(m, uid);
  const who = m.enemyName(uid);
  const what = a === null ? "" : answerThing(a, {});
  const afford = a !== null && a.symbol === null && a.afford;
  const words =
    a === null
      ? { title: "", line: "" }
      : a.symbol === null
        ? { title: `${what} stops this${a.cards.length > 0 ? ", or your dearest card" : ""}`, line: `${afford ? "Press to pay." : `You have not got ${what}.`}${a.cards.length > 0 ? " Or drag him the dearest card in your hand: he keeps it for good, and it uses no spend." : ""} ${who} does nothing this turn.` }
        : a.does !== undefined
          ? { title: `${a.does.name}: spend ${what} here`, line: a.does.says }
          : { title: `Spend ${what} here to stop this`, line: `It uses one of your spends, and the case gets nothing from it. ${who} does nothing this turn.` };
  const tip = useTip({ page: "t:stop-move", ...words }, { reduced: props.reduced, acts: true });
  if (a === null) return null;
  const card = dragging?.uid ?? snap.selected;
  const takes = card !== null && answerTakes(m, uid, card);
  const hot = dragging !== null && dragging.zone === "answer" && dragging.target === uid;
  /** What a press sends now: the raised card that answers him, or his price. */
  const sends = snap.selected !== null && answerTakes(m, uid, snap.selected) ? answerKey(uid, snap.selected) : afford ? answerKey(uid, null) : null;
  const press = () => {
    if (sends !== null) store.press(sends);
    else if (a.symbol === null) store.setStatus(`${who} wants ${what}. You have not got it.`);
    else store.setStatus(a.open ? `Pick a card with ${what}, then press here.` : a.cards.length === 0 ? `No card in your hand has ${what}.` : "You have no spend left this turn.");
  };
  return (
    <button
      type="button"
      {...tip}
      data-answer-of={uid}
      data-action-key={sends ?? undefined}
      data-answer-takes={takes ? "true" : undefined}
      aria-label={`${words.title}. ${words.line}`}
      onClick={(ev) => {
        ev.stopPropagation();
        press();
      }}
      style={{
        ...chipColours("board"),
        ...({ "--cut": "var(--panel)" } as object),
        background: hot ? "var(--aim-ring)" : "var(--panel)",
        color: hot ? "var(--aim-halo)" : "var(--paper)",
        border: `var(--stroke) ${takes ? "solid" : "dashed"} ${takes ? "var(--aim-ring)" : "var(--paper)"}`,
        boxShadow: "0 0 0 1.5px var(--chip-ring)",
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 3 * u,
        height: 44 * u,
        minHeight: 0,
        minWidth: 38 * u,
        padding: `0 ${5 * u}px`,
        marginLeft: 2 * u,
        borderRadius: 6 * u,
        cursor: "pointer",
        // Closed: nothing in the hand answers him, or no spend is left.
        opacity: a.open ? 1 : 0.6,
      }}
    >
      <Sym name={a.symbol ?? "coin"} size={26 * u} />
      {/* The spend slots' own mark: a symbol asked for here is spent here, and not on the case. */}
      {a.symbol !== null && (
        <span aria-hidden="true" data-spent-here="true" style={{ position: "absolute", right: -9 * u, top: -9 * u, display: "grid", placeItems: "center", width: Math.max(16, 22 * u), height: Math.max(16, 22 * u), borderRadius: "50%", background: "var(--spot)", color: "var(--on-spot)", boxShadow: "0 0 0 1.5px var(--chip-ring)" }}>
          <Sym name="spend" size={Math.max(11, 15 * u)} />
        </span>
      )}
      {a.gold !== null && <span style={{ fontFamily: "var(--font-display)", fontSize: 28 * u, lineHeight: 1, opacity: afford ? 1 : 0.5 }}>{a.gold}</span>}
      {a.gold !== null && a.cards.length > 0 && (
        <>
          <span aria-hidden="true" style={{ width: 2 * u, height: 28 * u, background: "currentColor", opacity: 0.5, transform: "rotate(14deg)", margin: `0 ${3 * u}px` }} />
          <Sym name="remove" size={26 * u} />
        </>
      )}
    </button>
  );
}

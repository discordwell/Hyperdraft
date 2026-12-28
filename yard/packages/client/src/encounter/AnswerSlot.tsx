// What stops an enemy's move, at the end of his row (core engine/answer.ts; docs/yard/four-dollars/fights.md, part 8):
// a dashed slot, the spend tray's own look, holding the symbol a card must show; a card dragged there, or raised and
// then the slot pressed, answers him, and he does nothing this turn. A price is a coin and its number, and a press
// pays it; where he takes a card in its place, the card goes in the same slot. The slot takes only the card
// that answers. Beside it, on his row, his figure or his plate, a card plays, but one that answers him and cannot be
// played on him does so there too (answer.ts `answersHim`), and the slot lights for it. A move he shows a turn ahead has
// the same slot in grey (`later`), which takes the same card now: he does nothing next turn, and the slot stands filled
// (`Stopped`). Of somebody who is not here yet it only says what will stop him (`StopLater`).
//
// With Every Man Has His Price in play a second one stands beside it, an envelope (`BribeSlot`), which takes any card of
// the hand but those his own takes, and how often still where that is more than once.

import type { StopView } from "@yard/core";
import { answerThing, wordsOf } from "@yard/core";
import type { CSSProperties } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { Sym, chipColours } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { answerFor, answerKey, answerTakes, bribeFor, bribeTakes } from "./answer.ts";
import { aimedIn, boxAt, bribeAt, nowKey, useInHand } from "./places.ts";
import type { EncounterModel } from "./model.ts";

/** Round a box that takes the card he has in hand: the spend's yellow, twice as heavy where the move it stops is a blow. */
const litRing = (strong: boolean): string => `0 0 0 1.5px var(--ink), 0 0 0 ${strong ? 7 : 4}px var(--spot), 0 0 0 ${strong ? 9 : 5.5}px var(--ink)`;

/** The slot's look, whoever may press it. */
const box = (u: number): CSSProperties => ({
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
  boxShadow: "0 0 0 1.5px var(--chip-ring)",
});

/** What will stop the move of somebody at the door (`uid` null) or just in, beside its grey chips: a card let go on it goes home. */
export function StopLater(props: { readonly stop: StopView; readonly uid: number | null; readonly u: number; readonly reduced: boolean }) {
  const store = useStore();
  const { stop, u } = props;
  const what = answerThing(stop, wordsOf(store.game));
  // Regression (a new player on a phone, 2026-12-28): "Lips stop this", and the lips went on the case's own step.
  const title = stop.symbol === null ? `${what} stops this` : stop.does !== undefined ? `${stop.does.name}: spend ${what} here` : `Spend ${what} here to stop this`;
  const tip = useTip({ page: "t:stop-move", title: `Next turn · ${title}`, line: props.uid === null ? "You can do it once he is here." : "You can do it next turn." }, { reduced: props.reduced, holderClicks: true });
  return (
    <span {...tip} data-answer-of={props.uid ?? undefined} data-answer-later="true" data-stop={stop.symbol ?? "gold"} role="img" style={{ ...chipColours("board"), ...({ "--cut": "var(--panel)" } as object), ...box(u), background: "var(--panel)", color: "var(--paper)", border: "var(--stroke) dashed var(--paper)", filter: "grayscale(0.9)" }}>
      <Sym name={stop.symbol ?? "coin"} size={26 * u} />
      {stop.symbol !== null && <SpentHere u={u} />}
      {stop.gold !== null && <span style={{ fontFamily: "var(--font-display)", fontSize: 28 * u, lineHeight: 1 }}>{stop.gold}</span>}
    </span>
  );
}

/** What is said of a man stopped from a move: on its struck chips and on the filled slot. */
export const stoppedTip = (who: string, later: boolean) => ({ page: "t:stop-move", title: "Stopped", line: `${who} does nothing ${later ? "next" : "this"} turn.` });

/** The slot of a move he was stopped from a turn before he makes it, filled with what stopped him. */
export function Stopped(props: { readonly stop: StopView; readonly who: string; readonly u: number; readonly reduced: boolean }) {
  const { stop, u } = props;
  const tip = useTip(stoppedTip(props.who, true), { reduced: props.reduced, holderClicks: true });
  return (
    <span {...tip} data-stopped={stop.symbol ?? "gold"} role="img" style={{ ...chipColours("board"), ...({ "--cut": "var(--spot)" } as object), ...box(u), background: "var(--spot)", color: "var(--on-spot)", border: "var(--stroke) solid var(--spot)" }}>
      <Sym name={stop.symbol ?? "coin"} size={26 * u} />
    </span>
  );
}

/** The spend slots' own mark: a card given to him is spent here, and not on the case. */
function SpentHere(props: { readonly u: number }) {
  const { u } = props;
  return (
    <span aria-hidden="true" data-spent-here="true" style={{ position: "absolute", right: -9 * u, top: -9 * u, display: "grid", placeItems: "center", width: Math.max(16, 22 * u), height: Math.max(16, 22 * u), borderRadius: "50%", background: "var(--spot)", color: "var(--on-spot)", boxShadow: "0 0 0 1.5px var(--chip-ring)" }}>
      <Sym name="spend" size={Math.max(11, 15 * u)} />
    </span>
  );
}

/** How a slot he takes a card in is drawn: `takes`, the card in the hand fits it; `hot`, it hangs over it; `meets`, beside it the same card is a blow; `shut`, nothing can go in now. */
const slotLook = (u: number, s: { readonly takes: boolean; readonly strong: boolean; readonly hot: boolean; readonly meets: boolean; readonly shut: boolean }): CSSProperties => ({
  ...chipColours("board"),
  ...({ "--cut": s.hot ? "var(--spot)" : "var(--panel)" } as object),
  background: s.hot ? "var(--spot)" : "var(--panel)",
  color: s.hot ? "var(--on-spot)" : "var(--paper)",
  border: `var(--stroke) ${s.hot ? "solid" : "dashed"} ${s.takes ? "var(--spot)" : "var(--paper)"}`,
  ...box(u),
  ...(s.takes ? { boxShadow: litRing(s.strong) } : {}),
  cursor: "pointer",
  opacity: s.shut ? 0.6 : 1,
  // It grows away from his own signs. Regression (on a phone at Mrs. Abernathy's, 2026-12-24): grown both ways it lay
  // over the edge of the number it stops.
  transform: s.meets ? "scale(1.25)" : undefined,
  transformOrigin: "0 100%",
  zIndex: s.meets ? 1 : undefined,
});

/** The slot that takes any card he can be paid off with (Every Man Has His Price), and how often still. */
export function BribeSlot(props: { readonly m: EncounterModel; readonly uid: number; readonly reduced: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const { m, uid } = props;
  const hand = useInHand(m);
  const u = m.layout.u;
  const b = bribeFor(m, uid);
  const words = { title: "Spend any card here to stop this", line: `It uses one of your spends, and ${m.enemyName(uid)} does nothing this turn. ${b?.left === 1 ? "It works only once more" : `It works ${b?.left ?? 0} more times`} here.` };
  const tip = useTip({ page: "c:every_man_has_his_price", ...words }, { reduced: props.reduced, acts: true });
  if (b === null) return null;
  const spot = hand?.places.get(bribeAt(uid));
  const takes = spot !== undefined;
  /** An open choice has him give the card he is asked for. */
  const now = spot?.goes.zone === "now";
  const hot = takes && hand!.held?.zone === (now ? "now" : "answer") && hand!.held.target === uid;
  const sends = now ? nowKey(hand!.uid, null, uid) : snap.selected !== null && bribeTakes(m, uid, snap.selected) ? answerKey(uid, snap.selected) : null;
  const press = () => {
    if (sends !== null) store.press(sends);
    else store.refuse(m.enc.spendLimit < 1 ? "You have no spend left this turn." : snap.selected !== null && answerTakes(m, uid, snap.selected) ? "That card goes in the slot beside this one." : "Pick a card, then press here.");
  };
  return (
    <button
      type="button"
      {...tip}
      data-answer-of={uid}
      data-answer-bribe={b.left}
      data-action-key={sends ?? undefined}
      data-answer-takes={takes ? "true" : undefined}
      data-strong={spot?.strong === true ? "true" : undefined}
      data-hot={hot ? "true" : undefined}
      aria-label={`${words.title}. ${words.line}`}
      onClick={(ev) => {
        ev.stopPropagation();
        press();
      }}
      style={slotLook(u, { takes, strong: spot?.strong === true, hot, meets: takes && aimedIn(hand!.places), shut: !b.open })}
    >
      {/* The number first: the spend's sign lies on the slot's right corner. */}
      {b.left > 1 && <span style={{ fontFamily: "var(--font-display)", fontSize: 28 * u, lineHeight: 1 }}>{b.left}</span>}
      <Sym name="bribe" size={26 * u} />
      <SpentHere u={u} />
    </button>
  );
}

/** The slot he takes a card in now: for the move he makes this turn, or (`later`) for the one he shows for the next, in grey and at its row's size. */
export function AnswerSlot(props: { readonly m: EncounterModel; readonly uid: number; readonly later?: boolean; readonly u?: number; readonly reduced: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const { m, uid, later = false } = props;
  const hand = useInHand(m);
  const u = props.u ?? m.layout.u;
  const a = answerFor(m, uid, later);
  const who = m.enemyName(uid);
  const what = a === null ? "" : answerThing(a, wordsOf(store.game));
  const afford = a !== null && a.symbol === null && a.afford;
  const words =
    a === null
      ? { title: "", line: "" }
      : a.symbol === null
        ? { title: `${what} stops this${a.cards.length > 0 ? ", or the card he wants" : ""}`, line: `${afford ? "Press to pay." : `You have not got ${what}.`}${a.cards.length > 0 ? ` ${afford ? "Or drag" : "Drag"} him the card he wants: he keeps it for good, and it uses no spend.` : ""}${a.open ? ` ${who} does nothing this turn.` : ""}` }
        : a.does !== undefined
          ? { title: `${a.does.name}: spend ${what} here`, line: a.does.says }
          : { title: `Spend ${what} here to stop this`, line: `It uses one of your spends, and the case gets nothing from it. ${who} does nothing ${later ? "next" : "this"} turn.` };
  const tip = useTip({ page: "t:stop-move", ...words }, { reduced: props.reduced, acts: true });
  if (a === null) return null;
  const spot = hand?.places.get(boxAt(uid, later));
  const takes = spot !== undefined;
  // A card that would stop him lies on the clip, for the case: his slot stays lit. Regression (a newcomer, 2026-12-28): he spent two keys
  // on the case, took them for the one the slot over the man asks for, and both men hit him.
  const lies = !later && a.symbol !== null && snap.staging.spend.some((card) => a.cards.includes(card));
  /** An open choice has him give the card he is asked for. */
  const now = spot?.goes.zone === "now";
  const hot = takes && hand?.held?.zone === (now ? "now" : later ? "ahead" : "answer") && hand!.held!.target === uid;
  // A blow is let go beside it as well as on it, so it comes to meet one.
  const meets = takes && aimedIn(hand!.places);
  /** What a press sends now: the raised card that answers him, or his price. */
  const sends = now ? nowKey(hand!.uid, null, uid) : snap.selected !== null && answerTakes(m, uid, snap.selected, later) ? answerKey(uid, snap.selected, later) : afford ? answerKey(uid, null) : null;
  const press = () => {
    if (sends !== null) store.press(sends);
    else if (a.symbol === null) store.refuse(`${who} wants ${what}. You have not got it.`);
    else store.refuse(a.open ? `Pick a card with ${what}, then press here.` : a.cards.length === 0 ? `No card in your hand has ${what}.` : "You have no spend left this turn.");
  };
  return (
    <button
      type="button"
      {...tip}
      data-answer-of={uid}
      data-answer-later={later ? "true" : undefined}
      data-action-key={sends ?? undefined}
      data-answer-takes={takes ? "true" : undefined}
      data-strong={spot?.strong === true ? "true" : undefined}
      data-hot={hot ? "true" : undefined}
      aria-label={`${words.title}. ${words.line}`}
      onClick={(ev) => {
        ev.stopPropagation();
        press();
      }}
      style={{
        // Shut: nothing in the hand answers him, or no spend is left.
        ...slotLook(u, { takes: takes || lies, strong: spot?.strong === true, hot, meets, shut: !a.open && !lies }),
        // Next turn's, until a card for it is in the air or raised.
        filter: later && !takes ? "grayscale(0.9)" : undefined,
      }}
    >
      <Sym name={a.symbol ?? "coin"} size={26 * u} />
      {a.symbol !== null && <SpentHere u={u} />}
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

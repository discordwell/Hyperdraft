// What is begun and has not happened: an ink in her arms that still wants a card, a colour or a place for a ghost, and a card
// that is up. The water shows what it would do, and END TURN would send it back to the hand. So END TURN says what the turn
// comes to without it, and nothing where the water shows something else; YOU WIN stands in pencil, with what has still to be
// done; and the first press on END TURN does not end the turn but says that it has not happened and leads to what is asked.
// The next press ends it, and it goes home.
//
// Regression (a stranger, 2026-12-24, on a boss's sixth turn): with four cards in the ink and the last colour picked, YOU WIN
// stood there. The ink then asked whose places its ghosts take, and nobody saw it. END TURN gave the four cards back without
// a word, and every strike landed: 51 health became 27. Before that (2026-12-23) the press only gave them back, the turn did
// not end, and nothing said so either.
//
// Regression (two strangers, 2026-12-28): YOU DIE stood lit over a health of 31 that became 1, and -13 over one of 70 that
// became 80, for the ink still asked for its last colour and its ghost's place. The second turn was won without the ink,
// so the first press would have ended it for those 13.

import type { MouseEvent } from "react";
import { useRef } from "react";
import type { Rect, Send } from "../../../packages/shell/src/game.ts";
import { handNow } from "../../../packages/shell/src/ui/hand/now.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import type { Board } from "./board/board.ts";
import { boardOf, playingOf } from "./board/board.ts";
import { live } from "./board/live.ts";
import { turnCosts } from "./board/said.ts";
import type { CardHeld } from "./hand.tsx";
import { heldNow } from "./hand.tsx";
import { jumps } from "./jumps.ts";
import { called } from "./meant.ts";
import { waits } from "./naming.tsx";
import type { Model, PgObs, Shape } from "./shape.tsx";
import { mechOf } from "./shape.tsx";

/**
 * `id`: which it is, as far as it has been told; `line`: that it has not happened; `once`: what would make it; `card`: the
 * one that is up; `asked`: where it is answered, the first that is on the page; `real`: the board without it, which END TURN
 * ends; `other`: the water, which shows it done, comes to another end or costs her something else.
 */
export type Unmade = { readonly id: string; readonly line: string; readonly once: string; readonly card: number | null; readonly asked: readonly string[]; readonly real: Board; readonly other: boolean };

/** The colours of an arm, those whose place a ghost may take, and the cards of the hand. */
const INK = ['[data-control^="pearl:"]', '[data-control^="whose:"]', "[data-hand-card]"];
/** The places of a card that is up. */
const PLACES = ["[data-spot]:not([data-exact], [data-control=play-here])"];

/** What is begun now, or null. A card that is up, and was neither let go in the water nor told anything, is only looked at: a phone's is read so. */
export function unmadeOf(m: Model, card: CardHeld | null): Unmade | null {
  const fall = mechOf(m.obs)?.fall;
  if (playingOf(m) || fall === undefined || (m.obs as PgObs | null)?.turn == null) return null;
  const real = boardOf(m), shown = boardOf(m, live.held());
  if (real === null) return null;
  const other = shown !== null && (shown.verdict !== real.verdict || turnCosts(shown) !== turnCosts(real));
  const { arms, act } = m.local;
  const acts = act === null ? undefined : fall.followers.find((f) => f.id === act);
  if (acts !== undefined) return { id: `act:${act}`, line: `${acts.name} has not acted yet.`, once: `once ${acts.name} acts`, card: null, asked: ["[data-home-card]"], real, other };
  const inked = JSON.stringify(arms);
  const up = card !== null && card.now.by === "up" && (card.key !== null || card.now.marked.length > 0 || live.tried === card.now.uid || waits(card)) ? card.view : null;
  // A card carried over a colour is seen in the ink already, and that ink may still want more.
  if (up === null) return arms.length === 0 && card?.soFar !== true ? null : { id: inked, line: "The ink is not made yet.", once: "once the ink is made", card: null, asked: INK, real, other };
  const name = called(up);
  return { id: `${inked}:${up.card}`, line: arms.length === 0 ? `${name} is not played yet.` : `The ink and ${name} are not played yet.`, once: `once ${name} is played`, card: up.card, asked: PLACES, real, other };
}

/**
 * END TURN is pressed. True where the turn ends now, with what stood in her arms on its way home; false where something is
 * begun and this is the first press on it: it is said, and what it still wants jumps. A turn that is won without it, at the
 * price the water shows, just ends.
 */
export function ends(m: Model, send: Send<Shape>, unmade: Unmade | null, sure: boolean): boolean {
  if (unmade === null || sure || (unmade.real.verdict === "wins" && !unmade.other)) {
    if (m.local.arms.length > 0) send({ kind: "local", msg: { t: "arms", arms: [] } });
    live.tried = null;
    return true;
  }
  // The hand lays a card back at a press on the page: it is up again, with its places.
  if (unmade.card !== null) send({ kind: "local", msg: { t: "hand", card: unmade.card } });
  send({ kind: "local", msg: { t: "sure", of: unmade.id } });
  sayTouch("refused", { kind: "control", id: "end-turn" });
  requestAnimationFrame(() => jumps(unmade.asked.map((x) => document.querySelectorAll(x)).find((x) => x.length > 0) ?? [], 10));
  return false;
}
export const isSure = (m: Model, unmade: Unmade | null): boolean => unmade !== null && m.local.sure === unmade.id;

/** The same for its key. */
export function endsByKey(m: Model, send: Send<Shape>): boolean {
  const now = handNow.get();
  const unmade = unmadeOf(m, now === null || now.by === "read" ? null : heldNow(m, now));
  return ends(m, send, unmade, isSure(m, unmade));
}

/** What END TURN hears of a press before it does anything: `down` is read as it goes down, on it or on what presses it for her, for the hand lays its card back before the click is heard. */
export function useEnds(m: Model, send: Send<Shape>, unmade: Unmade | null, can: boolean): { readonly down: () => void; readonly click: (e: MouseEvent) => void } {
  const was = useRef<readonly [Unmade | null, boolean] | null>(null);
  return {
    down: () => void (was.current = [unmade, isSure(m, unmade)]),
    click: (e) => {
      const [of, sure] = was.current ?? [unmade, isSure(m, unmade)];
      was.current = null;
      if (!can || ends(m, send, of, sure)) return;
      e.preventDefault();
      e.stopPropagation();
    },
  };
}

/** The turn's sum in pencil: what would come of it, and what has still to be done for that; or, END TURN pressed, that it has not happened. */
export function Pencil(props: { readonly rect: Rect; readonly wins: boolean; readonly unmade: Unmade; readonly sure: boolean; readonly onClick: () => void }) {
  const { rect, unmade, sure } = props;
  const more = 18;
  return (
    <div data-region="verdict" data-pencil={props.wins ? "wins" : ""} role="status" onClick={props.onClick} className="display" style={{ cursor: "pointer", ...at({ ...rect, y: rect.y - more, h: rect.h + more }), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5, boxSizing: "border-box", border: "2.5px dashed var(--ink)", borderRadius: 12, background: "color-mix(in srgb, var(--paper) 55%, transparent)", color: "var(--ink)", fontWeight: 850, lineHeight: 1, whiteSpace: "nowrap" }}>
      {props.wins && !sure && (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 23, letterSpacing: 0.6 }}>
          <Glyph name="strike" size={21} />
          YOU WIN
        </span>
      )}
      <span style={{ fontSize: sure ? 20 : 17, whiteSpace: "normal", textAlign: "center", padding: "0 8px" }}>{sure ? unmade.line : unmade.once}</span>
    </div>
  );
}

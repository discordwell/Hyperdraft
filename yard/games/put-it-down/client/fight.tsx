// The fight's page: the landing (../fight/board.tsx), the hand under it, and END TURN, which says what your health will be
// before it is pressed. While a card is held or a rung pointed at, both show the turn with it done.

import { useEffect, useRef, useState } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Hand } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import { layHand } from "../../../packages/shell/src/ui/hand/lay.ts";
import { useHandNow } from "../../../packages/shell/src/ui/hand/now.ts";
import type { HandCard } from "../../../packages/shell/src/ui/hand/plays.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Board, endsOf, placesOf, playOf, tried } from "../fight/board.tsx";
import type { Observation } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { over } from "../fight/beam.ts";
import type { Fight } from "../fight/door.ts";
import { cardOf, costNow, whyNot } from "../fight/door.ts";
import { CARDS } from "../fight/cards.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { pageTakenBy } from "../../../packages/shell/src/app/keys.ts";
import { drags } from "../../../packages/shell/src/ui/drag.ts";
import { wiki } from "../../../packages/shell/src/wiki/store.ts";
import { FIGHT, endsAt } from "./engine.ts";
import { Key } from "./key.tsx";
import { INK } from "./skin.tsx";
import { pointsAt } from "./lesson.ts";
import type { Props } from "./parts.tsx";
import { BAR_H, Bar, Behind, faceOf, key, uidOf } from "./parts.tsx";

/** His keys lie to the left and hers to the right, as the low and the high ones do. */
const pitch = (id: string): number => ({ his: 0, both: 1, hers: 2 })[CARDS[id]!.by];
const HAND = { h: 250, w: 186, whole: 140, gap: 3 } as const;
/** A key pointed at, whole and larger: its words are read there. */
const RAISED = { w: 226, h: 304 } as const;
/** The room at the ends of the hand's row: the piles at its left, UNDO with END TURN at its right. A full hand comes out of the middle and up to the piles. */
const PILES = 120, SIDE = 276;
const rowAt = (n: number, w: number): { readonly x: number; readonly w: number } => {
  const x = Math.max(PILES, Math.min(SIDE, w - SIDE - n * (HAND.w + HAND.gap)));
  return { x, w: w - SIDE - x };
};
/** END TURN is as wide as the longest it says, so that it stands still under the hand. */
const END_W = 176;

function Counter(props: { readonly glyph: string; readonly n: string; readonly title: string; readonly line: string; readonly open?: () => void; readonly control?: string }) {
  const tip = useTip({ title: props.title, line: props.line });
  const look = { display: "inline-flex", alignItems: "center", gap: 8, fontSize: "var(--fs-xl)" } as const;
  const says = <><Glyph name={props.glyph} size={26} />{props.n}</>;
  return props.open === undefined ? <span {...tip} role="img" aria-label={`${props.title} ${props.n}`} className="display" style={look}>{says}</span> : <button type="button" {...tip} data-control={props.control} aria-label={`${props.title} ${props.n}`} className="display" onClick={props.open} style={{ ...look, padding: "0 10px", minHeight: 40 }}>{says}</button>;
}

/** What the keys of the hand lie in: the piano's own front, as on every other page (front.tsx), its board, the red felt under it, and the bed. */
const Bed = ({ top }: { readonly top: number }) => (
  <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top, bottom: 0, pointerEvents: "none", background: `linear-gradient(180deg, #34323c 0, ${INK.lacquer} 22px, #221f29 60%, ${INK.lacquer} 100%)`, borderTop: "3px solid #4a4852", boxShadow: "0 -10px 24px -8px rgba(23,22,27,.55)" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 34, height: 5, background: INK.rust }} />
  </div>
);

/** In the lesson: what the step speaks of is ringed, and an end that is to be dragged shows which way. */
function Points() {
  const said = useStore().lesson();
  const it = said === null ? undefined : pointsAt(said.at);
  if (it === undefined) return null;
  const hides = it.hides === undefined ? "" : `:is(${it.hides}) { visibility: hidden; }`;
  if (said!.waits === null) return <style>{hides}</style>;
  const s = said!.waits === "end" ? '[data-control="end-turn"]' : it.points;
  const go = it.pull === "down" ? 1 : -1;
  return (
    <style>{`${hides}
@keyframes pid-point { from { outline-color: var(--focus); outline-offset: 4px; } to { outline-color: transparent; outline-offset: 16px; } }
:is(${s}) { outline: 4px solid var(--focus); animation: pid-point 1.1s ease-out infinite; border-radius: 12px; }
[data-end]:is(${s}) { border-radius: 50% !important; }
${it.pull === undefined ? "" : `@keyframes pid-pull { from { transform: translateY(0); opacity: 0.95; } 70% { opacity: 0.8; } to { transform: translateY(${go * 120}px); opacity: 0; } }
:is(${s})::after { content: ""; position: absolute; inset: -4px; border-radius: 50%; border: 4px solid var(--focus); animation: pid-pull 1.5s ease-in-out infinite; pointer-events: none; }`}
`}</style>
  );
}

/**
 * The one press that loses the run is asked once more, on END TURN itself (engine.ts `endsAt`). `asks` is whether the question stands; `first`
 * takes a press and says whether it was the asking one, which ends nothing. `other`: the player is about something else, a key of his hand or an end.
 */
function useLastPress(...other: readonly (string | number | null)[]): { readonly asks: boolean; readonly first: () => boolean } {
  const store = useStore();
  const [asked, setAsked] = useState<number | null>(null);
  const first = (): boolean => {
    // Read from the run itself: a press may come while the page still plays the act before it. One that only skips what others do is no answer.
    const run = store.currentSession();
    const page = (run?.obs() as Observation<Mine> | undefined)?.page;
    if (run === null || page === undefined || !("at" in page) || page.at !== "fight" || store.interceptsInput() || store.isInert()) return false;
    if (endsAt(asked, run.revision, page.fight as Fight)) return false;
    setAsked(run.revision);
    return true;
  };
  useEffect(() => setAsked(null), other);
  // The key that ends a turn is index.tsx's and sends it at once: the press that only asks is taken here, before the page's own keys hear it.
  useEffect(() => {
    const press = (e: KeyboardEvent): void => {
      if (e.key.toLowerCase() !== "e" || e.repeat || e.metaKey || e.altKey || e.ctrlKey || wiki.isOpen() || pageTakenBy(store) !== null || drags.get() !== null) return;
      if (first()) e.stopPropagation(), e.preventDefault();
    };
    window.addEventListener("keydown", press, { capture: true });
    return () => window.removeEventListener("keydown", press, { capture: true });
  });
  return { asks: asked !== null && asked === store.currentSession()?.revision, first };
}

export function FightPage(props: Props) {
  const { model: m, send, box: { size: { w, h } } } = props;
  const held = useHandNow((n) => (n === null || n.by === "read" ? null : (n.key as string | null)));
  // The act that ends a fight leaves no moment behind it: the last one stands until the next page comes.
  const last = useRef(m.view?.moment ?? null);
  const [look, setLook] = useState<string | null>(null);
  const shown = m.view?.moment ?? last.current;
  last.current = shown;
  // While a step plays, the floor shows its moments; once the player can act, the turn as it would end now.
  const now = !m.shell.busy && m.legal.size > 0;
  const { asks, first } = useLastPress(held, look, m.local.up);
  if (shown === null) return null;
  const f = shown.fight;
  const then = now && over(f) === null ? tried(f, (held ?? look)?.slice(FIGHT.length) ?? null) : null;
  const top = h - HAND.h - 36;
  // In the lesson its words stand at the top of the page, where somebody's head and number are: all of it stands lower, and the hand is nearly empty.
  const board: Rect = { x: 16, y: BAR_H + 12 + (f.lesson ? 96 : 0), w: w - 32, h: top - BAR_H - 24 };
  const plays = now ? [...m.legal].flatMap((k) => ((play) => (play === null ? [] : [{ ...play, key: key(k) }]))(playOf(k.slice(FIGHT.length)))) : [];
  const cards = [...f.hand].sort((a, b) => pitch(cardOf(f, a).id) - pitch(cardOf(f, b).id)).map((uid): HandCard => {
    const { id, level } = cardOf(f, uid);
    // A key that came back in this turn costs more, and shows it.
    const cost = costNow(f, uid);
    const face = { ...faceOf(id, level, uidOf(uid)), cost: cost === null ? null : cost[0] + cost[1] };
    const ways = plays.filter((x) => x.uid === uid);
    return { uid: face.uid, face, ways, waits: !now, why: ways.length > 0 || !now ? undefined : (whyNot(f, uid) ?? "It can't be played.") };
  });
  const row = rowAt(cards.length, w);
  const lost = f.down !== null || (then !== null && then.end.down !== null);
  const has = f.reach[0] + f.reach[1];
  const left = then === null || lost ? has : then.end.reach[0] + then.end.reach[1];
  const pile = (glyph: string, n: number, title: string, line: string, drawer: string) => <Counter glyph={glyph} n={String(n)} title={title} line={line} control={drawer} open={() => send({ kind: "drawer", open: drawer })} />;
  return (
    <div data-region="fight" style={{ position: "absolute", inset: 0 }}>
      <Points />
      <Behind picture="bg/fight" w={w} h={h} />
      <Bar {...props} />
      <Board shown={shown} then={then} rect={board} glides={levelOf(m.shell.settings.motion) !== "off"} prefix={FIGHT} look={setLook} press={(k) => send({ kind: "act", key: key(k) })} />
      <Bed top={top - 2 + (f.lesson ? 100 : 0)} />
      <div className="col" style={{ position: "absolute", left: 24, bottom: 24, gap: 10, alignItems: "flex-start" }}>
        {pile("draw", f.draw.length, "Draw pile", "Keys still to draw.", "draw")}
        {pile("discard", f.gone.length, "Discard pile", "Keys that were played, or left over at the end of a turn.", "gone")}
      </div>
      <div className="row" style={{ position: "absolute", right: 20, bottom: 24, alignItems: "center", gap: 10, flexWrap: "nowrap" }}>
        <UndoButton />
        {/* The second click of a double click is the same press, and answers nothing. */}
        <span style={{ display: "flex" }} onClickCapture={(e) => { if (first() || (asks && e.detail > 1)) e.stopPropagation(); }}>
          <ActionButton actionKey={`${FIGHT}end`} moveOn="end-turn" control="end-turn" label={asks ? "Press again: it stays here" : undefined} style={{ ...(asks ? { background: "var(--paper)", color: "var(--hot)", borderColor: "var(--hot)" } : lost ? { background: "var(--hot)", color: "var(--paper)" } : now ? { background: INK.ivory, color: INK.lacquer, borderColor: INK.bone } : {}), minWidth: END_W, minHeight: 72, fontSize: "var(--fs-xl)", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
            <span>{asks ? "PRESS AGAIN:" : "END TURN"}</span>
            {asks ? <span style={{ fontSize: "var(--fs-lg)" }}>IT STAYS HERE</span> : <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-lg)", color: left < has && !lost ? "var(--hot)" : undefined }}>{lost ? <Glyph name="putdown" size={30} /> : then !== null && over(then.end) === "won" ? <Glyph name="home" size={28} /> : <><Glyph name="health" size={18} />{left < has ? `${has} \u2192 ${left}` : has}{then !== null && f.lid.includes("cake") && !then.end.lid.includes("cake") && <Glyph name="cakegoes" size={24} />}</>}</span>}
          </ActionButton>
        </span>
      </div>
      <Hand
        cards={cards}
        up={m.local.up}
        onUp={(up) => send({ kind: "local", msg: { up } })}
        row={{ ...row, y: top + 18, h: HAND.h }}
        spots={layHand(cards.length, row.w, { ...HAND, raised: RAISED.w }).map((spot) => ({ ...spot, lifted: RAISED }))}
        table={{ rect: board, says: "the piano" }}
        places={[...placesOf(f, board), ...(plays.some((x) => x.at.startsWith("end-")) ? endsOf(f, board) : [])]}
        draw={({ face }, at, how) => <Key face={face} w={at.w} h={at.h} zone="hand" playable={how.playable} selected={how.up || how.picked} tips sight={at.narrow ? at.inSight : undefined} />}
        look={(card, how, _close, place) => {
          const it = <Key face={{ ...card.face, uid: -1 }} w={RAISED.w} h={RAISED.h} zone="peek" playable={how.playable} selected={how.up || how.picked} tips />;
          return place !== null ? it : <div style={{ position: "absolute", left: (w - RAISED.w) / 2, top: Math.max(BAR_H, top - RAISED.h - 8), zIndex: 9 }}>{it}</div>;
        }}
        // Held over somebody it hangs below him, small: his face and what will be left stay in sight.
        heldOver={(place) => (place.startsWith("who-") ? { w: 96, h: 128, above: -128 - 84 } : { w: 130, h: 175, above: 8 })}
        ghost={{ w: 130, h: 175 }}
      />
    </div>
  );
}

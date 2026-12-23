// The fight's page: the landing (../fight/board.tsx), the hand under it, and END TURN, which says what your health will be
// before it is pressed. While a card is held or a rung pointed at, both show the turn with it done.

import { useRef, useState } from "react";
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
import { Board, placesOf, playOf, tried } from "../fight/board.tsx";
import { over } from "../fight/beam.ts";
import { cardOf, costOf } from "../fight/door.ts";
import { CARDS } from "../fight/cards.ts";
import { FIGHT } from "./engine.ts";
import { Key } from "./key.tsx";
import type { Props } from "./parts.tsx";
import { BAR_H, Bar, Behind, faceOf, key, uidOf } from "./parts.tsx";

/** His keys lie to the left and hers to the right, as the low and the high ones do. */
const pitch = (id: string): number => ({ his: 0, both: 1, hers: 2 })[CARDS[id]!.by];
const HAND = { h: 250, w: 186, whole: 140, gap: 3 } as const;
/** The room at each end of the hand's row: the piles, and UNDO with END TURN. */
const SIDE = 260;

function Counter(props: { readonly glyph: string; readonly n: string; readonly title: string; readonly line: string; readonly open?: () => void; readonly control?: string }) {
  const tip = useTip({ title: props.title, line: props.line });
  const look = { display: "inline-flex", alignItems: "center", gap: 8, fontSize: "var(--fs-xl)" } as const;
  const says = <><Glyph name={props.glyph} size={26} />{props.n}</>;
  return props.open === undefined ? <span {...tip} role="img" aria-label={`${props.title} ${props.n}`} className="display" style={look}>{says}</span> : <button type="button" {...tip} data-control={props.control} aria-label={`${props.title} ${props.n}`} className="display" onClick={props.open} style={{ ...look, padding: "0 10px", minHeight: 40 }}>{says}</button>;
}

export function FightPage(props: Props) {
  const { model: m, send, box: { size: { w, h } } } = props;
  const held = useHandNow((n) => (n === null || n.by === "read" ? null : (n.key as string | null)));
  // The act that ends a fight leaves no moment behind it: the last one stands until the next page comes.
  const last = useRef(m.view?.moment ?? null);
  const [look, setLook] = useState<string | null>(null);
  const shown = m.view?.moment ?? last.current;
  last.current = shown;
  if (shown === null) return null;
  const f = shown.fight;
  // While a step plays, the floor shows its moments; once the player can act, the turn as it would end now.
  const now = !m.shell.busy && m.legal.size > 0;
  const then = now && over(f) === null ? tried(f, (held ?? look)?.slice(FIGHT.length) ?? null) : null;
  const top = h - HAND.h - 36;
  const board: Rect = { x: 16, y: BAR_H + 12, w: w - 32, h: top - BAR_H - 24 };
  const plays = now ? [...m.legal].flatMap((k) => ((play) => (play === null ? [] : [{ ...play, key: key(k) }]))(playOf(k.slice(FIGHT.length)))) : [];
  const short = (cost: readonly [number, number] | null): string => (cost === null ? "It can't be played." : cost[0] > f.arms[0] ? `He has ${f.arms[0]} strength left, and it costs him ${cost[0]}.` : cost[1] > f.arms[1] ? `She has ${f.arms[1]} strength left, and it costs her ${cost[1]}.` : "Nobody stands on it.");
  const cards = [...f.hand].sort((a, b) => pitch(cardOf(f, a).id) - pitch(cardOf(f, b).id)).map((uid): HandCard => {
    const { id, level } = cardOf(f, uid);
    const face = faceOf(id, level, uidOf(uid));
    const ways = plays.filter((x) => x.uid === uid);
    return { uid: face.uid, face, ways, waits: !now, why: ways.length > 0 || !now ? undefined : short(costOf(id, level)) };
  });
  const has = f.reach[0] + f.reach[1];
  const left = then === null ? has : then.end.down !== null ? 0 : then.end.reach[0] + then.end.reach[1];
  const pile = (glyph: string, n: number, title: string, line: string, drawer: string) => <Counter glyph={glyph} n={String(n)} title={title} line={line} control={drawer} open={() => send({ kind: "drawer", open: drawer })} />;
  return (
    <div data-region="fight" style={{ position: "absolute", inset: 0 }}>
      <Behind picture="bg/fight" w={w} h={h} />
      <Bar {...props} />
      <Board shown={shown} then={then} rect={board} glides={levelOf(m.shell.settings.motion) !== "off"} prefix={FIGHT} look={setLook} press={(k) => send({ kind: "act", key: key(k) })} />
      <div className="col" style={{ position: "absolute", left: 24, bottom: 24, gap: 10, alignItems: "flex-start" }}>
        {pile("draw", f.draw.length, "Draw pile", "Cards still to draw.", "draw")}
        {pile("discard", f.gone.length, "Discard pile", "Played and spent cards.", "gone")}
      </div>
      <div className="row" style={{ position: "absolute", right: 20, bottom: 24, alignItems: "center", gap: 10, flexWrap: "nowrap" }}>
        <UndoButton />
        <ActionButton actionKey={`${FIGHT}end`} moveOn="end-turn" control="end-turn" style={{ minWidth: 156, minHeight: 72, fontSize: "var(--fs-xl)", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
          <span>END TURN</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-lg)", color: left < has ? "var(--focus)" : undefined }}><Glyph name="health" size={18} />{then?.end.down != null ? "IT IS DOWN" : left < has ? `${has} to ${left}` : has}</span>
        </ActionButton>
      </div>
      <Hand
        cards={cards}
        up={m.local.up}
        onUp={(up) => send({ kind: "local", msg: { up } })}
        row={{ x: SIDE, y: top + 18, w: w - 2 * SIDE, h: HAND.h }}
        spots={layHand(cards.length, w - 2 * SIDE, HAND)}
        table={{ rect: board, says: "the landing" }}
        places={placesOf(f, board)}
        draw={({ face }, at, how) => <Key face={face} w={at.w} h={at.h} zone="hand" playable={how.playable} selected={how.up || how.picked} tips />}
        ghost={{ w: 130, h: 175 }}
      />
    </div>
  );
}

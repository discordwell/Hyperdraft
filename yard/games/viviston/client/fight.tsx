// The fight's place on the page. The board that is chosen takes the place of `Board`; round it stand the bar, UNDO and
// the end of the turn, which are the same whatever fight is played. Until then a plain table that can be played by mouse.

import type { ComponentType } from "react";
import type { CardInDeck } from "../rules/types.ts";
import type { ActionKey, DesignBox } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useState } from "react";
import { PartCard } from "./card.tsx";
import type { Fought } from "./engine.ts";
import { FIGHT, nameOf } from "./engine.ts";
import { under } from "./her-layer.tsx";
import { Box, FoeShape, Hand, Mark } from "./marks.tsx";
import type { Props } from "./parts.tsx";
import { Page, isPhone } from "./parts.tsx";
import { FIGHT as WORDS } from "./words.ts";

export type BoardProps = {
  /** What the door's `see` shows. While an act plays, the fight as it was before it. */
  readonly see: unknown;
  /** The fight the playing act leads to; null once the fight is over. */
  readonly next: unknown;
  /** The act playing now, or the last one played; `n` counts them. */
  readonly played: { readonly n: number; readonly step: Fought } | null;
  /** Milliseconds since that act began to play; null when nothing plays. */
  readonly clock: () => number | null;
  /** The fight's keys that can be sent now. */
  readonly legal: ReadonlySet<string>;
  readonly act: (key: string) => void;
  readonly box: DesignBox;
  /** The layer behind the page, for the board's canvas: it fills the window. */
  readonly under: () => HTMLElement;
};
/** What a fight brings to the page. */
export type FightBoard = {
  readonly View: ComponentType<BoardProps>;
  /** How long an act plays before the page goes on, in ms. */
  ms(step: Fought): number;
};

/** What the stand-in fight shows (`rules/stand-in.ts` `see`). */
type See = {
  readonly turn: number; readonly guard: number; readonly free: number; readonly hands: number; readonly containers: number; readonly hand: readonly CardInDeck[]; readonly pile: number; readonly used: number;
  readonly foes: readonly { readonly id: string; readonly kind: string; readonly blood: number; readonly max: number; readonly plan: number; readonly held: number; readonly gone: boolean }[];
};
function Table({ see: seen, legal, act, box }: BoardProps) {
  const see = seen as See;
  const [picked, setPicked] = useState<string | null>(null);
  const phone = isPhone(box);
  const plays = (uid: string): readonly string[] => [...legal].filter((k) => k === `play:${uid}` || k.startsWith(`play:${uid}:`));
  const aim = picked !== null && see.hand.some((c) => c.uid === picked) ? picked : null;
  const w = phone ? 116 : Math.min(190, (box.size.w - 420) / Math.max(5, see.hand.length) - 14);
  return (
    <div className="hf-table">
      <div className="hf-foes">
        {see.foes.map((f) => {
          const target = aim !== null && legal.has(`play:${aim}:${f.id}`);
          const down = f.blood <= 0;
          return (
            <section key={f.id} className="hf-foe-at" data-down={down} data-gone={f.gone} data-target={target} data-control={`foe-${f.id}`} data-solid="" role="button" tabIndex={0} onClick={() => { if (target) { act(`play:${aim}:${f.id}`); setPicked(null); } }}>
              <FoeShape id={f.kind} w={phone ? 96 : 230} />
              <b className="hf-order">{nameOf(f.kind)}</b>
              <span className="hf-vessel"><i style={{ width: `${(100 * f.blood) / f.max}%` }} /></span>
              <span>{f.blood}/{f.max} {!down && <em className="hf-bad">hits {f.plan}</em>}{f.held > 0 && <> <Hand size={16} />{f.held}</>}{f.gone && " adrift"}</span>
              <span className="hf-row">
                {(["grip", "throw", "drop"] as const).map((what) => legal.has(`${what}:${f.id}`) && <button key={what} type="button" className="hf-plain" data-control={`${what}-${f.id}`} onClick={(e) => { e.stopPropagation(); act(`${what}:${f.id}`); }}>{what === "throw" ? <>Throw <Box i={1} size={11} /></> : what === "grip" ? "Grip" : "Let go"}</button>)}
              </span>
            </section>
          );
        })}
      </div>
      <p className="hf-state"><span>{Array.from({ length: see.hands }, (_, i) => <Hand key={i} size={phone ? 18 : 28} open={i >= see.free} />)}</span><b>{see.guard} stopped</b><small>Turn {see.turn}. {WORDS.note}</small></p>
      <div className="hf-hand-row">
        {see.hand.map((c) => {
          const can = plays(c.uid);
          return <button key={c.uid} type="button" className="hf-take" data-picked={aim === c.uid} data-control={`card-${c.uid}`} disabled={can.length === 0} onClick={() => { if (can[0] === `play:${c.uid}`) { act(can[0]); setPicked(null); } else setPicked(aim === c.uid ? null : c.uid); }}><PartCard card={c} w={w} tall={phone ? 1.02 : 1.3} /></button>;
        })}
      </div>
    </div>
  );
}
export const board: FightBoard = { View: Table, ms: () => 0 };

export function FightPage(props: Props) {
  const { box, model, send } = props;
  const store = useStore();
  const end = useTip({ ...WORDS.end, key: "E" });
  const page = model.obs?.page;
  if (page === undefined || !("at" in page) || page.at !== "fight") return null;
  const next = model.newest?.page;
  const phone = isPhone(box);
  const { w, h } = box.size;
  return (
    <Page {...props} at="fight" stand={{ x: w * 0.3, y: h * (phone ? 0.36 : 0.36), w: w * 0.62 }} foot={<ActionButton actionKey={`${FIGHT}end`} className="hf-go" control="end-turn" moveOn="end-turn" tip={end}>{WORDS.end.title}<Mark name="go" size={18} /></ActionButton>}>
      <board.View
        see={page.fight}
        next={next !== undefined && "at" in next && next.at === "fight" ? next.fight : null}
        played={model.local.played}
        clock={() => { const at = store.replayer.progress(); return at === null ? null : at.t / at.factor; }}
        legal={new Set([...model.legal].flatMap((k) => (k.startsWith(FIGHT) ? [k.slice(FIGHT.length)] : [])))}
        act={(key) => send({ kind: "act", key: `${FIGHT}${key}` as ActionKey })}
        box={box}
        under={() => under().sheet}
      />
    </Page>
  );
}

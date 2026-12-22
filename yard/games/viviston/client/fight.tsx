// The fight's place on the page: the board (`fight/board.tsx`), and round it the bar, UNDO and the end of the turn.

import { useState } from "react";
import type { ActionKey, DesignBox } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Fought } from "./engine.ts";
import { FIGHT } from "./engine.ts";
import { Board, ms, useLifted } from "./fight/board.tsx";
import { under } from "./her-layer.tsx";
import { Mark } from "./marks.tsx";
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
/** `ms`: how long an act plays before the page goes on. */
export const board: { ms(step: Fought): number } = { ms };

export function FightPage(props: Props) {
  const { box, model, send } = props;
  const store = useStore();
  const end = useTip({ ...WORDS.end, key: "Space" });
  const [lifted, lift] = useLifted();
  // The lights that burn now, as the board plays them: the row at the top goes by these while she fights.
  const [lights, burn] = useState<number | null>(null);
  const page = model.obs?.page;
  if (page === undefined || !("at" in page) || page.at !== "fight") return null;
  const next = model.newest?.page;
  const phone = isPhone(box);
  const { w, h } = box.size;
  return (
    <Page {...props} model={lights === null ? model : { ...model, purse: { ...model.purse, lights } }} at="fight" stand={{ x: w * 0.5, y: h * (phone ? 0.54 : 0.57), w: w * 0.8 }} without="touch" bare hidden={lifted} foot={<ActionButton actionKey={`${FIGHT}end`} className="hf-go" control="end-turn" moveOn="end-turn" tip={end}>{WORDS.end.title}<Mark name="go" size={18} /></ActionButton>}>
      <Board
        see={page.fight}
        next={next !== undefined && "at" in next && next.at === "fight" ? next.fight : null}
        played={model.local.played}
        clock={() => { const at = store.replayer.progress(); return at === null ? null : at.t / at.factor; }}
        legal={new Set([...model.legal].flatMap((k) => (k.startsWith(FIGHT) ? [k.slice(FIGHT.length)] : [])))}
        act={(key) => send({ kind: "act", key: `${FIGHT}${key}` as ActionKey })}
        box={box}
        under={() => under().her.parentElement as HTMLElement}
        containers={page.at === "fight" ? model.obs?.containers ?? 0 : 0}
        lifted={lift}
        lights={burn}
      />
    </Page>
  );
}

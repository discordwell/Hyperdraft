// The fight's place on the page: the board (`fight/board.tsx`), and round it the bar, UNDO and the end of the turn.

import { useState } from "react";
import type { ActionKey, DesignBox } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Fought } from "./engine.ts";
import { FIGHT } from "./engine.ts";
import { fighting } from "./bar.ts";
import type { Living } from "./fight/board.tsx";
import { Board, ms, useLifted } from "./fight/board.tsx";
import { rules } from "./fight/rules.ts";
import type { Fight } from "./fight/seam.ts";
import { under } from "./her-layer.tsx";
import { Mark } from "./marks.tsx";
import type { Props } from "./parts.tsx";
import { Page, isPhone } from "./parts.tsx";
import type { Will } from "./point.ts";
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
  // When nobody stands there any more the button says what the press does (asked for so by the lead, 2026-12-22).
  const now = model.obs?.page, fight = now !== undefined && "at" in now && now.at === "fight" ? (now.fight as unknown as Fight) : null, over = fight === null ? null : rules.over(fight), words = WORDS[over ?? "end"];
  const dims = fight !== null && over === null && rules.dims(fight);
  // No hand has an order left but to let go or to be pulled elsewhere, which costs nothing: the button is what comes next (asked for so by the lead, 2026-12-23).
  const orders = [...model.legal].flatMap((k) => (k.startsWith(FIGHT) ? [k.slice(FIGHT.length).split(":")[0] ?? ""] : [])), spent = over === null && orders.includes("end") && orders.every((verb) => ["end", "drop", "put", "sit"].includes(verb));
  const end = useTip({ ...words, ...(dims ? { line: WORDS.dims.line((fight.city ?? 0) > 0) } : {}), key: "Space" });
  const [lifted, lift] = useLifted();
  // What the board shows at this moment, and what will be different when the turn ends: the bar goes by it while she fights.
  // What her blood comes to is said large on the board, and would push the whole bar about.
  const [live, tell] = useState<{ readonly now: Living; readonly goes: Will } | null>(null);
  const page = model.obs?.page;
  if (page === undefined || !("at" in page) || page.at !== "fight") return null;
  const next = model.newest?.page;
  const phone = isPhone(box);
  const { w, h } = box.size;
  return (
    <Page {...props} model={{ ...model, purse: fighting(model.purse, live?.now ?? null) }} {...(live === null ? {} : { goes: live.goes })} at="fight" stand={{ x: w * 0.5, y: h * (phone ? 0.54 : 0.57), w: w * 0.8 }} without="touch" bare hidden={lifted} foot={<ActionButton actionKey={`${FIGHT}end`} className={spent ? "hf-go hf-next" : "hf-go"} control="end-turn" moveOn="end-turn" tip={end}>{dims ? <span className="hf-dims">{words.title}<small>{WORDS.dims.mark}</small></span> : words.title}<Mark name="go" size={18} /></ActionButton>}>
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
        living={(now, { blood: _, ...goes }) => tell({ now, goes })}
      />
      {/* Her blood, and what it comes to: no card stands on it, not even that of Undo right under it. */}
      <i data-tip-clear="" aria-hidden="true" style={{ position: "absolute", left: 0, bottom: h * (phone ? 0.14 : 0.09), width: w * (phone ? 0.175 : 0.23), height: h * (phone ? 0.31 : 0.175), pointerEvents: "none" }} />
    </Page>
  );
}

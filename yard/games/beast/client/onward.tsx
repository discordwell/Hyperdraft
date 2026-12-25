// The page between the Doorman's fight and SCP-3125's (2026-12-25, as asked, BRIEF 5.169; mechanics/cage/gate.ts `goesOn`):
// he is shut in for good, and the Beast is asked whether he goes on with Ruth or takes the win. A plain page for the two
// buttons alone: the scene that belongs here, its pictures and what the two of them say, takes its place.
//
// A press marks a button and a second one takes it, so nobody sets out by accident.

import type { MouseEvent } from "react";
import { useState } from "react";
import type { ActionKey, DesignBox } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { CAGE } from "../mechanics/types.ts";
import { ENTER, LEAVE } from "../mechanics/cage/gate.ts";
import { WARN } from "./cage.tsx";
import type { BeastObs, GlyphName, Model } from "./shape.tsx";
import { pageObs } from "./table.tsx";

/** What a loss in there takes, in the colour of harm (its words as asked, 2026-12-24). */
const RISKS_WIN = "Risks your win";

/** The two ways as the board lists them, or null where he is not asked. */
export function onwardOf(o: BeastObs | null): { readonly enter: Way; readonly leave: Way } | null {
  if (o === null || o.run.onward === undefined || o.screen.view !== "board") return null;
  const way = (payload: string): Way | undefined => (o.screen.view === "board" ? o.screen.hub?.find((h) => (h.key as string) === `mech:${CAGE}:${payload}`) : undefined);
  const enter = way(ENTER), leave = way(LEAVE);
  return enter === undefined || leave === undefined ? null : { enter, leave };
}
type Way = { readonly key: unknown; readonly name: string; readonly gives?: string; readonly price: string };

export function Onward(props: { readonly model: Model; readonly box: DesignBox }) {
  const o = pageObs(props.model);
  const ways = onwardOf(o);
  const [marked, mark] = useState<string | null>(null);
  if (o === null || ways === null) return null;
  const heals = o.run.maxHp - o.run.hp;
  const phone = props.box.form === "phone";
  return (
    <div data-region="onward" style={{ position: "absolute", inset: 0, display: "flex", flexDirection: phone ? "row" : "column", alignItems: "center", justifyContent: "center", gap: phone ? 16 : 24, background: "#0b0a12" }}>
      <WayOn way={ways.enter} marked={marked === ENTER} mark={() => mark(ENTER)} phone={phone} signs={[...(heals > 0 ? [{ glyph: "health", says: `+${heals}` } as const] : []), { glyph: "deck", says: String(o.run.deck.length) }, { glyph: "fight", says: "×2" }]} risk={RISKS_WIN} />
      <WayOn way={ways.leave} marked={marked === LEAVE} mark={() => mark(LEAVE)} phone={phone} signs={[]} />
    </div>
  );
}

function WayOn(props: { readonly way: Way; readonly marked: boolean; readonly mark: () => void; readonly phone: boolean; readonly signs: readonly { readonly glyph: GlyphName; readonly says: string }[]; readonly risk?: string }) {
  const { way, marked, phone } = props;
  const tip = useTip({ title: way.name, line: [way.gives ?? "", way.price].filter((x) => x !== "").join(" ") });
  const style = { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, width: phone ? 260 : 420, minHeight: phone ? 84 : 96, padding: "10px 16px", fontSize: phone ? 22 : 30, outline: marked ? "3px solid currentColor" : "none", outlineOffset: 4 } as const;
  const face = (
    <>
      <span className="display">{way.name}</span>
      {(props.signs.length > 0 || props.risk !== undefined) && (
        <span className="display" style={{ display: "flex", alignItems: "center", gap: 12, fontSize: phone ? 14 : 18, lineHeight: 1 }}>
          {props.signs.map((s) => <span key={s.glyph} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Glyph name={s.glyph} size={phone ? 16 : 22} />{s.says}</span>)}
          {props.risk !== undefined && <span data-risks="" style={{ ...WARN, padding: "0 4px" }}>{props.risk}</span>}
        </span>
      )}
    </>
  );
  // The first press only marks it: the button under it does not hear of that one.
  const first = (e: MouseEvent): void => (marked ? undefined : (e.preventDefault(), e.stopPropagation(), props.mark()));
  return (
    <div onClickCapture={first}>
      <ActionButton actionKey={way.key as ActionKey} control={`onward-${way.name}`} tip={tip} attrs={{ "aria-pressed": String(marked) }} style={style}>
        {face}
      </ActionButton>
    </div>
  );
}

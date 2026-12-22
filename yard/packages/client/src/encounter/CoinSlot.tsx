// Money on a step (docs/yard/four-dollars/fights.md, part 9; mechanics case/buy.ts): beside the symbols a step takes, a
// coin and its price, in the dashed slot an answer wears (AnswerSlot.tsx). A press pays it and puts 1 on the step, as
// often as you like, and Undo takes it back.

import type { CaseView } from "@yard/mechanics";

import { useStore } from "../shared/app/context.tsx";
import { Sym, chipColours } from "../shared/ui/Sym.tsx";
import { useTapPad } from "../shared/ui/TapPad.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import type { EncounterModel } from "./model.ts";

export function CoinSlot(props: { readonly m: EncounterModel; readonly step: string; readonly reduced: boolean }) {
  const store = useStore();
  const { m } = props;
  const u = m.layout.u;
  const gold = (m.enc.mech?.["case"] as CaseView | undefined)?.gold;
  const words = { title: `${gold?.price ?? 0} gold puts 1 on this`, line: gold?.enough === true ? "Press to pay, as often as you like." : "You have not got it." };
  const tip = useTip(words, { reduced: props.reduced, acts: true });
  const pad = useTapPad(true);
  if (gold === undefined || !gold.steps.some((s) => s.key === props.step)) return null;
  return (
    <button
      type="button"
      {...tip}
      data-coin-of={props.step}
      aria-label={`${words.title}. ${words.line}`}
      onClick={(ev) => {
        ev.stopPropagation();
        if (gold.enough) store.press(`mech:case:buy:${props.step}`);
        else store.setStatus(`That is ${gold.price} gold. You have not got it.`);
      }}
      style={{
        ...chipColours("board"),
        ...({ "--cut": "var(--panel)" } as object),
        background: "var(--panel)",
        color: "var(--paper)",
        border: "var(--stroke) dashed var(--paper)",
        display: "inline-flex",
        alignItems: "center",
        gap: 2 * u,
        height: 25 * u,
        minHeight: 0,
        padding: `0 ${4 * u}px`,
        marginLeft: 4 * u,
        borderRadius: 6 * u,
        cursor: "pointer",
        opacity: gold.enough ? 1 : 0.6,
        zIndex: 1,
        ...pad.style,
      }}
    >
      <Sym name="coin" size={17 * u} />
      <span style={{ fontFamily: "var(--font-display)", fontSize: 19 * u, lineHeight: 1 }}>{gold.price}</span>
      {pad.node}
    </button>
  );
}

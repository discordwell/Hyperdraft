// Money on a step (docs/yard/four-dollars/fights.md, part 9; mechanics case/buy.ts): beside the symbols a step takes, a
// coin and its price, a heart where your own health buys them, or the energy star where that does, in the dashed slot an answer wears
// (AnswerSlot.tsx). A press pays it and puts 1 on the step, as often as you like, and Undo takes it back.

import type { CaseView } from "@yard/mechanics";

import { useStore } from "../shared/app/context.tsx";
import { Sym, chipColours } from "../shared/ui/Sym.tsx";
import { useTapPad } from "../shared/ui/TapPad.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import type { EncounterModel } from "./model.ts";

/** The price in the words the rest of the page uses. */
const PRICE = { gold: (n: number) => `$${n}`, health: (n: number) => `${n} health`, energy: (n: number) => `${n} energy` } as const;
/** What it is paid in, each in its own colour. */
const SYMBOL = { gold: ["coin", "var(--paper)"], health: ["heart", "var(--hot)"], energy: ["energy", "var(--burst)"] } as const;

export function CoinSlot(props: { readonly m: EncounterModel; readonly step: string; readonly reduced: boolean }) {
  const store = useStore();
  const { m } = props;
  const u = m.layout.u;
  const sale = (m.enc.mech?.["case"] as CaseView | undefined)?.sale;
  const pays = sale?.pays ?? "gold";
  const blood = pays === "health";
  const words = { title: `${PRICE[pays](sale?.price ?? 0)} puts 1 on this`, line: sale?.enough !== true ? "You have not got it." : blood ? "Press to give a pint. The next one costs more." : sale.left !== undefined ? `Press to pay, ${sale.left} more ${sale.left === 1 ? "time" : "times"}.` : sale.onceATurn === true ? "Press to pay, once a turn." : "Press to pay, as often as you like." };
  const tip = useTip(words, { reduced: props.reduced, acts: true });
  const pad = useTapPad(true);
  if (sale === undefined || !sale.steps.some((s) => s.key === props.step)) return null;
  return (
    <button
      type="button"
      {...tip}
      data-coin-of={props.step}
      aria-label={`${words.title}. ${words.line}`}
      onClick={(ev) => {
        ev.stopPropagation();
        if (sale.enough) store.press(`mech:case:buy:${props.step}`);
        else store.refuse(`That is ${PRICE[sale.pays](sale.price)}. You have not got it.`);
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
        opacity: sale.enough ? 1 : 0.6,
        zIndex: 1,
        ...pad.style,
      }}
    >
      <Sym name={SYMBOL[pays][0]} size={17 * u} style={{ color: SYMBOL[pays][1] }} />
      <span style={{ fontFamily: "var(--font-display)", fontSize: 19 * u, lineHeight: 1 }}>{blood ? `−${sale.price}` : sale.price}</span>
      {pad.node}
    </button>
  );
}

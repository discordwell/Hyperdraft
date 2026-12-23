// What a man has on him that the fight is about, on the man himself, where a trait's chip under his bar only names it. The
// Bag Man's three carry a bag each against the chest; the one with the money, once you know him, has the coin on his.

import type { EncounterModel } from "./model.ts";
import { Sym } from "../shared/ui/Sym.tsx";

/** By trait: the symbol, and where on him it is, in parts of his height from his feet. */
const ON_HIM: Readonly<Record<string, { readonly sym: "coin"; readonly x: number; readonly up: number }>> = {
  has_the_money: { sym: "coin", x: -0.1, up: 0.6 },
};

export function OnHim(props: { readonly m: EncounterModel }) {
  const { m } = props;
  const l = m.layout;
  return (
    <>
      {m.pv.enemies.flatMap((e, i) => {
        const feet = l.enemyFeet[i];
        const h = l.enemyDrawn[i];
        if (feet === undefined || h === undefined) return [];
        return (m.enc.enemies.find((x) => x.uid === e.uid)?.traits ?? []).flatMap((t) => {
          const mark = ON_HIM[t.id];
          if (mark === undefined) return [];
          const size = Math.max(26, h * 0.15);
          return [
            <span key={`${e.uid}${t.id}`} data-on-him={t.id} aria-hidden="true" className="enc-on-him" style={{ left: feet.x + mark.x * h - size / 2, top: feet.y - mark.up * h - size / 2, width: size, height: size }}>
              <Sym name={mark.sym} size={size * 0.8} />
            </span>,
          ];
        });
      })}
    </>
  );
}

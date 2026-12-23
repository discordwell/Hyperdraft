// A card offered on a phone, read before it is taken: a tap on it lays it large over the page with what it becomes
// beside it, and only the warm button there takes it, buys it or burns it. A tap anywhere else goes back.

import type { ReactNode } from "react";
import { createContext, useContext, useRef, useState } from "react";
import type { ActionKey, CardFace, DesignBox } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { createPortal } from "react-dom";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { paceOf } from "../pace.ts";
import { upgradesOf } from "../table.tsx";
import { takeAway } from "../taken.ts";
import { ReadCard } from "./face.tsx";
import { installPhoneCss, scaled } from "../skin/phone.ts";

installPhoneCss();

export type Offer = {
  readonly face: CardFace;
  /** The card as it is now, where `face` is what it would become. */
  readonly now?: CardFace | undefined;
  readonly k: ActionKey | null;
  /** What the warm button says; absent, the card is only read. */
  readonly deed?: ReactNode;
};

const Reading = createContext<((offer: Offer) => void) | null>(null);
/** Lays an offer over the page, on a phone; null on a desk, where a card is large enough where it lies. */
export const useReading = () => useContext(Reading);

/** The card of `text` 210 by 300 at the largest, side by side with its upgrade and the buttons on the narrowest phone. */
const SIZE = { h: 300, w: 0.7, edge: 14 } as const;

function Sheet({ offer, box, close }: { readonly offer: Offer; readonly box: DesignBox; readonly close: () => void }) {
  const h = Math.min(SIZE.h, box.size.h - 2 * SIZE.edge), w = Math.round(h * SIZE.w);
  const [first, second] = offer.now !== undefined ? [offer.now, offer.face] : [offer.face, upgradesOf(offer.face)?.[0] ?? null];
  const card = (face: CardFace) => <ReadCard face={face} w={w} h={h} zone="sheet" />;
  const pace = paceOf(useStore().getSnapshot()), offered = useRef<HTMLDivElement>(null);
  /** On a page with a picture of its own the card read goes from here; on the sea the page sends its own (turning.ts). */
  const goes = () => {
    const page = document.querySelector<HTMLElement>(".shore:not([data-leaving], [data-sea])");
    if (page !== null && offered.current !== null) takeAway(offered.current, page, pace);
  };
  return createPortal(
    <div className="ph ph-sheet" data-region="card-sheet" style={scaled(box)} onClick={(e) => e.target instanceof Element && e.target.closest("[data-card], button") === null && close()}>
      <div ref={first === offer.face ? offered : undefined}>{card(first)}</div>
      {second !== null && (
        <>
          <span className="ph-becomes" aria-label="upgraded" role="img">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
            {offer.now === undefined && <small>Upgraded</small>}
          </span>
          <div ref={second === offer.face ? offered : undefined}>{card(second)}</div>
        </>
      )}
      <div className="ph-deeds">
        <button type="button" className="quiet" data-control="sheet-back" onClick={close}>
          Back
        </button>
        {offer.deed !== undefined && (
          <ActionButton actionKey={offer.k} className="go" control="sheet-deed" onPressed={() => { goes(); close(); }}>
            <span className="ph-deed">{offer.deed}</span>
          </ActionButton>
        )}
      </div>
    </div>,
    document.querySelector('[data-region="app"]') ?? document.body,
  );
}

/** Round a page whose cards are read before they are taken. */
export function ReadFirst({ box, children }: { readonly box: DesignBox; readonly children: ReactNode }) {
  const [offer, setOffer] = useState<Offer | null>(null);
  if (box.form !== "phone") return children;
  return (
    <Reading.Provider value={setOffer}>
      {children}
      {offer !== null && <Sheet offer={offer} box={box} close={() => setOffer(null)} />}
    </Reading.Provider>
  );
}

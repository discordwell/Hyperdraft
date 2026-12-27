// A card offered on a phone, read before it is taken: a tap on it lays it large over the page with what it becomes
// beside it, and only the warm button there takes it, buys it or burns it. A tap anywhere else goes back.

import type { ReactNode } from "react";
import { createContext, useContext, useRef, useState } from "react";
import type { ActionKey, CardFace, DesignBox } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { createPortal } from "react-dom";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import { pageTakenBy } from "../../../../packages/shell/src/app/keys.ts";
import { paceOf } from "../pace.ts";
import { upgradesOf } from "../table.tsx";
import { takeAway } from "../taken.ts";
import { TURNS, clearOf, fadeAway } from "../turning.ts";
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

/** Where the sheet lies, and a copy of it: over its page or its drawer, and under the corner, so the map and the deck come over it and it is there again after. */
const LIES = { page: "var(--z-inspect)", drawer: "var(--z-dialog)" } as const;
/** The card of `text` 210 by 300 at the largest, side by side with its upgrade and the buttons on the narrowest phone. */
const SIZE = { h: 300, w: 0.7, edge: 14 } as const;
/** A card that is only told of, beside one of that size. */
const TOLD = 0.74;

function Sheet({ offer, box, close }: { readonly offer: Offer; readonly box: DesignBox; readonly close: () => void }) {
  const h = Math.min(SIZE.h, box.size.h - 2 * SIZE.edge), w = Math.round(h * SIZE.w);
  const [first, second] = offer.now !== undefined ? [offer.now, offer.face] : [offer.face, upgradesOf(offer.face)?.[0] ?? null];
  /** An upgrade that is only told of stands back, and the one that is taken has the light. Regression (a new player, 2026-12-27): "Take it" stood beside the better card, and it was the other. */
  const told = offer.now === undefined, card = (face: CardFace, size = 1) => <ReadCard face={face} w={Math.round(w * size)} h={Math.round(h * size)} zone="sheet" />;
  const store = useStore(), pace = paceOf(useSnap()), offered = useRef<HTMLDivElement>(null), sheet = useRef<HTMLDivElement>(null);
  const taken = pageTakenBy(store), on = useRef(taken).current, z = on === null ? LIES.page : LIES.drawer;
  /** The card read goes from here, sewn first where it is made better; what else lies here thins away, and the page behind sends nothing of its own. */
  const goes = () => {
    const page = document.querySelector<HTMLElement>(".shore:not([data-leaving])"), card = offered.current, layer = sheet.current, home = layer?.parentElement;
    if (page === null || card === null || layer === null || home == null || pace === 0) return;
    const sews = page.matches(".shore-study"), nth = [...layer.children].indexOf(card);
    for (const x of page.querySelectorAll("[data-chosen]")) x.removeAttribute("data-chosen");
    page.dataset["sent"] = "";
    const rest = fadeAway(layer, home, TURNS.falls * pace, sews ? TURNS.sews * pace : 0, z);
    takeAway(card, page, pace, { home, sews: sews ? layer.querySelector<HTMLElement>(".card") : null, clear: sews ? clearOf(page) : null });
    const place = rest?.children[nth];
    if (rest == null || !(place instanceof HTMLElement)) return;
    place.style.opacity = "0";
    if (!sews) return;
    // The night over the cove goes, so that Pip is seen at the work, and nothing is left to press while the needle goes.
    rest.animate([{}, { backgroundColor: "transparent", boxShadow: "none" }], { duration: 260 * pace, easing: "ease-in-out", fill: "forwards" });
    for (const more of rest.children) if (more !== place) more.animate([{}, { opacity: 0 }], { duration: 200 * pace, fill: "forwards" });
  };
  const shuts = () => {
    const layer = sheet.current;
    if (layer?.parentElement && pace > 0) fadeAway(layer, layer.parentElement, 240 * pace, 0, z, "linear");
    close();
  };
  return createPortal(
    <div ref={sheet} className="ph ph-sheet" data-region="card-sheet" inert={taken !== on} style={{ ...scaled(box), zIndex: z }} onClick={(e) => e.target instanceof Element && e.target.closest("[data-card], button") === null && shuts()}>
      <div ref={first === offer.face ? offered : undefined} data-taken={first === offer.face ? "" : undefined}>{card(first)}</div>
      {second !== null && (
        <>
          <span className="ph-becomes" aria-label="upgraded" role="img">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
            {told && <small>Once upgraded</small>}
          </span>
          <div ref={second === offer.face ? offered : undefined} data-taken={told ? undefined : ""} data-told={told ? "" : undefined}>{card(second, told ? TOLD : 1)}</div>
        </>
      )}
      <div className="ph-deeds">
        <button type="button" className="quiet" data-control="sheet-back" onClick={shuts}>
          Back
        </button>
        {offer.deed !== undefined && (
          <span data-sheet-act="" style={{ display: "contents" }}>
            <ActionButton actionKey={offer.k} className="go" control="sheet-deed" onPressed={() => { goes(); close(); }}>
              <span className="ph-deed">{offer.deed}</span>
            </ActionButton>
          </span>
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

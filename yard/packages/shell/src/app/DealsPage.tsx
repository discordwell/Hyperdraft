// The first page of a run on Hard for one who is offered deals (2026-12-24, the owner: what stood behind NEW RUN and is a
// real choice "becomes the first page of the run"): the deals laid out with the way on with none beside them, and every one
// he has met on the wall. The title is a press away, and a saved run is safe until one is chosen. A game with a page of its
// own for them gives it (game.ts `DealDress.Page`).

import { PHONE } from "../theme/css.ts";
import { TipButton } from "../ui/Button.tsx";
import { DealOffer, DealWall } from "../ui/Deals.tsx";
import { StreakLine } from "../ui/Past.tsx";
import { useDesignBox, useForm } from "./box.ts";
import { useSnap, useStore } from "./context.tsx";
import { START_WORD } from "./starts.ts";
import { sendOf } from "./store.ts";

/** The way back to the title. */
export function BackButton() {
  const store = useStore();
  return (
    <TipButton words={{ title: "Back", line: "Return to the title." }} data-control="back" onClick={() => store.send({ kind: "title" })}>
      Back
    </TipButton>
  );
}

export function DealsPage() {
  const store = useStore();
  useSnap();
  const phone = useForm() === "phone";
  const high = useDesignBox()?.size.h ?? 0;
  return (
    <div data-region="new-run" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", gap: !phone ? 18 : high < 360 ? 6 : 12, padding: phone ? PHONE.edge : 24, boxSizing: "border-box" }}>
      <div className="row" style={{ gap: 16, alignSelf: "stretch", alignItems: "center", justifyContent: "center", flexWrap: "nowrap" }}>
        {phone && <BackButton />}
        <h2 style={{ fontSize: phone ? "var(--fs-lg)" : "var(--fs-xl)", flex: phone ? 1 : undefined }}>
          {store.game.words.title}, {START_WORD.hard}
        </h2>
      </div>
      {!phone && <StreakLine difficulty="hard" />}
      <DealOffer send={sendOf(store)} style={{ alignSelf: "stretch", ...(phone ? { flex: "0 1 196px", minHeight: 0 } : { minHeight: 280 }) }} />
      {/* On the lowest phones the deals lie over the wall's room. */}
      {!(phone && high < 330) && <DealWall />}
      {!phone && <BackButton />}
    </div>
  );
}

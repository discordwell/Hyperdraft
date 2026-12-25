// A test hook's gallery (SPEC §14.2, `__yard.gallery`): every card in the
// content, plain and (where the Study can make it better) upgraded, and each of them Paired (the PAIRED tab keeps
// the text's foot), drawn by the client's own Card at the sizes the game uses,
// and every lead, plain and soured, as a LeadCard at the sizes a board gives it
// (a lead card has no back, BUILD-WORDS W5), over the page, so an e2e check can
// measure each for cut text. The faces come from core's observe on a run that holds every card and lead; nothing here
// is a rule. Regression (the doubled pool's review, 2026-12-20): the deck named `upgraded` where a card instance holds
// its `tier`, so every face was drawn plain twice and no upgraded face was measured.

import { createRoot } from "react-dom/client";
import type { CardId, GameState } from "@yard/core";
import { newRun, observe, practisable, seed } from "@yard/core";
import type { Store } from "../app/store.ts";
import { StoreContext } from "../app/context.tsx";
import { FrameContext } from "../layout/phone.ts";
import { frameOf } from "../layout/screens.ts";
import { Card, wordsStand } from "../ui/card/Card.tsx";
import { LeadCard } from "../../run/LeadCard.tsx";

export type GallerySize = { readonly w: number; readonly h: number };

/** Mounts the gallery over the page; resolves once it has drawn and every face has had frames to fit. */
export async function mountGallery(store: Store, sizes: readonly GallerySize[], leadSizes: readonly GallerySize[] = []): Promise<void> {
  const game = store.game;
  const base = newRun(game, { seed: seed(1), difficulty: "regular" });
  const deck: Record<number, GameState["run"]["deck"][keyof GameState["run"]["deck"]]> = {};
  let uid = 1;
  for (const id of Object.keys(game.content.cards)) {
    for (const upgraded of practisable(game.content.cards[id as CardId]!) ? [false, true] : [false]) {
      deck[uid] = { uid, card: id, tier: upgraded ? 1 : 0, lifetime: "run", origin: `${uid}` } as never;
      uid++;
    }
  }
  const leadIds = Object.keys(game.content.leads);
  const leads = [false, true].flatMap((soured) => leadIds.map((lead) => ({ lead, lastDay: 12, soured })));
  const state = { ...base, run: { ...base.run, deck, nextCardUid: uid, leads }, screen: { screen: "board" } } as unknown as GameState;
  const obs = observe(game, state);
  const faces = obs.run.deck;
  const boardLeads = obs.screen.view === "board" ? obs.screen.leads : [];
  document.getElementById("yard-gallery")?.remove();
  const host = document.createElement("div");
  host.id = "yard-gallery";
  host.style.cssText = "position:fixed;inset:0;overflow:auto;z-index:1000;background:var(--ink);padding:8px";
  // In the page's own form: a phone's cards are laid out and sized as a phone's.
  const fit = frameOf({ w: window.innerWidth, h: window.innerHeight });
  const frame = fit.ok ? fit.frame : null;
  host.dataset["form"] = frame?.form ?? "desk";
  document.body.appendChild(host);
  createRoot(host).render(
    <FrameContext.Provider value={frame}>
      <StoreContext.Provider value={store}>
        {sizes.map((s) => (
          <div key={`${s.w}x${s.h}`} data-gallery={`${s.w}x${s.h}`} style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
            {[false, true].flatMap((paired) =>
              faces.map((f) => (
                <div key={`${f.uid}${paired ? "p" : ""}`} data-gallery-card={`${f.card}${f.upgraded ? "+" : ""}`} data-gallery-paired={paired} style={{ position: "relative", width: s.w, height: s.h }}>
                  <Card face={f} act={1} w={s.w} h={s.h} paired={paired} wordless={!wordsStand(s.w, s.h)} />
                </div>
              )),
            )}
          </div>
        ))}
        {leadSizes.map((s) => (
          <div key={`lead${s.w}x${s.h}`} data-gallery-leads={`${s.w}x${s.h}`} style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
            {boardLeads.map((l, i) => (
              <div key={i} data-gallery-lead={`${l.lead}${l.soured ? "-soured" : ""}`} style={{ position: "relative", width: s.w, height: s.h }}>
                <LeadCard lead={l} obs={obs} content={game.content} must={false} follow={true} arrived={false} lifting={false} onFollow={() => {}} style={{ left: 0, top: 0, width: s.w, height: s.h }} />
              </div>
            ))}
          </div>
        ))}
      </StoreContext.Provider>
    </FrameContext.Provider>,
  );
  for (let i = 0; i < 20; i++) await new Promise<void>((r) => requestAnimationFrame(() => r()));
}

// A test hook's gallery (SPEC §14.2, `__yard.gallery`): every card in the
// content, plain and upgraded, drawn by the client's own Card at the sizes the
// game uses, over the page, so an e2e check can measure every face for cut
// text. The faces come from core's observe on a run that holds every card;
// nothing here is a rule.

import { createRoot } from "react-dom/client";
import type { GameState } from "@yard/core";
import { newRun, observe, seed } from "@yard/core";
import type { Store } from "../app/store.ts";
import { StoreContext } from "../app/context.tsx";
import { Card } from "../ui/card/Card.tsx";

export type GallerySize = { readonly w: number; readonly h: number };

/** Mounts the gallery over the page; resolves once it has drawn and every face has had frames to fit. */
export async function mountGallery(store: Store, sizes: readonly GallerySize[]): Promise<void> {
  const game = store.game;
  const base = newRun(game, { seed: seed(1), difficulty: "regular" });
  const deck: Record<number, GameState["run"]["deck"][keyof GameState["run"]["deck"]]> = {};
  let uid = 1;
  for (const id of Object.keys(game.content.cards)) {
    for (const upgraded of [false, true]) {
      deck[uid] = { uid, card: id, upgraded, lifetime: "run" } as never;
      uid++;
    }
  }
  const state = { ...base, run: { ...base.run, deck, nextCardUid: uid }, screen: { screen: "board" } } as unknown as GameState;
  const faces = observe(game, state).run.deck;
  document.getElementById("yard-gallery")?.remove();
  const host = document.createElement("div");
  host.id = "yard-gallery";
  host.style.cssText = "position:fixed;inset:0;overflow:auto;z-index:1000;background:var(--ink);padding:8px";
  document.body.appendChild(host);
  createRoot(host).render(
    <StoreContext.Provider value={store}>
      {sizes.map((s) => (
        <div key={`${s.w}x${s.h}`} data-gallery={`${s.w}x${s.h}`} style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
          {faces.map((f) => (
            <div key={f.uid} data-gallery-card={`${f.card}${f.upgraded ? "+" : ""}`} style={{ position: "relative", width: s.w, height: s.h }}>
              <Card face={f} act={1} w={s.w} h={s.h} />
            </div>
          ))}
        </div>
      ))}
    </StoreContext.Provider>,
  );
  for (let i = 0; i < 20; i++) await new Promise<void>((r) => requestAnimationFrame(() => r()));
}

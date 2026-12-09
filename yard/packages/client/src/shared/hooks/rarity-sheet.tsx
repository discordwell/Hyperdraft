// A test hook's rarity sheet (`__yard.raritySheet`): a card of each rarity and type, plain, dimmed and upgraded, drawn
// by the client's own faces at one size the game uses (a reward's, the hand's at 1440 and at 1024, a pile drawer's),
// over the page, so the graphics loop can photograph it and measure each rarity's mark. Dimmed is the hand's veil over a
// card that cannot be played (a choice open over the hand). The faces come from core's observe on a run that holds
// these cards; nothing here is a rule. The owner, 2026-12-06 (BRIEF 5.14): "card rarity should have a visual indication".

import { createRoot } from "react-dom/client";
import type { CSSProperties, ReactNode } from "react";
import type { CardFaceView, CardId, CardInstance, CardOrigin, CardUid, GameState } from "@yard/core";
import { newRun, observe, seed } from "@yard/core";
import type { Store } from "../app/store.ts";
import { StoreContext } from "../app/context.tsx";
import { Card, ScaledCard } from "../ui/card/Card.tsx";
import { CardFace } from "../ui/CardFace.tsx";

export type RaritySheetSize = "reward" | "hand" | "hand-narrow" | "pile";

/** Each rarity's row: a card of each type the content has at that rarity. */
const ROWS: readonly { readonly rarity: string; readonly cards: readonly (string | null)[] }[] = [
  { rarity: "starter", cards: ["jab", "duck", null] },
  { rarity: "common", cards: ["cheap_shot", "canvass", null] },
  { rarity: "uncommon", cards: ["combination", "beat_him_to_it", "train_of_thought"] },
  // Back Alley Rules for Bad Temper, uncommon since the one tuning (2026-12-08): a rare Habit still on the sheet.
  { rarity: "rare", cards: ["smoking_gun", "dutch_courage", "back_alley_rules"] },
  { rarity: "special", cards: ["bruise", "sneaky_pete", "chalked_palm"] },
];
const STATES = ["plain", "dimmed", "upgraded"] as const;

function Face(props: { readonly face: CardFaceView; readonly row: string; readonly size: RaritySheetSize; readonly dimmed: boolean }): ReactNode {
  const f = props.face;
  const veil: CSSProperties = { position: "absolute", inset: 0, background: "var(--ink)", opacity: 0.6, pointerEvents: "none", zIndex: 5 };
  const body =
    props.size === "reward" ? (
      <div style={{ ["--face-k" as string]: 1.6 }}>
        <ScaledCard face={f} act={1} />
      </div>
    ) : props.size === "pile" ? (
      <CardFace face={f} act={1} />
    ) : props.size === "hand" ? (
      <Card face={f} act={1} w={152} h={212} playable={!props.dimmed} />
    ) : (
      <Card face={f} act={1} w={120} h={180} playable={!props.dimmed} />
    );
  return (
    <div data-rarity-cell={`${f.card}${f.upgraded ? "+" : ""}${props.dimmed ? "~" : ""}`} data-rarity-row={props.row} style={{ position: "relative", width: "fit-content" }}>
      {body}
      {props.dimmed && <div style={veil} />}
    </div>
  );
}

/** Mounts the sheet over the page; resolves once it has drawn and every face has had frames to fit. */
export async function mountRaritySheet(store: Store, size: RaritySheetSize, grey = false): Promise<void> {
  const game = store.game;
  const base = newRun(game, { seed: seed(1), difficulty: "regular" });
  const deck: Record<number, GameState["run"]["deck"][keyof GameState["run"]["deck"]]> = {};
  let uid = 1;
  for (const id of ROWS.flatMap((r) => r.cards)) {
    if (id === null) continue;
    for (const upgraded of [false, true]) {
      // A tier of 1 plays the upgraded face (X4 put the tier in place of `upgraded`, which this sheet went on setting:
      // every "upgraded" cell drew the plain face, and the rarity spec met two Smoking Guns).
      deck[uid] = { uid: uid as CardUid, card: id as CardId, tier: upgraded ? 1 : 0, lifetime: "run", origin: `${uid}` as CardOrigin } satisfies CardInstance;
      uid++;
    }
  }
  const state = { ...base, run: { ...base.run, deck, nextCardUid: uid }, screen: { screen: "board" } } as unknown as GameState;
  const faces = observe(game, state).run.deck;
  const face = (id: string, upgraded: boolean): CardFaceView => faces.find((f) => f.card === id && f.upgraded === upgraded) ?? faces.find((f) => f.card === id)!;
  document.getElementById("yard-rarity")?.remove();
  const host = document.createElement("div");
  host.id = "yard-rarity";
  host.style.cssText = `position:absolute;left:0;top:0;z-index:1000;background:var(--ground);padding:12px;width:max-content;${grey ? "filter:grayscale(1);" : ""}`;
  document.body.appendChild(host);
  const label: CSSProperties = { fontFamily: "var(--font-display)", color: "var(--paper)", fontSize: 14, letterSpacing: "var(--track-display)", textTransform: "uppercase" };
  createRoot(host).render(
    <StoreContext.Provider value={store}>
      <div data-rarity-sheet={size} style={{ display: "grid", gridTemplateColumns: `90px repeat(9, max-content)`, gap: 10, alignItems: "start" }}>
        <span />
        {[0, 1, 2].flatMap((t) => STATES.map((s) => <span key={`${t}${s}`} style={label}>{s}</span>))}
        {ROWS.map((row) => [
          <span key={row.rarity} style={{ ...label, alignSelf: "center" }}>
            {row.rarity}
          </span>,
          ...row.cards.flatMap((id, i) =>
            STATES.map((s) =>
              id === null || (s === "upgraded" && game.content.cards[id as keyof typeof game.content.cards]?.type === "junk") ? (
                <span key={`${i}${s}`} />
              ) : (
                <Face key={`${id}${s}`} face={face(id, s === "upgraded")} row={row.rarity} size={size} dimmed={s === "dimmed"} />
              ),
            ),
          ),
        ])}
      </div>
    </StoreContext.Provider>,
  );
  for (let i = 0; i < 20; i++) await new Promise<void>((r) => requestAnimationFrame(() => r()));
}

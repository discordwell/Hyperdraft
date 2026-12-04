// The Fence (SPEC §7.4): Rosa at the left, six cards with price tags (the list
// price struck beside a cut price), three relics and the REMOVE A CARD tile,
// and LEAVE. An item no buy action names keeps its face and says what it
// needs; a sold item keeps its slot under a SOLD stamp. REMOVE A CARD opens a
// dialog of the deck; REMOVE commits the card picked there.

import type { CardView } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { keyOf, legalOf } from "../shared/app/legal.ts";
import { ActionButton, UiButton } from "../shared/ui/Button.tsx";
import { Art } from "../shared/ui/Art.tsx";
import { CardFace } from "../shared/ui/CardFace.tsx";
import { ScaledCard } from "../shared/ui/card/Card.tsx";
import type { Frame } from "../shared/layout/screens.ts";
import { skin } from "../shared/theme/skin.ts";
import { RunScreen } from "./parts.tsx";

/** Story bible part 2 §7, Rosa Quill's line. */
const ROSA = "I sell drinks and I sell what I hear. Only one of them's watered.";

function Sold() {
  return (
    <div className="sold" aria-label="Sold">
      <span>SOLD</span>
    </div>
  );
}

/**
 * The six card faces' scale: 1.15 at 1440 and the hand's size from 1279 down, but never wider than the row.
 * Regression (2026-12-03, VERIFY-client defect 5): at 1280 by 720 the 1440 rules applied (the box is 1280 wide),
 * six faces at 1.15 made the row 1389 px, and the sixth card, its price and BUY were cut off.
 */
export function fenceFaceScale(boxWidth: number): number {
  const wide = boxWidth >= 1280;
  const room = wide ? boxWidth - 2 * 16 - 220 - 24 - 5 * 16 : boxWidth - 2 * 12 - 5 * 8;
  return Math.min(wide ? 1.15 : 1, room / (6 * skin.card.wide.w));
}

export function Fence(props: { readonly frame: Frame }) {
  const store = useStore();
  const snap = useSnap();
  const obs = snap.shown;
  if (obs === null || obs.screen.view !== "fence") return null;
  const f = obs.screen;
  const act = obs.run.act;
  const gold = obs.run.gold;
  const content = store.game.content;
  const seen = new Set<string>();
  const canRemove = legalOf(obs, "removeCard").length > 0;
  const k = fenceFaceScale(props.frame.size.w);
  return (
    <RunScreen region="fence">
      <div className="fence-grid">
        <aside className="col fence-rosa" style={{ gap: 10 }}>
          <div className="rosa-bust" style={{ width: "100%", aspectRatio: "1", border: "var(--stroke) solid var(--paper)" }}>
            <Art assetKey="bust/rosa" act={act} />
          </div>
          <div className="display" style={{ fontSize: "var(--fs-xl)" }}>
            ROSA QUILL
          </div>
          <p className="serif" style={{ fontStyle: "italic", margin: 0, fontSize: "var(--fs-md)", lineHeight: 1.4 }}>
            “{ROSA}”
          </p>
          <div className="num rosa-gold" style={{ fontSize: "var(--fs-num)", marginTop: "auto" }} data-gold={gold}>
            GOLD {gold}
          </div>
          <div className="col" style={{ gap: 4 }}>
            <ActionButton actionKey={keyOf(obs, "leaveFence")} className="btn-big btn-wide">
              LEAVE
            </ActionButton>
            <span className="serif small rosa-leave-note">Leave. This ends the day.</span>
          </div>
        </aside>
        <section className="col" style={{ gap: 10, minWidth: 0 }}>
          <span className="shelf-label">CARDS</span>
          <div data-region="fence-cards" className="fence-cards" style={{ gridTemplateColumns: `repeat(6, ${skin.card.wide.w * k}px)`, ["--face-k" as string]: k }}>
            {f.cards.map((c, i) => {
              const key = c.sold || seen.has(c.card.card) ? null : keyOf(obs, "buyCard", (a) => a.card === c.card.card);
              seen.add(c.card.card);
              const rarity = content.cards[c.card.card]?.rarity;
              const list = rarity === "common" || rarity === "uncommon" || rarity === "rare" ? content.economy.cardPrice[rarity] : null;
              const short = Math.max(0, c.price - gold);
              return (
                <div key={i} className="offer" data-offer={c.card.card} data-sold={c.sold ? "true" : undefined}>
                  <div style={{ position: "relative" }}>
                    <ScaledCard face={c.card} act={act} />
                    {c.sold && <Sold />}
                  </div>
                  <div className="price" aria-label={`Price ${c.price}`}>
                    {list !== null && list > c.price && <s>{list}</s>}
                    <span>{c.price}</span>
                  </div>
                  {c.sold ? (
                    <span className="need">SOLD</span>
                  ) : (
                    <ActionButton actionKey={key} reason={short > 0 ? `NEED ${short} MORE` : undefined}>
                      {key === null && short > 0 ? `NEED ${short} MORE` : "BUY"}
                    </ActionButton>
                  )}
                </div>
              );
            })}
          </div>
          <span className="shelf-label" style={{ marginTop: 8 }}>
            RELICS
          </span>
          <div data-region="fence-relics" className="fence-relics">
            {f.relics.map((r) => {
              const key = r.sold ? null : keyOf(obs, "buyRelic", (a) => a.relic === r.relic);
              const short = Math.max(0, r.price - gold);
              return (
                <div key={r.relic} className="relic-offer on-paper" data-relic-id={r.relic} style={{ position: "relative", padding: 12, gap: 6 }}>
                  <div className="row" style={{ gap: 10, flexWrap: "nowrap", alignItems: "center" }}>
                    <div style={{ width: 52, height: 52, flex: "none" }}>
                      <Art assetKey={`relic/${r.relic}`} act={act} fit="contain" />
                    </div>
                    <div className="nm" style={{ textAlign: "left", fontSize: "var(--fs-lg)" }}>
                      {r.name}
                    </div>
                  </div>
                  <div className="tx" data-words="rules" style={{ fontSize: "var(--fs-md)" }}>
                    {r.text}
                  </div>
                  <div className="row" style={{ alignItems: "center", flexWrap: "nowrap" }}>
                    <span className="price" style={{ flex: "none" }}>
                      {r.price}
                    </span>
                    {r.sold ? (
                      <span className="need">SOLD</span>
                    ) : (
                      <ActionButton actionKey={key} reason={short > 0 ? `NEED ${short} MORE` : undefined} style={{ flex: 1 }}>
                        {key === null && short > 0 ? `NEED ${short} MORE` : "BUY"}
                      </ActionButton>
                    )}
                  </div>
                  {r.sold && <Sold />}
                </div>
              );
            })}
            <div className="relic-offer on-paper" style={{ padding: 12, gap: 6 }}>
              <div className="nm" style={{ textAlign: "left", fontSize: "var(--fs-lg)" }}>
                REMOVE A CARD
              </div>
              <div className="tx" style={{ fontSize: "var(--fs-md)" }}>
                Take one card out of your deck for good.
              </div>
              <div className="row" style={{ alignItems: "center", flexWrap: "nowrap" }}>
                {f.removalUsed ? (
                  <span className="need" style={{ flex: 1 }}>
                    DONE THIS VISIT
                  </span>
                ) : (
                  <>
                    <span className="price" style={{ flex: "none" }}>
                      {f.removalPrice}
                    </span>
                    <UiButton onClick={() => store.setRemoval({ pick: null })} disabled={!canRemove} data={{ open: "remove" }}>
                      {canRemove ? "CHOOSE" : f.removalPrice > gold ? `NEED ${f.removalPrice - gold} MORE` : "NONE CAN GO"}
                    </UiButton>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
      {snap.removal !== null && <RemoveDialog deck={obs.run.deck} price={f.removalPrice} />}
    </RunScreen>
  );
}

function RemoveDialog(props: { readonly deck: readonly CardView[]; readonly price: number }) {
  const store = useStore();
  const snap = useSnap();
  const obs = snap.obs!;
  const act = obs.run.act;
  const pick = snap.removal?.pick ?? null;
  const picked = props.deck.find((c) => c.uid === pick) ?? null;
  return (
    <div role="dialog" aria-label="Remove a card" data-region="remove-dialog" className="dialog" style={{ left: "50%", top: "50%", width: 640, height: 600, maxHeight: "calc(100% - 16px)", transform: "translate(-50%, -50%)" }}>
      <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
        <h2>REMOVE A CARD</h2>
        <span className="num" style={{ fontSize: "var(--fs-xl)" }}>
          {props.price} GOLD
        </span>
      </div>
      <div className="remove-grid">
        {props.deck.map((c) => {
          const can = keyOf(obs, "removeCard", (a) => a.card === c.uid) !== null;
          return (
            <div key={c.uid} className="col" style={{ gap: 2, alignItems: "center" }}>
              <button type="button" className="pick" data-card-uid={c.uid} data-selected={pick === c.uid ? "true" : undefined} disabled={!can} aria-label={`${c.name}${c.upgraded ? "+" : ""}${can ? "" : ": cannot be removed"}`} onClick={() => store.setRemoval({ pick: c.uid })}>
                <CardFace face={c} act={act} />
              </button>
              {!can && <span className="need">CANNOT BE REMOVED</span>}
            </div>
          );
        })}
      </div>
      <div className="row" style={{ alignItems: "center", flexWrap: "nowrap" }}>
        <span className="serif" style={{ flex: 1 }}>
          {picked === null ? "Pick a card." : `${picked.name}${picked.upgraded ? "+" : ""} leaves your deck for good.`}
        </span>
        <button type="button" onClick={() => store.setRemoval(null)}>
          BACK
        </button>
        <ActionButton actionKey={pick === null ? null : keyOf(obs, "removeCard", (a) => a.card === pick)} className="btn-big">
          REMOVE
        </ActionButton>
      </div>
    </div>
  );
}

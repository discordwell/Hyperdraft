// The Fence (SPEC §7.4): Rosa, six cards with price tags, three relics, the
// REMOVE A CARD tile and its dialog, and LEAVE. An item no buy action names
// keeps its face and says what it needs.

import { useState } from "react";
import type { CardUid } from "@yard/core";
import { useSnap } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import { ActionButton, UiButton } from "../shared/ui/Button.tsx";
import { Art } from "../shared/ui/Art.tsx";
import { CardFace } from "../shared/ui/CardFace.tsx";
import { RelicTile } from "../shared/ui/RelicTile.tsx";
import { RunBar } from "../shared/ui/RunBar.tsx";
import { Stamp } from "../shared/ui/Stamp.tsx";

export function Fence() {
  const snap = useSnap();
  const [removing, setRemoving] = useState(false);
  const [pick, setPick] = useState<CardUid | null>(null);
  const obs = snap.obs;
  if (obs === null || obs.screen.view !== "fence") return null;
  const f = obs.screen;
  const act = obs.run.act;
  const gold = snap.view?.gold ?? obs.run.gold;
  const seen = new Set<string>();
  return (
    <div data-region="fence" style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column" }}>
      <RunBar style={{ height: 36 }} />
      <div className="row" style={{ flex: 1, padding: 12, gap: 12, flexWrap: "nowrap", overflow: "auto" }}>
        <div style={{ width: 140, flex: "none" }}>
          <Art assetKey="bust/rosa" act={act} />
          <div className="display">ROSA</div>
        </div>
        <div className="col" style={{ flex: 1 }}>
          <div className="row" data-region="fence-cards">
            {f.cards.map((c, i) => {
              const key = c.sold || seen.has(c.card.card) ? null : keyOf(obs, "buyCard", (a) => a.card === c.card.card);
              seen.add(c.card.card);
              return (
                <div key={i} className="col" data-offer={c.card.card}>
                  <CardFace face={c.card} act={act} size="hand" />
                  {c.sold ? (
                    <Stamp text="SOLD" />
                  ) : (
                    <ActionButton actionKey={key} reason={`NEED ${Math.max(0, c.price - gold)} MORE`}>
                      BUY {c.price}
                    </ActionButton>
                  )}
                  {!c.sold && key === null && c.price > gold && <span className="small">NEED {c.price - gold} MORE</span>}
                </div>
              );
            })}
          </div>
          <div className="row" data-region="fence-relics">
            {f.relics.map((r) => (
              <RelicTile key={r.relic} relic={r.relic} name={r.name} text={r.text} act={act}>
                {r.sold ? <Stamp text="SOLD" /> : <ActionButton actionKey={keyOf(obs, "buyRelic", (a) => a.relic === r.relic)}>BUY {r.price}</ActionButton>}
                {!r.sold && r.price > gold && <span className="small">NEED {r.price - gold} MORE</span>}
              </RelicTile>
            ))}
            <div className="paper col" style={{ padding: 8, border: "var(--stroke) solid var(--ink)" }}>
              <span className="display">REMOVE A CARD</span>
              {f.removalUsed ? <span>DONE THIS VISIT</span> : <UiButton onClick={() => setRemoving(true)} data={{ open: "remove" }}>{`REMOVE ${f.removalPrice}`}</UiButton>}
            </div>
          </div>
          <div>
            <ActionButton actionKey={keyOf(obs, "leaveFence")}>LEAVE</ActionButton> <span className="small">Leave. This ends the day.</span>
          </div>
        </div>
      </div>
      {removing && (
        <div role="dialog" aria-label="Remove a card" data-region="remove-dialog" className="ink" style={{ position: "absolute", inset: "10% 20%", padding: 12, border: "var(--stroke) solid var(--paper)", overflowY: "auto", zIndex: "var(--z-dialog)" }}>
          <h2>REMOVE A CARD · {f.removalPrice} GOLD</h2>
          <div className="row">
            {obs.run.deck.map((c) => {
              const can = keyOf(obs, "removeCard", (a) => a.card === c.uid) !== null;
              return (
                <button type="button" key={c.uid} data-card-uid={c.uid} data-selected={pick === c.uid ? "true" : undefined} disabled={!can} title={can ? undefined : "Cannot be removed."} onClick={() => setPick(c.uid)}>
                  {c.name}
                  {c.upgraded ? "+" : ""}
                </button>
              );
            })}
          </div>
          <ActionButton actionKey={pick === null ? null : keyOf(obs, "removeCard", (a) => a.card === pick)} onPressed={() => setRemoving(false)}>
            REMOVE
          </ActionButton>{" "}
          <button type="button" onClick={() => setRemoving(false)}>
            BACK
          </button>
        </div>
      )}
    </div>
  );
}

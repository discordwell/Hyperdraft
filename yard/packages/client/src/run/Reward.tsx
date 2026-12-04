// The card reward and the boss relic (SPEC §7.3): the receipt of the case just
// closed, then the offers. Cards show at reading size, each with TAKE, and
// SKIP; pointing at a card adds its symbols to the deck strip as ghosts. The
// boss relic offers three tiles with TAKE and no SKIP, because no skip action
// is legal.

import { useState } from "react";
import type { CardSymbol } from "@yard/core";
import { useSnap } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import type { CaseReceipt } from "../shared/session/receipt.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Art } from "../shared/ui/Art.tsx";
import { ScaledCard } from "../shared/ui/card/Card.tsx";
import { RelicTile } from "../shared/ui/RelicTile.tsx";
import { DeckStrip, RunScreen } from "./parts.tsx";
import { RunNote } from "./teach/Teach.tsx";

function Receipt(props: { readonly r: CaseReceipt; readonly act: number; readonly relics: readonly { readonly relic: string; readonly name: string; readonly text: string }[] }) {
  const r = props.r;
  return (
    <div data-region="receipt" className="receipt">
      {/* How the case ended, never when (screen look 1, defect 8; the owner: "I don't want a timer"). */}
      <span className="stamp-big" data-way={r.way}>
        {r.way === "passed" ? "CASE PASSED" : "CASE CLOSED"}
      </span>
      <div className="display" style={{ fontSize: "var(--fs-xl)", lineHeight: 1.05 }}>
        {r.caseName}
      </div>
      {/* SPEC §15 S14: the receipt shows the heal, a heal of 0 too (at full HP, or under Four Dollars). */}
      <div className="line">
        <span>HEALED {r.heal}</span>
        <span>
          HP {r.hpAfter}/{r.maxHp}
        </span>
      </div>
      {r.gold > 0 && (
        <div className="line">
          <span>GOLD</span>
          <span>+{r.gold}</span>
        </div>
      )}
      {r.relics.map((id) => {
        const rel = props.relics.find((x) => x.relic === id);
        return rel === undefined ? null : (
          <div key={id} className="col" style={{ gap: 4 }}>
            <span className="kicker">RELIC</span>
            <RelicTile relic={id} name={rel.name} text={rel.text} act={props.act} />
          </div>
        );
      })}
    </div>
  );
}

export function Reward() {
  const snap = useSnap();
  const [ghost, setGhost] = useState<readonly CardSymbol[] | null>(null);
  const obs = snap.shown;
  if (obs === null || obs.screen.view !== "reward") return null;
  const choice = obs.screen.choice;
  const r = snap.receipt;
  const act = obs.run.act;
  const taken = new Set<string>();
  return (
    <RunScreen region="reward">
      <div className="reward-grid">
        <div className="reward-receipt">{r !== null && <Receipt r={r} act={act} relics={obs.run.relics} />}</div>
        <div className="col" style={{ gap: 18, minHeight: 0, alignItems: "center", justifyContent: "center" }}>
          <h2 style={{ fontSize: "var(--fs-xl)" }}>{choice.choice === "card" ? "TAKE ONE CARD FOR THE DECK, OR SKIP." : "BOSS RELIC. TAKE ONE."}</h2>
          <RunNote style={{ maxWidth: 560 }} />
          <div data-region="options" className="row" style={{ gap: 28, alignItems: "flex-start", justifyContent: "center", flexWrap: "nowrap" }}>
            {choice.choice === "card"
              ? choice.options.map((o, i) => {
                  // Two offers of one card share a key; the first carries it (one control per key, SPEC §14.1).
                  const key = taken.has(o.card) ? null : keyOf(obs, "takeCard", (a) => a.card === o.card);
                  taken.add(o.card);
                  return (
                    <div key={i} className="offer" data-offer={o.card} onPointerEnter={() => setGhost(o.symbols)} onPointerLeave={() => setGhost(null)} onFocus={() => setGhost(o.symbols)} onBlur={() => setGhost(null)}>
                      <div className="offer-face">
                        <ScaledCard face={o} act={act} />
                      </div>
                      <ActionButton actionKey={key} className="btn-big">
                        TAKE
                      </ActionButton>
                    </div>
                  );
                })
              : choice.options.map((o) => (
                  <div key={o.relic} className="relic-offer on-paper" data-relic-id={o.relic} style={{ width: 300, height: 344 }}>
                    <div className="emblem">
                      <Art assetKey={`relic/${o.relic}`} act={act} fit="contain" />
                    </div>
                    <div className="nm">{o.name}</div>
                    <div className="tx" data-words="rules">
                      {o.text}
                    </div>
                    <ActionButton actionKey={keyOf(obs, "takeRelic", (a) => a.relic === o.relic)} className="btn-big">
                      TAKE
                    </ActionButton>
                  </div>
                ))}
          </div>
        </div>
        <div className="reward-foot">
          <DeckStrip deck={obs.run.deck} ghost={ghost} />
          {choice.choice === "card" && (
            <ActionButton actionKey={keyOf(obs, "skipCard")} className="btn-big">
              SKIP
            </ActionButton>
          )}
        </div>
      </div>
    </RunScreen>
  );
}

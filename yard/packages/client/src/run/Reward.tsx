// The card reward and the boss relic (SPEC §7.3): the receipt of the case
// just closed, the options at reading size, each with TAKE, and SKIP for a
// card. The boss relic has no SKIP, because no skip action is legal.

import { useSnap } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { CardFace } from "../shared/ui/CardFace.tsx";
import { RelicTile } from "../shared/ui/RelicTile.tsx";
import { RunBar } from "../shared/ui/RunBar.tsx";

export function Reward() {
  const snap = useSnap();
  const obs = snap.obs;
  if (obs === null || obs.screen.view !== "reward") return null;
  const choice = obs.screen.choice;
  const r = snap.receipt;
  const act = obs.run.act;
  const taken = new Set<string>();
  return (
    <div data-region="reward" style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column" }}>
      <RunBar style={{ height: 36 }} />
      <div className="row" style={{ flex: 1, padding: 16, gap: 24, flexWrap: "nowrap" }}>
        <div data-region="receipt" className="col" style={{ width: 288, flex: "none" }}>
          {r !== null && (
            <>
              <h2>CASE CLOSED</h2>
              <div>{r.caseName}</div>
              <div className="display">CLOSED ON TURN {r.turn}</div>
              {r.heal > 0 && (
                <div className="display">
                  HEALED {r.heal}, TO {r.hpAfter}
                </div>
              )}
              {r.gold > 0 && <div className="display">+{r.gold} GOLD</div>}
              {r.relics.map((id) => {
                const rel = obs.run.relics.find((x) => x.relic === id);
                return rel === undefined ? null : <RelicTile key={id} relic={id} name={rel.name} text={rel.text} act={act} />;
              })}
            </>
          )}
        </div>
        <div data-region="options" className="row" style={{ gap: 16, alignItems: "flex-start" }}>
          {choice.choice === "card"
            ? choice.options.map((o, i) => {
                // Two offers of one card share a key; the first carries it (one control per key, SPEC §14.1).
                const key = taken.has(o.card) ? null : keyOf(obs, "takeCard", (a) => a.card === o.card);
                taken.add(o.card);
                return (
                  <div key={i} className="col" data-offer={o.card}>
                    <CardFace face={o} act={act} size="reading" />
                    <ActionButton actionKey={key}>TAKE</ActionButton>
                  </div>
                );
              })
            : choice.options.map((o) => (
                <RelicTile key={o.relic} relic={o.relic} name={o.name} text={o.text} act={act}>
                  <ActionButton actionKey={keyOf(obs, "takeRelic", (a) => a.relic === o.relic)}>TAKE</ActionButton>
                </RelicTile>
              ))}
        </div>
      </div>
      {choice.choice === "card" && (
        <div style={{ padding: 16, textAlign: "right" }}>
          <ActionButton actionKey={keyOf(obs, "skipCard")}>SKIP</ActionButton>
        </div>
      )}
    </div>
  );
}

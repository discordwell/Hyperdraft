// The run bar on every screen (SPEC §4.2 `RunView`): the act and its name (the
// name not on the encounter screen), the day strip, HARD, HP (except on the
// encounter screen, where the player plate owns it), gold, the relic shelf, DECK, CASEBOOK and the menu. Numbers that
// animate come from the presented View.

import type { CSSProperties } from "react";
import { useSnap, useStore } from "../app/context.tsx";
import { Art } from "./Art.tsx";

export const DAYS_PER_ACT = 12;

/**
 * `fight`: the encounter's bar, without HP (the player plate owns it) and without the act's name, which is the bar's
 * tooltip there (screen look 3, defect 6, 2026-12-05: the owner's 30 words at rest on a fight screen, which a sixth card
 * in hand passed; the name is three words of every fight screen and nothing the fight reads).
 */
export function RunBar(props: { readonly fight?: boolean; readonly style?: CSSProperties }) {
  const store = useStore();
  const snap = useSnap();
  // The presented screen's observation (§3.4): the day turns at the day event, after Rest's heal, not before it.
  const obs = snap.shown ?? snap.obs;
  if (obs === null) return null;
  const run = obs.run;
  const view = snap.view;
  const actName = store.game.content.acts.find((a) => a.act === run.act)?.name ?? "";
  // The bar is 30 to 36 px high (SPEC §5.2, §5.3); its buttons fill it.
  const bar = { minHeight: 0, height: "100%", padding: "0 8px", fontSize: "var(--fs-md)" } as const;
  return (
    <div data-region="run-bar" className="ink display" style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 12px", borderBottom: "var(--stroke-hair) solid var(--paper)", ...props.style }}>
      <span title={props.fight === true ? actName : undefined}>
        ACT {run.act}
        {props.fight !== true && <span className="spot"> {actName.toUpperCase()}</span>}
      </span>
      {run.difficulty === "hard" && <span data-hard="true">HARD</span>}
      <span className="row" style={{ gap: 2, alignItems: "center" }} aria-label={`Day ${run.day} of ${DAYS_PER_ACT}`}>
        DAY
        {Array.from({ length: DAYS_PER_ACT }, (_, i) => (
          <span key={i} data-today={i + 1 === run.day ? "true" : undefined} style={{ width: 14, height: 14, border: "var(--stroke-hair) solid var(--paper)", background: i + 1 === run.day ? "var(--spot)" : i + 1 < run.day ? "var(--paper)" : "transparent" }} />
        ))}
      </span>
      {props.fight !== true && (
        <span data-hp={view?.hp ?? run.hp}>
          HP {view?.hp ?? run.hp}/{run.maxHp}
        </span>
      )}
      <span data-gold={view?.gold ?? run.gold}>GOLD {view?.gold ?? run.gold}</span>
      <button type="button" className="relic-shelf" onClick={() => store.openDrawer("relics")} aria-label={`Relics: ${run.relics.length}`} style={{ ...bar, display: "flex", alignItems: "center", gap: 2, minWidth: 44, border: "none" }}>
        {run.relics.map((r) => (
          <span key={r.relic} data-relic-id={r.relic} title={r.name} style={{ width: 24, height: 24 }}>
            <Art assetKey={`relic/${r.relic}`} act={run.act} fit="contain" />
          </span>
        ))}
      </button>
      <span style={{ flex: 1 }} />
      <button type="button" style={bar} onClick={() => store.openDrawer("deck")}>
        DECK {view?.deck.length ?? run.deck.length}
      </button>
      <button type="button" style={bar} onClick={() => store.openDrawer("casebook")}>
        CASEBOOK{run.flags.length > 0 ? ` ${run.flags.length}` : ""}
      </button>
      <button type="button" style={bar} onClick={() => store.openDrawer("log")}>
        LOG
      </button>
      <button type="button" style={bar} onClick={() => store.openDrawer("settings")} aria-label="Menu">
        ≡
      </button>
      {snap.saveError !== null && <span className="small">Not saving: this browser blocked storage.</span>}
    </div>
  );
}

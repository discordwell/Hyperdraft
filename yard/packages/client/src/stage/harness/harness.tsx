// A development page for the stage alone (served by `pnpm client:dev` at
// /src/stage/harness/index.html?hooks=1; not part of the build): the real
// store, session and timeline, the encounter layout for the window, and only
// the Pixi stage on it, so the stage can be driven and photographed with
// `window.__yard` while the rest of the encounter screen is mid-change.

import "../../shared/assets/drawings.ts";
import { createRoot } from "react-dom/client";
import { noir } from "@yard/content-noir";
import { StoreContext, useSnap } from "../../shared/app/context.tsx";
import { Store } from "../../shared/app/store.ts";
import { initAssets } from "../../shared/assets/resolve.ts";
import { installHooks } from "../../shared/hooks/test-hooks.ts";
import { augieOf, rowOf, splitRow } from "../../encounter/model.ts";
import { encounterLayout } from "../../shared/layout/encounter.ts";
import { figureCounts } from "../../shared/layout/figures.ts";
import { frameFor } from "../../shared/layout/screens.ts";
import { installSkin } from "../../shared/theme/css.ts";
import { skin } from "../../shared/theme/skin.ts";
import { BrowserClock } from "../../shared/timeline/clock.ts";
import { roomIntentOf, sceneOf } from "../scene.ts";
import { StageCanvas } from "../StageCanvas.tsx";

installSkin(skin);
const clock = new BrowserClock();
const store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 1 });
const ready = initAssets(noir.content).then(() => undefined);
installHooks(store, clock, ready);
const reduced = new URLSearchParams(location.search).has("reduced");

function Harness() {
  const snap = useSnap();
  const fit = frameFor({ w: innerWidth, h: innerHeight });
  const presented = snap.view?.encounter ?? snap.stillEncounter ?? null;
  if (!fit.ok || presented === null || snap.encounter === null || snap.obs === null) return <div data-harness="waiting" />;
  const f = fit.frame;
  const encounter = snap.encounter;
  const kindOf = (uid: number): string | null => encounter.enemies.find((e) => e.uid === uid)?.enemy ?? snap.knownEnemies.get(uid)?.enemy ?? null;
  const augie = augieOf(encounter, presented);
  const row = rowOf(presented);
  const { layout, lying } = splitRow(encounterLayout(f, { ...figureCounts(noir.content, snap.encounter.case.id, row.map((e) => snap.knownEnemies.get(e.uid)?.figure ?? kindOf(e.uid))), hand: 5, spendSlots: 2, augie: augie.at, pose: augie.pose }), row);
  const scene = sceneOf({ layout, presented, lying, enc: encounter, act: snap.obs.run.act, content: noir.content, reducedMotion: reduced, kindOf, known: snap.knownEnemies, drawnAs: (uid) => snap.knownEnemies.get(uid)?.figure ?? kindOf(uid), pose: augie.pose, faces: augie.faces, step: augie.step, stage: snap.stage, roomIntent: roomIntentOf(snap, encounter), intents: snap.intents });
  return (
    <div style={{ position: "absolute", left: f.offset.x, top: f.offset.y, width: f.size.w, height: f.size.h, transform: `scale(${f.scale})`, transformOrigin: "0 0", background: "var(--ink)" }}>
      <StageCanvas rect={layout.backdrop} scale={f.scale} scene={scene} />
      {layout.enemyPlates.map((r, i) => (
        <div key={i} style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, border: "1px solid var(--paper)", color: "var(--paper)", font: "12px var(--font-display)" }}>
          {presented.enemies[i]?.hp}
        </div>
      ))}
      <div style={{ position: "absolute", left: layout.playerPlate.x, top: layout.playerPlate.y, color: "var(--paper)", font: "14px var(--font-display)" }}>HP {snap.view?.hp} BLOCK {presented.block}</div>
    </div>
  );
}

const root = document.getElementById("root");
if (root === null) throw new Error("no #root");
void ready.then(() =>
  createRoot(root).render(
    <StoreContext.Provider value={store}>
      <Harness />
    </StoreContext.Provider>,
  ),
);

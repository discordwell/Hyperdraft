// The title (SPEC §7.9): the Act 1 plate with rain drawn in code, Augie under
// the lamp, and the case-file cover: HYPERDRAFT YARD in capitals over the
// working title, "Harrow, 1931", CONTINUE when a save loads (with its act,
// day and HP), NEW RUN, the guided wine cellar (first on the very first
// launch), WIKI, SETTINGS and CREDITS.
//
// owner 2026-12-02, brand.md: HYPERDRAFT is written in capitals.

import type { ReactNode } from "react";
import { wineCellarExample } from "@yard/content-noir";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { skin } from "../shared/theme/skin.ts";
import { ACT_DISTRICT } from "../assets/settings.ts";
import { rainsOn } from "../shared/assets/resolve.ts";
import { Art } from "../shared/ui/Art.tsx";
import { Rain, WholePicture, useAnim } from "./parts.tsx";
import { guidedSession } from "./teach/guided.ts";

/** Story bible part 2 §1: the line that sets the tone, word for word. */
const EPIGRAPH = "The Flats smell like wet coal and other people's laundry. Mrs. Pruitt's hands smelled like lye, and her four dollars smelled like both.";

/** The cover's width: the ink panel at the left that holds the title and the menu. */
const COVER = "clamp(400px, 36%, 520px)";

/** Where Augie stands across skin B's whole picture: the middle of the pane the cover leaves. */
const TITLE_AUGIE_X = 0.68;

/**
 * The title's backdrop: the Act 1 plate, rain, Augie in the lamp light, and the ink cover at the left that holds
 * `children`. Skin B shows Act 1's district plate whole behind the whole screen, Augie's feet on its 82% line, the
 * picture's foot fading into the ground, and rain only when the art says that picture is wet (owner 2026-12-03: "we
 * just don't want rain all the time! Occasionally is good!").
 */
export function TitleBackdrop(props: { readonly region: string; readonly children: ReactNode }) {
  const anim = useAnim();
  if (skin.parts.backdrop === "whole") {
    const bg = `bg/district/${ACT_DISTRICT[1] ?? "flats"}`;
    return (
      <div data-region={props.region} data-anim={anim ? "on" : "off"} className="run-screen" style={{ display: "block", overflow: "hidden" }}>
        <WholePicture bg={bg} act={1} figures={[{ who: "augie", pose: "idle", x: TITLE_AUGIE_X }]}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "24%", background: "linear-gradient(to bottom, transparent, var(--ground))" }} />
        </WholePicture>
        {rainsOn(bg) && <Rain width={1440} height={900} />}
        <div className="col" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: COVER, padding: "56px 48px", gap: 0, background: "var(--panel)", borderRight: "var(--stroke) solid var(--line)" }}>
          {props.children}
        </div>
      </div>
    );
  }
  return (
    <div data-region={props.region} data-anim={anim ? "on" : "off"} className="run-screen" style={{ display: "block", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: COVER, right: 0, top: 0, bottom: 0, overflow: "hidden" }}>
        <Art assetKey="bg/act/1" act={1} />
        <div style={{ position: "absolute", left: "50%", bottom: "5%", height: "62%", aspectRatio: "2 / 3", transform: "translateX(-38%)" }}>
          <Art assetKey="char/augie/idle" act={1} fit="contain" style={{ objectPosition: "bottom" }} />
        </div>
        <Rain width={1100} height={900} />
      </div>
      <div className="col" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: COVER, padding: "56px 48px", gap: 0, background: "var(--ink)", borderRight: "var(--stroke) solid var(--paper)" }}>
        {props.children}
      </div>
    </div>
  );
}

function TitleBlock() {
  return (
    <div className="col" style={{ gap: 8 }}>
      <div className="kicker" style={{ letterSpacing: "0.3em", fontSize: "var(--fs-md)" }}>
        {skin.title.brand}
      </div>
      <h1 style={{ fontSize: "calc(var(--fs-title) * 1.5)", lineHeight: 0.9 }}>{skin.title.name}</h1>
      <div className="serif spot" style={{ fontStyle: "italic", fontSize: "var(--fs-xl)" }}>
        {skin.title.place}
      </div>
    </div>
  );
}

function MenuButton(props: { readonly control?: string; readonly onClick: () => void; readonly primary?: boolean; readonly note?: string; readonly children: ReactNode }) {
  return (
    <button
      type="button"
      data-control={props.control}
      onClick={props.onClick}
      className={props.primary === true ? "spot-fill" : undefined}
      style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2, textAlign: "left", padding: "8px 16px", fontSize: "var(--fs-xl)", borderColor: props.primary === true ? "var(--spot)" : undefined }}
    >
      {props.children}
      {props.note !== undefined && (
        <span className="serif" style={{ textTransform: "none", fontSize: "var(--fs-sm)", letterSpacing: 0 }}>
          {props.note}
        </span>
      )}
    </button>
  );
}

export function Title() {
  const store = useStore();
  const snap = useSnap();
  const save = snap.save;
  const profile = snap.profile;
  const firstLaunch = save.kind === "none" && profile.runsPlayed === 0;
  const guided = (
    <MenuButton key="guided" control="guided" primary={firstLaunch} onClick={() => {
        // The guided cellar teaches spending itself, so the first run's spending note is not due (SPEC §11.2).
        store.markNotesSeen(["spending"]);
        store.load(guidedSession(store.pageGame, wineCellarExample));
      }} note="5 minutes. The rules beside you.">
      THE WINE CELLAR, GUIDED
    </MenuButton>
  );
  const env = save.kind === "ok" ? save.envelope : null;
  // A finished run's save opens its summary, not the run (owner 2026-12-02, BRIEF §5: no continue after a loss).
  const over = env !== null && env.state.screen.screen === "over" ? env.state.screen.result : null;
  return (
    <TitleBackdrop region="title">
      <TitleBlock />
      <p className="serif" style={{ fontStyle: "italic", fontSize: "var(--fs-md)", lineHeight: 1.5, margin: "28px 0 0", maxWidth: 400 }}>
        {EPIGRAPH}
      </p>
      <nav className="col" aria-label="Title menu" style={{ gap: 10, marginTop: "auto", maxWidth: 400 }}>
        {firstLaunch && guided}
        {env !== null && over === null && (
          <MenuButton control="continue" primary onClick={() => store.continueRun()} note={`Act ${env.state.run.act}, day ${env.state.run.day}, HP ${env.state.run.hp} of ${env.state.run.maxHp}${env.state.run.difficulty === "hard" ? ", Hard" : ""}.`}>
            CONTINUE
          </MenuButton>
        )}
        {save.kind === "stale" && <div className="serif small">This save is from another build.</div>}
        <MenuButton control="new-run" primary={(env === null || over !== null) && !firstLaunch} onClick={() => store.openNewRun()}>
          NEW RUN
        </MenuButton>
        {!firstLaunch && guided}
        {env !== null && over !== null && (
          <MenuButton control="continue" onClick={() => store.continueRun()} note={`${over === "won" ? "Won" : "Lost"} on day ${env.state.run.day} of Act ${env.state.run.act}.`}>
            THE LAST RUN'S ACCOUNT
          </MenuButton>
        )}
        <div className="row" style={{ gap: 10, flexWrap: "nowrap" }}>
          <a href={skin.wikiHref} target="_blank" rel="noreferrer" data-control="wiki" className="link" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", minHeight: "var(--tap-min)", border: "var(--stroke-hair) solid var(--paper)", fontSize: "var(--fs-lg)", textDecoration: "none" }}>
            WIKI
          </a>
          <button type="button" data-control="settings" style={{ flex: 1 }} onClick={() => store.openDrawer("settings")}>
            SETTINGS
          </button>
          <button type="button" data-control="credits" style={{ flex: 1 }} onClick={() => store.openDrawer("credits")}>
            CREDITS
          </button>
        </div>
        {profile.runsPlayed > 0 && (
          <div className="kicker" data-profile-runs={profile.runsPlayed}>
            {profile.runsPlayed} {profile.runsPlayed === 1 ? "RUN" : "RUNS"} PLAYED
          </div>
        )}
      </nav>
    </TitleBackdrop>
  );
}

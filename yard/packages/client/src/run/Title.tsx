// The title (SPEC §7.9): the Act 1 plate with rain drawn in code, Augie under
// the lamp, and the case-file cover: HYPERDRAFT YARD in capitals over the
// working title, "Harrow, 1931", CONTINUE when a run is in progress (its day
// and HP as symbols), NEW RUN, the guided wine cellar, WIKI, SETTINGS and
// CREDITS. Read by eye (screen R4, 2026-12-05): NEW RUN is the first choice
// and the guided cellar the second, on the very first launch too; the
// epigraph opens the new run, where Ida's carbon starts, and each note is a
// tooltip. The title held 42 words (screen look 3).
//
// owner 2026-12-02, brand.md: HYPERDRAFT is written in capitals.

import type { ReactNode } from "react";
import type { TuningName } from "@yard/core";
import { wineCellarExample } from "@yard/content-noir";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { skin } from "../shared/theme/skin.ts";
import { ACT_DISTRICT } from "../assets/settings.ts";
import { rainsOn } from "../shared/assets/resolve.ts";
import { Art } from "../shared/ui/Art.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { Rain, WholePicture, useAnim } from "./parts.tsx";
import { Harrow } from "../stage/cinema.ts";
import { guidedSession } from "./teach/guided.ts";
import { Streaks, streakRows } from "./Streak.tsx";
import { variantShown } from "./variant.ts";
import { useFrameNow } from "../shared/layout/phone.ts";
import { WIDEST } from "../shared/layout/screens.ts";
import { TITLE_PHONE, phoneTitleSize } from "../shared/layout/run-phone.ts";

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
  // On a phone the cover's padding is a phone's, and what still runs past its foot (a short phone, a save's extra lines)
  // scrolls in it rather than past the screen (TITLE_PHONE).
  const phone = useFrameNow()?.form === "phone";
  const cover = phone ? ({ padding: `${TITLE_PHONE.pad}px ${TITLE_PHONE.side}px`, overflowY: "auto", overscrollBehavior: "contain" } as const) : { padding: "56px 48px" };
  if (skin.parts.backdrop === "whole") {
    const bg = `bg/district/${ACT_DISTRICT[1] ?? "flats"}`;
    return (
      <div data-region={props.region} data-anim={anim ? "on" : "off"} className="run-screen" style={{ display: "block", overflow: "hidden" }}>
        <WholePicture bg={bg} act={1} figures={[{ who: "augie", pose: "idle", x: TITLE_AUGIE_X }]}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "24%", background: "linear-gradient(to bottom, transparent, var(--ground))" }} />
        </WholePicture>
        {rainsOn(bg) && <Rain width={WIDEST} height={900} />}
        <Harrow still={!anim} />
        <div className="col" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: COVER, ...cover, gap: 0, background: "var(--panel)", borderRight: "var(--stroke) solid var(--line)" }}>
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
      <div className="col" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: COVER, ...cover, gap: 0, background: "var(--ink)", borderRight: "var(--stroke) solid var(--paper)" }}>
        {props.children}
      </div>
    </div>
  );
}

/**
 * The site that serves this build, when one does: HYPERDRAFT's Docker build sets VITE_YARD_HOME to its roguelike
 * shelf ("/roguelike/"), and the kicker becomes the one quiet way back to it, in the site's words for that shelf
 * (VITE_YARD_HOME_LABEL, "HYPERDRAFT / ROGUELIKE"; the skin's brand when unset). The client's own builds leave
 * both unset, so there the kicker stays plain text. owner 2026-12-06: "I would like visitors to be able to see yard."
 */
const HOME: string | undefined = import.meta.env["VITE_YARD_HOME"] || undefined;
const HOME_LABEL: string = import.meta.env["VITE_YARD_HOME_LABEL"] || skin.title.brand;

/**
 * The title with its kicker over it; on a phone, `size` is the title's words' size (`phoneTitleSize`). The title keeps
 * to one line, no larger than the cover's width holds (`nameEm`), so the cover is as tall as TITLE_PHONE counts.
 */
export function TitleBlock(props: { readonly size?: number | undefined }) {
  const kicker = { letterSpacing: "0.3em", fontSize: "var(--fs-md)" } as const;
  const phone = props.size !== undefined;
  const size = phone ? `${props.size}px` : "calc(var(--fs-title) * 1.5)";
  return (
    <div className="col" style={{ gap: phone ? TITLE_PHONE.between : 8, flex: "none", containerType: "inline-size" }}>
      {HOME === undefined ? (
        <div className="kicker" style={kicker}>
          {skin.title.brand}
        </div>
      ) : (
        // Above the title's h1, whose tight line box reaches up over the kicker; its padding is a finger's room and moves nothing.
        <a href={HOME} data-control="home" className="kicker" aria-label={`${HOME_LABEL}: back to the shelf`} style={{ ...kicker, color: "inherit", textDecoration: "none", alignSelf: "flex-start", position: "relative", zIndex: 1, padding: "14px 0", margin: "-14px 0" }}>
          ← {HOME_LABEL}
        </a>
      )}
      <h1 style={{ fontSize: `min(${size}, ${(100 / skin.title.nameEm).toFixed(2)}cqi)`, lineHeight: 0.9, whiteSpace: "nowrap" }}>{skin.title.name}</h1>
    </div>
  );
}

function MenuButton(props: { readonly control?: string; readonly onClick: () => void; readonly primary?: boolean; readonly tip?: TipWords; readonly children: ReactNode; readonly after?: ReactNode }) {
  const tip = useTip(props.tip ?? { title: "", line: "" });
  // On a phone each row is a tap tall (TITLE_PHONE.row), its words on one line.
  const phone = useFrameNow()?.form === "phone";
  return (
    <button
      type="button"
      {...(props.tip === undefined ? {} : tip)}
      data-control={props.control}
      onClick={props.onClick}
      className={props.primary === true ? "spot-fill" : undefined}
      style={{ display: "flex", alignItems: "center", gap: 14, textAlign: "left", padding: phone ? "0 16px" : "8px 16px", fontSize: "var(--fs-xl)", borderColor: props.primary === true ? "var(--spot)" : undefined, ...(phone ? { flex: "none", minHeight: TITLE_PHONE.row } : {}) }}
    >
      {props.children}
      {props.after}
    </button>
  );
}

/**
 * A saved run of another variant than the page plays (BUILD.md V1: a save loads under no other variant): a plain
 * sentence naming it, and a way to open it, which loads the page under its variant.
 */
function OtherVariant(props: { readonly saved: TuningName }) {
  const store = useStore();
  const title = variantShown(store.pageGame, props.saved)?.title ?? props.saved;
  // The page's own address with the save's variant: everything else it names (a skin, the test hooks) is kept.
  const params = new URLSearchParams(typeof location === "undefined" ? "" : location.search);
  params.set("variant", props.saved);
  const href = `?${params.toString()}`;
  return (
    <>
      <div className="serif small" data-region="other-variant">
        You have a run saved in {title}.
      </div>
      <a href={href} data-control="open-variant" className="link" style={{ display: "flex", alignItems: "center", gap: 14, padding: "8px 16px", fontSize: "var(--fs-xl)", border: "var(--stroke-hair) solid var(--paper)", textDecoration: "none", minHeight: "var(--tap-min)" }}>
        CONTINUE IT
      </a>
    </>
  );
}

export function Title() {
  const store = useStore();
  const snap = useSnap();
  const save = snap.save;
  const env = save.kind === "ok" ? save.envelope : null;
  // A finished run's save opens its summary, not the run (owner 2026-12-02, BRIEF §5: no continue after a loss).
  const over = env !== null && env.state.screen.screen === "over" ? env.state.screen.result : null;
  const run = env?.state.run ?? null;
  const frame = useFrameNow();
  // On a phone the title's words take the room the menu leaves: CONTINUE or THE LAST RUN, NEW RUN, TUTORIAL, the row of
  // WIKI, SETTINGS and CREDITS, and a save's lines (TITLE_PHONE).
  const rows = (run !== null ? 1 : 0) + 2 + 1 + (save.kind === "stale" ? 1 : 0) + (save.kind === "otherVariant" ? 2 : 0);
  const size = frame?.form === "phone" ? phoneTitleSize(frame.size.h - TITLE_PHONE.streak * streakRows(snap.past), rows, skin.fontSize.title * 1.5) : undefined;
  return (
    <TitleBackdrop region="title">
      <TitleBlock size={size} />
      <nav className="col" aria-label="Title menu" style={{ gap: size === undefined ? 10 : TITLE_PHONE.gap, marginTop: "auto", maxWidth: 400, ...(size === undefined ? {} : { paddingTop: TITLE_PHONE.gap, flex: "none" }) }}>
        <Streaks />
        {run !== null && over === null && (
          <MenuButton
            control="continue"
            primary
            onClick={() => store.continueRun()}
            tip={{ title: "Continue", line: `Act ${run.act}, day ${run.day}, HP ${run.hp} of ${run.maxHp}${run.difficulty === "hard" ? ", Hard" : ""}.` }}
            after={
              <span className="title-run" aria-hidden="true">
                <span>DAY {run.day}</span>
                <span className="title-hp">
                  <Sym name="heart" size={18} />
                  {run.hp}/{run.maxHp}
                </span>
              </span>
            }
          >
            CONTINUE
          </MenuButton>
        )}
        {save.kind === "stale" && <div className="serif small">This save was made by a different version of the game.</div>}
        {save.kind === "otherVariant" && <OtherVariant saved={save.saved} />}
        {/* screen R4, 2026-12-05: "On the title NEW RUN is the first choice and the guided wine cellar the second." */}
        <MenuButton control="new-run" primary={run === null || over !== null} onClick={() => store.openNewRun()}>
          NEW RUN
        </MenuButton>
        <MenuButton control="guided" onClick={() => store.load(guidedSession(store.pageGame, wineCellarExample))} tip={{ title: "Tutorial", line: "A short case that shows you how to play. It takes about five minutes." }}>
          TUTORIAL
        </MenuButton>
        {run !== null && over !== null && (
          <MenuButton control="continue" onClick={() => store.continueRun()} tip={{ title: "The last run", line: `${over === "won" ? "Won" : "Lost"} on day ${run.day} of Act ${run.act}.` }}>
            THE LAST RUN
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
      </nav>
    </TitleBackdrop>
  );
}

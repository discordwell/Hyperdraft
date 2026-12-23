// The title as it is drawn, from a few plain facts (SPEC §7.9): the ink cover at the left with HYPERDRAFT YARD in
// capitals over "Harrow, 1931", CONTINUE when a run is in progress (its day and HP as symbols), NEW RUN, the guided wine
// cellar, WIKI, SETTINGS and CREDITS, over the night behind it. The first script draws it before the game has come
// (Door.tsx) and the game draws the same (Title.tsx), so nothing of the game is imported here. Read by eye (screen R4,
// 2026-12-05): NEW RUN is the first choice and the guided cellar the second, on the very first launch too; the
// epigraph opens the new run, where Ida's carbon starts, and each note is a tooltip. The title held 42 words (screen
// look 3).
//
// owner 2026-12-02, brand.md: HYPERDRAFT is written in capitals.

import type { ReactNode } from "react";
import { TITLE_PHONE, phoneTitleSize } from "../shared/layout/run-phone.ts";
import { useFrameNow } from "../shared/layout/phone.ts";
import { COVER_WIDE, titlePicture } from "../shared/layout/title-picture.ts";
import { skin } from "../shared/theme/skin.ts";
import { Sym } from "../shared/ui/Sym.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import type { Past } from "../shared/session/past.ts";
import { Streaks, streakRows } from "./Streak.tsx";
import { TITLE_TINY } from "./title-still.gen.ts";
import TITLE_STILL from "./title-still.webp";
import "./style.ts";

/**
 * The title's picture standing still (gfx/title-still.ts), where the picture itself will lie: what is behind the cover
 * until that has come. `at`: the part of it that fills a page with no cover. `sharp`: a finer still, laid over the soft
 * one, for a page the picture never comes to.
 */
export function TitleStill(props: { readonly at?: string; readonly sharp?: string }) {
  const frame = useFrameNow();
  const r = frame === null || props.at !== undefined ? null : titlePicture(frame.size.w, frame.size.h);
  const at = r === null ? `${props.at ?? "center"} / cover no-repeat` : `${r.x}px ${r.y}px / ${r.w}px ${r.h}px no-repeat`;
  const stills = [...(props.sharp === undefined ? [] : [props.sharp]), TITLE_STILL, TITLE_TINY];
  return <div data-title-still="" aria-hidden="true" style={{ position: "absolute", inset: 0, background: stills.map((s) => `${at} url(${s})`).join(", ") }} />;
}

/** The cover over what is `behind` it: the title's own and the new run's. */
export function TitleBackdrop(props: { readonly region: string; readonly still: boolean; readonly behind: ReactNode; readonly children: ReactNode }) {
  // On a phone the cover's padding is a phone's, and what still runs past its foot (a short phone, a save's extra lines)
  // scrolls in it rather than past the screen (TITLE_PHONE).
  const phone = useFrameNow()?.form === "phone";
  const cover = phone ? ({ padding: `${TITLE_PHONE.pad}px ${TITLE_PHONE.side}px`, overflowY: "auto", overscrollBehavior: "contain" } as const) : { padding: "56px 48px" };
  const whole = skin.parts.backdrop === "whole";
  return (
    <div data-region={props.region} data-anim={props.still ? "off" : "on"} className="run-screen" style={{ display: "block", overflow: "hidden" }}>
      {props.behind}
      <div className="col" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: COVER_WIDE, ...cover, gap: 0, background: skin.title.cover, borderRight: `var(--stroke) solid var(${whole ? "--line" : "--paper"})` }}>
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

function MenuButton(props: { readonly control: Press; readonly pressed: boolean; readonly onClick: () => void; readonly primary?: boolean; readonly tip?: TipWords; readonly children: ReactNode; readonly after?: ReactNode }) {
  const tip = useTip(props.tip ?? { title: "", line: "" });
  // On a phone each row is a tap tall (TITLE_PHONE.row), its words on one line.
  const phone = useFrameNow()?.form === "phone";
  return (
    <button
      type="button"
      {...(props.tip === undefined ? {} : tip)}
      data-control={props.control}
      data-coming={props.pressed ? "true" : undefined}
      onClick={props.onClick}
      className={props.primary === true ? "spot-fill" : undefined}
      style={{ display: "flex", alignItems: "center", gap: 14, textAlign: "left", padding: phone ? "0 16px" : "8px 16px", fontSize: "var(--fs-xl)", borderColor: props.primary === true ? "var(--spot)" : undefined, ...(phone ? { flex: "none", minHeight: TITLE_PHONE.row } : {}) }}
    >
      {props.children}
      {props.after}
    </button>
  );
}

/** What the menu's buttons do, by their names. */
export type Press = "continue" | "new-run" | "guided" | "wiki" | "settings" | "credits";

/** The run in the save, as the title tells it; `over`: how a finished one ended. */
export type TitleRun = { readonly act: number; readonly day: number; readonly hp: number; readonly maxHp: number; readonly hard: boolean; readonly over: "won" | "lost" | null };

export type TitleFacts = {
  readonly run: TitleRun | null;
  /** The runs this browser remembers: the wins in a row over the menu. */
  readonly past: Past;
  readonly still: boolean;
  readonly behind: ReactNode;
  readonly press: (what: Press) => void;
  /** The press the page is still bringing the game for. */
  readonly pressed?: Press | null;
  /** What a save that cannot be continued says, and how many rows of the menu it takes. */
  readonly note?: { readonly node: ReactNode; readonly rows: number } | null;
};

export function TitlePage(props: TitleFacts) {
  const { run, press } = props;
  // A finished run's save opens its summary, not the run (owner 2026-12-02, BRIEF §5: no continue after a loss).
  const over = run?.over ?? null;
  const frame = useFrameNow();
  // On a phone the title's words take the room the menu leaves: CONTINUE or THE LAST RUN, NEW RUN, TUTORIAL, the row of
  // WIKI, SETTINGS and CREDITS, and a save's lines (TITLE_PHONE).
  const rows = (run !== null ? 1 : 0) + 2 + 1 + (props.note?.rows ?? 0);
  const size = frame?.form === "phone" ? phoneTitleSize(frame.size.h - TITLE_PHONE.streak * streakRows(props.past), rows, skin.fontSize.title * 1.5) : undefined;
  const button = (control: Press) => ({ control, pressed: props.pressed === control, onClick: () => press(control) });
  return (
    <TitleBackdrop region="title" still={props.still} behind={props.behind}>
      <TitleBlock size={size} />
      <nav className="col" aria-label="Title menu" style={{ gap: size === undefined ? 10 : TITLE_PHONE.gap, marginTop: "auto", maxWidth: 400, ...(size === undefined ? {} : { paddingTop: TITLE_PHONE.gap, flex: "none" }) }}>
        <Streaks past={props.past} />
        {run !== null && over === null && (
          <MenuButton
            {...button("continue")}
            primary
            tip={{ title: "Continue", line: `Act ${run.act}, day ${run.day}, HP ${run.hp} of ${run.maxHp}${run.hard ? ", Hard" : ""}.` }}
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
        {props.note?.node}
        {/* screen R4, 2026-12-05: "On the title NEW RUN is the first choice and the guided wine cellar the second." */}
        <MenuButton {...button("new-run")} primary={run === null || over !== null}>
          NEW RUN
        </MenuButton>
        <MenuButton {...button("guided")} tip={{ title: "Tutorial", line: "A short case that shows you how to play. It takes about five minutes." }}>
          TUTORIAL
        </MenuButton>
        {run !== null && over !== null && (
          <MenuButton {...button("continue")} tip={{ title: "The last run", line: `${over === "won" ? "Won" : "Lost"} on day ${run.day} of Act ${run.act}.` }}>
            THE LAST RUN
          </MenuButton>
        )}
        <div className="row" style={{ gap: 10, flexWrap: "nowrap" }}>
          {(["wiki", "settings", "credits"] as const).map((what) => (
            <button key={what} type="button" data-control={what} data-coming={props.pressed === what ? "true" : undefined} style={{ flex: 1 }} onClick={() => press(what)}>
              {what.toUpperCase()}
            </button>
          ))}
        </div>
      </nav>
    </TitleBackdrop>
  );
}

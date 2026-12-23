// The title as it is drawn, from a few plain facts (SPEC §7.9): the night over the whole page, darker to the left, and in
// that dark HYPERDRAFT YARD in capitals over "Harrow, 1931" as large as a poster's, CONTINUE when a run is in progress
// (its day and HP as symbols), NEW RUN, the guided wine cellar, WIKI, SETTINGS and CREDITS: the first choice a yellow bar,
// the others bare letters that a yellow bar slides in behind. A phone has the words on a panel over the picture instead. The first script draws it before the game has come
// (Door.tsx) and the game draws the same (Title.tsx), so nothing of the game is imported here. Read by eye (screen R4,
// 2026-12-05): NEW RUN is the first choice and the guided cellar the second, on the very first launch too; the
// epigraph opens the new run, where Ida's carbon starts, and each note is a tooltip. The title held 42 words (screen
// look 3).
//
// owner 2026-12-02, brand.md: HYPERDRAFT is written in capitals.

import type { CSSProperties, ReactNode } from "react";
import { TITLE_PHONE, phoneTitleSize } from "../shared/layout/run-phone.ts";
import { useFrameNow } from "../shared/layout/phone.ts";
import { COVER_WIDE, titlePicture, titleWords } from "../shared/layout/title-picture.ts";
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

/** How strongly the title's dark covers the picture, from the page's left edge to where it is gone: shares of the shade's own width. */
const SHADE = [[96, 0], [92, 24], [66, 40], [25, 52], [0, 62]] as const;
/** The same colour as the phone's panel, which is all but shut. */
const DARK = skin.title.cover.slice(0, 7);
const shade = `linear-gradient(100deg, ${SHADE.map(([much, at]) => `color-mix(in srgb, ${DARK} ${much}%, transparent) ${at}%`).join(", ")})`;

/** The words over what is `behind` them: the title's own and the new run's. `size`: the name's on a phone, or none there. */
export function TitleBackdrop(props: { readonly region: string; readonly still: boolean; readonly behind: ReactNode; readonly size?: number | undefined; readonly children: ReactNode }) {
  const frame = useFrameNow();
  const k = frame === null ? 1 : titleWords(frame.size);
  return (
    <div data-region={props.region} data-anim={props.still ? "off" : "on"} className="run-screen" style={{ display: "block", overflow: "hidden" }}>
      {props.behind}
      {frame?.form === "phone" ? (
        // On a phone the cover's padding is a phone's, and what still runs past its foot (a short phone, a save's extra
        // lines) scrolls in it rather than past the screen (TITLE_PHONE).
        <div className="col" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: COVER_WIDE, padding: `${TITLE_PHONE.pad}px ${TITLE_PHONE.side}px`, overflowY: "auto", overscrollBehavior: "contain", gap: 0, background: skin.title.cover, borderRight: `var(--stroke) solid var(${skin.parts.backdrop === "whole" ? "--line" : "--paper"})` }}>
          {props.size !== undefined && <TitleBlock size={props.size} />}
          {props.children}
        </div>
      ) : (
        <div className="front" style={{ "--k": k } as CSSProperties}>
          <div className="front-shade" aria-hidden="true" style={{ background: shade }} />
          <div className="front-name">
            <Kicker />
            <h1>
              {skin.title.name.split(" ").map((word) => (
                <span key={word}>{word} </span>
              ))}
            </h1>
          </div>
          <div className="front-room">{props.children}</div>
        </div>
      )}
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

const KICKER = { letterSpacing: "0.3em", fontSize: "var(--fs-md)" } as const;

/** The line over the name: whose shelf the game stands on, and the way back to it where one serves this build. */
function Kicker() {
  return HOME === undefined ? (
    <div className="kicker" style={KICKER}>
      {skin.title.brand}
    </div>
  ) : (
    // Above the title's h1, whose tight line box reaches up over the kicker; its padding is a finger's room and moves nothing.
    <a href={HOME} data-control="home" className="kicker" aria-label={`${HOME_LABEL}: back to the shelf`} style={{ ...KICKER, color: "inherit", textDecoration: "none", alignSelf: "flex-start", position: "relative", zIndex: 1, padding: "14px 0", margin: "-14px 0" }}>
      ← {HOME_LABEL}
    </a>
  );
}

/**
 * The name on one line with its kicker over it; on a phone, `size` is the words' size (`phoneTitleSize`). It is no larger
 * than the cover's width holds (`nameEm`), so the cover is as tall as TITLE_PHONE counts.
 */
export function TitleBlock(props: { readonly size?: number | undefined }) {
  const phone = props.size !== undefined;
  const size = phone ? `${props.size}px` : "calc(var(--fs-title) * 1.5)";
  return (
    <div className="col" style={{ gap: phone ? TITLE_PHONE.between : 8, flex: "none", containerType: "inline-size" }}>
      <Kicker />
      <h1 style={{ fontSize: `min(${size}, ${(100 / skin.title.nameEm).toFixed(2)}cqi)`, lineHeight: 0.9, whiteSpace: "nowrap" }}>{skin.title.name}</h1>
    </div>
  );
}

/** A row of the title's or the new run's choices at a desk: `first`, the yellow bar; any other, bare letters a yellow bar slides in behind under the pointer. */
export const frontChoice = (first: boolean, small = false) => ({ className: "front-choice", "data-first": first ? "" : undefined, "data-small": small ? "" : undefined });

function MenuButton(props: { readonly control: Press; readonly pressed: boolean; readonly onClick: () => void; readonly primary?: boolean; readonly tip?: TipWords; readonly children: ReactNode; readonly after?: ReactNode }) {
  const tip = useTip(props.tip ?? { title: "", line: "" });
  // On a phone each row is a tap tall (TITLE_PHONE.row), its words on one line.
  const phone = useFrameNow()?.form === "phone";
  const first = props.primary === true;
  return (
    <button
      type="button"
      {...(props.tip === undefined ? {} : tip)}
      data-control={props.control}
      data-coming={props.pressed ? "true" : undefined}
      onClick={props.onClick}
      {...(phone
        ? { className: first ? "spot-fill" : undefined, style: { display: "flex", alignItems: "center", gap: 14, textAlign: "left", padding: "0 16px", fontSize: "var(--fs-xl)", borderColor: first ? "var(--spot)" : undefined, flex: "none", minHeight: TITLE_PHONE.row } }
        : frontChoice(first))}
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
  readonly press: (what: Press) => void;
  /** The press the page is still bringing the game for. */
  readonly pressed?: Press | null;
  /** What a save that cannot be continued says, and how many rows of the menu it takes. */
  readonly note?: { readonly node: ReactNode; readonly rows: number } | null;
};

/** The name's size on a phone, where its words take the room the menu leaves: CONTINUE or THE LAST RUN, NEW RUN, TUTORIAL, the row of WIKI, SETTINGS and CREDITS, and a save's lines (TITLE_PHONE). None at a desk. */
export function usePhoneTitleSize(facts: Pick<TitleFacts, "run" | "past" | "note">): number | undefined {
  const frame = useFrameNow();
  const rows = (facts.run !== null ? 1 : 0) + 2 + 1 + (facts.note?.rows ?? 0);
  return frame?.form === "phone" ? phoneTitleSize(frame.size.h - TITLE_PHONE.streak * streakRows(facts.past), rows, skin.fontSize.title * 1.5) : undefined;
}

export function TitlePage(props: TitleFacts & { readonly still: boolean; readonly behind: ReactNode }) {
  const size = usePhoneTitleSize(props);
  return (
    <TitleBackdrop region="title" still={props.still} behind={props.behind} size={size}>
      <TitleMenu {...props} />
    </TitleBackdrop>
  );
}

/** What the title offers. */
export function TitleMenu(props: TitleFacts) {
  const { run, press } = props;
  // A finished run's save opens its summary, not the run (owner 2026-12-02, BRIEF §5: no continue after a loss).
  const over = run?.over ?? null;
  const phone = useFrameNow()?.form === "phone";
  const button = (control: Press) => ({ control, pressed: props.pressed === control, onClick: () => press(control) });
  return (
    <nav aria-label="Title menu" {...(phone ? { className: "col", style: { gap: TITLE_PHONE.gap, marginTop: "auto", maxWidth: 400, paddingTop: TITLE_PHONE.gap, flex: "none" } } : { className: "front-menu" })}>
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
      <MenuButton {...button("guided")} tip={{ title: "Tutorial", line: "A short case that shows you how to play. It takes about five minutes.", below: true }}>
        TUTORIAL
      </MenuButton>
      {run !== null && over !== null && (
        <MenuButton {...button("continue")} tip={{ title: "The last run", line: `${over === "won" ? "Won" : "Lost"} on day ${run.day} of Act ${run.act}.` }}>
          THE LAST RUN
        </MenuButton>
      )}
      <div className="row front-small" style={{ gap: phone ? 10 : undefined, flexWrap: "nowrap" }}>
        {(["wiki", "settings", "credits"] as const).map((what) => (
          <button key={what} type="button" data-control={what} data-coming={props.pressed === what ? "true" : undefined} {...(phone ? { style: { flex: 1 } } : frontChoice(false, true))} onClick={() => press(what)}>
            {what.toUpperCase()}
          </button>
        ))}
      </div>
    </nav>
  );
}

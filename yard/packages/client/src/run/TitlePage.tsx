// The title as it is drawn, from a few plain facts (SPEC §7.9): the night over the whole page, darker to the left, and in
// that dark HYPERDRAFT YARD in capitals over "Harrow, 1931" as large as a poster's, then what it starts, always in this
// order: CONTINUE with a run in progress (its act, day and HP, how hard it is and who tells it), REGULAR, HARD, who else may
// tell a run on Hard once one is won (shared/session/called.ts), TUTORIAL, and small under them THE LAST RUN, WIKI, SETTINGS
// and CREDITS. One of them is a yellow bar (starts.ts `litOf`), the others bare letters that a
// yellow bar slides in behind. A phone has the words on a panel over the picture instead. The first script draws it
// before the game has come (Door.tsx) and the game draws the same (Title.tsx), so nothing of the game is imported here.
//
// owner 2026-12-02, brand.md: HYPERDRAFT is written in capitals.

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import type { Difficulty } from "@yard/core";
// By its file, for the package brings the whole game's protocol with it.
import { RECORD_NOTICE } from "../../../protocol/src/runlog/words.ts";
import { TITLE_PHONE, phoneTitleSize } from "../shared/layout/run-phone.ts";
import { FrameContext, useFrameNow } from "../shared/layout/phone.ts";
import { NO_INSETS, wholeOf } from "../shared/layout/screens.ts";
import { COVER_WIDE, titlePicture, titleWords } from "../shared/layout/title-picture.ts";
import { skin } from "../shared/theme/skin.ts";
import { Sym } from "../shared/ui/Sym.tsx";
import { useLaid } from "../shared/ui/Laid.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import type { Past } from "../shared/session/past.ts";
import { DIFFICULTY_NAME, streakWords } from "../shared/session/past.ts";
import { shade } from "./front.ts";
import type { Teller } from "../shared/session/called.ts";
import { TUTORIAL_TIP, beside as whatItDoes, pressOn } from "../../../shell/src/app/starts.ts";
import type { TitleRun } from "./starts.ts";
import { litOf } from "./starts.ts";
import { InARow } from "./Streak.tsx";
import type { Asked } from "./ToldFirst.tsx";
import { ToldFirst, byFinger, useAsking } from "./ToldFirst.tsx";
import { TITLE_TINY } from "./title-still.gen.ts";
import TITLE_STILL from "./title-still.webp";
import "./title-style.ts";
import { useInputKind } from "../shared/app/input.ts";
import { SpeakerSign, soundTip } from "../shared/ui/Speaker.tsx";

/**
 * The title's picture standing still (gfx/title-still.ts), where the picture itself will lie: what is behind the cover
 * until that has come. `at`: the part of it that fills a page with no cover. `sharp`: a finer still, laid over the soft
 * one, for a page the picture never comes to.
 */
export function TitleStill(props: { readonly at?: string; readonly sharp?: string }) {
  const frame = useFrameNow();
  const r = frame === null || props.at !== undefined ? null : titlePicture(frame.size.w, frame.size.h);
  const at = r === null ? `${props.at ?? "center"} / cover no-repeat` : `${r.x}px ${r.y}px / ${r.w}px ${r.h}px no-repeat`;
  const stills = [useLaid(props.sharp ?? null), useLaid(TITLE_STILL), `url(${TITLE_TINY})`];
  return <div data-title-still="" aria-hidden="true" style={{ position: "absolute", inset: 0, background: stills.map((s) => `${at} ${s}`).join(", ") }} />;
}

/** The title's words over what is `behind` them. `size`: the name's on a phone, or none there. The picture reaches every edge of the window, whatever its shape. */
export function TitleBackdrop(props: { readonly still: boolean; readonly behind: ReactNode; readonly size?: number | undefined; /** What lies over the picture beside them. */ readonly over?: ReactNode; readonly children: ReactNode }) {
  const box = useFrameNow();
  const past = box?.past ?? NO_INSETS;
  const frame = box === null ? null : wholeOf(box);
  const k = frame === null ? 1 : titleWords(frame.size);
  const page = (
    <div data-region="title" data-anim={props.still ? "off" : "on"} className="run-screen" style={{ display: "block", overflow: "hidden", inset: `${-past.top}px ${-past.right}px ${-past.bottom}px ${-past.left}px` }}>
      {props.behind}
      {frame?.form === "phone" ? (
        // On a phone the cover's padding is a phone's, and what still runs past its foot (a short phone, a save's extra
        // lines) scrolls in it rather than past the screen (TITLE_PHONE).
        <div className="col" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `calc(${COVER_WIDE} + ${past.left}px)`, padding: `${TITLE_PHONE.pad + past.top}px ${TITLE_PHONE.side}px ${TITLE_PHONE.pad + past.bottom}px ${TITLE_PHONE.side + past.left}px`, overflowY: "auto", overscrollBehavior: "contain", gap: 0, background: skin.title.cover, borderRight: `var(--stroke) solid var(${skin.parts.backdrop === "whole" ? "--line" : "--paper"})` }}>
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
          {props.over}
        </div>
      )}
      {frame?.form === "phone" && props.over}
    </div>
  );
  return <FrameContext.Provider value={frame}>{page}</FrameContext.Provider>;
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
    // Above the title's h1, whose tight line box reaches up over the kicker; its padding is a finger's room and moves nothing: it
    // stands in the kicker's own row. Regression (the owner's side, 2026-12-24): the link was the row, so its margins drew the
    // name up under it and the H of HARROW touched it.
    <div className="kicker" style={KICKER}>
      <a href={HOME} data-control="home" aria-label={`${HOME_LABEL}: back to the shelf`} style={{ display: "inline-block", color: "inherit", textDecoration: "none", position: "relative", zIndex: 1, padding: "14px 0", margin: "-14px 0" }}>
        ← {HOME_LABEL}
      </a>
    </div>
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

/** The menu's choices, at a desk and on a phone: what one of them says stands at the side of them all (`TipWords.side`). */
const CHOICES = "[data-region=title] nav button";

/** A row of the page's choices at a desk: `first`, the yellow bar; any other, a dark one the yellow slides over under the pointer; `small`, bare letters. */
export const frontChoice = (first: boolean, small = false) => ({ className: "front-choice", "data-first": first ? "" : undefined, "data-small": small ? "" : undefined });

/** The question before a run is given up, in its two rows. */
const Asks = ({ of }: { readonly of: string }) => (
  <span className="front-asks" role="status">
    {of.slice(0, of.indexOf(". ") + 2)}
    <span>{of.slice(of.indexOf(". ") + 2)}</span>
  </span>
);

function MenuButton(props: { readonly control: Press; readonly pressed: boolean; readonly onClick: (e: MouseEvent) => void; readonly primary?: boolean; /** One of several in one row. */ readonly among?: boolean; readonly label?: string; readonly tip?: TipWords | undefined; /** The question it has turned into. */ readonly asks?: string | null; readonly children: ReactNode; readonly after?: ReactNode }) {
  const { asks = null, tip: words } = props;
  // The question says all there is to say.
  const tip = useTip({ ...(words ?? { title: "", line: "" }), ...(asks === null ? {} : { only: null }) });
  // On a phone each row is a tap tall (TITLE_PHONE.row), its words on one line.
  const phone = useFrameNow()?.form === "phone";
  const first = props.primary === true;
  return (
    <button
      type="button"
      {...(words === undefined ? {} : tip)}
      data-control={props.control}
      aria-label={asks === null ? props.label : undefined}
      data-coming={props.pressed ? "true" : undefined}
      data-lit={first ? "" : undefined}
      data-asks={asks === null ? undefined : "true"}
      onClick={props.onClick}
      // Held down, a key is one press and not many.
      onKeyDown={(e) => { if (e.repeat) e.preventDefault(); }}
      {...(phone && props.among === true
        ? { className: asks !== null ? "front-asked" : first ? "spot-fill" : undefined }
        : phone
        ? { className: asks !== null ? "front-asked" : first ? "spot-fill" : undefined, style: { display: "flex", alignItems: "center", gap: 14, textAlign: "left", padding: "0 16px", fontSize: "var(--fs-xl)", borderColor: first && asks === null ? "var(--spot)" : undefined, flex: "none", minHeight: TITLE_PHONE.row } }
        : frontChoice(first))}
    >
      {asks !== null ? (
        <Asks of={asks} />
      ) : (
        <>
          {props.children}
          {props.after}
        </>
      )}
    </button>
  );
}

/** Whoever tells a run another way, by the tuning it is played under (core deals.ts). */
type Told = `deal-${string}`;
const toldOf = (t: Teller): Told => t.tuning as Told;
/** What begins a run. */
type Begins = Difficulty | Told;
/** The way to begin that has turned into the question; `told`, by finger on somebody: who it is stands beside the menu (ToldFirst.tsx). */
type Question = Asked<Begins>;

/** What the title's buttons do, by their names. */
export type Press = "continue" | Begins | "tutorial" | "wiki" | "settings" | "credits";

/** Somebody who may tell the next run on Hard, on the title: his picture and what is different his way, once the game has come. */
export type TitleTeller = Teller & { readonly face?: ReactNode; readonly line?: string; readonly has?: string | null };

export type TitleFacts = {
  readonly run: TitleRun | null;
  /** The runs this browser remembers: the wins in a row beside REGULAR and HARD. */
  readonly past: Past;
  /** Nobody has played in this browser (starts.ts `neverPlayed`). */
  readonly fresh: boolean;
  /** Who else may tell a run on Hard. */
  readonly tellers: readonly TitleTeller[];
  /** What REGULAR and HARD ask first, or null with no run in the save: then they begin at one press. */
  readonly givesUp: string | null;
  /** Whether it says that runs are recorded: until this browser has begun one. */
  readonly records: boolean;
  /** What Hard does; nothing before the game has come. */
  readonly hard?: string;
  readonly press: (what: Press) => void;
  /** Whether anything is heard, and the speaker's press, which leads nowhere (ui/Speaker.tsx). */
  readonly sound: boolean;
  readonly onSound: () => void;
  /** The press the page is still bringing the game for. */
  readonly pressed?: string | null;
  /** What a save that cannot be continued says, and how many rows of the menu it takes. */
  readonly note?: { readonly node: ReactNode; readonly rows: number } | null;
  /** His last runs, once the game has come. */
  readonly runs?: ReactNode;
};

/** Whether a run waits to be gone on with. */
const goesOn = (f: Pick<TitleFacts, "run">): boolean => f.run !== null && f.run.over === null;

/** Whether a phone has REGULAR and HARD beside each other, for want of a row: with a run to go on with, and somebody else who may tell the next. */
const paired = (f: Pick<TitleFacts, "run" | "tellers">): boolean => goesOn(f) && f.tellers.length > 0;

/** The name's size on a phone, where its words take the room the menu leaves: CONTINUE, REGULAR, HARD, who else may tell it, TUTORIAL, the small row, a save's lines and the one on recording (TITLE_PHONE). None at a desk. */
export function usePhoneTitleSize(facts: Pick<TitleFacts, "run" | "note" | "records" | "tellers">): number | undefined {
  const frame = useFrameNow();
  const rows = (goesOn(facts) ? 1 : 0) + 3 + 1 + (facts.note?.rows ?? 0) + (facts.records ? 1 : 0) + (facts.tellers.length > 0 && !paired(facts) ? 1 : 0);
  return frame?.form === "phone" ? phoneTitleSize(frame.size.h, rows, skin.fontSize.title * 1.5) : undefined;
}

export function TitlePage(props: TitleFacts & { readonly still: boolean; readonly behind: ReactNode }) {
  const size = usePhoneTitleSize(props);
  const { givesUp } = props;
  const { asked, ask } = useAsking<Begins>((on) => `[data-control=${on}]`, kept);
  const press = (what: Press) => {
    ask(null);
    props.press(what);
  };
  const begin = (on: Begins) => (e: MouseEvent) => {
    // Regression (2026-12-24): a finger points at nobody, and a tap on a bare face began his run before anything had said who he
    // is. A finger's first press on somebody says it, with what is different their way and the run that is given up.
    const teller = props.tellers.find((t) => t.tuning === on), stands = asked?.on === on && asked.told === true;
    const finger = teller !== undefined && (stands || byFinger());
    const now = pressOn(asked, on, e.timeStamp, givesUp !== null || finger);
    if (now !== "begin") ask(now === null ? null : { ...now, told: finger });
    // Pressed again before its words have come, it goes on standing there.
    else if (!stands || teller?.line !== undefined) press(on);
  };
  const told = asked?.told === true ? props.tellers.find((t) => t.tuning === asked.on) : undefined;
  // At a desk they lie in the strip under the menu, unless what is said of recording stands there; on a phone, whose menu has
  // no room, over the picture beside it, where somebody's words take their place.
  const frame = useFrameNow(), phone = frame?.form === "phone", past = frame?.past ?? NO_INSETS;
  const beside = (
    <>
      {props.behind}
      <div className="front-beside" style={{ inset: `0 ${past.right}px ${past.bottom}px 0` }}>
        {told === undefined && props.runs}
      </div>
    </>
  );
  return (
    <TitleBackdrop
      still={props.still}
      behind={phone ? beside : props.behind}
      size={size}
      over={told !== undefined && <ToldFirst name={told.name} face={told.face} line={told.line} has={told.has} asks={givesUp === null ? undefined : <Asks of={givesUp} />} at={{ "data-control": told.tuning }} onClick={begin(toldOf(told))} />}
    >
      <TitleMenu {...props} press={press} asked={asked} begin={begin} />
      {!phone && !props.records && props.runs}
    </TitleBackdrop>
  );
}

/** The question that stands, or whose words do, kept beside the page: the game's title takes the place of the first script's under it. */
const kept: { now: Question | null } = { now: null };

/** How many of them have their names beside their faces: more stand by their faces alone. */
const NAMED = 3;

/** What the title offers. */
function TitleMenu(props: TitleFacts & { readonly asked: Question | null; readonly begin: (on: Begins) => (e: MouseEvent) => void }) {
  const { run, past, givesUp, asked, press, begin } = props;
  // A finished run's save opens its summary, not the run (owner 2026-12-02, BRIEF §5: no continue after a loss).
  const over = run?.over ?? null;
  const phone = useFrameNow()?.form === "phone";
  // While a button asks, it alone is lit, and so is the one he has pressed until what it leads to comes.
  const lit = props.pressed ?? asked?.on ?? litOf(props);
  const button = (control: Press) => ({ control, pressed: props.pressed === control, primary: lit === control, onClick: () => press(control) });
  const begins = (on: Begins) => ({
    ...button(on),
    // Said on a paper of its own, the question stands there.
    asks: asked?.on === on && asked.told !== true ? givesUp : null,
    onClick: begin(on),
  });
  const start = (d: Difficulty) => ({ ...begins(d), after: <InARow n={past.streaks[d].now} /> });
  const tip = (d: Difficulty, line: string): TipWords | undefined => {
    const row = streakWords(past.streaks[d], d);
    return line === "" && row === null ? undefined : { page: d === "hard" ? "t:hard" : null, title: DIFFICULTY_NAME[d], line: line === "" ? row! : line, math: line === "" ? null : row, large: true, width: 400, side: CHOICES };
  };
  const both = (
    <>
      <MenuButton {...start("regular")} tip={tip("regular", whatItDoes({}, "regular"))}>
        REGULAR
      </MenuButton>
      <MenuButton {...start("hard")} tip={tip("hard", props.hard ?? "")}>
        HARD
      </MenuButton>
    </>
  );
  return (
    <nav aria-label="Title menu" {...(phone ? { className: "col", style: { gap: TITLE_PHONE.gap, marginTop: "auto", maxWidth: 400, paddingTop: TITLE_PHONE.gap, flex: "none" } } : { className: "front-menu", "data-tight": paired(props) || (props.tellers.length > 0 && (props.note?.rows ?? 0) > 1) ? "" : undefined })}>
      {run !== null && over === null && (
        <MenuButton
          {...button("continue")}
          tip={{ title: "Continue", line: `${DIFFICULTY_NAME[run.hard ? "hard" : "regular"]}${run.teller === null ? "" : `, as ${run.teller} tells it`}. Act ${run.act}, day ${run.day}, HP ${run.hp} of ${run.maxHp}.` }}
          after={
            // Regression (a stranger's thumb, 2026-12-24): with no act in it the line said DAY 1, 70/70 after the first act's
            // boss as it does of a new run, and he believed the act was lost.
            <span className="title-run" aria-hidden="true">
              <span>
                ACT {run.act}
                <span>DAY {run.day}</span>
                <span className="title-hp">
                  <Sym name="heart" size={18} />
                  {run.hp}/{run.maxHp}
                </span>
              </span>
              <span>
                {DIFFICULTY_NAME[run.hard ? "hard" : "regular"]}
                {run.teller !== null && <span>{run.teller}</span>}
              </span>
            </span>
          }
        >
          CONTINUE
        </MenuButton>
      )}
      {props.note?.node}
      {/* The owner, 2026-12-24, for every game's title: "general rule instead of the hard/easy start where you have to
          click new game and then difficulty every game should have a "Regular" and a "Hard" difficulty options, as well as
          a tutorial that you can click on". One press on REGULAR or HARD and the run begins; only over a saved run does
          the button first ask, in its own place, what is given up. */}
      {phone && paired(props) ? <div className="front-pair">{both}</div> : both}
      {/* Regression (somebody's first evening, 2026-12-24): after a won run three new ones waited, and the title looked as it
          had before it. */}
      {props.tellers.length > 0 && (
        <div className="front-called" data-region="called" data-faces={props.tellers.length > NAMED ? "" : undefined}>
          {props.tellers.map((t) => (
            <MenuButton key={t.id} among {...begins(toldOf(t))} label={`Hard, as ${t.name} tells it`} tip={t.line === undefined ? undefined : { page: "u:deals", title: `${t.name}, on Hard`, line: t.line, math: t.has ?? null, large: true, width: 400, side: CHOICES }}>
              <span className="front-face" data-signed={t.signed || undefined}>
                {t.face}
              </span>
              {props.tellers.length <= NAMED && <span>{t.name}</span>}
            </MenuButton>
          ))}
        </div>
      )}
      <MenuButton {...button("tutorial")} tip={TUTORIAL_TIP}>
        TUTORIAL
      </MenuButton>
      <div className="row front-small" style={{ gap: phone ? 10 : undefined, flexWrap: "nowrap" }}>
        {run !== null && over !== null && (
          <SmallButton {...button("continue")} tip={{ title: "The last run", line: `${over === "won" ? "Won" : "Lost"} on day ${run.day} of Act ${run.act}.` }}>
            THE LAST RUN
          </SmallButton>
        )}
        {(["wiki", "settings", "credits"] as const).map((what) => (
          <SmallButton key={what} {...button(what)}>
            {what.toUpperCase()}
          </SmallButton>
        ))}
        <SoundButton on={props.sound} onClick={props.onSound} />
      </div>
      {/* Until this browser has begun a run, where the page records (docs/yard/site/DESIGN.md 4.4). */}
      {props.records && (
        <p className="serif front-records" data-region="record-notice">
          {RECORD_NOTICE}
        </p>
      )}
    </nav>
  );
}

/** The speaker, at that row's end. */
function SoundButton(props: { readonly on: boolean; readonly onClick: () => void }) {
  const phone = useFrameNow()?.form === "phone", tip = useTip(soundTip(props.on, useInputKind() === "touch")), choice = frontChoice(false, true);
  return (
    <button type="button" {...tip} data-control="sound" aria-label={tip["data-tip"]} {...(phone ? { style: { flex: "0 0 auto", width: "var(--tap-min)", padding: 0, display: "grid", placeItems: "center" } } : choice)} onClick={props.onClick}>
      <span className="front-sound"><SpeakerSign sound={props.on} /></span>
    </button>
  );
}

/** One of the small row under the choices. */
function SmallButton(props: { readonly control: Press; readonly pressed: boolean; readonly onClick: () => void; readonly tip?: TipWords; readonly children: ReactNode }) {
  const tip = useTip(props.tip ?? { title: "", line: "" });
  const phone = useFrameNow()?.form === "phone";
  return (
    <button type="button" {...(props.tip === undefined ? {} : tip)} data-control={props.control} data-coming={props.pressed ? "true" : undefined} {...(phone ? { style: { flex: "1 1 auto", padding: "0 6px", whiteSpace: "nowrap" } } : frontChoice(false, true))} onClick={props.onClick}>
      {props.children}
    </button>
  );
}

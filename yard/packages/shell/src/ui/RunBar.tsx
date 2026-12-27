// The run bar's frame (SPEC §4.2): a strip across the top of a page that holds the game's items (each a glyph and its
// number with its words in a tooltip: `BarItem`), the variant a run plays when it is not the default, the drawers' and
// the settings' buttons, and a line when the browser will not keep the save. What the bar shows is the game's view's;
// the frame is the shell's (screen R4, 2026-12-05: words on the bar were six of every page's words at rest).
//
// A game may dress it (game.ts `BarDress`; ask T6-video-bar, the third game's bar as the video's own): a picture at its
// left, dress items (a glyph, a number and one short word, each its own block of words, never a control and never a
// tooltip's anchor), a middle (the act as a video's chapter), and a progress line under it that fires nothing. Each
// dress part carries `data-dress`, which `screen.dress` reads. A bar with no dress is drawn as it always was.

import type { CSSProperties, ReactNode, RefObject } from "react";
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { hasCorner } from "../app/corner.ts";
import { useInputKind } from "../app/input.ts";
import { SETTINGS_DRAWER } from "../app/store.ts";
import { WIKI_KEY } from "../wiki/glance.ts";
import { Sign } from "../wiki/signs.tsx";
import { PLAN_PAGE, openWiki, wiki } from "../wiki/store.ts";
import { goingOn } from "../app/going-on.ts";
import type { Store } from "../app/store.ts";
import { START_CONTROL, START_WORD, litOf, startsHere, tutorialTip } from "../app/starts.ts";
import type { BarDress, DressItem, GameShape, ProgressLine } from "../game.ts";
import { ATTR } from "../page.ts";
import { levelOf } from "../stage/level.ts";
import { PHONE } from "../theme/css.ts";
import { Art } from "./Art.tsx";
import { TipButton } from "./Button.tsx";
import { closes } from "./click.ts";
import { LevelMark } from "./Harder.tsx";
import { DealInBar } from "./Deals.tsx";
import { Glyph } from "./Glyph.tsx";
import { SoundButton } from "./Sound.tsx";
import type { TipProps, TipWords } from "./Tip.tsx";
import { useTip } from "./Tip.tsx";

/**
 * On a button of the bar that only opens something (the deck, the map, how the run goes, the rules, the settings): with an
 * explanation open, a finger's tap on it closes that and opens this, where a tap on any other control only closes it
 * (Tip.tsx `tapWhilePinned`). What it opens is shut again at no cost, so nothing is pressed that cannot be taken back.
 * 2026-12-23, as asked: the deck, this run, the rules and the settings; a fight's own acts and the end of a turn are not.
 * Regression (a run played by finger, 2026-12-23): with a mark's words open, the first tap on the deck did nothing to be seen.
 *
 * Nor does a press on it hurry a replay on: what plays waits under what it opens (app/App.tsx `PageStands`).
 */
export const OPENS_ONLY = { "data-tip-through": "", "data-opens-over": "" } as const;

/**
 * A glyph and its number on the bar, its words a tooltip; a button when it opens something. `valueOf` names the
 * engine's field the number shows (page.ts `data-value-of`), so the screen checks hold it to the engine's. `here`: what
 * it opens is the page already on the screen, so it stands pressed and a press does nothing. Regression (the Beast's
 * player of whole runs, 2026-12-22): the map's button on the map laid a second, smaller map beside it.
 * `sign`: the game's own drawing in the glyph's place.
 */
export function BarItem(props: { readonly glyph: string; readonly sign?: ReactNode; readonly n?: number | string | undefined; readonly tip: TipWords; readonly label: string; readonly onClick?: (() => void) | undefined; readonly valueOf?: string | undefined; readonly control?: string | undefined; readonly here?: boolean }) {
  const tip = useTip(props.tip);
  const phone = useForm() === "phone";
  const body = (
    <>
      {props.sign ?? <Glyph name={props.glyph} size={18} />}
      {props.n !== undefined && <span data-value-of={props.valueOf}>{props.n}</span>}
    </>
  );
  // On a phone what is tapped for its words is a tap's size: the bar's height, and never narrower than a tap, nor than its
  // number. Regression (a run's end at 712x300 with six things on the bar, 2026-12-24): "12/12" stood under the next sign.
  const style: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 5, ...(phone ? { flex: "none", minHeight: PHONE.tap, minWidth: PHONE.tap, justifyContent: "center" } : {}) };
  if (props.onClick === undefined)
    return (
      <span {...tip} role="img" aria-label={props.label} style={style}>
        {body}
      </span>
    );
  return (
    <button type="button" {...tip} data-control={props.control} aria-label={props.label} {...(props.here === true ? { "aria-pressed": true } : { ...OPENS_ONLY, onClick: props.onClick })} style={{ ...style, minHeight: phone ? PHONE.tap : 0, height: "100%", padding: "0 8px", fontSize: "var(--fs-md)", border: "none", ...(props.here === true ? { background: "var(--ground)", color: "var(--on-ground, var(--paper))", boxShadow: "inset 0 0 0 2px var(--line)", cursor: "default" } : {}) }}>
      {body}
    </button>
  );
}

/** What the settings' button says when pointed at, on the run bar and the title. */
export const SETTINGS_TIP = { title: "Settings", line: "Replay speed, motion, names, text size and recording runs." } as const;

/** How the shell's plain sign stands while what it opens is on the page (ui/Corner.tsx). */
export const PRESSED = { background: "var(--ground)", color: "var(--on-ground, var(--paper))", boxShadow: "inset 0 0 0 2px var(--line)" } as const;

/** What a game that draws a bar or a corner of its own gives its buttons: a drawing (`children`) in the shell's sign's place, and how they look. */
export type OwnButton = { readonly children?: ReactNode; readonly className?: string; readonly style?: CSSProperties };

/** The settings' button, a glyph with its words a tooltip like every other control (ask T7-settings-tip). It says that they are open, as the deck's and the map's signs do (ui/Corner.tsx), and shuts them. */
export function SettingsButton(props: OwnButton) {
  const store = useStore();
  const tip = useTip(SETTINGS_TIP);
  const phone = useForm() === "phone";
  const open = useSnap().shell.drawer === SETTINGS_DRAWER;
  return (
    <button type="button" {...tip} {...OPENS_ONLY} data-control="settings" className={props.className} aria-expanded={open} style={{ minHeight: phone ? PHONE.tap : 0, minWidth: phone ? PHONE.tap : undefined, height: "100%", padding: "0 8px", fontSize: "var(--fs-md)", border: "none", ...(open && props.children === undefined ? PRESSED : {}), ...props.style }} onClick={closes(() => store.send({ kind: "drawer", open: SETTINGS_DRAWER }))} aria-label="Settings">
      {props.children ?? <span style={{ fontSize: "1.7em", lineHeight: 0, verticalAlign: "-0.12em" }}>≡</span>}
    </button>
  );
}

/**
 * The bar's end: the way to the rules and the settings, or, for a game whose corner the shell lays over its pages
 * (ui/Corner.tsx), the place of that corner, kept free. `--corner-w` is how wide the corner stands, its edge and the bar's
 * own padding in it.
 */
function BarEnd() {
  const store = useStore();
  if (hasCorner(store.game.views, useSnap())) return <span aria-hidden="true" data-corner-room="" style={{ flex: "none", width: "calc(var(--corner-w, 12px) - 12px)" }} />;
  return (
    <>
      {store.game.words.terms !== undefined && <RulesButton />}
      <SoundButton />
      <SettingsButton />
    </>
  );
}

/** What the rules' button says when pointed at, on the run bar, the title and in the settings. */
export const RULES_TIP = { title: "Rules", line: "What the game's words mean. Ask about a rule." } as const;
/** What it says in a game with the wiki every game is to have (game.ts `WikiParts.frame`). */
export const WIKI_TIP = { title: "Wiki", line: "Every card, foe and word of the game, with a search. Point at a thing and press W to look it up." } as const;
/** The same to a finger, which points at nothing and has no W: with the wiki open the page behind it stands there to tap. */
const WIKI_TIP_TOUCH = { title: WIKI_TIP.title, line: "Every card, foe and word of the game, with a search. Open it and tap a thing on the page behind it to look it up." } as const;
type Wikied = { readonly wiki?: { readonly frame?: unknown } | undefined };
const framedIn = (game: Wikied): boolean => game.wiki?.frame !== undefined;
/** What the button that opens the rules, or the wiki, says in this game to the hand that plays, and the word on it. */
export const useRulesTip = (game: Wikied): TipWords => {
  const finger = useInputKind() === "touch";
  return !framedIn(game) ? RULES_TIP : finger ? WIKI_TIP_TOUCH : WIKI_TIP;
};
export const rulesTitle = (game: Wikied): string => (framedIn(game) ? WIKI_TIP : RULES_TIP).title;
export const rulesWord = (game: Wikied): string => rulesTitle(game).toUpperCase();
/** What the plan's button says when pointed at (the owner plans a run from its wiki before he plays it, 2026-12-22). */
export const PLAN_TIP = { title: "Plan a run", line: "Every card with its upgrades, what each stop gives, and your odds of finding any of them." } as const;

/**
 * The game's rules (wiki/Layer.tsx), on the run bar of every page of a run for a game that gives its terms: the way in
 * for a player who never points at a word, and the keys' way to every term. The same control stands where a layer
 * covers the bar (the introduction, a drawer) and on the ending, which has none (`RulesControl`); `stop` keeps its
 * press from the layer under it (the introduction goes on at a press anywhere). On the bar it is the bar's height; in a
 * row of controls (`row`) the row's, as tall as the control beside it, and its sign as large, with its word beside it as
 * the others have theirs (2026-12-24, one game's lead).
 */
export function RulesButton(props: OwnButton & { readonly stop?: boolean; readonly row?: boolean }) {
  const { game } = useStore();
  const words = useRulesTip(game), framed = framedIn(game);
  const tip = useTip(framed ? { ...words, key: WIKI_KEY } : words);
  const phone = useForm() === "phone";
  // In the frame the corner stays over the wiki, and the press that opened it shuts it (ui/Corner.tsx). The wiki has no
  // cross of its own there, so the sign stands pressed and is the cross while the wiki is open. Regression (a player's look
  // at a phone, 2026-12-24): the deck's and the map's sign turn dark while open, the book did not, and no way out was seen.
  const open = useSyncExternalStore(wiki.subscribe, wiki.isOpen, () => false) && framed;
  const shuts = open && props.row !== true;
  return (
    <button type="button" {...tip} {...OPENS_ONLY} data-control="rules" className={props.className} {...(framed ? { "aria-expanded": open } : {})} style={{ minHeight: phone ? PHONE.tap : 0, minWidth: phone ? PHONE.tap : undefined, ...(props.row === true ? { alignSelf: "stretch" } : { height: "100%" }), padding: "0 8px", fontSize: props.row === true && !framed ? "var(--fs-lg)" : "var(--fs-md)", border: "none", ...(framed && props.children === undefined ? { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 } : {}), ...(shuts && props.children === undefined ? PRESSED : {}), ...props.style }} onClick={(e) => (props.stop === true && e.stopPropagation(), open ? wiki.close() : openWiki())} aria-label={words.title}>
      {props.children ?? (framed ? <Sign name={shuts ? "x" : "book"} size={20} /> : "?")}
      {props.children === undefined && framed && props.row === true && rulesWord(game)}
    </button>
  );
}

/**
 * The Rules control in a row of controls where the game gives its terms (a drawer's head, the introduction's foot),
 * none where it does not. Regression (shell-mend, 2026-12-20; the owner: "I should be able to ask it to explain how a
 * particular mechanic works"): on 6 of bench-wiki's 28 frames (the new-run page, the introduction's three pages, the
 * fight's deck drawer, the ending) no Rules control was one press away.
 * Regression (shell-mend verify, round 1): drawn at the bar's height, a share of a row whose height is its content's,
 * it stood 18 px tall at the top of the drawer's 44 px head on the desk.
 */
export function RulesControl(props: { readonly stop?: boolean }) {
  const store = useStore();
  return store.game.words.terms === undefined ? null : <RulesButton {...props} row />;
}

/** What reads the story before a run, where a run no longer opens with it. */
export const storyTip = (store: Pick<Store<GameShape>, "tells">): TipWords => ({ title: "The story", line: `Shows the story so far.${store.tells ? " Its pictures come again on the way." : ""}` });

/**
 * The Rules control of a page with no run bar (the title and the new-run page, the ending: the game's own page or the
 * shell's; the introduction with no pictures): the shell stands one at its top right, labelled as the title page's.
 * `stop` keeps its press from the page under it (the introduction goes on at a press anywhere). It stands down on a
 * title or an ending with one of its own (theme/css.ts).
 * Regression (2026-12-22; the owner reads a game's wiki before he plays it): a title page a game draws itself had no way
 * to its wiki, which opened from the new-run page on.
 * `plan`: beside it the way to the page a run is planned from (wiki/store.ts `PLAN_PAGE`), for a build that has one.
 * On a title that has none of its own, the Tutorial too, as on every game's (2026-12-24, the owner). On a game's own new-run
 * page, the introduction, for somebody whose next run does not open with it (Store.story).
 */
export function PageRules(props: { readonly stop?: boolean; readonly plan?: boolean }) {
  const store = useStore();
  const phone = useForm() === "phone";
  const plan = props.plan === true && store.planned;
  const rules = store.game.words.terms !== undefined, says = useRulesTip(store.game);
  const { screen, save } = useSnap().shell;
  const story = screen === "newRun" && !startsHere(store) && store.story;
  // A title that begins its runs draws all four ways itself (app/Starts.tsx).
  const tutorial = screen === "title" && !startsHere(store) && store.tutorial !== null;
  if (!rules && !plan && !story && !tutorial) return null;
  const m = phone ? PHONE.edge : 12;
  return (
    <div data-region="page-rules" style={{ position: "absolute", top: m, right: m, zIndex: "var(--z-live)" }}>
      {story && (
        <TipButton words={storyTip(store)} data-control="story" onClick={() => store.readStory()}>
          THE STORY
        </TipButton>
      )}
      {tutorial && (
        <TipButton words={tutorialTip(store)} data-control={START_CONTROL.tutorial} data-lit={litOf(store, goingOn(save) !== null) === "tutorial" ? "" : undefined} onClick={() => store.openTutorial()}>
          {START_WORD.tutorial}
        </TipButton>
      )}
      {plan && (
        <TipButton words={PLAN_TIP} data-control="plan" onClick={() => openWiki(PLAN_PAGE)}>
          PLAN A RUN
        </TipButton>
      )}
      {rules && (
        <TipButton words={says} data-control="rules" onClick={(e) => (props.stop === true && e.stopPropagation(), openWiki())}>
          {rulesWord(store.game)}
        </TipButton>
      )}
      <SoundButton row />
    </div>
  );
}

/**
 * The variant the run plays, when it is not the game's default (BUILD.md V1; BRIEF 5.11): a mark, its title the
 * tooltip's. A run with a deal shows the deal's own mark and name in its place, its face the tooltip's.
 */
export function VariantMark(props: { readonly name: string | null; readonly named: boolean }) {
  const deal = useStore().deal();
  return deal === null ? <TuningMark name={props.name} /> : <DealInBar deal={deal} named={props.named} />;
}

function TuningMark(props: { readonly name: string | null }) {
  const store = useStore();
  const v = props.name === null ? undefined : store.game.engine.variants.find((x) => x.name === props.name);
  const tip = useTip({ title: v?.title ?? "", line: `A tuning of the game.${store.commit === null ? "" : ` Build ${store.commit}.`}` });
  const phone = useForm() === "phone";
  if (v === undefined || v.isDefault) return null;
  return (
    <span {...tip} data-variant={v.name} role="img" aria-label={v.title} className="display" style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap", ...(phone ? { minHeight: PHONE.tap } : {}) }}>
      {v.title.toUpperCase()}
    </span>
  );
}

/** The progress line's height under a dressed bar, in design px: a caller adds it to the bar's own. */
export const PROGRESS_H = 22;

/** The picture at a dressed bar's left (BarDress.face), in a ring of the frame's mark: a picture, never a control. */
function Face(props: { readonly artKey: string; readonly size: number }) {
  return (
    <span {...{ [ATTR.dress]: "face" }} aria-hidden="true" style={{ flex: "none", width: props.size, height: props.size, borderRadius: "50%", overflow: "hidden", boxShadow: "0 0 0 var(--stroke) var(--frame-mark, var(--line))" }}>
      <Art artKey={props.artKey} w={props.size} h={props.size} fit="cover" />
    </span>
  );
}

/**
 * A dress item (game.ts `DressItem`): its glyph, its number and its word, all drawn at rest. A block of its own, so its
 * word never joins the bar's other words into a block of five; no focus, nothing to press. With a `tip`, pointing at it
 * opens that tooltip, as a bar item's does (ask T7-dress-tips), and it is still no control.
 */
export function DressMark(props: { readonly item: DressItem }) {
  const { glyph, n, word, field, tip } = props.item;
  if (props.item.waits === true) return <span aria-hidden="true" data-dress-waits="" style={{ visibility: "hidden", display: "inline-flex" }}><DressBody glyph={glyph} n={n} word={word} field={undefined} tip={{}} /></span>;
  return tip === undefined ? <DressBody glyph={glyph} n={n} word={word} field={field} tip={{}} /> : <DressTipped glyph={glyph} n={n} word={word} field={field} tip={tip} />;
}

function DressTipped(props: { readonly glyph: string; readonly n: number; readonly word: string; readonly field: string | undefined; readonly tip: TipWords }) {
  const tip = useTip(props.tip, { focusable: false });
  // On a phone it is tapped for its words: a tap's height.
  const phone = useForm() === "phone";
  return <DressBody {...props} tip={tip} tall={phone} />;
}

/** How long a number that goes up jumps, in ms, and how far: over its place in px, and how much larger. */
const JUMP = { ms: 260, up: 5, grows: 0.55 };

/** A number that jumps as it goes up, on the page's clock. */
function useJumps(n: number): RefObject<HTMLSpanElement | null> {
  const el = useRef<HTMLSpanElement>(null);
  const was = useRef(n);
  const { clock } = useStore();
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  useLayoutEffect(() => {
    const more = n > was.current;
    was.current = n;
    if (!more || still) return;
    const began = clock.now();
    let on = true;
    const draw = (): boolean => {
      const left = Math.max(0, 1 - (clock.now() - began) / JUMP.ms);
      if (on && el.current !== null) el.current.style.transform = left === 0 ? "" : `translateY(${-JUMP.up * Math.sin(Math.PI * left)}px) scale(${1 + JUMP.grows * left ** 2})`;
      return on && left > 0;
    };
    if (draw()) clock.loop(draw);
    return () => {
      on = false;
      if (el.current !== null) el.current.style.transform = "";
    };
  }, [n, still, clock]);
  return el;
}

function DressBody(props: { readonly glyph: string; readonly n: number; readonly word: string; readonly field: string | undefined; readonly tip: Partial<TipProps>; readonly tall?: boolean }) {
  const { glyph, n, word, field } = props;
  const jumps = useJumps(n);
  return (
    <span {...{ [ATTR.dress]: "item" }} {...props.tip} style={{ display: "flex", alignItems: "center", gap: 5, whiteSpace: "nowrap", flex: "none", ...(props.tall === true ? { minHeight: PHONE.tap } : {}) }}>
      <Glyph name={glyph} size={18} />
      <span ref={jumps} data-value-of={field} style={{ display: "inline-block", transformOrigin: "0 60%" }}>{n}</span>
      <span>{word}</span>
    </span>
  );
}

const share = (x: number): number => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);

/** The progress line (game.ts `ProgressLine`): its word, then its parts, each filled by its share. Nothing in it is pressed. */
export function Progress(props: { readonly line: ProgressLine; readonly style?: CSSProperties }) {
  return (
    <div {...{ [ATTR.dress]: "progress" }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 12px", height: PROGRESS_H, ...props.style }}>
      <span className="small" style={{ flex: "none", fontSize: "var(--fs-md)", lineHeight: 1 }}>
        {props.line.word}
      </span>
      {props.line.parts.map((p, i) => (
        <span key={i} aria-hidden="true" style={{ flex: 1, height: 6, borderRadius: 3, overflow: "hidden", background: "var(--frame-trough, var(--ground))" }}>
          <span style={{ display: "block", width: `${share(p) * 100}%`, height: "100%", background: "var(--frame-mark, var(--paper))" }} />
        </span>
      ))}
    </div>
  );
}

/**
 * The bar: `left` and `right` are the game's items; `variant` the run's variant (null: the default or none). The
 * settings' button is always the last thing on it, or the corner's place (`BarEnd`). `dress` (with `middle`) dresses it, and its progress line stands
 * under it, inside the height the caller gives the bar. `gap`: between its items, for a game that reckons its row itself:
 * every item then keeps its whole width. Regression (the Beast at 1024 by 768, 2026-12-22): a row wider than the bar
 * squeezed its buttons under their own counts, so the deck's "17/25" was cut and the row read as narrower than it was. `dealNamed` false: the run's deal by its mark alone. `level` false: on a bar with no room for it, not what the run is called where it is harder than Hard; the menu says it.
 */
export function RunBar(props: { readonly left?: ReactNode; readonly right?: ReactNode; readonly variant?: string | null; readonly style?: CSSProperties; readonly dress?: BarDress; readonly middle?: ReactNode; readonly gap?: number; readonly dealNamed?: boolean; readonly level?: false }) {
  const snap = useSnap();
  const dress = props.dress;
  // On a phone the bar is never shorter than PHONE.bar (theme/css.ts), so the buttons that fill it are a tap's size.
  const phone = useForm() === "phone";
  const least: CSSProperties = phone ? { minHeight: PHONE.bar + (dress?.progress !== undefined ? PROGRESS_H : 0) } : {};
  const whole = props.gap === undefined ? {} : { "data-bar-whole": "" };
  // A phone's items are a tap's width already, so they stand closer, and what a game folds beside them has that room.
  const gap = props.gap ?? (phone ? 10 : 14);
  const unsaved = snap.shell.saveError !== null && <span className="small">Not saving: this browser blocked storage.</span>;
  if (dress === undefined && props.middle === undefined)
    return (
      <div data-region="run-bar" {...whole} className="ink display" style={{ display: "flex", alignItems: "center", gap, padding: "0 12px", borderBottom: "var(--stroke-hair) solid var(--line)", ...props.style, ...least }}>
        {props.left}
        {props.level !== false && <LevelMark />}
        <VariantMark name={props.variant ?? null} named={props.dealNamed !== false} />
        <span style={{ flex: 1 }} />
        {props.right}
        {unsaved}
        <BarEnd />
      </div>
    );
  const items = dress?.items ?? [];
  const row = (
    <div {...whole} style={{ display: "flex", alignItems: "center", gap, padding: "0 12px", flex: 1, minHeight: 0 }}>
      {dress?.face !== undefined && <Face artKey={dress.face} size={28} />}
      {props.left}
      {props.level !== false && <LevelMark />}
        <VariantMark name={props.variant ?? null} named={props.dealNamed !== false} />
      <span style={{ flex: 1 }} />
      {props.middle}
      {props.middle !== undefined && <span style={{ flex: 1 }} />}
      {items.map((it, i) => (
        <DressMark key={i} item={it} />
      ))}
      {items.length > 0 && <span aria-hidden="true" style={{ alignSelf: "stretch", margin: "8px 0", borderLeft: "var(--stroke-hair) solid var(--line)", ...(items.every((it) => it.waits === true) ? { visibility: "hidden" } : {}) }} />}
      {props.right}
      {unsaved}
      <BarEnd />
    </div>
  );
  return (
    <div data-region="run-bar" className="ink display" style={{ display: "flex", flexDirection: "column", borderBottom: "var(--stroke-hair) solid var(--line)", ...props.style, ...least }}>
      {row}
      {dress?.progress !== undefined && <Progress line={dress.progress} />}
    </div>
  );
}

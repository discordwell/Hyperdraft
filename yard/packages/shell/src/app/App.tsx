// The app (SPEC §3.4, §5.4, §6.10, §6.12): fits the design box to the window, routes to the page the game's model says
// (game.ts `Views.route`) or, before a run, the title and what may stand between it and the run, draws the stage behind the fight
// from `views.stage`, lays the panel, the drawer, the tooltip layer and the live region over the page, routes keys, and
// turns a press during a replay the player did not start into a skip, so it never lands on a new control. Keys go
// where keys.ts says. It writes
// what the page is on `<body>` (page.ts: the page kind, the panel over it, the pending choice, busy and inert). A game
// with a frame (game.ts `Frame`) has its pages drawn on the frame's page, the stage clipped to the window and its line
// over the stage, and the run's introduction drawn in the window.

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { DesignBox, FigureId, GameClient, GameShape, Intro, PageKind, Route, ShellState, StageScene, View, Views } from "../game.ts";
import { introScreens, lessonOf, offeredAs } from "../game.ts";
import { ATTR } from "../page.ts";
import type { BoxResult, Fills, Form } from "../layout/screens.ts";
import { DESK_ONLY, boxOf, withBleed } from "../layout/screens.ts";
import { useGlide } from "../ui/glide.ts";
import { LiveRegion } from "../ui/LiveRegion.tsx";
import { SortLayer } from "../ui/Sort.tsx";
import { TIP_PRESS_MS, TIP_SLOP, TipLayer, focusQuietly, setDragging, tips } from "../ui/Tip.tsx";
import { EXPLANATION } from "../ui/explain.ts";
import { drags, putDown } from "../ui/drag.ts";
import type { PressAt } from "../ui/again.ts";
import { isKept, swallowReleaseClick, useOpenedByPress, usePageCame, useStepsOnce } from "../ui/click.ts";
import { Settling, clickSettled, keySettled, pressSettled, watchKeys, watchSettling, wouldTake } from "../ui/settle.ts";
import { useFinished } from "./finished.ts";
import { kindOfPointer } from "./input.ts";
import { CornerLayer, UndoAlone } from "../ui/Corner.tsx";
import { SoundLayer } from "../ui/Sound.tsx";
import { Settings } from "../ui/Settings.tsx";
import { CREDITS_DRAWER, Credits } from "../ui/Credits.tsx";
import { Drawer, fullOf } from "../ui/Drawer.tsx";
import { useCardsBeside } from "../ui/Offered.tsx";
import { PageRules } from "../ui/RunBar.tsx";
import { KeptLayer } from "../kept/Layer.tsx";
import { keptIn } from "../kept/shelf.ts";
import { WayBack } from "../ui/WayBack.tsx";
import { fingerCanTouch } from "../theme/touch.ts";
import { FxLayer } from "../stage/fx/FxLayer.tsx";
import { BetterLayer } from "../ui/Better.tsx";
import { RefusedLayer } from "../ui/Refused.tsx";
import type { WindowAt } from "../ui/Frame.tsx";
import { FrameLine, FramePage, windowClip } from "../ui/Frame.tsx";
import { levelOf } from "../stage/level.ts";
import { stagePart } from "../stage/Stage.tsx";
import { AlongContext, PartsStood, PresenceContext, carryParts } from "../ui/presence.ts";
import { useParts, useSnap, useStore } from "./context.tsx";
import { hasCorner } from "./corner.ts";
import { LIES_OVER, holdPage } from "./held.ts";
import { PressAhead, browserAhead } from "./ahead.ts";
import { followNextFight } from "./next-fight.ts";
import { useComingPart } from "./later.ts";
import { ahead, comesNext, sparing } from "../art/ahead.ts";
import { LOOK_MS, awaited, hasCome, letGo } from "../art/coming.ts";
import { filesOf } from "../art/resolve.ts";
import { EARLY, leftStills } from "./early.ts";
import { pagesNow } from "../wiki/pages.ts";
import type { Snapshot, Store } from "./store.ts";
import { SETTINGS_DRAWER, sendOf } from "./store.ts";
import { needsStage } from "./turn.ts";
import { DecidedWords, decidedRoot } from "./Decided.tsx";
import { BoxContext, boxNow, keepBox } from "./box.ts";
import { useViewport } from "./viewport.ts";
import { pageTitle } from "./variant.ts";
import { onTheWay, routeKey, spendsOnSpace, typing } from "./keys.ts";
import { soundKey } from "./sound.ts";
import { Ending } from "./Ending.tsx";
import { DealsPage } from "./DealsPage.tsx";
import { Title } from "./Title.tsx";
import { Under } from "./Under.tsx";
import { Upright } from "./Upright.tsx";
import { SKIN_INKS, Waiting } from "./waiting.ts";
import { IntroPanel } from "./Intro.tsx";
import { wikiTakes } from "../wiki/glance.ts";
import { WikiLayer } from "../wiki/Layer.tsx";
import { StepBack } from "../wiki/StepBack.tsx";
import { wiki } from "../wiki/store.ts";
import { CoachedLayer } from "../wiki/Coached.tsx";
import { TutorialLayer } from "../wiki/Tutorial.tsx";
import { BoardsLayer } from "./Boards.tsx";
import { LessonLayer } from "../lesson/lesson.tsx";

// A right click during a drag is the drag's, and no hover opens an explanation over a card being dragged (ui/Tip.tsx).
setDragging(() => drags.get() !== null);
// An explanation's way to the wiki (the kit's GRAMMAR.md rule 4; ui/Tip.tsx `Tips.wiki`): the chain closes, the panel
// opens. Handed in here: the wiki's store imports the tooltips'.
tips.setWiki((page) => wiki.open(page));

/**
 * The design box for the window, laid out in the frame the window changes (viewport.ts; BRIEF 5.13): the game's first
 * form that fits the window inside the device's insets (layout/screens.ts `boxOf`; a game that names none, the desk's),
 * as wide as the window for a game that asks (`GameClient.fillsWindow`).
 */
function useBox(forms: readonly Form[], fills: Fills, bleeds: boolean): BoxResult {
  const v = useViewport();
  return useMemo(() => boxOf({ w: v.w, h: v.h }, forms, v.insets, fills, bleeds), [v.w, v.h, v.insets, forms, fills, bleeds]);
}

/** Why no box fits now (layout/screens.ts `BoxResult`). */
export type Ask = Extract<BoxResult, { readonly ok: false }>["reason"];

/**
 * The box the page is drawn in now, and the ask over it: the last box that fitted while the window asks, or none before
 * one ever has. Where no finger can touch the page (`finger` false: a desk's window, by mouse or keys), the ask to turn
 * the phone is the desk's own, in its shipped words. Regression (shell-mend, 2026-12-20): a phone-form game in a narrow
 * tall desk window (600 by 1000) said "Turn the phone.".
 */
export function framing(fit: BoxResult, last: DesignBox | null, finger: boolean): { readonly box: DesignBox | null; readonly ask: Ask | null } {
  if (fit.ok) return { box: fit.box, ask: null };
  return { box: last, ask: fit.reason === "turn" && !finger ? "landscape" : fit.reason };
}

/**
 * What each ask says. The two that ask for a turn are shown only to a window held upright that would fit turned
 * (layout/screens.ts `boxOf`); `small` is every other window that fits nothing, a phone already on its side under a
 * desk-only game among them, so it never names a turn (the YARD kit, 2026-12-20: the hosted King Below told a phone
 * held sideways to turn to landscape).
 */
export const ASK_WORDS: Readonly<Record<Ask, string>> = {
  landscape: "Turn the device to landscape, or widen the window.",
  turn: "Turn the phone.",
  small: "This game needs a bigger window or a bigger screen.",
};
/** What `small` says in a desk's window, which its player can drag larger. */
const WIDER = "Make the window bigger.";

/** The words of an ask, on a page a finger can touch (`finger`) or in a desk's window. */
export const askWords = (ask: Ask, finger: boolean): string => (ask === "small" && !finger ? WIDER : ASK_WORDS[ask]);

/**
 * The ask (`[data-region=turn]` to turn the phone; `[data-region=landscape]` for a window too small), laid out as the
 * desk's always was. Over a page (`over`) it stands above it on the page's ground: the page under it is still drawn,
 * out of sight, inert. Alone (a first load that never fitted) it is on the body's ground. A page a finger can touch, and
 * any window of a game with a picture for it (game.ts `GameClient.cover`), shows the game round the same words
 * (Upright.tsx). Regression (2026-12-24): a desk's window made too small showed one line on a bare ground.
 */
function AskLayer(props: { readonly ask: Ask; readonly over: boolean }) {
  const { game } = useStore();
  const finger = fingerCanTouch(), words = askWords(props.ask, finger);
  // An explanation that was open on the page under it lay on these words (found by two players, 2026-12-26).
  useLayoutEffect(() => tips.clear(), []);
  if (finger || game.cover !== undefined)
    return (
      <div data-region={props.ask === "turn" ? "turn" : "landscape"} data-ask={props.ask} style={{ position: "absolute", inset: 0, zIndex: 1 }}>
        <Upright words={words} turn={finger && props.ask !== "small"} />
      </div>
    );
  return (
    <div data-region={props.ask === "turn" ? "turn" : "landscape"} data-ask={props.ask} role="alert" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", padding: 16, ...(props.over ? { zIndex: 1, background: "var(--ground)", color: "var(--on-ground, var(--paper))" } : {}) }}>
      {words}
    </div>
  );
}

/** Whether the system asks for reduced motion (read once). */
let reducedBySystem: boolean | null = null;
export function systemReduced(): boolean {
  reducedBySystem ??= globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
  return reducedBySystem;
}

/** The kind of page a route draws (page.ts `PageKind`). */
export function pageKindOf(shell: ShellState, route: Route): PageKind {
  if (shell.screen !== "game") return shell.screen;
  return route.view;
}

/** The route the shell draws now: the game's, once a run is open. */
function routeOf<G extends GameShape>(views: Views<G>, snap: Snapshot<G>): Route {
  return snap.shell.screen === "game" ? views.route(snap.model, snap.shell) : { view: "run" };
}

/** The game's view a route names; an unknown service draws the run layer. */
function viewOf<G extends GameShape>(views: Views<G>, route: Route): View<G> {
  switch (route.view) {
    case "service":
      return views.services[route.service] ?? views.run;
    case "rest":
      return views.rest ?? views.run;
    case "ending":
      return views.ending ?? Ending;
    default:
      return views[route.view];
  }
}

/** The page the shell presents, in the design box. Exported so tests can render it to markup. */
export function Page(props: { readonly box: DesignBox }) {
  const store = useStore();
  const snap = useSnap();
  const { views } = store.game;
  const send = useMemo(() => sendOf(store), [store]);
  const T = views.title;
  const N = views.newRun ?? views.deals?.Page;
  if (snap.shell.screen === "title") return T === undefined ? <Title /> : <T box={props.box} model={snap.model} send={send} />;
  if (snap.shell.screen === "newRun") return N === undefined ? <DealsPage /> : <N box={props.box} model={snap.model} send={send} />;
  const V = viewOf(views, routeOf(views, snap));
  // The shared look at the draw pile, over the game's page whenever its engine waits on one (ui/Sort.tsx).
  return (
    <>
      <V box={props.box} model={snap.model} send={send} />
      <SortLayer box={props.box} />
    </>
  );
}

/** The stage behind the fight, when the game's model stands one (`views.stage`) and the boot handed the stage in. */
function StageLayer(props: { readonly box: DesignBox; readonly scene: StageScene; readonly inert: boolean; readonly under: boolean; readonly clears: boolean; readonly frame: WindowAt | null }) {
  const store = useStore();
  const snap = useSnap();
  const { Stage } = useParts();
  // A stage that goes says nothing more of who stands where, and one that comes has said nothing yet.
  useEffect(() => () => store.setPresent(null), [store]);
  useState(() => void (store.stageSays = false));
  // Under the introduction nobody stands there yet, whom the stage drew there or not: the fight begins as that closes.
  const stand = useRef<readonly FigureId[]>([]);
  useLayoutEffect(() => {
    if (!props.under) store.setPresent(stand.current);
  }, [store, props.under]);
  useLayoutEffect(() => {
    store.scene = props.scene;
    return () => void (store.scene = null);
  }, [store, props.scene]);
  const covered = props.inert || props.scene.hidden === true;
  useLayoutEffect(() => void (store.stageCovered = covered), [store, covered]);
  if (Stage === null) return null;
  const skin = store.skin;
  return (
    <div aria-hidden="true" inert={props.inert} style={{ position: "absolute", inset: 0, zIndex: "var(--z-stage)", ...(props.scene.hidden === true ? { visibility: "hidden" } : {}), ...(props.frame === null ? {} : { clipPath: windowClip(props.frame, props.box.size) }) }}>
      <Stage
        scene={props.scene}
        table={store.game.stage}
        art={store.game.art}
        tokens={skin.tokens.stage}
        clock={store.clock}
        replay={store.replayer}
        motion={() => store.getSnapshot().shell.settings.motion}
        labels={snap.shell.settings.labels}
        scale={props.box.scale}
        form={props.box.form ?? "desk"}
        {...(props.box.bleed === undefined || store.game.stage.bleeds !== true ? {} : { bleed: props.box.bleed })}
        frozen={store.clock.frozen()}
        holding={() => store.holding}
        under={props.under}
        clears={props.clears}
        stands={() => store.takenUp()}
        jump={snap.shell.back === true ? (snap.shell.jump ?? null) : null}
        onApi={(api) => {
          store.stageApi = api;
          store.stageSays = true;
        }}
        onPresent={(ids) => {
          stand.current = ids;
          store.setPresent(props.under ? [] : ids);
        }}
        onAway={(away) => {
          carryParts(away);
          store.setAlong(new Set([...away].flatMap(([who, how]) => (how.steps === true ? [] : [who]))));
        }}
      />
      <PartsStood scene={props.scene} />
    </div>
  );
}

/** A game's own page of settings: the second of two quick presses on what opened it falls on it, and does not shut it again (seen by finger, 2026-12-23: the menu's button tapped twice opened nothing). A drawer sees to that itself (ui/Drawer.tsx). */
function OwnSettings(props: { readonly children: ReactNode }) {
  useOpenedByPress();
  return props.children;
}

/**
 * The drawer open now: a kept run's page, the settings and the credits, the shell's or a page of the game's own, or a game's by its name. When the last one shuts, the focus goes back to
 * what opened the first, and opens no tooltip there (ask G2-tip-escape). Regression (2026-12-23): SETTINGS opens CREDITS
 * over a page still inert, which takes no focus between the two, and Escape out of CREDITS left the focus on nothing.
 */
export function DrawerLayer(props: { readonly box: DesignBox; readonly name: string }) {
  const store = useStore();
  const snap = useSnap();
  const send = useMemo(() => sendOf(store), [store]);
  const opener = useRef<HTMLElement | null>(null);
  // Before the drawer takes the focus (its own effect); given back once the page is live again.
  useLayoutEffect(() => {
    opener.current = document.activeElement as HTMLElement | null;
  }, []);
  useEffect(() => () => focusQuietly(opener.current), []);
  const kept = keptIn(props.name);
  // As wide as what is in it asks for once that is here, where it comes behind the title.
  useComingPart(store.game.views.part ?? null);
  const { box, column } = useCardsBeside(props.name, props.box);
  if (kept !== null) return <KeptLayer box={props.box} runId={kept} />;
  const { views } = store.game;
  const [Own, Shells] = props.name === SETTINGS_DRAWER ? [views.settings, Settings] : props.name === CREDITS_DRAWER ? [views.credits, Credits] : [];
  const own = Own === undefined ? null : <Own box={props.box} model={snap.model} send={send} />;
  if (own !== null) return props.name === SETTINGS_DRAWER ? <OwnSettings>{own}</OwnSettings> : own;
  if (Shells !== undefined) return <Shells />;
  const V = store.game.views.drawers[props.name];
  if (V === undefined) return null;
  return (
    <Drawer title={(store.game.words.drawers[props.name] ?? props.name).toUpperCase()} kind={props.name} wide={store.game.views.wide?.includes(props.name) === true} full={fullOf(store.game.views.full, props.name, box)} width={store.game.views.drawerRoom?.(props.name, snap.model, props.box) ?? null} beside={column}>
      <BoxContext.Provider value={box}>
        <V box={box} model={snap.model} send={send} />
      </BoxContext.Provider>
    </Drawer>
  );
}

/**
 * Whatever he opens over a page of the run, a drawer or the wiki (`wiki`), the page under it stands as it is: a foe's turn,
 * the player's own blow, what flies and the stage wait, and go on from there once it is shut (held.ts). A game's own page of
 * settings holds the page by itself, whose movement may be seen as it is set; what plays waits under it all the same.
 */
export function PageStands(props: { readonly wiki: boolean }) {
  const { clock, game } = useStore(), { screen, drawer, busy } = useSnap().shell;
  const own = drawer === SETTINGS_DRAWER && game.views.settings !== undefined;
  const stands = screen === "game" && (props.wiki || (drawer !== null && (!own || busy)));
  useLayoutEffect(() => (stands ? holdPage(clock, LIES_OVER) : undefined), [clock, stands]);
  return null;
}

/** Writes what the page is on <body> (page.ts ATTR), for the frames runner, the facts walker and the screen checks. */
function useBodyFacts(store: Store<GameShape>, snap: Snapshot<GameShape>, kind: PageKind, over: string | null): void {
  const pending = snap.obs === null ? null : (store.checks?.facts.pending(snap.obs) ?? null);
  useEffect(() => {
    const b = document.body;
    const set = (name: string, v: string | null) => (v === null ? b.removeAttribute(name) : b.setAttribute(name, v));
    set(ATTR.pageKind, kind);
    set(ATTR.pageOver, over);
    set(ATTR.pending, pending);
    set(ATTR.busy, String(snap.shell.busy));
    set(ATTR.inert, String(snap.shell.inert));
  }, [kind, over, pending, snap.shell.busy, snap.shell.inert]);
  useLayoutEffect(putDown, [kind, over]);
  // No tooltip opens while a replay plays (Tip.tsx `quiet`; ask T7-tip-press); over one that waits what lies there explains itself.
  const lies = useSyncExternalStore(wiki.subscribe, wiki.isOpen, wiki.isOpen) || snap.shell.drawer !== null;
  useEffect(() => tips.quiet(snap.shell.busy && !lies), [snap.shell.busy, lies]);
}

/** The page a stage stands on where its game names none (StageTable.pages). */
const FIGHT_ALONE: readonly PageKind[] = ["fight"];

/**
 * The page the stage stands on: under the run's introduction still the title's, for a game whose stage stands there, so
 * the first fight comes in once the player sees it. Regression (played, 2026-12-21): the first foes ran in behind the
 * introduction's pictures and were standing there when it closed.
 */
const stagePage = (kind: PageKind, intro: boolean, staged: readonly PageKind[]): PageKind => (intro && staged.includes("title") ? "title" : kind);

/** How long the introduction's first picture stands alone before the stage of the page under it is built, in ms: a picture's own coming in, and a frame. */
const FIRST_ALONE_MS = 400;

/**
 * Whether the stage may be built: under an introduction only once its first picture stands and the page has turned to it
 * (app/turn.ts). Regression (played, 2026-12-23): START built the whole first fight before the first picture could be
 * drawn, so on a slow machine the press was answered by nothing for as long as that took.
 */
function useFirstAlone(store: Store<GameShape>, intro: boolean): boolean {
  const [stands, setStands] = useState(false);
  useEffect(() => {
    if (!intro) return setStands(false);
    let at: ReturnType<typeof setTimeout>;
    const look = () => void (store.turning === null ? setStands(true) : (at = setTimeout(look, 50)));
    at = setTimeout(look, FIRST_ALONE_MS);
    return () => clearTimeout(at);
  }, [store, intro]);
  return !intro || stands || store.clock.frozen();
}

/** Whether the introduction covers the whole page: a game's own drawing of it does, and the shell's where no bar and no frame of the game's stays in sight. */
export const introCovers = (game: Pick<GameClient<GameShape>, "frame">, intro: Intro, form: DesignBox["form"]): boolean =>
  intro.draw !== undefined || (game.frame === undefined && ((form === "phone" ? intro.phoneBar : intro.bar) ?? 0) === 0);

/**
 * Whether the run's introduction has the line to itself. One that covers the whole page: until every picture of it has
 * come, and what its drawing asks for with them (the page right after it), nothing of the page under it is drawn or asked
 * for, and what the pages before it had asked for is let go. Regression (a first visit at 75 KB a second, 2026-12-23): the
 * title he had left, the page under the story and its stage shared the line with the first of its four paintings, and none
 * of them came before the story was over. And again in the shell's own drawing (130 KB a second, 2026-12-24): 400 KB of a page nobody saw came before its picture.
 */
function useAlone(store: Store<GameShape>, intro: Intro | null, inRun: boolean, form: DesignBox["form"]): boolean {
  const { game } = store;
  const [, look] = useState(0);
  // Not before the page has turned to it: what the one under it asks for would hold that up (app/turn.ts).
  const waits = (): boolean => store.turning !== null || awaited().length > 0 || introScreens(intro!).some(({ picture }) => picture !== null && filesOf(game.art, picture).some((url) => !hasCome(url)));
  const over = useRef(false);
  const covers = inRun && intro !== null && introCovers(game, intro, form);
  // Once: the page under it asks for pictures of its own from then on.
  over.current = covers && (over.current || !waits());
  const alone = covers && !over.current;
  useEffect(() => {
    if (!alone) return;
    letGo();
    const at = setInterval(() => waits() || look((n) => n + 1), LOOK_MS);
    return () => clearInterval(at);
  }, [alone]);
  return alone;
}

/**
 * Whether the page's fight has begun, `was` as it was drawn last: every fighter of it has come to its place once. The
 * guide's words wait for that. Regression (played, 2026-12-23): they stood where the plates came in half a second later,
 * and moved out of their way.
 */
export function begun(was: boolean, page: PageKind, scene: Pick<StageScene, "figures"> | null, present: ReadonlySet<FigureId> | null): boolean {
  if (page !== "fight") return false;
  return was || present === null || scene === null || scene.figures.every((f) => f.kind !== "fighter" || present.has(f.id));
}

/** The files of the introduction he sees next (store.ts `storyNext`): they come before the stage of the fight behind it (main.tsx). */
export const storyAhead = (store: Pick<Store<GameShape>, "storyNext" | "game">): readonly string[] => store.storyNext.flatMap((key) => filesOf(store.game.art, key));

/** Fetches the pictures the player meets next behind the page (art/ahead.ts), by what the run shows now. */
function useNextPictures(store: Store<GameShape>, obs: Snapshot<GameShape>["obs"], intro: Intro | null): void {
  const { game } = store;
  useEffect(() => {
    if (!sparing()) ahead.next(() => comesNext(game, obs, pagesNow().ids, Object.keys(leftStills()), storyAhead(store)));
  }, [store, obs, intro]);
  useEffect(() => () => ahead.stop(), []);
}

/** What a fight says while what it is drawn with is still on its way. */
export const WAIT_WORDS = "Loading the fight";

/** No figure stands in its place yet. */
const NONE: ReadonlySet<string> = new Set();

/**
 * What a press lands on, as a tap during a replay reads it (App.tsx): the action control, the card, or the named control
 * under it; null on nothing a tap presses. The same thing before and after the replay jumps to its end is the same
 * control (an action key names what it does).
 */
export function replayThing(target: EventTarget | null): string | null {
  if (!(typeof Element !== "undefined" && target instanceof Element)) return null;
  const key = target.closest("[data-action-key]")?.getAttribute("data-action-key");
  if (key !== null && key !== undefined) return `key:${key}`;
  // A card before the control that holds it: a hand's aim controls share one name.
  const card = target.closest("[data-card-uid]")?.getAttribute("data-card-uid");
  if (card !== null && card !== undefined) return `card:${card}`;
  const control = target.closest("[data-control]")?.getAttribute("data-control");
  return control === null || control === undefined ? null : `control:${control}`;
}

/** How far from the last press a mouse's press stands, in the window's pixels, to have come to what it lands on. */
const CAME = 24;

/** How soon after the press that took a step a second in the same place is that press again, in ms. */
const TWICE_MS = 500;

/**
 * Whether a press during a replay is the second of two quick ones, whose first (`took`) took the step that plays: it is
 * made before there was anything to hurry, and hurries nothing. One after that hurries as ever. Pure.
 *
 * Regression (played by mouse and by finger, 2026-12-23): END TURN pressed twice in a quarter of a second ran the whole of
 * the foes' turn past him.
 */
export const pressedTwice = (took: PressAt | null, next: PressAt): boolean => took !== null && next.at - took.at < TWICE_MS && Math.hypot(next.x - took.x, next.y - took.y) <= CAME;

/**
 * The presses a later one is told by: the last that may have taken a step (`took`), and the last since that did nothing but
 * hurry its replay on (`hurried`). While a replay plays the second of two that took its step hurries nothing; once it is
 * over the second of two that hurried it takes no step. Any other press counts, however soon it comes.
 *
 * Regression (the shell's own check of a card game, 2026-12-23): against that second press END TURN took none at all for
 * 0.4 s after the foes' turn, and a first one, made as soon as the turn was the player's, was lost.
 */
export class Presses {
  private took: PressAt | null = null;
  private hurried: PressAt | null = null;
  hurries(press: PressAt): void {
    this.hurried = press;
  }
  /** Whether this press is the first since the step: nothing hurried its replay, and it is not the step's own made again. */
  first(press: PressAt): boolean {
    return this.hurried === null && !pressedTwice(this.took, press);
  }
  /** Whether this press is only the last one made again; `playing`: a replay the player did not start plays. */
  again(press: PressAt, playing: boolean): boolean {
    if (pressedTwice(playing ? this.took : this.hurried, press)) return true;
    if (!playing) [this.took, this.hurried] = [press, null];
    return false;
  }
}

/** How far a press moves, in the window's pixels, before its click is a drag's. */
const STEADY = 4;

/**
 * Whether a mouse's press on `thing` during a replay the player did not start goes on to it, the replay at its end. A
 * card of the hand is lifted, which spends nothing. Anything else is pressed when the mouse `came` to it since its last
 * press: one still where it last pressed is hurrying the replay on, over whatever the page put under it. The control of
 * the step that plays (`step`, END TURN's during the foes' turn) is never pressed by it. Pure.
 *
 * Regression (a game's lead, 2026-12-22): a click on a card during the foes' turn only hurried it on, the next one
 * ended it, and it took a third to lift the card.
 */
export function mouseGoesOn(thing: string, step: string | null, came: boolean): boolean {
  if (thing === `key:${step}`) return false;
  return came || thing.startsWith("card:");
}

/**
 * A press just after a replay the player did not start: the still moment (`INERT_MS`) is for those that hurried it on, made
 * where he last pressed. One on a thing he `came` to goes on to it, as while the replay played, and so does the `first` since
 * the step (`Presses`); to the control of the step that played too: the turn it ends has begun.
 *
 * Regression (a stranger's run, 2026-12-23): the map stood there after a win, and the first press on the next stop did
 * nothing, three times over.
 */
export function pressInStill(store: Pick<Store<GameShape>, "isInert" | "goOn">, thing: string | null, came: boolean, first: boolean): void {
  if (thing !== null && store.isInert() && mouseGoesOn(thing, null, came || first)) store.goOn();
}

/** The thing `replayThing` names, where it stands on the page now; null when it is gone, or under a layer that takes the press. */
function thingNow(thing: string): HTMLElement | null {
  const [kind, name] = [thing.slice(0, thing.indexOf(":")), thing.slice(thing.indexOf(":") + 1)];
  const attr = kind === "key" ? "data-action-key" : kind === "card" ? "data-card-uid" : "data-control";
  return [...document.querySelectorAll<HTMLElement>(`[${attr}]`)].find((el) => el.getAttribute(attr) === name && el.closest("[inert], [data-drag-ghost], [data-drag-back]") === null) ?? null;
}

/**
 * What becomes of the click of a press that ended a replay and goes on to `to`: it goes on where it landed on it, and
 * where the replay's end moved it from under the pointer (a hand laid out again as its last cards came) it is pressed
 * where it stands now. The control of the step that played is never pressed by it. Regression (a game's lead,
 * 2026-12-23): END TURN drawn without its key while the foes' turn played went by its control's name, and a tap on it
 * ended the next turn.
 */
function landing(click: Event, to: { readonly thing: string; readonly step: string | null }): boolean | (() => void) {
  const straight = replayThing(click.target) === to.thing;
  const el = straight ? (click.target as Element) : thingNow(to.thing);
  if (el === null || (to.step !== null && el.closest("[data-action-key]")?.getAttribute("data-action-key") === to.step)) return false;
  if (straight) return true;
  if (!(click instanceof MouseEvent)) return false;
  // `detail` 1: a pointer's click, never a key's, which plays a card with one play at once.
  const { clientX, clientY } = click;
  return () => void el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window, detail: 1, clientX, clientY }));
}

/**
 * What a layer drawn over the page leaves inert under it: the page (and its stage) under the run's introduction, a panel
 * over the page or an open drawer, and the panel under the introduction or a drawer. A layer that is inert takes no
 * press, drag, focus or key (ask T7-intro-keys; ask G2-drawer-inert: under the deck's drawer a card was laid and the
 * turn played, the drawer covering the plates it changed).
 */
export function inertUnder(over: { readonly intro: boolean; readonly panel: boolean; readonly drawer: boolean }): { readonly page: boolean; readonly panel: boolean } {
  return { page: over.intro || over.panel || over.drawer, panel: over.intro || over.drawer };
}

export function App() {
  const store = useStore();
  const snap = useSnap();
  const { Stage, load } = useParts();
  const wikiOpen = useSyncExternalStore(wiki.subscribe, wiki.isOpen, wiki.isOpen);
  const fills = store.game.fillsWindow === true;
  const fit = useBox(store.game.forms ?? DESK_ONLY, snap.shell.screen === "game" ? fills : (store.game.titleFills ?? fills), store.game.bleeds === true);
  if (fit.ok) keepBox(store, fit.box);
  const { box: fits, ask } = framing(fit, boxNow(store), fingerCanTouch());
  const bleeds = store.game.stage.bleeds === true;
  const { w: windowW } = useViewport();
  const f = useMemo(() => (fits === null || !bleeds ? fits : withBleed(fits, windowW)), [fits, bleeds, windowW]);
  store.box = f;
  // Keys go nowhere while the window asks: the page under the ask is out of sight.
  const asking = useRef(false);
  asking.current = ask !== null;
  /** The click of the mouse's press that skipped a replay goes nowhere: armed by that press, dropped by the next press. */
  const swallowClick = useRef(false);
  /**
   * A finger's press during a replay the player did not start: a tap of it skips the replay, a hold does not. `thing`:
   * the control or card it landed on (`replayThing`), and `step` the step whose replay plays.
   */
  const replayPress = useRef<{ readonly pointerId: number; readonly x: number; readonly y: number; readonly at: number; readonly thing: string | null; readonly step: string | null } | null>(null);
  const [presses] = useState(() => new Presses());
  /** Where the last press was, in the window. */
  const lastPress = useRef<{ readonly x: number; readonly y: number } | null>(null);
  /** A mouse's press that ended a replay the player did not start and went on to `thing`, until it moves or its click comes. */
  const onward = useRef<{ readonly pointerId: number; readonly x: number; readonly y: number; readonly thing: string; readonly step: string | null } | null>(null);
  /** A press for the page about to come (ahead.ts), and what presses it once that page takes it. */
  const madeAhead = useRef<PressAhead<HTMLElement> | null>(null);
  madeAhead.current ??= new PressAhead(browserAhead);
  const landAhead = (): boolean => {
    const on = store.turning === "goes" ? null : madeAhead.current!.lands();
    if (on === null) return false;
    store.skipToEnd();
    store.goOn();
    swallowClick.current = false;
    on.click();
    return true;
  };
  // Once React has drawn the page that came, and before that is seen.
  useLayoutEffect(() => queueMicrotask(() => void landAhead()));
  /** The thing a finger's tap during a replay landed on, once its tap ended the replay: its click may press it. */
  const replayTap = useRef<{ readonly thing: string; readonly step: string | null } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  // When each control came into the open, for a game that has them settle before they take a press (ui/settle.ts).
  const settles = store.game.settleMs, settleMs = typeof settles === "object" ? settles[f?.form ?? "desk"] : settles;
  const settling = useMemo(() => (settleMs === undefined ? null : new Settling(settleMs)), [settleMs]);
  useEffect(() => (settling === null || box.current === null ? undefined : watchSettling(box.current, settling)), [settling, f === null]);
  useEffect(() => (settling === null ? undefined : watchKeys(window, () => (wiki.isOpen() ? "wiki" : store.getSnapshot().shell.drawer), settling)), [settling, store]);
  // The page's focus comes back with it: made inert under the ask, the page loses its focus (the browser takes it from
  // an inert element), so the control or drawer that held it is kept and given it again, quietly, when the ask goes.
  const heldFocus = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (ask !== null) {
      const at = document.activeElement;
      heldFocus.current = at instanceof HTMLElement && box.current?.contains(at) === true ? at : null;
      return;
    }
    const held = heldFocus.current;
    heldFocus.current = null;
    if (held !== null && held.isConnected && document.activeElement !== held) focusQuietly(held);
  }, [ask !== null]);
  const { views } = store.game;
  store.hasStage = Stage !== null;
  store.settling = settling;
  const s = snap.shell;
  const route = routeOf(views, snap);
  const kind = pageKindOf(s, route);
  const over = s.screen === "game" ? views.over(snap.model) : null;
  const Over = over?.view;
  const intro = s.intro ? store.introduced : null;
  const motionOn = s.settings.speed !== "instant" && s.settings.motion !== "reduced" && !(s.settings.motion === "system" && systemReduced());
  // A piece a new window size moves by a step glides there (glide.ts; the owner, 2026-12-06, BRIEF 5.13).
  useGlide(box, motionOn);
  // A drawer open is drawn over the page as a panel is: the page under it is not at rest, and its controls are covered.
  useBodyFacts(store, snap, kind, intro !== null ? "intro" : (over?.name ?? (s.drawer === null ? null : `drawer:${s.drawer}`)));

  useNextPictures(store, snap.obs, intro);
  useFinished(s.jump ?? 0);
  useStepsOnce(store.lastTaken(), () => store.interceptsInput());
  usePageCame(kind === "fight" ? kind : (store.lastTaken() ?? kind));

  // What the fights are drawn with comes behind the title and the introduction's pictures (main.tsx), and at once when he
  // goes on to the run. A fight he comes to first says it is on its way, in place of a page with nobody on it; a page of the
  // introduction or a panel over the fight is something to read meanwhile, and is drawn as it is.
  const part = useMemo(() => (Stage === null ? null : stagePart(store.game.stage)), [Stage, store]);
  store.stagePart = part;
  const partComing = useComingPart(part);
  const alone = useAlone(store, intro, s.screen === "game", f?.form);
  useEffect(() => {
    if (s.screen === "game" && intro === null) void part?.want();
  }, [part, s.screen, intro === null]);
  const waits = partComing && needsStage(store, snap);
  // Under the introduction, a game whose pages wait for what they need (`GameClient.needs`) draws nothing of a fight whose
  // stage is on its way: the pictures of its hand would have the line before the one he looks at, and before the stage.
  const unready = partComing && s.screen === "game" && kind === "fight" && intro !== null && store.game.needs !== undefined;
  const waiting = useRef(false);
  waiting.current = waits;
  // The pictures of the page he left give the line to it.
  useEffect(() => {
    if (waits) letGo();
  }, [waits]);

  // The page's title names a variant other than the default and the build's commit (BUILD.md V1).
  const variantName = s.screen === "game" ? (store.currentSession()?.variant() ?? null) : s.variant;
  const variant = store.game.engine.variants.find((v) => v.name === variantName) ?? null;
  useEffect(() => {
    document.title = pageTitle(store.game.words.title, variant, store.commit);
  }, [variant?.name, store.commit]);

  useEffect(() => followNextFight(store), [store]);
  // The figures the pages just ahead may stand on their stage: their pictures are loaded while the player is still here.
  const soon = s.screen === "game" && !alone ? (views.soon?.(snap.model) ?? []) : [];
  useEffect(() => {
    if (soon.length > 0) load?.(store.game, soon);
  }, [soon.join("|")]);

  useEffect(() => {
    // The shell's own keys first, then the game's; none while a layer takes the page (keys.ts).
    const onKey = (e: KeyboardEvent) => {
      // S is the sound's everywhere, whatever lies over the page or plays on it.
      if (!asking.current && !typing(e.target) && soundKey(store, e)) return;
      // Nor while the game's wiki is open over the page: its keys are its own (wiki/Layer.tsx).
      // Nor under the picture of the page that goes, which stands until the one that comes is whole (turn.ts).
      if (!asking.current && !waiting.current && !wiki.isOpen() && (store.turning === "goes" ? onTheWay(e) : !store.waits)) void (wikiTakes(store, e) || routeKey(store, e));
    };
    // A browser may press a button as Space is let go, whatever became of its going down.
    const onKeyUp = (e: KeyboardEvent) => void (spendsOnSpace(e) && e.preventDefault());
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [store]);

  const first = useFirstAlone(store, intro !== null);
  /** Whether the stage stands already, its canvas with it. */
  const built = useRef(false);
  const began = useRef(false);

  // A first load held upright, or too small, has no box yet: the ask alone.
  if (f === null) return <AskLayer ask={ask ?? "landscape"} over={false} />;
  const staged = store.game.stage.pages ?? FIGHT_ALONE;
  const on = stagePage(kind, intro !== null, staged);
  // A stage that stood on the page before stays where it is; one not built yet is not under a story that covers it.
  const covered = s.screen === "game" && intro?.draw !== undefined;
  const drawn = staged.includes(on) && (first || on !== kind) && (!(covered || alone) || built.current) && !store.passing ? views.stage(snap.model, f, on) : null;
  built.current = drawn !== null && !partComing;
  // As the first lesson's things leave, the player's own stands there alone.
  const scene = drawn === null || !store.clears() ? drawn : { ...drawn, figures: drawn.figures.filter((f) => f.kind === "down" || (f.kind === "fighter" && f.faces === "right")) };
  // The window a game's pages stand in, on its pages and its introduction (the shell's own title and new-run pages have none).
  const frame: WindowAt | null = s.screen === "game" && store.game.frame !== undefined ? { rect: store.game.frame.window(f), radius: store.game.frame.radius } : null;
  const send = sendOf(store);
  // Whose plates and intents are drawn: on a stage that moves, those its figures stand in their places for, none until
  // it says; with no stage, at motion off (every figure there from the first frame) and with no stage part, all.
  // On a page one came back to everyone stands there at once. Under the introduction the fight has yet to begin, and nobody
  // does, whether its stage is built already or not.
  const before = intro !== null && on === kind;
  const present = Stage === null || levelOf(s.settings.motion) === "off" || (scene === null && !before) ? null : before ? NONE : (store.stagePresent() ?? (s.back === true ? null : NONE));
  began.current = !before && begun(began.current, kind, scene, present);
  // Under the run's introduction the page is inert: no control of it takes focus or a press (ask T7-intro-keys). So is it
  // under a panel over the page (a scene the run plays) and under an open drawer: a key or a tab reaches the top layer's
  // controls alone.
  const under = inertUnder({ intro: intro !== null, panel: Over !== undefined, drawer: s.drawer !== null || s.way === true });
  // The game's wiki open over all of it leaves every layer under it inert (wiki/Layer.tsx).
  const coachedOver = s.coached !== null && s.coached.at >= (store.game.coached?.steps.length ?? 0);
  const taughtBy = lessonOf(store.game);
  // In a game with the wiki every game is to have, all of the page steps back under it as one, and is inert as one (wiki/StepBack.tsx).
  const framed = store.game.wiki?.frame !== undefined;
  const wikiOver = wikiOpen && !framed;
  const inert = { page: under.page || coachedOver || wikiOver, panel: under.panel || wikiOver };
  const page: ReactNode = (
    <>
      {waits ? (
        <Waiting title={store.game.words.title} inks={SKIN_INKS} at="absolute" says={WAIT_WORDS} />
      ) : (
        <>
          {frame !== null && <FramePage at={frame} />}
          {scene !== null && !unready && <StageLayer box={f} scene={scene} inert={inert.page} under={before} clears={store.clears()} frame={frame} />}
          {frame !== null && <FrameLine at={frame} />}
          {!unready && (
            <Under covered={intro !== null && s.screen === "game" && introCovers(store.game, intro, f.form)} size={f.size} from={intro?.paintedFrom} inert={inert.page}>
              <PresenceContext.Provider value={present}>
                <AlongContext.Provider value={store.stageAlong()}>
                  {!alone && <Page box={f} />}
                </AlongContext.Provider>
              </PresenceContext.Provider>
              {((s.screen === "game" && kind === "ending" && !hasCorner(views, snap)) || s.screen === "newRun" || s.screen === "title") && <PageRules plan={s.screen !== "game"} />}
            </Under>
          )}
        </>
      )}
      {!waits && intro === null && s.screen === "game" && !hasCorner(views, snap) && (kind !== "ending" || s.undoDepth > 0) && over === null && <UndoAlone box={f} fight={kind === "fight"} inert={inert.page} />}
      {/* How the run ended, on its last fight's own page. */}
      <DecidedWords decided={s.decided} form={f.form} />
      {/* Cards flying, numbers and stamps, over the page and under a panel or a drawer; none stands in its place while the stage is cut to a part of it. */}
      {s.screen === "game" && (
        <div style={{ position: "absolute", inset: 0, zIndex: "var(--z-flight)", pointerEvents: "none", ...(scene?.shot === undefined ? {} : { visibility: "hidden" }) }}>
          <FxLayer fx={store.fx} glyphs={store.game.glyphs} travelled={() => store.stageApi?.travelled?.() ?? null} drawnAt={(who) => store.stageApi?.drawnAt?.(who) ?? null} {...(store.game.numbers === undefined ? {} : { numbers: store.game.numbers })} {...(store.game.stamps === undefined ? {} : { stamps: store.game.stamps })} />
          <BetterLayer />
        </div>
      )}
      {Over !== undefined && !alone && (
        <div inert={inert.panel} style={{ position: "absolute", inset: 0, zIndex: "var(--z-flight)" }}>
          <Over box={f} model={snap.model} send={send} />
        </div>
      )}
      {intro !== null && (
        <div inert={wikiOver} style={{ position: "absolute", inset: 0, zIndex: "var(--z-flight)" }}>
          <IntroPanel intro={intro} at={s.introAt} box={f} level={levelOf(s.settings.motion)} frame={frame} onGo={() => store.introOn()} onSkip={() => store.closeIntro()} />
        </div>
      )}
      {s.drawer !== null && (
        <div inert={wikiOver} style={{ display: "contents" }}>
          <DrawerLayer box={f} name={s.drawer} />
        </div>
      )}
      <PageStands wiki={wikiOver} />
      {s.way === true && <WayBack box={f} />}
      {/* The game's Tutorial, by the way it is played (game.ts `lessonOf`). */}
      {taughtBy === "guided" && <TutorialLayer page={kind} covered={inert.page || wikiOpen || waits || !began.current} />}
      {/* Its box says what "Show me" shows too (lookback/show.ts), in a game that teaches otherwise. */}
      {/* Not on the title, which stands till the fight's pictures are here. Regression (a phone, 2027-01-02): "Tap Ollie Flip, then the stage" stood over it for five seconds, and there was neither. */}
      {(taughtBy === "lesson" || store.lesson() !== null) && <LessonLayer covered={inert.page || wikiOpen || waits || kind === "title"} />}
      {taughtBy === "boards" && <BoardsLayer covered={inert.page || wikiOpen || waits} />}
      {taughtBy === "coached" && <CoachedLayer page={kind} covered={under.page || wikiOpen || waits} frame={frame} box={f.size} />}
    </>
  );
  // The box the page is drawn in, for the parts not handed it (app/box.ts: a phone's sizes).
  const layers: ReactNode = (
    <BoxContext.Provider value={f}>
      {framed ? <StepBack box={f} motion={motionOn}>{page}</StepBack> : page}
      {/* Deck, map, wiki, sound, menu at the top right of every page of a run, and over an open drawer (ui/Corner.tsx). */}
      {!waits && intro === null && hasCorner(views, snap) && <CornerLayer box={f} fight={kind === "fight"} panel={over === null ? null : over.bar === true ? "bar" : "covers"} inert={coachedOver || wikiOver || s.way === true} />}
      {/* The speaker, on a page whose own there is none of (ui/Sound.tsx). What lies over the page has a way back to it, UNDO's list too. */}
      {s.drawer === null && !wikiOpen && s.way !== true && <SoundLayer box={f} />}
      {/* The game's wiki, over every layer but the tooltips' (wiki/Layer.tsx). */}
      <WikiLayer box={f} />
      {/* One tooltip layer over every page. */}
      <TipLayer />
      {/* And one refusal, said where the press was. */}
      <RefusedLayer w={f.size.w} />
      <LiveRegion lines={over?.says ?? (s.decided?.says === undefined ? s.announce : [s.decided.says])} status={s.status} />
    </BoxContext.Provider>
  );
  const { style: ends, ...decided } = decidedRoot(s.decided, s.settings, motionOn && !store.clock.frozen());
  // The ask is drawn over the page, never in its place (AskLayer; box.ts `boxNow`).
  return (
    <>
    <div
      ref={box}
      data-region="app"
      // A title that is only gone through looks as the one before the script does, under which it stands: what a game keeps of it
      // as it leaves has that look. Regression (filmed 2026-12-24): the ways he had not pressed lit up again as they went.
      {...(store.passing ? { [EARLY]: "" } : {})}
      data-form={f.form ?? "desk"}
      {...decided}
      data-fills={store.game.fillsWindow === true ? "true" : undefined}
      inert={ask !== null}
      aria-hidden={ask !== null ? true : undefined}
      style={{ position: "absolute", left: f.offset.x, top: f.offset.y, width: f.size.w, height: f.size.h, transform: `scale(${f.scale})`, transformOrigin: "0 0", overflow: f.bleed === undefined ? "clip" : "visible", ...ends }}
      onPointerDownCapture={(e) => {
        // The click a skip swallows is its own press's: a press that sends none (a right press, a press let go off the
        // window) leaves the next press's click alone. Regression (the kit's shell-things verify r1, 2026-12-20): a right
        // click during the foe's turn armed the swallow and no click came to spend it, so the next click, on a word in the
        // explanation it held or on END TURN once the turn was over, did nothing.
        swallowClick.current = false;
        const from = lastPress.current;
        lastPress.current = { x: e.clientX, y: e.clientY };
        // UNDO takes every press, however fast one follows another: while the page it left still goes, and in a foe's turn that it takes back.
        const undo = e.target instanceof Element && e.target.closest('[data-control="undo"]') !== null && (!store.interceptsInput() || store.undoesNow());
        // What was pressed for the page to come is let go by it too: that page does not come now.
        const next = !undo && e.button === 0 && s.screen === "game" ? (views.ahead?.(store.getSnapshot().model) ?? null) : null;
        if (madeAhead.current!.begins(e, next, (el) => store.isInert() || store.getSnapshot().shell.busy || (settling !== null && !wouldTake(settling, el, e.timeStamp)))) {
          e.preventDefault();
          e.stopPropagation();
          swallowClick.current = true;
          return;
        }
        if (undo) return;
        // The page that goes is a picture already (turn.ts): what it shows is no longer there to press.
        if (store.turning === "goes") {
          e.preventDefault();
          e.stopPropagation();
          swallowClick.current = true;
          return;
        }
        if (settling !== null && e.button === 0 && !pressSettled(settling, e.target, e.timeStamp, from)) {
          e.preventDefault();
          e.stopPropagation();
          swallowClick.current = true;
          return;
        }
        const last = store.lastStep()?.key ?? null, step = last === null ? null : offeredAs(last), came = from !== null && Math.hypot(e.clientX - from.x, e.clientY - from.y) > CAME;
        const press: PressAt = { x: e.clientX, y: e.clientY, at: e.timeStamp };
        /** Nothing hears it, nor the click it ends in. */
        const ends = (): void => {
          e.preventDefault();
          e.stopPropagation();
          swallowClick.current = true;
        };
        if (!store.interceptsInput()) {
          if (e.button !== 0) return;
          const first = presses.first(press);
          if (presses.again(press, false)) return ends();
          return pressInStill(store, replayThing(e.target), came, first);
        }
        // A finger's popout's own controls (its close mark, its way on) are the popout's, not a skip.
        if (e.target instanceof Element && e.target.closest("[data-tip-open]") !== null) return;
        // Nor are the game's wiki, the Rules control that opens it (one press away at any moment), the first fight's guide
        // and the lesson: reading them during the foe's turn skips nothing. Nor is a sign that opens a drawer (RunBar.tsx
        // `OPENS_ONLY`): the turn waits under it. Regression (somebody who opened the map over every page, 2026-12-24): the
        // map's and the deck's ran the foes' turn to its end, and the blows and the health they took were never seen; and a
        // mouse's first press on the page did that and opened nothing.
        if (e.target instanceof Element && e.target.closest("[data-region=wiki], [data-region=guide], [data-region=boards], [data-control=rules], [data-opens-over]") !== null) return;
        if (e.button === 0 && presses.again(press, true)) return ends();
        // A mouse, and a pointer that names no kind (a script's event), skip at once, as before the touch rules.
        if (kindOfPointer(e.pointerType) !== "touch") {
          const thing = e.button === 0 ? replayThing(e.target) : null;
          if (thing !== null && mouseGoesOn(thing, step, came)) {
            // The replay is at its end under this press, which goes on as any other does: it may lift the card it is on.
            store.skipToEnd();
            store.goOn();
            onward.current = { pointerId: e.pointerId, x: e.clientX, y: e.clientY, thing, step };
            swallowReleaseClick(window, (click) => {
              const t = onward.current;
              onward.current = null;
              return t !== null && t.pointerId === e.pointerId ? landing(click, t) : landing(click, { thing, step }) === true;
            });
            return;
          }
          e.preventDefault();
          e.stopPropagation();
          // A press of any button but the first reads or is the browser's: a right click holds the explanation of what it
          // lands on (the kit's GRAMMAR.md rule 2) and skips nothing, as a finger's hold reads a chip during the foe's turn.
          // Regression (shell-things verify r1): the right click that held the trophy's explanation also skipped the turn.
          if (e.button !== 0) return;
          swallowClick.current = true;
          presses.hurries(press);
          store.skip();
          return;
        }
        // A finger or a pen: a tap skips, on its release; a hold reads the words under it and skips nothing (the
        // touch rules' reading of a chip during the foe's turn). The press goes on to the anchor under it, whose tap
        // opens nothing now (Tip.tsx `holdOnly`); what it would press is not pressed (its click is swallowed, and a drag
        // is not picked up while the replay plays, drag.ts `blocked`).
        e.preventDefault();
        tips.holdOnly();
        replayTap.current = null;
        swallowReleaseClick(window, (click) => {
          // The tap that ended the replay presses the control or card it landed on, when that is still there, live, and
          // not the step the replay played (END TURN tapped during the foe's turn ends no turn not yet begun).
          const t = replayTap.current;
          replayTap.current = null;
          if (t === null || t.thing === `key:${t.step}`) return false;
          const goes = landing(click, t);
          if (goes !== false) store.goOn();
          return goes;
        });
        replayPress.current = { pointerId: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp, thing: replayThing(e.target), step };
      }}
      onPointerMoveCapture={(e) => {
        // A press that moves is a drag, and its click presses nothing in another place.
        const o = onward.current;
        if (o !== null && o.pointerId === e.pointerId && Math.hypot(e.clientX - o.x, e.clientY - o.y) > STEADY) onward.current = null;
        const p = replayPress.current;
        if (p !== null && p.pointerId === e.pointerId && Math.hypot(e.clientX - p.x, e.clientY - p.y) > TIP_SLOP) replayPress.current = null;
      }}
      onPointerUpCapture={(e) => {
        madeAhead.current!.ends(e);
        // Where it is pressed right away, the click this press makes besides presses nothing.
        if (landAhead()) swallowReleaseClick(window);
        const p = replayPress.current;
        if (p === null || p.pointerId !== e.pointerId) return;
        replayPress.current = null;
        if (e.timeStamp - p.at >= TIP_PRESS_MS || !store.interceptsInput()) return;
        // Regression (three games' touch players, 2026-12-19 and 20): a tap on a control during a replay the player did
        // not start only skipped it, so LEAVE after a buy, the map's next stop and UNDO after a play each took a second
        // tap. A tap on a thing ends the replay and goes on to it; a tap on nothing skips as a mouse's press does.
        if (p.thing === null || p.thing === `key:${p.step}`) presses.hurries({ x: p.x, y: p.y, at: e.timeStamp });
        if (p.thing === null) return store.skip();
        store.skipToEnd();
        replayTap.current = { thing: p.thing, step: p.step };
      }}
      onPointerCancelCapture={(e) => {
        madeAhead.current!.ends(e, true);
        replayPress.current = null;
      }}
      onClickCapture={(e) => {
        // A click with no detail is a key's, or the page's own (`click()`), of a press that was asked as it was made.
        const goes = e.detail !== 0 ? clickSettled : e.nativeEvent.isTrusted ? keySettled : null;
        const early = settling !== null && goes !== null && !goes(settling, e.target, e.timeStamp);
        // One kept for this page while it came is a press of its own (ui/kept-press.ts).
        if ((!swallowClick.current || isKept(e.nativeEvent)) && !early && !store.waits) return;
        swallowClick.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
      onContextMenu={(e) => {
        // The browser's menu stays shut on a thing, a word or an explanation, whose right click holds an explanation (the
        // kit's GRAMMAR.md rule 2: "A right click anywhere else is the browser's"). A finger's never opens (theme/touch.ts).
        if (e.target instanceof Element && e.target.closest(`[data-tip], [data-thing], [data-card], ${EXPLANATION}`) !== null) e.preventDefault();
      }}
    >
      {layers}
    </div>
    {ask !== null && <AskLayer ask={ask} over />}
    </>
  );
}

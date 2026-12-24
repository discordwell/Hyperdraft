// The game as the shell takes it: its rules, its look, its pages, and which page the run is on.

import { useState } from "react";
import "./keys.ts";
import type { DesignBox, GlyphSet, Rect, Route, View } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { readAhead } from "../wiki/pages.ts";
import { fetchAhead } from "./art.ts";
import { ChartPage } from "./chart.tsx";
import { FourSigns, openedBy } from "./corner.tsx";
import { CSS } from "./css.ts";
import { EndPage } from "./ending.tsx";
import type { Fought, Model, PageEvent, Shape } from "./engine.ts";
import { FIGHT, engine } from "./engine.ts";
import { stageNow } from "./fight/board.tsx";
import { FightPage, board } from "./fight.tsx";
import { speaksOf } from "./face.ts";
import { AT_HER } from "./frame.ts";
import { Handbook } from "./handbook/over.tsx";
import { HandsPage } from "./hold.tsx";
import { HOLD_CSS } from "./hold-css.ts";
import { afterHer } from "./her-layer.tsx";
import { HerPage, Over } from "./her-page.tsx";
import { LessonPage, useLesson } from "./lesson/page.tsx";
import { fresh, letGo, update } from "./local.ts";
import { answers } from "./move/answer.ts";
import { MOVE_CSS } from "./move/css.ts";
import { softly, useFinished } from "./move/leave.ts";
import { cameBy, sails, turns } from "./move/pace.ts";
import { DOCK_CSS } from "./dock-css.ts";
import { SHORT_CSS } from "./short.tsx";
import { ENDING_CSS } from "./ending-css.ts";
import { PortPage } from "./dock-page.tsx";
import { NewArmPage } from "../look/new-arm.tsx";
import { LOOK_ARM_CSS } from "../look/new-arm-css.ts";
import { wanted } from "../look/wanted.ts";
import { DockPage } from "../look/dock.tsx";
import { LOOK_DOCK_CSS } from "../look/dock-css.ts";
import { LOOK_DRIFT_CSS } from "../look/drift-css.ts";
import { LOOK_LIST_CSS } from "../look/list-css.ts";
import { DriftPage } from "../look/drift.tsx";
import { HerPage as LookHerPage } from "../look/her-page.tsx";
import { GrowPage } from "../look/grow.tsx";
import { AskFurther, AskHome, AskRoom } from "../look/asked.tsx";
import { LOOK_SIGNAL_CSS } from "../look/signal-css.ts";
import { LOOK_FIELD_CSS } from "../look/field-css.ts";
import { url } from "../look/art.ts";
import { LOOK_PICKED_CSS } from "../look/picked-css.ts";
import { FieldPage } from "../look/field.tsx";
import { CrossingPage } from "../look/seam.tsx";
import { staysFor } from "./sound/heard.ts";
import { LOOK_CITY_CSS } from "../look/city/css.ts";
import { LOOK_SEAM_CSS } from "../look/seam-css.ts";
import { CallPage } from "../look/signal.tsx";
import { LastPage } from "../look/ending.tsx";
import { LOOK_DRAWER_CSS } from "../look/drawer-css.ts";
import { LOOK_ENDING_CSS } from "../look/ending-css.ts";
import { LOOK_TITLE_CSS } from "../look/title-css.ts";
import { FOUND_CSS } from "./found-css.ts";
import { Opened } from "./opened.tsx";
import { NARROWEST, isPhone, laidIn } from "./parts.tsx";
import { GraveyardPage, QuietPage } from "./found.tsx";
import { AboardPage, ArmPage, FurtherPage, HomePage, PartsPage, RoomPage, SeamPage, SignalPage, WrecksPage } from "./pages.tsx";
import { behindOf, meetsLast } from "./say.ts";
import { heard } from "./sound/heard.ts";
import { SOUND, begin } from "./sound/index.ts";
import { dims, sound } from "./sound/mouth.ts";
import { BAR_CSS } from "./spine.ts";
import { skins } from "./theme.ts";
import { listen } from "./steps/open.ts";
import { Title } from "./title.tsx";
import { stoodOf } from "./way-words.ts";
import { STOP_GLYPHS, WAY_CSS, WAY_SIZE } from "./way.ts";
import { BAR, TITLE, TITLE_WORDS } from "./words.ts";
import { HELD_CSS } from "../look/hold-css.ts";
import { LIT_CSS } from "../look/lit.tsx";
import { AskedPage } from "../look/aboard.tsx";
import { HeldPage } from "../look/hold.tsx";
import { lookAhead, useDocksAhead } from "../look/ahead.ts";
import { useNeeds } from "../look/needs.ts";

const fitted = (Of: View<Shape>): View<Shape> => (props) => {
  const box = laidIn(props.box);
  return box === props.box ? <Of {...props} /> : <div style={{ width: box.size.w, height: box.size.h, transform: `scale(${box.scale / props.box.scale})`, transformOrigin: "0 0" }}><Of {...props} box={box} /></div>;
};
/** A little of it whenever the page has nothing else to do. */
function spare(work: Iterator<unknown>): void {
  const idle = window.requestIdleCallback ?? ((go: () => void) => setTimeout(go, 60));
  const go = (): void => { if (work.next().done !== true) idle(go); };
  idle(go);
}
/** The game's own style sheet, put in once; and with the first page the pictures of the next ones are sent for. */
function dress(): void {
  if (document.getElementById("hf-css") !== null) return;
  document.head.append(Object.assign(document.createElement("style"), { id: "hf-css", textContent: CSS + DOCK_CSS + ENDING_CSS + FOUND_CSS + MOVE_CSS + (wanted ? HELD_CSS + LIT_CSS : HOLD_CSS) + SHORT_CSS + BAR_CSS + LOOK_DOCK_CSS + LOOK_DRIFT_CSS + LOOK_LIST_CSS + LOOK_SIGNAL_CSS + LOOK_FIELD_CSS + LOOK_CITY_CSS + LOOK_SEAM_CSS + LOOK_ARM_CSS + LOOK_ENDING_CSS + LOOK_TITLE_CSS + LOOK_DRAWER_CSS + LOOK_PICKED_CSS + WAY_CSS }));
  listen();
  softly();
  answers(sound);
  // The chart's first bars wait for nobody: they are made off the page, and Hard may be pressed at once (asked for so, 2026-12-23).
  void begin(["chart.1.opens"]);
  // Her hands come first of what waits for her.
  afterHer(() => setTimeout(() => { if (wanted) void lookAhead().then(fetchAhead); else fetchAhead(); spare(readAhead()); void begin(["title"]); }, 1500));
}
const styled = (page: View<Shape>): View<Shape> => {
  const Of = fitted(page);
  return (props) => {
    if (import.meta.env.SSR) return <Of {...props} />;
    dress();
    speaksOf(props.model.obs?.deck ?? null);
    cameBy(props.model.shell);
    useFinished(props.model.shell.jump);
    // A scene takes her canvas, and before the new look what is opened does so too: the page under them is not drawn meanwhile.
    const lies = useLesson(), { drawer } = props.model.shell, opened = drawer === "her" || drawer === "map" ? drawer : null;
    useDocksAhead(wanted ? props.model.obs : null); useNeeds(wanted ? props.model.newest : null);
    return <>{lies ? <Lesson {...props} /> : !((props.model.local?.meeting === true || (!wanted && opened !== null)) && props.model.obs !== null) && <Of {...props} />}<Handbook run={props.model.obs} over={opened} /></>;
  };
};
const Lesson = fitted(LessonPage);
const Overlay = fitted(Over);
/** All of her, and the chart, as they lie open over a page. */
const HerOpen = fitted((props) => <Opened {...props}>{(mine) => (wanted ? <LookHerPage {...mine} /> : <HerPage {...mine} />)}</Opened>);
const ChartOpen = fitted((props) => {
  const [stop, at] = useState<string | null>(null);
  return <Opened {...props} beside={stop === null ? null : () => at(null)}>{(mine) => <ChartPage {...mine} seen={{ stop, at }} />}</Opened>;
});
const Corner: View<Shape> = (props) => (useLesson() ? null : <span style={{ display: "block", zoom: isPhone(props.box) ? 1 : Math.min(1, props.box.size.w / NARROWEST) }}><FourSigns phone={isPhone(props.box)} /></span>);
const whole = ({ size }: DesignBox): Rect => ({ x: 0, y: 0, w: size.w, h: size.h });

const REWARDS = ["wrecks", "parts", "arm"];
function route({ obs }: Model): Route {
  const page = obs?.page;
  if (page === undefined) return { view: "run" };
  if ("ask" in page) return REWARDS.includes(page.ask) ? { view: "reward", part: page.ask } : { view: "service", service: page.ask };
  return page.at === "chart" ? { view: "run" } : page.at === "fight" ? { view: "fight" } : page.at === "end" ? { view: "ending" } : { view: "service", service: page.at };
}
const Reward: View<Shape> = (props) => {
  const page = props.model.obs?.page;
  if (page === undefined || !("ask" in page)) return null;
  return page.ask === "wrecks" ? (wanted ? <HeldPage {...props} /> : AT_HER.hands[props.box.form ?? "desk"] ? <HandsPage {...props} /> : <WrecksPage {...props} />) : page.ask === "arm" ? (wanted && !isPhone(props.box) ? <NewArmPage {...props} /> : <ArmPage {...props} />) : wanted ? <GrowPage {...props} /> : <PartsPage {...props} />;
};

const asked = new URLSearchParams(globalThis.location?.search ?? ""), TRIAL = asked.has("trial");
const glyphs: GlyphSet = STOP_GLYPHS;
const NOTHING = "<svg xmlns='http://www.w3.org/2000/svg'/>";

export default defineGame<Shape>({
  id: "viviston",
  ns: namespaceOf("viviston"),
  engine,
  skin: skins,
  glyphs,
  audio: SOUND,
  hooks: null,
  // Its save says it too, so that the title that stands before the script has the same line under Continue, and its buttons stay where they are.
  goesOn: (obs) => TITLE_WORDS.waits(null, obs.difficulty === "hard", obs.act, obs.day),
  forms: ["desk", "phone"],
  // What a phone held upright shows until it is turned: she herself, small and quiet in the dark (asked for so, 2026-12-24).
  cover: { scene: () => <img alt="" src={url("bays-sperm")} style={{ position: "absolute", left: "7%", width: "86%", top: "41%" }} /> },
  fillsWindow: true,
  // The page opens on its title, for everybody; the trial stands behind its word in the address (asked for so, 2026-12-23).
  ...(TRIAL ? { opensOn: "look" } : {}),
  words: { title: TITLE, hook: TITLE_WORDS.hook, drawers: { her: BAR.her.title, map: BAR.map.title }, keywords: {}, hard: TITLE_WORDS.hard.line, regular: TITLE_WORDS.regular.line },
  art: { picture: () => null, figure: () => null, standIn: () => () => NOTHING },
  // The fight is a page of ours and no scene stands on the shell's canvas: with a renderer that draws nothing that canvas is never fetched, and no fight waits for it (asked for so, 2026-12-24).
  stage: { renderer: () => null, drawsFlat: true, poses: () => ["idle"], looks: () => ({ hit: "none", defeat: "fade" }), backdrop: () => ({ drawn: () => NOTHING }), pool: null },
  slice: {
    init: () => fresh,
    model: (i): Model => ({ obs: i.shown ?? i.obs, newest: i.obs, purse: i.view ?? { blood: 0, bloodMax: 1, containers: 0, lights: 0, day: 1 }, legal: new Set(i.legal.map((l) => l.key)), local: i.local, shell: i.shell, profile: i.profile }),
    update: (local, msg) => update(local, msg),
    onStep(step, local) {
      const fought = step.shown.find((e): e is Fought => "e" in e && e.e === "fought");
      const sailed = step.shown.find((e) => "e" in e && e.e === "sailed");
      const events = step.shown.filter((e): e is PageEvent => "e" in e);
      return { ...local, behind: behindOf(events), pair: null, stop: null, meeting: false, soon: meetsLast(events, step.after), sails: sailed !== undefined && "e" in sailed && sailed.e === "sailed" ? { way: sailed.way, days: sailed.days } : null, played: fought === undefined ? null : { n: (local.played?.n ?? 0) + 1, step: fought } };
    },
    onSettle: (_obs, local) => (local.sails === null && !local.soon ? local : { ...local, sails: null, meeting: local.soon, soon: false }),
    cancel: letGo,
  },
  cues: {
    panels: () => [],
    beats(cue, at) {
      if (cue.t !== "event") return [];
      // She sails while the days go by, and one press ends that (asked for so, 2026-12-24).
      if (cue.event.e === "sailed") return [{ beat: "hold", press: "over", ms: sails(cue.event.days) + staysFor(at.before ?? null, at.obs, cue.event.days) }, ...heard(cue.event, at.before ?? null, at.obs)];
      if (cue.event.e !== "fought") { const all = heard(cue.event, at.before ?? null, at.obs); for (const b of all) if (b.beat === "sound" && b.sound === "day") dims(b.after); return all; }
      const was = at.before?.page, ms = board.ms(cue.event, was !== undefined && "at" in was && was.at === "fight" ? was.fight : null);
      return ms > 0 ? [{ beat: "hold", ms }] : [];
    },
  },
  turn: turns,
  stood: stoodOf,
  wayBack: WAY_SIZE,
  gestures: (legal) => ({ kind: "click", at: `[data-action-key="${legal.key}"]` }),
  frames: { scripted: () => [], vocabulary: [], place: () => undefined },
  facts: { budgets: {}, truth: () => ({}), reach: [], pending: () => null },
  views: {
    title: styled(Title),
    newRun: styled(Title),
    run: styled(ChartPage),
    fight: styled(FightPage),
    reward: styled(Reward),
    rest: null,
    services: { aboard: styled((props) => (wanted ? <AskedPage {...props} /> : <AboardPage {...props} />)), further: styled(wanted ? AskFurther : FurtherPage), home: styled(wanted ? AskHome : HomePage), room: styled(wanted ? AskRoom : RoomPage), port: styled(wanted ? DockPage : PortPage), quiet: styled(wanted ? DriftPage : QuietPage), graveyard: styled(wanted ? FieldPage : GraveyardPage), signal: styled(wanted ? CallPage : SignalPage), seam: styled(wanted ? CrossingPage : SeamPage) },
    ending: styled(wanted ? LastPage : EndPage),
    drawers: { her: HerOpen, map: ChartOpen },
    full: { her: whole, map: whole },
    corner: Corner,
    drawerKey: openedBy,
    route,
    layer: () => ({ passed: [], open: [] }),
    over: (model) => (model.local.meeting ? { name: "scene", view: Overlay } : model.local.pair === null ? null : { name: "pair", view: Overlay }),
    stage: () => null,
    waits: () => stageNow()?.awaits === true,
    keys(e, model, send) {
      if (e.ctrlKey || e.metaKey || e.altKey) return false;
      const key = e.key.toLowerCase();
      if (key === "e" && model.legal.has(`${FIGHT}end`)) return send({ kind: "act", key: `${FIGHT}end` as never }), true;
      return false;
    },
  },
});

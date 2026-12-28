// The game as the shell takes it: its rules, its look, its pages, and which page the run is on.

import "./keys.ts";
import type { Fights, Rest } from "./behind.ts";
import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";
import { FIGHTS, bookComes, fights, fightsCome, rest, restComes, useFights, useRest } from "./behind.ts";
import type { DesignBox, GlyphSet, Rect, View } from "../../../packages/shell/src/game.ts";
import { later } from "../../../packages/shell/src/app/later.ts";
import { tips } from "../../../packages/shell/src/ui/Tip.tsx";
import { ahead } from "../../../packages/shell/src/art/ahead.ts";
import { awaited, quiet } from "../../../packages/shell/src/art/coming.ts";
import { type Small, keepSmall } from "../../../packages/shell/src/art/small.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { fetchAhead } from "./art.ts";
import { ChartPage } from "./chart.tsx";
import { Signs, openedBy } from "./corner.tsx";
import { useSoundKey } from "./mute.tsx";
import type { Fought, Model, PageEvent, Shape } from "./engine.ts";
import { FIGHT, engine, groupSaid } from "./engine.ts";
import { speaksOf } from "./face.ts";
import { kept, readKept, wrote } from "./comic/chapter/keep.ts";
import { Album, actIsOver, hasLanded, introAhead, mayEnd, toRead } from "./comic/open.tsx";
import { READER, introRead } from "./comic/album.ts";
import { Handbook } from "./handbook/over.tsx";
import { afterHer } from "./her-layer.tsx";
import { fresh, letGo, update } from "./local.ts";
import { answers } from "./move/answer.ts";
import { done, watches } from "./move/did.ts";
import { softly, useFinished } from "./move/leave.ts";
import { cameBy, sails, turns } from "./move/pace.ts";
import { FIRST_CHART } from "../look/needs.ts";
import { wanted } from "../look/wanted.ts";
import { url } from "../look/art.ts";
import { inked } from "../look/dress.ts";
import { sky1 } from "./ink/skies.ts";
import { staysFor } from "./sound/heard.ts";
import { NARROWEST, isPhone, laidIn } from "./parts.tsx";
import { behindOf } from "./say.ts";
import { heard } from "./sound/heard.ts";
import SHEETS from "./small.ts?sheets";
import { SOUND, begin } from "./sound/index.ts";
import { dims, sound } from "./sound/mouth.ts";
import { skins } from "./theme.ts";
import { Title } from "./title.tsx";
import { TELLS } from "./kept/tell.ts";
import { hear, lies as learns } from "./lesson/when.ts";
import { goesOnWith, needs } from "./needs.ts";
import { routeOf } from "./route.ts";
import { idle, settled } from "./settled.ts";
import { stoodOf } from "./way-words.ts";
import { putOn } from "./sheets.ts";
import { STOP_GLYPHS, WAY_SIZE } from "./way.ts";
import { BAR, END, TITLE, TITLE_WORDS } from "./words.ts";

const fitted = (Of: View<Shape>): View<Shape> => (props) => {
  const box = laidIn(props.box);
  return box === props.box ? <Of {...props} /> : <div style={{ width: box.size.w, height: box.size.h, transform: `scale(${box.scale / props.box.scale})`, transformOrigin: "0 0" }}><Of {...props} box={box} /></div>;
};
/** A little of it whenever the page has nothing else to do; and none while something is still on its way to it, or a press waits for the next page (measured 2026-12-24: a second of this lay before a fight that was asked for). */
function spare(work: Iterator<unknown>): void {
  const go = (): void => { if (awaited().length > 0 || "waits" in document.documentElement.dataset) setTimeout(() => idle(go), 400); else if (work.next().done !== true) idle(go); };
  idle(go);
}
/** The run whose next pictures were last asked for. */
let upTo: ReturnType<typeof goesOnWith> = null;
/** The game's own style sheets, put in once; and with the first page the pictures of the next ones are sent for. */
function dress(): void {
  if (!putOn()) return;
  softly();
  watches();
  answers(sound);
  // The chart's first bars wait for nobody: they are made off the page, and Hard may be pressed at once (asked for so, 2026-12-23). The title's own come right after them, for whoever presses anywhere else first (reported 2026-12-24).
  void begin(goesOnWith);
  // Who has not read the intro sees it after the first press: it is asked for with what the title itself is still waiting for, and nothing else before it is here (asked for so, 2026-12-26).
  const told = introRead() ? Promise.resolve() : introAhead();
  // Her hands come first of what waits for her, and the wiki after what the next stops of the run are seen by (asked for so, 2026-12-24).
  afterHer(() => setTimeout(() => { if (!wanted) fetchAhead(); void told.then(fightsCome).then(() => quiet()).then(restComes).then(() => READER.want()).then(settled).then(() => ahead.first(() => rest()?.nearest(upTo) ?? [])).then(bookComes).then(({ readAhead }) => spare(readAhead())); }, 1500));
}
/** A page out of what comes behind the title. It is not gone to before that is here: what stands for it says so to the shell (`app/whole.ts`), and is never seen. */
const useLesson = (): boolean => useSyncExternalStore(hear, learns, learns);
const behind = <T,>(use: () => T | null, come: () => Promise<unknown>) => (page: (from: T) => View<Shape>): View<Shape> => (props) => {
  const from = use(), Of = from === null ? null : page(from);
  // A run that opens on such a page asks for it here: nobody else does before she is on the page, and she never was (found 2026-12-26).
  useEffect(() => { if (from === null) void come(); }, [from === null]);
  return Of === null ? <i data-loading-page="bare" /> : <Of {...props} />;
};
const inFight = behind<Fights>(useFights, fightsCome), late = behind<Rest>(useRest, restComes);
/** `before`: the page a run is begun on. */
const styled = (page: View<Shape>, before = false): View<Shape> => {
  const Of = fitted(page);
  return (props) => {
    if (import.meta.env.SSR) return <Of {...props} />;
    dress(); useSoundKey(props);
    // What a finger opened on the last page and left open is over with that page: the words about the city lay over the map of act 2 (reported 2026-12-26).
    useLayoutEffect(() => tips.clear(), []);
    speaksOf(props.model.obs?.deck ?? null);
    cameBy(props.model.shell);
    useFinished(props.model.shell.jump);
    // A scene takes her canvas, and before the new look what is opened does so too: the page under them is not drawn meanwhile.
    const lies = useLesson(), from = useRest(), { drawer } = props.model.shell, opened = drawer === "her" || drawer === "map" ? drawer : null;
    return <>{lies ? <Lesson {...props} /> : !(!wanted && opened !== null && props.model.obs !== null) && <Of {...props} />}<Handbook run={props.model.obs} over={opened} heard={props} /><Album on={lies || !before} model={props.model} send={props.send} />{from !== null && <from.Soon {...props} />}</>;
  };
};
const Lesson = fitted(inFight((from) => from.LessonPage)), Overlay = fitted(late((from) => from.Over));
/** All of her, and the chart, as they lie open over a page. */
const HerOpen = fitted(late((from) => from.HerOpen)), ChartOpen = fitted(late((from) => from.ChartOpen));
const Corner: View<Shape> = (props) => (useLesson() ? null : <span style={{ display: "block", zoom: isPhone(props.box) ? 1 : Math.min(1, props.box.size.w / NARROWEST) }}><Signs phone={isPhone(props.box)} model={props.model} send={props.send} /></span>);
const whole = ({ size }: DesignBox): Rect => ({ x: 0, y: 0, w: size.w, h: size.h });

const asked = new URLSearchParams(globalThis.location?.search ?? ""), TRIAL = asked.has("trial");
const glyphs: GlyphSet = STOP_GLYPHS;
const NOTHING = "<svg xmlns='http://www.w3.org/2000/svg'/>";
/** The first sheet of small copies is asked for with this script, and not once the title has its pictures: whoever has pressed already comes to a page that stands in them (asked for so, 2026-12-24). */
const SMALL: Small | null = Array.isArray(SHEETS) ? { sheets: SHEETS, address: (name) => url(name) } : null;
if (SMALL !== null) keepSmall(SMALL);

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
  // What a phone held upright shows until it is turned: she herself, small and quiet (asked for so, 2026-12-24), in ink with her roofs shut in the first act's sky.
  cover: { scene: () => (inked ? <><img alt="" src={sky1} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />{["ship-her", "ship-doors-0"].map((part) => <img key={part} alt="" src={url(part)} style={{ position: "absolute", inset: "50% auto auto 50%", translate: "-50% -50%", /* no higher than its room: in a low window the words under it stood across her hull (seen 2026-12-26) */ width: "min(90%, calc(var(--room-h) * 2.9))" }} />)}</> : <img alt="" src={url("bays-sperm")} style={{ position: "absolute", left: "7%", width: "86%", top: "41%" }} />) },
  fillsWindow: true,
  // The page opens on its title, for everybody; the trial stands behind its word in the address (asked for so, 2026-12-23).
  ...(TRIAL ? { opensOn: "look" } : {}),
  words: { title: TITLE, hook: TITLE_WORDS.hook, over: { won: null, lost: null }, drawers: { her: BAR.her.title, map: BAR.map.title }, keywords: {}, hard: TITLE_WORDS.hard.line, regular: TITLE_WORDS.regular.line },
  art: { picture: () => null, figure: () => null, standIn: () => () => NOTHING, ...(SMALL === null ? {} : { small: SMALL }) },
  // The fight is a page of ours, and no scene stands on the shell's canvas.
  stage: { pages: [], poses: () => ["idle"], looks: () => ({ hit: "none", defeat: "fade" }), backdrop: () => ({ drawn: () => NOTHING }), pool: null },
  slice: {
    init: () => fresh,
    model: (i): Model => ({ obs: i.shown ?? i.obs, newest: i.obs, purse: i.view ?? { blood: 0, bloodMax: 1, containers: 0, lights: 0, day: 1 }, legal: new Set(i.legal.map((l) => l.key)), local: i.local, shell: i.shell, profile: i.profile }),
    update: (local, msg) => update(local, msg),
    onStep(step, local) {
      const fought = step.shown.find((e): e is Fought => "e" in e && e.e === "fought");
      const sailed = step.shown.find((e) => "e" in e && e.e === "sailed");
      const events = step.shown.filter((e): e is PageEvent => "e" in e), fights = step.key.startsWith(FIGHT), { page } = step.after;
      const act = wrote({ key: step.key, before: step.before, after: step.after, events });
      if (act !== null) actIsOver(act); else mayEnd(step.after);
      if ("at" in page && page.at === "arrival" && !("at" in step.before.page && step.before.page.at === "arrival")) hasLanded(page, step.after);
      if (!fights || !("at" in page && page.at === "fight")) done(step.key, step.before, fights || sailed !== undefined);
      return { ...local, behind: behindOf(events), pair: null, stop: null, sails: sailed !== undefined && "e" in sailed && sailed.e === "sailed" ? { way: sailed.way, days: sailed.days } : null, played: fought === undefined ? null : { n: (local.played?.n ?? 0) + 1, step: fought } };
    },
    onSettle: (_obs, local) => (local.sails === null ? local : { ...local, sails: null }),
    cancel: letGo,
    // The run's own ledger for its comic lies in its save, and goes on from there.
    kept: { write: kept, read: (raw) => (readKept(raw), fresh) },
  },
  cues: {
    panels: () => [],
    beats(cue, at) {
      if (cue.t !== "event") return [];
      // She sails while the days go by, and one press ends that (asked for so, 2026-12-24).
      if (cue.event.e === "sailed") return [{ beat: "hold", press: "over", ms: sails(cue.event.days) + staysFor(at.before ?? null, at.obs, cue.event.days) }, ...heard(cue.event, at.before ?? null, at.obs)];
      if (cue.event.e !== "fought") { const all = heard(cue.event, at.before ?? null, at.obs); for (const b of all) if (b.beat === "sound" && b.sound === "day") dims(b.after); return all; }
      const was = at.before?.page, ms = fights()?.board.ms(cue.event, was !== undefined && "at" in was && was.at === "fight" ? was.fight : null) ?? 0;
      return ms > 0 ? [{ beat: "hold", ms }] : [];
    },
  },
  turn: turns,
  reads: () => toRead(true),
  stood: stoodOf,
  // What the mark of a run says of it where one points at it: how far she got, and to whom she was lost.
  runSaid: ({ act, day, tally, difficulty }) => ({ where: END.where(act, day), by: tally.lostTo === null ? null : { name: groupSaid(tally.lostTo, difficulty), foe: null } }),
  // Our observation is our own, so we write a run he keeps down ourselves, and draw it (asked for so, 2026-12-24).
  kept: { tells: TELLS, own: later(() => import("./kept/own.ts").then(({ OWN }) => OWN)) },
  wayBack: WAY_SIZE,
  gestures: (legal) => ({ kind: "click", at: `[data-action-key="${legal.key}"]` }),
  frames: { scripted: () => [], vocabulary: [], place: () => undefined },
  facts: { budgets: {}, truth: () => ({}), reach: [], pending: () => null },
  needs,
  // What the run may come to next, nearest first: on the title the run that goes on with Continue, for a stranger the first chart (asked for so, 2026-12-24).
  nextPictures: (obs) => { upTo = obs ?? goesOnWith(); return wanted ? (rest()?.comesNext(upTo) ?? FIRST_CHART) : []; },
  views: {
    part: FIGHTS,
    title: styled(Title, true),
    newRun: styled(Title, true),
    run: styled(ChartPage),
    fight: styled(inFight((from) => from.FightPage)),
    reward: styled(late((from) => from.Reward)),
    rest: null,
    services: Object.fromEntries((["aboard", "further", "home", "room", "port", "quiet", "graveyard", "signal", "seam", "arrival"] as const).map((name) => [name, styled(late((from) => from.SERVICES[name]))])),
    ending: styled(late((from) => from.Ending)),
    drawers: { her: HerOpen, map: ChartOpen },
    full: { her: whole, map: whole },
    corner: Corner,
    drawerKey: openedBy,
    route: ({ obs }) => routeOf(obs),
    layer: () => ({ passed: [], open: [] }),
    over: (model) => (model.local.pair === null ? null : { name: "pair", view: Overlay }),
    stage: () => null,
    waits: () => fights()?.stageNow()?.awaits === true,
    keys(e, model, send) {
      if (e.ctrlKey || e.metaKey || e.altKey) return false;
      const key = e.key.toLowerCase();
      if (key === "e" && model.legal.has(`${FIGHT}end`)) return send({ kind: "act", key: `${FIGHT}end` as never }), true;
      return false;
    },
  },
});

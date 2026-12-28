// Start-up (SPEC §12 main.tsx): the game the build names (`virtual:yard-game`, from the manifest's `client`), its skin's
// tokens and faces, the store with its save and its run log, the test hooks under ?hooks=1, then the app. Nothing here
// names a game.

import type { ClientInfo } from "@yard/protocol";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import game from "virtual:yard-game";
import { App, storyAhead } from "./app/App.tsx";
import { installAudio, pageShown, pageTouched, windowPresses } from "./audio/install.ts";
import { browserWorld } from "./audio/player.ts";
import { readBuild } from "./app/build.ts";
import { PartsContext, StoreContext } from "./app/context.tsx";
import type { StoryLeft } from "./app/early.ts";
import { beginsRun, doLeft, giveOver, leftBuild, leftContext, leftPictures, leftStills, takeEarly } from "./app/early.ts";
import { trackInput } from "./app/input.ts";
import type { Later } from "./app/later.ts";
import { fetchBehind, holdUntil } from "./app/later.ts";
import { tellOfManifest } from "./app/home-screen.ts";
import { everyPicture } from "./art/again.ts";
import { ahead } from "./art/ahead.ts";
import { awaited, drawnEarly, hasLanded, keepStills, quiet } from "./art/coming.ts";
import { filesOf } from "./art/resolve.ts";
import { keepSmall } from "./art/small.ts";
import { trackWikiLinks } from "./app/looks.ts";
import { browserNewest, dropNext, isOther, nextRun } from "./app/newest.ts";
import { escapeLeavesScreen } from "./app/screen.ts";
import { sayMuted } from "./app/sound.ts";
import { Stopped, leaveBack, takeBack } from "./app/stopped.tsx";
import { Store } from "./app/store.ts";
import { installTurns, standing } from "./app/turn.ts";
import type { GameShape } from "./game.ts";
import { KEY, clientRefusal, introScreens, storageKey } from "./game.ts";
import { installHooks } from "./hooks/hooks.ts";
import { keepRun } from "./session/lifecycle.ts";
import { RunLogBox, browserTransport } from "./session/runlog.ts";
import { browserStore, readSettings } from "./session/save.ts";
import { BrowserClock, tooSlowFor } from "./stage/clock.ts";
import { Stage, loadFigures, stagePart } from "./stage/Stage.tsx";
import { levelOf } from "./stage/level.ts";
import { createReplayer } from "./stage/timeline.ts";
import { installSkin } from "./theme/css.ts";
import { showText } from "./theme/text.ts";
import { installTouchPage } from "./theme/touch.ts";
import { designPoint, drags } from "./ui/drag.ts";
import { swallowAgain } from "./ui/click.ts";
import { tapEach } from "./ui/each-finger.ts";
import { movesOf, watchHand } from "./ui/hand/moves.ts";
import { sendHome, turnBackMs, undoneMs } from "./ui/hand/undone.ts";
import { countsOf } from "./ui/count.ts";
import { watchNumbers } from "./ui/numbers.ts";
import { keepClicks } from "./ui/kept-click.ts";
import { keepPresses } from "./ui/kept-press.ts";
import { watchPressed } from "./ui/pressed.ts";
import { OVER_FINGER, refusals, watchRefused } from "./ui/refused.ts";
import { facesOnce, withPageFaces } from "./ui/fonts.ts";
import { focusQuietly, tips } from "./ui/Tip.tsx";
import { wikiParts } from "./wiki/Framed.tsx";
import { followAddress } from "./wiki/address.ts";
import { PANEL } from "./wiki/Layer.tsx";
import { wantPages } from "./wiki/pages.ts";
import { wiki } from "./wiki/store.ts";

/** How long the first page waits for its faces once the script is here, ms. */
const FACES_MS = 4000;

const id = import.meta.env["VITE_YARD_GAME"] as string | undefined;
const refused = clientRefusal(game, id);
if (refused !== null) throw new Error(refused);

// The game's modules have put their sheets in just now, and nothing has been painted since.
facesOnce(document.styleSheets);

const params = new URLSearchParams(location.search);
const hooks = params.has("hooks");
const seeded = hooks && /^\d+$/.test(params.get("seed") ?? "") ? Number(params.get("seed")) : null;
const clock = new BrowserClock();
// A frozen page (the graphics loop): time held from the start, so nothing moves until a test steps the clock, and
// every CSS transition and animation at its end (theme/css.ts); the stage holds its idles at rest.
if (hooks && params.has("frozen")) {
  clock.freeze();
  document.documentElement.dataset["frozen"] = "";
}
trackInput();
installTouchPage();
const storage = browserStore(game.ns);
// The build's commit, from the file beside the page (app/build.ts): a run's record and the page's title name it. Read
// beside the page's start, never before it: awaited here, the store and the test hooks waited on the file, so a loop
// that opened the page and asked `__yard.ready()` at once found no hooks while it was slow (HI check, 2026-12-09: a
// gate's resize sweep on a loaded machine), and a player's page drew nothing. `ready()` waits for it.
const buildRead = readBuild(document.baseURI, leftBuild());
// A run is begun on the newest build, whatever build the tab was opened on (app/newest.ts). A page under test hooks is
// the build it was opened on.
const tab = browserStore(game.ns, true);
const mine = { base: document.baseURI, script: import.meta.url, commit: null as string | null };
let opened: typeof buildRead | null = buildRead;
const newest = hooks
  ? null
  : browserNewest({
      ns: game.ns,
      tab,
      // The file is read as the page opens: its first answer is that one.
      there: () => {
        const there = opened ?? readBuild(document.baseURI);
        opened = null;
        return there;
      },
      isOther: (there) => isOther(there, mine),
      idle: () => {
        const { shell } = store.getSnapshot();
        return shell.screen === "title" && (shell.save.kind !== "ok" || shell.save.lost === true) && shell.drawer === null && !wiki.isOpen() && store.turning === null;
      },
    });
// Recording what players do (the owner, 2026-12-06, BRIEF 5.13): where a run's record goes is a build setting,
// `VITE_YARD_RUNLOG` (default `runlog` beside the page; empty or "off" sends nowhere, and the browser still keeps its
// history). A page under test hooks records nothing, but with `&record=1`: the whole-game test (loops/whole.ts) plays
// a run through the hooks and replays what the page recorded.
const runlogUrl = ((): string | null => {
  const v = import.meta.env["VITE_YARD_RUNLOG"] as string | undefined;
  const at = v === undefined ? "runlog" : v;
  return at === "" || at === "off" ? null : new URL(at, document.baseURI).toString();
})();
const runlog = game.opensOn !== undefined || (hooks && !params.has("record"))
  ? null
  : new RunLogBox({
      ns: game.ns,
      storage,
      url: runlogUrl,
      transport: browserTransport,
      commit: null,
      now: () => Date.now(),
      randomId: () => crypto.randomUUID(),
      enabled: readSettings(storage, game.ns).record,
    });
const store: Store<GameShape> = new Store<GameShape>({
  game,
  clock,
  storage,
  strict: import.meta.env.DEV,
  // A page under test hooks takes its runs' seed from `&seed=N`, so a whole-game test names the run it plays.
  randomSeed: () => (seeded ?? crypto.getRandomValues(new Uint32Array(1))[0]!),
  replayer: createReplayer,
  runlog,
  // The variant the page plays (BUILD.md V1; BRIEF 5.11): `?variant=` in the address; a name the game lacks is ignored.
  variant: params.get("variant"),
  onVariant: (name) => {
    const url = new URL(location.href);
    url.searchParams.set("variant", name);
    history.replaceState(history.state, "", url);
  },
  onStart: (name) => {
    const url = new URL(location.href);
    if (name === null) url.searchParams.delete("start");
    else url.searchParams.set("start", name);
    history.replaceState(history.state, "", url);
  },
  clientInfo: (): ClientInfo => {
    const coarse = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
    return { speed: store.getSnapshot().shell.settings.speed, input: coarse ? "touch" : "mouse", width: innerWidth, height: innerHeight, dpr: devicePixelRatio };
  },
  skinFromAddress: params.get("skin"),
  // One tuning on screen unless the game's manifest says it is still in tuning (vite.config.ts from `inTuning`).
  inTuning: import.meta.env["VITE_YARD_IN_TUNING"] === true,
  planned: import.meta.env["VITE_YARD_PLANNED"] === true,
  commit: null,
  by: new URL(mine.script).pathname.split("/").at(-1)!,
  // A run a test or a check plays through the hooks is nobody's: it counts in no row of wins (session/past.ts).
  uncounted: hooks,
  letGo: drags.letGo,
  undone: (draw, turn) => {
    const ms = clock.frozen() ? null : (turn ? turnBackMs : undoneMs)(game.handMoves, store.getSnapshot().shell.settings);
    if (ms === null) draw();
    else if (turn) store.fx.handTurns(() => flushSync(draw), ms);
    else sendHome(() => flushSync(draw), ms);
  },
  ...(newest === null ? {} : { newest: newest.begin }),
});
const named = buildRead.then((there) => {
  // A page the browser had kept may stand beside a newer build's file.
  mine.commit = there === null || isOther(there, mine) ? null : there.commit;
  if (runlog !== null) runlog.commit = mine.commit;
  store.nameCommit(mine.commit);
});
installSkin(store.skin);
// Before the app reads the store, so what is measured as it is drawn anew is measured at the size it has.
const sizeWords = () => showText(store.getSnapshot().shell.settings.text);
sizeWords();
const sayHeard = () => sayMuted(store.getSnapshot().shell.settings.sound);
sayHeard();
store.subscribe(sayHeard);
// What was pressed stays in sight, where the rows over it have grown.
store.subscribe(() => void (sizeWords() && requestAnimationFrame(() => document.activeElement?.scrollIntoView({ block: "nearest" }))));
keepStills(leftStills());
leftPictures().here.forEach(hasLanded);
document.title = game.words.title;
trackWikiLinks(document);
everyPicture(document);
escapeLeavesScreen();
if (runlog !== null) {
  // Hidden (a tab switched, the page closed): what is settled goes now, by beacon. Online again: the queue goes.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") store.pageHidden();
  });
  addEventListener("pagehide", () => store.pageHidden());
  addEventListener("online", () => void runlog.flush());
  void runlog.flush();
}
// The run through the page's life (session/lifecycle.ts): a page brought back follows a slot another tab moved, a tab
// the browser discarded comes back into its run, and a phone's browser is asked once to keep the site's storage.
keepRun(store, {
  win: window,
  doc: document,
  storage,
  ns: game.ns,
  persist: (navigator.storage as StorageManager | undefined) ?? null,
  coarse: typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches,
});

// One of the game's starts by the page's address (`?start=<name>`): the page opens on it, and on the title for a name the game has none by.
// A trial (`opensOn`) opens on its start until a real run is kept there; then the page opens on the title, which goes on with it.
const start = params.get("start") ?? (store.getSnapshot().shell.save.kind === "none" ? game.opensOn : undefined) ?? null;
if (start !== null) store.openStart(start);

// Every face loaded before the first layout (FontSet.load): a layout measured on a fallback face moved chips. A test's
// `ready()` waits for the commit too, so a run it records names it.
const faces = store.skin.fonts.load(withPageFaces(document.fonts));
// A player's page goes on without one that does not come: its words stand in another face, and are fitted again when it is there.
const ready = hooks ? faces : Promise.race([faces, new Promise<void>((on) => setTimeout(on, FACES_MS))]);
// Before the sound, which follows the page as the turn draws it.
const atOnce = installTurns(store, clock);
// The game's sound, when its client gives a table the shell plays (audio/install.ts): nothing sounds before a press.
let ours = false;
const audio = installAudio(store, browserWorld(leftContext), windowPresses, pageShown, pageTouched(() => ours));
// What the title is drawn without, nearest first (app/later.ts); the wiki file comes after it, so a click on a thing
// opens its page (LN496; ui/Tip.tsx). A page under test is ready once it has the parts.
// Regression (2026-12-21): the file was asked for when an explanation was first held, so until then a click on a foe, a
// card or a trophy opened nothing: only the terms' pages are known without it.
const stageFirst = stagePart(game.stage);
const wikis: readonly Later<unknown>[] = game.wiki?.frame === undefined ? [PANEL] : wikiParts(game);
const rest = game.views.part ?? null;
if (hooks) installHooks(store, clock, () => Promise.all([ready, named, stageFirst?.want(), rest?.want(), ...wikis.map((p) => p.want())]).then(() => undefined), audio);

/** He has gone on to the run itself, from the title and from the story it opens with: their pictures are waited for no more, and the stage is what he waits for now. */
const goneOn = new Promise<void>((on) => {
  const look = () => {
    const { screen, intro } = store.getSnapshot().shell;
    if (screen !== "game" || intro) return;
    stop();
    on();
  };
  const stop = store.subscribe(look);
  look();
});

if (newest !== null) {
  let at = "";
  const look = () => {
    if (["title", "newRun", "ending"].includes(at) && document.visibilityState === "visible") void newest.look();
  };
  const turned = () => {
    const page = standing(game.views, store.getSnapshot()).page.split(":")[0]!;
    if (page === at) return;
    at = page;
    look();
  };
  store.subscribe(turned);
  turned();
  document.addEventListener("visibilitychange", look);
  addEventListener("focus", look);
  addEventListener("pageshow", look);
}
const root = document.getElementById("root");
if (root === null) throw new Error("no #root");
watchHand(root, {
  moves: () => (clock.frozen() || document.visibilityState === "hidden" ? null : movesOf(game.handMoves, store.getSnapshot().shell.settings)),
  away: (uid) => [drags.get()?.uid, drags.getBack()?.uid].map(String).includes(uid) || store.fx.flying(Number(uid)),
});
watchNumbers(root, {
  counts: () => (clock.frozen() || document.visibilityState === "hidden" ? null : countsOf(game.counts, store.getSnapshot().shell.settings, { replay: store.replayer.progress(), sinceStep: clock.now() - store.changedAt, tooSlow: tooSlowFor })),
});
tapEach(() => tips.holdOnly());
keepClicks();
keepPresses(store);
watchPressed(() => store.atWork());
watchRefused({
  moves: () => !clock.frozen() && levelOf(store.getSnapshot().shell.settings.motion) !== "off",
  // A finger's tap that has opened the thing's own words has said it there.
  say: (why, at, finger) =>
    void setTimeout(() => {
      const p = designPoint(at.x, at.y);
      if (!finger || tips.get()?.pinned !== true) refusals.say(why, { x: p.x, y: p.y - (finger ? OVER_FINGER : 0) });
    }, 0),
});
// A run the page before this one left it to begin is this build's, and its record says so.
const next = () => nextRun(tab, game.ns, Date.now());
// The page before it stopped, and he pressed to go on (app/stopped.tsx).
const back = takeBack(tab, game.ns, Date.now());
/** Opens the run where it was saved; one that will not open leaves the title, which says what it offers. */
const goOn = (): boolean => {
  try {
    return store.continueRun();
  } catch (error) {
    console.error(error);
    return false;
  }
};
const load = (into: "run" | "title"): void => {
  if (into === "run") leaveBack(tab, game.ns, Date.now());
  location.reload();
};
/** What a check that listens for a page's errors hears, though the page now says so itself. */
const report = typeof reportError === "function" ? reportError : (error: unknown) => console.error(error);
/** Where he was in the opening story as the script came, or null. */
let told: StoryLeft | null = null;
/** Draws the app under the page that stood before the script, in one draw, and does what he pressed there. */
const takeOver = (page: HTMLElement): void => {
  for (const img of [...page.querySelectorAll("img"), ...leftPictures().coming]) drawnEarly(img);
  const left = takeEarly(root, page);
  // The speaker was pressed while the script was read.
  const { sound } = readSettings(storage, game.ns);
  if (sound !== store.getSnapshot().shell.settings.sound) store.send({ kind: "settings", patch: { sound } });
  const run = next();
  dropNext(tab, game.ns);
  if (run !== null) store.newRun(run.difficulty, { variant: run.variant, intro: !run.again });
  const inRun = run !== null || (back && goOn());
  if (told?.goes === true) store.closeIntro();
  // The second of two quick presses, made as the script took the page over, is no press on what the first brought. That has
  // stood there since: a press on it now is one.
  else if (told?.turned != null) {
    const { by, drawn } = told.turned;
    swallowAgain(by, window, (then) => then(drawn));
  }
  // React listens for every event there is. Each round of an endless animation would wake the page for one that nobody hears.
  const listen = root.addEventListener.bind(root) as (type: string, ...rest: unknown[]) => void;
  root.addEventListener = ((type: string, ...rest: unknown[]) => (type === "animationiteration" ? undefined : listen(type, ...rest))) as typeof root.addEventListener;
  store.passing = beginsRun(left.presses);
  flushSync(() =>
    createRoot(root, { onCaughtError: (error, { errorBoundary }) => (errorBoundary instanceof Stopped ? report(error) : console.error(error)) }).render(
      <Stopped back={back} saved={() => storage !== null && storage.getItem(storageKey(game.ns, KEY.save)) !== null} load={load} now={() => performance.now()}>
        <StoreContext.Provider value={store}>
          <PartsContext.Provider value={{ Stage, load: loadFigures }}>
            <App />
          </PartsContext.Provider>
        </StoreContext.Provider>
      </Stopped>,
    ),
  );
  // Each on the page the one before brought: a turn would have left the old one standing, and the next press found nothing.
  if (!inRun) doLeft(root, left, (press) => atOnce(() => flushSync(press)), focusQuietly);
  ours = true;
  store.stay((then) => void requestAnimationFrame(then));
};
/** He is in the opening story already (app/early-story.ts): his run has begun, and its story is open on the page he is on. */
const toldSoFar = (story: StoryLeft): void => {
  store.newRun(story.hard ? "hard" : "regular");
  store.openIntro(story.at, true);
  told = story;
};
/** What the story's pictures are drawn with, where one of them is drawn in code and that part of the script is not here. */
const storyDrawings = (): Promise<unknown> | null => {
  const { art, words } = game, { part } = art;
  return part === undefined || part.now().it !== null || part.now().lost || !introScreens(words.intro!).some(({ picture }) => picture !== null && filesOf(art, picture).length === 0) ? null : part.want();
};
const taken = Promise.all([ready, next() === null ? null : named]).then(() => giveOver(root, atOnce.first, () => next() !== null || back, takeOver, toldSoFar, storyDrawings));
// While the title is only gone through the run it begins has yet to ask for its own, and so has a page that is yet to be drawn.
const still = () => quiet(() => (store.passing || store.waits || store.turning === "goes" ? ["the page he asked for"] : awaited()));
// Before the stage the pictures of the story he is about to see: he comes to them first. Regression (the owner's line,
// 2026-12-24): 250 KB of stage were asked for as the script stood, beside the story's first picture, and it came three
// seconds later than it could.
const clear = taken.then(() => Promise.race([still().then(() => ahead.first(() => storyAhead(store))), goneOn]));
holdUntil(clear);
// Before the pictures of the pages after it their small copies, which stand in for each until it is here.
keepSmall(game.art.small, clear);
void taken.then(() => {
  if (game.wiki?.frame !== undefined) followAddress((place) => wiki.open(place));
  const pages = (soon: boolean): void => {
    wantPages();
    if (soon) game.wiki?.near?.();
  };
  void fetchBehind({ stage: stageFirst, rest, wiki: wikis, pages, clear, begun: goneOn, onTitle: () => store.getSnapshot().shell.screen !== "game", still })
    .then(still)
    .then(() => ahead.between())
    .then(() => tellOfManifest());
  // The rules at once as a pointer comes to a control that opens them.
  const toRules = (e: Event): void => {
    if (!(e.target instanceof Element) || e.target.closest('[data-control="rules"]') === null) return;
    for (const p of wikis) void p.want();
    pages(true);
  };
  for (const kind of ["pointerover", "focusin"]) addEventListener(kind, toRules, { passive: true });
});

// The game's own page (play/) in the shell: a window of its own, over everything, in which play/grid/shadow/page.js runs
// as it runs alone. It has its own window because it was made for one: its keys, its sizes and its styles stay in it.
// The title lies over the same window (title.tsx). There the page shows the first page, both ships as a match begins, and
// from the press on Hard it goes on with the same ship (play/grid/board/title.js). Until it can, the picture of it stands
// there (title.webp), in the page itself before any script has come. Whoever goes back to the title leaves the window, and
// behind the picture a new one opens. What the page asks of the run it asks `host` below; the run itself is the session's
// (engine.ts).

import { useEffect, useRef, useState } from "react";
import type { Store } from "../../../packages/shell/src/app/store.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ActionKey, ViewProps } from "../../../packages/shell/src/game.ts";
import { useOwnUndo } from "../../../packages/shell/src/ui/UndoButton.tsx";
import type { Run } from "../play/run/road.mjs";
import { HIS } from "../play/run/undo.mjs";
import { fileName, saveFile } from "../../../packages/shell/src/kept/file.ts";
import { textOfRun } from "../../../packages/shell/src/kept/shelf.ts";
import { tellKept } from "../../../packages/shell/src/kept/telling.ts";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { plate } from "../play/grid/pieces/plate.js";
import type { Shape } from "./engine.ts";
import { savedRun } from "./saved.ts";
import { Title } from "./title.tsx";
import picture from "./title.webp?inline";
import { MENU, pageNow, setPage, tunedOf } from "./window.ts";
import type { Host, PageWindow } from "./window.ts";

/** What the shell lays over the page. */
const OVER = '[data-region="drawer-menu"],[data-region="wiki"],[data-region="page-rules"]';
const CSS = `
body[data-page-kind="ending"] [data-region="page-rules"]{display:none}
.sa-picture{background:var(--game-night) 50% 30%/cover no-repeat;transition:opacity .35s linear,visibility 0s .35s}
.sa-picture.sa-gone{opacity:0;visibility:hidden}
.sa-comes{position:absolute;left:0;bottom:0;height:3px;width:100%;background:var(--game-pale);transform-origin:0 0;animation:sa-comes 6s .4s cubic-bezier(.1,.6,.3,1) both}
@keyframes sa-comes{from{transform:scaleX(0)}to{transform:scaleX(.95)}}
/* What the shell lays over the game is of the same steel and has the same letters as the game's own pages (play/grid/board/table.css): the drawer, the rules, the two ways in the title's corner. */
:is(${OVER}) :is(h1,h2,h3,button,.display){text-transform:none;letter-spacing:normal;font-weight:700}
:is(${OVER}) button:not(.wiki-row){border:1px solid;color:var(--game-white);--plate:var(--game-sea);--lit:var(--game-line);--seam:var(--game-line);--cut:7px}
${plate(`:is(${OVER}) button:not(.wiki-row)`)}
/* Pointed at, its edge catches light, from above. (The list of 23 December, 8: "Within 80 ms the edge catches light, with a soft tick.") */
@media (hover:hover){:is(.sa-title,${OVER}) button:hover:not(:disabled){outline:none;--lit:#fff;--plate:#33405a}:is(.sa-title .sa-on,.sa-title [data-lit],${OVER.split(",").map((o) => `${o} [data-selected="true"]`).join(",")}):hover:not(:disabled){--plate:#fff}}
:is(${OVER}) button:active:not(:disabled){translate:0 1px;filter:brightness(1.25)}
:is(${OVER}) button[data-selected="true"]{--plate:var(--game-first);--lit:#fff;--seam:var(--game-pale);color:var(--game-dark);outline:none}
:is(${OVER}) :is(h2,button:not(.wiki-row,.sa-menu *)){text-transform:lowercase}
:is(${OVER}) :is(h2,button:not(.wiki-row,.sa-menu *))::first-letter{text-transform:uppercase}
[data-region="wiki"] .kw{font-variant:normal;text-transform:none;letter-spacing:normal;font-weight:700}
[data-region="wiki"] input{background:var(--game-night);color:var(--game-white);border:1px solid var(--game-line)!important;border-radius:6px}
[data-region="wiki"]>[role="dialog"]{border-left:1px solid var(--game-line)!important}
${plate('[data-region="drawer-menu"][data-region]')}
[data-region="drawer-menu"]{border-left:1px solid transparent!important;--plate:var(--game-deep);--lit:var(--game-pale);--seam:transparent;--cut:24px}
[data-region="drawer-menu"],[data-region="wiki"]>[role="dialog"]{animation:sa-in .16s ease-out}
@keyframes sa-in{from{translate:28px 0;opacity:0}}
@media (prefers-reduced-motion:reduce){[data-region="drawer-menu"],[data-region="wiki"]>[role="dialog"]{animation:none}}
`;

type Box = ViewProps<Shape>["box"];
/** `inset: 0` of the window, inside the shell's scaled box: as many pixels of its own as the window has. */
const whole = (box: Box) => ({ position: "absolute", left: -box.offset.x / box.scale, top: -box.offset.y / box.scale, width: "100vw", height: "100dvh", border: 0, transform: `scale(${1 / box.scale})`, transformOrigin: "0 0" }) as const;
/** The same place for what only fills it, in the box's own measure: the page before the script is drawn without knowing the scale. */
const filled = ({ bleed }: Box) => ({ position: "absolute", left: -(bleed?.left ?? 0), right: -(bleed?.right ?? 0), top: -(bleed?.top ?? 0), bottom: -(bleed?.bottom ?? 0) }) as const;

/** The title and all of a run: one view for every page of the shell, so that the window it holds stays when a run begins. */
export function Game(props: ViewProps<Shape>) {
  const { box } = props;
  const store = useStore() as unknown as Store<Shape>;
  const snap = useSnap();
  const front = snap.shell.screen !== "game";
  // Every page of a run has its own, in the window (play/grid/board/road.js, table.js).
  useOwnUndo();
  /** How often the title was come to: a window for each. None before the title has been drawn once. */
  const [visit, setVisit] = useState(0);
  const [stands, setStands] = useState(false);
  /** This browser gave the page no 3D to draw in: the title says so, and has no way to begin (title.tsx). */
  const [flat, setFlat] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  /** The run the page has been given last. */
  const seen = useRef<Run | null>(null);
  /** Somebody has pressed something, and the page was not there yet to hear it. */
  const early = useRef(false);
  /** The page is asking for a step or an undo of its own just now. */
  const own = useRef(false);

  useEffect(() => {
    if (!front) {
      setVisit((n) => Math.max(1, n)); // opened by its address on one boss there was no title before it
      // The press is answered first: the name and the buttons go. What the page does then takes longer than a picture.
      let goes = requestAnimationFrame(() => (goes = window.setTimeout(() => pageNow()?.goesOn?.())));
      return () => (cancelAnimationFrame(goes), clearTimeout(goes));
    }
    setStands(false);
    let drawn = requestAnimationFrame(() => (drawn = requestAnimationFrame(() => setVisit((n) => n + 1))));
    return () => cancelAnimationFrame(drawn);
  }, [front]);

  useEffect(() => {
    if (visit === 0) return;
    const at = frame.current!;
    const win = at.contentWindow as PageWindow;
    const doc = at.contentDocument!;
    const now = (): Run => (seen.current = store.obs()!);
    /** What the page itself asks for is drawn by the page: the shell may draw what an undo leaves before `send` is back. */
    const sent = (action: Parameters<typeof store.send>[0]): string | null => {
      own.current = true;
      try {
        return store.send(action);
      } finally {
        own.current = false;
      }
    };
    /** The run that found no room, and why. */
    let refused: { readonly of: string; readonly why: "full" | "shut" } | null = null;
    /** The page has drawn. */
    let drawn = false;
    // The same as `<KeepRun />` of the shell (packages/shell/src/kept/Keep.tsx), for a last page that is drawn in the window.
    const kept: Host["kept"] = () => {
      const run = store.endedRun()?.run;
      if (run === undefined) return null;
      if (store.shelf.runs().some((r) => r.runId === run.runId && r.endedAt === run.endedAt)) return "open";
      return refused?.of === run.runId ? refused.why : "keep";
    };
    const host: Host = {
      run: now,
      step(key) {
        const why = sent({ kind: "act", key: key as ActionKey });
        if (why !== null) console.error(`The run did not take ${key}: ${why}`);
        return why === null ? now() : null;
      },
      undo() {
        const back = sent({ kind: "undo" }) === null;
        now();
        return back;
      },
      takes() {
        const name = store.getSnapshot().shell.undoDepth > 0 ? store.undoName() : null;
        return name === HIS ? null : name;
      },
      // After one that was opened by itself the same one again, and never a run: that would take the place of the saved one.
      again: () => void store.send(host.trial() ? { kind: "start", name: new URLSearchParams(location.search).get("start") ?? "" } : { kind: "newRun", difficulty: now().hard, variant: null, again: true }),
      menu: () => void store.send({ kind: "drawer", open: MENU }),
      wiki: () => openWiki(),
      loud: () => store.getSnapshot().shell.settings.sound,
      sound: (on) => void store.send({ kind: "settings", patch: { sound: on } }),
      tuned: () => tunedOf(store.getSnapshot().shell.settings),
      saved: () => (store.getSnapshot().shell.save.kind === "ok" ? savedRun(store.game) : null),
      front: () => store.getSnapshot().shell.screen !== "game",
      trial: () => store.getSnapshot().shell.mode === "fixture",
      tutorial: () => store.inTutorial() !== null,
      taught: () => void store.leaveTutorial(),
      kept,
      keeps() {
        const { run, lines } = store.endedRun()!;
        const now = kept();
        if (now === "open") return store.openKept(run.runId);
        if (now !== "keep") return saveFile(fileName(store.game.id, run), textOfRun(lines));
        const is = store.shelf.keep(lines);
        if (is === "kept") void tellKept(store as never, run.runId, run.endedAt, store.getSnapshot().obs);
        else refused = { of: run.runId, why: is };
      },
      stands() {
        drawn = true;
        setStands(true);
      },
    };
    let gone = false;
    void import("./page.ts").then(({ HTML, pageUrl, steelUrl }) => {
      if (gone) return;
      doc.open();
      doc.write(HTML);
      doc.close();
      win.host = { ...host, steel: steelUrl };
      // Everything here is drawn in 3D. In a browser that gives none the page stops at its first line, and no press on the title led anywhere (2026-12-26).
      win.addEventListener("error", () => {
        if (drawn || document.createElement("canvas").getContext("webgl2") !== null) return;
        setFlat(true);
        if (!host.front()) store.send({ kind: "title" });
      });
      const bring = (url: URL): void => {
        const script = doc.createElement("script");
        script.src = url.href;
        // Whoever pressed before its script was there is heard as well: that press does not come again.
        script.addEventListener("load", () => {
          if (early.current || navigator.userActivation?.hasBeenActive) pageNow()?.wakes();
        });
        // The game's files may lie at another address than the page. Where that one does not give it, it comes from beside the page.
        if (url.origin !== location.origin) {
          script.crossOrigin = "anonymous";
          script.addEventListener("error", () => bring(new URL(`./assets/${url.pathname.split("/").pop()}`, document.baseURI)));
        }
        doc.body.append(script);
      };
      bring(new URL(pageUrl, document.baseURI));
      setPage(win);
    });
    return () => {
      gone = true;
      seen.current = null;
      setPage(null);
    };
  }, [store, visit]);

  // Another run has begun, or something outside the page has moved this one. `back`: it was taken back, and what stands now
  // is shown without the way there.
  useEffect(() => {
    if (front || own.current || seen.current === null || store.obs() === null || store.obs() === seen.current) return;
    if (snap.shell.back === true) pageNow()?.road?.shows();
    else pageNow()?.road?.back();
  }, [store, front, snap.shell.revision, snap.shell.session, snap.obs]);

  const { settings } = snap.shell;
  useEffect(() => pageNow()?.hear(settings.sound), [settings.sound]);
  useEffect(() => pageNow()?.tune(tunedOf(settings)), [settings]);
  // Every press beside the page is heard as one in it (play/grid/board/table.js).
  useEffect(() => {
    const heard = (e: MouseEvent): void => {
      if (pageNow() === null) early.current = true;
      if ((e.target as Element).closest?.("button, a, input")) pageNow()?.pressed();
      else pageNow()?.wakes();
    };
    let last: Element | null = null;
    const pointed = (e: PointerEvent): void => {
      const at = e.pointerType === "mouse" ? ((e.target as Element).closest?.("button:enabled") ?? null) : null;
      if (at !== null && at !== last) pageNow()?.pointed();
      last = at;
    };
    document.addEventListener("click", heard);
    document.addEventListener("pointerover", pointed);
    return () => (document.removeEventListener("click", heard), document.removeEventListener("pointerover", pointed));
  }, []);
  // The keys go to the page once it stands, when nothing lies over it. Until then they are the shell's: Escape leads back out of the tutorial.
  const { drawer } = snap.shell;
  useEffect(() => {
    if (stands && drawer === null && !front) frame.current?.contentWindow?.focus();
  }, [drawer, front, stands]);

  return (
    <>
      <style>{CSS}</style>
      {visit > 0 && <iframe key={visit} ref={frame} title={store.game.words.title} data-region={front ? undefined : "play"} aria-hidden={front} tabIndex={front ? -1 : undefined} style={whole(box)} />}
      {/* The run's page says that it is bare until the window has drawn: the title stays, and the button pressed on it fills (docs/yard/shell/turns.md, "A page comes whole"). */}
      <div className={`sa-picture${stands ? " sa-gone" : ""}`} aria-hidden="true" data-loading-page={front || stands ? undefined : "bare"} style={{ ...filled(box), backgroundImage: `url("${picture}")` }}>{!front && <i className="sa-comes" />}</div>
      {front && <Title {...props} flat={flat} />}
    </>
  );
}

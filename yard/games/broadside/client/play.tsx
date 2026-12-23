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
import type { Run } from "../play/run/road.mjs";
import type { Shape } from "./engine.ts";
import { Title } from "./title.tsx";
import picture from "./title.webp?inline";
import { MENU, setPage } from "./window.ts";
import type { Host, PageWindow } from "./window.ts";
import { pageNow } from "./window.ts";

const CSS = `
body[data-page-kind="ending"] [data-region="page-rules"]{display:none}
.sa-picture{background:var(--game-night) 50% 30%/cover no-repeat;transition:opacity .35s linear,visibility 0s .35s}
.sa-picture.sa-gone{opacity:0;visibility:hidden}
.sa-comes{position:absolute;left:0;bottom:0;height:3px;width:100%;background:var(--game-pale);transform-origin:0 0;animation:sa-comes 6s .4s cubic-bezier(.1,.6,.3,1) both}
@keyframes sa-comes{from{transform:scaleX(0)}to{transform:scaleX(.95)}}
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
  /** How often the title was come to: a window for each. None before the title has been drawn once. */
  const [visit, setVisit] = useState(0);
  const [stands, setStands] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  /** The run the page has been given last. */
  const seen = useRef<Run | null>(null);

  useEffect(() => {
    if (!front) return pageNow()?.goesOn?.();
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
    const host: Host = {
      run: now,
      step(key) {
        const why = store.send({ kind: "act", key: key as ActionKey });
        if (why !== null) console.error(`The run did not take ${key}: ${why}`);
        return why === null ? now() : null;
      },
      undo() {
        const back = store.send({ kind: "undo" }) === null;
        now();
        return back;
      },
      again: () => void store.send({ kind: "newRun", difficulty: now().hard, variant: null, again: true }),
      menu: () => void store.send({ kind: "drawer", open: MENU }),
      loud: () => store.getSnapshot().shell.settings.sound,
      sound: (on) => void store.send({ kind: "settings", patch: { sound: on } }),
      front: () => store.getSnapshot().shell.screen !== "game",
      stands: () => setStands(true),
    };
    let gone = false;
    void import("./page.ts").then(({ HTML, pageUrl }) => {
      if (gone) return;
      doc.open();
      doc.write(HTML);
      doc.close();
      win.host = host;
      const script = doc.createElement("script");
      script.src = pageUrl;
      doc.body.append(script);
      setPage(win);
    });
    return () => {
      gone = true;
      seen.current = null;
      setPage(null);
    };
  }, [store, visit]);

  // Another run has begun, or something outside the page has moved this one.
  useEffect(() => {
    if (!front && seen.current !== null && store.obs() !== null && store.obs() !== seen.current) pageNow()?.road?.back();
  }, [store, front, snap.shell.revision, snap.shell.session, snap.obs]);

  const { sound } = snap.shell.settings;
  useEffect(() => pageNow()?.hear(sound), [sound]);
  // The keys go to the page when nothing lies over it.
  const { drawer } = snap.shell;
  useEffect(() => {
    if (drawer === null && !front) frame.current?.contentWindow?.focus();
  }, [drawer, front, stands]);

  return (
    <>
      <style>{CSS}</style>
      {visit > 0 && <iframe key={visit} ref={frame} title={store.game.words.title} data-region={front ? undefined : "play"} aria-hidden={front} tabIndex={front ? -1 : undefined} style={whole(box)} />}
      <div className={`sa-picture${stands ? " sa-gone" : ""}`} aria-hidden="true" style={{ ...filled(box), backgroundImage: `url("${picture}")` }}>{!front && <i className="sa-comes" />}</div>
      {front && <Title {...props} />}
    </>
  );
}

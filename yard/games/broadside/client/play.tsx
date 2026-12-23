// The game's own page (play/) in the shell: a window of its own, over everything, in which play/grid/shadow/page.js runs
// as it runs alone. It has its own window because it was made for one: its keys, its sizes and its styles stay in it,
// and it goes whole when the player goes back to the title. What it asks of the run it asks `host` below; the run itself
// is the session's (engine.ts).

import { useEffect, useRef } from "react";
import type { Store } from "../../../packages/shell/src/app/store.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ActionKey, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Run } from "../play/run/road.mjs";
import type { Shape } from "./engine.ts";

/** What the page may ask of whoever holds the run (play/grid/board/road.js, `table.host`). */
export type Host = {
  /** The run as it is held now. */
  run(): Run;
  /** One key played, once: the run after it, or null where it was refused. */
  step(key: string): Run | null;
  undo(): boolean;
  /** The next run, as hard as this one. */
  again(): void;
  menu(): void;
  /** Whether sound is on; and the page's own key for it. */
  loud(): boolean;
  sound(on: boolean): void;
};

/** What the shell asks of the page. */
type Table = { readonly road: { back(): boolean } | null; hear(on: boolean): void; how(): void; lesson: (() => void) | null };
type PageWindow = Window & { host?: Host; table?: Table };

let page: PageWindow | null = null;
/** The page as it stands, for the drawer that opens over it; null on the title. */
export const pageNow = (): Table | null => page?.table ?? null;

export const MENU = "menu";

export const comes = () => import("./page.ts");
/** The page's script is large: it is fetched while the title is read, so that the first press has it. */
export const fetched = (): void =>
  void comes().then(({ pageUrl }) => {
    if (document.head.querySelector(`link[href="${pageUrl}"]`) === null) document.head.append(Object.assign(document.createElement("link"), { rel: "preload", as: "script", href: pageUrl }));
  });

/** `inset: 0` of the window, inside the shell's scaled box. */
export const whole = (box: ViewProps<Shape>["box"]) => ({ position: "absolute", left: -box.offset.x / box.scale, top: -box.offset.y / box.scale, width: "100vw", height: "100dvh", border: 0, transform: `scale(${1 / box.scale})`, transformOrigin: "0 0" }) as const;

export function Play({ box }: ViewProps<Shape>) {
  const store = useStore() as unknown as Store<Shape>;
  const snap = useSnap();
  const frame = useRef<HTMLIFrameElement>(null);
  /** The run the page has been given last. */
  const seen = useRef<Run | null>(null);

  useEffect(() => {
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
    };
    let gone = false;
    void comes().then(({ HTML, pageUrl }) => {
      if (gone) return;
      doc.open();
      doc.write(HTML);
      doc.close();
      win.host = host;
      const script = doc.createElement("script");
      script.src = pageUrl;
      script.onload = () => win.focus();
      doc.body.append(script);
      page = win;
    });
    return () => {
      gone = true;
      page = null;
    };
  }, [store]);

  // Another run has begun, or something outside the page has moved this one.
  useEffect(() => {
    if (seen.current !== null && store.obs() !== null && store.obs() !== seen.current) pageNow()?.road?.back();
  }, [store, snap.shell.revision, snap.shell.session, snap.obs]);

  const { sound } = snap.shell.settings;
  useEffect(() => pageNow()?.hear(sound), [sound]);
  // The keys go back to the page when what lay over it has gone.
  const { drawer } = snap.shell;
  useEffect(() => {
    if (drawer === null) frame.current?.contentWindow?.focus();
  }, [drawer]);

  return (
    <>
      {/* The shell stands its Rules button at the top right of a run that is over. There the page has his name and his hull, also in the look back; the menu has the rules. */}
      <style>{`body[data-page-kind="ending"] [data-region="page-rules"] { display: none; }`}</style>
      <iframe ref={frame} title={store.game.words.title} data-region="play" style={whole(box)} />
    </>
  );
}


// What of a page's coming no step's replay can hold (arrive.ts `pageWaits` holds the rest). A page opened with none before
// it, a run gone on with from the title that was left at a stop: the iris is closed over it, under the bar, until its
// picture is here, and opens on that. And a painting that lands once its page has opened without it comes up over what
// stood in for it.

import type { CSSProperties, ReactNode } from "react";
import { createElement, useContext, useEffect, useState } from "react";
import { hasCome } from "../../../packages/shell/src/art/coming.ts";
import type { View, ViewProps } from "../../../packages/shell/src/game.ts";
import { LOOKS_MS, awaits, opensOn } from "./arrive.ts";
import { GOES, paceOf } from "./going.ts";
import { nearOf } from "./near.ts";
import type { Shape } from "./shape.tsx";
import { pageObs } from "./shape.tsx";
import { Moving, moves } from "./staged.tsx";

/** The iris over a page as it comes: shut while its picture is on its way, then open. Nothing at all where the picture is here. */
function Iris({ model, box }: ViewProps<Shape>) {
  const o = pageObs(model);
  const waits = (): boolean => o !== null && awaits(opensOn(o, model.seamAt));
  const [is, set] = useState<"shut" | "opens" | "open">(() => (waits() ? "shut" : "open"));
  const ms = moves(model) ? GOES.opens * paceOf(model.shell) : 0;
  useEffect(() => {
    if (is === "open") return;
    const at = is === "opens" ? setTimeout(() => set("open"), ms) : setInterval(() => void (waits() || set(ms > 0 ? "opens" : "open")), LOOKS_MS);
    return () => clearTimeout(at);
  }, [is, o, model.seamAt]);
  if (is === "open") return null;
  const { left, right } = box.bleed ?? { left: 0, right: 0 };
  const hole = "radial-gradient(circle at 50% 45%, transparent var(--hole), black calc(var(--hole) + 1.5px))";
  return <div aria-hidden="true" data-iris={is} style={{ position: "absolute", left: -left, right: -right, top: nearOf(box).top, bottom: 0, zIndex: 40, background: "var(--game-ink-plum-deep)", ...(is === "shut" ? {} : { pointerEvents: "none", animation: `lt-hole ${ms}ms cubic-bezier(.5, 0, .75, .4) both`, WebkitMaskImage: hole, maskImage: hole }) }} />;
}

const behind = new WeakMap<View<Shape>, View<Shape>>();
/** A page with the iris over it (one view for each, so it is drawn once and not anew with every frame). */
export function behindIris(page: View<Shape>): View<Shape> {
  const had = behind.get(page);
  if (had !== undefined) return had;
  const Opens = (p: ViewProps<Shape>) => (
    <>
      {createElement(page, p)}
      <Iris {...p} />
    </>
  );
  Opens.displayName = page.displayName ?? page.name;
  behind.set(page, Opens);
  return Opens;
}

const COMES_UP = "@keyframes lt-comes-up { from { opacity: 0 } } [data-late] > img:not([data-art-coming]) { animation: lt-comes-up .4s ease-out }";

/** The `<img>` of a painting (`url`) that fills its place, over what stands in for it (`under`, an address) if it was not here as the page opened, so that it comes up over that; where nothing moves it is there at once. */
export function Late(props: { readonly url: string | null; readonly under: () => string | null; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const moving = useContext(Moving);
  const [late] = useState(() => props.url !== null && !hasCome(props.url));
  const style: CSSProperties = { position: "absolute", inset: 0, ...props.style };
  const under = late ? props.under() : null;
  if (!late || !moving) return <span style={style}>{props.children}</span>;
  return (
    <span data-late="" style={{ ...style, ...(under === null ? {} : { backgroundImage: `url("${under}")`, backgroundSize: "100% 100%" }) }}>
      <style>{COMES_UP}</style>
      {props.children}
    </span>
  );
}

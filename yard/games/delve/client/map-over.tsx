// The act's map over any page of a run (2026-12-24, as asked: "You should always have a map button that you can pull up because
// sometimes when you're taking a card, you have to decide on the map."): the same rock and the same signs as on the map's own
// page (hillmap.tsx, phone/map.tsx), the ways on lit, and nothing on it taken. On a desk it comes out of the rock at the
// page's right edge and lies beside what the page offers; on a phone it takes the page. The corner's stone, M, Escape and a
// press beside it put it away, and the page stands under it as it was.

import type { CSSProperties, KeyboardEvent } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { CLOSE_TIP } from "../../../packages/shell/src/ui/Drawer.tsx";
import { closes } from "../../../packages/shell/src/ui/click.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { frameCell, usePixels } from "./card.tsx";
import { Stones } from "./frame/corner.tsx";
import { Depth } from "./frame/frame.tsx";
import { STONE, WALL, overBelt } from "./frame/room.ts";
import { layerOf, waysAhead } from "./grid.tsx";
import type { Rock } from "./hillmap.tsx";
import { HillPicture, deskPlaces, phonePlaces } from "./hillmap.tsx";
import { KingSign } from "./king-sign.tsx";
import { usePace } from "./lively.ts";
import { PhoneMap, acrossCentres } from "./phone/map.tsx";
import type { DelveObs, Model, Shape } from "./shape.tsx";
import { DRAWER } from "./shape.tsx";
import { INK } from "./skin.tsx";
import { RunHead, pageObs } from "./views.tsx";

/** How much of a desk's page it takes across: what a won fight's three cards leave free beside them at 1728 by 934, and never less than its signs need. */
const WIDE = { share: 0.19, least: 240, most: 320 } as const;
/** The room over the map for the act's name, and under it, in px; how far its columns' own margins stand out past its sides. */
const ROUND = { head: 52, foot: 10, out: 34, side: 12 } as const;

type Box = ViewProps<Shape>["box"];

/** The page a map opens over, with the map's signs; on a run's first page, those of the map its first day will make. */
const under = (m: Model): DelveObs | null => {
  const o = pageObs(m);
  return o?.ahead === undefined ? o : { ...o, ...o.ahead };
};

/** What the map over a page is drawn from, and whether a stop's pay has room under its sign; null where there is no map to draw. */
export function mapOver(m: Model, box: { readonly size: Size; readonly form?: Box["form"] | undefined }): { readonly rock: Rock; readonly tags: boolean } | null {
  const o = under(m), map = o?.ahead?.map ?? layerOf(m).map;
  if (o === null || map === undefined) return null;
  const phone = box.form === "phone", over = overBelt(box.size, phone ? "phone" : "desk");
  const room: Size = { w: phone ? over.w : Math.round(Math.max(WIDE.least, Math.min(WIDE.most, over.w * WIDE.share))), h: over.h };
  const at = { y: ROUND.head, h: room.h - ROUND.head - ROUND.foot }, rock = { over: true, map, open: waysAhead(map), act: o.inner.run.act, dug: o.dug ?? [], heads: o.heads, room } as const;
  if (!phone) return { rock: { ...rock, places: deskPlaces(map, { x: -ROUND.out, w: room.w + 2 * ROUND.out, ...at }), form: "desk" }, tags: true };
  const across = { x: ROUND.side, w: room.w - STONE.phone.w - 2 * ROUND.side, ...at }, centres = acrossCentres(map, across);
  return { rock: { ...rock, places: phonePlaces(map, across, centres, null), form: "phone" }, tags: centres.under };
}

/** Beside the map the page stands as it was: the shell pales the buttons of a page that takes no press now (theme/css.ts). */
const BESIDE_CSS = "\n[inert] button:not(:disabled):not(:has([data-card])) { opacity: 1; }";

/** What a won fight holds out to her. */
const HELD_OUT = '[data-region="reward"] :is([data-zone="reward"] [data-card-uid], [data-region="options"] > *)';

export function MapOver({ box, model }: ViewProps<Shape>) {
  const store = useStore(), phone = box.form === "phone", ref = useRef<HTMLDivElement>(null), pace = usePace(), px = usePixels(), tip = useTip(CLOSE_TIP);
  const close = closes(() => store.openDrawer(null)), shut = () => store.openDrawer(null), o = under(model), drawn = mapOver(model, box);
  useEffect(() => ref.current?.focus(), []);
  const { w: W, h: H } = box.size, room = drawn?.rock.room ?? { w: 0, h: 0 }, right = W - WALL.desk - room.w;
  // The cards she is choosing between stay in sight (as asked, 2026-12-24): where the map at the right would lie on them, in a
  // window narrow for its height, it comes in at the left, over her.
  const [atLeft, setAtLeft] = useState(false), left = phone || atLeft ? 0 : right;
  useLayoutEffect(() => {
    const page = ref.current?.getBoundingClientRect(), held = [...document.querySelectorAll(HELD_OUT)].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0);
    if (page === undefined || held.length === 0) return setAtLeft(false);
    const px = page.width / W, from = Math.min(...held.map((r) => r.left - page.left)) / px, to = Math.max(...held.map((r) => r.right - page.left)) / px;
    setAtLeft(Math.max(0, room.w - from) < Math.max(0, to - right));
  }, [W, right, room.w]);
  const keys = (e: KeyboardEvent): void => {
    if (e.key.toLowerCase() !== "m" || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    e.stopPropagation();
    shut();
  };
  const out = atLeft ? 1 : -1, edge: CSSProperties = phone ? {} : { boxShadow: `${3 * out}px 0 0 ${INK.coal}, ${14 * out}px 0 24px ${INK.coal}88` };
  const comes = atLeft ? ["0 100% 0 0", "0 -24px 0 0"] : ["0 0 0 100%", "0 0 0 -24px"];
  return (
    <div ref={ref} tabIndex={-1} role="dialog" aria-label="The map" data-region="drawer-map" onKeyDown={keys} style={{ position: "absolute", inset: 0, zIndex: "var(--z-dialog)", isolation: "isolate", outline: "none" }}>
      <div aria-hidden="true" data-drawer-beside="" onClick={close} style={{ position: "absolute", inset: 0 }} />
      {drawn !== null && o !== null && (
        <div style={{ position: "absolute", left, top: 0, width: room.w, height: room.h, ...edge, animation: pace === 0 ? undefined : `delve-map-over ${Math.round(170 * pace)}ms steps(6, end) both` }}>
          <style>{`@keyframes delve-map-over { from { clip-path: inset(${comes[0]}); } to { clip-path: inset(${comes[1]}); } }${phone ? "" : BESIDE_CSS}`}</style>
          <HillPicture {...drawn.rock} />
          <PhoneMap map={drawn.rock.map} open={{}} lit={waysAhead(drawn.rock.map)} tags={drawn.tags} places={drawn.rock.places} hero={o.inner.words?.hero ?? "Wren"} atBoss={o.atBoss} atNext={o.atNext} heads={o.heads} />
          <RunHead o={o.inner} x={room.w / 2 - (phone ? STONE.phone.w / 2 : 0)} to={room.w - (phone ? STONE.phone.w : 0)} />
        </div>
      )}
      {phone && o !== null && <Depth o={o} size={box.size} phone cell={frameCell(px, true)} to={H} fight={false} open={() => store.openDrawer(DRAWER.stats)} />}
      {o?.king !== undefined && <KingSign comes={o.king} size={box.size} {...(phone ? { phone } : {})} />}
      <Stones w={W} phone={phone} open={{ name: "map", shuts: shut }} />
      {phone && (
        <button type="button" {...tip} data-control="drawer-close" aria-label="Close" onClick={close} className="display" style={{ position: "absolute", left: 4, top: 4, width: STONE.phone.w, height: STONE.phone.h, minHeight: 0, padding: 0, background: "none", border: 0, boxShadow: "none", color: "var(--paper)", fontSize: 20, textShadow: `0 1px 0 ${INK.coal}, 0 0 4px ${INK.coal}` }}>
          ✕
        </button>
      )}
    </div>
  );
}

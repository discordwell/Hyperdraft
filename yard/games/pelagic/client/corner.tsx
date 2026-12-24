// A run's four signs: her cards, the map, the wiki and the settings, in that order at the top right of every page of a run,
// as every game of the yard has them (the owner, 2026-12-24: "You should always have a map button that you can pull up
// because sometimes when you're taking a card, you have to decide on the map"). What each of them opens it also shuts: while
// that lies over the page its sign is a cross. D is her cards and M the map, on every page.

import type { CSSProperties, ReactNode } from "react";
import { useEffect } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import type { DesignBox, Rect, Send } from "../../../packages/shell/src/game.ts";
import { RULES_TIP, SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { openWiki, wiki } from "../../../packages/shell/src/wiki/store.ts";
import { cardsArt, mapArt, seahorseArt, snailArt } from "../skin/line.ts";
import { DRAWERS, GANG_DRAWER, MAP_DRAWER } from "./drawers.ts";
import { cornerRoom } from "./frame.ts";
import { LINE_CSS, Pressed, picture } from "./line.tsx";
import { route } from "./route.ts";
import type { Model, Shape } from "./shape.tsx";
import { THING, pageObs } from "./shape.tsx";
import { saidOf } from "./stirs.ts";

/** What the map's sign does on a page: it opens the map, or the page is the map and the sign only says so; null where there is none, in a hunt opened by itself and where the run has ended. */
export type MapSign = "opens" | "here" | null;
export function mapSign(m: Pick<Model, "obs" | "shown" | "local">): MapSign {
  const { view } = route(m);
  return pageObs(m)?.run.map === undefined || view === "ending" ? null : view === "run" ? "here" : "opens";
}

/** Each sign's place, by the window alone. Without a map her cards stand in its place, so that there is no hole. */
export function cornerAt(box: Pick<DesignBox, "form" | "size">, map: boolean): { readonly deck: Rect; readonly map: Rect; readonly wiki: Rect; readonly menu: Rect } {
  const { each, gap, top, right } = cornerRoom(box.form === "phone");
  const from = (i: number): Rect => ({ x: box.size.w - right - i * (each + gap) + gap, y: top, w: each, h: each });
  return { menu: from(1), wiki: from(2), map: from(3), deck: from(map ? 4 : 3) };
}

const SAY = {
  deck: { label: DRAWERS.gang, tip: { title: "Gang page", line: "Who goes down with you and who stays home; in a fight, who is still to come.", key: "D" } },
  map: { label: DRAWERS.map, tip: { title: "The map", line: "Every stop down this slope, and the ways between them.", key: "M" } },
  here: { title: "The map", line: "You are on it: every stop down this slope, and the ways between them." },
  shut: { title: "Close", line: "Back to the page you were on." },
} as const;

/** What of the corner lies over the page now. */
export type Opened = "deck" | "map" | null;

const CSS = `
[data-region="corner"] [data-cross] { position: absolute; inset: 0; display: grid; place-items: center; font-family: var(--font-display); line-height: 1; }
`;

/** What stands on a sign that would shut what it has opened. */
const Cross = (props: { readonly size: number }) => <span aria-hidden="true" data-cross="" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: props.size, lineHeight: 1, WebkitTextStroke: "0" }}>✕</span>;

/** `open`: which of them lies over the page now. `asks`: the word the seahorse has stirred for (stirs.ts). */
export function Corner(props: { readonly box: DesignBox; readonly map: MapSign; readonly open?: Opened; readonly asks: string | null; readonly send: Send<Shape>; readonly onDeck: () => void; readonly onMap: () => void }) {
  const { box, map, open = null, send } = props;
  const store = useStore();
  const { shell } = useSnap();
  const frozen = typeof document !== "undefined" && document.documentElement.dataset["frozen"] !== undefined;
  const at = cornerAt(box, map !== null), { each } = cornerRoom(box.form === "phone"), k = each / 52;
  const here = useTip(SAY.here);
  const lies = (r: Rect): CSSProperties => ({ left: r.x, top: r.y, width: r.w, height: r.h });
  /** A picture `w` wide and `top` down, in the middle of its sign's room. */
  const drawn = (html: string, w: number, top: number): ReactNode => (
    <span data-hangs="" aria-hidden="true" style={{ position: "absolute", left: (each - w) / 2, top: top * k, width: w, scale: `${k}`, transformOrigin: "50% 0" }} dangerouslySetInnerHTML={picture(html)} />
  );
  const sign = (of: "deck" | "map", it: ReactNode, onClick: () => void): ReactNode => {
    const { label, tip } = SAY[of], shuts = open === of;
    return (
      <Pressed w={each} bubble={[each, 0]} control={shuts ? "drawer-close" : of === "deck" ? "gang" : "map"} label={shuts ? "Close" : label} tip={shuts ? { ...SAY.shut, key: tip.key } : tip} at={lies(at[of])} onClick={onClick}>
        {shuts ? <Cross size={26 * k} /> : it}
      </Pressed>
    );
  };
  return (
    <div data-region="corner" data-line={levelOf(shell.settings.motion) === "off" || frozen ? "" : "alive"} className="display" style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, zIndex: 6, pointerEvents: "none", textTransform: "none", color: "var(--paper)" }}>
      <style>{LINE_CSS}</style>
      <span data-zone="deck">{sign("deck", drawn(cardsArt, 48, 0), props.onDeck)}</span>
      {map === "here" && <span {...here} role="img" aria-label={SAY.map.label} data-map-here="" style={{ position: "absolute", pointerEvents: "auto", ...lies(at.map) }}>{drawn(mapArt, 46, 5)}</span>}
      {map === "opens" && sign("map", drawn(mapArt, 46, 5), props.onMap)}
      <Seahorse asks={props.asks} send={send} each={each} at={lies(at.wiki)}>{drawn(seahorseArt, 28, 3)}</Seahorse>
      <Pressed w={each} bubble={[each, 0]} control="settings" label="Settings" tip={SETTINGS_TIP} at={lies(at.menu)} onClick={() => store.send({ kind: "drawer", open: SETTINGS_DRAWER })}>
        {drawn(snailArt, 34, 9)}
      </Pressed>
    </div>
  );
}

/** The seahorse, who opens RULES. It has stirred for the word `asks` (stirs.ts): it is lit, says that word where it is pointed at, and opens RULES there. */
function Seahorse(props: { readonly asks: string | null; readonly send: Send<Shape>; readonly each: number; readonly at: CSSProperties; readonly children: ReactNode }) {
  const { asks, send, each } = props;
  const { terms } = useStore().game.words;
  if (terms === undefined) return null;
  const word = asks === null ? undefined : terms.terms.find((t) => t.id === asks);
  const open = (): void => {
    openWiki(word === undefined ? null : THING.term(word.id));
    if (word !== undefined) send({ kind: "local", msg: { t: "heard" } });
  };
  return (
    <Pressed w={each} {...(word === undefined ? {} : { stirs: word.id })} bubble={[each, 0]} control="rules" label="Rules" tip={word === undefined ? RULES_TIP : { title: word.name, line: saidOf(word) }} at={props.at} onClick={open}>
      {props.children}
    </Pressed>
  );
}

/** What a key opens: D her cards, M the map; null for any other. */
const opens = (e: Pick<KeyboardEvent, "key">): typeof GANG_DRAWER | typeof MAP_DRAWER | null => ({ d: GANG_DRAWER, m: MAP_DRAWER } as const)[e.key.toLowerCase()] ?? null;

/** The two keys on a page of a run. */
export function cornerKeys(e: Pick<KeyboardEvent, "key">, m: Model, send: Send<Shape>): boolean {
  const open = opens(e);
  if (open === null || (open === MAP_DRAWER && mapSign(m) !== "opens")) return false;
  send({ kind: "drawer", open });
  return true;
}

/** The same keys over a page that lies on another, which the shell gives no key but Escape: `on` says what each does there. */
export function useCornerKeys(on: { readonly deck: () => void; readonly map: () => void; readonly escape?: () => void }): void {
  useEffect(() => {
    const press = (e: KeyboardEvent): void => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || wiki.isOpen()) return;
      const open = opens(e), go = open === GANG_DRAWER ? on.deck : open === MAP_DRAWER ? on.map : e.key === "Escape" ? on.escape : undefined;
      if (go === undefined) return;
      // The page under it is itself again by the time the shell would route this press, and would open what it has just shut.
      e.preventDefault();
      e.stopImmediatePropagation();
      go();
    };
    window.addEventListener("keydown", press, true);
    return () => window.removeEventListener("keydown", press, true);
  });
}

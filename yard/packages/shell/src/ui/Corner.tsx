// The corner at the top right of every page of a run: deck, map, wiki, sound, menu, in this order (app/corner.ts has the owner's
// words, 2026-12-24). A game gives it as a view of its own (game.ts `Views.corner`), made of these signs in its own
// drawing, and leaves the five out of its bar. The shell lays that view over every page of a run: over the ground a card of
// the hand is laid on, and over an open drawer, so that the press that opened the map shuts it.

import type { ReactNode } from "react";
import { useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CornerSign } from "../app/corner.ts";
import { CORNER_CONTROL, CORNER_KEY, onTheMap } from "../app/corner.ts";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { SETTINGS_DRAWER, sendOf } from "../app/store.ts";
import type { DesignBox } from "../game.ts";
import { keptIn } from "../kept/shelf.ts";
import { PHONE } from "../theme/css.ts";
import { Z } from "../wiki/StepBack.tsx";
import { wiki } from "../wiki/store.ts";
import { closes } from "./click.ts";
import { Glyph } from "./Glyph.tsx";
import type { OwnButton } from "./RunBar.tsx";
import { OPENS_ONLY, PRESSED, RulesButton, SettingsButton } from "./RunBar.tsx";
import { SoundButton } from "./Sound.tsx";
import type { TipWords } from "./Tip.tsx";
import { useTip } from "./Tip.tsx";
import { UndoHere } from "./UndoButton.tsx";

/** What a sign of the corner that opens a drawer is told: the drawer, where the game calls it otherwise, what pointing at it says, and the game's drawing in the shell's place. */
type DrawerButton = OwnButton & { readonly opens?: string; readonly tip?: TipWords };

/**
 * A press on it is taken back by the same press, so a finger's is its own while an explanation is open (ui/Tip.tsx
 * `tapWhilePinned`). Regression (a player's look at a phone, 2026-12-24): she read what a stop of the open map is and
 * pressed the map's sign to go back to her cards, and the first press shut the words alone: the sign seemed dead.
 */
function DrawerSign(props: DrawerButton & { readonly sign: "deck" | "map"; readonly label: string; readonly words: TipWords; readonly here: boolean; readonly plain: ReactNode }) {
  const store = useStore();
  const opens = props.opens ?? props.sign;
  const snap = useSnap();
  const open = snap.shell.drawer === opens;
  const tip = useTip({ ...(props.tip ?? props.words), key: CORNER_KEY[props.sign] });
  const phone = useForm() === "phone";
  // On the map's own page, with a drawer over it, the map is what lies under it: the sign goes back to it. Regression (a
  // player's report, 2026-12-24): the deck was open over the map, the map's sign was pressed, and the deck stayed.
  const covered = props.here && snap.shell.drawer !== null;
  const pressed = (props.here && !covered) || open;
  return (
    <button
      type="button"
      {...tip}
      {...OPENS_ONLY}
      data-control={CORNER_CONTROL[props.sign]}
      aria-label={props.label}
      {...(covered ? { "aria-pressed": false, onClick: closes(() => store.openDrawer(null)) } : props.here ? { "aria-pressed": true } : { "aria-expanded": open, onClick: closes(() => store.send({ kind: "drawer", open: opens, sign: true })) })}
      className={props.className}
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 5, minWidth: PHONE.tap, minHeight: phone ? PHONE.tap : 0, height: "100%", padding: "0 8px", fontSize: "var(--fs-md)", border: "none", ...(props.here && !covered ? { cursor: "default" } : {}), ...(pressed && props.children === undefined ? PRESSED : {}), ...props.style }}
    >
      {props.children ?? props.plain}
    </button>
  );
}

/** The deck's sign, with how many cards it holds (`n`); it opens the drawer named `deck` and shuts it. `field`: the engine's field that number shows (page.ts `data-value-of`), where it is not `deck`. */
export function DeckButton(props: DrawerButton & { readonly n?: number | string; readonly field?: string }) {
  const title = props.n === undefined ? "Your deck" : `Your deck, ${props.n} cards`;
  return (
    <DrawerSign
      {...props}
      sign="deck"
      label={props.n === undefined ? "Deck" : `Deck ${props.n}`}
      words={{ title, line: "Every card you own." }}
      here={false}
      plain={
        <>
          <Glyph name="deck" size={18} />
          {props.n !== undefined && <span data-value-of={props.field ?? "deck"}>{props.n}</span>}
        </>
      }
    />
  );
}

/** The map's sign; it opens the drawer named `map` and shuts it. On the map's own page (`here`, the shell's own reading where absent) it stands pressed, and a press does nothing but shut a drawer that lies over it. */
export function MapButton(props: DrawerButton & { readonly here?: boolean }) {
  const store = useStore();
  const snap = useSnap();
  return <DrawerSign {...props} sign="map" label="Map" words={{ title: "The map", line: "Every stop of the act and the ways between them." }} here={props.here ?? onTheMap(store.game.views, snap)} plain={<Glyph name="map" size={18} />} />;
}

/** The room at the corner's outer side, and between two of its signs, design px: the same in every game that uses the plain row. */
export const CORNER_ROW = { desk: { edge: 12, gap: 14, h: 36 }, phone: { edge: 8, gap: 6, h: PHONE.tap } } as const;
/** How many signs the row has with all of them there: what a game reckons its own room beside them with. */
export const CORNER_SIGNS = 5;

/**
 * The signs in their row (`CORNER_SIGNS`). `null` for a deck or a map leaves it out, as in a run with no map; `wiki`, `sound` and `menu`
 * take the game's drawing alone. `h`: how tall the row is, the game's bar's height where it has one, whose line under it stays in
 * sight.
 */
export function Corner(props: { readonly deck?: Parameters<typeof DeckButton>[0] | null; readonly map?: Parameters<typeof MapButton>[0] | null; readonly wiki?: OwnButton; readonly sound?: OwnButton; readonly menu?: OwnButton; readonly h?: number; readonly gap?: number; readonly edge?: number; readonly className?: string }) {
  const store = useStore();
  const row = CORNER_ROW[useForm() === "phone" ? "phone" : "desk"];
  return (
    <div data-corner-row="" className={props.className ?? "display"} style={{ display: "flex", alignItems: "center", boxSizing: "border-box", gap: props.gap ?? row.gap, height: props.h ?? row.h, paddingRight: props.edge ?? row.edge, paddingBottom: "var(--stroke-hair)" }}>
      {props.deck !== null && <DeckButton {...props.deck} />}
      {props.map !== null && <MapButton {...props.map} />}
      {store.game.words.terms !== undefined && <RulesButton {...props.wiki} />}
      <SoundButton {...props.sound} />
      <SettingsButton {...props.menu} />
    </div>
  );
}

/**
 * UNDO beside what stands at the page's top right, at its free end, so that the signs stand where they stand without
 * it: left of a row, under a column. `fight`: the page is a fight, whose table has its own place for it. `away`: the wiki
 * lies over the page, and what a step back would change cannot be seen.
 */
function WithUndo(props: { readonly fight: boolean; readonly away?: boolean; readonly children?: ReactNode }) {
  const signs = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const at = signs.current!;
    const reads = (): void => setSize((was) => (was.w === at.offsetWidth && was.h === at.offsetHeight ? was : { w: at.offsetWidth, h: at.offsetHeight }));
    reads();
    const watch = new ResizeObserver(reads);
    watch.observe(at);
    return () => watch.disconnect();
  }, []);
  const column = size.h > size.w;
  return (
    <div style={{ display: "flex", flexDirection: column ? "column" : "row-reverse", alignItems: column ? "center" : "flex-start" }}>
      <div ref={signs}>{props.children}</div>
      {props.away !== true && <UndoHere fight={props.fight} h={column ? 0 : size.h} />}
    </div>
  );
}

/** The signs a page with no corner may have of its own, at its top right. */
const SIGNS = [...Object.values(CORNER_CONTROL)].map((c) => `[data-control="${c}"]`).join(", ");

/**
 * UNDO at the top right of a page with no corner: a lost run's, which it leads back out of into the fight. It stands left
 * of the signs the game has there itself.
 */
export function UndoAlone(props: { readonly box: DesignBox; readonly fight: boolean; readonly inert: boolean }) {
  const el = useRef<HTMLDivElement>(null);
  const { w, h } = props.box.size;
  const [right, setRight] = useState(0);
  useLayoutEffect(() => {
    const at = el.current!, page = at.closest<HTMLElement>('[data-region="app"]')?.getBoundingClientRect();
    if (page === undefined) return;
    const k = page.width / w;
    const signs = [...at.ownerDocument.querySelectorAll<HTMLElement>(SIGNS)].map((s) => s.getBoundingClientRect()).filter((r) => r.width > 0 && r.bottom - page.top < 0.2 * h * k && r.left - page.left > 0.6 * w * k);
    setRight(signs.length === 0 ? 0 : w - (Math.min(...signs.map((r) => r.left)) - page.left) / k);
  }, [w, h]);
  return (
    <div ref={el} data-region="undo" data-at-once="" inert={props.inert} style={{ position: "absolute", top: 0, right, zIndex: LAYER.page, padding: "0 6px" }}>
      <UndoHere fight={props.fight} />
    </div>
  );
}

/** Where the corner lies: over a card held up to be read, under what a panel over the page covers, and over an open drawer. */
const LAYER = { page: "calc(var(--z-inspect) + 1)", panel: "calc(var(--z-live) + 2)", drawer: "calc(var(--z-dialog) + 1)" } as const;

/**
 * The game's corner, laid over the page (app/App.tsx). It says its size to the page (`--corner-w`, `--corner-h`), so that a
 * bar keeps its place free and a drawer opens under it. `panel`: a panel lies over the page (`Views.over`): "covers" lies
 * over the corner too, "bar" leaves the run bar's place to it. `inert`: something lies over all of it.
 *
 * It is live over the game's own drawers and the shell's settings. A page of settings of the game's own (`Views.settings`)
 * and a kept run's (kept/Layer.tsx) hold their own way out, and lie over it. In a game with the wiki every game is to have (game.ts `WikiParts.frame`) it is
 * live over that too: the wiki's sign shuts it, and another sign shuts it and opens what it opens, for what stands under
 * the wiki is the page as it was.
 *
 * Over the wiki and over a drawer it says `data-page-covered`, and theme/css.ts then hides every UNDO in it, the game's own
 * too: what a step back changes could not be seen, and the drawer's own sign to shut it may lie right under the button.
 */
export function CornerLayer(props: { readonly box: DesignBox; readonly fight: boolean; readonly panel: "covers" | "bar" | null; readonly inert: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const send = useMemo(() => sendOf(store), [store]);
  const el = useRef<HTMLDivElement>(null);
  const drawer = snap.shell.drawer;
  const under = props.panel === "covers" || (drawer !== null && (drawer === SETTINGS_DRAWER ? store.game.views.settings !== undefined : keptIn(drawer) !== null));
  const overWiki = useSyncExternalStore(wiki.subscribe, wiki.isOpen, () => false) && store.game.wiki?.frame !== undefined;
  useLayoutEffect(() => {
    const at = el.current!, page = at.closest<HTMLElement>('[data-region="app"]');
    if (page === null) return;
    const says = (): void => {
      page.style.setProperty("--corner-w", `${at.offsetWidth}px`);
      page.style.setProperty("--corner-h", `${at.offsetHeight}px`);
    };
    says();
    const watch = new ResizeObserver(says);
    watch.observe(at);
    return () => {
      watch.disconnect();
      page.style.removeProperty("--corner-w");
      page.style.removeProperty("--corner-h");
    };
  }, []);
  const V = store.game.views.corner!;
  return (
    <div
      ref={el}
      data-region="corner"
      data-at-once=""
      {...(overWiki || drawer !== null ? { "data-page-covered": "" } : {})}
      inert={props.inert || (under && !overWiki)}
      style={{ position: "absolute", top: 0, right: 0, zIndex: overWiki ? Z.corner : under ? LAYER.panel : drawer !== null ? LAYER.drawer : LAYER.page }}
      onClickCapture={(e) => {
        const sign = e.target instanceof Element ? e.target.closest(`[data-control]:not([data-control="${CORNER_CONTROL.wiki}"])`) : null;
        if (!overWiki || sign === null) return;
        wiki.close();
        // What it opens stands under the wiki already, or something lies over the page that its own ways shut.
        if (under || sign.getAttribute("aria-expanded") === "true") e.stopPropagation();
      }}
    >
      <WithUndo fight={props.fight} away={overWiki}>
        <V box={props.box} model={snap.model} send={send} />
      </WithUndo>
    </div>
  );
}

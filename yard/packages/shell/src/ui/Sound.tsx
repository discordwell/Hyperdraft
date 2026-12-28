// The speaker (app/sound.ts has the owner's words): a sign of the corner, beside the menu's, and on a page where no corner
// stands, the title's, the story's and a scene's, one by itself.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { useInputKind } from "../app/input.ts";
import { SOUND_CONTROL, SOUND_KEY, switchSound } from "../app/sound.ts";
import { sendOf } from "../app/store.ts";
import type { DesignBox } from "../game.ts";
import { playable } from "../game.ts";
import { PHONE } from "../theme/css.ts";
import type { OwnButton } from "./RunBar.tsx";
import { OPENS_ONLY } from "./RunBar.tsx";
import { useTip } from "./Tip.tsx";

/**
 * On a part of a speaker that is there only while the sound is on, or only while it is off (theme/css.ts). A speaker is
 * drawn both ways at once, so the page before the script shows the right one (app/early.ts).
 */
export const HEARD = { on: { "data-heard": "on" }, off: { "data-heard": "off" } } as const;

/** A speaker a game draws as two SVGs, given as what is inside each, in the shell's box of 24. */
export function Drawn(props: { readonly on: string; readonly off: string; readonly size: number; readonly box?: string }) {
  const { size } = props;
  return (["on", "off"] as const).map((is) => <svg key={is} {...HEARD[is]} aria-hidden="true" viewBox={props.box ?? "0 0 24 24"} width={size} height={size} style={{ flex: "none", overflow: "visible" }} dangerouslySetInnerHTML={{ __html: props[is] }} />);
}

/** The plain one, in the ink of what it stands on: its waves, or a stroke through it. */
export function Speaker(props: { readonly size: number; readonly stroke?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={props.size} height={props.size} fill="none" stroke="currentColor" strokeWidth={props.stroke ?? 2} strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none", overflow: "visible" }}>
      <g {...HEARD.on}>
        <path d="M3 9H7L12 4.5V19.5L7 15H3Z" fill="currentColor" />
        <path d="M15.6 8.6a4.8 4.8 0 0 1 0 6.8M18.5 5.7a8.9 8.9 0 0 1 0 12.6" />
      </g>
      <g {...HEARD.off}>
        <path d="M3 9H6.6L12 14.4V19.5L7 15H3ZM10.4 5.9L12 4.5V7.5Z" fill="currentColor" />
        <path d="M3.6 2.6L21.4 20.4" />
      </g>
    </svg>
  );
}

/**
 * The switch itself. `children`: the game's own speaker (`HEARD`) in the plain one's place. `row`: it stands in a row of
 * buttons, a title's, and looks as they do. None in a game that is not heard (`Views.sounds`: one that makes its sound itself is).
 */
export function SoundButton({ children, className, style, row = false, ...says }: OwnButton & { readonly row?: boolean; readonly [says: `data-${string}`]: string }) {
  const store = useStore(), { sound } = useSnap().shell.settings;
  const phone = useForm() === "phone", finger = useInputKind() === "touch", key = store.game.views.keepsS !== true;
  const by = finger ? "Tap it" : key ? `Press ${SOUND_KEY}` : "Press it";
  const tip = useTip({ title: `Sound is ${sound ? "on" : "off"}`, line: `${by} to turn it ${sound ? "off" : "on"}.` });
  if (store.game.views.sounds !== true && !playable(store.game.audio)) return null;
  return (
    <button
      type="button"
      {...says}
      {...tip}
      {...OPENS_ONLY}
      {...(key ? { "aria-keyshortcuts": SOUND_KEY } : {})}
      data-control={SOUND_CONTROL}
      className={className}
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", ...(row ? {} : { minWidth: PHONE.tap, minHeight: phone ? PHONE.tap : 0, height: "100%", padding: "0 8px", border: "none" }), ...style }}
      // The mouse leaves the keys where they were: Space and Enter go on with the game, and do not switch the sound back.
      onMouseDown={(e) => e.preventDefault()}
      onClick={(e) => {
        // A press beside it goes on to the next page of a story.
        e.stopPropagation();
        switchSound(store);
      }}
      aria-label={sound ? "Turn the sound off" : "Turn the sound on"}
    >
      {children ?? <Speaker size={20} />}
    </button>
  );
}

/** Where the one that stands by itself is, with a row of its own as the corner has. */
const ALONE = { desk: { h: 36, edge: 12 }, phone: { h: PHONE.tap, edge: 8 } } as const;
export function SoundRow(props: { readonly style?: CSSProperties; readonly children?: ReactNode }) {
  const at = ALONE[useForm() === "phone" ? "phone" : "desk"];
  return <div className="display" style={{ display: "flex", alignItems: "center", height: at.h, padding: `4px ${at.edge}px 0 0`, ...props.style }}>{props.children ?? <SoundButton />}</div>;
}

/** What else one presses on a page. */
const PRESSED = `button, a[href], input, select, summary, [role="button"], [data-control]`;
/** How far the lone speaker stands from it, px of the page's design; how many such it goes past; how long after a page has changed what came with it stands still. */
const CLEAR = 4, PAST = 5, STILL_MS = 450;
/** Where in the speaker's box something else may lie, as shares of it. */
const LOOKS = [0.1, 0.5, 0.9].flatMap((x) => [0.1, 0.5, 0.9].map((y) => ({ x, y })));

/**
 * Keeps the lone speaker off what else is pressed at the page's top right: it stands left of that for as long as it is
 * there. Regression (players by hand and a look at every game, 2026-12-27): it lay on the Tutorial's SKIP in two games and on
 * the tab of a shop's page in a third, and whoever pressed there switched the sound.
 */
function keepsClear(layer: HTMLElement): () => void {
  const doc = layer.ownerDocument, page = layer.closest<HTMLElement>('[data-region="app"]') ?? doc.body;
  let late: ReturnType<typeof setTimeout> | undefined, changes: MutationObserver | undefined;
  const lays = (): void => {
    const own = layer.querySelector('[data-control="sound"]')?.getBoundingClientRect(), all = page.getBoundingClientRect(), k = layer.getBoundingClientRect().width / layer.offsetWidth;
    if (own === undefined || !(own.width > 0) || !(k > 0)) return;
    // Where it stands with nothing in its way, whatever way it has gone already.
    const from = own.left + (parseFloat(layer.style.right) || 0) * k;
    const lies = (left: number): DOMRect | undefined => {
      for (const at of LOOKS) {
        const on = doc.elementsFromPoint(left + own.width * at.x, own.top + own.height * at.y).find((el) => !layer.contains(el))?.closest(PRESSED), r = on?.closest("[inert]") === null ? on.getBoundingClientRect() : undefined;
        // One as wide as half the page is a page that goes on at a press anywhere, with the speaker on it.
        if (r !== undefined && r.width < all.width / 2) return r;
      }
      return undefined;
    };
    let left = from;
    for (let n = 0, on = lies(left); n < PAST && on !== undefined; n++, on = lies(left)) left = on.left - CLEAR * k - own.width;
    layer.style.right = `${left < all.left + all.width / 2 ? 0 : (from - left) / k}px`;
  };
  const again = (): void => {
    lays();
    clearTimeout(late);
    late = setTimeout(lays, STILL_MS);
  };
  // It is there and gone by the page's own style, and watches the page only while it is there: a fight has a speaker of its own.
  const there = new ResizeObserver(() => {
    changes?.disconnect();
    if (layer.offsetWidth === 0) return;
    (changes ??= new MutationObserver(again)).observe(page, { childList: true, subtree: true });
    again();
  });
  there.observe(layer);
  return () => {
    there.disconnect();
    changes?.disconnect();
    clearTimeout(late);
  };
}

/**
 * The speaker of a page that has none: under an introduction, a scene or any page of the game's own that lies over the
 * corner. It stands at the page's top right, as the game draws it there (`Views.sound`), and goes wherever a live one of
 * the game's own is on the page (theme/css.ts), so there is never none and never two.
 */
export function SoundLayer(props: { readonly box: DesignBox }) {
  const store = useStore(), snap = useSnap(), send = useMemo(() => sendOf(store), [store]);
  const layer = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => (layer.current === null ? undefined : keepsClear(layer.current)), []);
  if (!playable(store.game.audio)) return null;
  const V = store.game.views.sound;
  return (
    <div ref={layer} data-region="sound" data-at-once="" style={{ position: "absolute", top: 0, right: 0, zIndex: "calc(var(--z-inspect) + 1)" }}>
      {V === undefined ? <SoundRow /> : <V box={props.box} model={snap.model} send={send} />}
    </div>
  );
}

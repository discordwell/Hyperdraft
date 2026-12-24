// The signs at the top right corner of every page of a run: her deck, the act's map, the wiki, and the radio, which is the
// menu. Always these four in this order, nothing between them, in one place from page to page. So the map can be asked while
// a card is taken (the owner, 2026-12-24: "You should always have a map button that you can pull up because sometimes when
// you're taking a card, you have to decide on the map").
//
// They stand over a scene and over an open drawer too, live: the press that opened the map shuts it, and the deck is a press
// away from the map. Only the settings and the wiki, which are not the run's, lie over them.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../packages/shell/src/app/store.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { SettingsButton } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SORT } from "../../../packages/shell/src/ui/sort.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { drags } from "../../../packages/shell/src/ui/drag.ts";
import { pagesNow } from "../../../packages/shell/src/wiki/pages.ts";
import { openWiki, wiki } from "../../../packages/shell/src/wiki/store.ts";
import { termPage } from "../../../packages/shell/src/wiki/terms.ts";
import { CardPicture, smallCard } from "./card-plus.tsx";
import { ROW, room } from "./kerb-bar.tsx";
import { KerbSign, STENCIL } from "./kerb.tsx";
import { SIGNS, cornerSizes } from "./margins.ts";
import type { Kind, Model, Shape, SkateObs } from "./shape.tsx";
import { CONTROL, DRAWER, TERM, VALUE, pageObs } from "./shape.tsx";
import { debtCracks } from "./skin/flat.ts";
import { leadOf } from "./stop-figure.tsx";

/** The keys that open and shut the deck and the map, on every page of a run and each from the other's drawer. */
const KEYS = { deck: "D", map: "M" } as const;
const OPENS: Readonly<Record<string, string>> = { [KEYS.deck]: DRAWER.deck, [KEYS.map]: DRAWER.map };
/** The drawers the four stand over: the run's own. */
const RUNS: readonly string[] = Object.values(DRAWER);

/** While the first lesson's words stand the page has no signs (sheet.ts): the map under it is no run's of hers. */
const held = (): boolean => typeof document !== "undefined" && document.querySelector('[data-region="lesson"]') !== null;

/** Whether the signs stand: on every page of a run, and not over its introduction or its end. */
export const cornerStands = (m: Model): boolean => !m.shell.intro && ![undefined, "over"].includes(pageObs(m)?.screen.view);

/** What a press on the map's sign or its key opens, over the drawer `open`: on the page that is the map, only that page itself. */
const mapPress = (m: Model, isMap: boolean): string | null => (isMap || pageObs(m)?.run.map === undefined ? null : DRAWER.map);

type Press = Pick<KeyboardEvent, "key" | "repeat" | "altKey" | "ctrlKey" | "metaKey" | "target" | "preventDefault" | "stopImmediatePropagation">;
const typing = (at: EventTarget | null): boolean => typeof Element !== "undefined" && at instanceof Element && at.matches('input:not([type="range"]), textarea');

/** Hears the two keys before the shell does, which asks a game for them only on a page nothing lies over. `isMap`: the page she is on is the map, whose key does nothing there. */
export const cornerKeys = (store: Pick<Store<Shape>, "getSnapshot" | "interceptsInput" | "openDrawer">, isMap: boolean) => (e: Press): void => {
  const name = OPENS[e.key.toUpperCase()], { model: m, shell } = store.getSnapshot(), up = drags.get();
  if (name === undefined || e.repeat || e.altKey || e.ctrlKey || e.metaKey || typing(e.target)) return;
  if (!cornerStands(m) || held() || wiki.isOpen() || store.interceptsInput() || (up !== null && up.carried !== true)) return;
  if (shell.drawer !== null && !RUNS.includes(shell.drawer)) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  store.openDrawer(name === DRAWER.map ? mapPress(m, isMap) : name);
};

/** The wiki's page on what stands in front of her: the largest of her foes, the shop, the rest, the stash; null where its first page serves her best. */
export function wikiPage(o: SkateObs): string | null {
  const s = o.screen;
  switch (s.view) {
    case "encounter": {
      const lead = leadOf(s.enemies);
      return lead === null ? null : `e:${lead}`;
    }
    case "fence":
      return termPage(TERM.stop.shop);
    default: {
      const at = o.run.map?.stops.find((x) => x.id === o.run.map?.at)?.kind as string | undefined;
      return at === "rest" || at === "stash" ? termPage(TERM.stop[at]) : null;
    }
  }
}

/** A sign that opens something: bare, its picture the whole of it. `lit`: what it opens stands on the page now. */
function Opens(props: { readonly control: string; readonly tip: TipWords; readonly label: string; readonly lit?: boolean; readonly onClick: () => void; readonly gap?: number; readonly children: ReactNode }) {
  const tip = useTip(props.tip);
  return (
    <UiButton control={props.control} tip={tip} label={props.label} {...(props.lit === undefined ? {} : { attrs: { "aria-pressed": String(props.lit) } })} onClick={props.onClick} style={{ ...bare(useForm() === "phone"), gap: props.gap ?? 0 }}>
      {props.children}
    </UiButton>
  );
}
const bare = (phone: boolean): CSSProperties => ({ ...ROW, padding: 0, border: "none", background: "none", color: "inherit", textTransform: "none", height: "100%", minHeight: phone ? PHONE.tap : 0, minWidth: phone ? PHONE.tap : 0, justifyContent: "center" });

/** Her board as the deck's sign: up to three of the cards in it on its belly, no two alike while it has others, and a crack for each debt in its god's sign. */
function DeckSign(props: { readonly deck: SkateObs["run"]["deck"]; readonly owed: readonly Kind[]; readonly w: number }) {
  const { w } = props, h = w * 0.42, card = { w: w * 0.215, h: w * 0.3 };
  // The newest of each picture.
  const cards = [...props.deck].reverse().flatMap((c) => smallCard(c) ?? []).filter((c, i, all) => all.findIndex((x) => x.art === c.art) === i).slice(0, 3);
  return (
    <span aria-hidden="true" data-board={props.owed.join(" ")} style={{ position: "relative", display: "block", flex: "none", width: w, height: h }}>
      <KerbSign of="deck" w={w} h={h} />
      {cards.map((c, i) => (
        <span key={c.art} style={{ position: "absolute", left: w * 0.5 + (i - (cards.length - 1) / 2) * card.w * 0.82 - card.w / 2, top: (h - card.h) / 2, width: card.w, height: card.h, boxSizing: "border-box", border: "2px solid var(--game-bone)", borderRadius: 4, overflow: "hidden", transform: `rotate(${[-9, 3, 11][i]}deg)`, boxShadow: "0 2px 3px var(--game-night)" }}>
          <CardPicture of={c} w={card.w} h={card.h} {...(i < cards.length - 1 ? { plus: { right: card.w * 0.14 } } : {})} />
        </span>
      ))}
      {props.owed.length > 0 && <svg width={w} height={h} viewBox="-28 -11.76 56 23.52" style={{ position: "absolute", inset: 0, overflow: "visible" }} dangerouslySetInnerHTML={{ __html: debtCracks(props.owed, false) }} />}
    </span>
  );
}

const PAPER = "var(--game-bone)", FOLD = "color-mix(in srgb, var(--game-bone) 78%, var(--ink))", INKED = "var(--ink)";
/** The map's sign: a sheet folded in three, a way drawn over it. */
function FoldedMap(props: { readonly w: number; readonly h: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 46 44" width={props.w} height={props.h} style={{ flex: "none", overflow: "visible" }}>
      <path d="M2 7L15 2.5 30 7 44 2 45 37 30 42.5 15.5 38 1 42Z" fill={PAPER} />
      <path d="M15 2.5L15.5 38 1 42 2 7ZM30 7L44 2 45 37 30 42.5Z" fill={FOLD} fillOpacity={0.62} />
      <path d="M7 33q3-9 9-9t8-7 10-5" fill="none" stroke={INKED} strokeWidth={2.3} strokeDasharray="3.5 3" />
      <circle cx={37} cy={11.5} r={3.6} fill="none" stroke={INKED} strokeWidth={2.4} />
      <circle cx={7} cy={34} r={2.7} fill={INKED} />
    </svg>
  );
}
/** The wiki's: a zine with a question on its cover. */
function Zine(props: { readonly w: number; readonly h: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 34 44" width={props.w} height={props.h} style={{ flex: "none", overflow: "visible" }}>
      <path d="M4 3L32.5 1.5 33 40 5 43Z" fill="color-mix(in srgb, var(--game-bone) 55%, var(--ink))" />
      <path d="M1.5 2.5L30 1 30.5 40 2 42Z" fill={PAPER} />
      <path d="M1.5 2.5L7 2.2 7.4 41.6 2 42Z" fill={INKED} />
      <path d="M13.5 14.5q0-6 5.7-6t5.7 5.6q0 3.5-3.5 5.2-2.3 1.2-2.3 4v1.6" fill="none" stroke={INKED} strokeWidth={4} />
      <circle cx={19.1} cy={31} r={2.6} fill={INKED} />
    </svg>
  );
}

/** A look at the draw pile (the shell's Sort.tsx) stands at a phone's top, up to `LOOK_SIDE` from its right edge, and its PEEK and DONE at the right of its first row: they end before the signs, which stand over it. */
const LOOK_SIDE = 12;
export const lookHead = (wide: number): string => `[data-region="${SORT.region}"] > .row:first-child { padding-right: ${Math.ceil(wide - cornerSizes(wide, true).x - LOOK_SIDE)}px; }`;

/** The four signs (margins.ts `cornerSizes`). `isMap`: the page she is on is the map, and nothing lies over it. */
export function Corner(props: ViewProps<Shape> & { readonly isMap: boolean }) {
  const { model: m, send, isMap } = props, store = useStore() as unknown as Store<Shape>, o = pageObs(m), stands = cornerStands(m);
  useEffect(() => {
    if (!stands) return;
    const press = cornerKeys(store, isMap);
    addEventListener("keydown", press, true);
    return () => removeEventListener("keydown", press, true);
  }, [store, isMap, stands]);
  if (o === null || !stands) return null;
  const phone = props.box.form === "phone", s = cornerSizes(props.box.size.w, phone), n = o.run.deck.length, open = m.shell.drawer;
  const key = (of: string): string => (phone ? "" : ` Click it or press ${of}.`);
  const page = wikiPage(o);
  return (
    <div data-region="corner" className="display" style={{ position: "absolute", left: s.x, top: s.y, height: s.h, display: "flex", alignItems: "center", gap: s.gap, color: "var(--game-bone)", zIndex: open === null || RUNS.includes(open) ? "calc(var(--z-dialog) + 1)" : "var(--z-live)" }}>
      {phone && <style>{lookHead(props.box.size.w)}</style>}
      <Opens control={CONTROL.deck} label={`Deck ${n}`} gap={s.off} lit={open === DRAWER.deck} tip={{ title: `Your deck, ${n} cards`, line: `Every card you own.${key(KEYS.deck)}` }} onClick={() => send({ kind: "drawer", open: DRAWER.deck })}>
        <DeckSign deck={o.run.deck} owed={o.gods.owed.map((d) => d.god)} w={s.deck} />
        <span data-value-of={VALUE.deck} style={{ ...STENCIL, ...room(2), fontSize: s.n }}>{n}</span>
      </Opens>
      <Opens control={CONTROL.map} label="Map" lit={isMap ? open !== DRAWER.deck : open === DRAWER.map} tip={{ title: "Map", line: isMap ? "You're on it." : `Every stop of the act and the roads between them.${key(KEYS.map)}` }} onClick={() => send({ kind: "drawer", open: mapPress(m, isMap) })}>
        <FoldedMap w={s.sign * SIGNS.map} h={s.sign * SIGNS.paper} />
      </Opens>
      <Opens
        control={CONTROL.wiki}
        label="Wiki"
        tip={{ title: "Wiki", line: "Every card, foe, part and rule. Ask it anything." }}
        onClick={() => {
          // Its first page lies under that one, a step back.
          openWiki();
          if (page !== null && pagesNow().ids.has(page)) openWiki(page);
        }}
      >
        <Zine w={s.sign * SIGNS.wiki} h={s.sign * SIGNS.paper} />
      </Opens>
      <SettingsButton style={bare(phone)}>
        <KerbSign of="radio" w={phone ? 38 : s.sign * SIGNS.radio} h={s.sign * SIGNS.high} />
      </SettingsButton>
    </div>
  );
}

/** The page's own box, whose layers the signs stand among (the shell's App.tsx); null where there is no browser. */
const boxNow = (): Element | null => (typeof document === "undefined" ? null : document.querySelector('[data-region="app"]'));

/**
 * The signs over a page of a run. They are put beside the shell's layers, not on the page, which is dead to a press while
 * anything lies over it.
 */
export function CornerOver(props: ViewProps<Shape> & { readonly isMap: boolean }) {
  const [at, stand] = useState(boxNow);
  useLayoutEffect(() => {
    if (at?.isConnected !== true) stand(boxNow());
  }, [at]);
  const signs = <Corner box={props.box} model={props.model} send={props.send} isMap={props.isMap} />;
  return typeof document === "undefined" ? signs : at === null ? null : createPortal(signs, at);
}

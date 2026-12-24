// The signs at the top right corner of every page of a run: her deck, the act's map, the wiki, and the radio, which is the
// menu (game.ts `Views.corner`; the shell's ui/Corner.tsx lays them over the page, a scene and an open drawer, and has their
// keys D and M). Always these four in this order, nothing between them, in one place from page to page. So the map can be
// asked while a card is taken (the owner, 2026-12-24: "You should always have a map button that you can pull up because
// sometimes when you're taking a card, you have to decide on the map").

import type { CSSProperties } from "react";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { CORNER_KEY } from "../../../packages/shell/src/app/corner.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { DeckButton, MapButton } from "../../../packages/shell/src/ui/Corner.tsx";
import { SettingsButton } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SORT } from "../../../packages/shell/src/ui/sort.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { pagesNow } from "../../../packages/shell/src/wiki/pages.ts";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { termPage } from "../../../packages/shell/src/wiki/terms.ts";
import { placeNow } from "./bar.tsx";
import { CardPicture, smallCard } from "./card-plus.tsx";
import { PaperOf } from "./cost.tsx";
import { ROW, room } from "./kerb-bar.tsx";
import { KerbSign, STENCIL } from "./kerb.tsx";
import type { CornerSizes } from "./margins.ts";
import { SIGNS, cornerSizes } from "./margins.ts";
import type { Kind, Shape, SkateObs } from "./shape.tsx";
import { CONTROL, DRAWER, TERM, VALUE, pageObs } from "./shape.tsx";
import { debtCracks } from "./skin/flat.ts";
import { leadOf } from "./stop-figure.tsx";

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

/** A sign bare of the shell's button: its picture is the whole of it. */
const bare = (phone: boolean, gap = 0): CSSProperties => ({ ...ROW, gap, padding: 0, border: "none", background: "none", color: "inherit", textTransform: "none", height: "100%", minHeight: phone ? PHONE.tap : 0, minWidth: phone ? PHONE.tap : 0, justifyContent: "center" });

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

/** The wiki, opened at the page that fits, its first page a step back. */
function WikiButton(props: { readonly page: string | null; readonly s: CornerSizes }) {
  const tip = useTip({ title: "Wiki", line: "Every card, foe, part and rule. Ask it anything." });
  const open = (): void => {
    openWiki();
    if (props.page !== null && pagesNow().ids.has(props.page)) openWiki(props.page);
  };
  return (
    <UiButton control={CONTROL.wiki} tip={tip} label="Wiki" onClick={open} style={bare(useForm() === "phone")}>
      <Zine w={props.s.sign * SIGNS.wiki} h={props.s.sign * SIGNS.paper} />
    </UiButton>
  );
}

/** A look at the draw pile (the shell's Sort.tsx) stands at a phone's top, up to `LOOK_SIDE` from its right edge, and its PEEK and DONE at the right of its first row: they end before the signs, which stand over it. */
const LOOK_SIDE = 12;
export const lookHead = (wide: number): string => `[data-region="${SORT.region}"] > .row:first-child { padding-right: ${Math.ceil(wide - cornerSizes(wide, true).x - LOOK_SIDE)}px; }`;

/** The four signs (margins.ts `cornerSizes`). `isMap`: the page she is on is the map, and no scene lies over it. In the first lesson there are none: the map under it is no run's of hers. */
export function Corner(props: ViewProps<Shape> & { readonly isMap: boolean }) {
  const { model: m, isMap } = props, store = useStore(), o = pageObs(m);
  if (o === null || store.lesson() !== null) return null;
  const phone = props.box.form === "phone", s = cornerSizes(props.box.size.w, phone), n = o.run.deck.length;
  // The keys are told to a mouse too (sheet.ts keeps the shell's keycap off these two).
  const key = (of: keyof typeof CORNER_KEY): string => (phone ? "" : ` Click it or press ${CORNER_KEY[of]}.`);
  return (
    <div className="display" style={{ display: "flex", alignItems: "center", gap: s.gap, boxSizing: "content-box", height: s.h, padding: `${s.y}px ${s.edge}px 0 0`, color: "var(--game-bone)" }}>
      <PaperOf />
      {phone && <style>{lookHead(props.box.size.w)}</style>}
      <DeckButton n={n} opens={DRAWER.deck} tip={{ title: `Your deck, ${n} cards`, line: `Every card you own.${key("deck")}` }} style={bare(phone, s.off)}>
        <DeckSign deck={o.run.deck} owed={o.gods.owed.map((d) => d.god)} w={s.deck} />
        <span data-value-of={VALUE.deck} style={{ ...STENCIL, ...room(2), fontSize: s.n }}>{n}</span>
      </DeckButton>
      <MapButton opens={DRAWER.map} here={isMap && m.shell.drawer === null} tip={{ title: `Map of Act ${o.run.act}${placeNow(o) === null ? "" : `, ${placeNow(o)}`}`, line: isMap ? "You're on it." : `Every stop of the act and the roads between them.${key("map")}` }} style={bare(phone)}>
        <FoldedMap w={s.sign * SIGNS.map} h={s.sign * SIGNS.paper} />
      </MapButton>
      <WikiButton page={wikiPage(o)} s={s} />
      <SettingsButton style={bare(phone)}>
        <KerbSign of="radio" w={phone ? 38 : s.sign * SIGNS.radio} h={s.sign * SIGNS.high} />
      </SettingsButton>
    </div>
  );
}

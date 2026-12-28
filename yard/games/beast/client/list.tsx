// The cards of a list as this game draws them (the shell's `CardList`): Ruth's page, the take-out at the shop, the deck and
// the piles of a fight.

import type { CSSProperties } from "react";
import { useState } from "react";
import type { CardFaceView, Observation } from "../../../packages/core/src/index.ts";
import type { CardFace, Size } from "../../../packages/shell/src/game.ts";
import type { ListSizes } from "../../../packages/shell/src/ui/CardList.tsx";
import { CardList, listLay } from "../../../packages/shell/src/ui/CardList.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Copies } from "./fight.tsx";
import { Card, Together } from "./pictured.tsx";
import { titleOf } from "../../../packages/shell/src/ui/card/name.ts";
import { raisedOf } from "./raised.tsx";
import { TAG_ABOVE } from "./skin.tsx";
import { lineH, wrap } from "./phone/rect.tsx";
import { faceOf, forThisFight } from "./table.tsx";
import { ThisFight } from "./views.tsx";

/** A card's height over its width, as the shell's frame draws a hand card (120 by 170). */
export const ASPECT = 170 / 120;

/** The least a card stands wide in a list is where its words still stand whole at a size that is read (skin.tsx `readsAt`). A card's tag and its count hang over its top. */
export const LIST = { listed: { least: 150, most: 200 }, large: { least: 184, most: 264 }, tall: ASPECT, apart: { x: 10, y: TAG_ABOVE + 6 }, ends: 6, between: 40, aside: 32 } as const satisfies ListSizes;

/** The same in a drawer `h` high, its cards no larger than two whole rows of them have room. */
const listIn = (h: number): ListSizes => ({ ...LIST, listed: { ...LIST.listed, most: Math.max(LIST.listed.least, Math.min(LIST.listed.most, Math.floor(((h - LIST.ends) / 2 - LIST.apart.y) / ASPECT))) } });

/** A card of a list: its face with its words, and how many equal ones it stands for. Pointed at anywhere, its noise and its tag too, it is the card that is asked about. */
export function ListFace(props: { readonly face: CardFace; readonly n: number; readonly at: Size; readonly zone: string; readonly selected?: boolean; readonly fight?: string | null; readonly style?: CSSProperties }) {
  const { w, h } = props.at, { n } = props, fight = props.fight ?? null;
  return (
    <span data-copies={n} style={{ position: "relative", display: "block", pointerEvents: "none", ...props.style }}>
      <Card face={props.face} w={w} h={h} zone={props.zone} selected={props.selected === true} />
      {(n > 1 || fight !== null) && (
        <span style={{ position: "absolute", left: 4, bottom: "calc(100% - 4px)", display: "flex", gap: 4 }}>
          {n > 1 && <Copies n={n} />}
          {fight !== null && <ThisFight tag={fight} />}
        </span>
      )}
    </span>
  );
}

/** The letters of what stands under a large card. */
const SAID_PX = 16;

/** Cards as a drawer lists them: one of each, and how many equal ones he holds (views.tsx `deckGroups`). */
export type Groups = readonly { readonly card: CardFaceView & { readonly uid: number }; readonly n: number }[];

/**
 * The deck or a pile in a drawer on the desk, `room` large: the list, and beside it the one pointed at as it is, over the
 * card it would be made better. The first is large until another is pointed at, and the last one stays; a click holds it, so its
 * own words can be pointed at. `better`: the list shows them made better (the deck's toggle).
 */
export function DrawerList(props: { readonly groups: Groups; readonly o: Observation | null; readonly room: Size; readonly zone: string; readonly better?: boolean; /** What stands on a card and under it large; what the fight made of it, where it is not given. */ readonly says?: (uid: number) => ReturnType<typeof forThisFight> }) {
  const { groups, o, room } = props, says = props.says ?? ((uid: number) => forThisFight(o, uid));
  const [pointed, point] = useState<number | null>(null);
  const sizes = listIn(room.h), lay = listLay(room, sizes, 1), on = (groups.find((g) => g.card.uid === pointed) ?? groups[0])!.card;
  const raised = raisedOf(on, on.uid, o), fight = says(on.uid);
  // What the fight has made of it stands under it in words, whole.
  const said = fight === null ? 0 : 4 + wrap(fight.line, SAID_PX, lay.side).lines * lineH(SAID_PX);
  const tall = room.h - LIST.apart.y * (raised === null ? 1 : 2) - said - 8;
  const w = Math.min(lay.large.w, Math.floor(tall / (raised === null ? 1 : 2) / ASPECT)), h = Math.round(w * ASPECT);
  const upOf = (c: Groups[number]["card"]) => (props.better === true ? raisedOf(c, c.uid, o) : null), shown = (c: Groups[number]["card"]) => upOf(c)?.face ?? faceOf(c, c.uid, o);
  const large = [faceOf(on, on.uid, o), ...(raised === null ? [] : [raised.face])];
  return (
    <div data-drawer-list="" style={{ display: "flex", justifyContent: "center", gap: LIST.aside, height: room.h }}>
      <Together cards={groups.map((g) => shown(g.card))}>
        <CardList
          items={groups}
          keyOf={(g) => String(g.card.uid)}
          draw={({ card: c, n }) => {
            const up = upOf(c), here = says(c.uid), face = shown(c);
            return (
              <span role="img" tabIndex={0} aria-label={[`${titleOf(face)}. ${face.text}`, here?.line].filter((x) => x !== undefined).join(" ")} {...(up === null ? {} : { "data-raised-shown": "" })} style={{ display: "block" }}>
                <ListFace face={face} n={n} at={lay.card} zone={props.zone} selected={c === on} fight={here?.tag ?? null} />
              </span>
            );
          }}
          lay={lay}
          sizes={sizes}
          tall={room.h}
          name="cards"
          point={(g) => g !== null && point(g.card.uid)}
          holds
          rows={{ "data-zone": props.zone }}
        />
      </Together>
      <div data-drawer-large={on.uid} style={{ flex: "none", width: lay.side, paddingTop: LIST.apart.y, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Card face={large[0]!} among={large} w={w} h={h} zone="now" tips read />
        {fight !== null && <span style={{ height: said - 4, paddingTop: 4, fontSize: SAID_PX, lineHeight: `${lineH(SAID_PX)}px`, textAlign: "center" }}>{fight.line}</span>}
        {raised !== null && (
          <span data-drawer-better="" style={{ position: "relative", display: "block", marginTop: LIST.apart.y }}>
            <Card face={raised.face} among={large} w={w} h={h} zone="then" tips read />
            <Glyph name="raised" size={LIST.apart.y - 2} style={{ position: "absolute", left: "50%", bottom: "100%", transform: "translateX(-50%) rotate(180deg)" }} />
          </span>
        )}
      </div>
    </div>
  );
}

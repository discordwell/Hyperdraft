// A sheet over a page, the deck opened at the stall or the fire or a trade's two cards, in the room Delve!'s frame leaves it.

import type { ReactNode } from "react";
import { useMemo } from "react";
import { BoxContext, useDesignBox } from "../../../../packages/shell/src/app/box.ts";
import { PAST, STONE, WALL, overBelt } from "./room.ts";

/**
 * That room, which is the sheet's whole box: over her belt and left of the rock's edge and its stones, and on a phone right
 * of her, who stands on beside it with her health.
 */
export function OverPage(props: { readonly children: ReactNode }) {
  const box = useDesignBox(), x = box?.form === "phone" ? PAST : 0;
  const inside = useMemo(() => box && { ...box, size: { w: box.size.w - x - (box.form === "phone" ? STONE.phone.w - 2 : WALL.desk), h: overBelt(box.size, box.form ?? "desk").h } }, [box, x]);
  if (inside === null) return <>{props.children}</>;
  return (
    <div style={{ position: "absolute", left: x, top: 0, width: inside.size.w, height: inside.size.h }}>
      <BoxContext.Provider value={inside}>{props.children}</BoxContext.Provider>
    </div>
  );
}

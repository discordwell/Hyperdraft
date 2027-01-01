// The Last Park's light: it goes down as the last boss comes out of Velvet, and stays down till it falls. Over the set, under
// the plates; it takes no press.

import type { Rect } from "../../../packages/shell/src/game.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { foe } from "../content/keys.ts";

export const ParkDark = (props: { readonly foes: readonly { readonly enemy: string }[]; readonly rect: Rect }) => {
  const out = props.foes.some((e) => e.enemy === foe("receiver"));
  return <div aria-hidden="true" data-park-dark={out} style={{ ...at(props.rect), pointerEvents: "none", opacity: out ? 0.38 : 0, transition: "opacity 1200ms ease", background: "radial-gradient(ellipse 60% 76% at 52% 58%, transparent 38%, var(--ink) 100%)" }} />;
};

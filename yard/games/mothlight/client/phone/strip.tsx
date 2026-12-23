// The strip over every page of a run on a phone: gold and where you are at the left, what you carry and own at the
// right. Each is one press that says all it stands for.

import type { ReactNode } from "react";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { SETTINGS_DRAWER } from "../../../../packages/shell/src/app/store.ts";
import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { DealInBar } from "../../../../packages/shell/src/ui/Deals.tsx";
import { BarItem, SETTINGS_TIP } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { SPENT, buttons } from "../../content/economy.ts";
import type { MothObs, Shape } from "../engine.tsx";
import { BehindItem } from "../grid.tsx";
import { LanternItem } from "../lantern.tsx";
import { useLanded } from "../sums.ts";
import { listed } from "./words.tsx";

type Send = ViewProps<Shape>["send"];

/** The most relics shown side by side; the rest are a number after them, and all of them are listed by a press. */
const SHOWN = 5;

export function Relics({ o, most = SHOWN, size = 26 }: { readonly o: MothObs; readonly most?: number; readonly size?: number }) {
  const held = o.run.relics, come = useLanded("relics", held.length);
  const tip = useTip(listed(held.length === 1 ? "Your relic" : `Your ${held.length} relics`, "", held.map((r) => ({ art: `relic/${r.relic}`, name: r.name, line: r.text }))));
  if (held.length === 0) return null;
  const more = held.length - most;
  return (
    <span {...tip} data-region="relics" role="img" aria-label={held.map((r) => r.name).join(", ")} className="ph-relics">
      {held.slice(0, more === 1 ? most + 1 : most).map((r, i) => (
        <span key={r.relic} className="held-relic" data-comes={i < come ? undefined : ""} data-held={`relic/${r.relic}`} style={{ width: size, height: size }}>
          <Art artKey={`relic/${r.relic}`} w={size} h={size} fit="contain" />
        </span>
      ))}
      {more > 1 && <b>+{more}</b>}
    </span>
  );
}

function Settings({ send }: { readonly send: Send }) {
  const tip = useTip(SETTINGS_TIP);
  return (
    <button type="button" {...tip} data-control="settings" aria-label="Settings" className="ph-bare" onClick={() => send({ kind: "drawer", open: SETTINGS_DRAWER })}>
      <svg width={20} height={20} viewBox="0 0 20 20" aria-hidden="true">
        <path d="M3 5h14M3 10h14M3 15h14" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
      </svg>
    </button>
  );
}

export function Strip(props: { readonly o: MothObs; /** What is told of them so far. */ readonly kept?: MothObs; readonly gold?: number; readonly cards?: number; readonly send: Send; readonly left?: ReactNode; readonly middle?: ReactNode; /** The chart lies open under it. */ readonly chart?: boolean }) {
  const { o, send, kept = o, gold = o.run.gold, cards = o.owned.length } = props;
  const store = useStore();
  const failed = store.getSnapshot().shell.saveError, deal = store.deal();
  return (
    <div data-region="run-bar" data-tip-through="" className="ph-strip display">
      {props.left}
      <BarItem glyph="gold" n={useLanded("gold", gold)} valueOf="gold" label={buttons(gold)} tip={{ title: buttons(gold), line: SPENT }} />
      <span className="ph-middle">{failed === null ? props.middle : "Not saving: this browser blocked storage."}</span>
      {deal !== null && <DealInBar deal={deal} />}
      <Relics o={kept} />
      <LanternItem o={kept} />
      <BehindItem o={o} />
      <BarItem glyph="deck" n={useLanded("deck", cards)} valueOf="deck" label={`Deck ${cards}`} control="deck" onClick={() => send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${cards} cards`, line: "Every card you own." }} />
      {o.run.map !== undefined && <BarItem glyph="map" valueOf={undefined} label="Map" control="map" onClick={() => send({ kind: "local", msg: { t: "chart", open: props.chart !== true } })} tip={{ title: "The chart", line: "Every stop of this coast and the ways between them." }} />}
      <Settings send={send} />
    </div>
  );
}

// What the Receiver asks on Hard each time it has got up (mechanics/line/tolls.ts), on the page: over the stage, as the crowd's
// question is (crowd.tsx), with her new hand in sight, one slip of paper for each thing it hasn't had yet. A slip has the
// thing's name, what giving it now takes of her, and in signs what that goes by. Every number is the line's view of it, the
// same the rule takes.

import type { ReactNode } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { TIP_OFFER, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { PARK_LEVEL } from "../content/park-level.ts";
import { TOLL_NAME } from "../mechanics/line/tolls.ts";
import type { TollPrice, TollView } from "../mechanics/types.ts";
import { ANSWER, AskOver } from "./crowd.tsx";
import { Plaster, Price } from "./cost.tsx";
import { Slip } from "./slip.tsx";
import { u } from "./unit.ts";

export const TOLL_ASKS = "It's on its feet. What do you give it?";
export const TOLL_FOOT = "Each only once: what you don't give now, it asks for later.";
export const TOLL_LAST = "That's the last thing it wants.";

const T = PARK_LEVEL.hard.tolls!;
/** What a price goes by, in signs: so much for each trick, a part of the health she has, a part of its hit, for which it loses its turn where it has one to lose. All of its hit is the price itself. */
function GoesBy(props: { readonly toll: TollPrice; readonly px: number }) {
  const { toll, of, idle } = props.toll, sign = (name: string): ReactNode => <Glyph name={name} style={{ width: "1.05em", height: "1.05em" }} />;
  return (
    <span className="display" data-goes-by={toll} style={{ display: "inline-flex", alignItems: "center", gap: u(props.px * 0.24), height: "1.2em", fontSize: u(props.px), lineHeight: 1, whiteSpace: "nowrap" }}>
      {toll === "tricks" ? <>{of}{sign("trick")}× {T.trick}</> : toll === "share" ? <>1/{T.share} × <Plaster h={props.px * 1.05} />{of}</> : toll === "hit" ? <>{T.hit > 1 && <>1/{T.hit} × {sign("hit")}{of}<span style={{ width: u(props.px * 0.2) }} /></>}{idle !== true && sign("spares")}</> : null}
    </span>
  );
}

/** One thing it can be given, on paper as all she presses. `beside`: what its price goes by stands beside that and not under it. */
function Give(props: { readonly toll: TollPrice & { readonly key: string }; readonly i: number; readonly z: (typeof ANSWER)[keyof typeof ANSWER]; readonly w: number; readonly beside: boolean }) {
  const { toll: t, z } = props, name = TOLL_NAME[t.toll];
  const tip = useTip({ title: name, line: t.says }, { focusable: false });
  return (
    <ActionButton actionKey={t.key} tip={tip} control={`give:${t.toll}`} attrs={{ "data-answer": "", ...TIP_OFFER }} style={{ display: "block", minWidth: 0, minHeight: 0, padding: 0, border: "none", borderRadius: 0, background: "none", textTransform: "none", textAlign: "center" }}>
      <Slip name={name} w={props.w} f={z.name} words={z.n} middle>
        <span data-on-paper="" style={{ display: "flex", flexDirection: props.beside ? "row" : "column", alignItems: "center", gap: u(z.n * (props.beside ? 0.6 : 0.35)) }}>
          <Price comes={t.stands === undefined ? { n: t.n, fatal: t.fatal } : { stands: t.stands }} h={props.beside ? z.n * 2 : z.sign * 0.8} paper star={props.i * 2 + 1} />
          {(t.toll !== "flat" || !props.beside) && <GoesBy toll={t} px={z.n} />}
        </span>
      </Slip>
    </ActionButton>
  );
}

/** Its question, while it waits for the answer. */
export function TollAsk({ tolls, ...over }: { readonly tolls: TollView; readonly rect: Rect; readonly phone?: boolean }) {
  const { asks } = tolls;
  return asks === null ? null : (
    <AskOver {...over} region="tolls" sign="gets_up" asks={TOLL_ASKS} foot={asks.length === 1 ? TOLL_LAST : TOLL_FOOT} says={null} n={asks.length}>
      {(z, w) => asks.map((t, i) => <Give key={t.toll} toll={t} i={i} z={z} w={w} beside={over.phone === true} />)}
    </AskOver>
  );
}

/** Under the pointer on the place's sign: what it hasn't had yet, and what each would take as her line and her health stand. */
export function tollsMean({ left }: TollView): { readonly key: string; readonly node: ReactNode; readonly wide: number } | undefined {
  return left.length === 0 ? undefined : {
    key: JSON.stringify(left),
    wide: 420,
    node: (
      <span data-tolls-left="" style={{ display: "grid", gridTemplateColumns: "auto auto", gap: "4px 14px", justifyContent: "start", alignItems: "center", marginTop: 6 }}>
        {left.map((t, i) => (
          <span key={t.toll} style={{ display: "contents" }}>
            {t.n === null ? <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 18, lineHeight: 1 }}>{T.hit > 1 && <>1/{T.hit}</>}<Glyph name="hit" size={T.hit > 1 ? 18 : 22} /></span> : <Price comes={{ n: t.n, fatal: false }} h={22} star={i * 2 + 1} />}
            <span>{t.says}</span>
          </span>
        ))}
      </span>
    ),
  };
}

// The frame round the fight and the map (asked.ts): her belt along the foot with her purse, her tin of ore and her
// keepsakes on it and her pack at its end, which is the deck; the layers of the rock at the right edge, her lamp at the one
// she has reached; the question mark and the settings as two loose stones on top of it. Every control, tooltip and number is
// the strip's own (bar.tsx). Her health stands where she stands (herself.tsx).

import type { CSSProperties, ReactNode } from "react";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { DealInBar } from "../../../../packages/shell/src/ui/Deals.tsx";
import { OPENS_ONLY, RulesButton, SettingsButton } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { usePixels } from "../card.tsx";
import { namedIn } from "../named.tsx";
import { Cells } from "../painted.tsx";
import type { DelveObs } from "../shape.tsx";
import { CONTROL, VALUE, keepsakeArt } from "../shape.tsx";
import { INK } from "../skin.tsx";
import { PLACE } from "../skin/cut.ts";
import { keepsake } from "../skin/keepsakes.ts";
import { ListedRows, listedKey, type Listed } from "../phone/hand.tsx";
import { depthWords, runCounts } from "../stats.tsx";
import { keepsakePage } from "../things.tsx";
import { BELT, LIP, WALL } from "./asked.ts";
import { LAYERS, belt, lip, pack, purse, stone, tin, under, wall, type Rock } from "./draw.ts";

const NUMBER: CSSProperties = { fontSize: 20, lineHeight: 1, color: "var(--paper)", textShadow: "0 1px 0 #13293B, 0 0 3px #13293B" };

/** A thing of hers on the belt with its number beside it. */
function Thing(props: { readonly drawn: ReactNode; readonly label: string; readonly tip: Parameters<typeof useTip>[0]; readonly page?: string; readonly attrs?: Readonly<Record<string, string>>; readonly children?: ReactNode; readonly style?: CSSProperties }) {
  const tip = useTip(props.tip, props.page === undefined ? {} : { page: props.page });
  return (
    <span {...tip} {...props.attrs} role="img" aria-label={props.label} className="display" style={{ display: "inline-flex", alignItems: "flex-end", height: "100%", flex: "none", ...props.style }}>
      {props.drawn}
      {props.children}
    </span>
  );
}

const Num = (props: { readonly n: number | string; readonly field?: string | undefined; readonly style?: CSSProperties }) => (
  <span data-value-of={props.field} style={{ ...NUMBER, alignSelf: "center", marginTop: 6, ...props.style }}>
    {props.n}
  </span>
);

/** Her purse, the coin every price wears on its breast. */
const Purse = (props: { readonly h: number }) => (
  <span style={{ position: "relative", display: "block" }}>
    <Cells of={purse("")} cell={props.h / 25} />
    <span style={{ position: "absolute", left: props.h * 0.19, bottom: props.h * 0.03, display: "inline-flex" }}>
      <Glyph name="gold" size={Math.round(props.h * 0.44)} />
    </span>
  </span>
);

/** What a keepsake looks like on the belt: its own model on a loop of leather. */
function Hung(props: { readonly id: string; readonly name: string; readonly text: string; readonly h: number; readonly w: number; readonly kit?: boolean }) {
  const tip = useTip({ title: props.name, line: props.text, ...namedIn(props.text) }, props.kit === true ? {} : { page: keepsakePage(props.id) });
  const art = keepsake(props.id.replace(/^delve_/, ""));
  const k = art === null ? 1 : Math.min((props.h - 4) / art.h, props.w / art.w);
  return (
    <span {...tip} role="img" aria-label={props.name} {...{ [props.kit === true ? "data-kit" : "data-relic"]: props.id }} style={{ position: "relative", flex: "none", width: props.w, height: props.h, display: "grid", placeItems: "end center" }}>
      <span aria-hidden="true" style={{ position: "absolute", left: props.w / 2 - 4, bottom: 0, width: 8, height: props.h - 6, background: props.kit === true ? INK.gold : INK.oak, boxShadow: "inset -3px 0 0 rgb(0 0 0 / .28)" }} />
      <span style={{ position: "relative", display: "block", filter: "drop-shadow(0 2px 0 rgb(0 0 0 / .45))" }}>{art === null ? <Art artKey={keepsakeArt(props.id)} w={props.w - 4} h={props.h - 4} fit="contain" /> : <Cells of={art} cell={k} />}</span>
    </span>
  );
}

/** The keepsakes and the keepers' things on a phone's belt: every one of them seen, one press that lists them all. */
function HungAll(props: { readonly o: DelveObs; readonly kit: readonly { readonly id: string; readonly name: string; readonly does: string }[]; readonly h: number }) {
  const { relics } = props.o.inner.run, n = relics.length + props.kit.length;
  const rows: Listed[] = [...relics.map((r) => ({ glyph: "relic", title: r.name, line: r.text })), ...props.kit.map((k) => ({ glyph: "boss", title: k.name, line: k.does }))];
  const tip = useTip({ title: n === 1 ? "Your keepsake" : `Your ${n} keepsakes`, line: "", extra: { key: listedKey(rows), node: <ListedRows rows={rows} /> } }, { acts: false, page: "t:keepsake" });
  return (
    <span {...tip} role="img" aria-label={`Your ${n} keepsakes`} data-keepsakes={String(relics.length)} style={{ display: "inline-flex", alignItems: "flex-end", height: "100%", gap: 1, minWidth: 44, flex: "0 1 auto" }}>
      {[...relics.map((r) => [r.relic as string, false] as const), ...props.kit.map((k) => [k.id, true] as const)].map(([id, kit]) => {
        const art = keepsake(id.replace(/^delve_/, ""));
        return (
          <span key={id} style={{ position: "relative", flex: "0 1 26px", minWidth: 0, height: props.h, display: "grid", placeItems: "end center" }}>
            <span aria-hidden="true" style={{ position: "absolute", left: "calc(50% - 3px)", bottom: 0, width: 5, height: props.h - 8, background: kit ? INK.gold : INK.oak }} />
            <span style={{ position: "relative", marginBottom: 5 }}>{art !== null && <Cells of={art} cell={Math.min((props.h - 14) / art.h, 26 / art.w)} />}</span>
          </span>
        );
      })}
    </span>
  );
}

export type FrameProps = {
  readonly o: DelveObs;
  readonly size: { readonly w: number; readonly h: number };
  readonly phone: boolean;
  readonly gold: number;
  readonly goldLine: string;
  readonly ore: readonly { readonly metal: number; readonly n: number; readonly dug: number; readonly ink: string; readonly words: { readonly title: string; readonly line: string } }[];
  readonly kit: readonly { readonly id: string; readonly name: string; readonly does: string }[];
  readonly found: ReactNode;
  readonly openDeck: () => void;
  readonly openStats: () => void;
};

function DealHere(props: { readonly phone: boolean }) {
  const deal = useStore().deal();
  return deal === null ? null : <span style={{ alignSelf: "center", marginTop: 6 }}><DealInBar deal={deal} named={!props.phone} /></span>;
}

/** The rock the hand stands before, in the band's place (fight.tsx `HandBand`). */
export function Under(props: { readonly w: number; readonly h: number; readonly rock: Rock; readonly phone: boolean }) {
  const px = usePixels(), cell = Math.max(1, Math.round((props.phone ? 1.35 : 1.9) * px)) / px;
  return <Cells of={under(`${Math.ceil(props.w / cell)}:${Math.ceil(props.h / cell)}:${props.rock}`)} cell={cell} />;
}

/** Where cards stand, block by block, from the page's left: each block's left and right end. */
export type Feet = readonly (readonly [number, number])[];
/** The blocks of the ground the cards stand in; bare ground with none. Its top edge lies on the cards' feet, over their edge. */
export function Lip(props: { readonly w: number; readonly rock: Rock; readonly phone: boolean; readonly feet: Feet }) {
  const px = usePixels(), cell = Math.max(1, Math.round((props.phone ? 1.35 : 1.9) * px)) / px, cells = (d: number) => Math.round(d / cell);
  return (
    <span style={{ position: "relative", display: "block", top: -4 * cell }}>
      <Cells of={lip(`${cells(props.w) + 1}:${cells(LIP[props.phone ? "phone" : "desk"]) + 4}:${props.rock}|${props.feet.map(([a, b]) => `${cells(a)}-${cells(b)}`).join(",")}`)} cell={cell} />
    </span>
  );
}

/** The belt, the rock at the right edge and the two stones. */
export function Frame(props: FrameProps) {
  const { o, size, phone } = props, { w: W, h: H } = size, form = phone ? "phone" : "desk";
  const unsaved = useSnap().shell.saveError !== null;
  const px = usePixels(), cell = Math.max(1, Math.round((phone ? 1.35 : 1.9) * px)) / px;
  const h = BELT[form], w = W, run = o.inner.run, n = run.deck.length;
  const over = phone ? 4 : 9, tall = h + over + (phone ? 6 : 10);
  const cells = (d: number) => Math.round(d / cell);
  const { act, row } = runCounts(o), deep = Math.min(LAYERS.all, (act - 1) * LAYERS.act + Math.max(1, row));
  const stones = phone ? { w: 40, h: 40, gap: 0 } : { w: 48, h: 38, gap: 0 };
  const wallW = WALL[form], stonesH = 2 * stones.h + stones.gap, wallTop = (phone ? 2 : 6) + stonesH - (phone ? 2 : 3);
  const wallH = H - h - wallTop, turf = 5 * cell, each = (wallH - turf) / LAYERS.all;
  const depth = useTip(depthWords(o)), deck = useTip({ title: `Your deck, ${n} cards`, line: "Every card you own." });
  const packW = Math.min(phone ? 70 : 104, (phone ? 54 : 76) + n * (phone ? 0.7 : 1.1));
  const lampAt = wallTop + turf + (deep - 0.5) * each;
  const fight = o.inner.screen.view === "encounter", ground = !phone && !fight;
  // Nothing in a fight is paid with gold or ore: they stand back there, and the blocks are what is spent.
  const quiet: CSSProperties = fight ? { filter: "brightness(.62) saturate(.8)" } : {};
  const room = phone ? 8 : 22;
  // A phone's piles lie on the belt beside the pack (phone/fight.tsx `phoneFightLayout`).
  const piles = phone && fight ? 50 : 0;
  return (
    <div data-region="run-bar" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-live)" }}>
      {/* The rock she has gone through, pressed: how far this run has come. */}
      <button type="button" {...depth} data-control={CONTROL.stats} data-depth={`${act}.${row}`} aria-label={`${depthWords(o).title}. ${depthWords(o).line}`} onClick={props.openStats} style={{ all: "unset", position: "absolute", left: W - wallW, top: wallTop, width: wallW, height: wallH, cursor: "pointer", pointerEvents: "auto" }}>
        <Cells of={wall(`${cells(wallW)}:${cells(wallH)}:${deep}`)} cell={cell} />
      </button>
      <span aria-hidden="true" style={{ position: "absolute", left: W - wallW + wallW * 0.51 - (phone ? 11 : 17), top: lampAt - (phone ? 14 : 22), pointerEvents: "none", filter: `drop-shadow(0 0 ${phone ? 6 : 12}px ${INK.lamp})` }}>
        <Glyph name="lamp" size={phone ? 22 : 34} />
      </span>
      {([["settings", SettingsButton, "≡", 0], ["rules", RulesButton, "?", 1]] as const).map(([k, Button, sign, i]) => (
        <span key={k} style={{ position: "absolute", left: W - stones.w - (i === 0 ? (phone ? 0 : 5) : 0), top: (phone ? 2 : 6) + i * stones.h, width: stones.w, height: stones.h, pointerEvents: "auto" }}>
          <span aria-hidden="true" style={{ position: "absolute", left: 0, bottom: 0 }}>
            <Cells of={stone(`${cells(stones.w)}:${cells(stones.h)}:${i + 2}`)} cell={cell} />
          </span>
          <Button className="display" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", minHeight: 0, minWidth: 0, padding: 0, background: "none", border: 0, boxShadow: "none", color: INK.text }}>
            <span style={{ fontSize: phone ? 22 : 25, fontWeight: 700, lineHeight: 1, position: "relative", left: -2 }}>{sign}</span>
          </Button>
        </span>
      ))}
      {ground && (
        <span aria-hidden="true" data-region="lip" style={{ position: "absolute", left: 0, bottom: h - 1, width: w }}>
          <Lip w={w} rock={PLACE[act - 1]!} phone={phone} feet={[]} />
        </span>
      )}
      <div data-region="belt" style={{ position: "absolute", left: 0, bottom: 0, width: w, height: h, pointerEvents: "auto" }}>
        <span aria-hidden="true" style={{ position: "absolute", left: 0, bottom: 0 }}>
          <Cells of={belt(`${cells(w) + 1}:${cells(h)}:${phone ? 0 : cells(10)}`)} cell={cell} />
        </span>
        <div style={{ position: "absolute", left: phone ? 6 : 66, bottom: 0, height: h + over, right: packW + piles + (phone ? 6 : 16), display: "flex", alignItems: "flex-end", gap: room }}>
          <Thing drawn={<Purse h={h + over} />} label={`${props.gold} gold`} tip={{ title: `${props.gold} gold`, line: props.goldLine }} style={{ gap: phone ? 3 : 6, ...quiet }}>
            <Num n={props.gold} field={VALUE.gold} style={phone ? { fontSize: 18 } : { fontSize: 23 }} />
          </Thing>
          <span style={{ display: "inline-flex", alignItems: "flex-end", height: "100%", gap: phone ? 5 : 12, flex: "none", ...quiet }}>
            <Cells of={tin(props.ore.filter((x) => x.n > 0).map((x) => x.ink).join(","))} cell={(h + over) / 25} />
            {props.ore.map((x) => (
              <Thing key={x.metal} drawn={null} label={x.words.title} tip={x.words} page="t:ore" attrs={{ "data-ore": String(x.metal) }} style={{ gap: 3 }}>
                <span style={{ alignSelf: "center", marginTop: 6, display: "inline-flex", ...({ "--ore-fill": x.ink, "--ore-vein": "var(--game-ink-paper)" } as CSSProperties) }}>
                  <Glyph name="ore" size={phone ? 15 : 20} />
                </span>
                <Num n={x.n} field={VALUE.ore(x.metal)} style={phone ? { fontSize: 16 } : {}} />
                {x.dug > 0 && (
                  <span data-dug="" style={{ ...NUMBER, alignSelf: "center", marginTop: 6, fontSize: phone ? 14 : 17, padding: "1px 4px", border: "1.5px dashed var(--paper)", borderRadius: 3 }}>
                    +<span data-value-of={VALUE.dug}>{x.dug}</span>
                  </span>
                )}
              </Thing>
            ))}
          </span>
          {phone && run.relics.length + props.kit.length > 0 && <HungAll o={o} kit={props.kit} h={h + over - 2} />}
          {!phone && run.relics.length + props.kit.length > 0 && (
            <span data-keepsakes={String(run.relics.length)} style={{ display: "inline-flex", alignItems: "flex-end", height: "100%", gap: 5, flex: "none" }}>
              {run.relics.map((r) => (
                <Hung key={r.relic} id={r.relic} name={r.name} text={r.text} h={h + over - 4} w={38} />
              ))}
              {props.kit.map((k) => (
                <Hung key={k.id} id={k.id} name={k.name} text={k.does} h={h + over - 4} w={40} kit />
              ))}
            </span>
          )}
          <DealHere phone={phone} />
          <span style={{ flex: 1 }} />
          {unsaved && <span className="small" style={{ alignSelf: "center", marginTop: 6, flex: "0 1 auto", minWidth: 110, fontSize: phone ? 11 : 15, lineHeight: 1.1, color: "var(--paper)" }}>Not saving: this browser blocked storage.</span>}
          {props.found !== null && <span style={{ alignSelf: "center", display: "inline-flex", marginTop: 6 }}>{props.found}</span>}
        </div>
        <button type="button" {...deck} {...OPENS_ONLY} data-control={CONTROL.deck} aria-label={`Deck, ${n} cards`} onClick={props.openDeck} style={{ all: "unset", position: "absolute", right: phone ? 2 : 6, bottom: 0, width: packW, height: tall, cursor: "pointer" }}>
          <span aria-hidden="true" style={{ position: "absolute", left: 0, bottom: 0 }}>
            <Cells of={pack(`${cells(packW)}:${cells(tall)}:${n}`)} cell={cell} />
          </span>
          <span className="display" data-value-of={VALUE.deck} style={{ ...NUMBER, position: "absolute", left: 0, right: phone ? 4 : 8, bottom: phone ? 7 : 6, textAlign: "center", fontSize: phone ? 19 : 23 }}>
            {n}
          </span>
        </button>
      </div>
    </div>
  );
}

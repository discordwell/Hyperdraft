// The end of a run, with no box on it (briefs/frame.md, 2026-12-23). Lost: the slope she was on, dark but for the way she
// took, she where she fell at the end of it, who beat her, and her own coming down to her (slope.tsx `Slope`, its `ended`;
// hers.tsx). Won: what Carmine's fight left, then, years later, Maren at home, each over the whole window, and her own come
// home to her. What the run was is one line in the water; the next run is where END TURN was, and the title beside it. What
// the browser remembers of a run is said here too (packages/shell/src/session/past.ts).

import type { CSSProperties } from "react";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import type { DesignBox, GameClient, Send, ViewProps } from "../../../packages/shell/src/game.ts";
import { KeepRun } from "../../../packages/shell/src/kept/Keep.tsx";
import { WhyLost } from "../../../packages/shell/src/lookback/WhyLost.tsx";
import type { Point, Rect, Size } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { AgainButton, QUIET } from "../../../packages/shell/src/ui/Again.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { EnemyId } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { GANG_DRAWER } from "./drawers.ts";
import { DARK_WATER } from "./ends.ts";
import { layerOf } from "./grid.tsx";
import { type Beater, Gang, Her, gangOfHers } from "./hers.tsx";
import { DRAWINGS } from "./later.tsx";
import { beaterOf, depthSaid } from "./run-said.ts";
import { GoesOn, ScenePage } from "./scenes.tsx";
import type { Model, PgObs, Shape } from "./shape.tsx";
import { ART, pageObs } from "./shape.tsx";
import { Slope, fellAcross } from "./slope.tsx";
import { UndoControl } from "./undo.tsx";

/** A won run's picture (story synthesis 8.4, bible/screens.json "Death and victory"): Maren at home in the whale's jaw, her eggs hung from the bone. */
const WON_PICTURE = ART.won;

/** What the run was, in one line (2026-12-20: the lost page said nothing of the loss): how it ended, how deep, and after how many fights. */
export function endingSaid(o: PgObs, won: boolean): string {
  const after = o.hunts === 0 ? "" : ` after ${o.hunts} fight${o.hunts === 1 ? "" : "s"}`;
  if (won) return `The eggs hatch. You won${after}.`;
  const by = beaterOf(o);
  return `${by === null ? "Your health ran out" : `${by.name} beat you`} ${depthSaid(o.run.act)}${after === "" ? "" : `,${after}`}.`;
}

const formOf = (box: DesignBox): "desk" | "phone" => (box.form === "phone" ? "phone" : "desk");

type Page = { readonly model: Model; readonly o: PgObs; readonly box: DesignBox; readonly send: Send<Shape> };

const opensGang = (send: Page["send"]) => (): void => void send({ kind: "drawer", open: GANG_DRAWER });

/** The ending either way. */
export function Ended(props: ViewProps<Shape>) {
  const o = pageObs(props.model);
  if (o === null || o.screen.view !== "over") return null;
  const page = { model: props.model, o, box: props.box, send: props.send };
  return o.screen.result === "won" ? <Won {...page} /> : <Lost {...page} />;
}

/** The band at the page's foot where END TURN stands in a hunt (table.tsx `layoutOf`): how high it is and how far from the edges. */
const BAND = { desk: { h: 120, edge: 12 }, phone: { h: 50, edge: PHONE.edge } } as const;
/** The widest the line is at desk size, and about how wide a letter of it is. */
const LINE = { w: 820, letter: 15.6 } as const;
/** The places at the page's foot that the line and the controls are read and pressed in, and the RULES control's over them. */
const keepOf = (form: DesignBox["form"], { w, h }: Size, line: string): readonly Rect[] =>
  form === "phone"
    ? [{ x: 0, y: h - 58, w: 300, h: 58 }, { x: w - 520, y: h - 58, w: 520, h: 58 }, { x: w - 110, y: 0, w: 110, h: 60 }]
    : [{ x: 0, y: h - 100, w: 28 + Math.min(LINE.w, LINE.letter * line.length), h: 100 }, { x: w - 920, y: h - 116, w: 920, h: 116 }, { x: w - 130, y: 0, w: 130, h: 70 }];

/** Words that stand on the picture itself. */
const said = (fontSize: number): CSSProperties => ({ fontSize, lineHeight: 1.25, textWrap: "balance", textShadow: "0 0 5px var(--ink), 0 0 5px var(--ink), 0 1px 10px var(--ink)" });
const tallOf = (phone: boolean): CSSProperties => ({ flex: "none", minHeight: phone ? PHONE.tap : 48, whiteSpace: "nowrap", ...(phone ? { paddingInline: 8, fontSize: 15 } : {}) });
/** A quiet control, which stands on the slope itself. */
const ON_WATER = { ...QUIET, background: "color-mix(in srgb, var(--ink) 55%, transparent)" } as const;

/** How large UNDO is beside the title's control. */
const BACK = { desk: { w: 136, h: 57 }, phone: { w: 92, h: PHONE.tap } } as const;
/** On Regular a lost run is gone back into: UNDO, first in the row, where the page has something to go back to. */
function WayBack({ model, box }: Pick<Page, "model" | "box">) {
  const size = BACK[formOf(box)];
  if (model.shell.undoDepth === 0) return null;
  return (
    <span style={{ position: "relative", flex: "none", width: size.w, height: size.h }}>
      <UndoControl rect={{ x: 0, y: 0, ...size }} phone={box.form === "phone"} kept={null} given={null} />
    </span>
  );
}

/** What the button to keep the run says before it is pressed and after. On a phone five stand in the row. */
const KEEP = { desk: { keep: "KEEP THIS RUN", open: "OPEN THIS RUN" }, phone: { keep: "KEEP RUN", open: "OPEN RUN" } } as const;

/** What the run was, and on from it: the title, and the next run, one press away. `fell`: where on the page she lies, of a lost run. */
function Foot({ model, o, box, send, won, fell }: Page & { readonly won: boolean; readonly fell: number | null }) {
  const phone = box.form === "phone";
  const stone = useStone(o, box, fell);
  const quiet: CSSProperties = { ...tallOf(phone), ...ON_WATER };
  const { h, edge } = BAND[formOf(box)];
  // One row: the words have what the buttons leave of it.
  return (
    <div style={{ position: "absolute", left: phone ? edge : 28, right: edge, bottom: phone ? 5 : edge, height: h, display: "flex", alignItems: "center", justifyContent: "space-between", gap: phone ? 8 : 20, zIndex: 4, pointerEvents: "none" }}>
      <p data-words="result" className="display" style={{ margin: 0, flex: "1 1 0", minWidth: 0, maxWidth: LINE.w, ...said(won ? (phone ? 20 : 34) : phone ? 16 : 24) }}>
        {endingSaid(o, won)}
      </p>
      <div style={{ flex: "none", display: "flex", alignItems: "center", gap: phone ? 6 : 12, pointerEvents: "auto" }}>
        <WayBack model={model} box={box} />
        {!won && <WhyLost style={quiet} box={stone} />}
        <KeepRun labels={KEEP[formOf(box)]} style={quiet} box={{ ...stone, boxSizing: "border-box" }} />
        <TipButton words={{ title: "Title", line: "Back to the title." }} data-control="to-title" data-move-on="title" onClick={() => send({ kind: "title" })} style={quiet}>
          TITLE
        </TipButton>
        <AgainButton label="New run" difficulty={o.run.difficulty} send={send} style={{ ...tallOf(phone), background: "var(--hot)", color: "var(--on-hot)", borderColor: "var(--hot)", ...(phone ? {} : { fontSize: "var(--fs-xl)" }) }}>NEW RUN</AgainButton>
      </div>
    </div>
  );
}

/** That stone: how wide, how far from the side of the page, and how large its words. */
const STONE = { desk: { w: 660, side: 28, words: 20, padding: "22px 34px 30px" }, phone: { w: 480, side: PHONE.edge, words: 15, padding: "22px 34px 22px" } } as const;

/** The RULES control's place at the top of the page, which the stone stays under. */
const STONE_UNDER = 62;

/** The stone over the page's foot that an answer is written on, on the side she does not lie on. */
function useStone(o: PgObs, box: DesignBox, fell: number | null): CSSProperties {
  const phone = box.form === "phone";
  const { w, side, words, padding } = STONE[formOf(box)], { h, edge } = BAND[formOf(box)];
  const { it } = useLater(DRAWINGS);
  const stone = it?.slabArt(o.run.act, w, phone ? 190 : 260, 5);
  const right = fell !== null && fell < box.size.w / 2 ? side - edge : box.size.w - edge - side - w;
  return { position: "absolute", right, bottom: h, width: w, maxWidth: "none", minHeight: 0, maxHeight: box.size.h - h - edge - STONE_UNDER, padding, border: 0, borderRadius: 0, color: "var(--ink)", background: stone === undefined ? "var(--paper)" : `url("${stone}") 0 0 / 100% 100% no-repeat`, fontSize: words, lineHeight: 1.25 };
}

/** Where Maren is in the won run's picture, in parts of the page. */
const AT_HOME: Rect = { x: 0.37, y: 0.3, w: 0.27, h: 0.42 };
/** When the first of her own sets out for home, and for how long a way they take their time. */
const HOME_AT = 700;
const HOME_LEGS = 10;

function Won(props: Page) {
  const { o, box } = props, phone = box.form === "phone";
  const { w, h } = box.size;
  const level = levelOf(props.model.shell.settings.motion);
  const gang = gangOfHers(o);
  const her = { x: w * 0.5, y: h * 0.9 };
  // Regression (a stranger, 2026-12-27): he was beaten beside a whole whale, on the next page were bones and eggs, and what became of him nobody saw.
  if (props.model.local.scene === "left") {
    const on = () => props.send({ kind: "local", msg: { t: "scene", of: null } });
    return (
      <div data-region="ending" data-result="won" onClick={on} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <ScenePage picture={ART.left} next={WON_PICTURE} region="ending-picture" box={box} level={level} right={<><p className="display" style={{ margin: 0, ...said(phone ? 20 : 34) }}>Years later.</p><GoesOn line="On to the last page." on={on} /></>} />
      </div>
    );
  }
  return (
    <div data-region="ending" data-result="won" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <ScenePage picture={WON_PICTURE} region="ending-picture" box={box} level={level} />
      <Her at={{ x: w * AT_HOME.x, y: h * AT_HOME.y, w: w * AT_HOME.w, h: h * AT_HOME.h }} onOpen={opensGang(props.send)} />
      <Gang gang={gang} road={[{ x: -90, y: h * 0.2 }, { x: w * 0.24, y: h * 0.66 }, her]} legs={HOME_LEGS} places={inRows(gang.length, box)} her={her} one={box.form === "phone" ? { w: 58, h: 42 } : { w: 112, h: 80 }} from={HOME_AT} still={level === "off"} onOpen={opensGang(props.send)} />
      <Foot {...props} won fell={null} />
    </div>
  );
}

/** Places for `n` on the sand before her, from the middle out, half of them behind the other half. */
function inRows(n: number, { form, size: { w, h } }: DesignBox): readonly Point[] {
  const phone = form === "phone";
  const row = Math.max(7, Math.ceil(n / 2));
  const across = Math.min(phone ? 62 : 124, (w * 0.86) / row);
  return Array.from({ length: n }, (_, i) => {
    const front = i >= n - row, k = front ? i - (n - row) : i;
    return { x: Math.round(w * 0.48 + (k % 2 === 0 ? 1 : -1) * Math.ceil(k / 2) * across + (front ? 0 : across / 2)), y: Math.round(h * (front ? 0.8 : 0.745) + ((k * 5) % 7) - 3) };
  });
}

function Lost(props: Page) {
  const { o, box } = props;
  const phone = box.form === "phone";
  const { w, h } = box.size;
  const { map } = layerOf(props.model);
  const foot = phone ? 96 : 156, pad = phone ? PHONE.edge : 24;
  const rect = { x: 0, y: 0, w, h }, inside = { x: pad, y: pad, w: w - 2 * pad, h: h - foot - 2 * pad };
  return (
    <div data-region="ending" data-result="lost" style={{ position: "absolute", inset: 0, background: DARK_WATER }}>
      {map !== undefined && <Slope map={map} open={{}} act={o.run.act} foot={o.foot} rect={rect} inside={inside} level={levelOf(props.model.shell.settings.motion)} ended={{ by: beaterOf(o), gang: gangOfHers(o), keep: keepOf(box.form, box.size, endingSaid(o, false)), onOpen: opensGang(props.send) }} />}
      <Foot {...props} won={false} fell={map === undefined ? null : fellAcross(map, o.run.act, rect, inside)} />
    </div>
  );
}

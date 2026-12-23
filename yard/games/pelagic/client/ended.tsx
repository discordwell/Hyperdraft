// The end of a run. Won: Maren at home, over the whole window. Lost (the owner's list, 2026-12-23: "the slope with the road
// she swam, her gang, the hunter that beat her, NEW RUN"): the slope she was on, dark but for the way she took and who waits at the end of it (slope.tsx `Slope`,
// its `ended`), and across its foot her gang, how it ended, and the next run one press away. What the browser remembers of
// a run is said here too (packages/shell/src/session/past.ts).

import type { DesignBox, GameClient, Send, ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { AgainButton, QUIET } from "../../../packages/shell/src/ui/Again.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { LastRuns } from "../../../packages/shell/src/ui/Past.tsx";
import { RulesControl } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { EnemyId } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { cardOf } from "../mechanics/fall/data.ts";
import { Catch, DepthItem, Health, Keepsakes, depthName, healthOf } from "./bar.tsx";
import { DARK_WATER } from "./ends.ts";
import { layerOf } from "./grid.tsx";
import { ScenePage, Strip } from "./scenes.tsx";
import type { Model, PgObs, Shape } from "./shape.tsx";
import { ART, THING, pageObs } from "./shape.tsx";
import { type Beater, Slope } from "./slope.tsx";

/** What the browser remembers of a run once it is over: how deep it got, and who beat her. */
export const runSaid: NonNullable<GameClient<Shape>["runSaid"]> = (o) => ({ where: `in ${depthName(o.run.act)}`, by: beaterOf(o) });
const beaterOf = (o: PgObs): Beater | null => (o.beatBy === null ? null : { foe: o.beatBy, name: game.content.enemies[o.beatBy as EnemyId]?.name ?? "" });

/** A won run's picture (story synthesis 8.4, bible/screens.json "Death and victory"): Maren at home in the whale's jaw, her eggs hung from the bone. */
export const WON_PICTURE = ART.won;

/** What the ending says in words: how the run ended (2026-12-20: the lost page said nothing of the loss). */
export const ENDING_SAID = { won: "The run is won.", lost: "Maren's health ran out. The run is over." } as const;
const AGAIN = "New run";

type Page = { readonly model: Model; readonly o: PgObs; readonly box: DesignBox; readonly send: Send<Shape> };

/** The ending either way. */
export function Ended(props: ViewProps<Shape>) {
  const o = pageObs(props.model);
  if (o === null || o.screen.view !== "over") return null;
  const page = { model: props.model, o, box: props.box, send: props.send };
  return o.screen.result === "won" ? <Won {...page} /> : <Lost {...page} />;
}

/** On from it: the title, and the next run, one press away. */
function Ways({ o, box, send, over = false }: Page & { /** One over the other. */ readonly over?: boolean }) {
  const phone = box.form === "phone";
  return (
    <div className="row" style={{ flexWrap: "nowrap", flexDirection: over ? "column-reverse" : "row", alignItems: over ? "stretch" : "center", gap: phone ? 8 : 12 }}>
      <TipButton words={{ title: "Title", line: "Back to the title." }} data-control="to-title" data-move-on="title" onClick={() => send({ kind: "title" })} style={{ ...QUIET, flex: "none", minHeight: phone ? PHONE.tap : undefined }}>
        TITLE
      </TipButton>
      <AgainButton label={AGAIN} difficulty={o.run.difficulty} send={send} style={{ flex: "none", whiteSpace: "nowrap", background: "var(--hot)", color: "var(--on-hot)", borderColor: "var(--hot)", ...(phone ? { minHeight: PHONE.tap } : { fontSize: "var(--fs-xl)" }) }} />
    </div>
  );
}

/** How it ended in words, and what she had: how deep she got, her health, the catch, the keepsakes held. */
function Sums({ model, o, box, won }: Page & { readonly won: boolean }) {
  const phone = box.form === "phone";
  return (
    <div className="col" style={{ alignItems: "center", alignSelf: "center", gap: phone ? 2 : 6 }}>
      <p data-words="result" className="display" style={{ margin: 0, fontSize: won ? (phone ? 24 : 44) : phone ? 15 : 24, lineHeight: 1.2, whiteSpace: "nowrap", ...(won ? { color: "var(--hot)" } : {}) }}>
        {won ? ENDING_SAID.won : ENDING_SAID.lost}
      </p>
      <div data-region="summary" className="row display" style={{ columnGap: 18, rowGap: 4, alignItems: "center", justifyContent: "center" }}>
        <DepthItem act={o.run.act} />
        <Health hp={healthOf(model, o)} max={o.run.maxHp} />
        <Catch n={o.run.gold} />
        {/* A phone's foot has no room for them beside the way on. */}
        {(won || !phone) && <Keepsakes o={o} />}
      </div>
      {!phone && <LastRuns />}
    </div>
  );
}

function Won(props: Page) {
  return (
    <div data-region="ending" data-result="won" style={{ position: "absolute", inset: 0 }}>
      <ScenePage picture={WON_PICTURE} region="ending-picture" box={props.box} level={levelOf(props.model.shell.settings.motion)} whole left={<RulesControl />} right={<Ways {...props} over={props.box.form === "phone"} />}>
        <Sums {...props} won />
      </ScenePage>
    </div>
  );
}

/** The most of her gang that are drawn, by the room there is. */
const MOST = { desk: 6, phone: 3 } as const;

const DRESS = `
[data-gang-of-hers] > * { animation: ended-hangs 3400ms ease-in-out infinite alternate; animation-delay: var(--from); }
@keyframes ended-hangs { from { translate: -2px 3px; rotate: -2deg; } to { translate: 3px -4px; rotate: 2deg; } }
[data-gang-of-hers="still"] > * { animation: none; }
`;

/** One of hers, as it swam with her. */
function One(props: { readonly card: string; readonly name: string; readonly w: number; readonly h: number; readonly i: number }) {
  const tip = useTip({ title: props.name, line: "" }, { page: THING.card(props.card) });
  return (
    <span {...tip} role="img" aria-label={props.name} style={{ display: "block", flex: "none", width: props.w, height: props.h, marginLeft: props.i === 0 ? 0 : -props.w * 0.14, ["--from" as string]: `${-610 * props.i}ms` }}>
      <Art artKey={ART.crew(props.card)} w={props.w} h={props.h} fit="contain" />
    </span>
  );
}

/** Her followers, each kind once. */
export const crewOf = (o: Pick<PgObs, "run">): readonly { readonly card: string; readonly name: string }[] => {
  const seen = new Map<string, string>();
  for (const c of o.run.deck) if (cardOf(game, c.card)?.kind === "follower" && !seen.has(c.card as string)) seen.set(c.card as string, c.name);
  return [...seen].map(([card, name]) => ({ card, name }));
};

function Lost(props: Page) {
  const { o, box } = props;
  const phone = box.form === "phone";
  const { w, h } = box.size;
  const { map } = layerOf(props.model);
  const level = levelOf(props.model.shell.settings.motion);
  const foot = phone ? 96 : 156, pad = phone ? PHONE.edge : 24;
  const one = phone ? { w: 58, h: 40 } : { w: 84, h: 62 };
  const gang = (
    <div data-gang-of-hers={level === "off" ? "still" : ""} style={{ display: "flex", alignItems: "center", ...(phone ? { position: "absolute", right: PHONE.edge, bottom: foot + PHONE.gap } : {}) }}>
      {crewOf(o).slice(0, phone ? MOST.phone : MOST.desk).map((f, i) => <One key={f.card} {...f} {...one} i={i} />)}
    </div>
  );
  return (
    <div data-region="ending" data-result="lost" style={{ position: "absolute", inset: 0, background: DARK_WATER }}>
      <style>{DRESS}</style>
      {map !== undefined && <Slope map={map} open={{}} act={o.run.act} foot={o.foot} rect={{ x: 0, y: 0, w, h: phone ? h - foot : h }} inside={{ x: pad, y: pad, w: w - 2 * pad, h: h - foot - 2 * pad }} level={level} ended={{ by: beaterOf(o) }} />}
      {phone && gang}
      <Strip box={box} whole left={phone ? <Sums {...props} won={false} /> : gang} right={<Ways {...props} />}>
        {phone ? <span /> : <Sums {...props} won={false} />}
      </Strip>
    </div>
  );
}

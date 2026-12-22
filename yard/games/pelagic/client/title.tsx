import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "../../../packages/shell/src/ui/Credits.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { LastRuns, StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { RULES_TIP, SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import type { Shape } from "./shape.tsx";
import { titleArt, type TitleInk } from "../skin/title.ts";

const phoneCopy: CSSProperties = { maxWidth: 380, padding: "12px 14px" };

function Hook(props: { readonly hook: string | null; readonly phone: boolean }) {
  if (props.hook === null) return null;
  return (
    <p data-words="story" style={{ margin: 0, maxWidth: props.phone ? 350 : 520, fontSize: props.phone ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1.35, textWrap: "balance" }}>
      {props.hook.split(/(\*[^*]+\*)/g).map((part, index) => index % 2 ? <em key={index}>{part.slice(1, -1)}</em> : part)}
    </p>
  );
}

function TitleControls(props: { readonly phone: boolean; readonly save: ViewProps<Shape>["model"]["shell"]["save"]; readonly send: ViewProps<Shape>["send"]; readonly credits: boolean; readonly past: ReactNode; readonly onInk: (ink: TitleInk) => void }) {
  const style: CSSProperties = {
    width: "min(100%, 320px)",
    alignSelf: "center",
    gap: props.phone ? 7 : 9,
  };
  const buttonStyle: CSSProperties = {
    minHeight: props.phone ? 44 : 43,
    borderRadius: 8,
    border: "1px solid color-mix(in srgb, var(--paper) 65%, transparent)",
    background: "rgba(13, 53, 49, .58)",
    boxShadow: "0 7px 20px rgba(9, 31, 31, .18)",
    color: "var(--paper)",
    letterSpacing: ".06em",
  };
  return (
    <div className="col" style={style}>
      {props.save.kind === "ok" && (
        <TipButton words={{ title: "Continue", line: "Go back to your saved run, where you left it." }} data-control="continue" data-move-on="continue" onClick={() => props.send({ kind: "continue" })} style={buttonStyle}>
          CONTINUE
        </TipButton>
      )}
      <TipButton words={{ title: "New run", line: "Choose how hard, then start a run from the beginning." }} data-control="new-run" data-move-on="new-run" onMouseEnter={() => props.onInk("glow")} onMouseLeave={() => props.onInk("none")} onFocus={() => props.onInk("glow")} onBlur={() => props.onInk("none")} onClick={() => props.send({ kind: "newRunPage" })} style={{ ...buttonStyle, borderColor: "var(--focus)" }}>
        NEW RUN
      </TipButton>
      {!props.phone && props.past}
      <TipButton words={SETTINGS_TIP} data-control="settings" onClick={() => props.send({ kind: "drawer", open: SETTINGS_DRAWER })} style={buttonStyle}>
        SETTINGS
      </TipButton>
      <TipButton words={RULES_TIP} data-control="rules" onClick={() => openWiki()} style={buttonStyle}>
        RULES
      </TipButton>
      {props.credits && (
        <TipButton words={CREDITS_TIP} data-control="credits" onClick={() => props.send({ kind: "drawer", open: CREDITS_DRAWER })} style={buttonStyle}>
          CREDITS
        </TipButton>
      )}
      {props.save.kind === "stale" && <SaveRefused save={props.save} />}
    </div>
  );
}

export function Title(props: ViewProps<Shape>) {
  const store = useStore();
  const [ink, setInk] = useState<TitleInk>("none");
  const phone = props.box.form === "phone";
  const motionOff = props.model.shell.settings.motion === "reduced";
  const art = titleArt({ w: props.box.size.w, h: props.box.size.h }, ink, motionOff);
  const contentStyle: CSSProperties = phone
    ? { gridTemplateColumns: "minmax(0, 1fr) minmax(298px, .88fr)", gap: 10, padding: 12 }
    : { gridTemplateColumns: "minmax(0, 1.18fr) minmax(390px, .72fr)", gap: 28, padding: "clamp(28px, 5vw, 84px)" };
  const copyStyle: CSSProperties = {
    gridColumn: 2,
    alignSelf: "center",
    justifySelf: "stretch",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: phone ? 10 : 16,
    color: "var(--paper)",
    textAlign: "center",
    ...(!phone ? { padding: "22px 26px 24px", borderRadius: 18, background: "linear-gradient(135deg, rgba(15, 53, 49, .54), rgba(15, 42, 47, .74))", boxShadow: "0 20px 60px rgba(10, 30, 34, .2)", backdropFilter: "blur(2px)" } : { ...phoneCopy, borderRadius: 14, background: "linear-gradient(135deg, rgba(15, 53, 49, .34), rgba(15, 42, 47, .56))", boxShadow: "0 10px 30px rgba(10, 30, 34, .16)" }),
  };
  const past: ReactNode = store.past.last.length === 0 ? null : (
    <div className={phone ? "row" : "col"} data-region="past" style={{ gap: phone ? 7 : 2, alignItems: "center", flexWrap: "nowrap" }}>
      <StreakLine style={phone ? { fontSize: "var(--fs-sm)" } : undefined} />
      <LastRuns />
    </div>
  );
  return (
    <div data-region="title" style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#1b4c43" }}>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} dangerouslySetInnerHTML={{ __html: art }} />
      <div style={{ position: "absolute", inset: 0, display: "grid", alignItems: "stretch", ...contentStyle }}>
        <div style={copyStyle}>
          <h1 data-logo="title" style={{ margin: 0, fontSize: phone ? 42 : "clamp(56px, 5vw, 78px)", lineHeight: .95, letterSpacing: ".08em", fontWeight: 700, textShadow: "0 3px 16px rgba(8, 32, 34, .38)" }}>
            {store.game.words.title.toUpperCase()}
          </h1>
          <Hook hook={store.game.words.hook} phone={phone} />
          {phone && past}
          <TitleControls phone={phone} past={past} save={props.model.shell.save} send={props.send} credits={(store.game.words.credits ?? []).length > 0} onInk={setInk} />
        </div>
      </div>
    </div>
  );
}


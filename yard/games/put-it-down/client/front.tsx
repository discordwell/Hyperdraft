// The front of the piano, which is the frame of every page but the fight and the map: a picture where the player looks over it, the black
// board with what this page is in gold, and under it the keys, which are what can be done here. What a press does is the page's own.

import type { ReactNode } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { Size } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { INK, MAKER } from "./skin.tsx";

/** Which white keys have a black one at their right, from C on. */
const SHARP = [true, true, false, true, true, true, false] as const;

/** One thing that can be done here, on a white key. `first`: the one to press if in doubt. `picked`: it lies down, chosen; absent for a key that chooses nothing. `shut`: why it can't be pressed. */
export type Item = {
  readonly control: string; readonly tip: { readonly title: string; readonly line: string }; readonly says: ReactNode; readonly go: () => void;
  readonly first?: boolean; readonly moveOn?: string; readonly picked?: boolean; readonly setting?: string;
};

const CSS = `
.pid-white { position: absolute; bottom: 0; top: 0; border: none !important; border-radius: 0 0 9px 9px !important; margin: 0; padding: 0 8px 26px !important; min-width: 0 !important; display: flex; align-items: flex-end; justify-content: center; background: linear-gradient(180deg, ${INK.bone} 0, ${INK.ivory} 14%, ${INK.ivory} 90%, ${INK.bone} 91%, #b9ac93 100%) !important; box-shadow: inset -2px 0 0 #b9ac93, inset 2px 0 0 #fff6; color: ${INK.lacquer} !important; transition: transform 70ms ease-out, filter 90ms; }
button.pid-white:hover { filter: brightness(1.06); transform: translateY(5px); }
button.pid-white:active { transform: translateY(13px); filter: brightness(0.94); }
.pid-first { background: linear-gradient(180deg, ${INK.bone} 0, ${INK.lamp} 14%, ${INK.lamp} 90%, ${INK.ochre} 91%, ${INK.brass} 100%) !important; }
.pid-white[aria-checked="true"] { transform: translateY(12px); background: linear-gradient(180deg, ${INK.shade} 0, ${INK.bone} 12%, ${INK.bone} 100%) !important; box-shadow: inset 0 10px 14px -6px ${INK.lacquer}, inset -2px 0 0 #b9ac93; }
.pid-lamp { display: block; width: 14px; height: 14px; margin: 0 auto 8px; border-radius: 50%; border: 2px solid ${INK.lacquer}; }
[aria-checked="true"] > * > .pid-lamp { background: ${INK.rust}; }
`;

/** How the page is cut: how high the keys are, and the board over them. */
export const cutOf = (h: number, phone: boolean): { readonly keys: number; readonly board: number } => ({ keys: Math.round(h * (phone ? 0.36 : 0.27)), board: Math.round(h * (phone ? 0.26 : 0.19)) });

export function Front(props: {
  readonly size: Size; readonly picture: string; readonly title: string; readonly says?: ReactNode; readonly items: readonly Item[];
  /** What stands in the picture. */ readonly children?: ReactNode;
}) {
  const { w, h } = props.size;
  const { items } = props;
  const phone = useForm() === "phone";
  const { keys: deep, board } = cutOf(h, phone);
  const keys = Math.max(phone ? 9 : 13, items.length + 2);
  const each = w / keys;
  const from = Math.floor((keys - items.length) / 2);
  const type = phone ? 15 : 21;
  return (
    <>
      <style>{CSS}</style>
      <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0 }}><Art artKey={props.picture} w={w} h={h - deep - board + 8} /></div>
      {props.children !== undefined && <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: deep + board, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>{props.children}</div>}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: deep, height: board, background: `linear-gradient(180deg, #34323c 0, ${INK.lacquer} 9%, #221f29 60%, ${INK.lacquer} 100%)`, borderTop: `3px solid #4a4852`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: phone ? 4 : 10, textAlign: "center" }}>
        <h1 className="display" style={{ margin: 0, fontFamily: MAKER, fontWeight: 900, fontSize: phone ? 34 : 78, lineHeight: 1, letterSpacing: "0.03em", textTransform: "none", color: INK.lamp }}>{props.title}</h1>
        {props.says !== undefined && props.says !== null && <p data-words="story" style={{ margin: 0, maxWidth: phone ? 560 : 900, fontSize: phone ? 14 : 20, lineHeight: 1.25, color: INK.bone, textWrap: "balance" }}>{props.says}</p>}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: deep, overflow: "hidden", borderTop: `5px solid ${INK.rust}`, background: INK.lacquer }}>
        {Array.from({ length: keys }, (_, i) => {
          const item = items[i - from];
          const place = { left: i * each, width: each + 0.5, fontSize: type, lineHeight: 1.15 } as const;
          if (item === undefined) return <span key={i} aria-hidden="true" className="pid-white" style={place} />;
          return (
            <TipButton
              key={item.control} words={item.tip} data-control={item.control} data-move-on={item.moveOn} data-setting={item.setting}
              {...(item.picked === undefined ? {} : { role: "radio", "aria-checked": item.picked, "data-selected": item.picked ? "true" : undefined })}
              onClick={item.go} className={`pid-white${item.first === true ? " pid-first" : ""}`} style={place}
            >
              <span style={{ display: "block", textAlign: "center" }}>{item.picked !== undefined && <span aria-hidden="true" className="pid-lamp" />}{item.says}</span>
            </TipButton>
          );
        })}
        {Array.from({ length: keys - 1 }, (_, i) => SHARP[i % 7] && <span key={i} aria-hidden="true" style={{ position: "absolute", left: (i + 1) * each - each * 0.3, top: 0, width: each * 0.6, height: "50%", borderRadius: "0 0 6px 6px", background: `linear-gradient(180deg, ${INK.lacquer} 0 80%, #3b3942 86%, ${INK.lacquer} 100%)`, boxShadow: "3px 5px 7px rgb(0 0 0 / 0.45), inset 3px 0 0 #4a4852", pointerEvents: "none" }} />)}
      </div>
    </>
  );
}

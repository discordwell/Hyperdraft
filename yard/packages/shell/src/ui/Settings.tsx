// The shell's settings drawer (SPEC §7.11), so that what can be set is reachable mid-run: the rows and the ways out of
// settings.ts one under another. A game that draws a page of its own for them (`Views.settings`) has the same rows from it.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef } from "react";
import { useStore } from "../app/context.tsx";
import { TipButton } from "./Button.tsx";
import { Rule } from "./Harder.tsx";
import { Drawer } from "./Drawer.tsx";
import { rulesTitle } from "./RunBar.tsx";
import type { SettingRow, SettingWay, Slides } from "./settings.ts";
import { useSettings } from "./settings.ts";
import { useTip } from "./Tip.tsx";

/** `bare`: its heading is not drawn, for buttons that each say what they are ("RULES" stood over RULES: a player by hand, 2026-12-27). */
function Group(props: { readonly title: string; readonly bare?: boolean; readonly note?: string | undefined; readonly children: ReactNode }) {
  const bare = props.bare === true;
  return (
    <fieldset className="col" {...(bare ? { "aria-label": props.title } : {})} style={{ gap: 8, border: 0, borderTop: "var(--stroke-hair) solid var(--line)", margin: 0, padding: "12px 0 0" }}>
      {!bare && (
        <legend className="display" style={{ padding: "0 6px 0 0" }}>
          {props.title}
        </legend>
      )}
      {props.note !== undefined && (
        <span className="small" style={{ fontSize: "var(--fs-md)" }}>
          {props.note}
        </span>
      )}
      {props.children}
    </fieldset>
  );
}

function Choices({ row }: { readonly row: SettingRow }) {
  return (
    <div className="row" role="radiogroup" aria-label={row.title} style={{ gap: 6 }}>
      {row.options.map((o) => (
        <TipButton key={o.v} words={{ title: `${row.title}: ${o.label.toLowerCase()}`, line: o.line }} role="radio" aria-checked={row.value === o.v} data-selected={row.value === o.v ? "true" : undefined} data-setting={`${row.id}-${o.v}`} onClick={() => row.pick(o.v)} style={{ fontSize: "var(--fs-md)" }}>
          {o.label}
        </TipButton>
      ))}
    </div>
  );
}

const SLIDER: CSSProperties = { display: "block", flex: "none", boxSizing: "border-box", width: "100%", minWidth: 0, height: "var(--tap-min)", margin: 0, cursor: "pointer", accentColor: "var(--focus)" };

/** A volume: heard as it is moved, by whatever sounds, and as it is let go, by a blow of the game's own. */
export function Slider(props: { readonly name: string; readonly title: string; readonly slides: Slides; readonly className?: string; readonly style?: CSSProperties }) {
  const { slides } = props;
  const share = Math.round(slides.at * 100);
  const tip = useTip({ title: props.title, line: share === 0 ? "Nothing of it is heard." : `${share} in a hundred.` });
  const at = (el: HTMLInputElement) => Number(el.value) / 100;
  // React's `onChange` is the page's `input`, said at each step. The page's own `change` comes once, as the mouse or the key
  // is done with it, wherever the mouse is by then; after a finger WebKit says none, and the finger's going is it.
  const input = useRef<HTMLInputElement>(null);
  const done = useRef(slides.let);
  done.current = slides.let;
  useEffect(() => {
    const el = input.current!;
    let moved = false;
    const moves = (): void => void (moved = true);
    const letGo = (): void => {
      if (!moved) return;
      moved = false;
      done.current(at(el));
    };
    el.addEventListener("input", moves);
    el.addEventListener("change", letGo);
    el.addEventListener("pointerup", letGo);
    return () => {
      el.removeEventListener("input", moves);
      el.removeEventListener("change", letGo);
      el.removeEventListener("pointerup", letGo);
    };
  }, []);
  return (
    <input
      {...tip}
      ref={input}
      type="range"
      min={0}
      max={100}
      step={5}
      value={share}
      aria-label={props.title}
      data-setting={props.name}
      className={props.className}
      style={{ ...SLIDER, ...props.style }}
      onChange={(e) => slides.to(at(e.currentTarget))}
    />
  );
}

function Way({ way }: { readonly way: SettingWay }) {
  return (
    <TipButton words={{ title: way.title, line: way.line }} data-control={way.id} onClick={way.go} style={{ alignSelf: "flex-start" }}>
      {way.title}
    </TipButton>
  );
}

const RULES: readonly SettingWay["id"][] = ["rules", "lesson", "story"];

export function Settings() {
  const { rows, ways } = useSettings();
  const store = useStore(), { game } = store, level = store.runLevel();
  const rules = ways.filter((w) => RULES.includes(w.id));
  const reads = ways.filter((w) => w.id === "reads");
  const credits = ways.find((w) => w.id === "credits"), stop = ways.find((w) => w.id === "to-title");
  return (
    <Drawer title="SETTINGS" kind="settings" rules={false}>
      {/* The ring round what is on stands out of it, and what scrolls cuts it off at its edge: at its foot too, where RECORD RUNS is the last (a player by hand, 2026-12-27). */}
      <div className="col" style={{ gap: 18, marginTop: 8, padding: "0 6px 6px" }}>
        {/* The game's rules, a way in for a player who never points at a word (the YARD kit's design 2.3), and its first
            lesson asked for again. First, so a phone's short sheet shows it with no scroll. */}
        {rules.length > 0 && (
          <Group title={rulesTitle(game)} bare>
            {rules.map((w) => (
              <Way key={w.id} way={w} />
            ))}
          </Group>
        )}
        {reads.length > 0 && (
          <Group title="To read">
            {reads.map((w) => (
              <Way key={w.title} way={w} />
            ))}
          </Group>
        )}
        {/* While a run is on, the way out of it stands in sight, before all there is to set (two strangers' first looks,
            2026-12-24: it was the last thing, far under the window's edge). Its heading is one a person would say (ask
            T7-shell-words: "ELSEWHERE" over a TITLE button). */}
        {stop !== undefined && (
          <Group title="Stop for now" note={stop.note}>
            <Way way={stop} />
          </Group>
        )}
        {level !== null && (
          <Group title={level.name}>
            <div data-region="level-rules" style={{ lineHeight: 1.35 }}>
              {level.rules.map((r) => (
                <p key={r.variant} style={{ margin: "0 0 4px" }}>
                  <Rule of={r} />
                </p>
              ))}
            </div>
          </Group>
        )}
        {rows.map((r) => (
          <Group key={r.id} title={r.title} note={r.note}>
            {r.slides === undefined ? (
              <Choices row={r} />
            ) : (
              <div className="row" style={{ width: "100%" }}>
                <Slider name={r.id} title={r.title} slides={r.slides} />
              </div>
            )}
          </Group>
        ))}
        {credits !== undefined && (
          <Group title="Credits" bare>
            <Way way={credits} />
          </Group>
        )}
      </div>
    </Drawer>
  );
}

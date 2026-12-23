// What is listed, on the station board (board.tsx): the settings, the credits, and the rules with the wiki, which is
// the shell's to say (packages/shell/src/wiki/) and has only its ground and its head from here. One board stands over
// the page on two posts for all three, so going from one to another turns its flaps and moves nothing.
//
// A flap with a word on it is pressed: bone where it is the one that is on, or the way somewhere; plum where it is
// another choice. A volume is a row of small ones, bone as far as it is loud, with a grip that is slid along them. The
// names at the left are single letters and take no press. A sentence, a card and the odds of a run are read as what they
// are: none of them gains by being cut into flaps.
//
// What is set is there on the frame of the press: the flap that was chosen is bone from its first frame, and opens the
// rest of the way after it. Nothing here waits for a letter to have turned.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { DesignBox, RulesPage, ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { CREDITS_DRAWER, CreditPage } from "../../../packages/shell/src/ui/Credits.tsx";
import { CLOSE_TIP } from "../../../packages/shell/src/ui/Drawer.tsx";
import { RULES_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { Slider } from "../../../packages/shell/src/ui/Settings.tsx";
import { closes } from "../../../packages/shell/src/ui/click.ts";
import type { SettingRow, SettingWay } from "../../../packages/shell/src/ui/settings.ts";
import { useSettings } from "../../../packages/shell/src/ui/settings.ts";
import { focusQuietly } from "../../../packages/shell/src/ui/Tip.tsx";
import { PLAN_PAGE, openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { Flaps, FlapsCss, boardStyle } from "./board.tsx";
import { sounds } from "./heard-now.ts";
import { ROWS_CSS } from "./rows-css.ts";
import type { Shape } from "./shape.tsx";
import { FLAP_TURNS } from "./touch.ts";

/** Where the board stands on a page, in the page's px, and `s`: how wide its parts are, against a desk that has room for all of it. */
export type BoardAt = { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly s: number };

const MOST = { w: 1253, h: 814 } as const;
/** On a desk its posts are seen to stand on the page's foot; on a phone it takes the page, all but its rim. */
export function boardAt({ size, form }: Pick<DesignBox, "size" | "form">): BoardAt {
  if (form === "phone") return { x: 4, y: 4, w: size.w - 8, h: size.h - 10, s: 1 };
  const w = Math.min(MOST.w, size.w - 32);
  return { x: (size.w - w) / 2, y: 33, w, h: Math.min(MOST.h, size.h - 86), s: w / MOST.w };
}

/** How wide a flap of the head is, and the unit its rim and its shadow are cut by. */
const UNIT = { desk: { head: 33, rim: 46 }, phone: { head: 17, rim: 28 } } as const;
/** How many flaps a name at the left has. */
const CELLS = 13;
/** After the head's first flap, each row's sets out this much later than the one over it, and runs through its letters in so long. */
const ROW_AFTER = 14;
const ROW_RUNS = 170;
/** How long it takes the board to come up on its posts: whole, and read, from its first frame. */
const COMES_MS = 140;

/** What the board says now, the last page opened on it last: the next one turns its flaps from there. */
const says: string[] = [];
function useBefore(name: string): string {
  const [before] = useState(() => says.at(-1) ?? "");
  useEffect(() => {
    says.push(name);
    return () => void says.splice(says.lastIndexOf(name), 1);
  }, [name]);
  return before;
}

/** What the times of a turning are multiplied by, as the player has set it: null where nothing moves. */
function useRate(): number | null {
  const { clock } = useStore();
  const { motion, speed } = useSnap().shell.settings;
  const rate = levelOf(motion) === "off" || clock.frozen() ? 0 : speedFactor[speed];
  return rate === 0 ? null : rate;
}

/** The board, its head and what is listed under it. `dialog`: what makes it one, for a screen reader and the keys. */
function Board(props: { readonly box: DesignBox; readonly name: string; readonly dialog: object; readonly lead?: ReactNode; readonly head?: ReactNode; readonly shut: ReactNode; readonly children: ReactNode }) {
  const { box, name } = props;
  const { x, y, w, h, s } = boardAt(box);
  const rate = useRate();
  const before = useBefore(name);
  // Up from its posts where none stood yet, and not again as the player sets how much moves.
  const [comes] = useState(before === "" && rate !== null ? COMES_MS * rate : null);
  const unit = UNIT[box.form ?? "desk"];
  const post = (share: number) => <span aria-hidden="true" className="lt-post" style={{ left: x + w * share, top: y + h - 4, height: box.size.h - y - h + 4 }} />;
  return (
    <>
      <FlapsCss />
      <style>{ROWS_CSS}</style>
      {post(0.1)}
      {post(0.87)}
      <div {...props.dialog} className="lt-rows" data-turns={rate === null ? undefined : ""} style={{ ...boardStyle(unit.rim), left: x, top: y, width: w, height: h, ["--s" as string]: s, animation: comes === null ? undefined : `lt-comes ${comes}ms cubic-bezier(.2, .8, .3, 1)` }}>
        <header>
          {props.lead}
          <h2>
            <span className="sr-only">{name}</span>
            <Flaps text={name} u={unit.head} turns={rate === null ? null : 0} from={before} {...(rate === null ? {} : { rate })} />
          </h2>
          {props.head}
          {props.shut}
        </header>
        {props.children}
      </div>
    </>
  );
}

/** What opened the board: a page of it that another one leads to is drawn once the way there has gone, and gives the focus back to the same. */
let opener: HTMLElement | null = null;

/** A page of it that the shell opens as a drawer: it takes the focus, and gives it back to what opened the board. */
function useDrawer(name: string, label: string) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (document.activeElement !== document.body) opener = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => focusQuietly(opener);
  }, []);
  return { ref, tabIndex: -1, role: "dialog", "aria-label": label, "data-region": `drawer-${name}` };
}

function Shut() {
  const store = useStore();
  return (
    <TipButton words={CLOSE_TIP} className="lt-shut" data-control="drawer-close" aria-label="Close" onClick={closes(() => store.openDrawer(null))}>
      ×
    </TipButton>
  );
}

/** What scrolls under the head, where it is longer than the board. */
function List(props: { readonly name: string; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);
  return (
    <>
      <div ref={list} className="lt-list" data-list={props.name} style={props.style}>
        {props.children}
      </div>
      <ScrollMore list={list} name={`drawer-${props.name}`} foot />
    </>
  );
}

/** One row: what it is, on single flaps, what can be pressed of it, and what is said of it. */
function Row(props: { readonly title: string; readonly at: number; readonly note?: string | undefined; readonly cells?: number; readonly children: ReactNode }) {
  // Turned as the page opens, and not again as the player sets how much moves.
  const [rate] = useState(useRate());
  return (
    <div className="lt-row" data-noted={props.note === undefined ? undefined : ""}>
      <h3>
        <span className="sr-only">{props.title}</span>
        <Flaps text={props.title} {...(props.cells === undefined ? {} : { cells: props.cells })} turns={rate === null ? null : (props.at + 1) * ROW_AFTER} runs={ROW_RUNS} {...(rate === null ? {} : { rate })} />
      </h3>
      {props.children}
      {props.note !== undefined && <p>{props.note}</p>}
    </div>
  );
}

/** How many flaps a volume is cut in: one for each step of its slider. */
const STEPS = 20;

/** A volume: as many of its flaps are bone as it is loud, and each is heard at the volume it turns to. */
function Volume(props: { readonly row: SettingRow; readonly slides: NonNullable<SettingRow["slides"]> }) {
  const { row, slides } = props;
  const lit = Math.round(slides.at * STEPS);
  const to = (n: number): void => {
    slides.to(n);
    if (Math.round(n * STEPS) !== lit) sounds(FLAP_TURNS);
  };
  return (
    <div className="lt-volume">
      {Array.from({ length: STEPS }, (_, i) => (
        <i key={i} data-on={i < lit} />
      ))}
      <b aria-hidden="true" className="lt-grip" style={{ left: `${slides.at * 100}%` }} />
      <Slider name={row.id} title={row.title} slides={{ ...slides, to }} className="lt-slider" />
    </div>
  );
}

function Choices({ row }: { readonly row: SettingRow }) {
  return (
    <div className="lt-picks" role="radiogroup" aria-label={row.title}>
      {row.options.map((o) => (
        <TipButton key={o.v} className="lt-pick" data-two={inTwo(o.label)} words={{ title: `${row.title}: ${o.label.toLowerCase()}`, line: o.line }} role="radio" aria-checked={row.value === o.v} data-setting={`${row.id}-${o.v}`} onClick={() => row.pick(o.v)}>
          {o.label}
        </TipButton>
      ))}
    </div>
  );
}

const Way = ({ way }: { readonly way: SettingWay }) => (
  <TipButton className="lt-pick" data-two={inTwo(way.title)} words={{ title: way.title, line: way.line }} data-control={way.id} onClick={way.go}>
    {way.title}
  </TipButton>
);

/** The row each way out stands in. */
const WAY_IN: Readonly<Record<SettingWay["id"], "Rules" | "Credits" | "Stop for now">> = { rules: "Rules", lesson: "Rules", "guide-again": "Rules", credits: "Credits", "to-title": "Stop for now" };

type Line = { readonly title: string; readonly note?: string | undefined; readonly holds: ReactNode };

/** Every row there is, in the order the shell's own drawer has them: the rules first, the ways out last. */
function linesOf({ rows, ways }: ReturnType<typeof useSettings>): readonly Line[] {
  const out = (title: (typeof WAY_IN)[SettingWay["id"]]): readonly Line[] => {
    const its = ways.filter((w) => WAY_IN[w.id] === title);
    return its.length === 0 ? [] : [{ title, note: its.find((w) => w.note !== undefined)?.note, holds: <div className="lt-picks">{its.map((w) => <Way key={w.id} way={w} />)}</div> }];
  };
  const set = rows.map((row): Line => ({ title: row.title, note: row.note, holds: row.slides === undefined ? <Choices row={row} /> : <Volume row={row} slides={row.slides} /> }));
  return [...out("Rules"), ...set, ...out("Credits"), ...out("Stop for now")];
}

/** A phone has two columns of them: what has something said of it stands at the right, and neither is two rows the longer. */
function twoOf(lines: readonly Line[]): readonly (readonly Line[])[] {
  const [bare, said] = [lines.filter((l) => l.note === undefined), lines.filter((l) => l.note !== undefined)];
  while (bare.length > said.length + 1) said.push(bare.pop()!);
  return [bare, said];
}

/** What a flap says that a phone writes in two lines. */
const inTwo = (label: string): "" | undefined => (label.length > 12 ? "" : undefined);

/** The settings (packages/shell/src/ui/settings.ts says what there is to set, and what each choice does). */
export function SettingsBoard({ box }: ViewProps<Shape>) {
  const lines = linesOf(useSettings());
  const columns = box.form === "phone" ? twoOf(lines) : [lines];
  return (
    <Board box={box} name="Settings" dialog={useDrawer(SETTINGS_DRAWER, "SETTINGS")} shut={<Shut />}>
      <List name={SETTINGS_DRAWER} style={{ ["--rows" as string]: Math.max(...columns.map((c) => c.length)) }}>
        {columns.map((c, i) => (
          <div key={i} className="lt-column">
            {c.map((l) => (
              <Row key={l.title} title={l.title} note={l.note} at={lines.indexOf(l)} cells={box.form === "phone" ? 0 : CELLS}>
                {l.holds}
              </Row>
            ))}
          </div>
        ))}
      </List>
    </Board>
  );
}

/** The credits (credits.ts), a line a row, with the way to the page that says it. */
export function CreditsBoard({ box }: ViewProps<Shape>) {
  const { words } = useStore().game;
  const lines = (words.credits ?? []).flatMap((part) => part.lines.map((l) => ({ part: part.title, ...l })));
  return (
    <Board
      box={box}
      name="Credits"
      dialog={useDrawer(CREDITS_DRAWER, "CREDITS")}
      head={
        <TipButton className="lt-pick" words={RULES_TIP} data-control="rules" onClick={() => openWiki()} style={{ marginLeft: "auto" }}>
          {RULES_TIP.title}
        </TipButton>
      }
      shut={<Shut />}
    >
      <List name={CREDITS_DRAWER}>
        {lines.map((l, i) => (
          <Row key={l.line} title={l.part} at={i} cells={box.form === "phone" ? 0 : CELLS}>
            <p data-credit="">{l.line}</p>
            {l.page !== null && <CreditPage href={l.page} />}
          </Row>
        ))}
      </List>
    </Board>
  );
}

/** The rules and the wiki (game.ts `Views.rules`): what is read there and where each press leads is the shell's. */
export function RulesBoard(p: RulesPage) {
  return (
    <Board
      box={p.box}
      name={p.title}
      dialog={p.dialog}
      lead={
        p.back !== null && (
          <button type="button" className="lt-pick" data-wiki-back="" aria-label="Back" onClick={p.back}>
            <i className="lt-back" />
          </button>
        )
      }
      head={
        <>
          <div ref={p.ask} data-wiki-head="" />
          {p.plan !== null && (
            <button type="button" className="lt-pick" data-wiki-link={PLAN_PAGE} onClick={p.plan}>
              Plan a run
            </button>
          )}
        </>
      }
      shut={
        <button type="button" className="lt-shut" data-control="board-close" data-wiki-close="" aria-label="Close" onClick={p.close}>
          ×
        </button>
      }
    >
      <div className="lt-read" data-planning={p.planning ? "" : undefined}>
        {p.children}
      </div>
    </Board>
  );
}

/** A name in the wiki on single flaps (game.ts `WikiParts.lettered`): a page's turns to the next one's, one of a list stands. */
export function Lettered(props: { readonly name: string; readonly at: "row" | "page" | "part" }) {
  const rate = useRate();
  const turns = props.at === "page" && rate !== null;
  return (
    <span className="lt-lettered" data-at={props.at}>
      {props.name.split(" ").map((word, i) => (
        <Flaps key={i} text={word} turns={turns ? i * 40 : null} runs={ROW_RUNS} {...(rate === null ? {} : { rate })} />
      ))}
    </span>
  );
}

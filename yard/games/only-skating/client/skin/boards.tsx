// The boards Wheels lends out, as they are drawn (packages/shell/src/ui/Deals.tsx lays them out and starts the run): each
// a skateboard seen from below with one picture painted on it in two colours, its name and its sentence under it. The
// words are the board's own (deals/<id>.ts). On the wall and in the run bar the same board hangs small: a dark shape
// until it has been offered, and with its paint scraped off in the middle once a run is won on it.

import type { ComponentProps, ReactNode } from "react";
import { createContext, useContext, useId } from "react";
import type { DealDress, DealMark } from "../../../../packages/shell/src/game.ts";
import { keptNow, wonWords } from "../wheels.ts";

const INK = "#14181f";
const CREAM = "#efe6cf";
const BRASS = "#d9c586";
const STEEL = "#8f979c";
const WOOD = "#c79d63";
const WOOD_DARK = "#a67d47";

/** A board's paint: its ground, and what is painted on it, inside a deck 512 long and 112 across (`DECK`). */
type Paint = { readonly ground: string; readonly draw: ReactNode };

/** Old No's sign, on its pole. */
const SIGN = (
  <g transform="rotate(-3 260 68)">
    <rect x={-20} y={60} width={190} height={15} fill="#e9a24d" />
    <rect x={146} y={18} width={230} height={100} rx={5} fill={CREAM} />
    <rect x={153} y={25} width={216} height={86} rx={2} fill="none" stroke="#7c2524" strokeWidth={5} />
    <text x={261} y={101} textAnchor="middle" className="display" fontSize={92} fill="#7c2524">
      NO.
    </text>
  </g>
);

const FINGERS = ["M262 45L350 33", "M268 65L378 62", "M268 85L370 91", "M258 103L340 113"];
/** A hand held up flat, as you stop a door. */
const HAND = (
  <g fill="#a6d0ec" stroke="#a6d0ec" strokeLinecap="round" strokeLinejoin="round">
    <path d="M-10 52H214V100H-10Z" stroke="none" />
    <rect x={192} y={36} width={88} height={82} rx={22} stroke="none" />
    <path d="M214 56L252 19" strokeWidth={20} />
    {FINGERS.map((d) => (
      <path key={d} d={d} strokeWidth={17} />
    ))}
    <path d="M222 54C240 62 250 78 246 106M264 58C250 70 236 74 216 74" fill="none" stroke="#17405f" strokeWidth={4} />
    <path d="M150 44H172V108H150Z" fill="#17405f" stroke="none" />
    <path d="M60 76H120M44 66H90" stroke="#17405f" strokeWidth={4} />
  </g>
);

/** A rose thrown on a stage: its head at x, y, its stem trailing. */
const rose = (x: number, y: number, turn: number) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <path d="M0 0C-34 8 -66 2 -104 12" fill="none" stroke={CREAM} strokeWidth={6} strokeLinecap="round" />
    <path d="M-44 4C-52 -14 -70 -18 -80 -14C-76 0 -60 8 -44 4ZM-60 4C-66 20 -82 26 -92 22C-88 10 -76 2 -60 4Z" fill={CREAM} />
    <path d="M-20 -14C-14 -32 12 -34 20 -20C36 -14 34 10 22 16C14 32 -10 30 -16 18C-32 12 -32 -8 -20 -14Z" fill="#e0465a" />
    <path d="M-10 -8C0 -20 18 -12 14 2C10 14 -8 12 -8 2C-7 -6 4 -6 4 1M-17 6C-14 20 4 26 16 16M4 -22C18 -20 26 -8 23 4" fill="none" stroke="#33203f" strokeWidth={4} strokeLinecap="round" />
  </g>
);
const ROSES = (
  <g>
    <path d="M150 -10L40 150H480L370 -10Z" fill="#4d3260" />
    {rose(250, 46, 12)}
    {rose(352, 88, -8)}
    {rose(206, 98, 172)}
    {rose(476, 50, 20)}
    {rose(66, 40, 190)}
  </g>
);

/** A deck of cards thrown in the air. */
const CARDS = (
  <g stroke="#6b2d12" strokeWidth={3}>
    {([[24, 30, -24], [58, 92, 38], [92, 38, 12], [150, 100, -40], [168, 34, 62], [206, 82, 8], [236, 26, -18], [262, 96, 28], [292, 48, -52], [326, 92, 14], [350, 30, 40], [378, 78, -28], [430, 36, 20], [452, 98, -46], [492, 52, 66]] as const).map(([x, y, turn], i) => (
      <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`}>
        <rect x={-17} y={-24} width={34} height={48} rx={4} fill={CREAM} />
        {i % 3 === 0 ? <circle r={8} fill="#c2452f" stroke="none" /> : i % 3 === 1 ? <path d="M-9 0H9M-9 9H9" /> : <path d="M0 -9L9 7H-9Z" fill="#17405f" stroke="none" />}
      </g>
    ))}
  </g>
);

/** A sticking plaster, its pad in the middle. */
const plaster = (x: number, y: number, turn: number, k = 1) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${k})`}>
    <rect x={-88} y={-23} width={176} height={46} rx={23} fill="#efc9a4" />
    <rect x={-27} y={-23} width={54} height={46} fill="#fbeedb" />
    {[-70, -56, -42, 42, 56, 70].flatMap((dx) => [-8, 8].map((dy) => <circle key={`${dx}:${dy}`} cx={dx} cy={dy} r={3} fill="#9c4f45" />))}
  </g>
);
const PLASTERS = (
  <g>
    {plaster(258, 68, -28, 1.08)}
    {plaster(258, 68, 30, 1.08)}
    {plaster(26, 40, 62, 0.8)}
    {plaster(498, 92, -52, 0.8)}
  </g>
);

/** Ten, as it is counted on a wall. */
const TALLY = (
  <g stroke={CREAM} strokeWidth={11} strokeLinecap="round" fill="none">
    {[140, 272].map((x) => (
      <g key={x}>
        <path d={`M${x + 14} 28L${x + 10} 108M${x + 40} 26L${x + 37} 110M${x + 66} 29L${x + 64} 107M${x + 92} 26L${x + 91} 109`} />
        <path d={`M${x - 6} 96L${x + 112} 38`} stroke="#e9a24d" />
      </g>
    ))}
  </g>
);

/** A hobby horse's head, its mane flying. */
const PONY = (
  <g>
    <path d="M246 30L206 26M230 52L186 54M218 74L172 84M208 98L160 116" stroke={CREAM} strokeWidth={17} strokeLinecap="round" />
    <path d="M190 146C196 100 210 58 240 36L240 6L264 26C292 30 322 48 356 66C370 74 370 96 354 101C340 105 328 97 312 98C296 101 290 114 292 146Z" fill="#3b2416" />
    <circle cx={276} cy={54} r={6} fill={CREAM} />
    <path d="M308 40L298 98M312 92C286 120 244 122 196 124" fill="none" stroke="#c2452f" strokeWidth={6} strokeLinecap="round" />
    <path d="M345 76L352 80" stroke={CREAM} strokeWidth={5} strokeLinecap="round" />
  </g>
);

const PAINT: Readonly<Record<string, Paint>> = {
  "hold-it": { ground: "#17405f", draw: HAND },
  no: { ground: "#7c2524", draw: SIGN },
  encore: { ground: "#33203f", draw: ROSES },
  "everything-must-go": { ground: "#cf6a2b", draw: CARDS },
  "all-the-skin": { ground: "#9c4f45", draw: PLASTERS },
  "the-same-ten": { ground: "#2f3b3a", draw: TALLY },
  "one-trick-pony": { ground: "#d69a35", draw: PONY },
};
/** Her own board: bare wood, rubbed where it slides. */
const OWN: Paint = { ground: WOOD, draw: <path d="M-10 40H540M-10 74H540M-10 100H540" stroke={WOOD_DARK} strokeWidth={3} opacity={0.6} /> };

const DECK = "M74 12H446C494 12 516 38 516 68S494 124 446 124H74C26 124 4 98 4 68S26 12 74 12Z";
/** Where the axles stand along the deck. */
const AXLES = [112, 408] as const;
/** Paint a rail has taken off, across the deck as a board slides. */
const SCRAPES = [168, 183, 190, 204, 215, 221, 236, 247, 258, 266, 279, 288, 301, 309, 322, 335, 349].map((x, i) => ({ x, w: [3, 9, 4, 7, 13, 5, 10, 6, 15, 4, 11, 8, 5, 12, 4, 8, 3][i]!, from: 14 + ((i * 29) % 34), to: 122 - ((i * 41) % 38) }));

/** The deck from below with its picture, trucks and wheels. `unmet`: nothing but its shape; `scraped`: a run was won on it. */
function Deck(props: { readonly paint: Paint | null; readonly scraped?: boolean; readonly lines?: number }) {
  const clip = useId();
  const { paint } = props;
  if (paint === null) return <path d={DECK} fill={INK} stroke={STEEL} strokeWidth={props.lines ?? 3} strokeDasharray="22 15" opacity={0.75} />;
  return (
    <>
      <clipPath id={clip}>
        <path d={DECK} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect width={520} height={136} fill={paint.ground} />
        {paint.draw}
        {props.scraped === true && (
          <g data-scraped="" stroke={WOOD}>
            {SCRAPES.map((s) => (
              <path key={s.x} d={`M${s.x} ${s.from}L${s.x + 3} ${s.to}`} strokeWidth={s.w} />
            ))}
          </g>
        )}
        {/* The deck curves up to its edges. */}
        <path d={DECK} fill="none" stroke="#000" strokeWidth={16} opacity={0.2} />
      </g>
      <path d={DECK} fill="none" stroke={props.lines === undefined ? WOOD : CREAM} strokeWidth={props.lines ?? 3} />
      {AXLES.map((x) => (
        <g key={x}>
          <rect x={x - 19} y={41} width={38} height={54} rx={5} fill={INK} opacity={0.88} />
          <path d={`M${x - 11} 48L${x - 5} 24H${x + 5}L${x + 11} 48V88L${x + 5} 112H${x - 5}L${x - 11} 88Z`} fill={STEEL} />
          <path d={`M${x} 6V130`} stroke="#cdd3d5" strokeWidth={5} />
          <circle cx={x} cy={68} r={8} fill="#5d656b" />
          {([-13, 13] as const).flatMap((dx) => [48, 88].map((y) => <circle key={`${dx}:${y}`} cx={x + dx} cy={y} r={2.6} fill={BRASS} />))}
          {[0, 112].map((y) => (
            <g key={y}>
              <rect x={x - 19} y={y} width={38} height={24} rx={7} fill={BRASS} />
              <path className="board-wheel" d={`M${x - 9} ${y + 1}V${y + 23}M${x + 1} ${y + 1}V${y + 23}M${x + 11} ${y + 1}V${y + 23}`} stroke="#9d8643" strokeWidth={3} />
            </g>
          ))}
        </g>
      ))}
    </>
  );
}

/** What a board does under the hand: it tips up and its wheels spin. */
const MOVES = `
.board { container-type: inline-size; display: flex; flex-direction: column; height: 100%; box-sizing: border-box; min-width: 0; }
.board svg { display: block; width: 100%; height: auto; overflow: visible; transition: transform 160ms cubic-bezier(.3,1.5,.5,1), filter 160ms; filter: drop-shadow(0 5px 5px rgba(0,0,0,.55)); }
.board[data-held] svg { transform: perspective(700px) rotateX(-20deg) translateY(-7px); filter: drop-shadow(0 16px 9px rgba(0,0,0,.6)); }
.board[data-held] .board-wheel { animation: board-spin 130ms linear infinite; }
.board .board-name { font-size: calc(clamp(17px, 6.4cqi, 32px) + 16px * var(--text-more, 0)); line-height: 1.1; margin-top: clamp(5px, 2.6cqi, 14px); }
.board .board-says { font-size: calc(clamp(14px, 4cqi, 20px) + 14px * var(--text-more, 0)); line-height: 1.36; margin-top: clamp(2px, 1cqi, 5px); text-wrap: pretty; }
@keyframes board-spin { to { transform: translateX(10px); } }
@media (prefers-reduced-motion: reduce) { .board[data-held] .board-wheel { animation: none; } .board svg { transition: none; } }
`;

/** The board Wheels means this one for, by its id: its name stands in brass. */
export const Meant = createContext<string | null>(null);

function Board({ deal, held, won }: ComponentProps<DealDress["Card"]>) {
  const meant = useContext(Meant) === (deal?.id ?? "");
  const { title, line } = BOARDS_DRESS.words.none;
  return (
    <span className="board" {...(held ? { "data-held": "" } : {})}>
      <style>{MOVES}</style>
      <svg viewBox="0 0 520 136" aria-hidden="true">
        <Deck paint={deal === null ? OWN : (PAINT[deal.id] ?? OWN)} scraped={won > 0} />
      </svg>
      <span className="display board-name" style={{ color: meant || held ? "var(--game-brass, var(--hot))" : "var(--paper)" }}>
        {deal?.name ?? title}
      </span>
      <span className="board-says" style={{ color: "var(--paper)" }}>
        {deal?.face ?? line}
      </span>
    </span>
  );
}

/** A board hung up aslant in a square of `size`: small enough that its trucks are left out. */
export function BoardMark(props: { readonly mark: DealMark; readonly size: number }) {
  const { mark, size } = props;
  const paint = mark.seen ? (PAINT[mark.deal.id] ?? OWN) : null;
  return (
    <svg aria-hidden="true" viewBox="0 0 440 440" width={size} height={size} style={{ display: "block", overflow: "visible", flex: "none" }}>
      <g transform="translate(220 220) rotate(-38) translate(-260 -68)" opacity={mark.seen && !mark.tried && mark.won === 0 ? 0.8 : 1}>
        <Deck paint={paint} scraped={mark.won > 0} lines={12} />
      </g>
    </svg>
  );
}

/** What a player who has met none of them is told: they are lent on Hard. */
export const ON_HARD = "Win on Hard, and Wheels lends you one of her boards.";

export const BOARDS_DRESS: DealDress = {
  Card: Board,
  Mark: BoardMark,
  widest: 507,
  told: (mark) => wonWords(mark.won, keptNow()[mark.deal.id]),
  words: { wall: "Boards", closed: ON_HARD, one: "board", none: { title: "Your own board", line: "The run as you know it." }, again: { none: " on your own board", on: (name) => ` on ${name}` } },
};

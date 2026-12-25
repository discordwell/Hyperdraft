// The station as it is drawn (station.tsx) and the card her money is on (clopper.tsx): each thing a
// drawing of its own in the skin's inks. The logo of the railway is a picture and lies on its board; the card is ours.

import { INK, PAINT } from "./skin.tsx";
import { mix } from "./sheet/draw.tsx";

/** `hand`: how far its lines wander, as a hand's do (by-hand.ts); absent for one that stays as it is written. */
export type Cut = { readonly box: string; readonly of: string; readonly hand?: number };

/**
 * The light on all of it, as on the painted train and land behind: the sky's rose along what looks up, one soft shade on
 * what looks down and away, the round of a barrel and a post, and a lamp's glow. `Drawn` gives each drawing's its own names.
 */
export const LIGHT = `<defs>
  <filter id="cut-lit" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="-20" dy="-14" result="a"/><feGaussianBlur in="a" stdDeviation="11" result="b"/><feFlood flood-color="${INK.plumDeep}" flood-opacity=".62"/><feComposite in2="b" operator="out" result="c"/><feComposite in="c" in2="SourceAlpha" operator="in" result="shade"/><feOffset in="SourceAlpha" dx="3" dy="8" result="d"/><feGaussianBlur in="d" stdDeviation="1.2" result="e"/><feFlood flood-color="${mix(INK.raspberry, PAINT.pink, 0.85)}" flood-opacity=".95"/><feComposite in2="e" operator="out" result="f"/><feComposite in="f" in2="SourceAlpha" operator="in" result="rose"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/><feMergeNode in="rose"/></feMerge></filter>
  <filter id="cut-thin" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="-7" dy="-4" result="a"/><feGaussianBlur in="a" stdDeviation="3" result="b"/><feFlood flood-color="${INK.plumDeep}" flood-opacity=".6"/><feComposite in2="b" operator="out" result="c"/><feComposite in="c" in2="SourceAlpha" operator="in" result="shade"/><feOffset in="SourceAlpha" dx="3.5" dy="5" result="d"/><feGaussianBlur in="d" stdDeviation=".7" result="e"/><feFlood flood-color="${mix(INK.raspberry, PAINT.pink, 0.85)}" flood-opacity=".9"/><feComposite in2="e" operator="out" result="f"/><feComposite in="f" in2="SourceAlpha" operator="in" result="rose"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/><feMergeNode in="rose"/></feMerge></filter>
  <linearGradient id="cut-round" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${INK.plumDeep}" stop-opacity=".22"/><stop offset=".2" stop-color="${INK.white}" stop-opacity=".32"/><stop offset=".45" stop-color="${INK.white}" stop-opacity="0"/><stop offset=".6" stop-color="${INK.plumDeep}" stop-opacity=".06"/><stop offset="1" stop-color="${INK.plumDeep}" stop-opacity=".55"/></linearGradient>
  <linearGradient id="cut-down" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${mix(INK.raspberry, PAINT.pink, 0.85)}" stop-opacity=".3"/><stop offset=".35" stop-color="${mix(INK.raspberry, PAINT.pink, 0.85)}" stop-opacity="0"/><stop offset=".55" stop-color="${INK.plumDeep}" stop-opacity="0"/><stop offset="1" stop-color="${INK.plumDeep}" stop-opacity=".5"/></linearGradient>
  <radialGradient id="cut-glow"><stop offset="0" stop-color="${INK.lemon}" stop-opacity=".85"/><stop offset=".3" stop-color="${INK.lemon}" stop-opacity=".34"/><stop offset="1" stop-color="${INK.lemon}" stop-opacity="0"/></radialGradient>
</defs>`;

export const SHELTER: Cut = {
  box: "0 0 680 410",
  hand: 1.1,
  of: `<g>${LIGHT}<path d="M40 150H64V396H40Z" fill="${INK.slate}"/>
    <path d="M40 150H64V396H40Z" fill="url(#cut-round)"/>
    <path d="M44.6 156V386" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.6" opacity="0.8"/>
    <path d="M40 150H64V396H40Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.6"/>
    <path d="M40 150H64V396H40Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.7" transform="translate(1.01 1.56)"/>
    <path d="M616 150H640V396H616Z" fill="${INK.slate}"/>
    <path d="M616 150H640V396H616Z" fill="url(#cut-round)"/>
    <path d="M620.6 156V386" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.6" opacity="0.8"/>
    <path d="M616 150H640V396H616Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.6"/>
    <path d="M616 150H640V396H616Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.7" transform="translate(1.01 1.56)"/>
    <g transform="translate(70 284) scale(0.6)"><path d="M48 112H66L72 164H42Z" fill="${INK.slate}"/>
    <path d="M48 112H66L72 164H42Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5"/>
    <path d="M48 112H66L72 164H42Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4" transform="translate(1.1 1.7)"/>
    <path d="M53 118L50 154" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.5" opacity="0.7"/>
    <path d="M32 158H82V168H32Z" fill="${INK.slateDeep}"/>
    <path d="M32 158H82V168H32Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.5"/>
    <path d="M32 158H82V168H32Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.6" transform="translate(0.99 1.53)"/>
    <path d="M201 112H219L225 164H195Z" fill="${INK.slate}"/>
    <path d="M201 112H219L225 164H195Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5"/>
    <path d="M201 112H219L225 164H195Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4" transform="translate(1.1 1.7)"/>
    <path d="M206 118L203 154" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.5" opacity="0.7"/>
    <path d="M185 158H235V168H185Z" fill="${INK.slateDeep}"/>
    <path d="M185 158H235V168H185Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.5"/>
    <path d="M185 158H235V168H185Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.6" transform="translate(0.99 1.53)"/>
    <path d="M354 112H372L378 164H348Z" fill="${INK.slate}"/>
    <path d="M354 112H372L378 164H348Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5"/>
    <path d="M354 112H372L378 164H348Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4" transform="translate(1.1 1.7)"/>
    <path d="M359 118L356 154" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.5" opacity="0.7"/>
    <path d="M338 158H388V168H338Z" fill="${INK.slateDeep}"/>
    <path d="M338 158H388V168H338Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.5"/>
    <path d="M338 158H388V168H338Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.6" transform="translate(0.99 1.53)"/>
    <g filter="url(#cut-thin)"><path d="M20 8Q20 4 26 4H394Q400 4 400 8L406 66H14Z" fill="${INK.steel}"/>
    <path d="M20 8Q20 4 26 4H394Q400 4 400 8L406 66H14Z" fill="url(#cut-down)"/>
    <path d="M34 18H51L51.5 50H33.5Z" fill="${INK.plum}"/>
    <path d="M66.6 18H83.6L84.1 50H66.1Z" fill="${INK.plum}"/>
    <path d="M99.2 18H116.2L116.7 50H98.7Z" fill="${INK.plum}"/>
    <path d="M131.8 18H148.8L149.3 50H131.3Z" fill="${INK.plum}"/>
    <path d="M164.4 18H181.4L181.9 50H163.9Z" fill="${INK.plum}"/>
    <path d="M197 18H214L214.5 50H196.5Z" fill="${INK.plum}"/>
    <path d="M229.6 18H246.6L247.1 50H229.1Z" fill="${INK.plum}"/>
    <path d="M262.2 18H279.2L279.7 50H261.7Z" fill="${INK.plum}"/>
    <path d="M294.8 18H311.8L312.3 50H294.3Z" fill="${INK.plum}"/>
    <path d="M327.4 18H344.4L344.9 50H326.9Z" fill="${INK.plum}"/>
    <path d="M360 18H377L377.5 50H359.5Z" fill="${INK.plum}"/>
    </g><path d="M20 8Q20 4 26 4H394Q400 4 400 8L406 66H14Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5.5"/>
    <path d="M20 8Q20 4 26 4H394Q400 4 400 8L406 66H14Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.4" transform="translate(1.21 1.87)"/>
    <g filter="url(#cut-thin)"><path d="M8 88H412L418 104Q418 114 408 114H12Q2 114 2 104Z" fill="${INK.steel}"/>
    <path d="M24 96H40V102H23Z" fill="${INK.plum}"/>
    <path d="M55.4 96H71.4V102H54.4Z" fill="${INK.plum}"/>
    <path d="M86.8 96H102.8V102H85.8Z" fill="${INK.plum}"/>
    <path d="M118.2 96H134.2V102H117.2Z" fill="${INK.plum}"/>
    <path d="M149.6 96H165.6V102H148.6Z" fill="${INK.plum}"/>
    <path d="M181 96H197V102H180Z" fill="${INK.plum}"/>
    <path d="M212.4 96H228.4V102H211.4Z" fill="${INK.plum}"/>
    <path d="M243.8 96H259.8V102H242.8Z" fill="${INK.plum}"/>
    <path d="M275.2 96H291.2V102H274.2Z" fill="${INK.plum}"/>
    <path d="M306.6 96H322.6V102H305.6Z" fill="${INK.plum}"/>
    <path d="M338 96H354V102H337Z" fill="${INK.plum}"/>
    <path d="M369.4 96H385.4V102H368.4Z" fill="${INK.plum}"/>
    </g><path d="M8 88H412L418 104Q418 114 408 114H12Q2 114 2 104Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5.5"/>
    <path d="M8 88H412L418 104Q418 114 408 114H12Q2 114 2 104Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.4" transform="translate(1.21 1.87)"/>
    <path d="M24 60V92Q24 98 31 98H40" fill="none" stroke="${INK.plumDeep}" stroke-width="14"/>
    <path d="M24 60V92Q24 98 31 98H40" fill="none" stroke="${INK.steel}" stroke-width="6"/>
    <path d="M10 60H42" fill="none" stroke="${INK.plumDeep}" stroke-width="17"/>
    <path d="M10 60H42" fill="none" stroke="${INK.slate}" stroke-width="9"/>
    <path d="M12 57.5H38" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <path d="M142 60V92Q142 98 149 98H158" fill="none" stroke="${INK.plumDeep}" stroke-width="14"/>
    <path d="M142 60V92Q142 98 149 98H158" fill="none" stroke="${INK.steel}" stroke-width="6"/>
    <path d="M128 60H160" fill="none" stroke="${INK.plumDeep}" stroke-width="17"/>
    <path d="M128 60H160" fill="none" stroke="${INK.slate}" stroke-width="9"/>
    <path d="M130 57.5H156" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <path d="M262 60V92Q262 98 269 98H278" fill="none" stroke="${INK.plumDeep}" stroke-width="14"/>
    <path d="M262 60V92Q262 98 269 98H278" fill="none" stroke="${INK.steel}" stroke-width="6"/>
    <path d="M248 60H280" fill="none" stroke="${INK.plumDeep}" stroke-width="17"/>
    <path d="M248 60H280" fill="none" stroke="${INK.slate}" stroke-width="9"/>
    <path d="M250 57.5H276" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <path d="M382 60V92Q382 98 389 98H398" fill="none" stroke="${INK.plumDeep}" stroke-width="14"/>
    <path d="M382 60V92Q382 98 389 98H398" fill="none" stroke="${INK.steel}" stroke-width="6"/>
    <path d="M368 60H400" fill="none" stroke="${INK.plumDeep}" stroke-width="17"/>
    <path d="M368 60H400" fill="none" stroke="${INK.slate}" stroke-width="9"/>
    <path d="M370 57.5H396" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    </g><path d="M396 160V186M570 160V186" fill="none" stroke="${INK.plumDeep}" stroke-width="17"/>
    <path d="M396 160V186M570 160V186" fill="none" stroke="${INK.slate}" stroke-width="9"/>
    <g filter="url(#cut-thin)"><path d="M352 186H614V360Q614 368 606 368H360Q352 368 352 360Z" fill="${INK.bone}"/>
    <path d="M352 186H614V360Q614 368 606 368H360Q352 368 352 360Z" fill="url(#cut-down)"/>
    </g><path d="M352 186H614V360Q614 368 606 368H360Q352 368 352 360Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5.5"/>
    <path d="M352 186H614V360Q614 368 606 368H360Q352 368 352 360Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.4" transform="translate(1.21 1.87)"/>
    <path d="M365 199H601V355H365Z" fill="${INK.plum}"/>
    <path d="M365 199H601V355H365Z" fill="url(#cut-down)" opacity="0.7"/>
    <path d="M365 199H601V355H365Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3"/>
    <path d="M365 199H601V355H365Z" fill="none" stroke="${INK.plumDeep}" stroke-width="2.4" transform="translate(0.66 1.02)"/>
    <path d="M372 251H594M372 303H594" fill="none" stroke="${INK.plumLight}" stroke-width="2.5"/>
    <text x="374" y="240" text-anchor="start" class="display" font-size="43" fill="${INK.boneDim}">6:15</text><text x="592" y="240" text-anchor="end" class="display" font-size="43" fill="${INK.boneDim}">LATE</text><text x="374" y="292" text-anchor="start" class="display" font-size="43" fill="${PAINT.jade}">7:61</text><text x="592" y="292" text-anchor="end" class="display" font-size="43" fill="${PAINT.jade}">ON TIME</text><text x="374" y="344" text-anchor="start" class="display" font-size="43" fill="${INK.boneDim}">8:05</text><text x="592" y="344" text-anchor="end" class="display" font-size="43" fill="${INK.boneDim}">LATE</text><path d="M382 200H448L392 354H366V258Z" fill="${INK.white}" opacity="0.07"/>
    <circle cx="358.5" cy="192.5" r="3.4" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M356.8 191.82Q357.48 190.46 359.18 190.8" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <circle cx="358.5" cy="361" r="3.4" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M356.8 360.32Q357.48 358.96 359.18 359.3" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <circle cx="607.5" cy="192.5" r="3.4" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M605.8 191.82Q606.48 190.46 608.18 190.8" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <circle cx="607.5" cy="361" r="3.4" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M605.8 360.32Q606.48 358.96 608.18 359.3" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <path d="M29 395H75L81 408H23Z" fill="${INK.slate}"/>
    <path d="M29 395H75L81 408H23Z" fill="url(#cut-down)"/>
    <path d="M33 398.5H68" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <path d="M29 395H75L81 408H23Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.6"/>
    <path d="M29 395H75L81 408H23Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.7" transform="translate(1.01 1.56)"/>
    <path d="M605 395H651L657 408H599Z" fill="${INK.slate}"/>
    <path d="M605 395H651L657 408H599Z" fill="url(#cut-down)"/>
    <path d="M609 398.5H644" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <path d="M605 395H651L657 408H599Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.6"/>
    <path d="M605 395H651L657 408H599Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.7" transform="translate(1.01 1.56)"/>
    <g filter="url(#cut-lit)"><path d="M8 40H672V152Q672 160 664 160H16Q8 160 8 152Z" fill="${INK.white}"/>
    <path d="M8 134H672V160H8Z" fill="${INK.boneDim}"/>
    <path d="M8 56H672V136H8Z" fill="${INK.raspberry}"/>
    <path d="M8 56H672V136H8Z" fill="url(#cut-down)" opacity="0.8"/>
    <path d="M18 152Q23.4 149 36 152L33.48 168.5Q31.32 161 29.16 164.6L27 182Q25.56 164 23.4 162.8L20.88 173Z" fill="${INK.cocoa}" opacity="0"/>
    </g><path d="M8 40H672V152Q672 160 664 160H16Q8 160 8 152Z" fill="none" stroke="${INK.plumDeep}" stroke-width="6"/>
    <path d="M8 40H672V152Q672 160 664 160H16Q8 160 8 152Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.8" transform="translate(1.32 2.04)"/>
    <path d="M11 56H669M11 136H669" fill="none" stroke="${INK.plumDeep}" stroke-width="3.5"/>
    <path d="M16 61H664" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.6)}" stroke-width="3.5" opacity="0.9"/>
    <path d="M22 54Q25.9 51 35 54L33.18 76Q31.62 66 30.06 70.8L28.5 94Q27.46 70 25.9 68.4L24.08 82Z" fill="${INK.cocoa}" opacity="0.6"/>
    <path d="M646 54Q649.6 51 658 54L656.32 70.5Q654.88 63 653.44 66.6L652 84Q651.04 66 649.6 64.8L647.92 75Z" fill="${INK.cocoa}" opacity="0.6"/>
    <path d="M23 146Q26.6 143 35 146L33.32 153.15Q31.88 149.9 30.44 151.46L29 159Q28.04 151.2 26.6 150.68L24.92 155.1Z" fill="${INK.cocoa}" opacity="0.6"/>
    <path d="M646 146Q649.6 143 658 146L656.32 153.15Q654.88 149.9 653.44 151.46L652 159Q651.04 151.2 649.6 150.68L647.92 155.1Z" fill="${INK.cocoa}" opacity="0.6"/>
    <circle cx="28" cy="49" r="4.6" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M25.7 48.08Q26.62 46.24 28.92 46.7" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <circle cx="652" cy="49" r="4.6" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M649.7 48.08Q650.62 46.24 652.92 46.7" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <circle cx="28" cy="147" r="4.6" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M25.7 146.08Q26.62 144.24 28.92 144.7" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <circle cx="652" cy="147" r="4.6" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M649.7 146.08Q650.62 144.24 652.92 144.7" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <path d="M120 147l34 0M560 148l22 0M250 49l18 0" fill="none" stroke="${INK.cocoa}" stroke-width="2.4" opacity="0.4"/>
    <g filter="url(#cut-thin)"><path d="M14 24Q14 8 30 8H650Q666 8 666 24V40H14Z" fill="${INK.slate}"/>
    <path d="M14 24Q14 8 30 8H650Q666 8 666 24V40H14Z" fill="url(#cut-down)"/>
    </g><path d="M14 24Q14 8 30 8H650Q666 8 666 24V40H14Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5.5"/>
    <path d="M14 24Q14 8 30 8H650Q666 8 666 24V40H14Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.4" transform="translate(1.21 1.87)"/>
    <path d="M96 12V37" fill="none" stroke="${INK.slateDeep}" stroke-width="3"/>
    <path d="M187 12V37" fill="none" stroke="${INK.slateDeep}" stroke-width="3"/>
    <path d="M278 12V37" fill="none" stroke="${INK.slateDeep}" stroke-width="3"/>
    <path d="M369 12V37" fill="none" stroke="${INK.slateDeep}" stroke-width="3"/>
    <path d="M460 12V37" fill="none" stroke="${INK.slateDeep}" stroke-width="3"/>
    <path d="M551 12V37" fill="none" stroke="${INK.slateDeep}" stroke-width="3"/>
    <path d="M8 41H672V52Q340 47 8 52Z" fill="${INK.plumDeep}" opacity="0.4"/>
    </g>`,
};

export const READER: Cut = {
  box: "0 0 132 440",
  hand: 1.1,
  of: `<g>${LIGHT}<circle cx="66" cy="74" r="150" fill="url(#cut-glow)"/>
    <path d="M56 116H76V428H56Z" fill="${INK.slate}"/>
    <path d="M56 116H76V428H56Z" fill="url(#cut-round)"/>
    <path d="M60.6 122V418" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.6" opacity="0.8"/>
    <path d="M56 116H76V428H56Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.6"/>
    <path d="M56 116H76V428H56Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.7" transform="translate(1.01 1.56)"/>
    <path d="M43 425H89L95 438H37Z" fill="${INK.slate}"/>
    <path d="M43 425H89L95 438H37Z" fill="url(#cut-down)"/>
    <path d="M47 428.5H82" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <path d="M43 425H89L95 438H37Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.6"/>
    <path d="M43 425H89L95 438H37Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.7" transform="translate(1.01 1.56)"/>
    <path d="M50 128H82V138H50Z" fill="${INK.steel}"/>
    <path d="M50 128H82V138H50Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4"/>
    <path d="M50 128H82V138H50Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.2" transform="translate(0.88 1.36)"/>
    <path d="M50 366H82V376H50Z" fill="${INK.steel}"/>
    <path d="M50 366H82V376H50Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4"/>
    <path d="M50 366H82V376H50Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.2" transform="translate(0.88 1.36)"/>
    <path d="M50 104H82L76 118H56Z" fill="${INK.slate}"/>
    <path d="M50 104H82L76 118H56Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.5"/>
    <path d="M50 104H82L76 118H56Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.6" transform="translate(0.99 1.53)"/>
    <path d="M44 46H88L82 100H50Z" fill="${INK.lemon}"/>
    <path d="M52 50H80L76 96H56Z" fill="${INK.white}" opacity="0.75"/>
    <path d="M58 47L61 99M74 47L71 99M47 72H85" fill="none" stroke="${INK.plumDeep}" stroke-width="3.2"/>
    <path d="M44 46H88L82 100H50Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.6"/>
    <path d="M44 46H88L82 100H50Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.7" transform="translate(1.01 1.56)"/>
    <path d="M42 98H90V106H42Z" fill="${INK.slate}"/>
    <path d="M42 98H90V106H42Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.4"/>
    <path d="M42 98H90V106H42Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.5" transform="translate(0.97 1.5)"/>
    <g filter="url(#cut-thin)"><path d="M34 46Q38 24 58 20H74Q94 24 98 46Z" fill="${INK.slate}"/>
    </g><path d="M34 46Q38 24 58 20H74Q94 24 98 46Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5"/>
    <path d="M34 46Q38 24 58 20H74Q94 24 98 46Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4" transform="translate(1.1 1.7)"/>
    <circle cx="66" cy="14" r="6" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="4"/>
    <g filter="url(#cut-lit)"><path d="M22 226Q22 208 40 208H92Q110 208 110 226L116 312Q116 326 103 326H29Q16 326 16 312Z" fill="${PAINT.azure}"/>
    <path d="M22 226Q22 208 40 208H92Q110 208 110 226L116 312Q116 326 103 326H29Q16 326 16 312Z" fill="url(#cut-down)"/>
    </g><path d="M22 226Q22 208 40 208H92Q110 208 110 226L116 312Q116 326 103 326H29Q16 326 16 312Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5.5"/>
    <path d="M22 226Q22 208 40 208H92Q110 208 110 226L116 312Q116 326 103 326H29Q16 326 16 312Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.4" transform="translate(1.21 1.87)"/>
    <path d="M44 286Q60 281 60 265M44 300Q76 295 76 262M44 272Q47 272 47 267" fill="none" stroke="${INK.white}" stroke-width="7"/>
    <circle data-lamp="" cx="93" cy="232" r="8.5" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="3.2"/>
    <path d="M29 308H103V316H29Z" fill="${INK.plumDeep}"/>
    </g>`,
};

export const TOWER: Cut = {
  box: "0 0 344 480",
  hand: 2.4,
  of: `<g>${LIGHT}<path d="M172 262L164 466M222 262L232 466" fill="none" stroke="${INK.plumDeep}" stroke-width="22"/>
    <path d="M172 262L164 466M222 262L232 466" fill="none" stroke="${INK.slateDeep}" stroke-width="13"/>
    <path d="M106 306L294 400M288 306L98 400" fill="none" stroke="${INK.plumDeep}" stroke-width="13.8"/>
    <path d="M106 306L294 400M288 306L98 400" fill="none" stroke="${INK.slateDeep}" stroke-width="7"/>
    <path d="M94 362H300" fill="none" stroke="${INK.plumDeep}" stroke-width="19.8"/>
    <path d="M94 362H300" fill="none" stroke="${INK.slate}" stroke-width="11"/>
    <path d="M100 359H290" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <path d="M114 262L82 466" fill="none" stroke="${INK.plumDeep}" stroke-width="28"/>
    <path d="M114 262L82 466" fill="none" stroke="${INK.slate}" stroke-width="18"/>
    <path d="M109 296L79 452" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <path d="M280 262L312 466" fill="none" stroke="${INK.plumDeep}" stroke-width="28"/>
    <path d="M280 262L312 466" fill="none" stroke="${INK.slate}" stroke-width="18"/>
    <path d="M276 296L305 452" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <path d="M112 316L103 372M108 330L104 356M94 400L89 440M288 320L296 372M300 392L307 436" fill="none" stroke="${INK.slateDeep}" stroke-width="2.2" opacity="0.9"/>
    <path d="M99 278H127L122 304Q110 310 95 306ZM267 278H295L300 304Q286 311 271 306ZM162 278H182L181 300H161ZM214 278H232L234 300H215Z" fill="${INK.plumDeep}" opacity="0.5"/>
    <path d="M61 465H103L109 478H55Z" fill="${INK.slate}"/>
    <path d="M61 465H103L109 478H55Z" fill="url(#cut-down)"/>
    <path d="M65 468.5H96" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <path d="M61 465H103L109 478H55Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.6"/>
    <path d="M61 465H103L109 478H55Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.7" transform="translate(1.01 1.56)"/>
    <path d="M291 465H333L339 478H285Z" fill="${INK.slate}"/>
    <path d="M291 465H333L339 478H285Z" fill="url(#cut-down)"/>
    <path d="M295 468.5H326" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <path d="M291 465H333L339 478H285Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.6"/>
    <path d="M291 465H333L339 478H285Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.7" transform="translate(1.01 1.56)"/>
    <path d="M149 465H179L185 478H143Z" fill="${INK.slate}"/>
    <path d="M149 465H179L185 478H143Z" fill="url(#cut-down)"/>
    <path d="M153 468.5H172" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <path d="M149 465H179L185 478H143Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.6"/>
    <path d="M149 465H179L185 478H143Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.7" transform="translate(1.01 1.56)"/>
    <path d="M217 465H247L253 478H211Z" fill="${INK.slate}"/>
    <path d="M217 465H247L253 478H211Z" fill="url(#cut-down)"/>
    <path d="M221 468.5H240" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <path d="M217 465H247L253 478H211Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.6"/>
    <path d="M217 465H247L253 478H211Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.7" transform="translate(1.01 1.56)"/>
    <circle cx="96" cy="362" r="4.5" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M93.75 361.1Q94.65 359.3 96.9 359.75" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <circle cx="298" cy="362" r="4.5" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M295.75 361.1Q296.65 359.3 298.9 359.75" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <circle cx="196" cy="353" r="4.5" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M193.75 352.1Q194.65 350.3 196.9 350.75" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <path d="M76 404Q79.9 401 89 404L87.18 422.7Q85.62 414.2 84.06 418.28L82.5 438Q81.46 417.6 79.9 416.24L78.08 427.8Z" fill="${INK.cocoa}" opacity="0.55"/>
    <path d="M301 398Q304.6 395 313 398L311.32 420Q309.88 410 308.44 414.8L307 438Q306.04 414 304.6 412.4L302.92 426Z" fill="${INK.cocoa}" opacity="0.5"/>
    <g filter="url(#cut-lit)"><path d="M80 100H306L300 262Q193 276 86 262Z" fill="${PAINT.azure}"/>
    <path d="M110 100L140 100L142.7 274L114.2 274ZM200 100L230 100L228.2 274L199.7 274Z" fill="${INK.plumDeep}" opacity="0.2"/>
    <path d="M140 100L170 100L171.2 274L142.7 274Z" fill="${INK.white}" opacity="0.12"/>
    <path d="M260 100L284 100L279.4 274L256.6 274Z" fill="${INK.plumDeep}" opacity="0.1"/>
    <path d="M80 100H306L300 262Q193 276 86 262Z" fill="url(#cut-round)"/>
    <path d="M110 102L114.2 272" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.4)}" stroke-width="2.8"/>
    <path d="M140 102L142.7 272" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.4)}" stroke-width="2.8"/>
    <path d="M170 102L171.2 272" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.4)}" stroke-width="2.8"/>
    <path d="M200 102L199.7 272" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.4)}" stroke-width="2.8"/>
    <path d="M230 102L228.2 272" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.4)}" stroke-width="2.8"/>
    <path d="M260 102L256.6 272" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.4)}" stroke-width="2.8"/>
    <path d="M284 102L279.4 272" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.4)}" stroke-width="2.8"/>
    <path d="M113 126L117.2 262" fill="none" stroke="${mix(INK.white, PAINT.azure, 0.5)}" stroke-width="1.6" opacity="0.55"/>
    <path d="M143 126L145.7 262" fill="none" stroke="${mix(INK.white, PAINT.azure, 0.5)}" stroke-width="1.6" opacity="0.55"/>
    <path d="M173 126L174.2 262" fill="none" stroke="${mix(INK.white, PAINT.azure, 0.5)}" stroke-width="1.6" opacity="0.55"/>
    <path d="M203 126L202.7 262" fill="none" stroke="${mix(INK.white, PAINT.azure, 0.5)}" stroke-width="1.6" opacity="0.55"/>
    <path d="M122 150Q124.5 167.6 122 194" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M130 176Q132.5 190.4 130 212" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M150 160Q152.5 170.4 150 186" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M187 148Q189.5 172 187 208" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M209 176Q211.5 189.6 209 210" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M220 152Q222.5 162.4 220 178" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M244 150Q246.5 169.2 244 198" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M271 164Q273.5 180 271 204" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M96 160Q98.5 178.4 96 206" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M143 226L149 208L160 204L167 214L168 238H144Z" fill="${mix(INK.cocoa, PAINT.azure, 0.3)}" opacity="0.7"/>
    <path d="M203 146H227L224 158L214 163L206 157Z" fill="${mix(INK.cocoa, PAINT.azure, 0.35)}" opacity="0.55"/>
    <path d="M235 192L254 188L256 205L247 211L238 206Z" fill="${mix(INK.cocoa, PAINT.azure, 0.35)}" opacity="0.55"/>
    <path d="M206 240Q214 250 210 274H222Q226 252 220 240Z" fill="${INK.plumDeep}" opacity="0.22"/>
    <path d="M76 96H310V130Q193 152 76 130Z" fill="${INK.plumDeep}" opacity="0.5"/>
    </g><path d="M80 100H306L300 262Q193 276 86 262Z" fill="none" stroke="${INK.plumDeep}" stroke-width="6"/>
    <path d="M80 100H306L300 262Q193 276 86 262Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.8" transform="translate(1.32 2.04)"/>
    <g filter="url(#cut-thin)"><path d="M77 128Q193 141 308 128L307.4 145Q193 158 77.6 145Z" fill="${INK.steel}"/>
    <path d="M77 128Q193 141 308 128L307.4 145Q193 158 77.6 145Z" fill="url(#cut-round)"/>
    </g><path d="M78 146Q193 159 307 146V153Q193 166 78 153Z" fill="${INK.plumDeep}" opacity="0.34"/>
    <path d="M77 128Q193 141 308 128L307.4 145Q193 158 77.6 145Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.4"/>
    <path d="M77 128Q193 141 308 128L307.4 145Q193 158 77.6 145Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.5" transform="translate(0.97 1.5)"/>
    <g filter="url(#cut-thin)"><path d="M81 214Q193 227 304 214L303.4 231Q193 244 81.6 231Z" fill="${INK.steel}"/>
    <path d="M81 214Q193 227 304 214L303.4 231Q193 244 81.6 231Z" fill="url(#cut-round)"/>
    </g><path d="M82 232Q193 245 303 232V239Q193 252 82 239Z" fill="${INK.plumDeep}" opacity="0.34"/>
    <path d="M81 214Q193 227 304 214L303.4 231Q193 244 81.6 231Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.4"/>
    <path d="M81 214Q193 227 304 214L303.4 231Q193 244 81.6 231Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.5" transform="translate(0.97 1.5)"/>
    <path d="M118 151Q122.2 148 132 151L130.04 167.5Q128.36 160 126.68 163.6L125 181Q123.88 163 122.2 161.8L120.24 172Z" fill="${INK.cocoa}" opacity="0.6"/>
    <path d="M238 151Q241.6 148 250 151L248.32 163.1Q246.88 157.6 245.44 160.24L244 173Q243.04 159.8 241.6 158.92L239.92 166.4Z" fill="${INK.cocoa}" opacity="0.55"/>
    <path d="M180 240Q184.2 237 194 240L192.04 253.2Q190.36 247.2 188.68 250.08L187 264Q185.88 249.6 184.2 248.64L182.24 256.8Z" fill="${INK.cocoa}" opacity="0.6"/>
    <path d="M276 235Q279.6 232 288 235L286.32 249.3Q284.88 242.8 283.44 245.92L282 261Q281.04 245.4 279.6 244.36L277.92 253.2Z" fill="${INK.cocoa}" opacity="0.55"/>
    <circle cx="124" cy="142" r="4.2" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M121.9 141.16Q122.74 139.48 124.84 139.9" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <circle cx="244" cy="142" r="4.2" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M241.9 141.16Q242.74 139.48 244.84 139.9" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <circle cx="186" cy="229" r="4.2" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M183.9 228.16Q184.74 226.48 186.84 226.9" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <circle cx="278" cy="226" r="4.2" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M275.9 225.16Q276.74 223.48 278.84 223.9" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <g filter="url(#cut-thin)"><path d="M68 258Q193 274 318 258V276Q193 294 68 276Z" fill="${INK.slate}"/>
    <path d="M193 266Q270 266 318 258V276Q270 284 193 285Z" fill="${INK.plumDeep}" opacity="0.3"/>
    <path d="M110 266l26 2M210 274l30 -1M268 268l20 -2" fill="none" stroke="${INK.slateDeep}" stroke-width="2.4"/>
    </g><path d="M68 258Q193 274 318 258V276Q193 294 68 276Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5.5"/>
    <path d="M68 258Q193 274 318 258V276Q193 294 68 276Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.4" transform="translate(1.21 1.87)"/>
    <g filter="url(#cut-lit)"><path d="M196 12L49.9 107.1L74.7 109.8L75.4 109.2L98.2 112.7L97.5 113.3L121.2 114.7L121.3 114.6L143.7 119L144.1 118.2L165 118.4L165.5 116.5L189.3 120.8L189.3 120.4L203.3 121.2L203.2 120.8L229.9 117.7L230.2 118.8L258.1 117.9L256.9 115.8L279 117.5L279 117.5L304.4 114.6L300.7 111.1L317.2 110.8L316.5 110.2L343.3 106.6Z" fill="${INK.slate}"/>
    <path d="M74.8 90.8L94.5 93.8L74.7 109.8L49.9 107.1ZM153.2 99.6L170.3 100.4L165 118.4L144.1 118.2ZM115.5 79.4L133.6 81.5L118.7 98.2L92.3 98.8ZM165.6 84L186.1 84.7L183.6 102.8L156.7 105.2ZM120.1 61.4L133.9 63.5L113 80.8L90.8 80.5ZM133.9 63.5L155.3 65.8L140.5 85.3L110.9 82.6ZM159.2 47.3L177.4 48.9L165.8 71.9L138.1 67.5ZM177.4 48.9L191.1 49.4L188 73.1L166.9 69.7ZM171.2 28.2L182 29.5L165.2 50.5L139 49.1Z" fill="${mix(INK.slate, INK.brim, 0.1)}"/>
    <path d="M94.5 93.8L114.1 96.3L98.2 112.7L75.4 109.2ZM170.3 100.4L190.5 100.8L189.3 120.8L165.5 116.5ZM96.7 76.6L115.5 79.4L91.8 99.2L71.6 93ZM186.1 84.7L203.9 84.7L206.2 106.1L183.2 106ZM169.4 66.9L190 67.6L187.8 87.8L159.6 86.9ZM190 67.6L205.7 67.5L209.4 88.6L187.6 90.2ZM205.7 67.5L223.4 66.9L232.9 85.9L209.2 87.3ZM144.9 45.2L159.2 47.3L138.1 67.5L114.1 65.3Z" fill="${INK.slate}"/>
    <path d="M114.1 96.3L133.3 98.1L121.2 114.7L97.5 113.3ZM133.3 98.1L153.2 99.6L143.7 119L121.3 114.6ZM133.6 81.5L152.6 83.2L140.8 102.6L117.4 99.6ZM182 29.5L191.8 30.1L186.1 54.8L165.3 50.4Z" fill="${mix(INK.slate, INK.steel, 0.25)}"/>
    <path d="M190.5 100.8L201.9 100.8L203.3 121.2L189.3 120.4ZM201.9 100.8L224.3 100.3L229.9 117.7L203.2 120.8ZM203.9 84.7L225.2 84.1L233.7 105L206 104.2ZM191.1 49.4L206.6 49.3L212.7 70.8L188.2 71.5ZM206.6 49.3L218 48.7L225.8 61.8L210.4 62.6ZM191.8 30.1L202.2 30.1L209.8 51.9L186.1 54.7ZM202.2 30.1L210.5 29.5L226.9 49.3L210.1 52.9Z" fill="${mix(INK.plumDeep, INK.slate, 0.9)}"/>
    <path d="M224.3 100.3L247.1 99.1L258.1 117.9L230.2 118.8ZM247.1 99.1L263.5 97.8L279 117.5L256.9 115.8ZM225.2 84.1L239.3 83.3L249.9 100.7L233.5 104.5ZM223.4 66.9L237.4 65.8L253.1 86.3L234.5 89Z" fill="${mix(INK.plumDeep, INK.slate, 0.75)}"/>
    <path d="M263.5 97.8L284.4 95.7L304.4 114.6L279 117.5ZM296.7 94.1L318.8 90.8L343.3 106.6L316.5 110.2ZM239.3 83.3L259.9 81.5L275.2 98.2L251.8 103.8ZM259.9 81.5L275.7 79.6L297.2 97.8L275.9 98.9ZM275.7 79.6L296.6 76.6L322.6 93.3L299.1 99.4ZM237.4 65.8L255.7 63.9L277.5 82.8L251.4 84.1ZM218 48.7L232.9 47.3L255.8 69.2L231.3 71.1ZM210.5 29.5L221.2 28.2L251.5 47.6L229.5 52.5Z" fill="${mix(INK.plumDeep, INK.slate, 0.6)}"/>
    <path d="M284.4 95.7L296.7 94.1L317.2 110.8L300.7 111.1ZM255.7 63.9L273 61.4L300.9 79.3L275.8 81.3ZM232.9 47.3L247.8 45.2L279.4 65.6L252.4 65.9Z" fill="${mix(INK.plumDeep, INK.slate, 0.5)}"/>
    <path d="M152.6 83.2L165.6 84L161 95.1L145.9 94.2ZM155.3 65.8L169.4 66.9L159.8 86.5L139.5 86.7Z" fill="${mix(INK.slateDeep, INK.steel, 0.5)}"/>
    </g><path d="M49.9 107.1L74.7 109.8M90.8 96.8L75.4 109.2M75.4 109.2L98.2 112.7M111.2 99.3L97.5 113.3M97.5 113.3L121.2 114.7M131 101.2L121.3 114.6M121.3 114.6L143.7 119M151.6 102.7L144.1 118.2M144.1 118.2L165 118.4M169.3 103.5L165.5 116.5M165.5 116.5L189.3 120.8M190.3 104L189.3 120.4M189.3 120.4L203.3 121.2M202.1 104L203.2 120.8M203.2 120.8L229.9 117.7M225.3 103.5L230.2 118.8M230.2 118.8L258.1 117.9M248.9 102.2L256.9 115.8M256.9 115.8L279 117.5M265.9 100.9L279 117.5M279 117.5L304.4 114.6M287.6 98.7L300.7 111.1M300.7 111.1L317.2 110.8M300.4 97.1L316.5 110.2M316.5 110.2L343.3 106.6M71.6 93L91.8 99.2M111.9 82.4L92.3 98.8M92.3 98.8L118.7 98.2M130.9 84.6L117.4 99.6M117.4 99.6L140.8 102.6M150.7 86.3L145.9 94.2M145.9 94.2L161 95.1M164.3 87.2L156.7 105.2M156.7 105.2L183.6 102.8M185.7 87.9L183.2 106M183.2 106L206.2 106.1M204.2 87.9L206 104.2M206 104.2L233.7 105M226.5 87.3L233.5 104.5M233.5 104.5L249.9 100.7M241.2 86.4L251.8 103.8M251.8 103.8L275.2 98.2M262.7 84.5L275.9 98.9M275.9 98.9L297.2 97.8M279.3 82.6L299.1 99.4M299.1 99.4L322.6 93.3M90.8 80.5L113 80.8M130.4 66.4L110.9 82.6M110.9 82.6L140.5 85.3M152.9 68.9L139.5 86.7M139.5 86.7L159.8 86.5M167.8 70L159.6 86.9M159.6 86.9L187.8 87.8M189.7 70.8L187.6 90.2M187.6 90.2L209.4 88.6M206.3 70.7L209.2 87.3M209.2 87.3L232.9 85.9M225 70L234.5 89M234.5 89L253.1 86.3M239.8 68.9L251.4 84.1M251.4 84.1L277.5 82.8M259.2 66.9L275.8 81.3M275.8 81.3L300.9 79.3M114.1 65.3L138.1 67.5M156.1 50.3L138.1 67.5M138.1 67.5L165.8 71.9M175.8 52L166.9 69.7M166.9 69.7L188 73.1M190.7 52.6L188.2 71.5M188.2 71.5L212.7 70.8M207.5 52.5L210.4 62.6M210.4 62.6L225.8 61.8M219.8 51.8L231.3 71.1M231.3 71.1L255.8 69.2M236.1 50.3L252.4 65.9M252.4 65.9L279.4 65.6M139 49.1L165.2 50.5M179.5 32.6L165.3 50.4M165.3 50.4L186.1 54.8M191.1 33.3L186.1 54.7M186.1 54.7L209.8 51.9M203.3 33.3L210.1 52.9M210.1 52.9L226.9 49.3M213.1 32.6L229.5 52.5M229.5 52.5L251.5 47.6" fill="none" stroke="${INK.plumDeep}" stroke-width="2.4" opacity="0.85"/>
    <path d="M70.3 95.5L85.9 97.8M91 98.5L106.6 100.5M111.7 101.1L126.8 102.5M131.9 103L147.8 104.1M152.9 104.4L165.8 105M170.9 105.2L187.1 105.6M192.3 105.6L199.1 105.6M91.8 81.2L107.6 83.5M111.8 84.1L127 85.9M131.2 86.3L147.2 87.7M165.3 88.8L182.9 89.4M187.1 89.5L201.8 89.6M114.8 65.9L126.6 67.7M129.9 68.1L149.7 70.3M153.1 70.6L165.1 71.5M168.4 71.7L187.5 72.4M139.3 49.7L153.1 51.6M155.4 51.9L173.6 53.5M175.9 53.7L189.1 54.2M165.1 32.5L177.5 34.1M178.8 34.2L189.9 34.9" fill="none" stroke="${mix(INK.steel, PAINT.pink, 0.35)}" stroke-width="2" opacity="0.6"/>
    <path d="M196 12L49.9 107.1L74.7 109.8L75.4 109.2L98.2 112.7L97.5 113.3L121.2 114.7L121.3 114.6L143.7 119L144.1 118.2L165 118.4L165.5 116.5L189.3 120.8L189.3 120.4L203.3 121.2L203.2 120.8L229.9 117.7L230.2 118.8L258.1 117.9L256.9 115.8L279 117.5L279 117.5L304.4 114.6L300.7 111.1L317.2 110.8L316.5 110.2L343.3 106.6Z" fill="none" stroke="${INK.plumDeep}" stroke-width="6"/>
    <path d="M196 12L49.9 107.1L74.7 109.8L75.4 109.2L98.2 112.7L97.5 113.3L121.2 114.7L121.3 114.6L143.7 119L144.1 118.2L165 118.4L165.5 116.5L189.3 120.8L189.3 120.4L203.3 121.2L203.2 120.8L229.9 117.7L230.2 118.8L258.1 117.9L256.9 115.8L279 117.5L279 117.5L304.4 114.6L300.7 111.1L317.2 110.8L316.5 110.2L343.3 106.6Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.8" transform="translate(1.32 2.04)"/>
    <g filter="url(#cut-thin)"><path d="M184 14Q184 2 196 2Q208 2 208 14Q202 20 196 20Q190 20 184 14Z" fill="${INK.steel}"/>
    </g><path d="M184 14Q184 2 196 2Q208 2 208 14Q202 20 196 20Q190 20 184 14Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.4"/>
    <path d="M184 14Q184 2 196 2Q208 2 208 14Q202 20 196 20Q190 20 184 14Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.5" transform="translate(0.97 1.5)"/>
    <path d="M40 116V212" fill="none" stroke="${INK.plumDeep}" stroke-width="3"/>
    <path d="M86 202H54Q26 202 24 232L22 254" fill="none" stroke="${INK.plumDeep}" stroke-width="29"/>
    <path d="M86 202H54Q26 202 24 232L22 254" fill="none" stroke="${INK.steel}" stroke-width="18"/>
    <path d="M84 195H54Q24 196 18 226" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <path d="M80 209H58Q36 210 33 236L32 250" fill="none" stroke="${INK.plumDeep}" stroke-width="4" opacity="0.3"/>
    <g filter="url(#cut-thin)"><path d="M4 250H40L45 270H-1Z" fill="${INK.slate}"/>
    </g><path d="M4 250H40L45 270H-1Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5"/>
    <path d="M4 250H40L45 270H-1Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4" transform="translate(1.1 1.7)"/>
    <circle cx="40" cy="213" r="5.5" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="3"/>
    <path d="M60 208Q64.2 205 74 208L72.04 216.8Q70.36 212.8 68.68 214.72L67 224Q65.88 214.4 64.2 213.76L62.24 219.2Z" fill="${INK.cocoa}" opacity="0.55"/>
    </g>`,
};

/** The drop at the spout's mouth, a drawing of its own (its place on the tower is its box's), for it falls. */
export const DROP: Cut = {
  box: "3 280 38 40",
  of: `<g><path d="M22 284Q37 308 22 314Q7 308 22 284Z" fill="${PAINT.azure}"/>
    <path d="M22 284Q37 308 22 314Q7 308 22 284Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4"/>
    <path d="M22 284Q37 308 22 314Q7 308 22 284Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.2" transform="translate(0.88 1.36)"/>
    <path d="M18 301Q17 307 22 308" fill="none" stroke="${INK.white}" stroke-width="2.5"/></g>`,
};

/** What it leaves on the platform for a moment. */
export const WET: Cut = {
  box: "0 0 52 16",
  of: `<ellipse cx="26" cy="8" rx="22" ry="5" fill="${PAINT.azure}" stroke="${INK.plumDeep}" stroke-width="4"/><path d="M14 7Q24 4.5 34 5.5" fill="none" stroke="${INK.white}" stroke-width="2"/>`,
};

export const SHED: Cut = {
  box: "0 0 472 412",
  hand: 1.7,
  of: `<g>${LIGHT}<g filter="url(#cut-lit)"><path d="M30 156L236 26L442 156V408H30Z" fill="${mix(INK.plumLight, INK.slate, 0.6)}"/>
    <path d="M30 156L60 137.1L60 408L30 408ZM381 117.5L412 137.1L412 408L381 408Z" fill="${mix(INK.plumLight, INK.slate, 0.6)}"/>
    <path d="M60 137.1L88 119.4L88 408L60 408Z" fill="${mix(INK.plum, INK.steel, 0.45)}"/>
    <path d="M88 119.4L119 99.8L119 408L88 408Z" fill="${mix(INK.plumLight, INK.slateDeep, 0.5)}"/>
    <path d="M119 99.8L150 80.3L150 408L119 408Z" fill="${mix(INK.plum, INK.steel, 0.35)}"/>
    <path d="M150 80.3L176 63.9L176 408L150 408Z" fill="${mix(INK.plum, INK.steel, 0.5)}"/>
    <path d="M176 63.9L206 44.9L206 408L176 408Z" fill="${mix(INK.plumDeep, INK.brim, 0.25)}"/>
    <path d="M206 44.9L236 26L236 408L206 408Z" fill="${mix(INK.plum, INK.steel, 0.4)}"/>
    <path d="M236 26L264 43.7L264 408L236 408Z" fill="${mix(INK.plumDeep, INK.brim, 0.25)}"/>
    <path d="M264 43.7L295 63.2L295 408L264 408Z" fill="${mix(INK.plum, INK.steel, 0.4)}"/>
    <path d="M295 63.2L322 80.3L322 408L295 408Z" fill="${mix(INK.plumLight, INK.slateDeep, 0.5)}"/>
    <path d="M322 80.3L350 97.9L350 408L322 408Z" fill="${mix(INK.plumLight, INK.slate, 0.5)}"/>
    <path d="M350 97.9L381 117.5L381 408L350 408Z" fill="${mix(INK.plumLight, INK.slateDeep, 0.55)}"/>
    <path d="M412 137.1L442 156L442 408L412 408Z" fill="${mix(INK.plumLight, INK.slateDeep, 0.5)}"/>
    <path d="M30 156L236 26L442 156V408H30Z" fill="url(#cut-down)" opacity="0.7"/>
    <path d="M57.8 139.1L62.2 139.1L60.8 406L59.2 406ZM86.9 121.4L89.1 121.4L90.1 406L85.9 406ZM116.8 101.8L121.2 101.8L119.9 406L118.1 406ZM149.3 82.3L150.7 82.3L152.1 406L147.9 406ZM173.5 65.9L178.5 65.9L176.9 406L175.1 406ZM205.4 46.9L206.6 46.9L207.9 406L204.1 406ZM233.5 28L238.5 28L236.6 406L235.4 406ZM263.1 45.7L264.9 45.7L265.6 406L262.4 406ZM292.3 65.2L297.7 65.2L296.1 406L293.9 406ZM321.1 82.3L322.9 82.3L324.2 406L319.8 406ZM348.5 99.9L351.5 99.9L350.7 406L349.3 406ZM380.1 119.5L381.9 119.5L382.6 406L379.4 406ZM410.2 139.1L413.8 139.1L412.7 406L411.3 406Z" fill="${mix(INK.plum, INK.slateDeep, 0.3)}"/>
    <path d="M64 181V392M92 163V392M123 144V392M385 166V330M416 185V330" fill="none" stroke="${mix(INK.slateDeep, PAINT.pink, 0.55)}" stroke-width="2" opacity="0.5"/>
    <path d="M44 240Q46.5 264 44 300" fill="none" stroke="${mix(INK.plum, INK.slate, 0.35)}" stroke-width="1.8" opacity="0.75"/>
    <path d="M52 210Q54.5 226 52 250" fill="none" stroke="${mix(INK.plum, INK.slate, 0.35)}" stroke-width="1.8" opacity="0.75"/>
    <path d="M74 262Q76.5 290 74 332" fill="none" stroke="${mix(INK.plum, INK.slate, 0.35)}" stroke-width="1.8" opacity="0.75"/>
    <path d="M80 340Q82.5 360 80 390" fill="none" stroke="${mix(INK.plum, INK.slate, 0.35)}" stroke-width="1.8" opacity="0.75"/>
    <path d="M104 210Q106.5 228.4 104 256" fill="none" stroke="${mix(INK.plum, INK.slate, 0.35)}" stroke-width="1.8" opacity="0.75"/>
    <path d="M110 226Q112.5 238 110 256" fill="none" stroke="${mix(INK.plum, INK.slate, 0.35)}" stroke-width="1.8" opacity="0.75"/>
    <path d="M362 232Q364.5 249.6 362 276" fill="none" stroke="${mix(INK.plum, INK.slate, 0.35)}" stroke-width="1.8" opacity="0.75"/>
    <path d="M366 300Q368.5 316 366 340" fill="none" stroke="${mix(INK.plum, INK.slate, 0.35)}" stroke-width="1.8" opacity="0.75"/>
    <path d="M394 240Q396.5 268 394 310" fill="none" stroke="${mix(INK.plum, INK.slate, 0.35)}" stroke-width="1.8" opacity="0.75"/>
    <path d="M398 330Q400.5 346 398 370" fill="none" stroke="${mix(INK.plum, INK.slate, 0.35)}" stroke-width="1.8" opacity="0.75"/>
    <path d="M426 250Q428.5 270 426 300" fill="none" stroke="${mix(INK.plum, INK.slate, 0.35)}" stroke-width="1.8" opacity="0.75"/>
    <path d="M424 330Q426.5 347.6 424 374" fill="none" stroke="${mix(INK.plum, INK.slate, 0.35)}" stroke-width="1.8" opacity="0.75"/>
    <path d="M206 72Q208.5 82.4 206 98" fill="none" stroke="${mix(INK.plum, INK.slate, 0.35)}" stroke-width="1.8" opacity="0.75"/>
    <path d="M272 66Q274.5 78 272 96" fill="none" stroke="${mix(INK.plum, INK.slate, 0.35)}" stroke-width="1.8" opacity="0.75"/>
    <path d="M300 96Q302.5 104 300 116" fill="none" stroke="${mix(INK.plum, INK.slate, 0.35)}" stroke-width="1.8" opacity="0.75"/>
    <path d="M164 104Q166.5 111.2 164 122" fill="none" stroke="${mix(INK.plum, INK.slate, 0.35)}" stroke-width="1.8" opacity="0.75"/>
    <path d="M42.5 318Q42.5 312 46 312Q49.5 312 49.5 318Q49.5 324 46 324Q42.5 324 42.5 318Z" fill="${mix(INK.plumDeep, INK.brim, 0.1)}" opacity="0.85"/>
    <path d="M423.5 232Q423.5 226 427 226Q430.5 226 430.5 232Q430.5 238 427 238Q423.5 238 423.5 232Z" fill="${mix(INK.plumDeep, INK.brim, 0.1)}" opacity="0.85"/>
    <path d="M132.5 206Q132.5 200 136 200Q139.5 200 139.5 206Q139.5 212 136 212Q132.5 212 132.5 206Z" fill="${mix(INK.plumDeep, INK.brim, 0.1)}" opacity="0.85"/>
    <path d="M30 408V372Q42 360 54 374Q64 352 78 370Q92 362 112 380V408ZM360 408V378Q376 358 388 374Q404 350 418 368Q430 356 442 372V408Z" fill="${INK.plumDeep}" opacity="0.26"/>
    <path d="M30 156L236 26L442 156V206L236 74L30 206Z" fill="${INK.plumDeep}" opacity="0.3"/>
    <path d="M30 156L236 26L442 156V194L236 62L30 194Z" fill="${INK.plumDeep}" opacity="0.42"/>
    <path d="M360 238Q360 126 236 126Q300 116 340 146Q378 176 380 244V408H360Z" fill="${INK.plumDeep}" opacity="0.3"/>
    <path d="M38 196Q41.6 193 50 196L48.32 212.5Q46.88 205 45.44 208.6L44 226Q43.04 208 41.6 206.8L39.92 217Z" fill="${INK.cocoa}" opacity="0.5"/>
    <path d="M418 196Q421.9 193 431 196L429.18 214.7Q427.62 206.2 426.06 210.28L424.5 230Q423.46 209.6 421.9 208.24L420.08 219.8Z" fill="${INK.cocoa}" opacity="0.5"/>
    </g><path d="M30 156L236 26L442 156V408H30Z" fill="none" stroke="${INK.plumDeep}" stroke-width="6"/>
    <path d="M30 156L236 26L442 156V408H30Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.8" transform="translate(1.32 2.04)"/>
    <path d="M404 292L444 276L446 294L407 311Z" fill="${mix(INK.white, INK.cocoa, 0.7)}"/>
    <path d="M412 296L438 285" fill="none" stroke="${mix(INK.plumDeep, INK.cocoa, 0.6)}" stroke-width="1.8" opacity="0.8"/>
    <path d="M404 292L444 276L446 294L407 311Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.6"/>
    <path d="M404 292L444 276L446 294L407 311Z" fill="none" stroke="${INK.plumDeep}" stroke-width="2.9" transform="translate(0.79 1.22)"/>
    <circle cx="411" cy="301" r="2" fill="${INK.plumDeep}"/>
    <circle cx="440" cy="287" r="2" fill="${INK.plumDeep}"/>
    <path d="M138 408V240Q138 153 236 153Q334 153 334 240V408Z" fill="${INK.plumDeep}"/>
    <path d="M160 408V270Q160 194 236 194Q312 194 312 270V408Z" fill="${INK.plum}"/>
    <ellipse cx="236" cy="300" rx="96" ry="140" fill="url(#cut-glow)" opacity=".62"/>
    <path d="M194 334H278V340H194Z" fill="${INK.cocoa}"/>
    <path d="M194 334H278V340H194Z" fill="none" stroke="${INK.plumDeep}" stroke-width="2.6"/>
    <path d="M194 334H278V340H194Z" fill="none" stroke="${INK.plumDeep}" stroke-width="2.1" transform="translate(0.57 0.88)"/>
    <path d="M199 336H270" fill="none" stroke="${mix(INK.cocoa, INK.lemon, 0.5)}" stroke-width="1.8" opacity="0.7"/>
    <path d="M185 352H287V359H185Z" fill="${INK.cocoa}"/>
    <path d="M185 352H287V359H185Z" fill="none" stroke="${INK.plumDeep}" stroke-width="2.6"/>
    <path d="M185 352H287V359H185Z" fill="none" stroke="${INK.plumDeep}" stroke-width="2.1" transform="translate(0.57 0.88)"/>
    <path d="M190 354H279" fill="none" stroke="${mix(INK.cocoa, INK.lemon, 0.5)}" stroke-width="1.8" opacity="0.7"/>
    <path d="M175 373H297V382H175Z" fill="${INK.cocoa}"/>
    <path d="M175 373H297V382H175Z" fill="none" stroke="${INK.plumDeep}" stroke-width="2.6"/>
    <path d="M175 373H297V382H175Z" fill="none" stroke="${INK.plumDeep}" stroke-width="2.1" transform="translate(0.57 0.88)"/>
    <path d="M180 375H289" fill="none" stroke="${mix(INK.cocoa, INK.lemon, 0.5)}" stroke-width="1.8" opacity="0.7"/>
    <path d="M163 394H309V404H163Z" fill="${INK.cocoa}"/>
    <path d="M163 394H309V404H163Z" fill="none" stroke="${INK.plumDeep}" stroke-width="2.6"/>
    <path d="M163 394H309V404H163Z" fill="none" stroke="${INK.plumDeep}" stroke-width="2.1" transform="translate(0.57 0.88)"/>
    <path d="M168 396H301" fill="none" stroke="${mix(INK.cocoa, INK.lemon, 0.5)}" stroke-width="1.8" opacity="0.7"/>
    <path d="M219 320L182 408M253 320L290 408" fill="none" stroke="${INK.plumDeep}" stroke-width="13.5"/>
    <path d="M219 320L182 408M253 320L290 408" fill="none" stroke="${INK.steel}" stroke-width="6.5"/>
    <path d="M217 322L181 405" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <path d="M236 156V206" fill="none" stroke="${INK.plumDeep}" stroke-width="6"/>
    <path d="M236 156V206" fill="none" stroke="${INK.steel}" stroke-width="2.4"/>
    <g filter="url(#cut-thin)"><path d="M214 230Q216 206 236 206Q256 206 258 230Z" fill="${INK.slate}"/>
    </g><path d="M214 230Q216 206 236 206Q256 206 258 230Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4"/>
    <path d="M214 230Q216 206 236 206Q256 206 258 230Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.2" transform="translate(0.88 1.36)"/>
    <path d="M221 231H251Q248 246 236 246Q224 246 221 231Z" fill="${INK.lemon}"/>
    <path d="M221 231H251Q248 246 236 246Q224 246 221 231Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3"/>
    <path d="M221 231H251Q248 246 236 246Q224 246 221 231Z" fill="none" stroke="${INK.plumDeep}" stroke-width="2.4" transform="translate(0.66 1.02)"/>
    <g filter="url(#cut-lit)"><path d="M112 408V238Q112 126 236 126Q360 126 360 238V408H334V240Q334 153 236 153Q138 153 138 240V408Z" fill="${INK.bone}"/>
    <path d="M112 238L112.7 221.8L114.8 206.9L118.3 193.3L123.2 180.9L146.8 195.6L143 205.3L140.2 215.9L138.6 227.4L138 240Z" fill="${INK.white}" opacity="0.3"/>
    <path d="M123.2 180.9L129 170.5L136 161.1L144.3 152.9L153.7 145.8L171 168.3L163.5 173.9L157 180.3L151.4 187.5L146.8 195.6Z" fill="${INK.plumDeep}" opacity="0.14"/>
    <path d="M153.7 145.8L164.4 139.7L176.3 134.8L189.4 130.9L203.7 128.2L210.5 154.7L199.2 156.8L188.8 159.8L179.4 163.7L171 168.3Z" fill="${INK.white}" opacity="0.16"/>
    <path d="M203.7 128.2L211.3 127.2L219.2 126.5L227.5 126.1L236 126L236 153L229.3 153.1L222.8 153.4L216.5 154L210.5 154.7Z" fill="${INK.plumDeep}" opacity="0.06"/>
    <path d="M360 238L359.3 221.8L357.2 206.9L353.7 193.3L348.8 180.9L325.2 195.6L329 205.3L331.8 215.9L333.4 227.4L334 240Z" fill="${INK.plumDeep}" opacity="0.2"/>
    <path d="M348.8 180.9L343 170.5L336 161.1L327.7 152.9L318.3 145.8L301 168.3L308.5 173.9L315 180.3L320.6 187.5L325.2 195.6Z" fill="${INK.plumDeep}" opacity="0.04"/>
    <path d="M318.3 145.8L307.6 139.7L295.7 134.8L282.6 130.9L268.3 128.2L261.5 154.7L272.8 156.8L283.2 159.8L292.6 163.7L301 168.3Z" fill="${INK.plumDeep}" opacity="0.24"/>
    <path d="M268.3 128.2L260.7 127.2L252.8 126.5L244.5 126.1L236 126L236 153L242.7 153.1L249.2 153.4L255.5 154L261.5 154.7Z" fill="${INK.white}" opacity="0.2"/>
    <path d="M112 240L138 240L138 302L112 302Z" fill="${INK.plumDeep}" opacity="0.16"/>
    <path d="M112 302L138 302L138 356L112 356Z" fill="${INK.white}" opacity="0.22"/>
    <path d="M112 356L138 356L138 408L112 408Z" fill="${INK.plumDeep}" opacity="0.08"/>
    <path d="M334 240L360 240L360 302L334 302Z" fill="${INK.plumDeep}" opacity="0.1"/>
    <path d="M334 302L360 302L360 356L334 356Z" fill="${INK.plumDeep}" opacity="0.26"/>
    <path d="M334 356L360 356L360 408L334 408Z" fill="${INK.plumDeep}" opacity="0.12"/>
    <path d="M112 408V238Q112 126 236 126Q360 126 360 238V408H334V240Q334 153 236 153Q138 153 138 240V408Z" fill="url(#cut-round)" opacity="0.8"/>
    </g><path d="M112 408V238Q112 126 236 126Q360 126 360 238V408H334V240Q334 153 236 153Q138 153 138 240V408Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5.5"/>
    <path d="M112 408V238Q112 126 236 126Q360 126 360 238V408H334V240Q334 153 236 153Q138 153 138 240V408Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.4" transform="translate(1.21 1.87)"/>
    <path d="M123.2 180.9L146.8 195.6M153.7 145.8L171 168.3M203.7 128.2L210.5 154.7M348.8 180.9L325.2 195.6M318.3 145.8L301 168.3M268.3 128.2L261.5 154.7M112 302H138M112 356H138M334 304H360M334 356H360M112 244H138M334 244H360" fill="none" stroke="${INK.plumDeep}" stroke-width="3.2"/>
    <path d="M118.5 294V256M118.5 348V310M118.5 400V366" fill="none" stroke="${INK.white}" stroke-width="2.4" opacity="0.7"/>
    <path d="M132 330l-7 6l2 6M352 268l-6 5M345 386l7 5" fill="none" stroke="${INK.plumDeep}" stroke-width="2" opacity="0.6"/>
    <g filter="url(#cut-thin)"><path d="M112 408V226L70 242V412Z" fill="${mix(INK.raspberry, INK.cocoa, 0.9)}"/>
    <path d="M112 226L98 231V410L112 408Z" fill="${INK.plumDeep}" opacity="0.28"/>
    <path d="M84 246V404M98 240V402" fill="none" stroke="${mix(INK.plumDeep, INK.cocoa, 0.4)}" stroke-width="2.8"/>
    <path d="M77 300Q79.5 320 77 350" fill="none" stroke="${mix(INK.plumDeep, INK.cocoa, 0.5)}" stroke-width="1.8" opacity="0.5"/>
    <path d="M91 290Q93.5 314 91 350" fill="none" stroke="${mix(INK.plumDeep, INK.cocoa, 0.5)}" stroke-width="1.8" opacity="0.5"/>
    <path d="M105 300Q107.5 316 105 340" fill="none" stroke="${mix(INK.plumDeep, INK.cocoa, 0.4)}" stroke-width="1.8" opacity="0.5"/>
    </g><path d="M112 408V226L70 242V412Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5"/>
    <path d="M112 408V226L70 242V412Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4" transform="translate(1.1 1.7)"/>
    <g filter="url(#cut-thin)"><path d="M360 408V226L402 242V412Z" fill="${mix(INK.plumDeep, INK.cocoa, 0.8)}"/>
    <path d="M360 226L374 231V410L360 408Z" fill="${INK.plumDeep}" opacity="0.34"/>
    <path d="M374 240V402M388 246V404" fill="none" stroke="${mix(INK.plumDeep, INK.cocoa, 0.3)}" stroke-width="2.8"/>
    <path d="M381 300Q383.5 320 381 350" fill="none" stroke="${mix(INK.plumDeep, INK.cocoa, 0.4)}" stroke-width="1.8" opacity="0.5"/>
    </g><path d="M360 408V226L402 242V412Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5"/>
    <path d="M360 408V226L402 242V412Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4" transform="translate(1.1 1.7)"/>
    <path d="M108 262L76 270" fill="none" stroke="${INK.plumDeep}" stroke-width="13"/>
    <path d="M108 262L76 270" fill="none" stroke="${INK.slate}" stroke-width="7"/>
    <path d="M108 364L76 372" fill="none" stroke="${INK.plumDeep}" stroke-width="13"/>
    <path d="M108 364L76 372" fill="none" stroke="${INK.slate}" stroke-width="7"/>
    <path d="M364 262L396 270" fill="none" stroke="${INK.plumDeep}" stroke-width="13"/>
    <path d="M364 262L396 270" fill="none" stroke="${INK.slate}" stroke-width="7"/>
    <path d="M364 364L396 372" fill="none" stroke="${INK.plumDeep}" stroke-width="13"/>
    <path d="M364 364L396 372" fill="none" stroke="${INK.slate}" stroke-width="7"/>
    <g filter="url(#cut-lit)"><path d="M236 0L0 164L0 196.7L34.8 175L34.8 173.4L65.8 154.5L65.8 156L88 143.3L88 127.9L117.4 107.4L117.4 117.6L137.5 106L137.5 102.4L165.3 84.7L165.3 87.3L190.3 67L190.3 69.9L215.9 52.1L215.9 50.3L236 36.7L236 36.3L255.9 52.6L255.9 47.6L278.4 60.6L278.4 67L300.2 81.8L300.2 69.6L331.2 91.2L331.2 102.5L352.3 115.4L352.3 121.6L381.9 142.7L381.9 137.5L404 155.1L404 157.7L424.9 170.5L424.9 169.2L444.7 184.9L444.7 178.8L472 198.2L472 164Z" fill="${INK.slate}"/>
    <path d="M236 0L215.9 13.9L215.9 50.3L236 36.7ZM65.8 118.3L34.8 139.8L34.8 173.4L65.8 154.5Z" fill="${INK.slate}"/>
    <path d="M215.9 13.9L190.3 31.8L190.3 69.9L215.9 52.1ZM190.3 31.8L165.3 49.1L165.3 87.3L190.3 67ZM137.5 68.5L117.4 82.4L117.4 117.6L137.5 106ZM117.4 82.4L88 102.9L88 127.9L117.4 107.4Z" fill="${mix(INK.plumDeep, INK.slate, 0.85)}"/>
    <path d="M165.3 49.1L137.5 68.5L137.5 102.4L165.3 84.7ZM34.8 139.8L0 164L0 196.7L34.8 175Z" fill="${mix(INK.slate, INK.steel, 0.05)}"/>
    <path d="M88 102.9L65.8 118.3L65.8 156L88 143.3Z" fill="${mix(INK.slate, INK.steel, 0.15)}"/>
    <path d="M236 0L255.9 13.8L255.9 52.6L236 36.3ZM278.4 29.5L300.2 44.6L300.2 81.8L278.4 67ZM444.7 145L472 164L472 198.2L444.7 178.8Z" fill="${mix(INK.plumDeep, INK.slate, 0.6)}"/>
    <path d="M255.9 13.8L278.4 29.5L278.4 60.6L255.9 47.6ZM300.2 44.6L331.2 66.2L331.2 91.2L300.2 69.6ZM424.9 131.3L444.7 145L444.7 184.9L424.9 169.2Z" fill="${mix(INK.plumDeep, INK.slate, 0.8)}"/>
    <path d="M331.2 66.2L352.3 80.8L352.3 115.4L331.2 102.5ZM404 116.8L424.9 131.3L424.9 170.5L404 157.7Z" fill="${mix(INK.plumDeep, INK.slate, 0.7)}"/>
    <path d="M352.3 80.8L381.9 101.4L381.9 142.7L352.3 121.6Z" fill="${mix(INK.plumDeep, INK.slate, 0.45)}"/>
    <path d="M381.9 101.4L404 116.8L404 155.1L381.9 137.5Z" fill="${mix(INK.plumDeep, INK.slate, 0.95)}"/>
    <path d="M236 0L0 164L0 174L236 10Z" fill="${mix(INK.slateDeep, INK.steel, 0.45)}"/>
    <path d="M236 0L472 164L472 174L236 10Z" fill="${mix(INK.plumDeep, INK.slate, 0.95)}"/>
    </g><path d="M215.9 22.9L215.9 52.1M190.3 40.8L190.3 67M165.3 58.1L165.3 84.7M137.5 77.5L137.5 106M117.4 91.4L117.4 112.4M88 111.9L88 143.3M65.8 127.3L65.8 154.5M34.8 148.8L34.8 175M255.9 22.8L255.9 47.6M278.4 38.5L278.4 67M300.2 53.6L300.2 74.6M331.2 75.2L331.2 102.5M352.3 89.8L352.3 121.6M381.9 110.4L381.9 137.5M404 125.8L404 157.7M424.9 140.3L424.9 169.2M444.7 154L444.7 178.8" fill="none" stroke="${INK.plumDeep}" stroke-width="2.8" opacity="0.9"/>
    <path d="M236 11L4 172M236 11L468 172" fill="none" stroke="${INK.plumDeep}" stroke-width="2.2" opacity="0.55"/>
    <path d="M236 0L0 164L0 196.7L34.8 175L34.8 173.4L65.8 154.5L65.8 156L88 143.3L88 127.9L117.4 107.4L117.4 117.6L137.5 106L137.5 102.4L165.3 84.7L165.3 87.3L190.3 67L190.3 69.9L215.9 52.1L215.9 50.3L236 36.7L236 36.3L255.9 52.6L255.9 47.6L278.4 60.6L278.4 67L300.2 81.8L300.2 69.6L331.2 91.2L331.2 102.5L352.3 115.4L352.3 121.6L381.9 142.7L381.9 137.5L404 155.1L404 157.7L424.9 170.5L424.9 169.2L444.7 184.9L444.7 178.8L472 198.2L472 164Z" fill="none" stroke="${INK.plumDeep}" stroke-width="6"/>
    <path d="M236 0L0 164L0 196.7L34.8 175L34.8 173.4L65.8 154.5L65.8 156L88 143.3L88 127.9L117.4 107.4L117.4 117.6L137.5 106L137.5 102.4L165.3 84.7L165.3 87.3L190.3 67L190.3 69.9L215.9 52.1L215.9 50.3L236 36.7L236 36.3L255.9 52.6L255.9 47.6L278.4 60.6L278.4 67L300.2 81.8L300.2 69.6L331.2 91.2L331.2 102.5L352.3 115.4L352.3 121.6L381.9 142.7L381.9 137.5L404 155.1L404 157.7L424.9 170.5L424.9 169.2L444.7 184.9L444.7 178.8L472 198.2L472 164Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.8" transform="translate(1.32 2.04)"/>
    <circle cx="236" cy="98" r="24" fill="${INK.plum}" stroke="${INK.plumDeep}" stroke-width="5"/>
    <circle cx="236" cy="98" r="21" fill="url(#cut-glow)" opacity=".7"/>
    <path d="M236 76V120M214 98H258" fill="none" stroke="${INK.plumDeep}" stroke-width="4"/>
    <path d="M218 91Q223 81 235 79" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="3" opacity="0.9"/>
    </g>`,
};

export const CLOPPER: Cut = {
  box: "0 0 428 270",
  of: `<defs><clipPath id="cut-in"><rect x="6" y="6" width="416" height="258" rx="20"/>
    </clipPath></defs><rect x="4" y="4" width="420" height="262" rx="22" fill="${PAINT.azure}"/>
    <g clip-path="url(#cut-in)"><path d="M0 0H428V60C330 30 190 34 96 84C60 104 24 110 0 108Z" fill="${INK.brim}" opacity="0.5"/>
    <path d="M330 0H384L250 270H196Z" fill="${INK.white}" opacity="0.12"/>
    <path d="M0 172C70 150 118 190 190 178S330 150 428 172V270H0Z" fill="${mix(INK.slate, PAINT.azure, 0.8)}"/>
    <path d="M0 200C70 178 118 214 190 204S330 178 428 200V270H0Z" fill="${mix(INK.slate, PAINT.azure, 0.45)}"/>
    <path d="M8 200C72 179 118 214 190 204S330 178 420 199" fill="none" stroke="${INK.brim}" stroke-width="4" opacity="0.8"/>
    </g><g transform="translate(18 14) scale(.8)"><path d="M118 196C62 196 26 160 32 112C36 82 54 56 86 40C74 70 76 100 90 120C98 134 108 142 124 146Z" fill="${INK.white}" stroke="${INK.plumDeep}" stroke-width="7"/>
    <path d="M116 193C66 192 30 160 35 112C36 98 42 84 50 73C48 102 54 130 72 150C86 166 100 174 116 180Z" fill="${INK.boneDim}"/>
    <path d="M72 146L58 172" fill="none" stroke="${mix(INK.plumDeep, INK.boneDim, 0.65)}" stroke-width="4.34"/>
    <path d="M94 164L86 188" fill="none" stroke="${mix(INK.plumDeep, INK.boneDim, 0.65)}" stroke-width="4.34"/>
    <path d="M132 196C196 196 236 150 226 92C221 58 200 26 160 2C178 44 178 84 162 112C152 130 142 140 126 146Z" fill="${INK.white}" stroke="${INK.plumDeep}" stroke-width="7"/>
    <path d="M134 193C192 192 232 150 223 92C219 66 206 42 188 26C204 60 206 100 186 134C172 160 154 176 134 180Z" fill="${INK.boneDim}"/>
    <path d="M178 140L196 166" fill="none" stroke="${mix(INK.plumDeep, INK.boneDim, 0.65)}" stroke-width="4.34"/>
    <path d="M156 160L166 188" fill="none" stroke="${mix(INK.plumDeep, INK.boneDim, 0.65)}" stroke-width="4.34"/>
    <path d="M64 200H190Q188 232 156 236H98Q68 232 64 200Z" fill="${INK.white}" stroke="${INK.plumDeep}" stroke-width="7"/>
    <path d="M72 216H183Q176 232 156 233H98Q78 232 72 216Z" fill="${INK.boneDim}"/>
    </g><text x="22" y="250" class="display" font-size="46" fill="${INK.white}" stroke="${INK.plumDeep}" stroke-width="8" paint-order="stroke">CLOPPER</text><rect x="4" y="4" width="420" height="262" rx="22" fill="none" stroke="${INK.plumDeep}" stroke-width="7"/>
    <path d="M26 13H300" fill="none" stroke="${INK.white}" stroke-width="3" opacity="0.7"/>`,
};

/** Its edge is the bar's own dark, and its parts stand on whole px at the size it is read at (`PURSE_SIGN`): two horns apart, the hull under them. */
export const CLOPPER_SIGN: Cut = {
  box: "0 0 48 30",
  of: `<rect width="48" height="30" rx="4.5" fill="${PAINT.azure}"/>
    <path d="M0 21C10 18.5 20 22.5 30 21S42 19.5 48 20V25.5Q48 30 43.5 30H4.5Q0 30 0 25.5Z" fill="${mix(INK.slate, PAINT.azure, 0.45)}"/>
    ${[0, 1].map((top) => `<path d="M21.6 21C14.4 21 9 17.1 9 11.7C9 7.8 11.4 4.5 15.9 2.7C14.4 7.5 16.8 12.6 21.6 14.7ZM26.4 21C34.5 21 39.9 16.2 39.3 9.6C38.7 5.4 35.7 2.1 30.9 0.9C34.5 6.3 32.4 12 26.4 14.7ZM13.5 23.1H34.5C33.9 26.7 31.8 28.5 28.8 28.5H19.2C16.2 28.5 14.1 26.7 13.5 23.1Z" ${top === 0 ? `fill="none" stroke="${INK.plumDeep}" stroke-width="3.9"` : `fill="${INK.white}"`}/>`).join("")}`,
};

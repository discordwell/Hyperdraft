// The station as it is drawn (station.tsx) and the card her money is on (clopper.tsx): each thing a
// drawing of its own in the skin's inks. The logo of the railway is a picture and lies on its board; the card is ours.

import { INK, PAINT } from "./skin.tsx";
import { mix } from "./sheet/draw.tsx";

export type Cut = { readonly box: string; readonly of: string };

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
    </g>`,
};

export const READER: Cut = {
  box: "0 0 132 440",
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
  of: `<g>${LIGHT}<path d="M172 262L164 466M222 262L232 466" fill="none" stroke="${INK.plumDeep}" stroke-width="22"/>
    <path d="M172 262L164 466M222 262L232 466" fill="none" stroke="${INK.slateDeep}" stroke-width="13"/>
    <path d="M106 306L294 400M288 306L98 400" fill="none" stroke="${INK.plumDeep}" stroke-width="13.8"/>
    <path d="M106 306L294 400M288 306L98 400" fill="none" stroke="${INK.slateDeep}" stroke-width="7"/>
    <path d="M94 362H300" fill="none" stroke="${INK.plumDeep}" stroke-width="19.8"/>
    <path d="M94 362H300" fill="none" stroke="${INK.slate}" stroke-width="11"/>
    <path d="M100 359H290" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <path d="M114 262L82 466" fill="none" stroke="${INK.plumDeep}" stroke-width="28"/>
    <path d="M114 262L82 466" fill="none" stroke="${INK.slate}" stroke-width="18"/>
    <path d="M109 274L79 452" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <path d="M280 262L312 466" fill="none" stroke="${INK.plumDeep}" stroke-width="28"/>
    <path d="M280 262L312 466" fill="none" stroke="${INK.slate}" stroke-width="18"/>
    <path d="M276 274L305 452" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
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
    <g filter="url(#cut-lit)"><path d="M80 100H306L300 268H86Z" fill="${PAINT.azure}"/>
    <path d="M80 100H306L300 268H86Z" fill="url(#cut-round)"/>
    <path d="M110 102L114.2 266" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.45)}" stroke-width="2.6"/>
    <path d="M140 102L142.7 266" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.45)}" stroke-width="2.6"/>
    <path d="M170 102L171.2 266" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.45)}" stroke-width="2.6"/>
    <path d="M200 102L199.7 266" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.45)}" stroke-width="2.6"/>
    <path d="M230 102L228.2 266" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.45)}" stroke-width="2.6"/>
    <path d="M260 102L256.6 266" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.45)}" stroke-width="2.6"/>
    <path d="M284 102L279.4 266" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.45)}" stroke-width="2.6"/>
    <path d="M122 150Q124.5 167.6 122 194" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M130 176Q132.5 190.4 130 212" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M150 160Q152.5 170.4 150 186" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M187 148Q189.5 172 187 208" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M209 176Q211.5 189.6 209 210" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M220 152Q222.5 162.4 220 178" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M244 150Q246.5 169.2 244 198" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M271 164Q273.5 180 271 204" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M96 160Q98.5 178.4 96 206" fill="none" stroke="${mix(INK.plumDeep, PAINT.azure, 0.6)}" stroke-width="1.8" opacity="0.6"/>
    <path d="M142 236L166 230L168 246L160 262H146Z" fill="${mix(INK.cocoa, PAINT.azure, 0.25)}" opacity="0.75"/>
    <path d="M203 104H226L222 116L212 119L206 112Z" fill="${mix(INK.cocoa, PAINT.azure, 0.25)}" opacity="0.7"/>
    <path d="M234 196L254 192L256 206L238 210Z" fill="${mix(INK.cocoa, PAINT.azure, 0.3)}" opacity="0.6"/>
    </g><path d="M80 100H306L300 268H86Z" fill="none" stroke="${INK.plumDeep}" stroke-width="6"/>
    <path d="M80 100H306L300 268H86Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.8" transform="translate(1.32 2.04)"/>
    <g filter="url(#cut-thin)"><path d="M77 126H308L307.4 143H77.6Z" fill="${INK.steel}"/>
    <path d="M77 126H308L307.4 143H77.6Z" fill="url(#cut-round)"/>
    </g><path d="M77 126H308L307.4 143H77.6Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.4"/>
    <path d="M77 126H308L307.4 143H77.6Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.5" transform="translate(0.97 1.5)"/>
    <g filter="url(#cut-thin)"><path d="M81 220H304L303.4 237H81.6Z" fill="${INK.steel}"/>
    <path d="M81 220H304L303.4 237H81.6Z" fill="url(#cut-round)"/>
    </g><path d="M81 220H304L303.4 237H81.6Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.4"/>
    <path d="M81 220H304L303.4 237H81.6Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.5" transform="translate(0.97 1.5)"/>
    <path d="M118 142Q122.2 139 132 142L130.04 158.5Q128.36 151 126.68 154.6L125 172Q123.88 154 122.2 152.8L120.24 163Z" fill="${INK.cocoa}" opacity="0.6"/>
    <path d="M238 142Q241.6 139 250 142L248.32 154.1Q246.88 148.6 245.44 151.24L244 164Q243.04 150.8 241.6 149.92L239.92 157.4Z" fill="${INK.cocoa}" opacity="0.55"/>
    <path d="M180 236Q184.2 233 194 236L192.04 249.2Q190.36 243.2 188.68 246.08L187 260Q185.88 245.6 184.2 244.64L182.24 252.8Z" fill="${INK.cocoa}" opacity="0.6"/>
    <path d="M276 236Q279.6 233 288 236L286.32 250.3Q284.88 243.8 283.44 246.92L282 262Q281.04 246.4 279.6 245.36L277.92 254.2Z" fill="${INK.cocoa}" opacity="0.55"/>
    <circle cx="124" cy="134.5" r="4.2" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M121.9 133.66Q122.74 131.98 124.84 132.4" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <circle cx="244" cy="134.5" r="4.2" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M241.9 133.66Q242.74 131.98 244.84 132.4" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <circle cx="186" cy="228.5" r="4.2" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M183.9 227.66Q184.74 225.98 186.84 226.4" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <circle cx="282" cy="228.5" r="4.2" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="2.5"/>
    <path d="M279.9 227.66Q280.74 225.98 282.84 226.4" fill="none" stroke="${INK.white}" stroke-width="1.5" opacity="0.9"/>
    <g filter="url(#cut-thin)"><path d="M70 262H316V282H70Z" fill="${INK.slate}"/>
    </g><path d="M70 262H316V282H70Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5.5"/>
    <path d="M70 262H316V282H70Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.4" transform="translate(1.21 1.87)"/>
    <g filter="url(#cut-lit)"><path d="M52 108L196 14L342 108Q196 128 52 108Z" fill="${INK.slate}"/>
    <path d="M196 14L342 108Q300 117 236 119Z" fill="${INK.plumDeep}" opacity="0.35"/>
    <path d="M148 48L122 114M244 48L270 114M196 18V122" fill="none" stroke="${INK.slateDeep}" stroke-width="3.4"/>
    <path d="M94 90l18 3M160 74l16 4M214 92l20 1M126 100l12 1" fill="none" stroke="${INK.slateDeep}" stroke-width="3" opacity="0.9"/>
    </g><path d="M52 108L196 14L342 108Q196 128 52 108Z" fill="none" stroke="${INK.plumDeep}" stroke-width="6.5"/>
    <path d="M52 108L196 14L342 108Q196 128 52 108Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5.2" transform="translate(1.43 2.21)"/>
    <g filter="url(#cut-thin)"><path d="M184 14Q184 2 196 2Q208 2 208 14Q202 20 196 20Q190 20 184 14Z" fill="${INK.steel}"/>
    </g><path d="M184 14Q184 2 196 2Q208 2 208 14Q202 20 196 20Q190 20 184 14Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.4"/>
    <path d="M184 14Q184 2 196 2Q208 2 208 14Q202 20 196 20Q190 20 184 14Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.5" transform="translate(0.97 1.5)"/>
    <path d="M40 112V212" fill="none" stroke="${INK.plumDeep}" stroke-width="3"/>
    <path d="M86 202H54Q26 202 24 232L22 254" fill="none" stroke="${INK.plumDeep}" stroke-width="29"/>
    <path d="M86 202H54Q26 202 24 232L22 254" fill="none" stroke="${INK.steel}" stroke-width="18"/>
    <path d="M84 195H54Q24 196 18 226" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="2.4" opacity="0.85"/>
    <g filter="url(#cut-thin)"><path d="M4 250H40L45 270H-1Z" fill="${INK.slate}"/>
    </g><path d="M4 250H40L45 270H-1Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5"/>
    <path d="M4 250H40L45 270H-1Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4" transform="translate(1.1 1.7)"/>
    <circle cx="40" cy="213" r="5.5" fill="${INK.steel}" stroke="${INK.plumDeep}" stroke-width="3"/>
    <path d="M60 208Q64.2 205 74 208L72.04 216.8Q70.36 212.8 68.68 214.72L67 224Q65.88 214.4 64.2 213.76L62.24 219.2Z" fill="${INK.cocoa}" opacity="0.55"/>
    <path d="M22 284Q37 308 22 314Q7 308 22 284Z" fill="${PAINT.azure}"/>
    <path d="M22 284Q37 308 22 314Q7 308 22 284Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4"/>
    <path d="M22 284Q37 308 22 314Q7 308 22 284Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.2" transform="translate(0.88 1.36)"/>
    <path d="M18 301Q17 307 22 308" fill="none" stroke="${INK.white}" stroke-width="2.5"/>
    </g>`,
};

export const SHED: Cut = {
  box: "0 0 472 412",
  of: `<g>${LIGHT}<g filter="url(#cut-lit)"><path d="M30 156L236 26L442 156V408H30Z" fill="${mix(INK.plumLight, INK.slate, 0.6)}"/>
    <path d="M30 156L236 26L442 156V408H30Z" fill="url(#cut-down)" opacity="0.8"/>
    <path d="M62 140V404" fill="none" stroke="${mix(INK.plumDeep, INK.brim, 0.1)}" stroke-width="3.2"/>
    <path d="M94 120V404" fill="none" stroke="${mix(INK.plumDeep, INK.brim, 0.1)}" stroke-width="3.2"/>
    <path d="M126 99V404" fill="none" stroke="${mix(INK.plumDeep, INK.brim, 0.1)}" stroke-width="3.2"/>
    <path d="M346 99V404" fill="none" stroke="${mix(INK.plumDeep, INK.brim, 0.1)}" stroke-width="3.2"/>
    <path d="M378 120V404" fill="none" stroke="${mix(INK.plumDeep, INK.brim, 0.1)}" stroke-width="3.2"/>
    <path d="M410 140V404" fill="none" stroke="${mix(INK.plumDeep, INK.brim, 0.1)}" stroke-width="3.2"/>
    <path d="M65.5 150V246" fill="none" stroke="${mix(INK.slateDeep, PAINT.pink, 0.5)}" stroke-width="2" opacity="0.55"/>
    <path d="M97.5 130V226" fill="none" stroke="${mix(INK.slateDeep, PAINT.pink, 0.5)}" stroke-width="2" opacity="0.55"/>
    <path d="M129.5 109V205" fill="none" stroke="${mix(INK.slateDeep, PAINT.pink, 0.5)}" stroke-width="2" opacity="0.55"/>
    <path d="M349.5 109V205" fill="none" stroke="${mix(INK.slateDeep, PAINT.pink, 0.5)}" stroke-width="2" opacity="0.55"/>
    <path d="M381.5 130V226" fill="none" stroke="${mix(INK.slateDeep, PAINT.pink, 0.5)}" stroke-width="2" opacity="0.55"/>
    <path d="M413.5 150V246" fill="none" stroke="${mix(INK.slateDeep, PAINT.pink, 0.5)}" stroke-width="2" opacity="0.55"/>
    <path d="M44 240Q46.5 264 44 300" fill="none" stroke="${mix(INK.plum, INK.slate, 0.4)}" stroke-width="1.8" opacity="0.7"/>
    <path d="M52 196Q54.5 212 52 236" fill="none" stroke="${mix(INK.plum, INK.slate, 0.4)}" stroke-width="1.8" opacity="0.7"/>
    <path d="M78 190Q80.5 218 78 260" fill="none" stroke="${mix(INK.plum, INK.slate, 0.4)}" stroke-width="1.8" opacity="0.7"/>
    <path d="M80 290Q82.5 310 80 340" fill="none" stroke="${mix(INK.plum, INK.slate, 0.4)}" stroke-width="1.8" opacity="0.7"/>
    <path d="M110 170Q112.5 188.4 110 216" fill="none" stroke="${mix(INK.plum, INK.slate, 0.4)}" stroke-width="1.8" opacity="0.7"/>
    <path d="M362 172Q364.5 189.6 362 216" fill="none" stroke="${mix(INK.plum, INK.slate, 0.4)}" stroke-width="1.8" opacity="0.7"/>
    <path d="M364 300Q366.5 316 364 340" fill="none" stroke="${mix(INK.plum, INK.slate, 0.4)}" stroke-width="1.8" opacity="0.7"/>
    <path d="M394 200Q396.5 228 394 270" fill="none" stroke="${mix(INK.plum, INK.slate, 0.4)}" stroke-width="1.8" opacity="0.7"/>
    <path d="M426 230Q428.5 250 426 280" fill="none" stroke="${mix(INK.plum, INK.slate, 0.4)}" stroke-width="1.8" opacity="0.7"/>
    <path d="M424 320Q426.5 337.6 424 364" fill="none" stroke="${mix(INK.plum, INK.slate, 0.4)}" stroke-width="1.8" opacity="0.7"/>
    <circle cx="46" cy="176" r="2.6" fill="${mix(INK.plumDeep, INK.brim, 0.1)}"/>
    <circle cx="46" cy="392" r="2.6" fill="${mix(INK.plumDeep, INK.brim, 0.1)}"/>
    <circle cx="78" cy="176" r="2.6" fill="${mix(INK.plumDeep, INK.brim, 0.1)}"/>
    <circle cx="78" cy="392" r="2.6" fill="${mix(INK.plumDeep, INK.brim, 0.1)}"/>
    <circle cx="426" cy="176" r="2.6" fill="${mix(INK.plumDeep, INK.brim, 0.1)}"/>
    <circle cx="426" cy="392" r="2.6" fill="${mix(INK.plumDeep, INK.brim, 0.1)}"/>
    <circle cx="394" cy="176" r="2.6" fill="${mix(INK.plumDeep, INK.brim, 0.1)}"/>
    <circle cx="394" cy="392" r="2.6" fill="${mix(INK.plumDeep, INK.brim, 0.1)}"/>
    <path d="M38 172Q41.6 169 50 172L48.32 185.2Q46.88 179.2 45.44 182.08L44 196Q43.04 181.6 41.6 180.64L39.92 188.8Z" fill="${INK.cocoa}" opacity="0.5"/>
    <path d="M418 174Q421.9 171 431 174L429.18 190.5Q427.62 183 426.06 186.6L424.5 204Q423.46 186 421.9 184.8L420.08 195Z" fill="${INK.cocoa}" opacity="0.5"/>
    </g><path d="M30 156L236 26L442 156V408H30Z" fill="none" stroke="${INK.plumDeep}" stroke-width="6"/>
    <path d="M30 156L236 26L442 156V408H30Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.8" transform="translate(1.32 2.04)"/>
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
    <path d="M112 408V238Q112 126 236 126Q360 126 360 238V408H334V240Q334 153 236 153Q138 153 138 240V408Z" fill="url(#cut-round)" opacity="0.8"/>
    </g><path d="M112 408V238Q112 126 236 126Q360 126 360 238V408H334V240Q334 153 236 153Q138 153 138 240V408Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5.5"/>
    <path d="M112 408V238Q112 126 236 126Q360 126 360 238V408H334V240Q334 153 236 153Q138 153 138 240V408Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4.4" transform="translate(1.21 1.87)"/>
    <path d="M112 306H138M112 356H138M113 250L139 253M334 306H360M334 356H360M359 250L333 253M154 152L170 174M318 152L302 174M203 131L209 155M269 131L263 155" fill="none" stroke="${INK.plumDeep}" stroke-width="3"/>
    <path d="M118 300V262M118 350V314M118 402V364" fill="none" stroke="${INK.white}" stroke-width="2.4" opacity="0.6"/>
    <g filter="url(#cut-thin)"><path d="M112 408V226L70 242V412Z" fill="${mix(INK.raspberry, INK.cocoa, 0.9)}"/>
    <path d="M84 246V404M98 240V402" fill="none" stroke="${mix(INK.plumDeep, INK.cocoa, 0.4)}" stroke-width="2.8"/>
    <path d="M77 300Q79.5 320 77 350" fill="none" stroke="${mix(INK.plumDeep, INK.cocoa, 0.5)}" stroke-width="1.8" opacity="0.5"/>
    <path d="M91 270Q93.5 294 91 330" fill="none" stroke="${mix(INK.plumDeep, INK.cocoa, 0.5)}" stroke-width="1.8" opacity="0.5"/>
    </g><path d="M112 408V226L70 242V412Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5"/>
    <path d="M112 408V226L70 242V412Z" fill="none" stroke="${INK.plumDeep}" stroke-width="4" transform="translate(1.1 1.7)"/>
    <g filter="url(#cut-thin)"><path d="M360 408V226L402 242V412Z" fill="${mix(INK.plumDeep, INK.cocoa, 0.8)}"/>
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
    <g filter="url(#cut-lit)"><path d="M0 166L236 2L472 166L456 192L236 38L16 192Z" fill="${INK.slate}"/>
    <path d="M236 38L456 192L472 166L236 2Z" fill="${INK.plumDeep}" opacity="0.3"/>
    <path d="M192 39l1 34" fill="none" stroke="${INK.slateDeep}" stroke-width="3.2"/>
    <path d="M144 72l1 34" fill="none" stroke="${INK.slateDeep}" stroke-width="3.2"/>
    <path d="M96 105l1 34" fill="none" stroke="${INK.slateDeep}" stroke-width="3.2"/>
    <path d="M48 139l1 34" fill="none" stroke="${INK.slateDeep}" stroke-width="3.2"/>
    <path d="M280 39l-1 34" fill="none" stroke="${INK.slateDeep}" stroke-width="3.2"/>
    <path d="M328 72l-1 34" fill="none" stroke="${INK.slateDeep}" stroke-width="3.2"/>
    <path d="M376 105l-1 34" fill="none" stroke="${INK.slateDeep}" stroke-width="3.2"/>
    <path d="M424 139l-1 34" fill="none" stroke="${INK.slateDeep}" stroke-width="3.2"/>
    </g><path d="M0 166L236 2L472 166L456 192L236 38L16 192Z" fill="none" stroke="${INK.plumDeep}" stroke-width="6.5"/>
    <path d="M0 166L236 2L472 166L456 192L236 38L16 192Z" fill="none" stroke="${INK.plumDeep}" stroke-width="5.2" transform="translate(1.43 2.21)"/>
    <circle cx="236" cy="94" r="25" fill="${INK.plum}" stroke="${INK.plumDeep}" stroke-width="5"/>
    <circle cx="236" cy="94" r="22" fill="url(#cut-glow)" opacity=".7"/>
    <path d="M236 71V117M213 94H259" fill="none" stroke="${INK.plumDeep}" stroke-width="4"/>
    <path d="M218 86Q224 76 235 75" fill="none" stroke="${mix(INK.raspberry, PAINT.pink, 0.85)}" stroke-width="3" opacity="0.9"/>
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

export const CLOPPER_SIGN: Cut = {
  box: "0 0 48 30",
  of: `<rect x="1.2" y="1.2" width="45.6" height="27.6" rx="4.6" fill="${PAINT.azure}"/>
    <path d="M2 20C12 17 20 22 30 20S42 18 46 19V28H2Z" fill="${mix(INK.slate, PAINT.azure, 0.45)}"/>
    <path d="M24 24.5C13 24.5 5.2 20.5 5.6 13.5C5.8 9.8 7.2 6.8 10.2 4.4C10.2 9.6 12 13.2 16.2 15C18.5 15.9 21 16.2 24 16.2C27 16.2 29.3 15.9 31.5 14.8C36 12.5 38 8.5 37.6 2.8C41 5 42.8 8 43 11.5C43.5 20 35 24.5 24 24.5Z" fill="none" stroke="${INK.plumDeep}" stroke-width="3.6"/>
    <path d="M24 24.5C13 24.5 5.2 20.5 5.6 13.5C5.8 9.8 7.2 6.8 10.2 4.4C10.2 9.6 12 13.2 16.2 15C18.5 15.9 21 16.2 24 16.2C27 16.2 29.3 15.9 31.5 14.8C36 12.5 38 8.5 37.6 2.8C41 5 42.8 8 43 11.5C43.5 20 35 24.5 24 24.5Z" fill="${INK.white}"/>
    <path d="M5 2.6H30" fill="none" stroke="${INK.brim}" stroke-width="1.6"/>
    <rect x="1.2" y="1.2" width="45.6" height="27.6" rx="4.6" fill="none" stroke="${INK.plumDeep}" stroke-width="2.4"/>`,
};


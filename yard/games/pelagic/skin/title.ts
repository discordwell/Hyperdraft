import type { Size } from '../../../packages/shell/src/game.ts'
import { p } from './palette.ts'
import { arm, beams, blob, bubbles, coat, freckles, glow, marenEye, scene, shape, stroke } from './scenes/kit.ts'
import { oval, path, svg } from './sea.ts'

export type TitleInk = 'none' | 'glow' | 'heat' | 'drift'

/**
 * The title's one picture.  It stays a small inline SVG so the title is usable before any art request can finish.
 * Maren is drawn from the same flat kit as the card windows, with only a few cheap CSS motions on top.
 */
export function titleArt(size: Size, ink: TitleInk = 'none', motionOff = false): string {
  const farArms = [
    arm([[294, 354], [235, 285], [145, 245], [74, 278]], 34, 8, -1),
    arm([[302, 403], [230, 448], [145, 520], [62, 502]], 38, 8, 1),
    arm([[492, 350], [560, 286], [652, 252], [742, 298]], 34, 8, -1),
    arm([[493, 405], [570, 470], [676, 502], [760, 455]], 38, 8, 1),
  ]
  const nearArms = [
    arm([[338, 438], [296, 510], [225, 593], [155, 625]], 47, 9, 1),
    arm([[386, 455], [389, 532], [420, 620], [393, 676]], 51, 9, -1),
    arm([[438, 449], [500, 522], [577, 603], [640, 628]], 48, 9, 1),
    arm([[463, 426], [527, 470], [625, 466], [713, 421]], 43, 8, -1),
  ]
  const maren = shape(blob([[247, 311], [268, 209], [342, 137], [439, 139], [513, 211], [535, 329], [504, 426], [405, 478], [301, 433]]), coat('#a5668f', '#d9a9c6'), 16) +
    path('M287 327Q340 285 404 303T510 326Q474 402 404 431T300 398Z', coat('#dcaeca', '#f2d9e4')) +
    freckles([[300, 260], [338, 206], [380, 187], [456, 214], [486, 273], [321, 354], [404, 375], [470, 350]], 12, '#6b3560', .58) +
    '<g class="title-eye-look"><g class="title-eye-blink">' + marenEye(399, 244, 58, 0, .22) + '</g></g>' +
    stroke('M367 341Q399 360 432 340', p.wine, 7, .72) +
    oval(389, 341, 5, 4, p.foam, .7)

  const snow = [
    [95, 92, 3], [176, 188, 2], [258, 74, 2], [588, 90, 3], [716, 164, 2], [824, 72, 3],
    [875, 264, 2], [610, 340, 2], [84, 392, 2], [746, 530, 3], [890, 475, 2], [552, 610, 2],
  ] as const
  const fish = [
    '<path d="M0 0q22-15 46 0Q22 15 0 0L-15 10  -10 0 -15-10Z"/>',
    '<path d="M0 0q17-10 35 0Q17 10 0 0L-11 7-8 0-11-7Z"/>',
  ]
  const art = scene(['#5a9e87', '#2f705f', '#183f42'],
    beams(420, 860, 8, 190, 31) +
    glow(305, 166, 430, 300, p.glow, .34) +
    glow(820, 286, 370, 300, '#9b8ad4', .2) +
    '<g class="title-bones" opacity=".33" fill="none" stroke="#c8c0d4" stroke-width="10" stroke-linecap="round">' +
      '<path d="M752 654Q795 566 838 654M806 654Q849 540 892 654M860 654Q903 575 946 654"/>' +
      '<path d="M760 635Q852 600 942 635" stroke-width="6"/>' +
    '</g>' +
    '<g class="title-far-fish" fill="#cdebd0" stroke="#1b4135" stroke-width="3" opacity=".45">' +
      `<use href="#title-fish-a" x="620" y="185" transform="scale(.72)"/><use href="#title-fish-b" x="810" y="390" transform="scale(.52)"/>` +
    '</g>' +
    '<defs>' + fish.map((d, i) => `<g id="title-fish-${i ? 'b' : 'a'}">${d}</g>`).join('') + '</defs>' +
    '<g class="title-snow">' + snow.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('') + '</g>' +
    '<g class="title-maren-breath">' +
      '<g class="title-arm title-arm-a">' + farArms[0] + '</g>' +
      '<g class="title-arm title-arm-b">' + farArms[1] + '</g>' +
      '<g class="title-arm title-arm-c">' + farArms[2] + '</g>' +
      '<g class="title-arm title-arm-d">' + farArms[3] + '</g>' +
      '<g class="title-maren-body">' + maren + '</g>' +
      '<g class="title-arm title-arm-e">' + nearArms[0] + '</g>' +
      '<g class="title-arm title-arm-f">' + nearArms[1] + '</g>' +
      '<g class="title-arm title-arm-g">' + nearArms[2] + '</g>' +
      '<g class="title-arm title-arm-h">' + nearArms[3] + '</g>' +
      '<path class="title-ink" d="M309 277Q350 245 392 258T487 280Q470 304 430 310T342 301Z"/>' +
      '<path class="title-ink title-ink-dot" d="M280 351q19-12 38 0t38 0q-19 16-38 0t-38 0ZM453 380q18-12 35 0t35 0q-18 16-35 0t-35 0Z"/>' +
    '</g>' +
    '<g class="title-bubbles" fill="none" stroke="#ecfff3" stroke-width="4" opacity=".62">' + bubbles([173, 340, 9], [217, 226, 6], [568, 462, 8], [693, 356, 5]) + '</g>' +
    '<path class="title-ledge" d="M0 681q260-32 480 0t520 0V800H0Z" fill="#1c4a42" opacity=".6"/>' +
    '<style>' +
      '@keyframes title-breathe{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-3px) scale(1.012,.988)}}' +
      '@keyframes title-arm-a{0%,100%{transform:rotate(-1deg)}50%{transform:rotate(3deg) translate(2px,-2px)}}' +
      '@keyframes title-arm-b{0%,100%{transform:rotate(2deg)}50%{transform:rotate(-3deg) translate(-2px,1px)}}' +
      '@keyframes title-arm-c{0%,100%{transform:rotate(1deg)}50%{transform:rotate(-2deg) translate(2px,2px)}}' +
      '@keyframes title-arm-d{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg) translate(0,-2px)}}' +
      '@keyframes title-arm-e{0%,100%{transform:rotate(2deg)}50%{transform:rotate(-2deg) translate(-1px,2px)}}' +
      '@keyframes title-arm-f{0%,100%{transform:rotate(-1deg)}50%{transform:rotate(2deg) translate(1px,-2px)}}' +
      '@keyframes title-arm-g{0%,100%{transform:rotate(2deg)}50%{transform:rotate(-2deg) translate(2px,1px)}}' +
      '@keyframes title-arm-h{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(1deg) translate(-1px,-1px)}}' +
      '@keyframes title-snow{0%{transform:translateY(-12px);opacity:.25}50%{opacity:.8}100%{transform:translateY(28px);opacity:.1}}' +
      '@keyframes title-eye-look{0%,22%{transform:translate(0,0)}34%,45%{transform:translate(8px,-2px)}59%,70%{transform:translate(-7px,3px)}82%,100%{transform:translate(0,0)}}' +
      '@keyframes title-eye-blink{0%,91%{transform:scaleY(1)}92%{transform:scaleY(.08)}94%,100%{transform:scaleY(1)}}' +
      '.title-maren-breath{transform-box:fill-box;transform-origin:center;animation:title-breathe 6.2s ease-in-out infinite}' +
      '.title-arm{transform-box:fill-box;transform-origin:center}' +
      '.title-eye-look,.title-eye-blink{transform-box:fill-box;transform-origin:center}.title-eye-look{animation:title-eye-look 11s ease-in-out -3.2s infinite}.title-eye-blink{animation:title-eye-blink 9s linear -2.1s infinite}' +
      '.title-arm-a{animation:title-arm-a 7.1s ease-in-out -1.1s infinite}.title-arm-b{animation:title-arm-b 8.5s ease-in-out -3.7s infinite}' +
      '.title-arm-c{animation:title-arm-c 6.8s ease-in-out -2.3s infinite}.title-arm-d{animation:title-arm-d 9.2s ease-in-out -5.4s infinite}' +
      '.title-arm-e{animation:title-arm-e 7.8s ease-in-out -4.2s infinite}.title-arm-f{animation:title-arm-f 6.4s ease-in-out -1.8s infinite}' +
      '.title-arm-g{animation:title-arm-g 8.9s ease-in-out -6.1s infinite}.title-arm-h{animation:title-arm-h 7.4s ease-in-out -2.8s infinite}' +
      '.title-snow circle{animation:title-snow 8s linear infinite}.title-snow circle:nth-child(2n){animation-delay:-3.4s;animation-duration:10.5s}.title-snow circle:nth-child(3n){animation-delay:-6.6s;animation-duration:12.2s}' +
      '.title-ink{fill:#b8e05a;opacity:0;transition:opacity 260ms ease,fill 260ms ease}.title-ink-dot{opacity:0}' +
      'svg[data-ink="glow"] .title-ink{fill:#b8e05a;opacity:.9}svg[data-ink="heat"] .title-ink{fill:#f1e769;opacity:.9}svg[data-ink="drift"] .title-ink{fill:#ddd3f1;opacity:.9}' +
      'svg[data-ink="glow"] .title-ink-dot,svg[data-ink="heat"] .title-ink-dot,svg[data-ink="drift"] .title-ink-dot{opacity:.8}' +
      'svg[data-motion="off"] .title-maren-breath,svg[data-motion="off"] .title-arm,svg[data-motion="off"] .title-snow circle,svg[data-motion="off"] .title-eye-look,svg[data-motion="off"] .title-eye-blink{animation:none!important}' +
      '@media (prefers-reduced-motion:reduce){.title-maren-breath,.title-arm,.title-snow circle,.title-eye-look,.title-eye-blink{animation:none!important}.title-ink{transition:none}}' +
    '</style>', p.light)
  const body = art.replace('<path fill="url(#water)" d="M0 0H1600V800H0Z"/>', '<path fill="url(#water)" d="M0 0H1000V700H0Z"/>')
  const result = svg(size, 1000, 700, body, 'xMidYMid slice')
  return result
    .replace(`width="${Math.round(size.w)}" height="${Math.round(size.h)}"`, 'width="100%" height="100%"')
    .replace('<svg ', `<svg style="width:100%;height:100%;display:block" data-ink="${ink}" data-motion="${motionOff ? 'off' : 'on'}" `)
}


export const WIDTH = 1728;
export const HEIGHT = 898;

const warm = '#ffd584';
const warmBright = '#fff4bf';
const moon = '#d9f4e8';
const ink = '#050b1b';

export function seeded(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = Math.imul(value, 1664525) + 1013904223 >>> 0;
    return value / 4294967296;
  };
}

export function svg(body: string, defs = ''): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05091a"/><stop offset=".48" stop-color="#0d1c39"/><stop offset=".82" stop-color="#1b3850"/><stop offset="1" stop-color="#315a68"/></linearGradient>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#183c52"/><stop offset=".42" stop-color="#0b263d"/><stop offset="1" stop-color="#030a1b"/></linearGradient>
    <linearGradient id="waterDeep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#102d43"/><stop offset="1" stop-color="#020817"/></linearGradient>
    <linearGradient id="rock" x1="0" y1="0" x2=".75" y2="1"><stop stop-color="#263c52"/><stop offset=".4" stop-color="#111c31"/><stop offset="1" stop-color="#040915"/></linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3d3040"/><stop offset=".45" stop-color="#211b2c"/><stop offset="1" stop-color="#090d1d"/></linearGradient>
    <linearGradient id="cloth" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#40526c"/><stop offset=".55" stop-color="#1b2942"/><stop offset="1" stop-color="#0a1328"/></linearGradient>
    <radialGradient id="warmGlow"><stop offset="0" stop-color="${warmBright}" stop-opacity=".94"/><stop offset=".12" stop-color="${warm}" stop-opacity=".65"/><stop offset=".46" stop-color="#df9850" stop-opacity=".2"/><stop offset="1" stop-color="#c86c45" stop-opacity="0"/></radialGradient>
    <radialGradient id="warmCore"><stop stop-color="#fffde0"/><stop offset=".35" stop-color="${warmBright}"/><stop offset="1" stop-color="#d67d43"/></radialGradient>
    <linearGradient id="moonWash" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c9f7e6" stop-opacity=".12"/><stop offset="1" stop-color="#8bc6c5" stop-opacity="0"/></linearGradient>
    <linearGradient id="quietFade" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#020817" stop-opacity="0"/><stop offset=".2" stop-color="#020817" stop-opacity=".12"/><stop offset=".55" stop-color="#020817" stop-opacity=".46"/><stop offset="1" stop-color="#020817" stop-opacity=".7"/></linearGradient>
    <filter id="soft" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="18"/></filter>
    <filter id="smallSoft" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="7"/></filter>
    ${defs}
  </defs>
  ${body}</svg>`;
}

export function background(horizon = 455, moonX = 1260, moonY = 190, moonR = 62, seed = 7, waterTone = 'water'): string {
  const random = seeded(seed);
  let stars = '';
  for (let i = 0; i < 64; i++) {
    const x = 45 + random() * 1450;
    const y = 30 + random() * Math.max(90, horizon - 180);
    const r = random() > .9 ? 2.2 : .75 + random() * 1.15;
    stars += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#d7fff0" opacity="${(.16 + random() * .42).toFixed(2)}"/>`;
  }
  const crescent = `<circle cx="${moonX}" cy="${moonY}" r="${moonR}" fill="#c9eee1" opacity=".1" filter="url(#soft)"/><circle cx="${moonX}" cy="${moonY}" r="${moonR}" fill="${moon}" opacity=".86"/><circle cx="${moonX + moonR * .27}" cy="${moonY - moonR * .16}" r="${moonR * .88}" fill="#10203a" opacity=".92"/>`;
  return `<rect width="1728" height="898" fill="url(#sky)"/><path d="M0 ${horizon - 100}Q360 ${horizon - 135} 720 ${horizon - 84}T1450 ${horizon - 112}T1728 ${horizon - 75}V${horizon + 90}H0Z" fill="url(#moonWash)" opacity=".42"/>${stars}${crescent}<rect y="${horizon}" width="1728" height="${898 - horizon}" fill="url(#${waterTone})"/>`;
}

export function farLand(horizon: number, points: string, opacity = .6): string {
  return `<path d="M0 ${horizon}L${points}L1728 ${horizon}V${horizon + 58}H0Z" fill="#0b1930" opacity="${opacity}"/><path d="M0 ${horizon + 12}L${points}L1728 ${horizon + 12}" fill="none" stroke="#60909a" stroke-width="3" opacity="${opacity * .38}"/>`;
}

export function haze(y: number, height = 100, opacity = .18): string {
  return `<path d="M0 ${y}Q270 ${y - 32} 540 ${y - 4}T1080 ${y - 26}T1728 ${y - 12}V${y + height}H0Z" fill="#8ec8bf" opacity="${opacity}" filter="url(#soft)"/>`;
}

export function waterLines(y: number, seed = 11, intensity = 1): string {
  const random = seeded(seed);
  let lines = '';
  for (let i = 0; i < 54; i++) {
    const yy = y + 12 + random() * (880 - y);
    const left = random() * 1060;
    const length = 18 + random() * (160 - (yy - y) * .07);
    const opacity = Math.max(.05, (.3 - (yy - y) / 1900) * intensity);
    lines += `<path d="M${left.toFixed(1)} ${yy.toFixed(1)}q${(length * .27).toFixed(1)} -${(2 + random() * 5).toFixed(1)} ${(length * .52).toFixed(1)} 0t${(length * .48).toFixed(1)} 0" fill="none" stroke="#6eacaa" stroke-width="${(.7 + random() * 2).toFixed(1)}" opacity="${opacity.toFixed(2)}"/>`;
  }
  return lines;
}

export function reflection(x: number, y: number, width = 150, seed = 3): string {
  const random = seeded(seed);
  let marks = `<path d="M${x - width * .2} ${y}Q${x} ${y + 18} ${x + width * .2} ${y}" fill="none" stroke="#ffe4a0" stroke-width="4" opacity=".42"/>`;
  for (let i = 0; i < 18; i++) {
    const yy = y + 16 + i * (10 + random() * 12);
    const span = width * (.16 + random() * .72) * (1 - i / 28);
    const left = x - span / 2 + (random() - .5) * 34;
    marks += `<path d="M${left.toFixed(1)} ${yy.toFixed(1)}q${(span * .28).toFixed(1)} ${(-2 + random() * 4).toFixed(1)} ${(span * .7).toFixed(1)} 0t${(span * .3).toFixed(1)} 0" stroke="#e9bb79" stroke-width="${(1 + random() * 3).toFixed(1)}" opacity="${(.08 + (1 - i / 22) * .27).toFixed(2)}" fill="none"/>`;
  }
  return marks;
}

export function warmLight(x: number, y: number, radius = 150): string {
  return `<circle cx="${x}" cy="${y}" r="${radius}" fill="url(#warmGlow)" opacity=".8" filter="url(#soft)"/><circle cx="${x}" cy="${y}" r="${radius * .44}" fill="url(#warmGlow)" opacity=".58"/><circle cx="${x}" cy="${y}" r="${Math.max(4, radius * .08)}" fill="url(#warmCore)"/>`;
}

export function lantern(x: number, y: number, scale = 1): string {
  return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M-15 -30Q0 -43 15 -30L13 -20H-13Z" fill="#161b2a" stroke="#9c815c" stroke-width="3"/><path d="M-22 -21H22L17 24Q0 34 -17 24Z" fill="#2b2631" stroke="#b78a59" stroke-width="3"/><path d="M-11 -13H11L9 18Q0 24 -9 18Z" fill="url(#warmCore)"/><path d="M-18 -8H18M-17 12H17" stroke="#151726" stroke-width="3" opacity=".78"/><path d="M-9 -31Q0 -57 9 -31" fill="none" stroke="#bd9a6a" stroke-width="3"/><path d="M-14 27H14" stroke="#111525" stroke-width="5"/></g>`;
}

export function rock(x: number, y: number, sx: number, sy: number, detail = true): string {
  let marks = '';
  if (detail) {
    const random = seeded((x * 13 + y * 7) | 0);
    for (let i = 0; i < 10; i++) {
      const xx = x + (random() - .5) * sx * .8;
      const yy = y - random() * sy * .72;
      marks += `<path d="M${xx.toFixed(1)} ${yy.toFixed(1)}l${(sx * (.05 + random() * .11)).toFixed(1)} ${(sy * (.02 + random() * .08)).toFixed(1)}" stroke="#638393" stroke-width="${(1 + random() * 3).toFixed(1)}" opacity=".32"/>`;
    }
  }
  return `<path d="M${x - sx / 2} ${y}Q${x - sx * .38} ${y - sy * .55} ${x - sx * .1} ${y - sy * .78}Q${x + sx * .08} ${y - sy} ${x + sx * .27} ${y - sy * .66}Q${x + sx * .47} ${y - sy * .72} ${x + sx / 2} ${y}Z" fill="url(#rock)" stroke="#0a1020" stroke-width="5"/>${marks}`;
}

export function pip(x: number, y: number, scale = 1, pose: 'back' | 'side' | 'kneel' = 'back', lit = true): string {
  const side = pose === 'side' ? 1 : 0;
  const lanternPart = lit ? lantern(58, -48, .7) : `<g transform="translate(58 -48) scale(.7)"><path d="M-15 -30Q0 -43 15 -30L13 -20H-13Z" fill="#111625" stroke="#5b6173" stroke-width="3"/><path d="M-22 -21H22L17 24Q0 34 -17 24Z" fill="#111625" stroke="#5b6173" stroke-width="3"/><path d="M-18 -8H18M-17 12H17" stroke="#090d1b" stroke-width="3"/></g>`;
  const wingSide = pose === 'side' ? `<path d="M-9 -62Q-9 -143 48 -181Q83 -145 53 -73L24 -40Z" fill="#a1514c" stroke="#0a1020" stroke-width="6"/><path d="M47 -173Q64 -130 44 -85" fill="none" stroke="#df9b71" stroke-width="7" opacity=".68"/>` : '';
  return `<g transform="translate(${x} ${y}) scale(${scale})"><ellipse cx="0" cy="18" rx="62" ry="18" fill="#020711" opacity=".7"/><g transform="rotate(${pose === 'kneel' ? -8 : 0})"><path d="M-8 -78Q-56 -141 -98 -111Q-113 -61 -64 -31L-8 -40Z" fill="#88484b" stroke="#070d1d" stroke-width="7"/><path d="M8 -78Q56 -141 98 -111Q113 -61 64 -31L8 -40Z" fill="#9b514e" stroke="#070d1d" stroke-width="7"/><path d="M-82 -101Q-47 -106 -18 -71M82 -101Q47 -106 18 -71" fill="none" stroke="#d59679" stroke-width="6" opacity=".7"/><path d="M-52 -75Q-28 -65 -14 -42M52 -75Q28 -65 14 -42" fill="none" stroke="#e2b18a" stroke-width="5" opacity=".62"/>${wingSide}<path d="M-29 -75Q0 -98 29 -75L42 18Q0 53 -42 18Z" fill="#172137" stroke="#070d1d" stroke-width="6"/><path d="M-43 -66Q0 -85 43 -66L28 -30Q0 -17 -28 -30Z" fill="#d8c9a7" stroke="#0b1220" stroke-width="5"/><circle cx="0" cy="-97" r="29" fill="#172137" stroke="#070d1d" stroke-width="6"/><circle cx="-10" cy="-101" r="5" fill="#d5efe1"/><circle cx="10" cy="-101" r="5" fill="#d5efe1"/><path d="M-21 -113Q-39 -148 -59 -151M21 -113Q39 -148 59 -151" stroke="#1a263d" stroke-width="4" fill="none"/>${lanternPart}<path d="M-24 15L-41 63M24 15L41 63" stroke="#111a2d" stroke-width="14"/><path d="M-58 68L-25 66M25 66L58 68" stroke="#070d1a" stroke-width="12" stroke-linecap="round"/></g></g>`;
}

export function mast(x: number, base: number, height: number, broken = false): string {
  const top = base - height;
  return `<path d="M${x - 8} ${base}L${x - 2} ${top}L${x + 9} ${top + 5}L${x + 7} ${base}Z" fill="#13172a" stroke="#506479" stroke-width="3"/>${broken ? `<path d="M${x} ${top + 5}L${x + 57} ${top + 42}" stroke="#11172a" stroke-width="9"/><path d="M${x + 49} ${top + 34}l17 6-12 9" fill="#2d3648"/>` : ''}`;
}

export function planks(x: number, y: number, width: number, height: number, seed = 1): string {
  const random = seeded(seed);
  let out = `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="4" fill="url(#wood)" stroke="#080d1b" stroke-width="6"/>`;
  for (let yy = y + 16; yy < y + height; yy += 24) out += `<path d="M${x + 8} ${yy}Q${x + width * .35} ${yy + (random() * 6 - 3)} ${x + width * .68} ${yy - 1}T${x + width - 8} ${yy + random() * 4 - 2}" stroke="#506071" stroke-width="2" opacity=".36" fill="none"/>`;
  for (let xx = x + 58; xx < x + width; xx += 92) out += `<path d="M${xx} ${y}l${(random() * 8 - 4).toFixed(1)} ${height}" stroke="#0a1020" stroke-width="4" opacity=".4"/>`;
  return out;
}

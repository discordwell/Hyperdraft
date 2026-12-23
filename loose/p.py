import re
p='games/mtg/blows.ts'; s=open(p).read()
a=s.index("/** Where a blow is felt in its time"); b=s.index("/** What an item on the stack does")
s=s[:a]+'''/** How the body gets there, by the clock of its blow, and home again: `x`, `y` lead to where it stands against the one it strikes.
 *  To be added to how it stands. */
export function motion(way: Way, x: number, y: number, { wind, lands, felt, over }: Clock): Keyframe[] {
  const lean = x < 0 ? -1 : 1, far = Math.hypot(x, y) || 1, back = Math.min(0.3, 46 / far);
  const at = (ms: number, k: number, turn = 0, grow = 1, up = 0, easing = 'ease-in-out'): Keyframe => ({ offset: ms / over, transform: `translate(${x * k}px, ${y * k - up}px) rotate(${turn * lean}deg) scale(${grow})`, easing });
  const between = (part: number) => wind + (lands - wind) * part, home = at(over, 0), still = at(0, 0, 0, 1, 0, 'ease-out');
  switch (way) {
    case 'leap': return [still, at(wind, -back * 0.5, 0, 0.9), at(between(0.55), 0.55, 8, 1.16, 96, 'ease-in'), at(lands, 1, -4, 1.08), at(felt, 1, -4, 1.08, 0, 'ease-out'), home];
    case 'swoop': return [still, at(wind, -back, -9, 1.06, 58, 'cubic-bezier(.5,0,1,.7)'), at(lands, 1, 13, 1.12), at(felt, 1, 13, 1.12, 0, 'ease-out'), at((felt + over) / 2, 0.5, -6, 1.06, 60), home];
    case 'peck': return [still, at(wind * 0.6, -back * 0.6, -10), at(wind, 0.7, 14), at(between(0.45), 0.5, -8, 1, 0, 'ease-in'), at(lands, 1, 17, 1.05), at(felt, 1, 17, 1.05, 0, 'ease-out'), home];
    case 'lash': return [still, at(wind, -back, -18, 1, 0, 'cubic-bezier(.6,0,1,.6)'), at(lands, 0.92, 26, 1.1), at(felt, 0.92, 26, 1.1, 0, 'ease-out'), at((felt + over) / 2, 0.3, -7), home];
    case 'stand': return [still, at(wind, -Math.min(0.12, 34 / far), -7, 1.03, 0, 'ease-out'), at(between(0.35), Math.min(0.2, 60 / far), 8, 1.12), at(felt, Math.min(0.16, 48 / far), 6, 1.08), home];
    default: return [still, at(wind, -back, -6, 0.96, 0, 'cubic-bezier(.6,0,1,.6)'), at(lands, 1, 8, 1.1), at(felt, 1, 8, 1.1, 0, 'ease-out'), home];
  }
}

'''+s[b:]
s=s.replace("import type { Card, Item } from '../../magic';","import type { Card, Item } from '../../magic';\nimport type { Clock } from '../../magic/clock';")
open(p,'w').write(s)

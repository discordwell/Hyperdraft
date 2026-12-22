import re, os
src = open(os.path.expanduser('~/lab/cats-board/out/room.collapsed.js')).read().split('\n')
starts = {}
for i, l in enumerate(src):
    m = re.match(r'^(?:function|const) (\w+)', l)
    if m: starts[m[1]] = i
order = sorted(starts.values()) + [len(src)]
def part(name):
    a = starts[name]; b = next(x for x in order if x > a)
    t = src[a:b]
    while t and (not t[-1].strip() or t[-1].startswith('//')): t.pop()
    return '\n'.join(t)
sig = {
 'quad': ('const quad = (...p) =>', 'export const quad = (...p: Pt[]) =>'),
 'rr': ('const rr = (x, y, w, h, r) =>', 'export const rr = (x: number, y: number, w: number, h: number, r: number) =>'),
 'leafPath': ('function leafPath(x, y, len, wid, a)', 'function leafPath(x: number, y: number, len: number, wid: number, a: number)'),
 'wallpaper': ('function wallpaper(g, L, box, R, tone = PAL, s = 1)', 'function wallpaper(g: Brush, box: Box, R: Rand, tone = PAL, s = 1)'),
 'boards': ('function boards(g, L, cols, line, R)', 'function boards(g: Brush, L: Layout, cols: string[], line: string, R: Rand)'),
 'couch': ('function couch(g, x, y, w, pal, sun = 1)', 'export function couch(g: Brush, x: number, y: number, w: number, pal: typeof PAL.couch, sun = 1)'),
 'outside': ('function outside(g, L)', 'function outside(g: Brush, L: Layout)'),
 'windowFrame': ('function windowFrame(g, L)', 'function windowFrame(g: Brush, L: Layout)'),
 'plant': ('function plant(g, x, y, s)', 'function plant(g: Brush, x: number, y: number, s: number)'),
 'shelf': ('function shelf(g, x, y, w, k)', 'function shelf(g: Brush, x: number, y: number, w: number, k: number)'),
 'paintRoom': ('function paintRoom(L, dpr)', 'export function paintRoom(L: Layout, dpr: number): Sheet'),
 'paintLap': ('function paintLap(L, dpr)', 'export function paintLap(L: Layout, dpr: number): Sheet'),
 'paintCurtain': ('function paintCurtain(w, h, px, flip)', 'export function paintCurtain(w: number, h: number, px: number, flip: boolean): Sheet'),
 'kibbleRaw': ('function kibbleRaw(g, x, y, s, i)', 'export function kibble(g: Brush, x: number, y: number, s: number, i: number)'),
 'bowlRaw': ('function bowlRaw(g, x, y, w, fill, label, o = {})', 'export function bowl(g: Brush, x: number, y: number, w: number, fill: number, sick: boolean)'),
 'yarnRaw': ('function yarnRaw(g, x, y, r, on = 1, t = 0)', 'export function yarn(g: Brush, x: number, y: number, r: number, on: boolean)'),
 'clockRaw': ('function clockRaw(g, x, y, r, round, on = 1, t = 0)', 'export function clock(g: Brush, x: number, y: number, r: number, round: number, on: boolean)'),
 'basketRaw': ('function basketRaw(g, x, y, w, n, t = 0)', 'export function basket(g: Brush, x: number, y: number, w: number, full: boolean)'),
}
def get(n):
    t = part(n)
    if n in sig:
        a, b = sig[n]
        assert a in t, n
        t = t.replace(a, b)
    return t
room = '\n'.join(get(n) for n in ['PAL','quad','rr','leafPath','wallpaper','boards','couch','outside','windowFrame','plant','shelf','paintRoom','FACE','paintLap','paintCurtain'])
signs = '\n'.join(get(n) for n in ['KIB','kibbleRaw','bowlRaw','yarnRaw','clockRaw','basketRaw'])
base = os.path.expanduser('~/wt/cats/frontend/src/table/games/cats/paint/')
head = "/** The room you live in, painted once for each size of the board: your wall, floor and couch, the window, and through it the neighbours' house with its front open. */\nimport { edgeAt, type Layout } from '../layout';\nimport { TAU, brushOf, brushed, canvas, clamp, curve, ell, furry, gouache, lerp, mix, pathOf, rgba, rng, type Box, type Brush, type Poly, type Pt, type Rand, type Sheet } from './tools';\n\n"
open(base+'room.ts','w').write(head + room.replace('const PAL', 'export const PAL',1) + '\n')
head2 = "/** The things that stand about in the room: the food bowl, the ball of wool, the alarm clock, the basket. */\nimport { PAL, quad, rr } from './room';\nimport { INK } from './coats';\nimport { TAU, brushed, ell, gouache, mix, num, pathOf, rng, type Brush } from './tools';\n\n"
open(base+'signs.ts','w').write(head2 + signs + '\n')

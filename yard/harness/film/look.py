# Makes sheets, numbers and sound pictures out of what film.mjs caught. Called by film.mjs only.
import json, math, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFont

FFMPEG = os.environ.get('FILM_FFMPEG') or 'ffmpeg'
FACES = [('/System/Library/Fonts/Supplemental/Arial.ttf', '/System/Library/Fonts/Supplemental/Arial Bold.ttf'), ('/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'), ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')]
FACE = next((f for f in FACES if all(map(os.path.exists, f))), None)
fonts = {}
def font(n, bold=False):
    k = (n, bold)
    if k not in fonts: fonts[k] = ImageFont.truetype(FACE[bold], n) if FACE else ImageFont.load_default(n)
    return fonts[k]
CW, CH = 24, 13            # the page in cells
PX = 18                    # points of a cell in the small copy
WAIT = 80                  # ms of quiet on both sides that make a change a jump

def ms(v): return f'{"+" if v >= 0 else "−"}{abs(round(v))}'

def small(path):
    im = Image.open(path); im.draft('RGB', (CW * PX, CH * PX)); return np.asarray(im.convert('RGB').resize((CW * PX, CH * PX), Image.BOX), dtype=np.int16)

def where(c0, r0, c1, r1, size):
    w, h = size['width'], size['height']; x0, y0, x1, y1 = (round(v) for v in (c0 * w / CW, r0 * h / CH, c1 * w / CW, r1 * h / CH))
    if (c1 - c0) * (r1 - r0) >= 0.8 * CW * CH: return 'the whole page'
    cx, cy = (c0 + c1) / 2 / CW, (r0 + r1) / 2 / CH
    v = 'top' if cy < 0.36 else 'bottom' if cy > 0.64 else 'middle'; u = 'left' if cx < 0.36 else 'right' if cx > 0.64 else 'centre'
    return f'{v} {u} (x {x0} to {x1}, y {y0} to {y1})'

def changes(m):
    fr = m['frames']; t0 = m['t0']
    n = len(fr)
    share = np.zeros((n, CH, CW), np.float32)       # how much of each cell differs from the frame before
    strong = np.zeros((n, CH, CW), np.float32)
    away = np.zeros((n, CH, CW), np.float32)        # how much differs from the last frame before the press
    base = max([i for i, f in enumerate(fr) if f['t'] <= t0], default=0)
    cells = lambda b: b.reshape(CH, PX, CW, PX).mean(axis=(1, 3))
    with ThreadPoolExecutor(6) as ex:
        ref = small(fr[base]['f']) if n else None; prev = None; i = 0
        for k in range(0, n, 48):
            for im in ex.map(small, [f['f'] for f in fr[k:k + 48]]):
                if prev is not None:
                    d = np.abs(im - prev).max(axis=2); share[i] = cells(d > 4); strong[i] = cells(d > 14)
                away[i] = cells(np.abs(im - ref).max(axis=2) > 14); prev = im; i += 1
    return share, strong, away, base

def patches(c):
    """the cells of c that hang together, corners counted"""
    left, out = set(zip(*map(list, np.where(c)))), []
    while left:
        g, todo = np.zeros(c.shape, bool), [left.pop()]
        while todo:
            r, k = todo.pop(); g[r, k] = True
            near = {(r + a, k + b) for a in (-1, 0, 1) for b in (-1, 0, 1)} & left; left -= near; todo += near
        out.append(g)
    return out

def describe(m):
    fr, t0 = m['frames'], m['t0']; T = np.array([f['t'] - t0 for f in fr]); n = len(fr)
    out = {'firstChangeMs': None, 'movedBefore': False, 'movements': [], 'jumps': [], 'ambientPercent': 0}
    if n < 2: return out, None, None
    share, strong, away, base = changes(m)
    calm = [i for i in range(1, n) if fr[i]['t'] < m['jsAt'] - 5]                   # before anything was done: what moves by itself
    amb = share[calm].max(axis=0) if calm else np.zeros((CH, CW))
    out['ambientPercent'] = round(float(share[calm].mean() * 100), 2) if calm else 0
    # a cell counts as moving when it changes more than it does by itself
    lim = np.where(amb > 0, np.minimum(amb * 1.5 + 0.06, 0.97), 0.015); act = share > lim; act[0] = False
    newly = act & (away > 0.01)
    first = None
    for i in range(n):
        if T[i] > 0 and (act[i].any() if amb.max() == 0 else newly[i].sum() >= 1): first = i; break
    if first is not None: out['firstChangeMs'] = round(float(T[first]))
    out['movedBefore'] = bool(any(act[i].any() for i in range(1, n) if -110 < T[i] <= 0 and fr[i]['t'] > m['jsAt']))
    amount = strong.reshape(n, -1).mean(axis=1) * 100
    moving = act.reshape(n, -1).sum(axis=1)
    # runs of movement
    runs, cur = [], None
    for i in range(1, n):
        if T[i] < -150 or moving[i] < 1: continue
        if cur and T[i] - T[cur[-1]] <= 130: cur.append(i)
        else: cur = [i]; runs.append(cur)
    for r in runs:
        rows, cols = np.where(act[r].any(axis=0)); biggest = max(float(share[i][act[i]].sum() / (CW * CH) * 100) for i in r)
        sums = np.cumsum([float(share[i][act[i]].sum()) for i in r]); most = T[r[int(np.searchsorted(sums, sums[-1] * 0.95))]]
        out['movements'].append({'mostDoneBy': round(float(most)), 'from': round(float(T[r[0]])), 'to': round(float(T[r[-1]])), 'pictures': len(r), 'mostPercent': round(biggest, 1), 'word': 'one single change' if len(r) == 1 else 'two pictures' if len(r) == 2 else 'moves', 'where': where(cols.min(), rows.min(), cols.max() + 1, rows.max() + 1, m['size'])})
    if out['firstChangeMs'] is None: out['firstChangeMs'] = next((max(1, x['from']) for x in out['movements'] if x['to'] > 0 and x['mostPercent'] >= 0.05), None)
    # jumps: cells that change strongly in one frame and are quiet before and after
    for i in range(1, n):
        if T[i] < -150: continue
        near = [j for j in range(1, n) if j != i and abs(T[j] - T[i]) <= WAIT]
        quiet = ~(strong[near] > 0.05).any(axis=0) if near else np.ones((CH, CW), bool)
        c = (strong[i] > 0.22) & quiet & act[i]
        if c.sum() < 4: continue
        for g in patches(c):
            if g.sum() < 4: continue
            rows, cols = np.where(g); out['jumps'].append({'ms': round(float(T[i])), 'percent': round(float(strong[i][g].sum() / (CW * CH) * 100), 1), 'where': where(cols.min(), rows.min(), cols.max() + 1, rows.max() + 1, m['size'])})
    same = {}
    for j in sorted(out['jumps'], key=lambda j: -j['percent']):
        if j['ms'] in same: k = same[j['ms']]; k['percent'] = round(k['percent'] + j['percent'], 1); k['where'] += '; ' + j['where'] if k['where'].count(';') < 2 else ''
        else: same[j['ms']] = j
    out['jumps'] = list(same.values()); out['jumps'].sort(key=lambda j: -j['percent']); out['jumps'] = sorted(out['jumps'][:14], key=lambda j: j['ms'])
    use = [i for i in range(1, n) if T[i] > 0]; sums = np.cumsum([float(share[i][act[i]].sum()) for i in use]) if use else np.zeros(1)
    out['quietAfter'] = max([float(T[use[int(np.searchsorted(sums, sums[-1] * 0.985))]]) if use and sums[-1] > 0 else 0] + [j['ms'] for j in out['jumps']] + [x['to'] for x in out['movements'] if x['mostPercent'] >= 0.3 and x['to'] - x['from'] < 700])
    out['changePerFrame'] = [[round(float(T[i])), round(float(amount[i]), 2)] for i in range(1, n) if T[i] >= -150]
    # the part of the page that moves
    use = [i for i in range(1, n) if T[i] >= -150]; heat = (np.where(act[use], share[use], 0)).sum(axis=0) if use else np.zeros((CH, CW)); box = None
    if heat.max() > 0:
        keep = heat >= max(heat.max() * 0.02, 0.02); rows, cols = np.where(keep); box = [max(0, cols.min() - 1), max(0, rows.min() - 1), min(CW, cols.max() + 2), min(CH, rows.max() + 2)]
    return out, amount, box

def smooth(m, T):
    iv = [t - m['t0'] for t in m['intervals']]; d = [(iv[i], iv[i] - iv[i - 1]) for i in range(1, len(iv)) if iv[i] >= -150]
    gaps = [T[i] - T[i - 1] for i in range(1, len(T)) if T[i] > -150]
    o = {'longestMs': round(max((x[1] for x in d), default=0)), 'over34': sum(x[1] > 34 for x in d), 'over20': sum(x[1] > 20 for x in d), 'counted': len(d), 'longOnes': [{'ms': round(a), 'long': round(b)} for a, b in sorted(d, key=lambda x: -x[1])[:8] if b > 34], 'why': [{'ms': round(l['t'] - m['t0']), 'long': l['ms'], 'scripts': l['scripts']} for l in m['longs']][:10], 'pictures': len(gaps), 'pictureGapMedian': round(float(np.median(gaps)), 1) if gaps else None, 'loadOfTheMachine': round(m['load'], 1), 'machineSlowerThanItsBest': m.get('slow')}
    o['text'] = f'{o["counted"]} frames of the page, longest {o["longestMs"]} ms, {o["over34"]} over 34 ms' + (f' (at {", ".join(str(x["ms"]) for x in o["longOnes"][:6])})' if o['longOnes'] else '') + f'; {o["pictures"]} pictures filmed'
    if (o['loadOfTheMachine'] > 16 and o['over34']) or (m.get('slow') or 1) >= 1.4: o['text'] += f'; OTHERS KEPT THE MACHINE BUSY (load {o["loadOfTheMachine"]}' + (f', {m["slow"]} times slower than at its best' if m.get('slow') else '') + '): long frames may not be the game\'s, film it again later to be sure'
    if m.get('slowly'): o['text'] = f'{o["pictures"]} pictures, taken one by one with the page\'s clock standing still for each, for this machine has no graphics card: the times are the game\'s own, but whether it runs smoothly is not to be seen here'
    elif m.get('noCard') and o['over34']: o['text'] += '; THIS MACHINE HAS NO GRAPHICS CARD' + (' AND IS TOO SLOW FOR THIS PAGE: long frames and late times, those of sounds too, are not the game\'s' if o['over34'] * 3 > o['counted'] else ': a long frame may be its own')
    return o

def loud(path):
    r = subprocess.run([FFMPEG, '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    def last(p):
        x = re.findall(p, r[r.rfind('Summary:'):]); 
        return float(x[0]) if x and x[0] not in ('-', '-inf') else None
    mo = [float(x) for x in re.findall(r'M:\s*(-?[\d.]+)', r)]
    return {'lufs': last(r'I:\s*(-?[\d.]+|-inf) LUFS'), 'loudestMomentLufs': max(mo) if mo else None, 'truePeakDb': last(r'Peak:\s*(-?[\d.]+|-inf) dBFS'), 'rangeLu': last(r'LRA:\s*(-?[\d.]+)')}

def wav(path):
    r = subprocess.run([FFMPEG, '-v', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', '48000', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.int16).astype(np.float32) / 32768

def db(v): return 20 * math.log10(v) if v > 1e-6 else -120
def level(a): return db(float(np.sqrt(np.mean(a * a)))) if len(a) else -120

MAP = np.array([[0, 0, 4], [31, 12, 72], [85, 15, 109], [136, 34, 106], [186, 54, 85], [227, 89, 51], [249, 140, 10], [249, 201, 50], [252, 255, 164]], float)
def paint(v):
    x = np.clip(v, 0, 1) * (len(MAP) - 1); i = np.minimum(x.astype(int), len(MAP) - 2); u = (x - i)[..., None]; return (MAP[i] * (1 - u) + MAP[i + 1] * u).astype(np.uint8)

def spectrum(a, w, h):
    n = 4096 if len(a) > 48000 * 20 else 2048; win = np.hanning(n); L = len(a); a = np.pad(a, (n // 2, n)); per = max(1, min(6, int(L / w / 1024) + 1)); F = np.fft.rfftfreq(n, 1 / 48000)
    top = np.geomspace(20000, 40, h + 1); out = np.zeros((h, w), np.float32)
    lo = np.searchsorted(F, top[1:]); hi = np.maximum(np.searchsorted(F, top[:-1]), lo + 1)
    for x in range(w):
        p = 0
        for k in range(per):
            s = int(L * (x + k / per) / w); p = p + np.abs(np.fft.rfft(a[s:s + n] * win)) ** 2
        p = np.sqrt(p / per) / (n / 4); c = np.concatenate([[0], np.cumsum(p ** 2)]); out[:, x] = np.sqrt((c[np.minimum(hi, len(F))] - c[np.minimum(lo, len(F) - 1)]) / 1)
    return np.clip((20 * np.log10(out + 1e-7) + 96) / 84, 0, 1)

def soundpicture(a, path, begin, end, marks, title, w=1800):
    """a: samples from begin to end (ms); marks: [(ms, text, colour)]"""
    H, WV, TOP, LEFT = 460, 110, 96, 62; im = Image.new('RGB', (w + LEFT + 10, TOP + H + WV + 34), (18, 18, 20)); g = ImageDraw.Draw(im)
    g.text((LEFT, 6), title, font=font(17, True), fill=(235, 235, 235))
    if len(a): im.paste(Image.fromarray(paint(spectrum(a, w, H))), (LEFT, TOP))
    for f, s in [(50, '50 Hz'), (100, '100'), (200, '200'), (500, '500'), (1000, '1 kHz'), (2000, '2'), (5000, '5'), (10000, '10'), (20000, '20')]:
        y = TOP + H * math.log(20000 / f) / math.log(500); g.line((LEFT - 5, y, LEFT, y), fill=(160, 160, 160)); g.text((LEFT - 8, y), s, font=font(13), fill=(190, 190, 190), anchor='rm')
    X = lambda t: LEFT + (t - begin) / (end - begin) * w
    y0 = TOP + H + WV / 2 + 4; g.line((LEFT, y0, LEFT + w, y0), fill=(70, 70, 70)); k = len(a) / w if len(a) else 1
    for x in range(w):
        s = a[int(x * k):int((x + 1) * k) + 1]
        if len(s): v = max(float(np.abs(s).max()), 0.0); c = (120, 200, 160) if v < 0.98 else (255, 80, 70); g.line((LEFT + x, y0 - v * WV / 2, LEFT + x, y0 + v * WV / 2), fill=c)
    span = end - begin; step = next(s for s in (100, 200, 500, 1000, 2000, 5000, 10000, 30000, 60000, 120000, 300000, 600000) if span / s <= 18)
    t = math.ceil(begin / step) * step
    while t <= end: x = X(t); g.line((x, TOP + H + WV + 6, x, TOP + H + WV + 12), fill=(170, 170, 170)); g.text((x, TOP + H + WV + 14), f'{t:g} ms' if span < 60000 else f'{t / 1000:g} s', font=font(13), fill=(200, 200, 200), anchor='ma'); t += step
    ends = [0, 0, 0]
    for t, s, c in sorted(marks):
        if not begin <= t <= end: continue
        x = X(t); g.line((x, TOP - 4, x, TOP + H + WV + 4), fill=c); wd = g.textlength(s, font=font(13))
        for r in range(3):
            if x >= ends[r]: g.text((x + 2, 30 + r * 20), s, font=font(13), fill=c); ends[r] = x + wd + 10; break
    im.save(path, quality=88)

def soundname(s):
    if s.get('oneOf'): return 'one of ' + '/'.join(dict.fromkeys(s['oneOf']))
    if s.get('name') and not s['name'].startswith(('made in', 'rendered in')): return s['name']
    if s.get('called'): return s['called']
    if s.get('name'): return s['name']
    if s.get('hz'): return f'{s["wave"]} tone {s["hz"]}' + (f'→{s["toHz"]}' if s['toHz'] != s['hz'] else '') + ' Hz'
    return s['kind']
def brief(name): return name if name.startswith(('made in', 'rendered in', 'a file of')) else name.split('/')[-1]

def hearing(m, a, begin):
    """groups the starts that belong together, and says how much louder it got"""
    t0 = m['t0']; S = m['sounds']; groups = []
    for s in S:
        t = s['t'] - t0; g = groups[-1] if groups else None
        if g and t - g['ms'] <= 30: g['sounds'].append(s)
        else: groups.append({'ms': round(t), 'sounds': [s]})
    def at(t, n): i = int((t - begin) * 48); return a[max(0, i):max(0, i + n * 48)]
    lines = []
    for g in groups:
        before, after = level(at(g['ms'] - 70, 60)), max(level(at(g['ms'] + k, 60)) for k in (5, 45, 85, 125)); g['beforeDb'] = round(before); g['afterDb'] = round(after)
        names = {}
        for s in g['sounds']: k = brief(soundname(s)); names[k] = names.get(k, 0) + 1
        lengths = [s['ms'] for s in g['sounds'] if s.get('ms')]; loop = any(s.get('loop') and not s.get('ms') for s in g['sounds'])
        g['text'] = f'{ms(g["ms"])} ms: ' + ', '.join(f'{k} ×{n}' if n > 1 else k for k, n in list(names.items())[:5]) + (f' and {len(names) - 5} more' if len(names) > 5 else '') + (f', {max(lengths)} ms long' if lengths else '') + (', a loop' if loop else '') + ('' if m.get('slowly') else f'; the mix goes from {"silence" if before <= -90 else str(round(before)) + " dB"} to {round(after)} dB' if after > -90 else '; nothing of it arrives at the loudspeaker')
    return groups

def tiles(before, end, busy=None):
    if busy is not None: end = min(end, max(busy + 260, 800))      # the pictures go where something happens
    t = [float(x) for x in np.arange(-before, 0, 150)] if before > 0 else []
    t += [float(x) for x in range(0, 801, 60)]; t = [x for x in t if x <= end]
    rest = end - 780
    if rest > 80: room = 36 - len(t) if end > 5200 else 30 - len(t); step = max(150, rest / room); t += [780 + step * k for k in range(1, int(rest / step + 0.5) + 1) if 780 + step * k <= end + 1]
    return t

def sheet(m, times, path, crop=None, across=None, info=None, a=None, begin=0, ring=True):
    fr, t0 = m['frames'], m['t0']; T = [f['t'] - t0 for f in fr]; whole = (times[0], times[-1])
    at = [max([j for j, v in enumerate(T) if v <= t + 1], default=0) for t in times]
    still = {}
    if len(times) > 8:                       # where the picture stands still, one tile is enough
        acts = [i['t'] - t0 for i in m['inputs'] if i['type'] in ('pointerdown', 'pointerup', 'keydown', 'wheel')]; keep = [0]
        for k in range(1, len(times)):
            if at[k] != at[k - 1] or (k > 1 and times[k - 1] < 0) or any(times[k - 1] < z <= times[k] for z in acts): keep.append(k)
            else: still[keep[-1]] = times[k]
        still = {i: still[k] for i, k in enumerate(keep) if k in still}; times = [times[k] for k in keep]
    sc = m['scale']; W, H = m['size']['width'], m['size']['height']
    x0, y0, x1, y1 = crop or (0, 0, W, H); cw, ch = x1 - x0, y1 - y0; n = len(times)
    if not across:
        across = 5 if n <= 30 else 6
        if crop or ch > cw: across = max(3, min(6, across, int(2360 / max(260, min(cw * 1.6, 780)))))
        if ch > cw: across = 6
    across = min(across, n, 6); tw = min(2390 // across - 6, int(cw * 2.2)); th = round(tw * ch / cw); bar = 24
    rows = math.ceil(n / across); full = across * (tw + 6) + 6; foot = 190 if info is not None else 0
    im = Image.new('RGB', (max(full, 1100 if foot else full), 6 + rows * (th + bar + 6) + foot), (28, 28, 31)); g = ImageDraw.Draw(im)
    presses = [i for i in m['inputs'] if i['type'] in ('pointerdown', 'pointerup', 'keydown', 'wheel')]; prev = -1e9
    for k, t in enumerate(times):
        i = max([j for j, v in enumerate(T) if v <= t + 1], default=0); none = m['label'] == 'load-film' and T[0] > t + 1; cx, cy = 6 + (k % across) * (tw + 6), 6 + (k // across) * (th + bar + 6)
        with Image.open(fr[i]['f']) as f:
            f = f.convert('RGB'); s = f.width / W; pic = f.crop((round(x0 * s), round(y0 * s), round(x1 * s), round(y1 * s))).resize((tw, th), Image.LANCZOS)
        if none: pic = Image.new('RGB', (tw, th), (60, 60, 64)); ImageDraw.Draw(pic).text((tw / 2, th / 2), 'nothing yet', font=font(20), fill=(200, 200, 200), anchor='mm')
        im.paste(pic, (cx, cy + bar)); 
        p = [q for q in m['inputs'] if 'x' in q and q['t'] - t0 <= t + 1]
        if p and ring:
            q = p[-1]; down = [z for z in p if z['type'] in ('pointerdown', 'pointerup', 'pointercancel')]; held = bool(down) and down[-1]['type'] == 'pointerdown'; px, py = cx + (q['x'] - x0) * tw / cw, cy + bar + (q['y'] - y0) * th / ch
            if cx < px < cx + tw and cy + bar < py < cy + bar + th: r = 9 if held else 6; g.ellipse((px - r - 1, py - r - 1, px + r + 1, py + r + 1), outline=(0, 0, 0), width=2); g.ellipse((px - r, py - r, px + r, py + r), outline=(255, 60, 200) if held else (255, 255, 255), width=3 if held else 2)
        head = f'{ms(t)} ms'; g.text((cx + 2, cy + 2), head, font=font(17, True), fill=(255, 255, 255)); x = cx + 10 + g.textlength(head, font=font(17, True))
        said = [((z['t'] - t0), {'pointerdown': 'PRESS', 'pointerup': 'let go', 'keydown': f'KEY {z.get("key")}', 'wheel': 'wheel'}[z['type']], (255, 120, 215)) for z in presses if prev < z['t'] - t0 <= t] + [(z['t'] - t0, '♪', (140, 220, 170)) for z in m['sounds'] if prev < z['t'] - t0 <= t]
        seen = {}
        for u, s, c in sorted(said, key=lambda z: z[0]):
            if s == '♪': seen.setdefault('♪', [u, 0, c]); seen['♪'][1] += 1
            else: seen[f'{s} {ms(u)}'] = [u, 1, c]
        for s, (u, c_, c) in seen.items():
            txt = f'sound {ms(u)}' + (f' ×{c_}' if c_ > 1 else '') if s == '♪' else s; wd = g.textlength(txt, font=font(14))
            if x + wd > cx + tw: break
            g.text((x, cy + 5), txt, font=font(14), fill=c); x += wd + 9
        note = f'stands still to {ms(m.get("rest") if k == n - 1 and m.get("rest") else still[k])}' if k in still else f'little or nothing after this, to {ms(m["rest"])}' if k == n - 1 and m.get('rest') else ''
        if note and x + g.textlength(note, font=font(13)) < cx + tw - 6: g.text((cx + tw - 4, cy + 5), note, font=font(13), fill=(230, 215, 120), anchor='ra')
        prev = t
    if foot: strip(g, 6, im.height - foot + 4, im.width - 12, foot - 10, info, m, a, begin, whole[0], m.get('rest') or whole[1])
    im.save(path, quality=86); return path

def strip(g, x, y, w, h, info, m, a, begin, t1, t2):
    """under the sheet: change from frame to frame, the sound, presses, long frames, on one line of time"""
    L = 96; X = lambda t: x + L + (t - t1) / max(1, t2 - t1) * (w - L - 8); mid = y + h * 0.52; H1 = h * 0.42; f = font(13)
    g.rectangle((x, y, x + w, y + h), fill=(18, 18, 20)); g.text((x + 6, y + 14), 'picture', font=f, fill=(255, 205, 110)); g.text((x + 6, y + 30), 'changes', font=f, fill=(255, 205, 110)); g.text((x + 6, mid + 16), 'sound', font=f, fill=(140, 220, 170))
    for t, v in info.get('changePerFrame', []):
        if t1 <= t <= t2: g.line((X(t), mid - 4, X(t), mid - 4 - max(1, math.sqrt(min(v, 100) / 100) * H1)), fill=(255, 205, 110), width=2)
    if a is not None and len(a):
        c = mid + 24
        for q in range(int(X(t1)), int(X(t2))):
            u = t1 + (q - X(t1)) / max(1, X(t2) - X(t1)) * (t2 - t1); i = int((u - begin) * 48); s = a[max(0, i):max(0, i + int((t2 - t1) / (w - L) * 48) + 1)]
            if len(s): v = min(1, float(np.abs(s).max()) ** 0.6) * 22; g.line((q, c - v, q, c + v), fill=(90, 165, 125))
    for s in m['sounds']:
        t = s['t'] - m['t0']
        if t1 <= t <= t2: g.line((X(t), mid, X(t), mid + 48), fill=(190, 255, 215))
    for l in info.get('smooth', {}).get('longOnes', []): 
        if t1 <= l['ms'] <= t2: g.rectangle((X(l['ms'] - l['long']), y + 2, X(l['ms']), y + 9), fill=(255, 70, 60))
    for i in m['inputs']:
        t = i['t'] - m['t0']
        if i['type'] in ('pointerdown', 'pointerup', 'keydown') and t1 <= t <= t2: g.line((X(t), y + 2, X(t), y + h - 20), fill=(255, 120, 215), width=2 if i['type'] != 'pointerup' else 1)
    span = t2 - t1; step = next(s for s in (100, 200, 500, 1000, 2000, 5000) if span / s <= 16 or s == 5000); t = math.ceil(t1 / step) * step
    while t <= t2: g.text((X(t), y + h - 17), str(round(t)), font=f, fill=(200, 200, 200), anchor='ma'); g.line((X(t), y + h - 22, X(t), y + h - 18), fill=(200, 200, 200)); t += step

def moment(m):
    T = [f['t'] - m['t0'] for f in m['frames']]; end = m['end'] - m['t0']; info, amount, box = describe(m); info['smooth'] = smooth(m, T)
    a = wav(m['wav']); begin = m['wavFrom'] - m['t0']; L = loud(m['wav']); groups = hearing(m, a, begin); L['peakBeforeClippingDb'] = round(db(m['floatPeak']), 1)
    silent = m['floatPeak'] < 1e-4
    r = {'label': m['label'], 'sheet': None, 'close': None, 'json': m['out'] + '.json', 'zero': m['how']}
    if m['frames']:
        last = info.get('quietAfter', 0); times = tiles(m['before'], end, last); m['rest'] = end if times and times[-1] < end - 200 else None; r['sheet'] = sheet(m, times, m['out'] + '.jpg', info=info, a=a, begin=begin)
        if box and (box[2] - box[0]) * (box[3] - box[1]) < 0.45 * CW * CH:
            w, h = m['size']['width'], m['size']['height']; c = [box[0] * w / CW, box[1] * h / CH, box[2] * w / CW, box[3] * h / CH]
            for i, lim, least in ((0, w, 260), (1, h, 160)):
                if c[i + 2] - c[i] < least: mid = (c[i] + c[i + 2]) / 2; c[i] = max(0, min(lim - least, mid - least / 2)); c[i + 2] = min(lim, c[i] + least)
            r['close'] = sheet(m, times, m['out'] + '-close.jpg', crop=[round(v) for v in c])
        elif os.path.exists(m['out'] + '-close.jpg'): os.remove(m['out'] + '-close.jpg')
    sp = m['out'] + '-sound.jpg'
    if silent and os.path.exists(sp): os.remove(sp)
    if not silent: soundpicture(a, sp, begin, end, [(i['t'] - m['t0'], {'pointerdown': 'PRESS', 'pointerup': 'let go', 'keydown': 'KEY'}[i['type']], (255, 120, 215)) for i in m['inputs'] if i['type'] in ('pointerdown', 'pointerup', 'keydown')] + [(g['ms'], brief(soundname(g['sounds'][0]))[:26] + (f' +{len(g["sounds"]) - 1}' if len(g['sounds']) > 1 else ''), (150, 230, 255)) for g in groups], f'{m["label"]}   {L["lufs"]} LUFS, true peak {L["truePeakDb"]} dB   (time 0 is {m["how"]})')
    r.update({'firstChangeMs': info['firstChangeMs'], 'movedBefore': info['movedBefore'], 'movements': info['movements'], 'jumps': info['jumps'], 'frames': info['smooth']})
    txt = 'nothing at all' if silent and not m['sounds'] and not m.get('slowly') else (f'{len(m["sounds"])} sounds started; music and loudness are not in a film taken picture by picture: film the like again with --live for them' if m.get('slowly') else f'{len(m["sounds"])} sounds started, but nothing reaches the loudspeaker' if silent else f'{len(m["sounds"])} sounds started; the whole mix {L["lufs"]} LUFS, loudest moment {L["loudestMomentLufs"]} LUFS, true peak {L["truePeakDb"]} dB' + (', IT CLIPS' if m['floatPeak'] > 1 else '')) + (f'; already playing: {", ".join(brief(p) for p in m["playing"])}' if m['playing'] else '')
    if m.get('unheard'): txt += '; asked for and not played: ' + ', '.join(f'{u["sound"]} at {u["ms"]} ({u["why"]})' for u in m['unheard'][:6])
    r['sound'] = {'text': txt, 'groups': [g['text'] for g in groups], 'picture': None if silent else sp}
    movesUntil = max((x['to'] for x in info['movements'] if x['pictures'] > 1), default=None)
    full = {'label': m['label'], 'timeZero': m['how'], 'firstChangeMs': info['firstChangeMs'], 'somethingMovedAlreadyBeforeThePress': info['movedBefore'], 'movesUntilMs': movesUntil, 'nearlyAllDoneByMs': round(info.get('quietAfter', 0)), 'movements': info['movements'], 'jumps': info['jumps'], 'movesByItselfPercentPerFrame': info['ambientPercent'], 'frames': info['smooth'], 'loudness': None if m.get('slowly') else L, 'mixIsSilent': None if m.get('slowly') else silent, 'soundGroups': [{k: g[k] for k in ('ms', 'beforeDb', 'afterDb', 'text')} for g in groups], 'sounds': [{'ms': round(s['t'] - m['t0']), 'length': s.get('ms'), **{k: v for k, v in s.items() if k not in ('t', 'asked', 'ms') and v is not None}} for s in m['sounds']], 'alreadyPlaying': m['playing'], 'askedForAndNotPlayed': m.get('unheard', []), 'inputs': [{'ms': round(i['t'] - m['t0']), **{k: v for k, v in i.items() if k in ('type', 'x', 'y', 'key')}} for i in m['inputs'] if i['type'] != 'pointermove'], 'errors': m['errors'], 'changePerFrame': info.get('changePerFrame', []), 'files': {'sheet': r['sheet'], 'close': r['close'], 'sound': r['sound']['picture'], 'wav': m['wav']}}
    json.dump(full, open(m['out'] + '.json', 'w'), indent=1, ensure_ascii=False, allow_nan=False); return r

def again(m, out, o):
    end = m['end'] - m['t0']; a, b = float(o.get('from', -150)), float(o.get('to', end)); every = float(o.get('every') or max(16.7, (b - a) / 29)); times = list(np.arange(a, b + 1, every))[:42]
    crop = [float(v) for v in o['crop'].split(',')] if o.get('crop') else None
    if crop: crop = [crop[0], crop[1], crop[0] + crop[2], crop[1] + crop[3]]
    return {'sheet': sheet(m, times, out + '.jpg', crop=crop, across=int(o['across']) if o.get('across') else None, ring=not o.get('bare'))}

def session(m):
    a = wav(m['file']); L = loud(m['file']); sec = len(a) / 48000; S = m['sounds']; t0 = m['t0']
    count = {}
    for s in S: k = brief(soundname(s)); count[k] = count.get(k, 0) + 1
    w = 24000; lv = [level(a[i:i + w]) for i in range(0, len(a) - w, w)]; hole, run = 0, 0
    for v in lv: run = run + 0.5 if v < -70 else 0; hole = max(hole, run)
    pic = os.path.join(m['out'], 'spectrogram.jpg'); soundpicture(a, pic, 0, max(1000, sec * 1000), [(x['t'] - t0, x['label'], (255, 120, 215)) for x in m['moments']], f'{m["name"]}: the whole session, {L["lufs"]} LUFS, true peak {L["truePeakDb"]} dB', w=2300)
    f = m['file']
    if sec < 120: f = os.path.join(m['out'], 'mix.wav'); subprocess.run([FFMPEG, '-v', 'error', '-y', '-i', m['file'], f]); os.remove(m['file'])
    r = {k: m[k] for k in ('name', 'url', 'why', 'from', 'seconds', 'loaded', 'longFrames', 'errors')}; r.update({'mix': f, 'spectrogram': pic, 'loudness': L, 'samplesOverFull': m['overs'], 'longestSilenceS': hole, 'silentPercent': round(100 * sum(v < -70 for v in lv) / max(1, len(lv))), 'soundsStarted': len(S), 'howOften': dict(sorted(count.items(), key=lambda x: -x[1])[:80]), 'moments': [{'label': x['label'], 'at': round((x['t'] - t0) / 1000, 1)} for x in m['moments']], 'refused': len(m['refused']), 'refusedWhat': sorted({x['what'][:120] for x in m['refused']})[:10]})
    json.dump(r, open(os.path.join(m['out'], 'session.json'), 'w'), indent=1, ensure_ascii=False)
    return {'text': f'  the session: {m["out"]}\n  {m["seconds"]} s, {len(m["moments"])} moments, {len(S)} sounds started ({len(count)} different), {L["lufs"]} LUFS, true peak {L["truePeakDb"]} dB, silent {r["silentPercent"]}% of the time (longest {hole:g} s)\n  loaded {m["loaded"]["files"]} files, {round(m["loaded"]["bytes"] / 1000)} kB; {len(m["refused"])} requests that were not GET were refused; {len(m["errors"])} errors'}

def grid(path, scale):
    im = Image.open(path).convert('RGB'); g = ImageDraw.Draw(im, 'RGBA'); s = float(scale)
    for x in range(100, round(im.width / s), 100): g.line((x * s, 0, x * s, im.height), fill=(255, 0, 200, 150 if x % 500 == 0 else 70)); g.text((x * s + 2, 1), str(x), font=font(13), fill=(255, 0, 200, 255), stroke_width=2, stroke_fill=(255, 255, 255, 255))
    for y in range(100, round(im.height / s), 100): g.line((0, y * s, im.width, y * s), fill=(255, 0, 200, 150 if y % 500 == 0 else 70)); g.text((1, y * s + 1), str(y), font=font(13), fill=(255, 0, 200, 255), stroke_width=2, stroke_fill=(255, 255, 255, 255))
    im.save(path, quality=90); return {}

what = sys.argv[1]
if what == 'moment': r = moment(json.load(open(sys.argv[2])))
elif what == 'again': r = again(json.load(open(sys.argv[2])), sys.argv[3], json.loads(sys.argv[4]))
elif what == 'session': r = session(json.load(open(sys.argv[2])))
elif what == 'grid': r = grid(sys.argv[2], sys.argv[3])
print(json.dumps(r, ensure_ascii=False))

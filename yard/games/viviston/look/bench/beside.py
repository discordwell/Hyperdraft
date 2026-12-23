# beside.py LOOK: writes `beside.ts` from `parts.ts` and the pictures: how far each hand with its part goes out to both sides of the wrist, in steps of 40 dots upwards from there. What it costs at a dock stands where nothing of that is (asked for so, 2026-12-23). Run again when a row or a picture of `parts.ts` is new.
import re, sys
import numpy as np
from PIL import Image
L = sys.argv[1]; STEP, MANY = 40, 22; out = []
for n, x, y in re.findall(r"^  '([a-z-]+)': \{ w: \d+, h: \d+, .*?wrist: \{ x: (\d+), y: (\d+) \}", open(f'{L}/parts.ts').read(), re.M):
    al = np.asarray(Image.open(f"{L}/art/{n if n.startswith('arm-') else 'part-' + n}.webp").convert('RGBA'))[..., 3] > 60; x, y = int(x), int(y); sides = ([], [])
    for i in range(MANY):
        at = np.flatnonzero(al[max(0, y - (i + 1) * STEP):max(0, y - i * STEP)].any(0)); sides[0].append(max(0, x - int(at[0])) if len(at) else 0); sides[1].append(max(0, int(at[-1]) + 1 - x) if len(at) else 0)
    out.append(f"  '{n}': [[{', '.join(map(str, sides[0]))}], [{', '.join(map(str, sides[1]))}]],")
open(f'{L}/beside.ts', 'w').write('// Written by `bench/beside.py`: how far each painted hand with its part goes out to the left and to the right of its wrist, in dots of its picture, in steps of so many upwards from there.\n'
  f'export const STEP = {STEP};\nexport const BESIDE: Readonly<Record<string, readonly [readonly number[], readonly number[]]>> = {{\n' + '\n'.join(out) + '\n};\n'); print(len(out), 'hands')

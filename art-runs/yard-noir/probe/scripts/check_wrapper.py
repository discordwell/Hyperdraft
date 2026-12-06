"""Offline checks of codex_image.generate's verification and of matte, replaying real rollouts."""
import json
import shutil
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/tools/art')
import codex_image as ci  # noqa: E402

PROBE = Path('/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/art-runs/yard-noir/probe')
tmp = Path(tempfile.mkdtemp())


class Fake:
    returncode, stdout, stderr = 0, '', ''


def replay(rollout, prompt, refs, transparent, restore=None):
    ci.subprocess.run = lambda *a, **k: Fake()
    ci.find_rollout = lambda work, since: Path(rollout)
    if restore:  # put the moved PNG back where the rollout says Codex saved it
        shutil.copy(restore[0], restore[1])
    try:
        ci.generate(prompt, tmp / 'out.png', refs, transparent)
        return 0
    except ci.GenError as e:
        return e.code, str(e)[:110]


m = json.loads((PROBE / 'identity/R_idle_1.png.json').read_text())
ok = replay(m['session_rollout'], m['prompt'], [PROBE / 'identity/sheet.png'], False,
            restore=(PROBE / 'identity/R_idle_1.png', m['raw_saved_path']))
print('matching call passes:', ok)
shutil.copy(tmp / 'out.png', m['raw_saved_path'])  # restore again for the next cases
print('ref missing from call:', replay(m['session_rollout'], m['prompt'], [], False))
print('extra ref expected:', replay(m['session_rollout'], m['prompt'],
                                    [PROBE / 'identity/sheet.png', PROBE / 'alpha/light_1.png'], False))
print('flag mismatch:', replay(m['session_rollout'], m['prompt'], [PROBE / 'identity/sheet.png'], True))
print('prompt changed:', replay(m['session_rollout'], m['prompt'] + ' Extra.', [PROBE / 'identity/sheet.png'], False))
print('whitespace only:', replay(m['session_rollout'], m['prompt'].replace('\n', '\n '),
                                 [PROBE / 'identity/sheet.png'], False))
Path(m['raw_saved_path']).unlink(missing_ok=True)
noimg = '/Users/discordwell/.codex/sessions/2026/12/02/rollout-2026-12-02T16-19-34-01a238d7-76dd-7370-b0e6-34f0614f5009.jsonl'
print('session without image tool:', replay(noimg, 'x', [], False))

# matte on a synthetic figure: a black ring (hole inside) on a grey key, two specks, a key-coloured eye
from PIL import Image, ImageDraw  # noqa: E402
im = Image.new('RGB', (200, 200), (188, 188, 188))
d = ImageDraw.Draw(im)
d.ellipse((40, 40, 160, 160), fill=(10, 10, 10))
d.ellipse((80, 80, 120, 120), fill=(188, 188, 188))      # 1,257 px hole: should be keyed
d.rectangle((50, 95, 53, 98), fill=(190, 188, 186))      # 16 px key-coloured detail: should stay
d.rectangle((5, 5, 7, 7), fill=(0, 0, 0))               # 9 px speck: dropped
im.save(tmp / 'syn.png')
r = ci.matte(tmp / 'syn.png', tmp / 'syn_out.png')
a = Image.open(tmp / 'syn_out.png').getchannel('A')
print('matte synthetic:', {k: r[k] for k in ('alpha', 'key', 'holes_keyed_px', 'enclosed_key_px', 'components',
                                            'specks_dropped_px', 'fringe_px')},
      'hole alpha', a.getpixel((100, 100)), 'detail alpha', a.getpixel((51, 96)), 'speck alpha', a.getpixel((6, 6)))
rgba = Image.new('RGBA', (200, 200), (0, 0, 0, 0))
ImageDraw.Draw(rgba).ellipse((40, 40, 160, 160), fill=(10, 10, 10, 253))
rgba.putpixel((5, 5), (0, 0, 0, 3))
rgba.save(tmp / 'syn_a.png')
r = ci.matte(tmp / 'syn_a.png', tmp / 'syn_a_out.png')
a = Image.open(tmp / 'syn_a_out.png').getchannel('A')
print('matte real alpha:', {k: r[k] for k in ('alpha', 'components', 'specks_dropped_px')},
      'body alpha', a.getpixel((100, 100)), 'haze alpha', a.getpixel((5, 5)))

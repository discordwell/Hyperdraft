# The moving fold, drawn: blender -b -P anim_render.py -- out/fold 1000x540 N
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lib import *; import json, numpy as np, her
a = sys.argv[sys.argv.index('--')+1:]; w, h = map(int, a[1].split('x')); N = int(a[2]); os.makedirs(a[0], exist_ok=True)
ROSE, SLATE, BONE = '#dcbfb2', '#8f9db4', '#efdcb4'
clear(); her.CR[:] = ['#cf5a3f', '#5b84a8', '#e0ac3c', '#e2d8c0', '#81935a', '#cf5a3f', '#5b84a8', '#e2d8c0', '#e0ac3c']
_m = her.mat; swap = {'#c99a94': ROSE, '#6d7a94': SLATE, '#efe4cc': BONE}
her.mat = lambda n, c: _m(n, swap.get(c, c)); P = her.body('b', 'bare', '', 9); rose, slate = her.mat('rose', '#c99a94'), her.mat('slate', '#6d7a94')
J = json.load(open(f'{HERE}/mesh/b.json')); s = bpy.context.scene; at, to, lens, o = her.VIEW['side']; camera((-7, -300, 6.8), (-7, 0, 6.8), 50, ortho=127)
tone = lambda c: np.where(c[:, 2] > 1.2+.02*c[:, 0]+.5*np.sin(c[:, 0]*.18), 1, 0)
A = np.load(f'{HERE}/mesh/b-body.npz'); e = lambda t: (lambda t: t*t*(3-2*t))(min(1, max(0, t)))
for n in range(N):
    hems = [e((n/35-.085*(6-k))/.30) for k in range(7)]; hems = [0 if q < .01 else 1 if q > .985 else q for q in hems]
    S = np.load(f'{HERE}/mesh/anim/{n:02d}.npz'); L = [her.mesh('skin', S['skin_v'], S['skin_f'], [rose, slate], tone, P)] if len(S['skin_f']) else []
    if len(S['furled_f']): L.append(her.mesh('furl', S['furled_v'], S['furled_f'], [her.mat('bone', '#efe4cc')], None, P))
    L.append(her.mesh('bones', A['bones_v'], her.bare_bones(A['bones_v'], A['bones_f'], hems), [her.mat('bone', '#efe4cc')], None, P))
    for i in range(5): L.append(her.mesh('arm', S[f'arm{i}_v'], S[f'arm{i}_f'], [slate], None, P, J['roots'][i] if n > 1 else J['roots'][i]))
    render(f'{a[0]}/s{n:02d}.png', w*2, h*2, sun=(-.3, -.5, .8), sky='#ffffff', transparent=True)
    d = s.display.shading; d.light = 'FLAT'; d.show_shadows = False; s.render.filepath = f'{a[0]}/f{n:02d}.png'; bpy.ops.render.render(write_still=True)
    for q in L: me = q.data; bpy.data.objects.remove(q); bpy.data.meshes.remove(me)

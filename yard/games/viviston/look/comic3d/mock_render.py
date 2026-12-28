# Her in the place she has in a fight: ortho, a unit is 11.1667 dots of a stage of 1600 x 900, the ribs on today's columns. blender -b -P mock_render.py -- out/mock
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lib import *; import her
D = sys.argv[sys.argv.index('--')+1]; os.makedirs(D, exist_ok=True); clear()
_m = her.mat; swap = {'#c99a94': '#dcbfb2', '#6d7a94': '#8f9db4', '#efe4cc': '#efdcb4'}; her.mat = lambda n, c: _m(n, swap.get(c, c)); her.CR[:] = ['#cf5a3f', '#5b84a8', '#e0ac3c', '#e2d8c0', '#81935a', '#cf5a3f', '#5b84a8', '#e2d8c0', '#e0ac3c']
her.FILL[:] = [0, 1, 2, 5, 7, 10, 11, 13, 15, 19][:9]; her.body('b', 'fight', ','.join(f'x_wait{i}' for i in range(5)), 9); U = 11.1667; X = (800-874)/U; Z = (588-450)/U+.4; camera((X, -300, Z), (X, 0, Z), 50, ortho=1600/U)
render(f'{D}/s00.png', 3200, 1800, sun=(-.3, -.5, .8), sky='#ffffff', transparent=True); d = bpy.context.scene.display.shading; d.light = 'FLAT'; d.show_shadows = False; bpy.context.scene.render.filepath = f'{D}/f00.png'; bpy.ops.render.render(write_still=True)

import re
def fix(p, picks):
    s=open(p).read(); parts=re.split(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> origin/cards/main\n',s,flags=re.S); out=parts[0]
    for i,k in enumerate(range(1,len(parts),3)):
        ours,theirs=parts[k],parts[k+1]; out+=picks[i](ours,theirs)+parts[k+2]
    open(p,'w').write(out)
fix('scripts/compile_cores.py',[lambda o,t: '    "minecraft": ["src/engine/minecraft_core.py", "src/ai/minecraft/win.py", "src/ai/minecraft/bot.py"],\n    "depths": ["src/engine/depths_core.py", "src/ai/depths/judge.py", "src/ai/depths/win.py", "src/ai/depths/think.py"],\n'])
fix('src/ai/depths/think.py',[lambda o,t: 'from src.ai.depths.win import END, Win, different, doomed, is_now, may_be, place, shapes_of\nfrom src.engine.depths_core import Card, Boat, Held, Move, Sea, do, moves, to_move\n',
 lambda o,t: '        kept = sorted(self._beam(root, late), key=lambda e: -e[0])\n        ends = kept[:self.effort.ends]\n        if n == 1 and ends[0][2].winner == self.seat:  # in this deal: who asks for more lines weighs it against them\n'])
fix('tests/table/test_depths.py',[lambda o,t: 'from src.ai.depths.bot import Bot\nfrom src.ai.depths.port import PORT, DepthsGame, heard, move_id\nfrom src.ai.depths.think import Effort, Thinker, answered, redeal, shapes_of\nfrom src.ai.depths.win import Win, doomed, most\n'])

import subprocess,re
def closure(f,*names):
    out=subprocess.run(['python','/tmp/cleanold/closure.py',f,*names],capture_output=True,text=True).stdout.splitlines()[1:]
    imports=[l for l in out if re.match(r'(from|import) ',l)]; rest=[l for l in out if not re.match(r'(from|import) ',l)]
    text=''
    for l in rest:
        if re.match(r'(def|async def|@)',l) and not text.rstrip().endswith('session():') and not text.rstrip().split('\n')[-1].startswith('@'): text+='\n\n'
        text+=l+'\n'
    return imports,text
def w(f,s): open(f,'w').write(s)
# cats
i,t=closure('tests/test_cats_softlock.py','_human_moves'); f='tests/ai/cats/test_fork.py'; s=open(f).read()
s=s.replace('from tests.test_cats_softlock import _human_moves\n','').replace('from src.server.models import CreateMatchRequest\n','from src.server.models import CreateMatchRequest, PlayerActionRequest\n')
s=s.replace('MUTABLE = (list, dict, set, bytearray, CatsGame)\n','MUTABLE = (list, dict, set, bytearray, CatsGame)\n'+t.rstrip('\n')+'\n',1); w(f,s)
# yugioh rig
i,t=closure('tests/test_yugioh_battle.py','_game','_ids','_place'); f='tests/cards/yugioh/ygo_card_rig.py'; s=open(f).read()
s=s.replace("from __future__ import annotations\n\nfrom src.engine.types import ZoneType\nfrom src.engine.yugioh_types import YGOPhase\nfrom tests.test_yugioh_battle import _game, _ids, _place\n",
 "from __future__ import annotations\n\nimport copy\n\nfrom src.cards.yugioh.decks import YGO_DECKS\nfrom src.engine.game import Game\nfrom src.engine.types import ZoneType\nfrom src.engine.yugioh_types import YGOPhase\n")
s=s.replace("(``tests/test_yugioh_battle.py``'s ``_game`` and ``_place``)","(``_game`` and ``_place``)")
a=s.index('\n\ndef act('); s=s[:a].rstrip('\n')+'\n'+t.rstrip('\n')+'\n'+s[a:]; w(f,s)
i,t=closure('tests/test_yugioh_server_path.py','_persons_turn','_run','_send'); f='tests/cards/yugioh/test_ygo14_server.py'; s=open(f).read()
s=s.replace("played to the person's first Main Phase; the cards are placed as\n``tests/test_yugioh_server_path.py`` places them, and the session is closed in the test.","played to the person's first Main Phase, and the session is closed in the test.")
s=s.replace("from __future__ import annotations\n\nfrom ygo_card_rig","from __future__ import annotations\n\nimport asyncio\nimport contextlib\n\nfrom ygo_card_rig")
s=s.replace("from tests.test_yugioh_server_path import _persons_turn, _run, _send\n","from src.server.models import PlayerActionRequest\nfrom src.server.session import session_manager\nfrom tests.server.test_mode_loop import new_match, wait_for_human_turn\n"+t.rstrip('\n')+'\n'); w(f,s)
# depths scripts
i,t=closure('tests/test_depths_smoke.py','_action_to_dict','_is_done'); f='scripts/play/depths_demo.py'; s=open(f).read()
s=re.sub(r'from tests\.test_depths_smoke import _action_to_dict, _is_done.*\n','',s)
m=re.search(r'\n\n+(def |class |@|async def )',s); s=s[:m.start()]+'\n'+t.rstrip('\n')+s[m.start():]; w(f,s)
f='scripts/play/depths_wet_test.py'; s=open(f).read()
s=s.replace('from tests.test_depths_smoke import _action_to_dict','from depths_demo import _action_to_dict'); w(f,s)

import sys, json, subprocess, laidall as L
from tests.table.mtg_table import lay
from src.ai.mtg.port import PORT
src = json.loads(subprocess.run(['node','--input-type=module','-e',"import {SCENES} from '~/lab/mend4-mtg/scenes.mjs'; console.log(JSON.stringify(SCENES))"],capture_output=True,text=True).stdout)
for k in sys.argv[1:]:
    s=src[k]['lay']; g,me,o=lay(L.cards(s['you']),L.cards(s['foe']),active='foe'); d=PORT.decision(g)
    print(k,s.get('wants'),d.kind,[a.label for a in PORT.legal(g,d) if not a.disabled_reason])

import json,collections,subprocess,sys,types
sys.path.insert(0,'.')
from src.cards.yugioh.core_decks import DECKS
K=json.load(open(sys.argv[1]))['decks']; m=types.ModuleType('old'); sys.modules['old']=m
exec(compile(subprocess.run(['git','show','a33bf518c:src/cards/yugioh/core_decks.py'],capture_output=True,text=True).stdout,'old','exec'),m.__dict__)
for k,d in DECKS.items():
    a,b=collections.Counter(d.main),collections.Counter(m.DECKS[k].main); diff={c:a[c]-b[c] for c in a|b if a[c]!=b[c]}
    assert diff==K.get(d.name,{}) and len(d.main)==40 and max(a.values())<=3 and d.extra==m.DECKS[k].extra,(k,diff); print(k,'as picked')

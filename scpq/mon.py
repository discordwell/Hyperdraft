import sys; sys.path.insert(0,'~/wt/scp')
from src.cards.scp.site import SITES
for d in SITES:
    ms=[x for x in d.cards if x.kind=='monster']
    print(d.key, len(d.cards), len(ms), [(x.name,x.need,x.worth,ms.count(x)) for x in dict.fromkeys(ms)])

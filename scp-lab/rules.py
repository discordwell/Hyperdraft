"""var.py secs "dict(...)"  : one rule variant, both sides evolved, then the table. Keys: tt gt wall shot alarm need lie burnstart acts cells"""
import sys, json
sys.path.insert(0,'~/scp-lab')
import evo
from evo import *
def setup(v):
    C.TARGET[:]=[v.get('gt',6),v.get('tt',9)]
    C.LIE_BURNS=v.get('lie',1); C.ACTIONS[:]=[v.get('ga',4),v.get('ta',4)]
    for c in C.BOOK.values():
        if c.door and c.key!='front': object.__setattr__(c,'strength',c.strength+v.get(c.door,0))
        if c.key=='front': object.__setattr__(c,'strength',v.get('front',c.strength))
        if c.kind=='monster' and v.get('need') and c.need>2: object.__setattr__(c,'need',c.need+v['need'])

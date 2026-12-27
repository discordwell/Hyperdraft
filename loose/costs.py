import re,sys
sys.path.insert(0,'.')
from src.cards.cube import CUBE,BENCH
from src.engine import draft_core as D
from src.table.games._draft_board import words_of
for n in [*CUBE,*BENCH]:
    c=D.card_named(n)
    for a in c.acts:
        w=words_of(a.cost) if a.cost.value or a.cost.x else ""
        printed=re.findall(r"(?:^|\n|\"|— ?|• )([^:\n\"]*?):", c.text)
        if w and not re.search(re.escape(w)+r"[^:\n]*:|(Equip|Crew|Cycling|Outlast|Unearth|Ninjutsu|Level up)[^\n]*"+re.escape(w), c.text): print(n,'|',w,'|',a.label,'|',c.text[:160].replace('\n',' / '))

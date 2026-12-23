import sys, json
sys.path.insert(0,'~/wt/mend2-depths')
from src.wiki import depths as W
from src.cards.depths.fleets import KEYWORDS
pg=W.build(); kw=dict(KEYWORDS.values())
f='~/wt/mend2-depths/frontend/src/table/games/depths/words.json'
json.dump({g.term:g.sentence for g in pg.glossary if g.term not in kw}, open(f,'w'), ensure_ascii=False, indent=2); open(f,'a').write('\n')
print(open(f).read()); print('\n'.join(q for s_ in pg.manual if s_.id=='signs' for q in s_.paragraphs)); print([q.answer for s_ in pg.manual for q in s_.questions if 'fit' in q.ask])

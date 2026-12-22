import sys; sys.path.insert(0,'.')
from src.wiki import mtg
p=mtg.build(); print(mtg.constants()); print(len(p.cards)); 
for g in p.glossary: print(g.term,'|',g.sentence,'|',g.proof.split('::')[1])
for c in p.cards[::7]: print(c.group,c.face,c.art)
print(p.decks[0])

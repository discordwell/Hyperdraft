import sys; sys.path.insert(0,'.')
from src.cards import ALL_CARDS
for n in ["Marang River Regent","Unholy Annex","Artist's Talent","Stormchaser's Talent","Burnout Bashtronaut","Nature's Rhythm","Winternight Stories","Nova Hellkite","Aang's Iceberg","Requiting Hex","Ugin, Eye of the Storms","Vivien Reid","Sapling Nursery","Restless Cottage","Quantum Riddler","Deadly Cover-Up"]:
    c=ALL_CARDS[n]; print('##',n,c.characteristics.subtypes,c.characteristics.supertypes,c.characteristics.types,getattr(c,'loyalty',None)); print(c.text); print()

p='src/server/pictures.py'
s=open(p).read()
import re
parts=re.split(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> origin/cards/main\n',s,flags=re.S)
assert len(parts)==7
doc='''``/api/pic/ygo/<number>.jpg`` is a Yu-Gi-Oh! card's picture and ``/api/pic/pokemon/<card>`` the scan of a Pokémon card.
Those are not ours to keep in the repository: each is fetched the first time a card of the table asks for it, and kept
beside the made ones. So are Magic's, from Scryfall (``scryfall.py``): ``/api/pic/mtg/art/Shock`` is the painting,
``/api/pic/mtg/face/Shock`` the whole card, and ``/api/pic/cube/art/<id>`` the painting of one printing, for the cards
of the draft cube.
'''
find='''    kind, _, card = name.partition("/")
    if which == "mtg":
        return scryfall.find(kind, card, MADE / "mtg")
    if which == "cube":
        return scryfall.printing(kind, card, MADE / "mtg") if card in _cube_printings() else None
    if which in FETCHED:
        return _fetch(which, name)
'''
open(p,'w').write(parts[0]+doc+parts[3]+find+parts[6])

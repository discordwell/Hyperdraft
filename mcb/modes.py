import src.cards.minecraft.world as W, src.engine.minecraft_core as C
def setup(mode):
    pass
    for m in filter(None, mode.split("+")):
        if m.startswith("start"): C.START = (C.cost("1w1s"), C.cost(m[5:]) if m[5:] else (0,) * 5)
        elif m.startswith("swap"):  # swapDECK:Old:New
            _, deck, old, new = m.split(":"); W.DECKS[deck] = [new if c == old else c for c in W.DECKS[deck]]
        elif m.startswith('oil'): C.OIL = int(m[3:])
        else: raise SystemExit("no mode " + m)

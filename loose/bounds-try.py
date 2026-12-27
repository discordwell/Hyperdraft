import os, sys, time
os.environ["WORSE"]="1"
sys.path[:0]=["~/wt/bounds-1","$LEAD/reports/bounds/1"]
import positions, importlib
for g in ("clankers","finance"):
    PORT = importlib.import_module(f"src.ai.{g}.port").PORT
    for k in (300,301,302,303,307):
        game, seat, deck = positions.full(g,k); d=PORT.decision(game); print(g,k,seat,deck,d.seat,d.kind,len(PORT.legal(game,d)))
        if g=="finance": print("  ", [(len(s.floor), len(s.hidden), len(s.hand), s.capital) for s in game.seats])

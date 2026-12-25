import random, sys
sys.path.insert(0,sys.argv[1])
from tests.table.minecraft_scene import *
from src.ai.minecraft import bot, registry
from src.engine import minecraft_core as C
def orig():
    game = registry.new_game((registry.DECKS["compleated"], registry.DECKS["raider"]), 1435903477)
    for move in ("mine:2", "play:a04:lane1", "craft:torch:lane2"):
        PORT.apply(game, next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == move))
    return game.world
def mine():
    s = Scene(mine="Phyrexian Walker lane1", hand="Mycosynth Garden, Putrefy, Mycosynth Garden, Atraxa, Grand Unifier", mats="1i1r", their_mats="2w2s", torches=(2,), decks=("compleated", "raider"), depth=((1, 1, 2), (1, 1, 1)))
    s.w.seats[ME].acted = True
    return s.w
bot.HELD={}
bot.retune()
for f in (orig,mine):
    out=[]
    for dice in range(6):
        w=f(); line=bot.plan(w,ME,bot.LEVELS["hard"],random.Random(dice),float)
        out.append([ (a[0],w.names.get(a[1])) for a in line if len(a)>1])
    print(f.__name__,out)

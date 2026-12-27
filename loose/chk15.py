import random
from src.ai.minecraft import bot, registry
from src.ai.minecraft.port import PORT
bot.HELD.pop("Putrefy"); bot.HELD.pop("Drag to the Dark"); bot.retune()
for dice in range(3):
    game = registry.new_game((registry.DECKS["compleated"], registry.DECKS["raider"]), 1435903477)
    for move in ("mine:2", "play:a04:lane1", "craft:torch:lane2"):
        PORT.apply(game, next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == move))
    w=game.world
    print(dice, [ (a, w.names.get(a[1]) if len(a)>1 else '') for a in bot.plan(w, w.me, bot.LEVELS["hard"], random.Random(dice), float)])

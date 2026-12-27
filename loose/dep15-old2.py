import sys, os; sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.expanduser("~/lab/dep15"))
from src.ai.depths import think
import even, asks
from src.ai.depths.bot import Bot
from src.ai.depths.port import PORT, SEATS, SIDE
import random
think.weighed = even.old_w
for name, step in (("b66079651e6e471b", 7), ("6dfcd2c06a72415c", 10), ("6dfcd2c06a72415c", 27), ("6dfcd2c06a72415c", 49), ("9313831659004d13", 0)):
    for seed in range(4):
        game = asks.at(name, step); d = PORT.decision(game); bot = Bot(d.seat, "hard", random.Random(seed)); turn = game.sea.turn; said = []
        while (d := PORT.decision(game)) is not None and game.sea.turn == turn:
            if d.kind == "block": a = next(x for x in PORT.legal(game, d) if x.id == "let")
            else: a = bot.decide(game, d, PORT); said.append(a.label[:60])
            PORT.apply(game, a)
        print(name[:4], step, seed, " ; ".join(said))

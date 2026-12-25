import random, sys
sys.path.insert(0,sys.argv[1])
from tests.table.minecraft_scene import *
from src.ai.minecraft import bot
for level in ("regular","hard"):
    for gear in ("","Diamond Armor"):
      for hp in (20,12,3):
        for theirs in ("Zombie lane1, Zombie lane2","Iron Golem lane0"):
          for mine in ("","Zombie lane0, Zombie lane1"):
              for turn in (DAY,NIGHT):
                s=Scene(mine=", ".join(x for x in (f"Creeper foe0",mine) if x),theirs=theirs,their_hp=hp,mats="0w",turn=turn,their_gear=gear).do("mine 0")
                line=bot.plan(s.w,ME,bot.LEVELS[level],random.Random(0))
                if s.act(f"strike Creeper > you") not in line: print(level,gear,hp,theirs,"|",mine,"|",turn,line[:5])

from play import *
import cProfile,pstats
def run():
    for s in range(1): match("builder","horrors",s,"hard","hard"); match("raider","miner",s,"hard","hard")
cProfile.run("run()","/tmp/mc/p.out"); pstats.Stats("/tmp/mc/p.out").sort_stats("tottime").print_stats(22)

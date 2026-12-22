from play import *
import cProfile,pstats
def run():
    for s in range(3): match("builder","horrors",s,"regular","regular"); match("raider","miner",s,"regular","regular")
cProfile.run("run()","/tmp/mc/p.out"); pstats.Stats("/tmp/mc/p.out").sort_stats("tottime").print_stats(22)

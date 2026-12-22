import sys; sys.argv=['x']; sys.path.insert(0,'/tmp/finb2')
import lab,cProfile,pstats
def go():
    for s in range(8): lab.play(7000+s,'Bull Run','Vulture Fund','q','q')
cProfile.run('go()','/tmp/finb2/prof'); pstats.Stats('/tmp/finb2/prof').sort_stats('cumtime').print_stats(38)

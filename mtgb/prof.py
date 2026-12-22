import cProfile,pstats,sys,runpy
sys.argv=['watch.py']+sys.argv[1:]
pr=cProfile.Profile()
try: pr.runcall(runpy.run_path,'watch.py',run_name='__main__')
except SystemExit: pass
p=pstats.Stats(pr); p.sort_stats('tottime').print_stats(24); p.sort_stats('cumtime').print_stats(75)

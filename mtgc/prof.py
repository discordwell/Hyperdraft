import cProfile,pstats,sys,runpy
sys.argv=sys.argv[1:]
p=cProfile.Profile(); 
try: p.runcall(runpy.run_path,sys.argv[0],run_name="__main__")
finally:
    s=pstats.Stats(p); s.sort_stats("cumulative").print_stats(70)

import cProfile,pstats,sys,runpy
sys.argv=["watch.py","3","simic","golgari","hard","hard","130","-q"]
pr=cProfile.Profile(); pr.enable()
try: runpy.run_path("/tmp/mtg/watch.py",run_name="__main__")
finally:
    pr.disable(); st=pstats.Stats(pr); st.sort_stats("cumulative").print_stats(60)

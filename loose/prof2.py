import sys, cProfile, pstats, threading
sys.argv = ["x", "~/wt/server-look-2", "20", "20", "8"]
src = open("/tmp/look9_slow.py").read()
cProfile.run(src, "/tmp/p2.out")
s = pstats.Stats("/tmp/p2.out"); s.sort_stats("cumtime").print_stats(60); s.sort_stats("tottime").print_stats(12)

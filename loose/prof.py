import sys, cProfile, pstats
sys.argv = ["x", "~/wt/server-look-2", "25", "9"]
cProfile.run(open("$LEAD/reports/look/build9-twins.py").read(), "/tmp/p.out")
pstats.Stats("/tmp/p.out").sort_stats("cumtime").print_stats(45)

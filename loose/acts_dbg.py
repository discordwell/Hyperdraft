import faulthandler,sys; faulthandler.dump_traceback_later(12,exit=True)
sys.argv=["rec.py","hearthstone","~/lab/acts/out/test2.jsonl","--level","hard:tries=30,sure=1500","--secs","10","--procs","1"]
import runpy; runpy.run_path("~/lab/acts/rec.py",run_name="__main__")

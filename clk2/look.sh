export PYTHONPATH=$PWD
python /tmp/clk2/keep.py 8241 3:83 6:39 17:42 13:60 14:58 && for z in desk phone; do node /tmp/clk2/look.mjs 8241 $z 000300000053 000600000027 00110000002a 000d0000003c 000e0000003a; done

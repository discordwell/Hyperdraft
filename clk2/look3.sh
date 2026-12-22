export PYTHONPATH=$PWD
python /tmp/clk2/keep.py $1 3:75 22:64 14:104 && for z in desk phone; do node /tmp/clk2/look.mjs $1 $z 00030000004b 001600000040 000e00000068; done

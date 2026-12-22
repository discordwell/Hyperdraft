export PYTHONPATH=$PWD
python /tmp/clk2/keep.py 8241 $2 && node /tmp/clk2/film.mjs 8241 $1 $3 "$4" $5

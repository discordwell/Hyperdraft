cd ~/lab/cats-balance; g++ -O3 -march=native -o togs togs.cpp; nice -n 5 ./togs spec=$1 tog=$2.txt n=$3 its=${4:-1000} th=4 seed=${5:-5} > $2.out; wc -l $2.out

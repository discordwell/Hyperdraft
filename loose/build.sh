set -e
[ -d /tmp/mv ] || { python3 -m venv /tmp/mv 2>/dev/null || python -m virtualenv /tmp/mv; /tmp/mv/bin/pip -q install mypy==2.5.0 setuptools; }
rm -rf /tmp/comp /tmp/out; mkdir -p /tmp/out; cp -r "$PWD" /tmp/comp; rm -rf /tmp/comp/.git
PATH=/tmp/mv/bin:$PATH /tmp/mv/bin/python scripts/compile_cores.py /tmp/out 2>&1 | tail -5
cp -r /tmp/out/. /tmp/comp/; find /tmp/out -name '*.so'
python /tmp/gil.py /tmp/comp 2>&1 | grep -v Loaded | tail -12 &
python /tmp/gil.py $PWD 2>&1 | grep -v Loaded | tail -12 & wait

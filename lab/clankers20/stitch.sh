#!/bin/bash
# stitch.sh OUT WxH+X+Y(percent of height: top) files... : side by side (h) or one under the other (v) crops of the same strip
o=$1 way=$2 crop=$3; shift 3
convert "$@" -crop "$crop" +repage $([ $way = h ] && echo +append || echo -append) -quality 88 "$o"

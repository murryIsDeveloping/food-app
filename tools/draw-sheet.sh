#!/usr/bin/env bash
# Renders drawings to PNG so you can look at them. Reads files directly, so there is no server or port to clash over, and
# every run has its own Chrome profile: several people can run it at once with different output folders.
#   bash tools/draw-sheet.sh <out folder> 08              every dish in data/drawings/08.js, at card and header size
#   bash tools/draw-sheet.sh <out folder> 08 "Beef Rendang|Bak Kut Teh"      only these
#   bash tools/draw-sheet.sh <out folder> 06,09           two batches on one sheet, to compare them
#   bash tools/draw-sheet.sh <out folder> parts           the picture sheets of parts
# Prints layout errors and the PNG paths. Sheets hold 9 dishes each.
[ $# -lt 2 ] && { sed -n 2,9p "$0"; exit 1; }
here="$(cd "$(dirname "$0")/.." && (pwd -W 2>/dev/null || pwd))"; mkdir -p "$1"; out="$(cd "$1" && (pwd -W 2>/dev/null || pwd))"
chrome="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"; prof="$(mktemp -d)"; pw="$(cygpath -m "$prof" 2>/dev/null || echo "$prof")"; trap 'sleep 1; rm -rf "$prof" 2>/dev/null' EXIT
enc() { printf '%s' "$1" | od -An -tx1 | tr -d ' \n' | sed 's/../%&/g'; }
run() { "$chrome" --headless=new --user-data-dir="$pw" --no-first-run --hide-scrollbars --allow-file-access-from-files --virtual-time-budget=6000 "$@" 2>/dev/null; }
text() { run --window-size=1280,900 --dump-dom "$1" | tr -d '\r' | sed -n '/<pre id="log"/,/^@@/p' | sed 's/.*@@/@@/; s/&amp;/\&/g; s/&lt;/</g; s/&gt;/>/g'; }
shot() { local t h; t="$(text "$1")"; h="$(printf '%s' "$t" | sed -n '1s/@@//p')"; run --window-size=1280,$((${h:-1500} + 30)) --screenshot="$2" "$1" >/dev/null; printf '%s\n' "$t" | grep -v '^@@'; echo "PNG   $2"; }
page="file:///$here/tools/drawings.html"
if [ "$2" = parts ]; then shot "$page?view=parts&part=vessels" "$out/parts-1.png"; shot "$page?view=parts&part=food&n=48&colours=no" "$out/parts-2.png"; shot "$page?view=parts&part=food&from=48" "$out/parts-3.png"; exit; fi
for f in ${2//,/ }; do [ -f "$here/data/drawings/$f.js" ] || { echo "ERROR no such file: data/drawings/$f.js"; exit 1; }; done
q="files=$2"; [ -n "$3" ] && q="$q&only=$(enc "$3")"
all="$(text "$page?$q&view=cards")"; printf '%s\n' "$all" | grep -v '^@@'; count="$(printf '%s' "$all" | sed -n 's/.* of \([0-9]*\) drawn.*/\1/p')"
for ((i = 0; i < ${count:-0}; i += 9)); do shot "$page?$q&from=$i&n=9" "$out/$2-$((i / 9 + 1)).png" | grep '^PNG'; done
printf '%s' "$all" | grep -q '^ERROR' && exit 1 || exit 0

#!/usr/bin/env bash
# Run before publishing, and after adding a recipe, photo or drawing file. It writes:
#   js/files.js       the recipe, photo and drawing files that exist, for index.html and sw.js to load
#   js/photo-meta.js  each picture's version and size, so phones fetch a changed picture again
#   sw.js             the app version, made from the files' contents, so installed phones notice any change
cd "$(dirname "$0")/.." || exit 1
list() { for f in "$@"; do [ -f "$f" ] && echo "  '$f',"; done; }
{ echo '/* Made by tools/stamp.sh: the data files to load. One that turns out missing or broken is skipped. */'
  echo 'self.RECIPE_FILES = ['; list data/recipes/*.js; echo '];'
  echo 'self.PHOTO_FILES = ['; list data/photos/*.js; echo '];'
  echo 'self.DRAWING_FILES = ['; list data/drawings/*.js; echo '];'; } > js/files.js
{ echo '/* Made by tools/stamp.sh: picture -> version:bytes. */'
  echo 'self.PHOTO_META = {'
  if ls images/*.jpg >/dev/null 2>&1; then
    paste -d' ' <(md5sum -b images/*.jpg) <(wc -c images/*.jpg | grep -v ' total$') | awk '{ f = $2; sub(/^\*?images\//, "", f); print "\"" f "\":\"" substr($1, 1, 6) ":" $3 "\"," }'
  fi
  echo '};'; } > js/photo-meta.js
v=$(cat index.html manifest.webmanifest css/*.css js/*.js data/ingredients.js data/nutrition.js data/recipes/*.js data/photos/*.js data/drawings/*.js fonts/*.woff2 icons/*.png <(sed "s/^const VERSION = .*//" sw.js) 2>/dev/null | tr -d '\r' | sha1sum | cut -c1-10)
sed -i "s/^const VERSION = .*/const VERSION = '$v';/" sw.js
echo "Version $v: $(ls data/recipes/*.js | wc -l) recipe files, $(ls data/photos/*.js 2>/dev/null | wc -l) photo files, $(cat data/drawings/*.js 2>/dev/null | grep -c '^# ') drawings, $(grep -c '\.jpg"' js/photo-meta.js) pictures"

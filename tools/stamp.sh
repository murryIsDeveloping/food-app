#!/usr/bin/env bash
# Run before publishing. Sets the version in sw.js from the files' contents, so installed phones notice the change.
cd "$(dirname "$0")/.." || exit 1
v=$(cat index.html manifest.webmanifest css/*.css js/*.js data/ingredients.js data/recipes/*.js fonts/*.woff2 icons/*.png <(sed "s/^const VERSION = .*//" sw.js) | tr -d '\r' | sha1sum | cut -c1-10)
sed -i "s/^const VERSION = .*/const VERSION = '$v';/" sw.js
echo "Version $v"

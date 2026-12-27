#!/usr/bin/env bash
# Checks recipe files against docs/RECIPE-BRIEF.md.
#   bash tools/validate-recipes.sh data/recipes/01-italian-pasta.js [more files]
#   bash tools/validate-recipes.sh            (checks every file in data/recipes)
# Exit code 1 if there are errors. Warnings are worth a look but do not fail.
here="$(cd "$(dirname "$0")/.." && pwd)"
abs() { case "$1" in /*|?:*) printf '%s' "$1";; *) printf '%s/%s' "$PWD" "$1";; esac; }
shopt -s nullglob
targets=()
if [ $# -eq 0 ]; then targets=("$here"/data/recipes/*.js); else for f in "$@"; do targets+=("$(abs "$f")"); done; fi
[ ${#targets[@]} -eq 0 ] && { echo "No recipe files to check."; exit 1; }
bad=0
for f in "${targets[@]}"; do [ -f "$f" ] || { echo "ERROR no such file: $f"; bad=1; }; done
[ $bad = 1 ] && exit 1

others=()   # the rest are only read for duplicate names and links
for f in "$here"/data/recipes/*.js; do
  skip=0; for t in "${targets[@]}"; do [ "$(basename "$t")" = "$(basename "$f")" ] && skip=1; done
  [ $skip = 0 ] && others+=("$f")
done

args=(kind=cat "$here/data/ingredients.js")
for f in "$here"/data/new-ingredients/*.txt; do args+=(kind=new "$f"); done
for f in "${others[@]}"; do args+=(kind=other "$f"); done
for f in "${targets[@]}"; do args+=(kind=check "$f"); done
args+=(kind=end /dev/null)

export LC_ALL=C.UTF-8
awk '
function base(p) { sub(/.*[\/\\]/, "", p); return p }
function say(level, msg, ln) { print level " " cur ":" (ln ? ln : FNR) (name != "" ? " [" name "]" : "") "  " msg; if (level == "ERROR") errs++; else warns++ }
function trim(s) { gsub(/^[ \t]+|[ \t]+$/, "", s); return s }
function norm(s) { s = tolower(s); gsub(/[^[:alnum:] ]/, "", s); gsub(/ +/, " ", s); return trim(s) }
function set(str, arr,   n, i, t) { n = split(str, t, " "); for (i = 1; i <= n; i++) arr[t[i]] = 1 }
function finish(   i, k, w, n, ok, low, words) {
  if (!open) return
  if (!hasUrl) say("ERROR", "missing @ source line", rline)
  if (!hasIng) say("ERROR", "missing ingredients line", rline)
  if (nsteps < 3 || nsteps > 6) say("ERROR", "has " nsteps + 0 " steps, needs 3 to 6", rline)
  if (tags ~ /z/ && !hasFreeze) say("ERROR", "tagged z but has no ~ freezing note", rline)
  if (tags !~ /z/ && hasFreeze) say("WARN ", "has a ~ note but is not tagged z", rline)
  if (tags ~ /w/ && !hasSlow) say("ERROR", "tagged w but has no % slow cooker line", rline)
  if (tags !~ /w/ && hasSlow) say("ERROR", "has a % line but is not tagged w", rline)
  # is each ingredient mentioned? Heuristic, so a warning only
  low = tolower(steptext)
  if (low !~ /everything|remaining|the rest|all the|all ingredients|all sauce|other ingredients|sauce|marinade|paste|spice|aromatics|toppings|garnish|dressing|herbs|veg/)
    for (i in used) { ok = 0; n = split(tolower(iname[i]) " " i, words, /[^a-z]+/)
      for (k = 1; k <= n; k++) { w = words[k]; if (length(w) < 3) continue; w = substr(w, 1, length(w) > 5 ? length(w) - 2 : length(w)); if (index(low, w)) ok = 1 }
      if (!ok && i !~ /oil/) say("WARN ", "steps never seem to mention " i, rline) }
  open = 0; name = ""
}
function imperial(s, ln) {
  if (s ~ /[0-9] ?(oz|lbs?|ounces?|pounds?|inch(es)?|in\.|fl|quarts?|pints?|sticks?)([^a-zA-Z]|$)/ || s ~ /[0-9] ?(°|º|degrees)? ?F([^a-zA-Z]|$)/ || s ~ /[Ff]ahrenheit/ || s ~ /[0-9]"/ || tolower(s) ~ /[^a-z](half|quarter)[ -]inch/)
    say("ERROR", "imperial unit; metric only: " substr(trim(s), 1, 80), ln)
}
function ingredient(s, side,   a, num, unit, id, note, rest, b, m) {
  s = trim(s)
  if (s == "") { say("ERROR", "empty ingredient (stray comma?)"); return }
  if (match(s, /\(.*$/)) { note = substr(s, RSTART); s = trim(substr(s, 1, RSTART - 1)); if (note !~ /^\([^()]*\)$/) say("ERROR", "bad bracket note (no commas or nested brackets): " s " " note) }
  if (s !~ /^[0-9]+(\.[0-9]+)?[a-zA-Z]* +[^ ]+$/) { say("ERROR", "cannot read ingredient, want \"amount[unit] id\": " s); return }
  match(s, /^[0-9.]+/); num = substr(s, 1, RLENGTH) + 0; rest = substr(s, RLENGTH + 1)
  match(rest, /^[a-zA-Z]*/); unit = substr(rest, 1, RLENGTH); id = trim(substr(rest, RLENGTH + 1))
  if (num <= 0) say("ERROR", "zero amount: " s)
  if (!(id in ibase)) { say("ERROR", "unknown ingredient id: " id); return }
  used[id] = 1; b = ibase[id]
  if (unit != "" && unit !~ /^(g|ml|tbsp|tsp|cup)$/) { say("ERROR", "unknown unit \"" unit "\": " s (unit == "kg" || unit == "l" ? " (use g or ml)" : "")); return }
  if (b ~ /^ea/) { if (unit != "") say("ERROR", id " is counted (" b "), so use a bare number, not " unit) }
  else if (unit == "") say("ERROR", id " needs a unit (base is " b ")")
  else if ((unit == "g" || unit == "ml") && unit != b) say("ERROR", id " is measured in " b ", not " unit)
  else if (unit ~ /tsp|tbsp|cup/ && b == "g" && !(icup[id] > 0)) say("ERROR", id " has no grams-per-cup value, so give grams, not " unit)
  if ((id, side) in seen) say("WARN ", id " is listed twice"); seen[id, side] = 1
  m = num * (unit == "tbsp" ? 20 : unit == "tsp" ? 5 : unit == "cup" ? 250 : 1)
  if (b ~ /^ea:bunch/ && num > 3) say("WARN ", num " bunches of " id "? (the unit is a bunch)")
  if (b !~ /^ea/ && m > 3000) say("WARN ", "very large amount: " s)
}
BEGIN {
  set("it cn jp kr th vn my id ph in au mx gr me", CUI); set("pasta noodle curry stirfry rice soup salad stew bake grill roast fry bowl burger dumpling steam", TYP)
  set("beef chicken pork lamb duck fish prawn seafood egg tofu veg mixed", PRO)
}
{ sub(/\r$/, "") }
FNR == 1 { if (prev == "check") closeFile(); cur = base(FILENAME); prev = kind; inraw = 0; count = 0; wrapped = 0; name = "" }
function closeFile() { finish(); if (inraw) say("ERROR", "no closing backtick, bracket and semicolon at the end", lastline); if (!wrapped) say("ERROR", "missing the window.RAW_RECIPES.push(String.raw wrapper", 1); print "READ  " cur ": " count " recipes read"; total += count }
kind == "cat" || kind == "new" {
  if ($0 !~ /^[^ |]+\|/) { if (kind == "new" && trim($0) != "" && $0 !~ /^#/) say("ERROR", "bad new-ingredient line: " $0); next }
  n = split($0, f, "|")
  if (kind == "new") {
    if (n != 8) say("ERROR", "new ingredient needs 8 fields, has " n ": " $0)
    if (f[1] in ibase) say(isNew[f[1]] ? "WARN " : "ERROR", "new ingredient id already exists: " f[1])
    if (f[1] !~ /^[a-z0-9-]+$/ || f[3] !~ /^(meat|sea|veg|dairy|bakery|frozen|pantry|asian|spice)$/ || f[4] !~ /^[FPS]$/ || f[5] !~ /^(g|ml|ea(:.+)?)$/ || f[6] !~ /^[0-9.]+$/) say("ERROR", "bad field in new ingredient: " $0)
    isNew[f[1]] = 1
  }
  if (!(f[1] in ibase)) { iname[f[1]] = f[2]; ibase[f[1]] = f[5]; icup[f[1]] = f[8] + 0 }
  next
}
kind == "other" {
  if ($0 ~ /^# /) { split(substr($0, 3), f, "|"); names[norm(f[1])] = cur }
  else if ($0 ~ /^@ /) urls[trim(substr($0, 3))] = cur
  next
}
kind == "check" {
  lastline = FNR; line = $0
  if (line ~ /\$\{/) say("ERROR", "dollar-brace is not allowed")
  if (!inraw) {
    if (trim(line) == "") next
    if (line ~ /^window\.RAW_RECIPES\.push\(String\.raw`$/) { inraw = 1; wrapped = 1; next }
    if (line ~ /^(\/\/|\/\*)/) next
    say("ERROR", "text outside the wrapper: " substr(line, 1, 60)); next
  }
  if (line ~ /^`\);?$/) { finish(); inraw = 0; next }
  if (index(line, "`")) say("ERROR", "backtick inside the recipes")
  if (trim(line) == "") next
  if (line ~ /^#/) {
    finish(); open = 1; hasUrl = hasIng = hasFreeze = hasAhead = hasSlow = nsteps = 0; steptext = ""; rline = FNR; count++; delete used; delete seen
    n = split(substr(line, 2), f, "|"); for (i = 1; i <= n; i++) f[i] = trim(f[i]); name = f[1]; tags = f[5]
    if (n != 6) { say("ERROR", "header needs 6 fields (name, cuisine, type, minutes, tags, protein), has " n); next }
    if (name == "") say("ERROR", "no name")
    if (!(f[2] in CUI)) say("ERROR", "unknown cuisine \"" f[2] "\"")
    if (!(f[3] in TYP)) say("ERROR", "unknown type \"" f[3] "\"")
    if (f[4] !~ /^[0-9]+$/ || f[4] + 0 < 5 || f[4] + 0 > 1500) say("ERROR", "bad minutes \"" f[4] "\"")
    if (tags !~ /^[zfhycksvoqxw]*$/) say("ERROR", "unknown tag letter in \"" tags "\"")
    if (tags ~ /k/ && tags ~ /s/) say("WARN ", "tagged both k (mild) and s (spicy)")
    if (tags ~ /q/ && tags ~ /x/) say("ERROR", "tagged both q (simple) and x (takes planning)")
    if (tags ~ /q/ && f[4] + 0 > 30) say("ERROR", "tagged q (simple) but takes over 30 minutes")
    if (!(f[6] in PRO)) say("ERROR", "unknown protein \"" f[6] "\"")
    key = norm(name)
    if (key in names) say("ERROR", "duplicate name, also in " names[key]); names[key] = cur
    next
  }
  if (!open) { say("ERROR", "line before any # header: " substr(line, 1, 60)); next }
  imperial(line, FNR)
  if (line ~ /^@/) {
    u = trim(substr(line, 2)); if (hasUrl++) say("ERROR", "more than one @ line")
    if (u !~ /^https?:\/\/[^ ]+\.[^ ]+$/) say("ERROR", "bad source URL: " u)
    if (u in urls) say("WARN ", "same source page also used in " urls[u]); urls[u] = cur
  } else if (line ~ /^!/) {
    if (hasAhead++) say("ERROR", "more than one ! line")
    if (line !~ /^! [0-9]+ \| [^ ]/) say("ERROR", "start-ahead line should look like: ! 720 | Marinate overnight")
    else if (substr(line, 3) + 0 <= 30) say("WARN ", "start-ahead is in minutes, and only for waits over 30")
    if (tags ~ /q/) say("ERROR", "tagged q (simple) but has a start-ahead wait")
  } else if (line ~ /^%/) {
    if (hasSlow++) say("ERROR", "more than one % line")
    if (line !~ /^% low ([0-9.]+|-) \| high ([0-9.]+|-) \| [^ ]/ || line ~ /low - \| high -/) say("ERROR", "slow cooker line should look like: % low 8 | high 4 | Skip the browning.")
    n = split(line, t, "|"); if (split(trim(t[3]), t, " ") > 32) say("WARN ", "long slow cooker note")
  } else if (line ~ /^-/) {
    if (line !~ /^- [^ ]/) say("ERROR", "step must start with \"- \"")
    nsteps++; steptext = steptext " " line; w = split(line, t, " ") - 1
    if (w > 32) say("WARN ", "long step (" w " words)")
    if (!hasIng) say("ERROR", "step comes before the ingredients line")
  } else if (line ~ /^~/) { if (hasFreeze++) say("ERROR", "more than one ~ line"); if (length(trim(substr(line, 2))) < 4) say("ERROR", "empty ~ note") }
  else if (line ~ /^[0-9]/) {
    if (hasIng++) { say("ERROR", "more than one ingredients line"); next }
    n = split(line, side, ">>"); if (n > 2) say("ERROR", "more than one >>")
    for (s = 1; s <= n; s++) { m = split(side[s], t, ","); for (i = 1; i <= m; i++) ingredient(t[i], s) }
  } else say("ERROR", "cannot understand line: " substr(line, 1, 70))
}
END { if (prev == "check") closeFile(); cur = "total"; print total + 0 " recipes, " errs + 0 " errors, " warns + 0 " warnings"; exit errs ? 1 : 0 }
' "${args[@]}"

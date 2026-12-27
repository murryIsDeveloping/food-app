# Dinner Sorted

Plan the week's dinners and get one short shopping list. Pick a few meals you fancy and it finds others that share the same groceries, scales the amounts, keeps track of the freezer and remembers what should be left in the cupboard.

Plain HTML, CSS and JavaScript. Nothing to install or build, no accounts, no outside requests. Works offline once installed.

## Run it on this computer

    powershell -ExecutionPolicy Bypass -File serve.ps1

Then open http://localhost:8080/food-app/. Only this computer can reach it.

## Publish to GitHub Pages

1. Run `bash tools/stamp.sh`. Do this before **every** publish: it changes the version in `sw.js`, which is how installed phones notice an update.
2. Commit and push.
3. First time only: in the repository on GitHub, open Settings, Pages, choose "Deploy from a branch", then your main branch and `/ (root)`.
4. After a minute or so it is at `https://<user>.github.io/<repo>/`.

Installed phones show "Update ready" next time the app is opened. Saved plans are not affected.

## Put it on the phone

- **iPhone:** open the address in Safari, tap Share, then Add to Home Screen.
- **Android:** open it in Chrome, tap the menu, then Install app (or Add to Home screen).

Open it once while online so it can store everything. On iPhone, install it before planning: Safari and the installed app keep separate data.

Everything you save stays on that phone. More, Save a backup writes it to a file; to use a second phone, restore that file there. The two do not stay in step. The storage code is all in `js/store.js` and keeps one versioned JSON document, so a shared file could be added later.

## Recipes

- `data/ingredients.js` is the ingredient catalogue and `data/recipes/*.js` the recipes. A new file also needs adding to `js/files.js`.
- `bash tools/validate-recipes.sh` checks them all (Git Bash).
- Recipe names and methods are written in our own words, each with a link to the page it came from.

## Tests

With the server running, open `tests/index.html` under the same address for the logic tests. The scripted runs use a separate headless Chrome:

    powershell -ExecutionPolicy Bypass -File tests/drive.ps1 -Script tests/flow.txt -Out <folder for screenshots>

`flow.txt` is two weeks of use, `extras.txt` the smaller features and desktop. `offline-1.txt`, `offline-2.txt` and `update.txt` check offline use and updates; each says how to run it.

The typeface is Bricolage Grotesque, under the SIL Open Font License (`fonts/OFL.txt`).

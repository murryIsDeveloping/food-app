# Dinner Sorted

Plan the week's dinners and get one short shopping list. Pick a few meals you fancy and it finds others that share the same groceries, scales the amounts, keeps track of the freezer and remembers what should be left in the cupboard.

Plain HTML, CSS and JavaScript. Nothing to install or build. No accounts and no outside requests, unless you choose to sync. Works offline once installed.

## Run it on this computer

    powershell -ExecutionPolicy Bypass -File serve.ps1

Then open http://localhost:8080/food-app/. Only this computer can reach it.

## Publish to GitHub Pages

1. Run `bash tools/stamp.sh`. Do this before **every** publish: it lists the recipe, photo and drawing files for the app to load, and changes the version in `sw.js`, which is how installed phones notice an update.
2. Commit and push.
3. First time only: in the repository on GitHub, open Settings, Pages, choose "Deploy from a branch", then your main branch and `/ (root)`.
4. After a minute or so it is at `https://<user>.github.io/<repo>/`.

Installed phones show "Update ready" next time the app is opened. Saved plans are not affected.

## Put it on the phone

- **iPhone:** open the address in Safari, tap Share, then Add to Home Screen.
- **Android:** open it in Chrome, tap the menu, then Install app (or Add to Home screen).

Open it once while online so it can store everything. On iPhone, install it before planning: Safari and the installed app keep separate data.

Everything you save stays on that phone. More, Save a backup writes it to a file.

## Share between phones (optional)

Two phones can stay in step through a file in your own Google Drive: see [SYNC-SETUP.md](SYNC-SETUP.md). `sync/Code.gs` is the script you paste into Google, `js/sync.js` talks to it, and `js/merge.js` joins the two phones' changes item by item. The link is kept only on each phone, outside the saved data and backups. Never put it in this repository.

The saved data is one versioned JSON document in `js/store.js`. If its format ever changes, raise `VERSION` there: phones still on the older app then leave the shared file alone until they update. A new field also needs a cell in `js/merge.js`, or it won't be shared.

## Recipes

- `data/ingredients.js` is the ingredient catalogue and `data/recipes/*.js` the recipes. After adding a file, run `bash tools/stamp.sh`. Never rename a recipe: plans, ratings and history go by the name.
- `data/nutrition.js` has calories for each ingredient, and how much of it is eaten where that is not all of it. A recipe with a missing value shows no figure.
- `bash tools/validate-recipes.sh` checks them all (Git Bash).
- Photos are `images/<recipe-name>.jpg`, 600 x 450 and under 60 KB, made with `tools/photos.ps1`. `data/photos/*.js` says who took each one and under which licence (only CC0, public domain, CC BY and CC BY-SA). A recipe without a photo shows its cartoon, or failing that its icon.
- Cartoons are short text layouts in `data/drawings/NN.js`, one file per recipe file, drawn on the phone from the shared parts in `js/draw.js`. `bash tools/draw-sheet.sh <out folder> 08` makes pictures of a batch to check.
- Recipe names and methods are written in our own words, each with a link to the page it came from.

## Tests

With the server running, open `tests/index.html` under the same address for the logic tests. The scripted runs use a separate headless Chrome:

    powershell -ExecutionPolicy Bypass -File tests/drive.ps1 -Script tests/flow.txt -Out <folder for screenshots>

`flow.txt` is two weeks of use, `extras.txt` the smaller features and desktop. `offline-1.txt`, `offline-2.txt` and `update.txt` check offline use and updates; each says how to run it.

`sync.txt` runs two phones against a stand-in for the Google script. Start `tests/sync-server.ps1` first; it only answers on this computer.

The typeface is Bricolage Grotesque, under the SIL Open Font License (`fonts/OFL.txt`).

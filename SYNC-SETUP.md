# Share Dinner Sorted between phones

This keeps the plan, shopping list, freezer, recipes and ratings in step on two or more phones. It uses one small file in your own Google Drive. It is free and optional: without it the app works as before.

You set it up once, on a computer, in about 10 minutes. The other phones only need the link you end up with. Nobody else needs a Google account.

**Treat the link like a key.** Anyone who has it can see and change what you share. Send it only to the people you share with, and don't post it anywhere.

## 1. Make the script

1. On a computer, go to [script.google.com](https://script.google.com) and sign in with your Google account.
2. Click **New project**. Click the name at the top left and call it `Dinner Sorted sync`.
3. Open [sync/Code.gs](sync/Code.gs), copy all of it, and paste it over everything in the editor.
4. Click the cog (**Project Settings**) on the left. Tick **Show "appsscript.json" manifest file in editor**.
5. Click **Editor** (`< >`) on the left, then **appsscript.json**. Open [sync/appsscript.json](sync/appsscript.json), copy all of it, and paste it over everything there.
6. Save both files (Ctrl+S, or Command+S on a Mac).

Don't skip steps 4 and 5. They limit the script to files it made itself. Without them Google would ask for access to your whole Drive.

## 2. Give it permission

1. Click **Code.gs** on the left. In the bar above the code, choose **setup** and click **Run**.
2. Click **Review permissions** and choose your account.
3. Google may say **"Google hasn't verified this app"**. That is expected: it says this about any script that hasn't been through its review, including your own. Check the name is `Dinner Sorted sync`, then click **Advanced**, then **Go to Dinner Sorted sync (unsafe)**.
4. It should ask for two things. If there are tick boxes, tick both:
   - to see, edit, create and delete **only the specific Google Drive files you use with this app**
   - to **connect to an external service** (this is how the script reads and saves its file in Google Drive)

   If it asks to see **all** your Google Drive files, stop: step 5 above was missed.
5. Click **Continue** or **Allow**. The log at the bottom should say **Ready**, and `Dinner Sorted shared data.json` will be in your Drive.

If the log shows an error on the first go, wait two minutes and click **Run** again. Google can take a moment to switch things on.

## 3. Get the link

1. Click **Deploy** at the top right, then **New deployment**.
2. If it doesn't say **Web app**, click the cog next to **Select type** and choose it.
3. Set **Execute as** to **Me**, and **Who has access** to **Anyone**. Not "Anyone with Google account".
4. Click **Deploy**. Copy the **Web app URL**. It starts with `https://script.google.com/macros/s/` and ends with `/exec`.

## 4. Link the phones

1. Start with the phone that has the data you want to keep. In the app, open **More**, **Settings**, and go down to **Sync**.
2. Paste the link and tap **Link**. It should say when it last synced.
3. Send the link to the other phone privately, and do the same there. **Copy link** in the app helps.
4. The second phone will say there is shared data already. Choose **Combine both** to keep what is on each, or **Use the shared data instead** to replace what is on that phone. Either way it keeps a copy first, and **Go back to before linking** undoes it for 60 days.

## Good to know

- Phones sync when the app opens, when you come back to it, a couple of seconds after a change, and about once a minute while it is open. **Sync now** does it straight away.
- With no internet the app works as usual. Changes go up when you are back online.
- If you both change different things, both are kept. If you both change the same thing, the later change is kept.
- If you both save a new week's plan, the later one replaces the other.
- A plan you are still making stays on your phone until you save it.
- Restoring a backup on a linked phone changes the shared data for everyone.
- Leave `Dinner Sorted shared data.json` where the script put it, or at least don't rename or edit it. The two files marked `copy` are earlier versions, at least a day apart. To go back to one, download it from Drive, then use **More**, **Restore a backup**.

## If the link gets out

1. At script.google.com open the project, then click **Deploy**, **Manage deployments**.
2. Choose the deployment and click the **Archive** button. The old link stops working.
3. Click **Deploy**, **New deployment** and make a new one, as in part 3. It uses the same file, so nothing is lost.
4. On each phone tap **Unlink**, then link again with the new address and choose **Combine both**.

## To stop altogether

Tap **Unlink** on each phone; each keeps its own data. Then archive the deployment as above. You can also delete the script and its files from your Drive, and remove its access at [myaccount.google.com/connections](https://myaccount.google.com/connections).

## If something is wrong

- **"That link isn't answering properly"**: check part 3, step 3. Access must be **Anyone**.
- **"Couldn't reach the shared file"**: check your internet, then check you copied the whole link and the deployment hasn't been archived.
- **"Google Drive had a problem"**: usually passes. If not, run **setup** again as in part 2.
- **"The shared file is damaged"**: move `Dinner Sorted shared data.json` to the bin in Drive. The next phone to sync makes a new one from what it has.
- **"From a newer version of the app"**: close and reopen the app on this phone, and tap **Use it now** when it says an update is ready.

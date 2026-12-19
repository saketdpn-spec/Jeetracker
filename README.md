# JEE PCM Tracker
89 chapters and 1,217 subtopics from the JEE PCM Checklist PDF. Static files only: no account, server or database.

## Run and test
- Run: `python3 -m http.server 8000`, then open http://localhost:8000 (opening index.html directly will not load the syllabus).
- Check the data: `python3 validate.py` (should print PASS).
- Check saving: tick a box, close Chrome fully, reopen. Export a backup, then import it.

## Publish from an Android tablet (GitHub Pages)
1. In Chrome, sign in at github.com and create a **public** repository with a README, for example `jee-tracker`.
2. On the repository page choose Code → Codespaces → Create codespace. If the option is hidden, turn on "Desktop site" in Chrome's menu. A keyboard helps.
3. Long-press the file list, choose Upload, and pick `jee-tracker.zip`.
4. In the terminal run: `unzip -o jee-tracker.zip && rm jee-tracker.zip && git add -A && git commit -m "Add tracker" && git push`
5. On the repository: Settings → Pages → Source "Deploy from a branch" → `main`, `/ (root)` → Save.
6. After a few minutes open `https://YOURNAME.github.io/jee-tracker/`.

Codespaces has a monthly free allowance; delete the codespace when done.

## Install on Android
Open the site in Chrome → menu (three dots) → "Add to Home screen" or "Install app". Open it once online before using it offline.

## Saving and backup
Progress is saved in this browser (localStorage) on every change. Each visitor and each site address has separate data. Clearing site data, using Incognito or changing device loses it, so export a backup weekly from Settings. Importing replaces current progress after a confirmation. Never commit backup files to the repository.

## Notes
- Advanced tags follow the 2026 syllabus. † items are syllabus-dependent.
- After editing files, bump the cache name in `service-worker.js`.

## Optional sharing
A student can tick "Share my nickname and city with the developer". Only the nickname, city and target year are sent, to a Google Form (see `FORM` at the top of `js/app.js`). Progress, notes and mistakes never leave the browser.

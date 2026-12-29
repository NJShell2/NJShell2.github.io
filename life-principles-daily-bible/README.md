# Life Principles Daily Bible — companion site

Live at https://njshell2.github.io/life-principles-daily-bible/

A single-page site for the Life Principles Daily Bible video series
(@NJShell2). It shows one day at a time from the 2027 reading plan:
an Old Testament reading, a Psalm, a Proverb, and a New Testament
reading, plus that day's Life Principle when one is assigned, and
the day's video when it has published.

## Files

- `index.html` — the page. Date picker (Jan 1-Dec 31, 2027), previous /
  next day buttons, Today button, and a `?date=YYYY-MM-DD` deep link.
  Loads with today's date when today is in 2027, otherwise Jan 1, 2027.
- `styles.css` — plain CSS, same design family as the You Already Can
  site (sunrise orange, warm cream). No external fonts or CDNs.
- `site.js` — plain JavaScript, no libraries. Fetches `readings.json`
  and `videos.json`, then renders the chosen day. A day with no video
  shows a "Video coming soon" box and the readings, never a broken
  player.
- `readings.json` — the 365-day 2027 schedule, generated from
  `~/workspace/goals/life-principles-daily-bible-video-series/schedule/schedule-2027.json`.
  Each day: date, weekday, ot, psalm, proverb, nt, total_verses, and
  life_principle (only Jan 1 has one assigned; the rest are null, and
  the page shows a generic line pointing to the full list of thirty
  on those days rather than inventing an assignment). Also carries the 30 Life Principle names.
- `videos.json` — date-to-YouTube-video-ID manifest. Starts empty and
  grows as episodes publish.

## Adding a video when an episode publishes

1. Publish the episode on YouTube and copy its video ID from the URL
   (the 11-character string after `watch?v=` or after `youtu.be/`).
   Example: for `https://youtu.be/AbC123xYz09` the ID is `AbC123xYz09`.
2. Edit `videos.json` and add one line inside `"videos"`, with the
   episode's date as the key:
   ```json
   {
     "videos": {
       "2027-01-01": "AbC123xYz09"
     }
   }
   ```
   Keep the dates in order and keep the JSON valid (commas between
   entries, no trailing comma after the last one).
3. Deploy just that one file with gh-api from the repo root:
   ```
   gh-api put-file NJShell2/njshell2.github.io \
     life-principles-daily-bible/videos.json videos.json \
     --message "Add Jan 1 video"
   ```
   (Run it from the directory holding the local `videos.json`.)
4. Verify live: open
   https://njshell2.github.io/life-principles-daily-bible/?date=2027-01-01
   (or the episode's date) and confirm the player loads and plays.
   GitHub Pages can take a minute or two to serve the new file; if the
   old empty state still shows, wait and reload.

## Full redeploy

To redeploy every file (after editing the HTML, CSS, JS, or readings):

```
for f in index.html styles.css site.js readings.json videos.json; do
  gh-api put-file NJShell2/njshell2.github.io \
    life-principles-daily-bible/$f $f --message "Life Principles site: update $f"
done
```

Then fetch https://njshell2.github.io/life-principles-daily-bible/
and confirm it loads. `gh-api` lives at
`~/workspace/custom-connectors/custom.legacy-github/bin/gh-api`.

## Notes

- Free only: no spending, no sign-ups, no tracking, no private
  family, school, or local details anywhere on the site.
- Scripture references are from the World English Bible (WEB, public
  domain). The plan follows Charles F. Stanley's Life Principles
  Daily Bible (Thomas Nelson).
- Do not invent Life Principle assignments: the day-to-principle
  mapping past Jan 1 is not published anywhere found, so days 2-365
  stay null in `readings.json` until a real assignment is verified.

# The Delicious Site

React, Vite, Express and SQLite for [The Delicious Site](https://www.youtube.com/@thedelicioussite9621/videos). Use Node 24 or newer and npm. No credentials or external database are required.

## Local development

```sh
npm ci
npm test
npm run dev
```

Vite serves the API on the same origin. Open the heart icon to sign in or register. Guest hearts remain in local storage. Account hearts sync to the server and load on each visit. Guest and account lists stay separate. Ingredient checkboxes are temporary. Users choose a username and password. No email or password recovery service is configured.

## Production

Build from the repository root and run one Node service behind an HTTPS reverse proxy. Mount a persistent local disk for SQLite. Static hosting alone cannot run the API.

```sh
npm ci
npm run build
NODE_ENV=production HOST=127.0.0.1 PORT=3000 DB_PATH=/var/lib/kitchen/kitchen.sqlite npm start
```

Make the data directory writable only by the service user. Keep it outside dist and public. The default bind address is 0.0.0.0 and the default port is 3000. The default database path is .data/kitchen.sqlite. The service seeds the JSON catalog on first launch. Existing databases retain their own content on upgrades. Keep the working directory at the repository root. Serve at the root of the origin. YouTube embeds require network access and an origin referrer.

Production uses Secure, HttpOnly, SameSite=Lax cookies with a 30-day expiry. Set SECURE_COOKIE=1 to force HTTPS cookies in other environments. Passwords use salted scrypt. The database stores session token digests. Registration and login share a 20-request limit per 15 minutes per direct IP. Behind a proxy that limit is shared across clients on the proxy IP. Configure appropriate edge limits and proxy trust for your network before a high-traffic release.

## API

- GET /api/health returns the recipe count.
- GET /api/recipes accepts q, type and sort (featured, newest or quickest). The UI loads this catalog once and uses the same search logic locally.
- GET /api/recipes/:id returns a recipe by YouTube ID.
- GET /api/me returns name and saved IDs. Guests receive a null name and empty list.
- POST /api/register and POST /api/login take JSON with name and password. POST /api/logout revokes the cookie.
- GET /api/saved, PUT /api/saved/:id and DELETE /api/saved/:id read and update the signed-in user's list.

Include the X-Kitchen header with value 1 for writes. The client also sends X-Kitchen-User on signed-in writes to detect stale tabs. Use same-origin requests with cookies.

## Catalog operations

Administration requires shell access. Run these commands with the same DB_PATH as the server. Use a private working directory for exports and backups.

```sh
npm run manage -- list
npm run --silent manage -- show 2o2JlFG4ngE > recipe.local
npm run manage -- backup
npm run manage -- publish recipe.local --reviewed-cooking
```

Edit the exported JSON before publishing. For a new recipe use a unique video ID and position. Smaller positions sort first in Newest. The homepage uses positions 8, 19, 240 and 229 for More to cook. The review flag confirms you checked the source channel and cooking content. Runtime and title checks reject videos of 180 seconds or less and titles tagged as Shorts. Publishing updates an existing ID in place. Reload the page to see changes. The command `npm run manage -- remove VIDEO_ID --confirm` deletes the recipe and its associated saves.

Backups contain private account data. Copy the timestamped .data backup securely off the server. To restore, stop the service, copy the backup to a fresh private path and restart with DB_PATH pointing to that copy. Check /api/health before resuming traffic.

## Editorial scope

The public uploads playlist contained 263 entries. I screened the titles and runtimes and included 103 cooking lessons over 180 seconds. The conservative duration cutoff excludes all Shorts and may exclude shorter horizontal lessons. The index contains no automatic channel feed. For new installations, update the seed files in src and the catalog test count when changing the baseline.

The channel teaches in Marathi and Hindi. Its leading long-form videos centre on regional vegetable dishes, especially capsicum, purslane, pumpkin and ambadi. Other recurring themes include everyday breakfasts, tiffin ideas, street food and Diwali snacks. The original logo combines a chopping board and hand lettering. The banner pairs spice spoons with small dish photographs. The site's illustrated pot, handwritten accents, turmeric yellow and chilli red draw from those themes.

## Sources and limitations

- [Public uploads](https://www.youtube.com/playlist?list=UUa3DW-NvjhyRZlSVvdhGuPg) via [Playlist Calculator](https://ytplaylistcalculator.com/) supplied original titles, IDs, playlist order and durations. Position indicates order in that snapshot.
- [vidIQ public rankings](https://vidiq.com/youtube-stats/channel/@thedelicioussite9621/) and [recent uploads](https://vidiq.com/youtube-stats/channel/@thedelicioussite9621/videos/) supplied the top cooking videos and available view counts. Other counts are omitted. The four homepage features use the top long-form list.
- [SocialCounts](https://socialcounts.org/youtube-live-subscriber-count/UCa3DW-NvjhyRZlSVvdhGuPg) supplied channel identity, subscriber snapshot and links to channel artwork. Channel artwork and videos belong to their respective owners.
- Written recipes are independent adaptations based on dish names and public titles. They are not transcripts or verified reproductions. Similar uploads may share a method. Local food images are generated illustrations. Other cards use YouTube thumbnails with a local spice photograph illustration as fallback.

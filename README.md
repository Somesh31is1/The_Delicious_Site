# The Delicious Site

A static React and Vite cooking site for [The Delicious Site](https://www.youtube.com/@thedelicioussite9621/videos). Use Node 22.12+ and npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Publish the contents of `dist/` to a static host. Hash-based routes support direct links under a repository subpath. Hearts are saved in local storage. Playback needs network access to YouTube and an origin that sends a referrer.

## Editorial scope

The public uploads playlist contained 263 entries. I screened the titles and runtimes and included 103 cooking lessons over 180 seconds. The conservative duration cutoff excludes all Shorts and may exclude shorter horizontal lessons. The index contains no automatic channel feed. Add only reviewed long-form cooking videos to both JSON files, keyed by YouTube ID. Update the count assertion in the tests for deliberate additions.

The channel teaches in Marathi and Hindi. Its leading long-form videos centre on regional vegetable dishes, especially capsicum, purslane, pumpkin and ambadi. Other recurring themes include everyday breakfasts, tiffin ideas, street food and Diwali snacks. The original logo combines a chopping board and hand lettering. The banner pairs spice spoons with small dish photographs. The site's illustrated pot, handwritten accents, turmeric yellow and chilli red draw from those themes.

## Sources and limitations

- [Public uploads](https://www.youtube.com/playlist?list=UUa3DW-NvjhyRZlSVvdhGuPg) via [Playlist Calculator](https://ytplaylistcalculator.com/) supplied original titles, IDs, playlist order and durations. Position indicates order in that snapshot.
- [vidIQ public rankings](https://vidiq.com/youtube-stats/channel/@thedelicioussite9621/) and [recent uploads](https://vidiq.com/youtube-stats/channel/@thedelicioussite9621/videos/) supplied the top cooking videos and available view counts. Other counts are omitted. The four homepage features use the top long-form list.
- [SocialCounts](https://socialcounts.org/youtube-live-subscriber-count/UCa3DW-NvjhyRZlSVvdhGuPg) supplied channel identity, subscriber snapshot and links to channel artwork. Channel artwork and videos belong to their respective owners.
- Written recipes are independent adaptations based on dish names and public titles. They are not transcripts or verified reproductions. Similar uploads may share a method. Local food images are generated illustrations. Other cards use YouTube thumbnails with a local spice photograph illustration as fallback.

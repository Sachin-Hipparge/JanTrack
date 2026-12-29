# JanTrack | Bidar
Use Node.js 24.22 or newer in the 24.x series. From this folder run

```sh
npm ci
npm test
npm run build
npm start
```

Open http://localhost:3000. Rebuild after editing React. Run npm run collect for an immediate refresh. Reload the browser to see changes.

## Trace a request
1. collector.mjs downloads the [official tender listing](https://bidar.nic.in/en/notice_category/tenders/) on startup and every 24 hours while the server runs. It reads English table rows with day/month/year dates and links. It skips PDFs, pagination and archives. Only the empty page was observed live. Verify selectors against the first real populated page. Check publication terms before expanding collection.
2. SQLite stores notices in bidar.sqlite. The title and first date form a provisional key. A renamed notice can create a duplicate and two matching notices can collide. Prefer a procurement ID when available. A transaction groups updates. Last seen helps distinguish old listings.
3. The collector writes public/notices.json after successful parsing. A network or parser failure leaves the previous snapshot available. Express serves this at GET /api/notices.
4. main.jsx fetches that snapshot. Its separate demo array covers the [eight talukas](https://bidar.nic.in/en/about-district/administrative-setup/tehsil/). Status totals cover the entire district. Search and filters narrow the directory.

## Free public demo
Put the contents of this folder at the root of a public GitHub repository on main, including .github. Choose Settings → Pages → GitHub Actions. Run Daily district update from Actions. It also runs on main pushes and daily around 07:50 IST subject to GitHub scheduling and usage limits. Check Actions for failures. GitHub may disable schedules after prolonged repository inactivity.

Pages hosts React and the latest JSON snapshot. Node runs during the workflow. No Express process runs on Pages and each runner starts with a new database, so only local runs retain historical notices. A failed fetch stops publication. No paid API keys are needed.

## Interview exercises
- Show why repeated imports produce one record. Change the fixture title to illustrate the key limitation.
- Simulate a changed page and explain how a failed import differs from a successful empty one.
- Add district and source IDs to the key before expanding coverage. Separate projects, tender notices and dated progress reports. Use null for unpublished estimates and completion dates. Record the source URL for each value.
- Next, find a public works register with award IDs, costs and progress. Match records by verified IDs and keep unmatched notices separate. A bid closing date cannot establish a project's completion deadline.

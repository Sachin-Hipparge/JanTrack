# JanTrack | Bidar
Use Node.js 24.22 or newer in the 24.x series. From this folder run

```sh
npm ci
npm test
npm run build
npm start
```

Open http://localhost:3000. Rebuild after editing React. Run npm run collect for an immediate refresh. Reload the browser to see changes.

## Coverage and reuse
The three registers refresh independently on startup and every 24 hours while Node runs. Reload after collection. Failed sources retain the previous local snapshot. Retrieval dates do not indicate a change in project status.

- GET /api/projects serves public/projects.json. projects.mjs follows the [AMRUT 2.0 state register](https://amrut.mohua.gov.in/approvedProjects/state) to Karnataka and checks municipal row counts. The initial 53 records cover Aurad, Basavakalyan, Bhalki, Bidar, Chitguppa and Humnabad. Costs are reported in crore rupees. NIT and award dates cannot establish physical progress. This is partial district coverage.
- GET /api/works serves public/works.json, an adapted database offered under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Credit [Vonter/karnataka-tenders](https://github.com/Vonter/karnataka-tenders) and [KPPP](https://kppp.karnataka.gov.in/). Individual contents may be under KPPP copyright. The collector downloads the historical AllTenders CSV (~41 MB) and selects WORKS by issuing office or a Bidar mention. The place filter matches text, not verified coordinates. Expect omissions, false matches and repeated tender calls. Do not add these to project counts or costs.
- GET /api/notices serves public/notices.json from the [district listing](https://bidar.nic.in/en/notice_category/tenders/). collector.mjs stores English HTML notices in SQLite by title and first date. No PDF extraction. Only an empty listing was observed live.

## Free public demo
Put the contents of this folder at the root of a public GitHub repository on main, including .github. Choose Settings → Pages → GitHub Actions. Run Daily district update from Actions. It also runs on main pushes and daily around 07:50 IST subject to GitHub scheduling and usage limits. Check Actions for failures. GitHub may disable schedules after prolonged repository inactivity.

Pages hosts React and the latest JSON snapshot. Node runs during the workflow. No Express process runs on Pages and each runner starts with a new database, so only local runs retain historical notices. A failed fetch stops publication. No paid API keys are needed.

## Interview exercises
- Show why repeated imports produce one record. Change the fixture title to illustrate the key limitation.
- Simulate a changed page and explain how a failed import differs from a successful empty one.
- Add district and source IDs to the key before expanding coverage. Separate projects, tender notices and dated progress reports. Use null for unpublished estimates and completion dates. Record the source URL for each value.
- Next, find a public works register with award IDs, costs and progress. Match records by verified IDs and keep unmatched notices separate. A bid closing date cannot establish a project's completion deadline.

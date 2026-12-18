# Notes

## Performance pass (phase 7), 2026-12-18

Measured on the sample data (11 cats, 144 scratches), SQLite in `data/shelter.db`, debug build.

### Desktop pages

| page | queries on open | slowest query | repeats | notes |
|---|---|---|---|---|
| Overview | cat 3 (stat, 2 charts), scratch 3 (stat, deep stat, grid incl. 2nd page), impression 1, fan_note 1 | 5.6 ms | none | one query per tile |
| Cats | 1 | 5 ms | none | |
| Scratches | 1–2 (grid pages) | 2.7 ms | none | |
| Rooms | 1 | 3 ms | none | |
| Volunteers | 1 | 4 ms | none | |
| Bortis | impression 2 (grid, uncanny stat), cat 1 (record) | 0.9 ms | none | |
| Biscuit fan notes | 1 | 0.5 ms | none | |
| Hall of Purr | 1 | 0.4 ms | none | |
| Live cat map | 1, then one in-memory re-read per simulated move | 0.2 ms | by design | live data from the cat simulation |

- No new freezes (stalls) while opening pages. The 3 recorded this session (539, 1311,
  1651 ms) happened while pages rebuilt after project files were saved, not in normal use.
- Idle drawing: the window redraws ~90 times a second whatever page is open (Rooms, with no
  live data, measured the same as Live cat map); the repaints carry no data cause, consistent
  with the agent panel animating during measurement. Changed: removed the "Updated" relative
  time column from Live cat map, which cut that page's drawing load from 75 % to 8 %.

### Website screens (signed in as Aisha, warm)

| screen | data on screen after | notes |
|---|---|---|
| Sign in → Most Wanted | 109 ms | |
| Cat page | 69 ms | |
| Rooms + live map | 97 ms | |
| Bortis | 25 ms | |
| Biscuit fan page | 27 ms | |
| Pat the Biscuit | 25 ms | |
| New cat | 100 ms | |
| Most Wanted | 130 ms | |

### Idle load

About 1.3–3 queries a second with the website open:

- cat simulation: ~35 position writes a minute (in memory, 0.2 ms each), plus one re-read of the
  live map per move for each open map; this is the simulation the user asked for.
- `cats` and `rooms` on the website refresh every 30 s (`api: { refresh: 30 }`), declared so
  roll-up counts (scratches per cat, cats per room) catch up with new scratches and moves.
- session re-check every 30 s per signed-in website connection (Vantage built-in); see
  FEEDBACK.md for the whole-table read it makes.

Changed during the pass: the live map's "asleep" check used a separate count that re-queried
after every move (194 background queries a minute); it now reads the map's own list.

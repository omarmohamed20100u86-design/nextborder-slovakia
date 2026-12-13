# Next Border — Slovakia

A rail trip planner using the official Slovak rail timetable. It matches direct outgoing and return trains against the chosen dates, latest return time, and minimum time at the destination. It supports Slovak stations and selected cross-border destinations. It does not provide live delays, booking, or real-time prices. Budget checks use prices you enter yourself.

Live site: https://nextborder-slovakia.vercel.app/

## Run locally
1. Extract the ZIP and open a terminal in this folder.
2. Run `python -m http.server 8000 --directory public` (`py` also works on Windows).
3. Open http://localhost:8000/ in a modern browser. Do not open index.html directly with file://.

This runs the landing page and trip planner. Weather requires the included same-origin `/api/weather` serverless function (for example, a Vercel deployment) and an internet connection. No API keys are required.

## Key files
- `public/index.html`: landing page and planner markup.
- `public/border.css`: styles and motion.
- `public/app.mjs`: planner UI; `public/engine.mjs`: matching, filters, and suggestions.
- `public/landing.mjs`: interactive scenes and scroll effects.
- `api/weather.js`: Open-Meteo forecast endpoint.
- `vercel.json`: deploy this folder as a Vercel project with `public` as the output directory.

## Tests
From the project root with Node.js 22 or newer, run `node test.mjs`, `node test-ui.mjs`, `node test-landing.mjs`, and `node test-journey.mjs`.

## Data and credits
- Železnice Slovenskej republiky (ŽSR), [Slovak national rail GTFS](https://data.slovensko.sk/datasety/ebeeedf1-aca2-451a-bdc0-35d536714888), [CC BY 1.0](https://creativecommons.org/licenses/by/1.0/). The included snapshot covers December 13, 2026 to December 11, 2027. The included converter filters and compacts the timetable into a direct-trip dataset; routes with inconsistent clock ordering around Ukraine were excluded. The source archive is in `data/`.
- To reproduce the processed data: `python data/convert_zsr.py data/zsr-2026-12-13.zip timetable.json` then gzip the resulting file as `public/timetable.json.gz`.
- Weather data: [Open-Meteo](https://open-meteo.com/).
- The landing's railway scenes are AI-generated illustrations, not documentary photographs.

## AI assistance

AI tools assisted with the development of this project and generated the three landing-page illustrations. The trip planner uses deterministic timetable logic; its plain-language filters use rules, not a hosted language model.

The landing includes a decorative route that fills as the page scrolls. Its station markers align to page sections and mirror in Arabic. The route is static when motion is paused or reduced motion is enabled.

The window-to-map sequence, in `public/window.css` and `public/window.mjs`, turns an illustrated train window into a schematic Košice–Prešov route as the visitor scrolls. It does not change the route planner or represent a live train position. Pausing motion or enabling reduced motion displays a static map. Run `node test-window.mjs` to validate the reveal math and markup.

The latest cinematic scene uses one Canvas-rendered 3D railway and procedural terrain. Scroll controls the camera's position and elevation; the same rail geometry becomes the aerial route, not a second image. The scene is illustrative (not geospatial or a live position). The accessible/static view and direct link to the planner remain available.

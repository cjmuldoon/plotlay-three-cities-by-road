# How far is it round Los Angeles, San Francisco and Las Vegas by road?

The quickest routes by road between the city halls of Los Angeles, San Francisco and Las Vegas, on OpenStreetMap's freeways and main roads, set beside the straight lines. Made with [Plotlay](https://www.getplotlay.com) on its Dusk base map: the showcase page is [getplotlay.com/showcase/three-cities-by-road](https://www.getplotlay.com/showcase/three-cities-by-road/) and the project opens in the app at [app.plotlay.io/?example=three-cities-by-road](https://app.plotlay.io/?example=three-cities-by-road).

![The three routes on Plotlay's Dusk map](visuals/map_routes_16x9.png)

## What it shows

- **1,959.5 km by road round the three cities** (Los Angeles, San Francisco, Las Vegas and back), against **1,597.5 km in straight lines**: 362.0 km more.
- **San Francisco to Las Vegas is 912.7 km by road, 36% longer than the straight line.** No freeway crosses the Sierra Nevada on the way, so the route runs down I-5 to Bakersfield and over the Tehachapi Pass on CA 58.
- About 18 hours at the wheel on empty roads (18 h 19 min): a model, not a traffic forecast.

| Route | By road (km) | Straight line (km) | Longer by road | On freeways | Empty roads (model) | Mainly on |
|---|---|---|---|---|---|---|
| Los Angeles to San Francisco | 614.3 | 559.3 | 10% | 100% | 5 h 44 min | I 5, I 580, US 101 |
| San Francisco to Las Vegas | 912.7 | 671.4 | 36% | 95% | 8 h 34 min | I 5, I 15, CA 58 |
| Las Vegas to Los Angeles | 432.5 | 366.8 | 18% | 99% | 4 h 01 min | I 15, I 10, I 10 EXPR |

## Method

1. **Roads**: OpenStreetMap ways tagged motorway, trunk or primary (and their links) from the Geofabrik California and Nevada extracts of 25 November 2026 (`scripts/filter_roads.sh`): 233,928 ways, 61,330 km.
2. **Places**: the three city halls (`data/tables/city_halls.csv`), each joined to the nearest of those roads.
3. **Routes**: Plotlay's routes by road (`drive_routes` in the connector, Routes between these in the app), one after another and back. Each road counts at its mapped speed limit, capped for its kind of road, or the typical speed for its kind; the quickest path wins. Kilometres are measured along the roads on the WGS84 ellipsoid, edge by edge; the straight line is the geodesic (Vincenty).
4. **Checked**: the notebook measures the route lines afresh (within 0.1% of the kilometres; the lines are simplified for the map) and the straight lines with the haversine formula (within 0.2%). An independent run on the U.S. Census Bureau's TIGER/Line primary roads gives the same Las Vegas to Los Angeles route to the tenth of a kilometre (432.5 km).

## Read it carefully

- **The minutes are a model, not a traffic forecast**: typical speeds or mapped limits, empty roads, no stops.
- **Main roads only**: smaller roads could shorten a route by a little at each end.
- **OpenStreetMap is as mapped** on 25 November 2026.
- **City hall to city hall**: another start or finish in the same city changes the kilometres.

## In this repository

- `data/geometry/routes.geojson`: the three routes as lines with their fields; `city_halls.geojson`.
- `data/tables/`: `routes.csv` (each route: kilometres, minutes, straight line, longer by road, on freeways, mainly on), `route_roads.csv` (the roads each route follows, with kilometres), `city_halls.csv`.
- `data/numbers.json`: every number on the showcase page.
- `python/three_cities_by_road.ipynb`: a narrated notebook that checks the numbers from `data/` and maps the routes.
- `powerbi/`: a Power BI Project (`.pbip`) with the loop's cards, the routes, the roads and a map of the city halls (Azure Maps); see `powerbi/OPEN-ME.md` to open it.
- `scripts/`: `filter_roads.sh` (the roads from the Geofabrik extracts), `make_project.mjs` (the routes and the Plotlay project) and `export_repo.mjs` (these files), for reference. The two `.mjs` scripts run on Plotlay's engine, which is not in this repository; the raw downloads are not copied here.
- `visuals/`: the map pictures and chart, made in Plotlay.

## Sources and licences

- © OpenStreetMap contributors, [Open Database Licence](https://www.openstreetmap.org/copyright), California and Nevada extracts of 25 November 2026 from [Geofabrik](https://download.geofabrik.de).
- The visuals' base map: tiles Protomaps; place names in Archivo Black (SIL Open Font License).

The routes, city hall positions and tables are made from OpenStreetMap, so they are under the Open Database Licence 1.0 ([LICENSE-DATA](LICENSE-DATA)). The visuals are CC BY 4.0 and the code is MIT ([LICENSE](LICENSE)). Details and changes in [NOTICE](NOTICE).

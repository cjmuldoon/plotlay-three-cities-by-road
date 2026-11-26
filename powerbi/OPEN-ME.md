# Opening the Power BI report

`ThreeCitiesByRoad.pbip` is a Power BI Project: the report (`ThreeCitiesByRoad.Report`, PBIR format) and the semantic model (`ThreeCitiesByRoad.SemanticModel`, TMDL) saved as text, so the repo can show every change. Power BI Desktop opens it like a `.pbix`.

## What you need

- Power BI Desktop for Windows, a recent version (2026). Projects and the PBIR report format are standard in current versions. If Desktop is older than about mid 2025, turn on **File, Options and settings, Options, Preview features, Power BI Project (.pbip) save option** and **Store reports using enhanced metadata format (PBIR)**, then restart Desktop.
- The repo folder on the Windows machine. In Parallels the Mac home folder is usually shared as `\\Mac\Home`.

## Open it

1. In Windows, go to the repo's `powerbi` folder and double-click `ThreeCitiesByRoad.pbip`, or in Desktop use **File, Open report, Browse reports** with the file type set to *Power BI project files (\*.pbip)*.
2. The visuals are empty the first time. Select **Refresh** on the Home ribbon.
   - By default the data is read from the repo's public copy on GitHub (`DataFolder` is `https://raw.githubusercontent.com/cjmuldoon/plotlay-three-cities-by-road/main/data/`). If Desktop asks how to connect, choose **Anonymous** and then **Connect**.
   - To read the files from disk instead, go to **Home, Transform data, Edit parameters** and set `DataFolder` to the full path of the repo's `data` folder, **ending with a backslash** (for example `\\Mac\Home\plotlay-three-cities-by-road\data`). Then select **OK** and **Apply changes**.
   - If Desktop warns about privacy levels, choose **Ignore privacy levels** (all the sources are public open data).
3. Check the numbers (below).

If the report was updated while open, close Power BI and reopen the .pbip rather than using Apply external changes.

## Check the numbers after Refresh

After **Refresh**, on **The loop** (as the report opens):

| Card | Should read |
|---|---|
| Km by road | 1,959.5 |
| Km in straight lines | 1,597.5 |
| Km more by road | 362.0 |

San Francisco to Las Vegas is the top bar (912.7 km).

## The model

- **Routes**: one row per route (`data/tables/routes.csv`): from, to, kilometres by road, minutes on empty roads (a model), the straight line, how much longer by road, the share on freeways and the main roads. Measures: `Km by road`, `Km straight`, `Km more by road`, `Longer by road`, `Hours on empty roads`.
- **RouteRoads**: the roads each route uses with their kilometres (`route_roads.csv`), related to Routes by `route`.
- **CityHalls**: the three city halls with a point each (`city_halls.csv`).

## The maps

- **Azure Maps** (page 1): the city halls. The routes themselves are in `data/geometry/routes.geojson`, the README and the showcase page. Azure Maps needs to be allowed in your tenant (**File, Options and settings, Options, Security, Map and filled map visuals**); if it is off, the map shows as blank and the other visuals still work.

## Save a .pbix too

After the refresh, use **File, Save as** with the type **Power BI file (\*.pbix)** to save `powerbi\ThreeCitiesByRoad.pbix`. It includes the data, so it opens without a refresh.

## Publish (only if you choose to)

Use **Home, Publish**. In the Power BI service, set the semantic model's **Data source credentials** for the GitHub address to **Anonymous**. Scheduled refresh then works with no gateway. **Publish to web** makes a public link, so only use it if you mean the report to be public.

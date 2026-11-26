#!/bin/bash
# The main roads of California and Nevada from Geofabrik's OpenStreetMap extracts (download them to raw/osm/ first:
# https://download.geofabrik.de/north-america/us/california-latest.osm.pbf and nevada-latest.osm.pbf), as
# work/hw.geojsonseq for make_project.mjs. Needs osmium-tool.
set -e
mkdir -p work
for s in california nevada; do
  osmium tags-filter raw/osm/$s-latest.osm.pbf w/highway=motorway,motorway_link,trunk,trunk_link,primary,primary_link -o work/$s-hw.osm.pbf --overwrite
done
osmium merge work/california-hw.osm.pbf work/nevada-hw.osm.pbf -o work/hw.osm.pbf --overwrite
osmium export work/hw.osm.pbf -f geojsonseq -o work/hw.geojsonseq --overwrite

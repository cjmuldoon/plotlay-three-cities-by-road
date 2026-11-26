// The public repo's data for plotlay-three-cities-by-road, from the in-app example (templates/three-cities-by-road):
// the three routes as GeoJSON lines (longitude, latitude) with their fields, a table of the routes, the roads each one
// uses, the city halls. Runs on Plotlay's engine (not in the repo).
//   node scripts/export_repo.mjs <plotlay repo> <build dir> <repo dir>
import fs from 'node:fs'; import path from 'node:path';
const [PL, B, REPO] = process.argv.slice(2);
const A = await import(path.join(PL, 'src/core/agent.js')), D = await import(path.join(PL, 'src/core/datalayers.js'));
const p = JSON.parse(fs.readFileSync(path.join(PL, 'templates/three-cities-by-road/project.json'), 'utf8')).project;
const N = JSON.parse(fs.readFileSync(path.join(B, 'numbers.json'), 'utf8'));
const fr = A.frameOf(p);
for (const d of ['data/tables', 'data/geometry']) fs.mkdirSync(path.join(REPO, d), { recursive: true });
const halls = p.dataLayers.find((l) => l.name === 'City halls'), routes = p.dataLayers.find((l) => l.name.startsWith('Round'));
const r5 = (v) => Math.round(v * 1e5) / 1e5;
const ll = ([la, ln]) => [r5(ln), r5(la)];
const feats = D.shapesOf(p, routes).map((a) => ({ type: 'Feature', properties: { key: a.data.key, ...a.data.props }, geometry: { type: 'LineString', coordinates: a.coords.map(ll) } }));
fs.writeFileSync(path.join(REPO, 'data/geometry/routes.geojson'), JSON.stringify({ type: 'FeatureCollection', features: feats }));
const hs = D.shapesOf(p, halls).map((a) => { const [ln, la] = ll(Array.isArray(a.coords[0]) ? a.coords[0] : a.coords); return { key: a.data.key, ...a.data.props, lat: la, lng: ln }; });
fs.writeFileSync(path.join(REPO, 'data/geometry/city_halls.geojson'), JSON.stringify({ type: 'FeatureCollection', features: hs.map((h) => ({ type: 'Feature', properties: { key: h.key, name: h.name, state: h.state, address: h.address }, geometry: { type: 'Point', coordinates: [h.lng, h.lat] } })) }));
const csv = (rows) => rows.map((r) => r.map((v) => (typeof v === 'string' && /[",]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(',')).join('\n') + '\n';
fs.writeFileSync(path.join(REPO, 'data/tables/city_halls.csv'), csv([['key', 'name', 'state', 'address', 'lat', 'lng'], ...hs.map((h) => [h.key, h.name, h.state, h.address, h.lat, h.lng])]));
fs.writeFileSync(path.join(REPO, 'data/tables/routes.csv'), csv([['route', 'from', 'to', 'km', 'minutes', 'straight_km', 'detour_pct', 'freeway_pct', 'via'], ...N.routes.map((r) => [r.key, r.from, r.to, r.km, r.minutes, r.straight_km, r.detour_pct, r.freeway_pct, feats.find((f) => f.properties.key === r.key).properties.via])]));
fs.writeFileSync(path.join(REPO, 'data/tables/route_roads.csv'), csv([['route', 'from', 'to', 'road', 'km'], ...N.routes.flatMap((r) => r.roads.map((x) => [r.key, r.from, r.to, x.name, x.km]))]));
fs.copyFileSync(path.join(B, 'numbers.json'), path.join(REPO, 'data/numbers.json'));
console.log(feats.length, 'routes,', feats.reduce((t, f) => t + f.geometry.coordinates.length, 0), 'points;', hs.length, 'city halls');

// The three-cities showcase's in-app example (templates/three-cities-by-road), built with Plotlay's own engine: the city
// halls of Los Angeles, San Francisco and Las Vegas as a data layer, and the quickest route by road round all three
// (Los Angeles, San Francisco, Las Vegas and back) on OpenStreetMap's motorways, trunk and primary roads, drawn by
// core/driveroute.js as a lines layer with km, minutes on empty roads, the straight line, the detour and the freeway share.
// Bold badges mark the three cities. On Plotlay's Dusk map.
//   node scripts/make_project.mjs <plotlay repo> <build dir>
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { pathToFileURL } from 'node:url';
const [PL, B] = process.argv.slice(2);
const imp = (f) => import(pathToFileURL(path.join(PL, f)).href);
const A = await imp('src/core/agent.js'), D = await imp('src/core/datalayers.js'), S = await imp('src/core/datastyle.js'), DT = await imp('src/core/drivetime.js'), R = await imp('src/core/driveroute.js'), V = await imp('src/core/views.js');
const feats = [];
for await (const line of readline.createInterface({ input: fs.createReadStream(path.join(B, 'work/hw.geojsonseq')) })) {
    const s = line.replace(/^\x1e/, '').trim(); if (!s) continue;
    const f = JSON.parse(s), q = f.properties || {};
    if (!/^(motorway|trunk|primary)(_link)?$/.test(q.highway || '')) continue;
    // the road's name for the answer: its route number first (I 5, CA 58), the first of several
    const ref = q.ref ? String(q.ref).split(';')[0].trim() : null;
    feats.push({ type: 'Feature', properties: { highway: q.highway, name: ref || q.name || null, maxspeed: q.maxspeed || null }, geometry: f.geometry });
}
const net = DT.networkFromFeatures(feats);
const p = A.newProject({ name: 'Los Angeles, San Francisco and Las Vegas by road', lat: 36.0, lng: -118.6, basemap: 'dusk' });
p.view = { center: [36.0, -118.7], zoom: 6.6 };
p.settings.quietBase = false;
const halls = D.createDataLayer(p, { name: 'City halls', prefix: 'C' });
D.addField(p, { layer: halls.id, name: 'name', type: 'text' }); D.addField(p, { layer: halls.id, name: 'state', type: 'text' }); D.addField(p, { layer: halls.id, name: 'address', type: 'text' });
const fr = A.frameOf(p);
const H = [
    ['LA', 'Los Angeles', 'California', '200 N Spring St', [34.05369, -118.24277]],
    ['SF', 'San Francisco', 'California', '1 Dr Carlton B Goodlett Pl', [37.77927, -122.41927]],
    ['LV', 'Las Vegas', 'Nevada', '495 S Main St', [36.16757, -115.14862]],
];
D.addDataShapes(p, { layer: halls.id, order: 'as-is', shapes: H.map(([k, n, st, ad, ll]) => ({ point: fr.toM(ll), key: k, props: { name: n, state: st, address: ad } })) });
halls.attribution = 'City hall positions: OpenStreetMap contributors (ODbL)';
const r = R.addDriveRoutes(p, { layer: halls.id, net, pairs: 'order', loop: true, keys: ['LA', 'SF', 'LV'], label: 'name', name: 'Round the three cities by road' });
const L = D.findDataLayer(p, r.id);
S.setDataStyle(p, { layer: L.id, by: 'field:route', custom: { type: 'cat', colours: ['#ff5d2e', '#7a3cff', '#00a58e'] }, lineWidth: 6, labels: 'none', opacity: 1 });
for (const [k, n] of H.map((h) => [h[0], h[1]])) { const [la, ln] = H.find((h) => h[0] === k)[4]; A.addShape(p, { type: 'marker', points: [fr.toM([la, ln])], label: `${n} City Hall`, layer: 'Cities', symbol: 'badge', colour: '#ff9e4f', size: 44, text: k }); }
// the city halls stay in the project (the routes are worked out from them) but out of sight: the badges mark them
{ const l = p.layers.find((x) => x.id === halls.layerId); if (l) l.visible = false; }
const view = (name, note, center, zoom) => V.addView(p, { name, note, mode: 'plan', plan: { center, zoom, basemap: 'dusk' } });
view('All three', 'The loop by road: Los Angeles, San Francisco, Las Vegas and back', [36.0, -118.7], 6.6);
view('Over the Tehachapi Pass', 'San Francisco to Las Vegas leaves I-5 at Bakersfield and crosses the Tehachapi Mountains on CA 58', [35.2, -118.6], 9.2);
view('Cajon Pass', 'Los Angeles to Las Vegas climbs out of the basin on I-15 through Cajon Pass', [34.3, -117.45], 10.4);
view('Los Angeles', 'City Hall, downtown Los Angeles, where two of the routes start', [34.06, -118.25], 11.5);
delete p.cloud;
const N = { network: { ways: feats.length, km: Math.round([...Array(net.edges).keys()].reduce((t, k) => t + R.edgeMetres(net.lat[net.a[k]], net.lng[net.a[k]], net.lat[net.b[k]], net.lng[net.b[k]]), 0) / 1000), source: 'OpenStreetMap via Geofabrik (California and Nevada extracts of 25 November 2026)' }, routes: r.routes.map(({ path: _p, ...x }) => x), total_km: r.total_km,
    total_min: r.routes.reduce((t, x) => t + x.minutes, 0), straight_total_km: Math.round(r.routes.reduce((t, x) => t + x.straight_km, 0) * 10) / 10, caveat: r.caveat };
fs.writeFileSync(path.join(B, 'numbers.json'), JSON.stringify(N, null, 1));
const out = path.join(PL, 'templates', 'three-cities-by-road'); fs.mkdirSync(out, { recursive: true });
const rnd = (x) => (Array.isArray(x) ? x.map(rnd) : typeof x === 'number' && !Number.isInteger(x) ? Math.round(x * 1e6) / 1e6 : x);
for (const a of p.annotations) if (a.coords) a.coords = rnd(a.coords);
fs.writeFileSync(path.join(out, 'project.json'), JSON.stringify({ format: 'map-overlay-project', version: 1, project: p, blobs: {} }));
console.log(JSON.stringify(N.routes.map((x) => [x.route, x.km, x.minutes, x.straight_km, x.detour_pct, x.freeway_pct, x.via])), N.total_km, N.total_min, N.straight_total_km, fs.statSync(path.join(out, 'project.json')).size);

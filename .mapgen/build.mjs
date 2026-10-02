import { readFile, writeFile } from 'node:fs/promises';

const adm1 = JSON.parse(await readFile('.mapgen/data/adm1.geojson', 'utf8'));
const adm2 = JSON.parse(await readFile('.mapgen/data/adm2.geojson', 'utf8'));

const LAT_MID = 40.35;
const SIZE = 980;
const PAD = 26;

const rings = (geom) => {
  if (geom.type === 'Polygon') return geom.coordinates;
  if (geom.type === 'MultiPolygon') return geom.coordinates.flat();
  return [];
};

const project = ([lon, lat]) => [lon * Math.cos((LAT_MID * Math.PI) / 180), -lat];

// ---- bbox over ADM1 (country extent) -------------------------------------
let minX = Infinity;
let minY = Infinity;
let maxX = -Infinity;
let maxY = -Infinity;
for (const f of adm1.features) {
  for (const ring of rings(f.geometry)) {
    for (const c of ring) {
      const [x, y] = project(c);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
  }
}
const scale = (SIZE - PAD * 2) / Math.max(maxX - minX, maxY - minY);
const sx = (x) => (x - minX) * scale + PAD;
const sy = (y) => (y - minY) * scale + PAD;
const toXY = (lonlat) => {
  const [x, y] = project(lonlat);
  return [sx(x), sy(y)];
};

// ---- Douglas–Peucker in pixel space --------------------------------------
function simplify(points, tol) {
  if (points.length < 3) return points;
  const sq = (n) => n * n;
  const segDist = (p, a, b) => {
    let x = a[0];
    let y = a[1];
    let dx = b[0] - x;
    let dy = b[1] - y;
    if (dx !== 0 || dy !== 0) {
      const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
      if (t > 1) {
        x = b[0];
        y = b[1];
      } else if (t > 0) {
        x += dx * t;
        y += dy * t;
      }
    }
    return sq(p[0] - x) + sq(p[1] - y);
  };
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  const t2 = tol * tol;
  while (stack.length) {
    const [first, last] = stack.pop();
    let maxD = 0;
    let index = -1;
    for (let i = first + 1; i < last; i++) {
      const d = segDist(points[i], points[first], points[last]);
      if (d > maxD) {
        maxD = d;
        index = i;
      }
    }
    if (maxD > t2 && index > 0) {
      keep[index] = 1;
      stack.push([first, index], [index, last]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

const fmt = (n) => String(Math.round(n));

const ringToPath = (ring, tol) => {
  let pts = ring.map(toXY);
  // Drop the duplicated closing point before simplifying.
  if (pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) {
    pts = pts.slice(0, -1);
  }
  pts = simplify(pts, tol);
  if (pts.length < 3) return '';
  let d = `M${fmt(pts[0][0])} ${fmt(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) d += `L${fmt(pts[i][0])} ${fmt(pts[i][1])}`;
  return `${d}Z`;
};

const geomToPath = (geom, tol) => {
  const parts = [];
  for (const poly of geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates) {
    for (const ring of poly) {
      const d = ringToPath(ring, tol);
      if (d) parts.push(d);
    }
  }
  return parts.join('');
};

const area = (d) => {
  // Rough visual weight: number of subpaths, used to keep the biggest shapes.
  return d.split('M').length - 1;
};

// ---- build ----------------------------------------------------------------
const OUTLINE_TOL = 1.1;
const DIST_TOL = 1.6;

const country = adm1.features.map((f) => ({
  name: f.properties.shapeName,
  d: geomToPath(f.geometry, OUTLINE_TOL),
}));

const mainland = country.find((c) => c.name === 'Contiguous Azerbaijan').d;
const naxcivan = country.find((c) => c.name.includes('Nakhchivan')).d;

const districts = adm2.features
  .map((f) => ({ name: f.properties.shapeName, d: geomToPath(f.geometry, DIST_TOL) }))
  .filter((f) => f.d.length > 0)
  .sort((a, b) => a.name.localeCompare(b.name));

// Only the city itself — pulling in the whole Absheron rayon turned the
// highlight into a blob that swallowed a third of the coastline.
const highlight = districts.filter((f) => f.name === 'Baku City');

const CITIES = {
  'Bakı': [49.8671, 40.4093],
  'Quba': [48.5134, 41.3612],
  'Şəki': [47.1706, 41.1919],
  'Qəbələ': [47.8458, 40.9879],
  'Gəncə': [46.3606, 40.6828],
  'Lənkəran': [48.8511, 38.7536],
  'Naxçıvan': [45.4122, 39.2089],
};
const cityPts = Object.fromEntries(
  Object.entries(CITIES).map(([k, v]) => {
    const [x, y] = toXY(v);
    return [k, [Math.round(x * 10) / 10, Math.round(y * 10) / 10]];
  })
);

// ---- emit -----------------------------------------------------------------
const header = `/**
 * Azerbaijan geometry — GENERATED FILE, DO NOT EDIT BY HAND.
 *
 * Source: geoBoundaries (www.geoboundaries.org), AZE ADM1 + ADM2, release
 * 9469f09, licensed ODbL 1.0. Coordinates were projected (equirectangular with
 * a cos(${LAT_MID}°) correction), fitted to a ${SIZE}×${SIZE} box and simplified with
 * Douglas–Peucker, so this is a *shape* asset for the site's destination map —
 * not survey data.
 *
 * Regenerate with \`.mapgen/build.mjs\` if the boundary data is ever updated.
 */
`;

const lines = [
  header,
  `export const MAP_VIEWBOX = '0 0 ${SIZE} ${SIZE}';`,
  '',
  `/** Mainland outline (fill rule: evenodd). */`,
  `export const AZ_MAINLAND = '${mainland}';`,
  '',
  `/** Naxçıvan Muxtar Respublikası — an exclave, drawn as its own landmass. */`,
  `export const AZ_NAXCIVAN = '${naxcivan}';`,
  '',
  `/** Rayon/district borders, drawn as hairlines over the land. */`,
  `export const AZ_DISTRICTS: string[] = [`,
  ...districts.map((d) => `  '${d.d}',`),
  `];`,
  '',
  `/** Bakı + Abşeron — the service area, highlighted in the brand gold. */`,
  `export const AZ_HIGHLIGHT: string[] = [`,
  ...highlight.map((d) => `  '${d.d}',`),
  `];`,
  '',
  `/** Projected label anchors for the cities the site actually serves. */`,
  `export const AZ_CITY_POINTS = {`,
  ...Object.entries(cityPts).map(([k, [x, y]]) => `  '${k}': [${x}, ${y}],`),
  `} as const;`,
  '',
];

await writeFile('src/components/home/azerbaijanGeo.ts', lines.join('\n'));

const size = (s) => (s / 1024).toFixed(1) + 'KB';
console.log('mainland subpaths', area(mainland), size(mainland.length));
console.log('naxcivan subpaths', area(naxcivan), size(naxcivan.length));
console.log('districts', districts.length, size(districts.reduce((n, d) => n + d.d.length, 0)));
console.log('highlight', highlight.map((h) => h.name).join(', '));
console.log('cities', JSON.stringify(cityPts));
console.log(
  'file total',
  size(lines.join('\n').length)
);

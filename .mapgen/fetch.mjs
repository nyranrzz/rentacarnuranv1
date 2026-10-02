import { writeFile, mkdir } from 'node:fs/promises';

const BASE =
  'https://github.com/wmgeolab/geoBoundaries/raw/9469f09/releaseData/gbOpen/AZE';

const targets = [
  ['adm1', `${BASE}/ADM1/geoBoundaries-AZE-ADM1_simplified.geojson`],
  ['adm2', `${BASE}/ADM2/geoBoundaries-AZE-ADM2_simplified.geojson`],
];

await mkdir('.mapgen/data', { recursive: true });

for (const [name, url] of targets) {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      console.log(name, 'HTTP', res.status);
      continue;
    }
    const text = await res.text();
    await writeFile(`.mapgen/data/${name}.geojson`, text);
    const json = JSON.parse(text);
    const feats = json.features;
    let total = 0;
    const count = (c) => {
      if (typeof c[0] === 'number') return 1;
      return c.reduce((n, x) => n + count(x), 0);
    };
    for (const f of feats) total += count(f.geometry.coordinates);
    console.log(name, 'features', feats.length, 'totalCoords', total, 'bytes', text.length);
    console.log('  names:', feats.slice(0, 12).map((f) => f.properties?.shapeName).join(' | '));
  } catch (e) {
    console.log(name, 'ERR', e.message);
  }
}

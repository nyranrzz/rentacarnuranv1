# Map geometry generator

`src/components/home/AzerbaijanMap.tsx` draws Azerbaijan from real boundaries,
not from hand-placed coordinates. Those paths live in the generated file
`src/components/home/azerbaijanGeo.ts` — never edit it by hand.

To regenerate after a boundary-data update:

```bash
node .mapgen/fetch.mjs   # downloads the raw GeoJSON into .mapgen/data/ (gitignored)
node .mapgen/build.mjs   # projects, simplifies and writes azerbaijanGeo.ts
```

Source: [geoBoundaries](https://www.geoboundaries.org) AZE ADM1 + ADM2
(release `9469f09`, licence ODbL 1.0). The script uses an equirectangular
projection corrected for 40.35°N, fits the country into a 980×980 box and
simplifies with Douglas–Peucker, so the result is a design asset, not survey
data. Tune `OUTLINE_TOL` / `DIST_TOL` in `build.mjs` if the paths need to be
lighter or sharper.

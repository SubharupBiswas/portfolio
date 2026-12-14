// Regenerate with node scripts/land.mjs. Sample Natural Earth land at even
// surface distances and pack each latitude as runs of occupied dot indices.
import { geoContains } from 'd3-geo';
import { feature } from 'topojson-client';
import world from 'world-atlas/land-110m.json' with { type: 'json' };
import { writeFile } from 'node:fs/promises';

const land = feature(world, world.objects.land);
const rows = [];
for (let lat = -84; lat < 85; lat += 1.1) {
  const count = Math.round(330 * Math.cos((lat * Math.PI) / 180));
  const row = [Math.round(lat * 10), count];
  let inside = false;
  for (let i = 0; i < count; i++) {
    const hit = geoContains(land, [(360 * i) / count - 180, lat]);
    if (inside !== hit) row.push(i);
    inside = hit;
  }
  if (inside) row.push(count);
  if (row.length > 2) rows.push(row);
}
await writeFile('src/data/land.json', JSON.stringify(rows) + '\n');

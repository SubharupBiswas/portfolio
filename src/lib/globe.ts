import land from '@/data/land.json';

type Context = CanvasRenderingContext2D;
type Point = [number, number];
type City = [number, number];
const rad = Math.PI / 180;
const radius = 220;
const tilt = rad * 18;
const cities: City[] = [
  [88.36, 22.57],
  [0, 51.5],
  [55.3, 25.2],
  [103.8, 1.35],
  [139.7, 35.7],
  [151, -33.9],
  [18.4, -33.9],
  [37.6, 55.75],
  [116.4, 39.9],
  [36.8, -1.3],
  [-122.4, 37.8],
  [-74, 40.7],
  [-46.6, -23.5],
  [-99, 19.4],
  [2.35, 48.9],
  [126.98, 37.57],
];
// Each destination corresponds to one of the direct Kolkata links.
export const destinations = [
  'London',
  'Dubai',
  'Singapore',
  'Tokyo',
  'Sydney',
  'Cape Town',
  'Moscow',
];

export function routeEstimate(index: number) {
  const [lon, lat] = cities[0];
  const [endLon, endLat] = cities[index];
  const h =
    Math.sin(((endLat - lat) * rad) / 2) ** 2 +
    Math.cos(lat * rad) * Math.cos(endLat * rad) * Math.sin(((endLon - lon) * rad) / 2) ** 2;
  const distance = 2 * 6371 * Math.asin(Math.sqrt(h));
  // Geodesic distance both ways with an assumed 200 km/ms in fiber.
  return {
    center: (lon + endLon) / 2,
    distance: Math.round(distance),
    roundTrip: ((2 * distance) / 200).toFixed(1),
  };
}

const links = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [0, 6],
  [0, 7],
  [1, 2],
  [3, 5],
  [4, 8],
  [2, 9],
  [7, 8],
  [9, 6],
  [3, 15],
  [15, 4],
  [10, 11],
  [11, 12],
  [12, 13],
  [13, 10],
  [11, 14],
  [14, 6],
  [12, 6],
  [10, 14],
];

function project(longitude: number, latitude: number, center: number) {
  const angle = (longitude - center) * rad;
  const lat = latitude * rad;
  const depth = Math.cos(lat) * Math.cos(angle);
  const z = depth * Math.cos(tilt) + Math.sin(lat) * Math.sin(tilt);
  if (z < 0) return null;
  return [
    radius * Math.cos(lat) * Math.sin(angle),
    radius * (depth * Math.sin(tilt) - Math.sin(lat) * Math.cos(tilt)),
  ] as Point;
}

function dot(ctx: Context, x: number, y: number, r: number, color: string) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function light(ctx: Context, [x, y]: Point, size: number) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, size);
  glow.addColorStop(0, '#c6faff');
  glow.addColorStop(0.19, '#54caff');
  glow.addColorStop(0.42, '#178dffd0');
  glow.addColorStop(1, '#0073ff00');
  ctx.fillStyle = glow;
  ctx.fillRect(x - size, y - size, size * 2, size * 2);
  dot(ctx, x, y, size * 0.15, '#fff');
}

function pointOnArc([a, b, c]: Point[], t: number): Point {
  const coord = (i: number) => (1 - t) ** 2 * a[i] + 2 * (1 - t) * t * b[i] + t * t * c[i];
  return [coord(0), coord(1)];
}

// Rasterize the map only on rotation. Route pulses use a separate, transparent layer.
export function drawMap(ctx: Context, center: number, destination = 0) {
  ctx.clearRect(-320, -270, 640, 540);
  ctx.strokeStyle = '#438ddd80';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.setLineDash([2, 5]);
  ctx.arc(0, 0, 238, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 120; i++) {
    ctx.rotate(Math.PI / 60);
    ctx.beginPath();
    ctx.moveTo(0, 245);
    ctx.lineTo(0, i % 5 === 0 ? 252 : 248);
    ctx.stroke();
  }
  const ocean = ctx.createRadialGradient(-36, -35, 0, 0, 0, radius);
  ocean.addColorStop(0, '#103668');
  ocean.addColorStop(0.6, '#081e40');
  ocean.addColorStop(0.88, '#07162d');
  ocean.addColorStop(0.98, '#0a346b');
  ocean.addColorStop(1, '#238afa');
  ctx.fillStyle = ocean;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, 2 * Math.PI);
  ctx.fill();
  ctx.strokeStyle = '#5bbfff';
  ctx.stroke();
  ctx.strokeStyle = '#57adff38';
  ctx.lineWidth = 0.65;
  for (const meridian of [true, false]) {
    for (let line = meridian ? -180 : -75; line < (meridian ? 180 : 90); line += 15) {
      ctx.beginPath();
      let pen = false;
      const extent = meridian ? 90 : 180;
      for (let n = -extent; n <= extent; n += 2) {
        const pt = meridian ? project(line, n, center) : project(n, line, center);
        if (pt) {
          if (pen) ctx.lineTo(...pt);
          else ctx.moveTo(...pt);
        }
        pen = !!pt;
      }
      ctx.stroke();
    }
  }
  const shades = ['#2a86ec', '#47aaff', '#2781df', '#65bbff', '#2f97ff'];
  const paths = shades.map(() => new Path2D());
  for (const [lat, count, ...runs] of land) {
    for (let i = 0; i < runs.length; i += 2) {
      for (let j = runs[i]; j < runs[i + 1]; j++) {
        const pt = project((360 * j) / count - 180, lat / 10, center);
        if (!pt) continue;
        const [x, y] = pt;
        const d = (x * x + y * y) / radius ** 2;
        const path = paths[Math.abs(j * 31 + lat * 13) % 5];
        const r = 1.5 - d * d * 0.86;
        path.moveTo(x + r, y);
        path.arc(x, y, r, 0, Math.PI * 2);
      }
    }
  }
  paths.forEach((path, i) => {
    ctx.fillStyle = shades[i];
    ctx.fill(path);
  });
  const nodes = cities.map(([lon, lat]) => project(lon, lat, center));
  const arcs: Point[][] = [];
  let selected: Point[] | undefined;
  for (const [from, to] of links) {
    const a = nodes[from],
      c = nodes[to];
    if (!a || !c) continue;
    const dx = c[0] - a[0],
      dy = c[1] - a[1];
    const bend = (dx < 0 ? 1 : -1) * (from === 0 ? 0.53 : 0.32);
    const b: Point = [(a[0] + c[0]) / 2 - dy * bend, (a[1] + c[1]) / 2 + dx * bend];
    if (from === 0 && to === destination) {
      selected = [a, b, c];
      continue;
    }
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.quadraticCurveTo(...b, ...c);
    ctx.lineWidth = from === 0 ? 1.35 : 0.85;
    ctx.strokeStyle = destination ? '#61c6ff58' : from === 0 ? '#80dcffde' : '#47adffb0';
    ctx.stroke();
    arcs.push([a, b, c]);
  }
  for (const node of nodes) if (node) light(ctx, node, 15);
  if (selected) {
    const [start, control, end] = selected;
    ctx.beginPath();
    ctx.moveTo(...start);
    ctx.quadraticCurveTo(...control, ...end);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffcd78';
    ctx.stroke();
    dot(ctx, ...end, 10, '#102541');
    dot(ctx, ...end, 7, '#ffcd78');
    dot(ctx, ...end, 3, '#fff');
  }
  const home = nodes[0];
  if (home) {
    const [x, y] = home;
    ctx.strokeStyle = '#b4faff';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.stroke();
    light(ctx, home, 26);
    const scale = Math.max(1, 580 / ctx.canvas.clientWidth);
    const room = 284 - 41 - 89 * scale;
    const inward = Math.abs(x) > room;
    const side = inward ? (x > 0 ? -1 : 1) : selected && selected[2][0] > x ? -1 : 1;
    // On narrow maps the label must face inward. Offset it away from
    // the route so the moving pulse never crosses the city's name.
    const lift = selected && inward ? (selected[2][1] > y ? -1 : 1) : 0;
    const labelY = y + (lift ? lift * 42 * scale : 15);
    ctx.beginPath();
    if (lift) {
      ctx.moveTo(x, y + lift * 11);
      ctx.lineTo(x, labelY - lift * 20);
      ctx.lineTo(x + side * 20, labelY);
    } else {
      ctx.moveTo(x + side * 11, y);
      ctx.lineTo(x + side * 26, y);
    }
    ctx.lineTo(x + side * 41, labelY);
    ctx.stroke();
    ctx.save();
    ctx.translate(x + side * 41, labelY);
    ctx.scale(scale, scale);
    const left = side === 1 ? 0 : -89;
    ctx.fillStyle = '#071a33';
    ctx.beginPath();
    ctx.roundRect(left, -14, 89, 28, 6);
    ctx.fill();
    ctx.strokeStyle = '#65bdff';
    ctx.stroke();
    ctx.fillStyle = '#e2f4ff';
    ctx.font = '600 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Kolkata', left + 44, 5);
    ctx.restore();
  }
  return (layer: Context, time: number) => {
    layer.clearRect(-320, -270, 640, 540);
    if (selected) {
      const progress = (time % 3200) / 1600;
      const point = pointOnArc(selected, 1 - Math.abs(1 - progress));
      dot(layer, ...point, 7, '#603210');
      dot(layer, ...point, 5, '#fff1bf');
      return;
    }
    arcs.forEach((arc, i) => {
      const t = (time / (2600 + 300 * (i % 5)) + i * 0.38) % 1;
      light(layer, pointOnArc(arc, t), 8);
    });
  };
}

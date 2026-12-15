import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
const base = 'http://127.0.0.1:8788';
const sitemap = await readFile('out/sitemap.xml', 'utf8');
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (match) => new URL(match[1]).pathname,
);
const strict = process.argv.includes('--strict');
const requested = process.argv.slice(2).filter((item) => item !== '--strict');
if (strict && requested.length) throw new Error('The strict audit covers the entire sitemap.');
const paths = requested.length ? requested : pages;
const scores = [];
await mkdir('reports', { recursive: true });
const cli = fileURLToPath(new URL('../node_modules/lighthouse/cli/index.js', import.meta.url));
for (const path of paths) {
  if (!pages.includes(path)) throw new Error('Not in sitemap: ' + path);
  for (const mode of ['mobile', 'desktop']) {
    const filename = 'reports/' + (path.slice(1).replaceAll('/', '-') || 'home') + '-' + mode;
    await run(process.execPath, [
      cli,
      base + path,
      '--chrome-flags=--headless=new',
      '--quiet',
      '--output=json',
      '--output=html',
      '--output-path=' + filename,
      ...(mode === 'desktop' ? ['--preset=desktop'] : []),
    ]);
    const result = JSON.parse(await readFile(filename + '.report.json', 'utf8'));
    if (result.runtimeError) throw new Error(result.runtimeError.message);
    if (result.finalDisplayedUrl !== base + path) throw new Error('Unexpected redirect at ' + path);
    for (const key of [
      'performance',
      'accessibility',
      'best-practices',
      'seo',
      'agentic-browsing',
    ]) {
      if (typeof result.categories[key]?.score !== 'number') {
        throw new Error('Missing score for ' + key + ' on ' + path);
      }
    }
    const summary = {
      path,
      mode,
      ...Object.fromEntries(
        Object.entries(result.categories).map(([name, category]) => [
          name,
          Math.round(category.score * 100),
        ]),
      ),
    };
    scores.push(summary);
    console.log(JSON.stringify(summary));
  }
}
await writeFile('reports/scores.json', JSON.stringify(scores, null, 2) + '\n');

// Keep results local to the checkout. Never publish lab reports in the site export.
const columns = Object.keys(scores[0]).slice(2);
const rows = scores.map((row) => {
  const link = (row.path.slice(1).replaceAll('/', '-') || 'home') + '-' + row.mode + '.report.html';
  return `<tr><th scope="row"><a href="${link}">${row.path}</a></th><td>${row.mode}</td>${columns.map((key) => `<td class="${row[key] === 100 ? 'perfect' : ''}">${row[key]}</td>`).join('')}</tr>`;
});
await writeFile(
  'reports/index.html',
  `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Portfolio · Lighthouse reports</title>
<style>
body{font:16px/1.5 system-ui;color:#e7f2ff;background:#060b14;margin:5vw auto;width:min(92%,1150px)}h1{letter-spacing:-.035em;margin-bottom:.3em}p{color:#a8b8ce;margin-top:0}div{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:14px;white-space:nowrap;font-variant-numeric:tabular-nums}th,td{border-bottom:1px solid #22334a;padding:.85em;text-align:left}thead th{background:#122038;text-transform:capitalize}a{color:#67bbff;text-underline-offset:.24em}.perfect{color:#65e7b9}tr:hover{background:#0d1a2c}
</style>
<h1>Portfolio Lighthouse reports</h1><p>Local Cloudflare Pages preview · ${new Date().toISOString().slice(0, 10)} · Scores out of 100</p>
<p>Open a page link to inspect the full audit for that device. These lab results exclude production analytics and real visitor data.</p>
<div><table><thead><tr><th>Page</th><th>Device</th>${columns.map((key) => '<th>' + key.replaceAll('-', ' ') + '</th>').join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div></html>`,
);

if (strict) {
  const failures = scores.flatMap((row) =>
    columns
      .filter((key) => row[key] !== 100)
      .map((key) => `${row.mode} ${row.path} ${key} scored ${row[key]}/100`),
  );
  if (failures.length) {
    console.error(failures.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`All ${scores.length} audits scored 100 across ${columns.length} categories.`);
  }
}

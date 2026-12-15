import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import portfolio from '../src/data/portfolio.json' with { type: 'json' };

const read = (name) => readFile('out/' + name, 'utf8');
const sitemap = await read('sitemap.xml');
const headers = await read('_headers');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
assert.equal(new Set(urls).size, 5 + portfolio.projects.length);
assert.match(await read('robots.txt'), /Sitemap: https:\/\/subharup\.com\/sitemap.xml/);
assert.equal((await read('probe.txt')).trim(), 'sb-ok');
for (const file of [
  'sb.webp',
  'sb-social.jpg',
  'favicon.ico',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png',
]) {
  await access('out/' + file);
}
const titles = new Set();
const descriptions = new Set();
for (const url of urls) {
  const { origin, pathname } = new URL(url);
  assert.equal(origin, 'https://subharup.com');
  const html = await read(pathname === '/' ? 'index.html' : pathname.slice(1) + '.html');
  assert.equal(new URL(html.match(/rel="canonical" href="([^"]+)"/)?.[1]).href, url);
  assert.ok(html.includes('src="/sb.webp"'), url);
  assert.ok(html.includes('property="og:image" content="https://subharup.com/sb-social.jpg"'), url);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, url);
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/);
  const title = html.match(/<title>(.+?)<\/title>/)?.[1];
  const description = html.match(/name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && !titles.has(title), url);
  assert.ok(description && !descriptions.has(description), url);
  titles.add(title);
  descriptions.add(description);
  assert.ok(headers.includes('\n' + pathname + '\n  Content-Security-Policy: script-src '));
  for (const match of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs))
    JSON.parse(match[1]);
  for (const [, href] of html.matchAll(/<a\b[^>]*?href="(\/[^"]*)"/g)) {
    const path = href.split('#')[0];
    if (path && path !== '/' && !path.includes('.')) assert.ok(urls.includes(origin + path), href);
  }
}
for (const path of [
  portfolio.bio.resumeUrl,
  ...portfolio.certificates.flatMap((c) => [c.image, c.pdfUrl]),
]) {
  await access('out' + path);
}
console.log('Validated', urls.length, 'canonical pages, links, metadata and documents.');

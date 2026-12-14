import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Render the vector wordmark at native icon sizes, including for Apple devices.
for (const size of [180, 192, 512]) {
  await sharp('public/mark.svg', { density: 1200 }).resize(size).png().toFile(`out/icon-${size}.png`);
}

const rules = [await readFile('public/_headers', 'utf8')];
// Hash each document separately so Next's inline flight data can hydrate
// without unsafe-inline, server nonces or a large shared Pages header.
const documents = (await readdir('out', { recursive: true })).filter((file) => file.endsWith('.html'));
if (!documents.length) throw new Error('No exported pages');
for (const file of documents) {
  const path = join('out', file);
  const html = await readFile(path, 'utf8');
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  const hashes = new Set(
    scripts
      .filter((match) => match[1])
      .map(
        ([, code]) =>
          "'sha256-" + createHash('sha256').update(code.replace(/\r\n?/g, '\n')).digest('base64') + "'",
      ),
  );
  if (!hashes.size || !html.includes('<head>')) throw new Error('Check CSP generation for ' + path);
  const policy =
    "script-src 'self' https://challenges.cloudflare.com https://www.googletagmanager.com https://static.cloudflareinsights.com " +
    [...hashes].join(' ') +
    "; script-src-attr 'none'";
  const route = file === 'index.html' ? '/' : '/' + file.slice(0, -5);
  const directive = '  Content-Security-Policy: ' + policy;
  if (directive.length > 2000) throw new Error('Cloudflare header too long for ' + path);
  rules.push(route + '\n' + directive);
  await writeFile(
    path,
    html.replace('<head>', `<head><meta http-equiv="Content-Security-Policy" content="${policy}">`),
  );
}
await writeFile('out/_headers', rules.join('\n\n') + '\n');
console.log('Hashed inline scripts for', documents.length, 'documents.');

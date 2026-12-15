import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';

const logo = await readFile('assets/sb-copper.png');
function icon(size) {
  return sharp(logo).resize(size).png().toBuffer();
}

// Use the copper SB emblem for the browser, Apple and installed app icons.
if (!process.argv.includes('--fallbacks')) {
  for (const size of [180, 192, 512]) {
    await writeFile(`out/icon-${size}.png`, await icon(size));
  }
}

// ICO directory followed by native PNG entries. Regenerate checked-in fallbacks
// explicitly so an ordinary build never changes tracked files.
if (process.argv.includes('--fallbacks')) {
  await sharp(logo).resize(600).jpeg({ quality: 92 }).toFile('public/sb-social.jpg');
  await sharp(logo).resize(144).webp({ quality: 92 }).toFile('public/sb.webp');
  const sizes = [16, 32, 48];
  const directory = Buffer.alloc(6 + 16 * sizes.length);
  directory.writeUInt16LE(1, 2);
  directory.writeUInt16LE(sizes.length, 4);
  const buffers = [directory];
  let offset = directory.length;
  for (const [index, size] of sizes.entries()) {
    const image = await icon(size);
    const entry = 6 + 16 * index;
    directory[entry] = directory[entry + 1] = size;
    directory.writeUInt16LE(1, entry + 4);
    directory.writeUInt16LE(32, entry + 6);
    directory.writeUInt32LE(image.length, entry + 8);
    directory.writeUInt32LE(offset, entry + 12);
    buffers.push(image);
    offset += image.length;
  }
  await writeFile('public/favicon.ico', Buffer.concat(buffers));
}

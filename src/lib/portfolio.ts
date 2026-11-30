import fs from 'node:fs';
import path from 'node:path';
import type { ImageMetadata } from 'astro';
import entries from '../data/portfolio.json';

// Vite discovers source images so Astro can produce optimized build assets.
const sourceImages = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/folio_images/**/*.{jpg,jpeg,JPG,JPEG,png,PNG,webp,avif}',
  { eager: true },
);
export type PortfolioImage = string | ImageMetadata;
const imagePattern = /\.(webp|avif|jpe?g|png)$/i;
const urlFor = (folder: string, file: string) => '/' + folder.split('/').concat(file).map(encodeURIComponent).join('/');
const slugs = new Set<string>();
export const shoots = entries.map(entry => {
  if (slugs.has(entry.slug)) throw new Error(`Duplicate portfolio slug: ${entry.slug}`);
  slugs.add(entry.slug);
  const isSource = entry.folder.startsWith('src/assets/folio_images/');
  const base = isSource ? process.cwd() : path.join(process.cwd(), 'public');
  const directory = path.resolve(base, entry.folder);
  if (!directory.startsWith(path.resolve(base) + path.sep)) throw new Error(`Invalid portfolio folder: ${entry.folder}`);
  const files = 'images' in entry && entry.images
    ? entry.images
    : fs.readdirSync(directory).filter(file => imagePattern.test(file)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  if (!files.length) throw new Error(`No portfolio images in ${entry.folder}`);
  const resolveImage = (file: string): PortfolioImage => {
    if (path.basename(file) !== file || !fs.existsSync(path.join(directory, file))) throw new Error(`Missing portfolio image: ${entry.folder}/${file}`);
    if (!isSource) return urlFor(entry.folder, file);
    const image = sourceImages[`/${entry.folder}/${file}`]?.default;
    if (!image) throw new Error(`Unsupported source image: ${entry.folder}/${file}`);
    return image;
  };
  return { ...entry, cover: resolveImage(entry.cover), images: files.map(resolveImage) };
});

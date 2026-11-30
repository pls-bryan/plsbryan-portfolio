# Curating the portfolio

The portfolio is at `/`, with `/about` and `/shoots/<slug>` pages. Old `/mockup` links redirect to these routes. `/new` remains an earlier experiment.

## One place to control the grid

Edit `src/data/portfolio.json`. Each entry is one tile and one shoot page. The array order is the grid order: first entry top left, second top right, then the next row.

```json
{
  "slug": "my-shoot",
  "title": "My shoot",
  "folder": "images/my-shoot",
  "cover": "01.webp",
  "images": ["01.webp", "03.webp", "02.webp"]
}
```

- `slug`: unique URL name; the page is `/shoots/my-shoot`.
- `title`: centered caption and shoot page heading.
- `folder`: full `src/assets/folio_images/<shoot>` path for optimized sources, or a path inside `public/` for legacy images. Keep one folder per shoot.
- `cover`: filename used in the 4:5 homepage tile. It can differ from the first viewer image.
- `images`: optional ordered list of filenames. Use it to curate exactly which photos appear and in what order. Omit it to include every supported image in the folder, sorted naturally by filename (`01`, `02`, `03`, etc.).

Recommended folders for new shoots:

```text
public/images/my-shoot/
  01.webp
  02.webp
  03.webp
```

Adding a folder alone does not add a tile: add its entry to `portfolio.json` too. This keeps unpublished or unselected folders off the portfolio. Restart the dev server if a new folder is not picked up immediately.

Existing folder names have been preserved so the original homepage keeps working. No image files have been moved. All existing index shoots are registered in the configuration.

## JPG source folders and automatic WebP output

The first two entries now use the real `juneteenth_all` and `wyclef` folders in `src/assets/folio_images`.

```json
{
  "slug": "juneteenth",
  "title": "Juneteenth",
  "folder": "src/assets/folio_images/juneteenth_all",
  "cover": "june-2.jpg"
}
```

Drag JPGs directly into that folder. Keep the original extension in JSON: do not change `.jpg` to `.webp`. Astro generates responsive WebPs separately during the production build and on demand in development. Originals remain untouched. The portfolio pages request optimized WebPs, not the full JPGs. Astro may also emit the imported originals into the build output; they are not downloaded by these portfolio pages.

Source covers generate sizes up to 1200px wide; viewer images up to 2400px, at quality 85, without upscaling. The cover container crops to 4:5; viewers retain the full composition. The generated image URLs are handled automatically.

To migrate an existing shoot, put its photos in `src/assets/folio_images/<shoot>/`, change its JSON `folder` to that full project-relative path, and update `cover` and optional `images` to match the JPG filenames. Existing `public/` paths still work during migration and are served unchanged. Leave the old public folders in place while `/` or `/new` still references them.

Supported source extensions: JPG/JPEG, PNG, WebP, AVIF (including uppercase JPG/JPEG/PNG). Omit `images` for natural filename ordering; provide it for explicit selection/order. A new shoot still needs a JSON entry.

## Display

Grid covers crop to 4:5 with square corners. Shoot pages preserve each photo's full original proportions in a large viewer. Use the buttons, keyboard arrows while the viewer is focused, or touch swiping. Single-image shoots hide the arrow buttons.

Implementation: `src/lib/portfolio.ts` reads the configuration; `src/pages/index.astro` renders the grid; `src/pages/shoots/[slug].astro` builds each shoot page; `src/layouts/PortfolioLayout.astro` shares the header.

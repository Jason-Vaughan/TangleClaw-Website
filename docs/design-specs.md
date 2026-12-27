# TangleClaw Design Specs

## Wordmark Logo
The dashboard wordmark is not live text or a loaded font—it is a raster image.

- **Wordmark asset** — `public/logo-text.png` (1668 × 292 RGBA)

### Notes on Typography
The repository does not record the original font or contain an editable source. Visually, it resembles **Eurostile Bold Extended** or a close square-geometric derivative, but this cannot be proven from the asset history.

If the PNG fails to load in the dashboard, it falls back to bold system/SF Pro text—but that is not the official wordmark shown in the screenshots.

### TODO: SVG Master
For the website, we are currently reusing `logo-text.png` for an exact visual match.
**Longer term:** We need to create a proper SVG master for the wordmark and formally record the typeface and license.

/** Prefixes a public-asset path with Vite's BASE_URL. Plain string paths like
 * `/images/foo.webp` do NOT get the `base` rewrite Vite applies to imported
 * assets — on GitHub Pages (served from `/in-transit/`, not `/`), an
 * unprefixed path 404s even though it works fine in local dev. Every image
 * reference (DOM and 3D) should go through this. */
export function imageUrl(file: string): string {
  return `${import.meta.env.BASE_URL}images/${file}`
}

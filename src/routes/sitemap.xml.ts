import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const prerender = true;

/**
 * Lists every topic by its address only. A `lastmod` is left out on purpose: the build knows when it
 * ran, not when a topic changed, and search engines stop trusting a site whose dates all move at once.
 */
export const GET: APIRoute = async ({ site }) => {
    const entries = await getCollection('docs');
    const base    = (site?.href ?? '').replace(/\/$/, '');

    const urls = entries
        .map(({ id }) => {
            const slug = id.replace(/\.(md|mdx)$/i, '').replace(/\/index$/, '');
            return `  <url>\n    <loc>${base}/${slug}</loc>\n  </url>`;
        })
        .join('\n');

    const xml = `<?xml version="1.0" encoding="utf-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;

    return new Response(xml, {
        headers: { 'Content-Type': 'application/xml; charset=utf-8' },
    });
};

import { describe, expect, it, vi } from 'vitest';
import {
    hreflangLinks,
    languageAlternatesFor,
    pagePathFromSlug,
    pagesFromSitemap,
    pageUrl,
    resolveLanguageAlternates,
} from './language-alternates.ts';

const EN = 'https://www.infragistics.com/products/ignite-ui-react/react/components';
const JP = 'https://jp.infragistics.com/products/ignite-ui-react/react/components';

const sitemap = (...urls: string[]) =>
    `<urlset>${urls.map(url => `<url><loc>${url}</loc></url>`).join('')}</urlset>`;

describe('languageAlternatesFor', () => {
    it('pairs the English and Japanese production sites of a product', () => {
        expect(languageAlternatesFor('react', 'en', 'production')).toEqual([{ hreflang: 'ja', site: JP }]);
        expect(languageAlternatesFor('react', 'jp', 'production')).toEqual([{ hreflang: 'en', site: EN }]);
    });

    it('pairs staging with staging', () => {
        expect(languageAlternatesFor('react', 'en', 'staging')[0].site).toMatch(/^https:\/\/jp\.staging\.infragistics\.com\//);
    });

    it('pairs nothing in development, for Korean, or for a platform it does not know', () => {
        expect(languageAlternatesFor('react', 'en', 'development')).toEqual([]);
        expect(languageAlternatesFor('angular', 'kr', 'production')).toEqual([]);
        expect(languageAlternatesFor('jquery', 'en', 'production')).toEqual([]);
        expect(languageAlternatesFor(null, 'en', 'production')).toEqual([]);
    });
});

describe('page URLs', () => {
    it('drops a trailing index segment only', () => {
        expect(pagePathFromSlug('grids/index')).toBe('grids');
        expect(pagePathFromSlug('index')).toBe('');
        expect(pagePathFromSlug('grids/data-grid')).toBe('grids/data-grid');
        expect(pagePathFromSlug('grids/reindex')).toBe('grids/reindex');
    });

    it('never ends in a slash', () => {
        expect(pageUrl(`${EN}/`, 'grids/data-grid')).toBe(`${EN}/grids/data-grid`);
        expect(pageUrl(`${EN}/`, '')).toBe(EN);
    });
});

describe('pagesFromSitemap', () => {
    it('keeps the pages under the site and ignores the rest', () => {
        const xml = sitemap(EN, `${EN}/grids/data-grid`, `${JP}/grids/data-grid`, `${EN}-old/grids/data-grid`);
        expect(pagesFromSitemap(xml, EN)).toEqual(['', 'grids/data-grid']);
    });
});

describe('resolveLanguageAlternates', () => {
    const alternates = [{ hreflang: 'ja', site: JP }];

    it('reads the pages the other site has deployed', async () => {
        const fetchImpl = vi.fn(async () => new Response(sitemap(`${JP}/grids/data-grid`)));
        await expect(resolveLanguageAlternates(alternates, { fetchImpl })).resolves.toEqual([
            { hreflang: 'ja', site: JP, pages: ['grids/data-grid'] },
        ]);
        expect(fetchImpl).toHaveBeenCalledWith(`${JP}/sitemap.xml`, expect.anything());
    });

    it.each<[string, typeof fetch]>([
        ['an HTTP error', async () => new Response('', { status: 503 })],
        ['a sitemap without pages', async () => new Response(sitemap())],
        ['a network error', async () => { throw new Error('fetch failed'); }],
    ])('warns and goes on without links after %s', async (_name, fetchImpl) => {
        const warn = vi.fn();
        await expect(resolveLanguageAlternates(alternates, { fetchImpl, warn })).resolves.toEqual([]);
        expect(warn).toHaveBeenCalledOnce();
    });
});

describe('hreflangLinks', () => {
    const pagePath = 'grids/data-grid';

    it('writes the same three links from either language', () => {
        const expected = {
            en: `${EN}/${pagePath}`,
            ja: `${JP}/${pagePath}`,
            'x-default': `${EN}/${pagePath}`,
        };
        const fromEn = hreflangLinks({
            pagePath, selfHreflang: 'en', selfUrl: `${EN}/${pagePath}`,
            alternates: [{ hreflang: 'ja', site: JP, pages: [pagePath] }],
        });
        const fromJp = hreflangLinks({
            pagePath, selfHreflang: 'ja', selfUrl: `${JP}/${pagePath}`,
            alternates: [{ hreflang: 'en', site: EN, pages: [pagePath] }],
        });
        for (const links of [fromEn, fromJp]) {
            expect(Object.fromEntries(links.map(link => [link.hreflang, link.href]))).toEqual(expected);
        }
    });

    it('writes nothing for a page the other language does not have', () => {
        expect(hreflangLinks({
            pagePath, selfHreflang: 'en', selfUrl: `${EN}/${pagePath}`,
            alternates: [{ hreflang: 'ja', site: JP, pages: ['grids/tree-grid'] }],
        })).toEqual([]);
    });
});

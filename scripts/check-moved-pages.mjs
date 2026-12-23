#!/usr/bin/env node
/**
 * Checks that no published docs page disappears without a redirect.
 *
 * Every address in the live sitemaps must either exist in this checkout or have
 * a redirect rule whose target exists. Otherwise a reader, a search engine or an
 * AI assistant that follows the old address lands on an unrelated page.
 *
 * Run the generate scripts first: the check reads the same content roots the
 * sites are built from (see lib/angular-content-roots.mjs).
 *
 * The redirect rules are read from the web.config of each doc set. That file records
 * the redirect; it does not change the live site by itself. Ask the web team to add
 * the same redirect to the live site before the release.
 *
 * It also follows every old address that a rule names and checks that the topic at
 * the end exists, and warns when a rule sends readers away from a topic that exists.
 *
 * Usage:
 *   node scripts/check-moved-pages.mjs
 *   node scripts/check-moved-pages.mjs --platform=angular     (or react, wc, blazor)
 *
 * Exit code: 0 = all OK, 1 = a published page would be lost or a redirect target
 * does not exist. A sitemap that cannot be read is a warning, so an outage never
 * fails a pull request.
 */

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ANGULAR_AUTHORED_ROOT, ANGULAR_OVERLAY_ROOT, isUnservedAngularFile } from './lib/angular-content-roots.mjs';

const ANGULAR_CONFIG = 'docs/angular/public/web.config';
const XPLAT_CONFIG = 'docs/xplat/public/web.config';

const SITES = {
    angular: { path: 'products/ignite-ui-angular/angular/components', config: ANGULAR_CONFIG, roots: [ANGULAR_AUTHORED_ROOT, ANGULAR_OVERLAY_ROOT] },
    react:   { path: 'products/ignite-ui-react/react/components', config: XPLAT_CONFIG, roots: ['docs/xplat/generated/React'] },
    wc:      { path: 'products/ignite-ui-web-components/web-components/components', config: XPLAT_CONFIG, roots: ['docs/xplat/generated/WebComponents'] },
    blazor:  { path: 'products/ignite-ui-blazor/blazor/components', config: XPLAT_CONFIG, roots: ['docs/xplat/generated/Blazor'] },
};
/** A sitemap with fewer addresses than this is an error page or a broken build, not the real list. */
const MIN_PAGES = 50;
const HOSTS = { en: 'www.infragistics.com', jp: 'jp.infragistics.com' };

/** Pages removed on purpose, with nothing to redirect to. Add the reason next to each. */
const REMOVED_ON_PURPOSE = new Set([]);

const platformArg = process.argv.find(a => a.startsWith('--platform='))?.split('=')[1];
if (platformArg && !SITES[platformArg]) {
    console.error(`Unknown platform "${platformArg}". Use: ${Object.keys(SITES).join(', ')}`);
    process.exit(1);
}

/** Every slug the site publishes from `roots`, lower case, as Astro writes them. */
function builtSlugs(roots, lang) {
    const slugs = new Set();
    for (const root of roots) {
        const dir = join(root, lang, 'components');
        if (!existsSync(dir)) {
            console.error(`"${dir}" is not on disk. Run the generate scripts first.`);
            process.exit(1);
        }
        for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
            if (!entry.isFile() || !entry.name.endsWith('.mdx')) continue;
            const file = join(entry.parentPath, entry.name);
            if (isUnservedAngularFile(file)) continue;
            // The site build drops a topic without a title.
            if (!/^title:/m.test(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(file, 'utf8'))?.[1] ?? '')) continue;
            slugs.add(relative(dir, file).replace(/\\/g, '/').replace(/\.mdx$/, '').replace(/(^|\/)index$/, '').toLowerCase());
        }
    }
    return slugs;
}

const unescapeXml = text => text.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** The redirect rules of a web.config. Only conditions on the host name are supported; others are ignored. */
function readRedirects(file) {
    // Everything outside the comments.
    const xml = readFileSync(file, 'utf8').split('<!--').map((part, i) => (i ? part.slice(part.indexOf('-->') + 3) : part)).join('');
    return [...xml.matchAll(/<rule\s([^>]*)>([\s\S]*?)<\/rule>/g)]
        .filter(([, attrs, body]) => !/enabled="false"/.test(attrs) && /<action[^>]*type="Redirect"/.test(body))
        .map(([, attrs, body]) => ({
            name: unescapeXml(/name="([^"]*)"/.exec(attrs)[1]),
            match: new RegExp(unescapeXml(/<match[^>]*\surl="([^"]*)"/.exec(body)[1]), 'i'),
            target: unescapeXml(/<action[^>]*\surl="([^"]*)"/.exec(body)[1]),
            hosts: [...body.matchAll(/<add\s[^>]*input="\{HTTP_HOST\}"[^>]*>/g)].map(([tag]) => ({
                pattern: new RegExp(unescapeXml(/pattern="([^"]*)"/.exec(tag)[1]), 'i'),
                negate: /negate="true"/.test(tag),
            })),
        }));
}

/** Follows the redirect rules from `slug`; returns the last slug reached, or null when no rule matches. */
function follow(rules, host, path, slug) {
    let url = `${path}/${slug}`;
    let moved = false;
    for (let hop = 0; hop < 5; hop++) {
        const rule = rules.find(r => r.match.test(url) && r.hosts.every(h => h.pattern.test(host) !== h.negate));
        if (!rule) break;
        const groups = rule.match.exec(url);
        url = rule.target.replace(/\{R:(\d+)\}/g, (_, n) => groups[n] ?? '').replace(/^\//, '');
        moved = true;
    }
    return moved ? url.replace(`${path}/`, '').toLowerCase() : null;
}

/** The slugs a match pattern names, e.g. "^(.*components)/(icon|tabs)(\.html)?$" gives icon and tabs. Empty for an open pattern. */
function namedSlugs(match) {
    const expand = text => {
        const group = /\(([^()]*)\)/.exec(text);
        return group ? group[1].split('|').flatMap(word => expand(text.replace(group[0], () => word))) : [text];
    };
    const slugs = match.source
        .replace(/\\\//g, '/')
        .replace(/^\^\(\.\*(?:[^()]|\([^()]*\))*\)[/?]?/, '')
        .replace(/(\(\\\.html\)\?)?\$$/, '')
        .replace(/\(([^()]*)\)\?/g, '($1|)')
        .replace(/\\([.-])/g, '$1');
    return [...new Set(expand(slugs))].filter(slug => /^\w[\w./-]*$/.test(slug));
}

async function readSitemap(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const pages = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc.trim()).pathname);
    if (pages.length < MIN_PAGES) throw new Error(`only ${pages.length} addresses`);
    return pages;
}

let lost = 0;
let skipped = 0;
const jobs = Object.entries(SITES)
    .filter(([platform]) => !platformArg || platform === platformArg)
    .flatMap(([platform, site]) => Object.entries(HOSTS).map(([lang, host]) => ({ platform, site, lang, host })));

await Promise.all(jobs.map(async ({ platform, site, lang, host }) => {
    const label = `${platform} (${lang})`;
    const built = builtSlugs(site.roots, lang);
    const rules = readRedirects(site.config);
    const report = [];

    const hidden = [...built].filter(slug => slug && ![null, slug].includes(follow(rules, host, site.path, slug)));
    if (hidden.length) console.warn(`[warn] ${label}: these topics exist, but a redirect sends readers away from them: ${hidden.join(', ')}`);

    let named = 0;
    for (const slug of new Set(rules.flatMap(rule => namedSlugs(rule.match)))) {
        const target = follow(rules, host, site.path, slug);
        if (target === null) continue;
        named++;
        if (!built.has(target)) report.push(`  ${slug}  (redirects to ${target}, which does not exist)`);
    }

    let live;
    try {
        live = await readSitemap(`https://${host}/${site.path}/sitemap.xml`);
    } catch (error) {
        console.warn(`${process.env.GITHUB_ACTIONS ? '::warning::' : '[warn] '}${label}: the live sitemap could not be read (${error.message}), skipped.`);
        skipped++;
        live = [];
    }
    let redirected = 0;
    for (const pathname of live) {
        const slug = decodeURI(pathname).replace(`/${site.path}`, '').replace(/^\/|\/$|\.html$/g, '').toLowerCase();
        if (built.has(slug) || REMOVED_ON_PURPOSE.has(`${platform}/${slug}`)) continue;
        const target = follow(rules, host, site.path, slug);
        if (target !== null && built.has(target)) redirected++;
        else report.push(target === null ? `  ${slug}` : `  ${slug}  (redirects to ${target}, which does not exist)`);
    }
    lost += report.length;
    console.log([`${label}: ${live.length} published pages, ${redirected} redirected, ${named} old addresses followed, ${report.length} lost`, ...report].join('\n'));
}));

if (lost) {
    console.error(
        `\n${lost} published page(s) would be lost or redirected to a page that does not exist. Fix the redirect in\n` +
        `${ANGULAR_CONFIG} or ${XPLAT_CONFIG}, or list the page in REMOVED_ON_PURPOSE in\n` +
        'scripts/check-moved-pages.mjs with the reason. If your change did not touch the page, it was probably published\n' +
        'from master and is not in this branch yet: merge master into vnext.',
    );
    process.exitCode = 1; // not exit(): on Windows that can stop Node while fetch still closes its connections
} else console.log(skipped ? `\n${skipped} of ${jobs.length} sites could not be checked. No page is lost on the others.` : '\nEvery published page has a topic or a recorded redirect. The live site needs the same redirects before the release.');

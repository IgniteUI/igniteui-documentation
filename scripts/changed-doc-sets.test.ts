import { describe, expect, it } from 'vitest';
import { needsAngularAndXplat } from './changed-doc-sets.mjs';

describe('needsAngularAndXplat', () => {
    it.each([
        ['a jQuery topic', ['docs/jquery/src/content/en/iggrid-overview.mdx']],
        ['topics, pictures and navigation of both languages', [
            'docs/jquery/src/content/en/iggrid-overview.mdx',
            'docs/jquery/src/content/jp/iggrid-overview.mdx',
            'docs/jquery/src/content/jp/images/igGrid_01.png',
            'docs/jquery/src/content/en/toc.json',
        ]],
        ['the jQuery site configuration', ['docs/jquery/astro.config.ts', 'docs/jquery/src/pages/index.astro']],
        ['the jQuery API registry snapshots', [
            'src/data/api-link-index/jquery/staging-latest.json',
            'src/data/api-link-index/jquery/prod-latest.json',
        ]],
        ['the jQuery workflows', [
            '.github/workflows/ci-jquery.yml',
            '.github/workflows/sync-jp-docs-jquery.md',
            '.github/workflows/sync-jp-docs-jquery.lock.yml',
        ]],
        ['nothing', []],
    ])('skips the Angular and xplat builds for %s', (_, files) => {
        expect(needsAngularAndXplat(files)).toBe(false);
    });

    it.each([
        ['an xplat topic', ['docs/xplat/src/content/en/components/general-getting-started.mdx']],
        ['an Angular topic', ['docs/angular/src/content/en/components/avatar.mdx']],
        ['the shared site code', ['src/integration.ts']],
        ['a dependency', ['package-lock.json']],
        ['another platform\'s API registry', ['src/data/api-link-index/react/staging-latest.json']],
        ['the manifest of the API registries', ['src/data/api-link-index/manifest.json']],
        ['a workflow of the other doc sets', ['.github/workflows/ci.yml']],
        ['the Angular sync workflow', ['.github/workflows/sync-jp-docs-angular.md']],
        ['a path that only starts like the jQuery doc set', ['docs/jquery-old/readme.md']],
        ['a jQuery topic together with an xplat topic', [
            'docs/jquery/src/content/en/iggrid-overview.mdx',
            'docs/xplat/src/content/en/components/general-getting-started.mdx',
        ]],
    ])('builds Angular and xplat for %s', (_, files) => {
        expect(needsAngularAndXplat(files)).toBe(true);
    });
});

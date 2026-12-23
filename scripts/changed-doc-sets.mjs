#!/usr/bin/env node
/**
 * changed-doc-sets.mjs — does a change need the Angular and xplat doc sets built?
 *
 * The jQuery doc set (docs/jquery) shares no content with the others and has its own CI
 * (.github/workflows/ci-jquery.yml). A change that touches nothing but that doc set cannot break an
 * Angular or xplat build, so the workflows that build those skip their steps for it. Their jobs
 * still run and pass, because the branch ruleset requires their checks, and a required check that
 * never reports would block the pull request.
 *
 * Prints one line for `$GITHUB_OUTPUT`:
 *
 *   angular-xplat=true    something outside the jQuery doc set changed
 *   angular-xplat=false   only the jQuery doc set changed
 *
 * The change is HEAD against `BASE_SHA`, or against HEAD's first parent when `BASE_SHA` is empty:
 *
 *   - pull_request: HEAD is the merge commit, so its first parent is the base branch and the
 *     difference is what the pull request brings. The checkout needs `fetch-depth: 2`.
 *   - push: pass `github.event.before`, so that a push of several commits counts them all. The
 *     commit is fetched when the checkout does not hold it.
 *
 * When the change cannot be read, the answer is `true`: building too much is harmless, skipping a
 * build that was needed is not.
 *
 * The four cd-*.yml workflows ignore the same paths in their `paths-ignore` lists. Keep the two in
 * step when a path is added here.
 */
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/** What belongs to the jQuery doc set alone. */
export const JQUERY_ONLY = [
    // The doc set.
    /^docs\/jquery\//,
    // Its API registry snapshots. The manifest beside them lists every platform, so it is not here.
    /^src\/data\/api-link-index\/jquery\//,
    // Its own workflows.
    /^\.github\/workflows\/ci-jquery\.yml$/,
    /^\.github\/workflows\/sync-jp-docs-jquery\.(md|lock\.yml)$/,
];

/**
 * @param {string[]} files Paths of the changed files, relative to the repository root.
 * @returns {boolean} Whether any of them lies outside the jQuery doc set.
 */
export function needsAngularAndXplat(files) {
    return files.some(file => !JQUERY_ONLY.some(pattern => pattern.test(file)));
}

function git(...args) {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
}

function changedFiles(base) {
    try {
        git('cat-file', '-e', `${base}^{commit}`);
    } catch {
        // A push's previous head is not in a shallow checkout.
        git('fetch', '--no-tags', '--depth=1', 'origin', base);
    }
    return git('diff', '--name-only', base, 'HEAD').split('\n').filter(Boolean);
}

function main() {
    const base = process.env.BASE_SHA || 'HEAD^1';
    let needed = true;
    try {
        const files = changedFiles(base);
        needed = needsAngularAndXplat(files);
        console.error(`${files.length} changed file(s) against ${base}; Angular and xplat builds ${needed ? 'needed' : 'not needed: only the jQuery doc set changed'}.`);
    } catch (error) {
        console.error(`Could not read the change against ${base}, so everything is built: ${error.message.trim()}`);
    }
    console.log(`angular-xplat=${needed}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();

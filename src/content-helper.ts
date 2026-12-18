/**
 * content-helper.ts
 *
 * Exports `createDocsCollection` — a helper for consuming Astro projects to
 * wire up their own `src/content.config.ts` with a single call.
 *
 * ── Zero-config usage (recommended when using createDocsSite) ─────────────
 *
 *   // src/content.config.ts — entire file, nothing else needed
 *   import { collections } from 'docs-template/content';
 *   export { collections };
 *
 *   `createDocsSite({ source: { docsDir, overlayDirs } })` in astro.config.ts
 *   publishes the full root list, so the exported `collections` object picks
 *   it up with no extra configuration.
 *
 * ── Custom excludes / extra schema fields ────────────────────────────────
 *
 *   import { z } from 'astro:content';
 *   import { createDocsCollection } from 'docs-template/content';
 *
 *   // Leaving the source undefined keeps the roots createDocsSite published.
 *   export const collections = {
 *     docs: createDocsCollection(undefined, {
 *       exclude: ['internal/**', 'draft.md'],
 *       extendSchema: z.object({ myCustomField: z.string().optional() }),
 *     }),
 *   };
 *
 * ── Overlaying a generated tree on an authored one ────────────────────────
 *
 *   Pass several roots, highest precedence first. All roots share one slug
 *   namespace, and the first root to provide a slug wins — nothing is copied
 *   between the trees, so the authored tree stays free of build output:
 *
 *   export const collections = {
 *     docs: createDocsCollection([
 *       { dir: generatedDir, exclude: ['changelog/**'] },  // wins
 *       authoredDir,
 *     ]),
 *   };
 */

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { docRootsFromEnv, toRootList, type DocsContentRoot } from './lib/doc-roots.ts';

export type { DocsContentRoot, ResolvedDocRoot } from './lib/doc-roots.ts';

/** Sentinel value placed on entries that have no title so we can remove them after loading. */
const SKIP_TITLE = '\x00skip';

/** True for an entry with no usable title — a file that is not a page. */
function isUntitled(entry: unknown): boolean {
    const title = (entry as { data?: { title?: unknown } } | undefined)?.data?.title;
    return !title || title === SKIP_TITLE;
}

/**
 * Wraps a loader so that after it populates the store, any entry whose
 * title equals the SKIP_TITLE sentinel is silently removed.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function withTitleFilter(baseLoader: any): any {
    return {
        ...baseLoader,
        load: async (ctx: any) => {
            await baseLoader.load(ctx);
            for (const id of [...ctx.store.keys()]) {
                if (isUntitled(ctx.store.get(id))) ctx.store.delete(id);
            }
        },
    };
}

// ---------------------------------------------------------------------------
// Multi-root overlay support
// ---------------------------------------------------------------------------
//
// Astro's `glob()` loader owns the whole store: it snapshots `store.keys()` when
// it starts and deletes every id it did not touch by the time it finishes. Two
// glob loaders sharing one collection would therefore wipe each other's entries.
//
// `scopeStore` hands each root its own view of the store so that:
//   • `keys()`  lists only the entries that came from *that* root, so a root's
//     cleanup sweep can never delete another root's pages;
//   • `get()` only ever hands a root back its *own* entries, so a shadowed page
//     is silently skipped instead of overwriting the winner (and without
//     tripping Astro's duplicate-slug warning, which fires inside the loader
//     between its `get` and its `set`);
//   • `set()` is refused for ids a higher-precedence root has claimed, and for
//     a file with no title: `withTitleFilter` would remove that entry anyway,
//     so it must not take the slug from a lower root that can serve it;
//   • `set()` removes another root's entry for the id before writing. Astro's
//     store refuses a write whose digest equals the stored entry's, so without
//     this a byte-identical file taking a slug over would leave the previous
//     root's entry — and its file path — in place.
//
// Ownership is decided by the entry's own `filePath`, not just by what a root
// wrote during this pass: on a *warm* load the glob loader returns early — with
// no `set` — as soon as it sees an unchanged digest, so a root that wins every
// one of its slugs may never call `set` at all. `get()` therefore registers the
// claim itself, which is what keeps the winner from being overwritten by the
// next root on the second and every later build against a populated store.
//
// Roots are always ordered highest precedence first, so root 0 wins every
// collision — see `src/lib/doc-roots.ts` for the convention.
//
// ── Roots that changed since the store was filled ───────────────────────────
// Astro keeps the store between runs and clears it only when the Astro config
// or the content config *file* changes. The root list is in neither — it
// arrives through `DOCS_SOURCE_PATHS` — so a store filled for other roots
// (another language, a relocated overlay) can be handed to a load as-is. No
// scoped view owns an entry from a root that is no longer configured, so no
// root's sweep would ever delete it and the page would keep being served.
// `overlayLoader` therefore drops those entries before the roots load; a slug
// one of the current roots still provides is simply loaded again.
//
// ── Dev-server watching ──────────────────────────────────────────────────────
// Each glob loader registers its own `add`/`change`/`unlink` handlers on the
// shared file watcher, and each handler only reacts to paths under its own
// root. That is fine for adds and edits (the scoped store lets a higher root
// take a slug over, and keeps a lower one from stealing it) but not for
// deletes: when a *winning* file goes away, its root removes the entry, and
// nothing tells the shadowed root that its file is now the page — the route
// vanishes until the next full reload. `scopeWatcher` closes that gap by
// following every unlink under root N with a synthetic change for the same
// relative path in roots N+1…, so the first lower root that still has the file
// re-syncs it through its own loader (and the scoped store again makes sure
// only the highest of those wins).

/** Absolute path of the file an entry was loaded from, or `undefined`. */
function entrySourcePath(entry: unknown, configRoot: string): string | undefined {
    const filePath = (entry as { filePath?: string } | undefined)?.filePath;
    return filePath ? path.resolve(configRoot, filePath) : undefined;
}

interface ScopeStoreOptions {
    /** Absolute path of the root this view belongs to. */
    root: string;
    /** Index of this root in the precedence list (0 = highest). */
    rootIndex: number;
    /** True when this is the lowest-precedence root. */
    isLast: boolean;
    /** Astro's `config.root`, used to absolutize the relative `filePath` on entries. */
    configRoot: string;
    /** Shared across roots for one load pass: entry id → index of the root that claimed it. */
    claimed: Map<string, number>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function scopeStore(store: any, options: ScopeStoreOptions): any {
    const { root, rootIndex, isLast, configRoot, claimed } = options;
    const rootWithSep = root.endsWith(path.sep) ? root : root + path.sep;

    /**
     * Ownership of a stored entry, decided by the file it was loaded from:
     *   `'mine'`    — the file lives under this root;
     *   `'other'`   — it lives under a different root;
     *   `'orphan'`  — it has no file path (predates this loader, or came from
     *                 elsewhere). Only the last root claims orphans, so they are
     *                 still swept exactly once.
     */
    const ownership = (id: string): 'mine' | 'other' | 'orphan' => {
        const source = entrySourcePath(store.get(id), configRoot);
        if (!source) return 'orphan';
        return source.startsWith(rootWithSep) ? 'mine' : 'other';
    };

    /** True when `id` was loaded from this root — decided by the entry's own file path. */
    const ownsEntry = (id: string): boolean => {
        const owner = ownership(id);
        return owner === 'orphan' ? isLast : owner === 'mine';
    };

    /** True when any *other* root has taken this id during this load pass. */
    const takenByOther = (id: string): boolean => {
        const owner = claimed.get(id);
        return owner !== undefined && owner !== rootIndex;
    };

    /**
     * True when a root that outranks this one has taken the id. Writes are
     * blocked only by higher precedence, never by lower, so a root can still
     * take over a slug it should win — which is what happens when the dev
     * server's watcher adds a file that shadows an already-loaded page.
     */
    const takenByHigher = (id: string): boolean => {
        const owner = claimed.get(id);
        return owner !== undefined && owner < rootIndex;
    };

    const ownEntries = (): Array<[string, unknown]> =>
        [...store.entries()].filter(([id]: [string]) => ownsEntry(id));

    return {
        ...store,
        keys: () => [...store.keys()].filter(ownsEntry),
        entries: ownEntries,
        values: () => ownEntries().map(([, v]) => v),
        // Hiding another root's entry keeps the two files from being compared
        // against each other, which is what would otherwise emit a
        // duplicate-slug warning for a slug that is deliberately shadowed.
        // Reading one's own entry also claims the id — see the warm-load note
        // at the top of this section.
        get: (id: string) => {
            if (takenByOther(id)) return undefined;
            switch (ownership(id)) {
                case 'mine':
                    claimed.set(id, rootIndex);
                    return store.get(id);
                case 'other':
                    return undefined;
                default:
                    // No file path to go on (or no entry at all) — nothing to
                    // claim; hand back whatever the store has.
                    return store.get(id);
            }
        },
        set: (entry: { id: string }) => {
            if (takenByHigher(entry.id)) return false;
            // Not a page: store nothing, and give up whatever this root
            // already holds for the id so a lower root can serve the slug.
            if (isUntitled(entry)) {
                if (ownership(entry.id) === 'mine') store.delete(entry.id);
                if (claimed.get(entry.id) === rootIndex) claimed.delete(entry.id);
                return false;
            }
            // Taking the slug over: drop the other root's entry first, or an
            // equal digest would make the store keep it (see above).
            if (ownership(entry.id) === 'other') store.delete(entry.id);
            claimed.set(entry.id, rootIndex);
            return store.set(entry);
        },
        delete: (id: string) => {
            if (takenByOther(id)) return;
            claimed.delete(id);
            return store.delete(id);
        },
    };
}

type WatchHandler = (filePath: string) => unknown;

/** Source extensions the loaders serve; a deleted `.mdx` may be backed by a `.md`. */
const SOURCE_EXTENSIONS = ['.md', '.mdx'];

interface ScopeWatcherOptions {
    /** Index of the root this view belongs to (0 = highest precedence). */
    rootIndex: number;
    /** Per-root `change` handlers registered so far, shared across all views. */
    changeHandlers: WatchHandler[][];
    /** Called after a root's own `unlink` handler has run for `filePath`. */
    onUnlinked: (rootIndex: number, filePath: string) => Promise<void>;
}

/**
 * Wraps the dev server's file watcher for one root. Every call passes through
 * to the real watcher; the view only records the root's `change` handler (so
 * the overlay can re-sync a file on the root's behalf) and follows the root's
 * `unlink` handler with `onUnlinked`.
 *
 * Methods are bound to the real watcher rather than delegated through a
 * prototype so the watcher's internal state is never written onto the view.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function scopeWatcher(watcher: any, options: ScopeWatcherOptions): any {
    const { rootIndex, changeHandlers, onUnlinked } = options;

    return new Proxy(watcher, {
        get(target, prop, receiver) {
            if (prop === 'on') {
                return (event: string, handler: WatchHandler) => {
                    let registered = handler;
                    if (event === 'change') {
                        changeHandlers[rootIndex].push(handler);
                    } else if (event === 'unlink') {
                        registered = async (filePath: string) => {
                            await handler(filePath);
                            await onUnlinked(rootIndex, filePath);
                        };
                    }
                    target.on(event, registered);
                    return receiver;
                };
            }
            const value = Reflect.get(target, prop, target);
            return typeof value === 'function' ? value.bind(target) : value;
        },
    });
}

/**
 * Runs one glob loader per content root against a single collection.
 *
 * Roots are listed highest precedence first and loaded in that order, so the
 * first root to provide a slug is the one that wins.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function overlayLoader(loaders: Array<{ root: string; loader: any }>): any {
    if (loaders.length === 1) return loaders[0].loader;

    const rootsWithSep = loaders.map(({ root }) => (root.endsWith(path.sep) ? root : root + path.sep));

    return {
        name: 'docs-overlay-loader',
        load: async (ctx: any) => {
            // Entry `filePath`s are stored relative to Astro's project root,
            // which the config exposes as a file:// URL.
            const configRoot = ctx.config?.root ? fileURLToPath(ctx.config.root) : process.cwd();
            const claimed = new Map<string, number>();
            const changeHandlers: WatchHandler[][] = loaders.map(() => []);

            // Drop cached entries loaded from a root that is no longer
            // configured — see "Roots that changed" above. Entries without a
            // file path are left for the last root, which sweeps them itself.
            for (const id of [...ctx.store.keys()]) {
                const source = entrySourcePath(ctx.store.get(id), configRoot);
                if (source && !rootsWithSep.some(root => source.startsWith(root))) {
                    ctx.store.delete(id);
                }
            }

            /**
             * A file under root `rootIndex` was deleted. Re-sync the same
             * relative path from every lower-precedence root that still has it,
             * highest first — the scoped store lets the first of them claim the
             * slug and refuses the rest, so the page never disappears while a
             * shadowed copy exists. Paths outside the root (which the root's own
             * handler ignored too) and paths no lower root can serve are no-ops.
             */
            const onUnlinked = async (rootIndex: number, deletedPath: string): Promise<void> => {
                const abs = path.resolve(deletedPath);
                if (!abs.startsWith(rootsWithSep[rootIndex])) return;

                const relPath = abs.slice(rootsWithSep[rootIndex].length);
                const ext = path.extname(relPath);
                if (!SOURCE_EXTENSIONS.includes(ext)) return;
                const stem = relPath.slice(0, -ext.length);
                // Same extension first, so an overlay `.mdx` falls back to a base
                // `.mdx` before a base `.md` — matching `findFirstInRoots`.
                const candidates = [ext, ...SOURCE_EXTENSIONS.filter(e => e !== ext)].map(e => stem + e);

                for (let lower = rootIndex + 1; lower < loaders.length; lower++) {
                    for (const candidate of candidates) {
                        const file = path.join(loaders[lower].root, candidate);
                        if (!fs.existsSync(file)) continue;
                        // The root's own handler applies its glob (and excludes)
                        // before syncing, so an excluded copy is skipped here too.
                        for (const handler of changeHandlers[lower]) await handler(file);
                    }
                }
            };

            for (const [rootIndex, { root, loader }] of loaders.entries()) {
                await loader.load({
                    ...ctx,
                    store: scopeStore(ctx.store, {
                        root,
                        rootIndex,
                        isLast: rootIndex === loaders.length - 1,
                        configRoot,
                        claimed,
                    }),
                    watcher: ctx.watcher
                        ? scopeWatcher(ctx.watcher, { rootIndex, changeHandlers, onUnlinked })
                        : ctx.watcher,
                });
            }
        },
    };
}

/**
 * Base frontmatter schema for MDX/Markdown documentation files.
 * Wraps with a z.preprocess that injects a sentinel title for entries
 * missing one so the glob loader doesn't throw InvalidContentEntryDataError.
 */
function makeDocsSchema(extend?: z.ZodObject<z.ZodRawShape>) {
    const base = z.object({
        title: z.string(),
        description: z.string().optional().nullable(),
        // Kept for the page's meta description when a topic has no `description`.
        llms: z.object({ description: z.string().optional().nullable() }).optional().nullable(),
        keywords: z.string().optional().nullable(),
        draft: z.boolean().optional(),
        license: z.string().optional(),
    });

    const schema = extend ? base.merge(extend) : base;

    return z.preprocess(
        (data: unknown) => {
            if (typeof data === 'object' && data !== null) {
                const d = data as Record<string, unknown>;
                if (d['description'] === null) delete d['description'];
                if (!d['title']) return { ...d, title: SKIP_TITLE };
            }
            return data;
        },
        schema,
    );
}

interface CreateDocsCollectionOptions {
    /**
     * Glob patterns to exclude, applied to *every* root (relative to each root).
     * A leading `!` is added automatically when missing, so `'internal/**'` and
     * `'!internal/**'` are both accepted.
     */
    exclude?: string[];
    /**
     * Additional Zod object fields merged into the docs schema.
     * Useful for repo-specific frontmatter fields.
     */
    extendSchema?: z.ZodObject<z.ZodRawShape>;
}

/**
 * Creates an Astro content collection (`docs`) for a docs site, using a glob
 * loader against each source directory.
 *
 * @param sourceDir - Absolute path to the directory containing the source
 *   `.md`/`.mdx` files, or a list of such directories **ordered highest
 *   precedence first**: when the same slug exists in more than one root, the
 *   earliest root in the list provides the page and the rest are ignored.
 *   Defaults to the root list `createDocsSite` published (`DOCS_SOURCE_PATHS`,
 *   falling back to `DOCS_SOURCE_PATH`) if omitted.
 * @param options - Optional exclude patterns and schema extension.
 */
export function createDocsCollection(
    sourceDir?: DocsContentRoot | DocsContentRoot[],
    { exclude = [], extendSchema }: CreateDocsCollectionOptions = {},
) {
    const roots = sourceDir ? toRootList(sourceDir) : docRootsFromEnv();

    if (roots.length === 0) {
        throw new Error(
            '[docs-template] createDocsCollection: no source directory provided. ' +
            'Pass a path (or list of paths) as the first argument or set the DOCS_SOURCE_PATH env variable.'
        );
    }

    const toNegated = (patterns: string[]) => patterns.map(p => (p.startsWith('!') ? p : `!${p}`));

    const loaders = roots.map(({ dir, exclude: rootExclude }) => ({
        root: dir,
        loader: glob({
            base: pathToFileURL(dir.endsWith('/') ? dir : dir + '/'),
            pattern: [
                '*.{md,mdx}',
                '**/*.{md,mdx}',
                '!**/_*.{md,mdx}',
                '!**/toc.yml',
                '!**/*.json',
                '!readme.md',
                '!README.md',
                '!CHANGELOG.md',
                '!LICENSE.md',
                ...toNegated([...exclude, ...rootExclude]),
            ],
        }),
    }));

    return defineCollection({
        loader: withTitleFilter(overlayLoader(loaders)),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        schema: makeDocsSchema(extendSchema) as any,
    });
}

// ---------------------------------------------------------------------------
// Zero-config pre-built export
// ---------------------------------------------------------------------------

/**
 * Ready-to-use `collections` object for the common case where
 * `createDocsSite` is used in `astro.config.ts`.
 *
 * Usage — the entire `src/content.config.ts` in a consuming project:
 *
 *   import { collections } from 'docs-template/content';
 *   export { collections };
 */
export const collections = {
    docs: createDocsCollection(),
};

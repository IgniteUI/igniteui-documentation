# scripts

What is here builds, tests or validates the topics. It is what the build and CI run, plus the
snippet validators that are run by hand.

| script | what it does | run by |
|---|---|---|
| `generate.mjs` | builds a platform's topics from the shared `.mdx`, emitting every json-snippet | the build |
| `check-doc-scope.mjs` | every topic declares its population, the declaration holds up, and strict-xplat source uses canonical API terms in backticks instead of raw `ApiLink` calls | CI |
| `check-commercial-license.mjs` | every topic emitted for WinUI and Uno Platform has exactly `license: commercial` in its frontmatter | CI |
| `check-snippet-schema.mjs` | every snippet against the schema the descriptions declare | CI |
| `check-snippet-emission.mjs` | every fence emits on every platform, in both languages | CI |
| `snippet-runtime/run.mjs` | every fence loaded into chromium against the real renderer | CI |
| `check-localized-images.mjs` | localized images whose English originals changed or went away (see below) | CI, by hand |
| `check-snippet-exclusions.mjs` | no exclusion leaves a platform reading prose with no code | by hand |
| `check-snippet-casing.mjs` | a fence agrees with its sample about member casing | by hand |
| `check-snippet-code-channels.mjs` | a markup fence carries the code the markup could not say | by hand |
| `lib/`, `platform-blocks.mjs` | shared by the above |  |
| `snippet-emitter/` | the emitter, bundled from the published packages | CI builds it |
| `ci/` | what the workflows call directly |  |

See [JSON-SNIPPETS.md](../JSON-SNIPPETS.md) for what a json-snippet is and how to author one, and
[API-TERMS.md](../API-TERMS.md) for the `platformType` populations and how an API name in backticks
becomes the reader's own spelling.

## Localized images

A localized build (for example `LANG_CODE=jp`) resolves `@xplat-images/<path>` to
`src/assets/images-{lang}/<path>` when that file exists, and to the English image in
`src/assets/images/<path>` otherwise. So a language only needs copies of the images it localizes,
under the same relative path and file name.

Each `images-{lang}/` folder has a `sources.json` that records, for every localized image, the
SHA-256 of the English image it was made from. After adding, updating or removing a localized image,
update `sources.json` and commit it with the images:

```
npm run update:localized-images --prefix docs/xplat -- general/nuget-manage-packages.jpg
```

It records the images that are new to `sources.json` and drops the ones whose localized image is
gone, but keeps the hash of every other image, so an image whose English original changed stays
flagged until someone redoes it. Pass the path, relative to `images-{lang}/`, of each image you
redid to record its current English image. `-- --all` records every image again.

`npm run check:localized-images --prefix docs/xplat` lists the localized images that need a review:
the English image changed, the English image was removed or renamed, the image is not recorded in
`sources.json`, or `sources.json` records an image that is missing. Add `-- --lang=jp` to either
command to limit it to one language.

The `check-localized-images.yml` workflow runs the same check after a push to `vnext`.
It never blocks a pull request. When a language needs a review, it opens an issue titled
`Localized images need review ({lang})`, or updates the open one, and closes it once nothing needs
a review.

## Collapsing a topic into snippets

The tools that *do* the collapse — planning it, mirroring it into the Japanese copy, comparing what a
fence emits against the hand written blocks it replaces, and the one-shot migrations from the
docfx era — are not here. They are used once per component and never by the build, so they live with
the emitter they belong to:

```
dev-tools/XPlatform/Main/Tests/XSharpTesting/SnippetEmitterSpike/collapse-tools/
```

That folder's README says what each one is. `review-platform-pages.mjs` is the one to reach for when
judging a collapse: it generates a platform's pages from this branch and from whatever it is branched
from, resolves the `PlatformBlock`s on both sides so a reader of that platform is what is compared,
and diffs the result.

They read this checkout and several of them write it, so they find it beside `dev-tools` or take
`XPLAT_DOCS_ROOT`:

```sh
cd dev-tools/XPlatform/Main/Tests/XSharpTesting/SnippetEmitterSpike
XPLAT_DOCS_ROOT=/path/to/igniteui-docs-json node collapse-tools/plan-snippet-collapse.mjs --file=<topic>.mdx
```

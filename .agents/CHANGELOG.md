# igniteui doc-skill set · changelog

Version: v9 · 2026-11-26 · igniteui doc-skill set.

## v9 · 2026-11-26

Lets a Figma design of a topic override the fixed outline for **Usage**. The Data Grid redesign (IgniteUI/igniteui-documentation#1112) draws **Features** as its own section right after Usage, and its review asked for it there; under v8 the rule "these names are the only allowed H2s" put it under Usage, and A4 reported the design's layout as an error. Decision: docs team, 2026-11-26; no issue number.

Also lets the redesigned grid topics move to the xplat tree like any other topic, and adds a redirect step to every move. The grid redesigns (#1112, #1152 and the Row Editing PR) move the Data Grid overview, the three filtering topics and Row Editing; the Tabs and Rating moves had no redirect, and their old Angular URLs land on Getting Started. Decision: docs team, 2026-12-02; no issue number.

Also states that a design never removes a required part. The Hierarchical Grid redesign (IgniteUI/igniteui-documentation#1170) followed its design to the letter and left out the Anatomy DOM trees, Do/Don't, Properties, Accessibility, Dependencies, Related Components and FAQ, because the design doesn't draw them; nothing in the set said that a design's silence doesn't remove a part. Decision: docs team, 2026-12-07; no issue number.

### Changed

| Change | File(s) |
|---|---|
| Canonical section order: when the request or the topic's redesign issue links a Figma design, the design's structure for Usage wins, including a section it draws at the H2 level, in the design's position. The author is told which rule the design overrides. | `.agents/skills/igniteui-doc-topics/references/house-style.md` |
| Audit check A4 does not report a top-level section that the topic's Figma design draws there and names the overridden rule instead; create step 5 points to the exception. | `.agents/skills/igniteui-doc-topics/references/audit-rubric.md`, `.agents/skills/igniteui-doc-topics/references/create-workflow.md` |
| Two doc sets: the grid templates are no longer an exception that stays in the Angular tree. A grid template's move covers every grid page it generates, the generator takes a `grids/` page to Angular by its own xplat TOC entry, and the templates link a moved topic through `{ComponentXplatPath}` and a moved overview through `{ComponentOverviewPath}`. | `.agents/skills/igniteui-doc-topics/references/house-style.md` |
| A move redirects the old Angular URL in `docs/angular/public/web.config`, only once the old page is gone, so the Japanese site serves it until its sync; create step 2 lists the five steps. | `.agents/skills/igniteui-doc-topics/references/house-style.md`, `.agents/skills/igniteui-doc-topics/references/create-workflow.md` |
| Canonical section order: a design never removes a required part. A required section the design doesn't draw goes in its canonical slot; a required part of a section it draws goes where the file puts it, or right after the design's content when that would split it. The author is told which required parts the design doesn't draw. | `.agents/skills/igniteui-doc-topics/references/house-style.md` |
| Create step 5 lists the required parts a design leaves out before writing; audit check A1 states that a Figma design exempts no required section from A1 and no required part from A7, A8 or A9. | `.agents/skills/igniteui-doc-topics/references/create-workflow.md`, `.agents/skills/igniteui-doc-topics/references/audit-rubric.md` |
| Set bumped to v9. | `.agents/**` |

## v8 · 2026-11-20

Makes three parts of a component topic content-driven instead of mandatory: `### Prerequisites and Version Compatibility` under Getting Started, **Troubleshooting**, and **Known Limitations**. Under v7 the first and the last were required, so an author with nothing to say filled them: `inputs/radio.mdx` lists "the version used in the samples" per package, and `layouts/avatar.mdx` carries a Troubleshooting section whose only content is generic boundaries. The recent rewrites already follow the new rule — Tabs (IgniteUI/igniteui-documentation#935) ships without all three, Combo (#1017) without the first two — and v7's A1 reported that as an Error. Decision: docs team, 2026-11-20; no issue number.

### Changed

| Change | File(s) |
|---|---|
| Getting Started row: `### Prerequisites and Version Compatibility` is added only when the reader must know something before starting (a verified minimum version for a documented feature, a platform package that ships an older build, an extra package or peer dependency), never to restate the package name or the sample version. | `.agents/skills/igniteui-doc-topics/references/house-style.md` |
| Troubleshooting and Known Limitations rows: both conditional on verified, component-specific content; omitted when there is none. The rule is also stated once above the section table — a conditional section with nothing verified to say is omitted, never padded — and the naming-reconciliation row for Known Limitations no longer calls it required. | `.agents/skills/igniteui-doc-topics/references/house-style.md` |
| Create step 6e no longer lists the Prerequisites subsection and Known Limitations as required; it decides the three parts on evidence and forbids placeholder entries. | `.agents/skills/igniteui-doc-topics/references/create-workflow.md` |
| Audit check A1 drops the three parts from the required list and reports one only when its content exists on the page without a home. New A14 (Warning): a content-driven section that is present but padded. | `.agents/skills/igniteui-doc-topics/references/audit-rubric.md` |
| Set bumped to v8. | `.agents/**` |

### Changed — aligned with the topics rewritten since v7

The rewrites of Tabs (#935) and Combo (#1017, #1026) settled conventions the set still described the old way, so a topic written to v7 came out unlike the newest ones and an audit of the newest ones reported their conventions as findings. Each row below was checked against `layouts/tabs.mdx`, `inputs/combo/overview.mdx` and `igniteui-astro-components` 1.8.0. Same decision as above.

| Change | File(s) |
|---|---|
| **Do/Don't** is built from the shared `DoDont` component: one guidance paragraph, then one block per do/don't pair with both images, both alt texts and both slot sentences. The inline **When to use:** / **When not to use:** labels are retired, and the better-fit sibling moves to **Related Components**, which now must cover every entry of `relatedComponents`. The "When Not to Use trigger" paragraph becomes the "Do/Don't contract"; `DoDont` joins the MDX imports. Audit: A7 rewritten, C4 and D1 retargeted to Related Components; D1 still checks both directions and exempts only a sibling the section adds for one platform. C1 and the router's mode-bleed example send a "why" paragraph to a concept topic, no longer to Do/Don't. | `SKILL.md`, `house-style.md`, `create-workflow.md`, `audit-rubric.md`, `igniteui-topic-frontmatter/references/audit-rules.md` |
| **H1** is the bare component name (`# Tabs`), not `‹Component› Component`. B4 and the naming-reconciliation row follow; B4's open `‹VERIFY: layout H1/framework adjacency›` is untouched. | `house-style.md`, `audit-rubric.md` |
| **`title`** for an xplat component topic is `"{Platform} ‹Component› Component"`. v7 prescribed `"{ComponentTitle}"`, a token that exists only in the grid templates, where it resolves to the grid type; `{ComponentKeywords}` is grid-only too, and the frontmatter rules no longer list either as a general xplat token. The layout appends the site title, not the product name (`DocsLayout`: `title \| siteTitle`). | `house-style.md`, `create-workflow.md`, `igniteui-topic-frontmatter/references/audit-rules.md` |
| **Two doc sets** rewritten. Most Angular component topics still live in the Angular tree; a topic moves to the xplat tree when it is rewritten to the standard, carrying its Angular content in a `PlatformBlock`, and the build generates the Angular page from it. The move has four steps in the same change: delete the old Angular `.mdx`, repoint every link to it, update both `toc.json` files, run `npm run check-relative-links:ci`. A small fix to a topic not being rewritten stays in its Angular file, and an audit does not report a topic for still being in the Angular tree. `Angular` added to the `for` values, with the note that `Web` includes it. v7 described Angular as a permanently separate file per topic. | `house-style.md`, `create-workflow.md`, `audit-rubric.md` |
| **Styling** opens with an intro line and the variables and parts tables; subsections are `### Sass Theming`, `### CSS Variables`, `### Styling with Tailwind`, each styled-result sample in the subsection that produces it. v7 opened with a sample and named the subsection `### Tailwind`. F3 rewritten; C6 loses its "open with a Sample" clause. | `house-style.md`, `audit-rubric.md` |
| **`Sample`** table brought to the 1.8.0 component, whose README is now named as normative: `height` defaults to 150, not 400; `iframeOnly` and `hideCode` are deprecated for `chrome`; `fitContent` combines with `height` and `resizable`; `chrome`, `showThemePicker`, `noBackground` and `wc` added; the shapes component topics use are listed. Usage samples keep the code tabs and live-edit buttons, as in Tabs, Rating, Radio, Card and Chip; `chrome="demo"` is for a sample that only displays mocked states, as in the Combo topics, and is decided sample by sample. E5 reused: it flagged `fitContent` with `height`, which is valid, and now flags the deprecated props. | `house-style.md`, `create-workflow.md`, `audit-rubric.md` |
| **Anatomy** gets a sub-structure: lead sentence, `Anatomy` with `src` and `alt`, numbered legend, DOM tree per platform family. v7 required `name` and `description`, which are not props of the component and render nothing. A style override caps the image with `max-width: min(…px, 100%)`, never a bare pixel value, which overrides the component's `max-width: 100%` and overflows the frame on a narrow screen. A8 adds the legend, the two props and the bare pixel cap. `layouts/tabs.mdx`, named as the canonical example, drops the two props and takes the `min()` cap in the same change. | `house-style.md`, `create-workflow.md`, `audit-rubric.md`, `docs/xplat/src/content/en/components/layouts/tabs.mdx` |
| **Reference tables** — contradiction removed. v7 said both "generated, emit only the column headers and a build-injection note" and "curated by hand, no generator exists". Only the second is true, so the contract now says: rows are written by hand and each is verified against the typed source for every platform it is shown for; an empty shell is a finding. D5 reused for the empty shell (it flagged hand-written tables, i.e. every correct one); F5 tightened to per-platform verification. | `house-style.md`, `create-workflow.md`, `audit-rubric.md` |
| **Sample count** — the soft cap of 5 samples per page is removed: Tabs carries 8 per platform, Combo 10, Single Selection Combo 11, one for most Usage subsections. The rule is now that each sample shows something no other sample on the page does, counted per platform. The Live Demo is "exactly one `Sample` per platform", since the Angular and `igc` demos have different paths. A6 no longer flags a count and leaves near-duplicate samples to E2. | `house-style.md`, `create-workflow.md`, `audit-rubric.md` |
| **Accessibility — where the source is.** The source-first contract (in the set since v3) said to read the component source without saying where. Verification workflow step 4 now names the repositories and folders: `igniteui-webcomponents` `src/components/‹name›/` for Web Components and its React and Blazor wrappers, `igniteui-angular` `projects/igniteui-angular/‹entry-point›/src/` for Angular, the compiled copy in this repo's `node_modules`, and the caveat that a wrapper can bundle an older build. | `house-style.md`, `create-workflow.md` |
| **Accessibility — audited against the source.** New D14 (Error): a keyboard row, role, ARIA attribute or focus statement that disagrees with the component source, or is stated for the wrong platform. Audit workflow step 2 tells the auditor to re-derive both tables from source first. Before this, only the general D9 covered it. | `audit-rubric.md` |
| **Accessibility — compliance topic.** The lead sentence of `### Accessibility Compliance` links `interactivity/accessibility-compliance.mdx` instead of naming a conformance level, as the rewritten topics do; that topic is the product's statement of the standards it targets. Every rewrite since Checkbox (#521) also updated the component's row in that topic's Component Support index, which no rule asked for: new "Compliance index row" rule, create step 6f, and E8 (Warning) for a stale row. | `house-style.md`, `create-workflow.md`, `audit-rubric.md` |

### Fixed — contradictions found in a full re-read against the build

After the changes above the whole set was read again and checked against the build scripts, `docs/xplat/docConfig.json`, the Astro configs and `igniteui-astro-components` 1.8.0. Each row is a place where the set contradicted itself or the code.

| Fix | File(s) |
|---|---|
| **Tokens that do not exist.** The token list named `{PackageReact}` and `{PackageBlazor}`; `docConfig.json` defines neither, and an undefined token is published as literal text — `inputs/checkbox.mdx` ships "the **{PackageReact}** package" on the React site for that reason. The list now names `{PackageCommon}`, `{ForumsLink}` and `{GithubLink}` and points at `docConfig.json`; D7 flags an undefined token. | `house-style.md`, `audit-rubric.md` |
| **Invented sample path in the set's own example.** `<Sample src="/inputs/rating/basic" …>` matched no topic, against the zero-risk rule a few sections below it. Replaced with the Rating Live Demo sample as published. | `house-style.md` |
| **Empty table for the generator, second copy.** The zero-risk section still said "for a table, emit the fixed column headers and a single injection note", the rule the reference-table contract had just removed. | `house-style.md` |
| **"An existing topic" as a verified source** for an identifier, three paragraphs above "existing topic prose is never a source of truth". The first now defers to the Verification workflow. | `house-style.md` |
| **`ApiLink` target check.** "The only reliable check is an existing `ApiLink` with that type elsewhere" predates the registry; `npm run check-mdx-links:broken:‹platform›` is the check, as `xplat-docs-api-links` says. House-style and E6 now name it. | `house-style.md`, `audit-rubric.md` |
| **Rating exception** cited "the Angular Rating topic", a file deleted when Rating moved to the xplat tree; it now cites the Angular block of `inputs/rating.mdx`. "The Angular doc set is `igx`" reworded, since Angular content also lives in xplat blocks. | `house-style.md` |
| **Angular API docs** added to the fallback list in the Verification workflow and D9, which named React, Web Components and Blazor only although Angular rows are now written in the same tables. | `house-style.md`, `audit-rubric.md` |
| **Verification source wording.** The reference-table contract, rule 5, 6a, D5 and F5 said "verified against the typed source", while the Verification workflow puts the API docs first and the typed source second. They now say "through the Verification workflow". `ApiLink` on a row is required only where the member resolves in the registry (a Web Components DOM event such as `igcChange` stays as code). | `house-style.md`, `create-workflow.md`, `audit-rubric.md` |
| **Framework name inside a single-platform block** ("The Angular Tabs component…") is allowed; the token rule and D7 read as if it were a finding. | `house-style.md`, `audit-rubric.md` |
| **Live Demo and the lead-sentence rule.** Rule 2 and D3 required a lead sentence in every section while the Live Demo row said "sample-only". Decision: Live Demo is sample-only, with no lead sentence, as sixteen of the eighteen rewritten topics already are (only Combo Templates and Badge carry one). Rule 2 and D3 now state Live Demo as the one exception, and the Live Demo row drops "unless a one-sentence setup is truly needed". | `house-style.md`, `create-workflow.md`, `audit-rubric.md` |
| **Where images go.** The set said to import from `@xplat-images` without saying where the files live. They are added once under `docs/xplat/src/assets/images/`; `docs/angular/astro.config.ts` resolves the alias to that folder and lets a same-path file in the Angular tree override it, which is for localized screenshots. No copy is needed in the Angular tree. | `house-style.md`, `create-workflow.md` |
| **Smaller ones.** `relatedComponents`: "hard error" in house-style against D1's Warning, now "a finding (D1)". The `last_updated` bullet carried a stray title rule, moved to the `title` bullet. The concept-overview blueprint listed Troubleshooting as fixed, now optional like the component one. The Styling sample shape lost an unverified reason. Version notes that claimed "content unchanged" on files this version changed. The Diátaxis cheat-sheet's "reference is best auto-generated" now says that means the full API reference. | `house-style.md`, `create-workflow.md`, `diataxis-cheatsheet.md`, `igniteui-topic-frontmatter/references/audit-rules.md` |

### Not changed, by decision

Known Limitations keeps the word "platform-independent" although the newest topics scope limitations per platform; no blueprint was added for component sub-topics (Combo Features, Combo Templates); and `platformType` stays "required, no default" although generation temporarily treats a page without it as `web-only` (`docs/xplat/scripts/lib/api-terms.mjs`).

### Unchanged

Both skills' `description` fields, so the `.claude/` pointers need no regeneration; the order of the top-level sections of a component topic, and which of them are required apart from the three made content-driven above; where Known Limitations lives when it does exist (top level, or under Troubleshooting when it supports that guidance).

## v7 · 2026-10-22

Teaches the set that Blazor module registration is optional: a component loads its own module the first time it renders. Under v6 an author led a Blazor Getting Started with "register the X module", listed every other component's module, and F4 flagged the bare `AddIgniteUIBlazor()` call the topics repeat on purpose. Decision: IgniteUI/igniteui-documentation#946, which applies the pattern to the Blazor topics in the same change.

### Changed

| Change | File(s) |
|---|---|
| *Blazor module registration* bullet added to house-style, and the Getting Started row points to it: show the bare `builder.Services.AddIgniteUIBlazor()` call, then the component's own module as optional; no other components' modules; feature modules no component loads stay required. Traces to IgniteUI/igniteui-documentation#946, which applied the pattern to the Blazor topics; under the v6 rules an author led with "register the X module" and listed every other component's module. | `.agents/skills/igniteui-doc-topics/references/house-style.md` |
| Audit check F4 scoped (Blazor's bare `AddIgniteUIBlazor()` snippet is not boilerplate) and F9 (Warning) added: a Blazor Getting Started presenting a component module as required, or listing other components' modules. Same decision as the row above. | `.agents/skills/igniteui-doc-topics/references/audit-rubric.md` |
| Set bumped to v7. | `.agents/**` |

## v6 · 2026-10-20

Absorbs the xplat json-snippet work from IgniteUI/igniteui-documentation#497, which landed on
`vnext` while this branch was open. #497 brought a new skill, rewrote two existing ones, and took the
platform set from four to six. Everything below is about making that land inside the consolidated
structure rather than beside it.

### Changed

| Change | File(s) |
|---|---|
| New skill `xplat-docs-json-snippets` adopted from #497 and **kept in `.github/skills/`**. It is xplat build machinery that the JP sync workflows must see: those workflows process `docs/xplat/src/content/en/**`, which holds 56 topics containing json-snippets, and they discover skills only from the baked `GH_AW_SKILL_DIR`. #497's own changelog reaches the same conclusion. Moving it to `.agents/skills/` would have hidden it from its only automated consumer. | `.github/skills/xplat-docs-json-snippets/SKILL.md` |
| All three `.github/skills/` content skills brought onto the frontmatter contract, which #497 did not apply: `license: MIT` added and every `description` given the `WHEN TO USE:` / `WHEN NOT TO USE:` pair, each naming the sibling skill to use instead. #497's rewrites had replaced the descriptions wholesale, dropping the markers this PR added. | `.github/skills/xplat-docs-api-links/SKILL.md`, `.github/skills/xplat-docs-platform-block/SKILL.md`, `.github/skills/xplat-docs-json-snippets/SKILL.md` |
| `xplat-docs-platform-block` merged as a union rather than replaced. #497's version was 62 lines to this branch's 161 and had dropped the import statement, what must not be wrapped, `ComponentBlock` nesting, tag balance, full coverage and the common-mistakes table — the substance folded in from the deleted `AI-AGENT-PLATFORM-BLOCK.md`, which no longer exists here to fold again. #497's new API-term rules section and canonical-term examples were added on top. | `.github/skills/xplat-docs-platform-block/SKILL.md` |
| Six platforms, not four: `WinUI` and `Uno` are real entries in `src/platform.ts`. Platform counts, the case-sensitive name list and the casing row in the mistakes table updated, and the display labels distinguished from the keys (`Uno`, not `Uno Platform`). | `.github/skills/xplat-docs-platform-block/SKILL.md`, `.agents/README.md`, `AGENTS.md` |
| `igniteui-doc-topics` description takes #497's platform-list change (`WinUI`, `Uno`) while keeping this branch's contract-compliant rewrite; #497 had edited the pre-contract 1080-character text. Now 981 characters, markers intact. | `.agents/skills/igniteui-doc-topics/SKILL.md` |
| #497's house-style additions — the `apiTerms` contract, the `json-snippet` rule, the `platformType` populations, create step 4 and audit check D0 — merged cleanly onto the `.agents/` paths. Only the version lines conflicted. | `.agents/skills/igniteui-doc-topics/**`, `.agents/skills/igniteui-topic-frontmatter/**` |
| `docs/xplat/README.md` restored from #497. This branch had deleted it as an empty placeholder — it was 0 bytes — and #497 made it a real guide index, so the deletion no longer applied. Its rows for the two guides this PR deleted now point at the canonical skills instead of dead files. | `docs/xplat/README.md` |
| `.ai/skills/README.md` and `.github/AGENTS-README.md` stay deleted. #497 updated both; their substance — six platforms, the three populations, json-snippet as a third recurring task — is carried into `.agents/README.md` instead of leaving three indexes disagreeing. | `.agents/README.md` |
| Merge regression fixed: `xplat-docs-api-links` carried over #497's "Authoring and auditing tools" block, which runs `resolve-api-links.mjs` and `fix-api-link-attrs.mjs` — both deleted on this branch in v5, so the active authoring route pointed at commands that cannot run. Not restored: those tools rewrote prose into `<ApiLink>`, freezing one platform's spelling into a source file that serves six, which is the problem canonical backticked terms exist to solve. Replaced with the checks that do exist, plus a line saying no such tool exists and why. The stale row in `docs/xplat/scripts/README.md` went with it. Raised in PR #913 review. | `.github/skills/xplat-docs-api-links/SKILL.md`, `docs/xplat/scripts/README.md` |
| Off-by-one in the 500-line budget: a file ending in the normal trailing newline split into an extra empty element, so a file of exactly 500 lines counted as 501 and was rejected against a limit reported as 500. The terminator on the last line is no longer counted. Raised in PR #913 review. | `scripts/sync-agent-skills.mjs` |
| `xplat-docs-api-links` validation section completed for six platforms. The build line now reads `xplat:build:{angular,react,webcomponents,blazor,winui,uno}` — all six npm scripts exist. The broken-link list keeps its four npm shortcuts, since `check-mdx-links:broken:winui` and `:uno` do **not** exist, and gives the direct `--platform=winui` / `--platform=uno` form instead: the checker supports all six via `PLATFORM_MAP`, only the shortcuts are missing. Every command the skill names was executed to confirm it runs. Raised in PR #913 review. | `.github/skills/xplat-docs-api-links/SKILL.md` |
| The link-check npm scripts made symmetric across six platforms: `winui` and `uno` variants added to all five families (`check-api-links`, `check-api-links:report`, `check-mdx-links`, `check-mdx-links:report`, `check-mdx-links:broken`), each matching its `blazor` sibling with the report paths renamed. `check-api-links.mjs` also gained the four missing `FOLDER_LABELS` entries — without them a built `dist/winui` was skipped entirely by a run with no `--platform`. The skill now names the shortcuts instead of the raw script. All ten were executed, not just written. | `package.json`, `scripts/check-api-links.mjs`, `.github/skills/xplat-docs-api-links/SKILL.md` |
| `check-mdx-links.mjs` stopped lying about its own platforms. Its "Unknown platform" error listed `angular, react, wc, blazor` although `PLATFORM_MAP` has gained `winui` and `uno`, so the two new platforms looked unsupported when they work. The message is now derived from the map and cannot go stale again. | `scripts/check-mdx-links.mjs` |
| Set bumped to v6. | `.agents/**` |

## v5 · 2026-10-07

Reconciles the skill consolidation in this PR with the DocFX cleanup that landed separately in
IgniteUI/igniteui-documentation#917. Decision DOCFX-CLEANUP: retire obsolete migration tooling from
active agent guidance and keep current authoring rules in the canonical skills.

### Changed

| Change | File(s) |
|---|---|
| Retired the `docfx-sync` and `xplat-docs-api-map-sync` skills and removed their generated Claude pointers and index entries. Six canonical skills remain, including the new `skill-authoring` skill from #913. | `.github/skills/`, `.claude/skills/`, `.agents/README.md` |
| Removed the old sync guide, legacy apiMap converters, historical API recovery/React repair scripts, completed image converter, and xplat README placeholder. | `DOCFX-SYNC.md`, `docs/xplat/scripts/resolve-api-links.mjs`, `docs/xplat/scripts/fix-api-link-attrs.mjs`, `scripts/restore-apilinks.mjs`, `scripts/apply-react-platform-fixes.mjs`, `scripts/convert-img-tags.mjs`, `docs/xplat/README.md` |
| Removed the two older API guides after preserving verified package/Excel and member-ownership background in the current registry workflow reference. Discarded obsolete implementation paths, URL formulas, mandatory non-class `kind` rules, and unverified Dock Manager slot examples. | `docs/xplat/API-LINKS-README.md`, `docs/xplat/API-REFERENCES.md`, `API-LINK-WORKFLOW.md` |
| Removed competing authoring procedures from contributor guidance and the registry workflow. These files now link to the canonical skills; registry architecture, checker commands, generation prerequisites, and report interpretation remain documented. | `.github/CONTRIBUTING.md`, `API-LINK-WORKFLOW.md` |
| Replaced the deleted migration-guide link and retired-guide references. Updated review coverage for the retained registry workflow. | `README.md`, `.github/skills/xplat-docs-api-links/SKILL.md`, `.github/instructions/agent-skills.instructions.md` |
| Adapted the latest #913 guidance to the cleanup: removed retired skill routes from `AGENTS.md`, `skill-authoring`, and the ApiLink discovery description, and added `AGENTS.md` to review coverage. The new skill, validation contract, and dedicated CI workflow remain. | `AGENTS.md`, `.agents/skills/skill-authoring/SKILL.md`, `.github/skills/xplat-docs-api-links/SKILL.md`, `.github/instructions/agent-skills.instructions.md` |
| Bumped the set to v5. Topic/frontmatter authoring rule substance is unchanged; their version lines move with the set. | `.agents/**` |

### Retained

Current generators, validators, registry data, authoring skills, and JP translation workflows remain.
`convert-dvapi-links.mjs` and `convert-callouts.mjs` remain available for residual content repairs.
Generated reports, inherited nested workflows, and Korean locale configuration are separate
housekeeping decisions. Historical entries and open verification items below are preserved.

---

## v4 · 2026-10-06

Consolidates the repository's agent-facing instructions. No rule substance changed except where two
files contradicted each other; those are listed below. Resolves IgniteUI/igniteui-documentation#911.

### Changed

| Change | File(s) |
|---|---|
| Canonical skills moved from `.ai/skills/` to `.agents/skills/`, the path Codex scans and the one the Agent Skills ecosystem converged on. `README.md` and `CHANGELOG.md` move to `.agents/`. | `.agents/**` |
| `.codex/skills/` deleted. Codex discovers `.agents/skills/` natively, so the adapter was never loaded; it was also absent from the v3 file map. | `.codex/` (removed) |
| `.claude/skills/` pointers are now generated by `scripts/sync-agent-skills.mjs` and cover all seven skills, not two. Claude Code discovers project skills only from `.claude/skills/`, so the tree stays. | `.claude/skills/**`, `scripts/sync-agent-skills.mjs` |
| `.github/AGENTS-README.md` folded into `.agents/README.md`, which is now the single index for every skill in the repo. Its "ApiLink rules in brief" section is dropped: it restated the pre-registry rules. | `.agents/README.md` |
| `.github/skills/` stays where it is. The gh-aw compiler bakes `GH_AW_SKILL_DIR: ".github/skills"` into every `*.lock.yml`, so moving those skills breaks the JP sync workflows. Documented in the README. | `.agents/README.md` |
| `docs/xplat/AI-AGENT-API-LINKS.md` and `AI-AGENT-PLATFORM-BLOCK.md` deleted. The first contradicted `xplat-docs-api-links` (it required `kind=` on every link and taught `prefixed={false}`, which no content file uses); the second's substance — import, ComponentBlock nesting, tag balance, coverage, common mistakes — folded into `xplat-docs-platform-block`. | `.github/skills/xplat-docs-platform-block/SKILL.md`, `docs/xplat/` |
| `API-LINKS-README.md` and `API-REFERENCES.md` reduced to human background: the `For AI Agents - Checklist`, the `prefixed`/`suffix` how-to sections and the pre-registry checklists are gone, the Rules and Props tables no longer mandate `prefixed={false}` or a routine `pkg`, and the skill is named as the authority. | `docs/xplat/` |
| `DOCFX-SYNC.md` no longer tells syncs to restore `prefixed={false}`/`suffix={false}` or claims the xplat skill requires `pkg=`, in the regression table, the Angular ApiLink rules table, the conversion examples and the key-props list. | `DOCFX-SYNC.md` |
| `CONTRIBUTING.md` keeps the build-enforced `llms.description` limits (40-300 EN, 20-300 JP, from `check-llms-metadata.mjs`) and links to `audit-rules.md` for the editorial rules instead of restating them. Its dead link to the deleted ApiLink guide now points at the skill. | `.github/CONTRIBUTING.md` |
| Two guardrails added: `npm run skills:check` in CI, and a path-specific Copilot code review instructions file. The check runs in its own workflow with no `paths` filter, because a filter listing the correct skill locations would skip the job for a skill added in the wrong one. | `.github/workflows/agent-skills.yml`, `.github/instructions/agent-skills.instructions.md` |
| New `skill-authoring` skill: where a skill belongs given the two canonical directories, the frontmatter contract, naming, the 500-line body budget, the one-rule-one-place rule, and pointer regeneration. Adapted from the equivalents in `igniteui-angular` and `igniteui-webcomponents`. | `.agents/skills/skill-authoring/SKILL.md` |
| All eight skills brought onto that contract: `license: MIT` added throughout (both siblings require it), and every `description` rewritten with the `WHEN TO USE:` / `WHEN NOT TO USE:` markers so the trigger surface names what the skill does *and* what to use instead. | all `SKILL.md` |
| Spec violation fixed: `igniteui-doc-topics` carried a 1080-character `description`, over the Agent Skills maximum of 1024, and the pointer copied it verbatim. Rewritten to 967, keeping its substance. | `.agents/skills/igniteui-doc-topics/SKILL.md` |
| `docfx-sync` frontmatter: the `name`/`description` it never had, so it can be discovered at all. | `.github/skills/docfx-sync/SKILL.md` |
| `skills:check` now enforces the whole contract, not just pointer sync: frontmatter present, `name` matching its directory and within the spec's 64-character kebab-case rules, `description` non-empty and within 1024 with both markers, `license` present, body within 500 lines, and no name claimed by two canonical directories. Nothing is written when validation fails. | `scripts/sync-agent-skills.mjs` |
| Two gaps in `skills:check` closed: the stray scan matched any descendant of a canonical root, so a `SKILL.md` nested inside an existing skill (for example under its `references/`) passed while `collectSkills` never saw it; and `user-invocable: true` was required by the authoring contract but never verified. Both are now enforced. | `scripts/sync-agent-skills.mjs` |
| Three more contract/check mismatches closed. `description` is now rejected for angle-bracket tags, which the contract barred and the check ignored; the rule is not in the Agent Skills spec but third-party validators carry it, and the rationale holds twice here because the description is injected into the system prompt *and* copied verbatim into a pointer. `license` is now required to be exactly `MIT` rather than merely present, so `license:` with no value no longer passes. The 500-line budget is restated as the whole file: the spec's limit is the file, the agent loads all of it, and frontmatter here already runs to 17-18 lines on two skills, so the check was right and the wording was wrong. | `scripts/sync-agent-skills.mjs`, `.agents/skills/skill-authoring/SKILL.md`, `.agents/README.md`, `.github/instructions/agent-skills.instructions.md` |
| Parser fix, no rule change: `splitFrontmatter` required a newline after the closing `---`, so a `SKILL.md` ending at that delimiter — frontmatter and no body, which is the spec's own minimal example — was reported as having no frontmatter at all. The closing delimiter may now end the file. The contract never required a trailing newline; only the parser did. | `scripts/sync-agent-skills.mjs` |
| `skills:sync` no longer deletes a developer's own local skills. `.claude/skills/` is both the generated pointer directory and where a developer's personal skills live; the reaper removed every directory there without a canonical skill of the same name, which for an untracked local skill meant unrecoverable loss. It now removes only directories carrying the generated marker, and leaves anything else untouched and unreported. Raised in PR #913 review. | `scripts/sync-agent-skills.mjs` |
| The stray scan no longer skips `reports/`. It is the one directory in the skip list with tracked files, so a `SKILL.md` committed there was never visited and passed the check, against a guard whose stated scope is the whole repository. The skip list is now documented as build output and vendored trees only — nothing tracked. Raised in PR #913 review. | `scripts/sync-agent-skills.mjs` |
| `AGENTS.md` no longer describes `docs/xplat/` as React, Web Components and Blazor only. It carries Angular content and Angular topics are generated from it, which is why `docs/angular/astro.config.ts` resolves `@xplat-images`; the platform table in `.agents/README.md` always listed all four. Raised in PR #913 review. | `AGENTS.md` |
| Root `AGENTS.md` added: the live cross-tool convention, which both sibling repos have and this one did not. Points at `.agents/README.md` as the skills index rather than restating it. Deliberately not an ACS `main.yaml`: that spec was archived in May 2026 with no successor. | `AGENTS.md` |

### Unchanged

All v3 rule substance, and all six open ‹VERIFY› items with their owners — they are documentation
policy calls for the docs team, not mechanical fixes, and resolving them is deliberately out of
scope here. See "Open verification items" below; the repo evidence for four of them is noted in
the pull request.

---

## v4 (vnext line) · 2026-08-31

Teaches the set two xplat contracts it did not know, both of which an author following v3 would get
wrong. No rule was removed or reworded; two were added and one bullet was scoped. Whole set bumped to
v4 per the uniform version-line convention.

**Numbering note.** This entry and `v4 · 2026-10-06` below were numbered v4 independently, on `vnext` and on the consolidation branch, before the two met. Neither was renumbered: rewriting a shipped version line is the drift the line exists to catch. The set continues from v6.

### Changed

| Change | File(s) |
|---|---|
| `apiTerms` added to the normative frontmatter contract: required for xplat, no default, `full` / `passthrough` / `none`, with what each does to a backticked name. A page written to v3's contract has no `apiTerms` and **does not build** — generation throws on a missing or unknown value. `docs/xplat/API-TERMS.md` named as normative. | igniteui-doc-topics/references/house-style.md |
| `json-snippet` added ahead of the inline-code-snippet bullet: an xplat DV topic states its component once as JSON and generation emits every platform's code from the product's description metadata, so hand written per-platform blocks are the exception now rather than the default. Discouraged rather than banned — a definition cannot carry a data shape, a namespace declaration or a package install, and a block is the right tool there. The existing bullet is scoped to the blocks a topic still authors by hand. `docs/xplat/JSON-SNIPPETS.md` named as normative. | igniteui-doc-topics/references/house-style.md |
| The populations of the xplat content tree written down, because both rules above are scoped to one of them, and each page now declares which it is in `platformType`. **xplat** owes full API term resolution and a `json-snippet`-first habit; **xplat-unmapped** is the same set where that cannot be applied yet (the Excel library, and the data grid's accessibility topic); **web-only** owes neither and is not to be reworked to match. Identity is not publication: a topic can be xplat and not reach the desktop platforms yet. `platformType` replaces `apiTerms` in the required-fields list, since the mode now follows from the population. | igniteui-doc-topics/references/house-style.md |
| house-style's version note corrected: it claimed "content unchanged from v2", which v4 makes false. | igniteui-doc-topics/references/house-style.md |
| Create step 4 now begins with `platformType` for an xplat topic, since it is required, has no default, and decides which standard the rest of the work is held to. | igniteui-doc-topics/references/create-workflow.md |
| Audit check D0 added (Blocker, xplat): no `platformType`, or one that does not match the topic. Names the two traps — identity is not publication, and a per-platform block or a non-`full` `apiTerms` is a finding on an xplat topic and fine on a web-only one. | igniteui-doc-topics/references/audit-rubric.md |
| Set-wide version line bumped to `v4 · 2026-08-31`, including the content-unchanged files. | all files |

### Unchanged

Both routers, both skills' `description` fields (so the `.claude/` and `.codex/` adapters still
byte-match and needed no edit), every audit check and severity, every blueprint and section table,
and the whole frontmatter skill.

### Where the substance lives

The working guides for these two contracts are repository skills rather than references in this set,
because they are xplat build machinery rather than house style: `.github/skills/xplat-docs-api-links`
(modes, `ApiLink` props, `pkg=` disambiguation, the build-time ambiguity trap) and
`.github/skills/xplat-docs-json-snippets` (fence attributes, channels, the five traps, the checks).
This set points at them; it does not restate them.

## v3 · 2026-08-14

Restructures both skills to the routing-hub + references architecture used by the
`IgniteUI/igniteui-angular` repo skills (SKILL.md = router with a Task → Reference table; all
evolving rules live in `references/`). **No rule content changed** — v2's rules were moved, not
edited; two stale cross-pointers were fixed in the move. Completes D2-03 stage 2 (physical
deduplication) and adds the set-level README. Whole set bumped to v3 (uniform version line,
including content-unchanged files, per the blog-creator convention).

### Changed

| Change | File(s) |
|---|---|
| igniteui-topic-frontmatter split: SKILL.md becomes a router (scope, audit-first mode, task table, hard boundaries); the field checks + severity ladder move to `references/audit-rules.md`; report shape + apply procedure move to `references/report-format.md`. `description` unchanged (adapter byte-match preserved). | igniteui-topic-frontmatter/* |
| igniteui-doc-topics slimmed: SKILL.md keeps identity, two modes, compass, composite principle, task table, grounding boundaries. Create steps 1–7 (6a–6f) + the category/index structure move to `references/create-workflow.md`; the 5 audit-workflow steps move into `audit-rubric.md`. `description` unchanged. | igniteui-doc-topics/SKILL.md, references/create-workflow.md, references/audit-rubric.md |
| Accessibility generation is source-first: derive DOM, roles, ARIA, focus/state behavior, and keyboard actions from component templates and typed source; use event handlers only for interaction evidence and require official sources for conformance claims. | igniteui-doc-topics/references/house-style.md, references/create-workflow.md |
| FAQ generation is component-specific and web-informed: derive question candidates from verified API/behavior and recurring public user questions, then verify answers against official source/API documentation and audit for generic or duplicated entries. The earlier fan-out list (licensing, version support, migration, accessibility, "is X right for") is merged into the house-style "FAQ question-generation contract" as the single question inventory; create-workflow points to it instead of restating it. | igniteui-doc-topics/references/house-style.md, references/create-workflow.md, references/audit-rubric.md |
| Dedup (D2-03 stage 2): the section→mode map is no longer restated in SKILL.md — it is the "Diátaxis mode" column of house-style's canonical section table; SKILL.md keeps only the one-section-one-mode rule and the concrete mode-bleed examples. The category blueprint now lives in house-style + create-workflow only. Stale pointers fixed (house-style intro pointed at a SKILL.md map that moved; body-support bullet pointed at "Create workflow step 4" which now lives in create-workflow.md). | igniteui-doc-topics/SKILL.md, references/house-style.md |
| Set-level README.md added: human-readable intent, file map, authority chain, and the five-step update procedure (edit references not routers; uniform version bump; adapter byte-match; changelog entry; resolve ‹VERIFY› by pre-committed outcome). | README.md |
| Set-wide version line: every file now carries `Version: v3 · 2026-08-14 · igniteui doc-skill set`, including content-unchanged house-style and diataxis-cheatsheet (the cheatsheet gains its first version line). | all files |

### Unchanged

All v2 rule substance (E1–E9 with D2 amendments, D2-01…11 fixes), all open ‹VERIFY› items and their
owners (see the v2 entry below), and both skill `description` fields.

---

## v2 · 2026-08-14

Applies the D5 frontmatter patch v1 (E1–E9) as ratified by D2 (D2 review v1.1, 2026-08-14, transfer
matrix v1 Option A) with D2's amendments, plus the D2 "do now" wave. Three wait-line items were
pulled forward (D2-08, D2-09, D2-11) because the marginal cost inside a full edit pass was zero,
the same precedent as blog-creator v3. Finding IDs reference the D5 review (D5-22…31, patch edits
E1–E9) and the D2 review v1.1 (D2-01…12).

Files changed: `igniteui-topic-frontmatter/SKILL.md`, `igniteui-doc-topics/SKILL.md`,
`igniteui-doc-topics/references/house-style.md`, `igniteui-doc-topics/references/audit-rubric.md`,
both `.claude/skills/*/SKILL.md` adapters. `diataxis-cheatsheet.md` is unchanged (no findings).

### Applied

| Finding | Change | File(s) |
|---|---|---|
| E1 / D5-24 + D2 amendment | Title rule split per doc set: xplat keeps `{ComponentTitle}`; Angular target `"Angular <Component> Component"` within ~60 query-relevant chars, no hand-coded suffixes pending `‹VERIFY: Angular layout title suffix behavior›`, with pre-committed outcomes for both branches (`\| Ignite UI` standardized if the layout appends nothing). Blog banned-phrase set merged in. | frontmatter SKILL.md |
| E2 / D5-26 | Description bar raised: definition-first ("X is a … that …"), not imperative CTA; complete sentences; no ellipsis truncation. | frontmatter SKILL.md, house-style |
| E3 / D5-23 + D2 amendment | `llms.description` defines the component, not the page: subject noun names product + component, no pronouns, no list-dumps, no page-referential phrasing; quotability test at accept time. One-definition rule added: llms.description ≈ H1 lead ≈ llms-manifest entry (`‹VERIFY: manifest source field›`). | frontmatter SKILL.md, house-style |
| E4 / D5-22 | New required check: cross-field consistency (title / description / llms.description / keywords / H1 / lead sentence tell one story, same entities, same capability list). | frontmatter SKILL.md, house-style |
| E5 / D5-25 | New required check: entity terminology in metadata, bound to the shared terminology table. | frontmatter SKILL.md |
| E6 / D5-27 | New required check: body support for every metadata claim; frontmatter generated from the finished body. | frontmatter SKILL.md, house-style |
| E7 / D5-28 | `keywords` coherence made testable: every keyword (or token-resolved form) appears in the body. | frontmatter SKILL.md |
| E8 / D5-30 | `mentionedTypes` scoped: Angular occurrences tolerated, not required, pending `‹VERIFY: does the Angular pipeline consume mentionedTypes?›`. | frontmatter SKILL.md |
| E9 / D5-31 | Schema linkage named in Scope: frontmatter bars are schema bars; FAQPage (if emitted) sources visible FAQ content verbatim (`‹VERIFY: schema pipeline nodes/fields›`). | frontmatter SKILL.md |
| E-10 (D2 §2) | Title character budget in Severity: non-query terms pushing query terms past ~60-char truncation = Error; query-relevant portion >~60 = Warning. | frontmatter SKILL.md |
| D2-01 | Contradiction fixed: reconciliation table no longer maps "Known Limitations" to Troubleshooting; drifted variants map to the required **Known Limitations** section, with the conditional Troubleshooting placement noted. | house-style |
| D2-02 | Create step 4 rewritten "Write frontmatter first" → "Scaffold frontmatter": convention-fixed fields before the body; description / llms.description / keywords / mentionedTypes / relatedComponents generated from the finished body, then the frontmatter skill's cross-field and body-support checks run. Resolves the companion-skill contradiction with E6 / matrix row 11. | doc-topics SKILL.md |
| D2-03 stage 1 | Single-sourcing declared: house-style "File format & frontmatter" is the normative field contract; both SKILL.mds reference it. Version lines added to all changed files; adapter `description` byte-match rule stated in both adapters and both canonicals. Shared field bars synced so no copy contradicts another. | all changed files |
| D2-04 / matrix row 5 | FAQ answer shape bound: 2–4 self-contained sentences quotable without the question; fan-out question patterns (licensing, version support, migration, accessibility, "is X right for") added as authoring guidance. Rubric A11 extended. | house-style, audit-rubric |
| D2-05 / matrix row 1 | Section leads name the component (and platform token): write-for-both rule 2 and rubric D3 extended. | house-style, audit-rubric |
| D2-06 / matrix row 10 | Quotability test given a check ID: new D13 (H1 lead, section leads, FAQ answers, llms.description). | audit-rubric |
| D2-07 / matrix row 8 | New E7: descriptive, entity-bearing anchor text on prose links; "click here"/bare URLs flagged. | audit-rubric |
| D2-08 / matrix row 7 (pulled forward) | New house-style section "Entity terminology (canonical names)", a governed copy of the blog terminology table with provenance line "source: blog-creator product-context v4 · 2026-08-14". New rubric B6 for body-side entity drift. | house-style, audit-rubric |
| D2-09 (pulled forward) | Table of contents added to house-style (>300-line reference, loaded on every create/audit). | house-style |
| D2-10 | Routing boundary sentences added to both skill descriptions (frontmatter-only work → frontmatter skill; body/structure work → doc-topics skill). Adapters updated to byte-match. | both SKILL.mds, both adapters |
| D2-11 (pulled forward) | Create step 6 split into passes 6a–6e; no rule content changed. | doc-topics SKILL.md |
| Matrix row 4 (pre-commitment) | Rubric B4 carries the pending `‹VERIFY: layout H1/framework adjacency›` with both pre-committed outcomes, so the answer resolves the rule mechanically. | audit-rubric |

### Deliberately not applied

- **D2-03 stage 2** (physical deduplication of the field contract out of the frontmatter skill's
  audit rules): batched with the next structural SKILL.md edit; stage 1's authority declaration and
  synced wording carry the interim.
- **D2-12** (verification-URL single-sourcing against RESOURCE-LIST): requires the RESOURCE-LIST
  canonical-variant decision, which has no owner yet.
- **Canonical-link policy enforcement** (D5-29): the skill still refuses to invent canonicals; the
  enforcement text lands only after the policy's two `‹VERIFY›` items are answered (D2 review §5).
- **Em-dash advisory** (matrix row 18): docs team's call; existing file style kept.
- **Matrix rows 4 / E1 branch resolution**: `‹VERIFY›` placeholders ship in the files, as the
  convention intends; the pre-committed outcomes are written next to them.

### Open verification items (owners)

1. `‹VERIFY: Angular layout title suffix behavior›` — docs team. Resolves E1's branch and the
   Severity rule's application to Angular titles.
2. `‹VERIFY: layout H1/framework adjacency, both doc sets›` — docs team. Resolves B4's direction.
3. `‹VERIFY: schema pipeline — node types, source fields, FAQPage presence›` — docs team.
4. `‹VERIFY: does the Angular pipeline consume mentionedTypes?›` — docs team.
5. `‹VERIFY: llms-manifest source field›` — docs team. Resolves the one-definition rule's third leg.
6. `‹VERIFY: what the layout emits when _canonicalLink is absent›` — docs team; if the answer is
   "nothing", it preempts every queue (D2 review §5.1).
7. Canonical-link policy pattern — D2 (draft exists in D2 review §5), docs team implements.

### Deploy

1. Replace the four `.ai` files and two `.claude` adapters in one commit; `git diff` is the review
   surface.
2. The adapter `description` fields must remain byte-identical to their canonicals — check on every
   future edit (version lines are the interim control until a CI check exists).
3. Next steps per the D2 cut line: D5 step 2 diffs are superseded by this apply; skill-creator eval
   loop (pre-patch snapshots exist in git history) after this wave merges.

#!/usr/bin/env node
// Finds localized images in src/assets/images-{lang}/ whose English originals changed since
// images-{lang}/sources.json recorded them. Usage and options are in scripts/README.md.

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = path.join(ROOT, 'src', 'assets');
const EN_IMAGES = path.join(ASSETS, 'images');
const MANIFEST = 'sources.json';
const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.avif', '.jfif']);

const arg = (name) => process.argv.find(a => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const UPDATE = process.argv.includes('--update');
const REPORT_DIR = arg('report-dir');
const ONLY_LANG = arg('lang');

const toPosix = (p) => p.split(path.sep).join('/');
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

/** Image paths under dir, relative and in posix form, sorted. */
function listImages(dir, base = dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) return listImages(full, base);
        return IMAGE_EXT.has(path.extname(entry.name).toLowerCase()) ? [toPosix(path.relative(base, full))] : [];
    }).sort();
}

function readManifest(file) {
    return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
}

const langs = fs.readdirSync(ASSETS, { withFileTypes: true })
    .filter(e => e.isDirectory() && e.name.startsWith('images-'))
    .map(e => e.name.slice('images-'.length))
    .filter(lang => !ONLY_LANG || lang === ONLY_LANG)
    .sort();

let failed = false;

for (const lang of langs) {
    const dir = path.join(ASSETS, `images-${lang}`);
    const manifestFile = path.join(dir, MANIFEST);
    const manifest = readManifest(manifestFile);
    const images = listImages(dir);

    if (UPDATE) {
        const next = {};
        for (const rel of images) {
            const en = path.join(EN_IMAGES, rel);
            if (!fs.existsSync(en)) {
                console.error(`[${lang}] ${rel} has no English image at src/assets/images/${rel}; not recorded.`);
                failed = true;
                continue;
            }
            next[rel] = sha256(en);
        }
        fs.writeFileSync(manifestFile, JSON.stringify(next, null, 2) + '\n');
        console.log(`[${lang}] recorded ${Object.keys(next).length} image(s) in images-${lang}/${MANIFEST}`);
        continue;
    }

    const changed = [];
    const removed = [];
    const untracked = [];
    for (const rel of images) {
        const en = path.join(EN_IMAGES, rel);
        if (!fs.existsSync(en)) removed.push(rel);
        else if (!(rel in manifest)) untracked.push(rel);
        else if (manifest[rel] !== sha256(en)) changed.push(rel);
    }
    const orphaned = Object.keys(manifest).filter(rel => !images.includes(rel)).sort();

    const count = changed.length + removed.length + untracked.length + orphaned.length;
    if (count === 0) {
        console.log(`[${lang}] ${images.length} localized image(s), all up to date.`);
        continue;
    }

    failed = true;
    const sections = [
        ['The English image has changed', changed],
        ['The English image was removed or renamed', removed],
        ['Not recorded in sources.json', untracked],
        ['Recorded in sources.json, but the localized image is missing', orphaned],
    ].filter(([, list]) => list.length);

    for (const [heading, list] of sections) {
        console.log(`[${lang}] ${heading}`);
        for (const rel of list) console.log(`  ${rel}`);
    }

    if (REPORT_DIR) {
        fs.mkdirSync(REPORT_DIR, { recursive: true });
        fs.writeFileSync(path.join(REPORT_DIR, `${lang}.md`), renderReport(lang, sections));
    }
}

process.exitCode = failed && !REPORT_DIR ? 1 : 0;

function renderReport(lang, sections) {
    const ref = process.env.GITHUB_REF_NAME;
    const sha = process.env.GITHUB_SHA;
    const lines = [
        `Some localized images in \`docs/xplat/src/assets/images-${lang}/\` may no longer match their English originals in \`docs/xplat/src/assets/images/\`.`,
        '',
    ];
    if (ref && sha) lines.push(`Checked on \`${ref}\` at ${sha}.`, '');
    for (const [heading, list] of sections) {
        lines.push(`### ${heading}`, '', ...list.map(rel => `- \`${rel}\``), '');
    }
    lines.push(
        '### How to resolve',
        '',
        `1. Update, rename or remove the localized images in \`docs/xplat/src/assets/images-${lang}/\` to match the English images.`,
        `2. Run \`npm run update:localized-images --prefix docs/xplat\` to record the current English images in \`sources.json\`.`,
        '3. Commit both and open a pull request. This issue is closed automatically once the change is merged.',
        '',
    );
    return lines.join('\n');
}

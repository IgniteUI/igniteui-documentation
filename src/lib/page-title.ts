/** Company names that topics carry at the end of their title, in English and Japanese. */
const COMPANY_NAMES = ['Infragistics', 'インフラジスティックス'];

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Returns a topic's title without the site and company names it repeats.
 *
 * DocsLayout ends every `<title>` with `| {siteTitle}`. Many topics also write the names by hand, so
 * the page title reads "Getting Started | Ignite UI for React | Infragistics | Ignite UI for React".
 * Only a whole part between `|` or `-` separators is removed, and never the first one.
 */
export function stripSiteNames(title: string, siteTitle: string): string {
    const names = [`${siteTitle} by Infragistics`, siteTitle, 'Ignite UI', ...COMPANY_NAMES]
        .map(escapeRegExp)
        .join('|');
    // A `|` needs no spaces around it; a dash needs one after it, so hyphenated words stay whole.
    const separator = '\\s*(?:\\||[-–—]\\s)\\s*';
    const repeatedPart = new RegExp(`${separator}(?:${names})(?=${separator}|\\s*$)`, 'gi');
    return title.replace(repeatedPart, '').trim();
}

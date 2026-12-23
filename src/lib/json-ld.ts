/**
 * Serializes a JSON-LD value for a `<script type="application/ld+json">` element.
 *
 * Browsers and crawlers do not decode HTML entities inside a script, so an entity would become part
 * of the text. Only `<` is escaped, as `\u003c`: JSON reads it back as `<`, and no value can close
 * the script or open a comment.
 */
export function serializeJsonLd(value: unknown): string {
    return JSON.stringify(value).replace(/</g, '\\u003c');
}

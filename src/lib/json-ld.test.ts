import { describe, expect, it } from 'vitest';
import { serializeJsonLd } from './json-ld.ts';

describe('serializeJsonLd', () => {
    it('keeps the text as it was written', () => {
        const value = { name: 'Grids & Lists', headline: 'Infragistics\' "Blazor" <Grid>' };
        const json = serializeJsonLd(value);
        expect(JSON.parse(json)).toEqual(value);
        expect(json).toContain('Grids & Lists');
        expect(json).not.toMatch(/&(amp|apos|quot|lt|gt);/);
    });

    it('leaves no way to close the script or open a comment', () => {
        const value = { name: '</script><script>alert(1)</script><!--' };
        const json = serializeJsonLd(value);
        expect(json).not.toContain('<');
        expect(JSON.parse(json)).toEqual(value);
    });
});

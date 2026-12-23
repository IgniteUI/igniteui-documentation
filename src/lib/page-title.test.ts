import { describe, expect, it } from 'vitest';
import { stripSiteNames } from './page-title.ts';

const SITE = 'Ignite UI for React';

describe('stripSiteNames', () => {
    it.each([
        ['Getting Started | Ignite UI for React | Infragistics', 'Getting Started'],
        ['React Area Chart | Data Visualization | Infragistics', 'React Area Chart | Data Visualization'],
        ['Accordion - Ignite UI for React', 'Accordion'],
        ['Theming | Ignite UI For React', 'Theming'],
        ['React Tabs | Ignite UI for React by Infragistics', 'React Tabs'],
        ['React マップ | データ可視化ツール | インフラジスティックス', 'React マップ | データ可視化ツール'],
        ['React Toast | Ignite UI for React | MIT license', 'React Toast | MIT license'],
        ['React Excel Library| Using Workbooks| Infragistics', 'React Excel Library| Using Workbooks'],
        ['React Grid Aggregation- Ignite UI for React', 'React Grid Aggregation'],
    ])('removes the names the layout adds: %s', (title, expected) => {
        expect(stripSiteNames(title, SITE)).toBe(expected);
    });

    it.each([
        'React Data Grid',
        'Ignite UI for React',
        'Infragistics | React Data Grid',
        'What is Ignite UI for React - an overview',
        'React Grid Lite | Ignite UI Grid Lite',
        'Getting Started | Ignite UI for Angular',
        'Drag-and-drop',
        'Non-Infragistics grids',
    ])('leaves the title alone: %s', title => {
        expect(stripSiteNames(title, SITE)).toBe(title);
    });
});

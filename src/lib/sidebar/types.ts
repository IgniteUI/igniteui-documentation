/**
 * Sidebar data types — re-exported from `igniteui-astro-components` so the
 * producer (this repo's `buildSidebarFromToc`) and consumer (the package's
 * `DocsSidebar` renderer) always agree on the shape.
 *
 * Do not duplicate these types locally; keep this file as a thin re-export.
 */

export { SIDEBAR_BADGE_VARIANTS } from 'igniteui-astro-components/lib/sidebar/types';
export type {
  SidebarEntry,
  SidebarGroup,
  SidebarLink,
  SidebarBadge,
  SidebarBadgeVariant,
} from 'igniteui-astro-components/lib/sidebar/types';

declare module 'igniteui-astro-components/lib/sidebar/types' {
  interface SidebarGroup {
    /** Slug of the page the group's toc entry links to, which the sidebar lists as its Overview. The renderer ignores it. */
    overviewSlug?: string;
  }
}

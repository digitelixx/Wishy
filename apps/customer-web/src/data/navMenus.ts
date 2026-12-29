import {
  CATALOG_SECTIONS,
  getSectionMegaColumns,
  type CatalogSectionId,
} from '@greeting-platform/shared';

export interface MegaMenuGroup {
  title: string;
  slug: string;
  url: string;
  isSolemn: boolean;
  items: string[];
  links: Array<{ name: string; slug: string; url: string; isSolemn: boolean }>;
  twoColumn?: boolean;
}

function mapSectionColumns(sectionId: CatalogSectionId): MegaMenuGroup[][] {
  return getSectionMegaColumns(sectionId).map((col) =>
    col.map((grp) => ({
      title: grp.name,
      slug: grp.slug,
      url: grp.url,
      isSolemn: grp.isSolemn,
      items: grp.categories.map((c) => c.name),
      links: grp.categories.map((c) => ({
        name: c.name,
        slug: c.slug,
        url: c.url,
        isSolemn: c.isSolemn,
      })),
    }))
  );
}

export const INVITATIONS_COLUMNS: MegaMenuGroup[][] = mapSectionColumns('invitations');
export const GREETINGS_COLUMNS: MegaMenuGroup[][] = mapSectionColumns('greetings');
export const WISHES_COLUMNS: MegaMenuGroup[][] = mapSectionColumns('wishes');
export const BUSINESS_COLUMNS: MegaMenuGroup[][] = mapSectionColumns('business');

// Backward-compatible exports used by existing homepage sections & superCategoryCatalog
export const EVENT_INVITATIONS_COLUMNS: MegaMenuGroup[][] = INVITATIONS_COLUMNS;
export const FESTIVAL_GREETINGS_COLUMNS: MegaMenuGroup[][] = GREETINGS_COLUMNS;

export const MEGA_MENU_SECTIONS = CATALOG_SECTIONS;

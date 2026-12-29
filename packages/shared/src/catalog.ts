export type CatalogSectionId = 'invitations' | 'greetings' | 'wishes' | 'business';

export interface CatalogCategory {
  name: string;
  slug: string;
  section: CatalogSectionId;
  groupSlug: string;
  groupName: string;
  column: number;
  sortOrder: number;
  url: string;
  isSolemn: boolean;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
}

export interface CatalogGroup {
  name: string;
  slug: string;
  section: CatalogSectionId;
  column: number;
  sortOrder: number;
  url: string;
  isSolemn: boolean;
  seoTitle: string;
  seoDescription: string;
  categories: CatalogCategory[];
}

export interface CatalogSection {
  id: CatalogSectionId;
  label: string;
  slug: CatalogSectionId;
  url: string;
  columnsCount: number;
  seoTitle: string;
  seoDescription: string;
  groups: CatalogGroup[];
}

export function slugifyCatalog(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const SOLEMN_GROUP_SLUGS = new Set(['memorial']);
const SOLEMN_CATEGORY_SLUGS = new Set([
  'prayer-meet',
  'besna-uthamna',
  'tehravi',
  'shraddha-death-anniversary',
  'condolence-message',
  'obituary-shok-sandesh',
  'muharram',
  'good-friday',
  'guru-teg-bahadur-martyrdom-day',
]);

interface RawGroupDef {
  name: string;
  column: number; // 0-indexed column matching exact visual mega-menu layout
  slug?: string;
  items: string[];
}

interface RawSectionDef {
  id: CatalogSectionId;
  label: string;
  columnsCount: number;
  seoTitle: string;
  seoDescription: string;
  groups: RawGroupDef[];
}

const RAW_SECTIONS: RawSectionDef[] = [
  {
    id: 'invitations',
    label: 'Invitations',
    columnsCount: 5,
    seoTitle: 'Invitation Card Templates | Wishy Greetings',
    seoDescription:
      'Browse and customize digital invitation cards for weddings, birthdays, anniversaries, baby ceremonies, pujas, parties, business events, and memorial gatherings.',
    groups: [
      // Column 1
      {
        name: 'Pre-Wedding',
        column: 0,
        items: [
          'Save the Date',
          'Roka',
          'Engagement',
          'Haldi',
          'Mehendi',
          'Sangeet',
          'Cocktail Party',
          'Bachelor/Bachelorette',
        ],
      },
      {
        name: 'Wedding',
        column: 0,
        items: [
          'Wedding Ceremony',
          'Nikah',
          'Anand Karaj',
          'Christian Wedding',
          'Reception',
          'Walima',
        ],
      },
      // Column 2
      {
        name: 'Birthday',
        column: 1,
        items: [
          '1st Birthday',
          'Kids',
          'Sweet 16',
          'Adult Milestones',
          '50th & 60th',
          'Surprise Party',
        ],
      },
      {
        name: 'Anniversary',
        column: 1,
        items: ['1st Anniversary', 'Silver Jubilee', 'Golden Jubilee'],
      },
      // Column 3
      {
        name: 'Baby & Kids',
        column: 2,
        items: [
          'Pregnancy Announcement',
          'Baby Shower/Godh Bharai',
          'Birth Announcement',
          'Namkaran',
          'Cradle Ceremony',
          'Annaprashan',
          'Mundan',
          'Aqiqah',
          'Baptism/Christening',
        ],
      },
      // Column 4
      {
        name: 'Puja & Ceremonies',
        column: 3,
        items: [
          'Griha Pravesh',
          'Bhumi Pujan',
          'Satyanarayan Puja',
          'Sundarkand Path',
          'Ganpati Darshan',
          'Mata Ki Chowki',
          'Mata Ka Jagran',
          'Bhagwat Katha',
          'Akhand Path',
          'Janeu',
          'Navjote',
          'First Holy Communion',
        ],
      },
      {
        name: 'Parties',
        column: 3,
        items: [
          'Kitty Party',
          'Get-Together',
          'Dinner Party',
          'Diwali',
          'Holi',
          'Navratri Garba',
          'Iftar',
          'Christmas',
          'New Year',
        ],
      },
      // Column 5
      {
        name: 'School & Career',
        column: 4,
        items: ['Graduation', 'Farewell', 'Retirement', 'Reunion'],
      },
      {
        name: 'Business Events',
        column: 4,
        items: [
          'Grand Opening',
          'Product Launch',
          'Office Party',
          'Seminar/Conference',
        ],
      },
      {
        name: 'Memorial',
        column: 4,
        items: [
          'Prayer Meet',
          'Besna/Uthamna',
          'Tehravi',
          'Shraddha/Death Anniversary',
          'Condolence Message',
        ],
      },
    ],
  },
  {
    id: 'greetings',
    label: 'Greetings',
    columnsCount: 5,
    seoTitle: 'Festival & Special Day Greeting Cards | Wishy Greetings',
    seoDescription:
      'Discover respectful and festive greeting card templates for Indian festivals, national days, new year celebrations, jayanti observances, special days, and awareness days.',
    groups: [
      // Column 1
      {
        name: 'National',
        column: 0,
        items: ['Republic Day', 'Independence Day', 'Gandhi Jayanti'],
      },
      {
        name: 'Hindu (Jan-May)',
        slug: 'hindu-jan-may',
        column: 0,
        items: [
          'Makar Sankranti',
          'Pongal',
          'Basant Panchami',
          'Maha Shivratri',
          'Holika Dahan',
          'Holi',
          'Gudi Padwa/Ugadi',
          'Ram Navami',
          'Hanuman Jayanti',
          'Akshaya Tritiya',
        ],
      },
      {
        name: 'Hindu (Jun-Sep)',
        slug: 'hindu-jun-sep',
        column: 0,
        items: [
          'Rath Yatra',
          'Guru Purnima',
          'Hariyali Teej',
          'Raksha Bandhan',
          'Janmashtami',
          'Onam',
          'Ganesh Chaturthi',
          'Vishwakarma Puja',
        ],
      },
      // Column 2
      {
        name: 'Hindu (Oct-Dec)',
        slug: 'hindu-oct-dec',
        column: 1,
        items: [
          'Navratri',
          'Durga Puja',
          'Dussehra',
          'Sharad Purnima',
          'Karwa Chauth',
          'Dhanteras',
          'Naraka Chaturdashi',
          'Diwali',
          'Govardhan Puja',
          'Bhai Dooj',
          'Chhath Puja',
          'Tulsi Vivah',
        ],
      },
      {
        name: 'Muslim',
        column: 1,
        items: [
          'Shab-e-Barat',
          'Ramadan',
          'Jamat-ul-Vida',
          'Eid-ul-Fitr',
          'Bakrid',
          'Muharram',
          'Eid-e-Milad',
          "Hazrat Ali's Birthday",
        ],
      },
      // Column 3
      {
        name: 'Christian',
        column: 2,
        items: ['Good Friday', 'Easter', 'Christmas Eve', 'Christmas'],
      },
      {
        name: 'Sikh & Punjabi',
        column: 2,
        items: [
          'Lohri',
          'Vaisakhi',
          'Guru Nanak Jayanti',
          'Guru Gobind Singh Jayanti',
          'Guru Teg Bahadur Martyrdom Day',
        ],
      },
      {
        name: 'Jain & Buddhist',
        column: 2,
        items: ['Mahavir Jayanti', 'Buddha Purnima', 'Paryushan', 'Samvatsari'],
      },
      {
        name: 'Parsi & Sindhi',
        column: 2,
        items: ['Parsi New Year', 'Cheti Chand'],
      },
      // Column 4
      {
        name: 'New Year',
        column: 3,
        items: [
          "New Year's Day",
          'Tamil New Year',
          'Vishu',
          'Bengali New Year',
          'Bahag Bihu',
          'Gujarati New Year',
        ],
      },
      {
        name: 'Jayanti',
        column: 3,
        items: [
          'Shivaji',
          'Ambedkar',
          'Swami Vivekananda',
          'Subhas Chandra Bose',
          'Guru Ravi Das',
          'Swami Dayananda Saraswati',
          'Rabindranath Tagore',
          'Valmiki',
        ],
      },
      // Column 5
      {
        name: 'Special Days',
        column: 4,
        items: [
          "Valentine's Day",
          "Women's Day",
          "Mother's Day",
          "Father's Day",
          'Friendship Day',
          "Doctors' Day",
          "Teachers' Day",
          "Engineers' Day",
          "Children's Day",
        ],
      },
      {
        name: 'Awareness Days',
        column: 4,
        items: ['Environment Day', 'Yoga Day', 'Health Day', 'Water Day'],
      },
    ],
  },
  {
    id: 'wishes',
    label: 'Wishes',
    columnsCount: 3,
    seoTitle: 'Daily, Personal & Love Wishes Templates | Wishy Greetings',
    seoDescription:
      'Share thoughtful Good Morning messages, personal congratulations, thank you notes, and romantic wishes with customizable templates on Wishy Greetings.',
    groups: [
      {
        name: 'Daily Wishes',
        column: 0,
        items: [
          'Good Morning',
          'Good Night',
          'Suvichar',
          'Motivational Quotes',
          'Weekend Wishes',
        ],
      },
      {
        name: 'Personal Wishes',
        column: 1,
        items: [
          'Thank You',
          'Congratulations',
          'Best of Luck',
          'Get Well Soon',
          'Sorry',
          'Miss You',
          'New Job',
          'New Home',
          'Exam Results',
        ],
      },
      {
        name: 'Love & Relationships',
        column: 2,
        items: [
          'Proposal',
          'I Love You',
          'Romantic Wishes',
          'Friendship Messages',
        ],
      },
    ],
  },
  {
    id: 'business',
    label: 'Business',
    columnsCount: 4,
    seoTitle: 'Business Posters, Stationery & Announcements | Wishy Greetings',
    seoDescription:
      'Create marketing posters, digital visiting cards, certificates, notices, announcements, and community event flyers on Wishy Greetings.',
    groups: [
      {
        name: 'Marketing',
        column: 0,
        items: [
          'Sale/Offer Posters',
          'New Arrival',
          'Festival Offers',
          'Customer Thank You',
          'Hiring Post',
          'Holiday/Shop Closed Notice',
        ],
      },
      {
        name: 'Cards & Stationery',
        column: 1,
        items: [
          'Digital Visiting Card',
          'Wedding Biodata',
          'Thank You Card',
          'Gift Voucher',
          'Certificate',
        ],
      },
      {
        name: 'Announcements',
        column: 2,
        items: [
          'New Address',
          'New Business',
          'Achievement',
          'Result',
          'Obituary/Shok Sandesh',
        ],
      },
      {
        name: 'Community & Social',
        column: 3,
        items: [
          'Society Notice',
          'Blood Donation Camp',
          'Charity Event',
          'Sports Tournament',
          'Temple/Trust Programme',
        ],
      },
    ],
  },
];

function buildCategorySeo(
  name: string,
  groupName: string,
  section: CatalogSectionId,
  isSolemn: boolean
): { seoTitle: string; seoDescription: string } {
  if (isSolemn) {
    return {
      seoTitle: `${name} Cards & Tribute Messages | Wishy Greetings`,
      seoDescription: `Calm, dignified ${name} templates and remembrance messages under ${groupName}. Edit thoughtfully and share with family and loved ones.`,
    };
  }
  const noun =
    section === 'invitations'
      ? 'Invitation Templates'
      : section === 'greetings'
        ? 'Greeting Card Templates'
        : section === 'wishes'
          ? 'Wishes & Message Templates'
          : 'Business Templates';
  return {
    seoTitle: `${name} ${noun} | Wishy Greetings`,
    seoDescription: `Customize ${name} ${noun.toLowerCase()} in ${groupName}. Personalize text, colors, and fonts online and share instantly.`,
  };
}

function buildGroupSeo(
  name: string,
  sectionLabel: string,
  isSolemn: boolean
): { seoTitle: string; seoDescription: string } {
  if (isSolemn) {
    return {
      seoTitle: `${name} Cards & Messages | Wishy Greetings`,
      seoDescription: `Respectful, calm ${name} card templates and tribute messages designed for remembrance and condolence gatherings.`,
    };
  }
  return {
    seoTitle: `${name} ${sectionLabel} Templates | Wishy Greetings`,
    seoDescription: `Explore customizable ${name} templates under ${sectionLabel} on Wishy Greetings. Edit online and download or share in minutes.`,
  };
}

function buildCatalog(): CatalogSection[] {
  const usedCatSlugs = new Set<string>();

  return RAW_SECTIONS.map((sec) => {
    const groups: CatalogGroup[] = sec.groups.map((grp, gIdx) => {
      const groupSlug = grp.slug ?? slugifyCatalog(grp.name);
      const groupIsSolemn = SOLEMN_GROUP_SLUGS.has(groupSlug);
      const groupUrl = `/${sec.id}/${groupSlug}`;
      const groupSeo = buildGroupSeo(grp.name, sec.label, groupIsSolemn);

      const categories: CatalogCategory[] = grp.items.map((itemName, cIdx) => {
        const baseSlug = slugifyCatalog(itemName);
        // Ensure globally unique DB slug when same name appears in multiple sections (e.g. Diwali, Holi, Christmas, New Year)
        const dbSlug = usedCatSlugs.has(baseSlug) ? `${groupSlug}-${baseSlug}` : baseSlug;
        usedCatSlugs.add(dbSlug);

        const isSolemn =
          groupIsSolemn ||
          SOLEMN_CATEGORY_SLUGS.has(baseSlug) ||
          SOLEMN_CATEGORY_SLUGS.has(dbSlug);

        const seo = buildCategorySeo(itemName, grp.name, sec.id, isSolemn);

        return {
          name: itemName,
          slug: dbSlug,
          section: sec.id,
          groupSlug,
          groupName: grp.name,
          column: grp.column,
          sortOrder: cIdx + 1,
          url: `/${sec.id}/${groupSlug}/${baseSlug}`,
          isSolemn,
          seoTitle: seo.seoTitle,
          seoDescription: seo.seoDescription,
          keywords: [itemName, grp.name, sec.label]
            .map((v) => v.toLowerCase())
            .filter(Boolean),
        };
      });

      return {
        name: grp.name,
        slug: groupSlug,
        section: sec.id,
        column: grp.column,
        sortOrder: gIdx + 1,
        url: groupUrl,
        isSolemn: groupIsSolemn,
        seoTitle: groupSeo.seoTitle,
        seoDescription: groupSeo.seoDescription,
        categories,
      };
    });

    return {
      id: sec.id,
      label: sec.label,
      slug: sec.id,
      url: `/${sec.id}`,
      columnsCount: sec.columnsCount,
      seoTitle: sec.seoTitle,
      seoDescription: sec.seoDescription,
      groups,
    };
  });
}

export const CATALOG_SECTIONS: CatalogSection[] = buildCatalog();

export const ALL_CATALOG_GROUPS: CatalogGroup[] = CATALOG_SECTIONS.flatMap(
  (sec) => sec.groups
);

export const ALL_CATALOG_CATEGORIES: CatalogCategory[] = ALL_CATALOG_GROUPS.flatMap(
  (grp) => grp.categories
);

export function getCatalogSection(id: string): CatalogSection | undefined {
  return CATALOG_SECTIONS.find((s) => s.id === id);
}

export function getCatalogGroup(
  sectionId: string,
  groupSlug: string
): CatalogGroup | undefined {
  return getCatalogSection(sectionId)?.groups.find((g) => g.slug === groupSlug);
}

export function getCatalogCategoryByPath(
  sectionId: string,
  groupSlug: string,
  catSlug: string
): CatalogCategory | undefined {
  const grp = getCatalogGroup(sectionId, groupSlug);
  if (!grp) return undefined;
  return grp.categories.find(
    (c) =>
      c.url === `/${sectionId}/${groupSlug}/${catSlug}` ||
      c.slug === catSlug ||
      slugifyCatalog(c.name) === catSlug
  );
}

export function isSolemnLabel(label: string): boolean {
  const s = slugifyCatalog(label);
  return (
    SOLEMN_GROUP_SLUGS.has(s) ||
    SOLEMN_CATEGORY_SLUGS.has(s) ||
    /memorial|obituary|shok sandesh|condolence|muharram|good friday|martyrdom|prayer meet|besna|uthamna|tehravi|shraddha/.test(
      label.toLowerCase()
    )
  );
}

export function searchCatalogCategories(
  query: string,
  limit = 10
): CatalogCategory[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const startsWith: CatalogCategory[] = [];
  const contains: CatalogCategory[] = [];
  for (const cat of ALL_CATALOG_CATEGORIES) {
    const nameLower = cat.name.toLowerCase();
    if (nameLower.startsWith(q)) {
      startsWith.push(cat);
    } else if (
      nameLower.includes(q) ||
      cat.groupName.toLowerCase().includes(q) ||
      cat.section.includes(q)
    ) {
      contains.push(cat);
    }
  }
  return [...startsWith, ...contains].slice(0, limit);
}

export function getSectionMegaColumns(sectionId: CatalogSectionId): CatalogGroup[][] {
  const sec = getCatalogSection(sectionId);
  if (!sec) return [];
  const cols: CatalogGroup[][] = Array.from({ length: sec.columnsCount }, () => []);
  for (const grp of sec.groups) {
    cols[grp.column]?.push(grp);
  }
  return cols;
}

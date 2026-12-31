import type { CatalogSectionId } from '@greeting-platform/shared';
import { ChevronRight, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Header, WishyLogo, type Currency } from './Header';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface CategoryPillLink {
  name: string;
  slug: string;
  url: string;
  isSolemn?: boolean;
  active?: boolean;
}

export interface CategoryPageAppProps {
  mode: 'section' | 'group' | 'category';
  sectionId: CatalogSectionId;
  sectionLabel: string;
  groupSlug?: string;
  groupName?: string;
  categorySlug?: string;
  title: string;
  description: string;
  isSolemn: boolean;
  breadcrumbs: BreadcrumbItem[];
  pills: CategoryPillLink[];
  /** For section/group pages, show browseable child groups */
  childGroups?: Array<{
    name: string;
    slug: string;
    url: string;
    isSolemn: boolean;
    items: Array<{ name: string; slug: string; url: string; isSolemn: boolean }>;
  }>;
}

interface PublicTemplate {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  categoryId: number | null;
  categoryName: string | null;
  superCategoryId: number | null;
  superCategoryName?: string | null;
  primarySuperCategory?: string | null;
  primarySubCategory?: string | null;
  extraCategories?: string[];
  previewUrl: string | null;
  width: number;
  height: number;
  tier: 'free' | 'premium';
  priceCents: number;
}

interface PublicCategory {
  id: number;
  slug: string;
  name: string;
  superCategorySlug?: string | null;
  section?: string | null;
}

const API_BASE = (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV
  ? '/admin/__api'
  : (
      (import.meta as unknown as { env?: { PUBLIC_API_URL?: string } }).env
        ?.PUBLIC_API_URL ?? 'http://localhost:8787'
    ).replace(/\/+$/, '');

function formatPrice(
  tier: 'free' | 'premium',
  priceCents: number,
  currency: Currency
): string {
  if (tier === 'free' || priceCents <= 0) return 'Free';
  if (currency === 'INR') {
    const inr = Math.max(49, Math.round((priceCents / 100) * 84));
    return `₹${inr}`;
  }
  return `$${(priceCents / 100).toFixed(2)}`;
}

function norm(s: string | null | undefined): string {
  return (s ?? '').trim().toLowerCase();
}

export function CategoryPageApp({
  mode,
  sectionId,
  sectionLabel,
  groupSlug,
  groupName,
  categorySlug,
  title,
  description,
  isSolemn,
  breadcrumbs,
  pills,
  childGroups = [],
}: CategoryPageAppProps) {
  const [currency, setCurrency] = useState<Currency>('INR');
  const [searchQuery, setSearchQuery] = useState('');
  const [templates, setTemplates] = useState<PublicTemplate[]>([]);
  const [apiCategories, setApiCategories] = useState<PublicCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [brokenImages, setBrokenImages] = useState<Record<number, boolean>>({});

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`${API_BASE}/api/public/templates`).then((r) => (r.ok ? r.json() : null)),
      fetch(`${API_BASE}/api/public/categories`).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([tplJson, catJson]) => {
        if (!active) return;
        if (tplJson?.success && Array.isArray(tplJson.data)) {
          setTemplates(tplJson.data);
        }
        if (catJson?.success && Array.isArray(catJson.data)) {
          setApiCategories(catJson.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Build set of matching category slugs/names for this section, group, or single category
  const matchingTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const sectionCatIds = new Set(
      apiCategories
        .filter((c) => norm(c.section) === sectionId)
        .map((c) => c.id)
    );
    const groupCatIds = new Set(
      apiCategories
        .filter((c) => groupSlug && norm(c.superCategorySlug) === norm(groupSlug))
        .map((c) => c.id)
    );
    const targetCatIds = new Set(
      apiCategories
        .filter((c) => categorySlug && norm(c.slug) === norm(categorySlug))
        .map((c) => c.id)
    );

    const targetName = norm(title);
    const targetGroupName = norm(groupName);

    return templates.filter((tpl) => {
      if (q) {
        const hay = `${tpl.title} ${tpl.description ?? ''} ${tpl.categoryName ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      const catName = norm(tpl.categoryName);
      const superName = norm(tpl.superCategoryName);
      const primarySub = norm(tpl.primarySubCategory);
      const primarySuper = norm(tpl.primarySuperCategory);
      const extras = (tpl.extraCategories ?? []).map(norm);

      if (mode === 'category') {
        if (tpl.categoryId && targetCatIds.has(tpl.categoryId)) return true;
        return (
          catName === targetName ||
          primarySub === targetName ||
          extras.includes(targetName)
        );
      }

      if (mode === 'group') {
        if (tpl.categoryId && groupCatIds.has(tpl.categoryId)) return true;
        return (
          superName === targetGroupName ||
          primarySuper === targetGroupName ||
          extras.includes(targetGroupName) ||
          pills.some((p) => {
            const pn = norm(p.name);
            return catName === pn || primarySub === pn || extras.includes(pn);
          })
        );
      }

      // section mode
      if (tpl.categoryId && sectionCatIds.has(tpl.categoryId)) return true;
      return childGroups.some((g) => {
        const gn = norm(g.name);
        if (superName === gn || primarySuper === gn) return true;
        return g.items.some((item) => {
          const iname = norm(item.name);
          return catName === iname || primarySub === iname || extras.includes(iname);
        });
      });
    });
  }, [
    templates,
    apiCategories,
    searchQuery,
    mode,
    sectionId,
    groupSlug,
    groupName,
    categorySlug,
    title,
    pills,
    childGroups,
  ]);

  return (
    <div
      className={`flex min-h-screen flex-col text-[#0e1726] ${
        isSolemn ? 'bg-[#f8f9fa]' : 'bg-white'
      }`}
    >
      <Header
        currency={currency}
        onCurrencyChange={setCurrency}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onSearchClick={() => {
          const el = document.getElementById('header-template-search');
          el?.focus();
        }}
        onCategoryJump={() => {}}
        activePage={sectionId}
      />

      <main className="flex-1">
        {/* Category Header Banner — Calm neutral styling for Solemn categories */}
        <section
          className={`border-b py-10 sm:py-12 ${
            isSolemn
              ? 'border-[#e2e5ea] bg-gradient-to-b from-[#f1f3f5] to-[#f8f9fa]'
              : 'border-[#efede7] bg-gradient-to-b from-[#fcfbf8] to-white'
          }`}
        >
          <div className="mx-auto max-w-[1560px] px-6 sm:px-10 lg:px-14">
            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
              {breadcrumbs.map((crumb, idx) => (
                <span key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
                  {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
                  {crumb.href ? (
                    <a
                      href={crumb.href}
                      className={`transition hover:underline ${
                        isSolemn ? 'hover:text-slate-800' : 'hover:text-[#9b762a]'
                      }`}
                    >
                      {crumb.label}
                    </a>
                  ) : (
                    <span className={isSolemn ? 'font-semibold text-slate-700' : 'font-semibold text-[#0e1726]'}>
                      {crumb.label}
                    </span>
                  )}
                </span>
              ))}
            </nav>

            <h1
              className={`text-3xl font-bold tracking-[-0.02em] sm:text-4xl ${
                isSolemn ? 'text-[#24303e]' : 'text-[#0e1726]'
              }`}
              style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
            >
              {title}
            </h1>
            <p
              className={`mt-2.5 max-w-2xl text-sm leading-relaxed sm:text-[15px] ${
                isSolemn ? 'text-[#526071]' : 'text-slate-600'
              }`}
            >
              {description}
            </p>

            {/* Quick Category Pills */}
            {pills.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {pills.map((pill) => {
                  const pillSolemn = isSolemn || pill.isSolemn;
                  return (
                    <a
                      key={pill.url}
                      href={pill.url}
                      className={`rounded-[6px] border px-3 py-1.5 text-xs font-semibold transition ${
                        pill.active
                          ? pillSolemn
                            ? 'border-[#334155] bg-[#334155] text-white'
                            : 'border-[#0e1726] bg-[#0e1726] text-white'
                          : pillSolemn
                            ? 'border-[#d5dae1] bg-white text-[#475569] hover:border-[#94a3b8] hover:text-[#1e293b]'
                            : 'border-[#e3dfd6] bg-white text-[#4e5968] hover:border-[#c9a14e] hover:text-[#0e1726]'
                      }`}
                    >
                      {pill.name}
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Child Group Directory on Section Overview Pages */}
        {mode === 'section' && childGroups.length > 0 && (
          <section className="border-b border-[#efede7] bg-white py-10">
            <div className="mx-auto max-w-[1560px] px-6 sm:px-10 lg:px-14">
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {childGroups.map((grp) => (
                  <div key={grp.slug}>
                    <a
                      href={grp.url}
                      className="mb-2 block text-sm font-bold text-[#9b762a] transition hover:text-[#78591c]"
                    >
                      {grp.name}
                    </a>
                    <ul className="space-y-1.5">
                      {grp.items.map((item) => (
                        <li key={item.slug}>
                          <a
                            href={item.url}
                            className="text-[13px] font-medium text-[#4e5968] transition hover:text-[#0e1726] hover:underline"
                          >
                            {item.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Templates Grid / Calm "Templates coming soon" Empty State */}
        <section className="py-12 sm:py-14">
          <div className="mx-auto max-w-[1560px] px-6 sm:px-10 lg:px-14">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2
                className={`text-lg font-bold ${
                  isSolemn ? 'text-[#24303e]' : 'text-[#0e1726]'
                }`}
              >
                {loading
                  ? 'Loading templates...'
                  : matchingTemplates.length > 0
                    ? `${matchingTemplates.length} template${matchingTemplates.length === 1 ? '' : 's'} available`
                    : `${title} templates`}
              </h2>
              <a
                href="/templates"
                className={`rounded-[6px] border px-3.5 py-1.5 text-xs font-semibold transition ${
                  isSolemn
                    ? 'border-[#d5dae1] bg-white text-[#475569] hover:border-[#94a3b8]'
                    : 'border-[#e3e0d7] bg-white text-[#0e1726] hover:border-[#c9a14e]'
                }`}
              >
                Browse all templates
              </a>
            </div>

            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-[16px] border border-[#eeece6] bg-white"
                  >
                    <div className="aspect-[4/5] w-full animate-pulse bg-[#eef0f3]" />
                    <div className="space-y-2 p-4">
                      <div className="h-3.5 w-2/3 animate-pulse rounded bg-[#e5e7ec]" />
                      <div className="h-3 w-1/3 animate-pulse rounded bg-[#eceef2]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : matchingTemplates.length === 0 ? (
              <div
                className={`mx-auto max-w-lg rounded-[20px] border px-8 py-14 text-center ${
                  isSolemn
                    ? 'border-[#dde1e7] bg-white'
                    : 'border-dashed border-[#dcd8ce] bg-[#fcfbf8]'
                }`}
              >
                {!isSolemn && (
                  <Sparkles className="mx-auto mb-3 h-5 w-5 text-[#b98e3b]" />
                )}
                <h3
                  className={`text-xl font-bold ${
                    isSolemn ? 'text-[#2b3746]' : 'text-[#0e1726]'
                  }`}
                >
                  Templates coming soon
                </h3>
                <p
                  className={`mt-2 text-sm leading-relaxed ${
                    isSolemn ? 'text-[#5a6778]' : 'text-slate-500'
                  }`}
                >
                  {isSolemn
                    ? `Thoughtful, respectful ${title} templates are being prepared and will be added here soon.`
                    : `We are preparing customizable ${title} templates in ${sectionLabel}. Check back soon or explore our other categories.`}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href="/templates"
                    className={`rounded-[6px] px-5 py-2.5 text-xs font-semibold text-white transition ${
                      isSolemn
                        ? 'bg-[#334155] hover:bg-[#1e293b]'
                        : 'bg-[#0e1726] hover:bg-[#1a2740]'
                    }`}
                  >
                    Browse all templates
                  </a>
                  <a
                    href="/editor?mode=own"
                    className={`rounded-[6px] border px-5 py-2.5 text-xs font-semibold transition ${
                      isSolemn
                        ? 'border-[#cbd2db] bg-white text-[#334155] hover:bg-[#f1f5f9]'
                        : 'border-[#e3dfd6] bg-white text-[#0e1726] hover:border-[#c9a14e]'
                    }`}
                  >
                    Start from blank canvas
                  </a>
                </div>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {matchingTemplates.map((tpl) => (
                  <a
                    key={tpl.id}
                    href={`/preview?templateId=${tpl.id}`}
                    className={`group overflow-hidden rounded-[18px] border bg-white transition duration-300 hover:-translate-y-0.5 hover:shadow-md ${
                      isSolemn
                        ? 'border-[#dde1e7] hover:border-[#94a3b8]'
                        : 'border-[#ece9e2] hover:border-[#d8b873]'
                    }`}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f4f6fa]">
                      {tpl.previewUrl && !brokenImages[tpl.id] ? (
                        <img
                          src={tpl.previewUrl}
                          alt={tpl.title}
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [tpl.id]: true }))
                          }
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center px-4 text-center">
                          <span className="text-base font-bold text-[#0e1726]/80">
                            {tpl.title}
                          </span>
                          <span className="mt-1 text-[11px] text-slate-400">
                            {tpl.width} × {tpl.height}
                          </span>
                        </div>
                      )}
                      <span
                        className={`absolute right-3 top-3 rounded-[6px] px-2.5 py-0.5 text-[10.5px] font-bold shadow-sm ${
                          tpl.tier === 'free'
                            ? 'bg-white/95 text-[#1d4433]'
                            : isSolemn
                              ? 'bg-[#334155]/95 text-white'
                              : 'bg-[#0e1726]/95 text-[#f2d59b]'
                        }`}
                      >
                        {formatPrice(tpl.tier, tpl.priceCents, currency)}
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="truncate text-[14px] font-semibold text-[#0e1726]">
                        {tpl.title}
                      </h3>
                      <p className="mt-1 truncate text-[11.5px] text-slate-500">
                        {tpl.categoryName ?? title} · {tpl.width}×{tpl.height}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer
        className={`border-t ${
          isSolemn ? 'border-[#e2e5ea] bg-[#f4f5f7]' : 'border-[#efede7] bg-[#fcfbf8]'
        }`}
      >
        <div className="mx-auto flex max-w-[1560px] flex-col items-center justify-between gap-4 px-6 py-8 text-center sm:flex-row sm:px-10 sm:text-left lg:px-14">
          <WishyLogo size="footer" />
          <p className="text-[12px] text-slate-500">
            {isSolemn
              ? 'Calm, respectful cards and remembrance notices.'
              : 'Crafted for invitations, greetings, wishes & business announcements.'}
          </p>
        </div>
      </footer>
    </div>
  );
}

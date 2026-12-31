import {
  CATALOG_SECTIONS,
  searchCatalogCategories,
  type CatalogCategory,
  type CatalogSection,
  type CatalogSectionId,
} from '@greeting-platform/shared';
import { ChevronDown, LogIn, LogOut, MapPin, Menu, Search, User, X } from 'lucide-react';
import { getCustomerUser, logoutCustomer, type CustomerUser } from '../lib/auth';
import { useEffect, useMemo, useRef, useState } from 'react';

export type Currency = 'INR' | 'USD';
type MegaMenuKey = CatalogSectionId | null;

const LOCATION_OPTIONS: Array<{ label: string; currency: Currency }> = [
  { label: 'India', currency: 'INR' },
  { label: 'Mumbai', currency: 'INR' },
  { label: 'Delhi', currency: 'INR' },
  { label: 'Bengaluru', currency: 'INR' },
  { label: 'United States', currency: 'USD' },
  { label: 'United Kingdom', currency: 'USD' },
];

interface HeaderProps {
  currency: Currency;
  onCurrencyChange: (currency: Currency) => void;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onSearchClick: () => void;
  onCategoryJump: (filter: string) => void;
  onSelectOccasion?: (label: string, section: string) => void;
  activePage?: 'home' | 'templates' | CatalogSectionId;
}

export function WishyLogo({ size = 'header' }: { size?: 'header' | 'footer' }) {
  return (
    <a
      href="/"
      className="group inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a14e]/50 rounded-[6px]"
      aria-label="Wishy Greetings home"
    >
      <img
        src="/images/wishy-logo.png"
        alt="Wishy Greetings"
        className={`w-auto object-contain transition duration-200 group-hover:opacity-90 ${
          size === 'footer' ? 'h-11 sm:h-13' : 'h-10 sm:h-12 xl:h-[52px]'
        }`}
      />
    </a>
  );
}

function MegaMenuPanel({
  section,
  panelRef,
  onNavigate,
}: {
  section: CatalogSection;
  panelRef: React.RefObject<HTMLDivElement | null>;
  onNavigate: () => void;
}) {
  const columns = useMemo(() => {
    const cols: CatalogSection['groups'][] = Array.from(
      { length: section.columnsCount },
      () => []
    );
    for (const grp of section.groups) {
      cols[grp.column]?.push(grp);
    }
    return cols;
  }, [section]);

  const gridClass =
    section.columnsCount === 3
      ? 'grid-cols-2 lg:grid-cols-3 max-w-[780px]'
      : section.columnsCount === 4
        ? 'grid-cols-2 lg:grid-cols-4 max-w-[1040px]'
        : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5';

  return (
    <div
      ref={panelRef}
      role="region"
      aria-label={`${section.label} categories`}
      className="max-h-[calc(100vh-88px)] overflow-y-auto overscroll-contain border-b border-[#ebe8e0] bg-white shadow-[0_24px_50px_-20px_rgba(14,23,38,0.16)]"
    >
      <div className="mx-auto max-w-[1560px] px-6 py-6 sm:px-10 lg:px-14">
        <div className={`grid gap-x-8 gap-y-6 ${gridClass}`}>
          {columns.map((columnGroups, colIndex) => (
            <div key={colIndex} className="min-w-0 space-y-6">
              {columnGroups.map((group) => (
                <div key={group.slug} className="min-w-0">
                  <a
                    href={group.url}
                    onClick={onNavigate}
                    className="mb-2 block text-[13.5px] font-bold tracking-[-0.005em] text-[#9b762a] transition hover:text-[#78591c] focus:outline-none focus-visible:underline"
                  >
                    {group.name}
                  </a>
                  <ul className="space-y-1.5">
                    {group.categories.map((cat) => (
                      <li key={cat.slug}>
                        <a
                          href={cat.url}
                          onClick={onNavigate}
                          className="block break-words text-[12.5px] font-medium leading-[1.35] text-[#4e5968] transition hover:text-[#0e1726] hover:underline hover:underline-offset-2 focus:outline-none focus-visible:underline"
                        >
                          {cat.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Header({
  currency: _currency,
  onCurrencyChange,
  searchQuery,
  onSearchQueryChange,
  onSearchClick,
  onCategoryJump: _onCategoryJump,
  activePage = 'home',
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<MegaMenuKey>(null);
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<MegaMenuKey>(null);
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState('India');
  const [loginOpen, setLoginOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<CustomerUser | null>(null);

  useEffect(() => {
    setCurrentUser(getCustomerUser());
    const syncAuth = () => setCurrentUser(getCustomerUser());
    window.addEventListener('wishy-auth-changed', syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener('wishy-auth-changed', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);
  const [searchFocused, setSearchFocused] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const locationRef = useRef<HTMLDivElement>(null);
  const searchWrapRef = useRef<HTMLFormElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Partial<Record<CatalogSectionId, HTMLButtonElement | null>>>({});
  const closeTimerRef = useRef<number | null>(null);

  const navSections = useMemo(() => {
    const order: CatalogSectionId[] = ['greetings', 'invitations', 'wishes', 'business'];
    return order
      .map((id) => CATALOG_SECTIONS.find((s) => s.id === id))
      .filter((s): s is CatalogSection => Boolean(s));
  }, []);

  const activeSectionObj = useMemo(
    () => (activeMenu ? CATALOG_SECTIONS.find((s) => s.id === activeMenu) ?? null : null),
    [activeMenu]
  );

  const searchMatches: CatalogCategory[] = useMemo(
    () => (searchFocused && searchQuery.trim().length > 0 ? searchCatalogCategories(searchQuery, 8) : []),
    [searchFocused, searchQuery]
  );

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openMenu = (menu: MegaMenuKey) => {
    clearCloseTimer();
    setActiveMenu(menu);
  };

  const scheduleCloseMenu = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setActiveMenu(null);
    }, 150);
  };

  // Lock body scroll when mobile side drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (headerRef.current && !headerRef.current.contains(target)) {
        setActiveMenu(null);
      }
      if (locationRef.current && !locationRef.current.contains(target)) {
        setLocationOpen(false);
      }
      if (searchWrapRef.current && !searchWrapRef.current.contains(target)) {
        setSearchFocused(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const lastMenu = activeMenu;
        setActiveMenu(null);
        setLocationOpen(false);
        setLoginOpen(false);
        setSearchFocused(false);
        setMobileOpen(false);
        if (lastMenu) {
          triggerRefs.current[lastMenu]?.focus();
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      clearCloseTimer();
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [activeMenu]);

  const handleSelectLocation = (option: { label: string; currency: Currency }) => {
    setSelectedLocation(option.label);
    onCurrencyChange(option.currency);
    setLocationOpen(false);
  };

  const handleTriggerKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    sectionId: CatalogSectionId
  ) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      openMenu(sectionId);
      window.setTimeout(() => {
        const firstLink = panelRef.current?.querySelector('a');
        firstLink?.focus();
      }, 20);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setActiveMenu((prev) => (prev === sectionId ? null : sectionId));
    }
  };

  return (
    <header
      ref={headerRef}
      onMouseLeave={scheduleCloseMenu}
      className="sticky top-0 z-50 border-b border-[#efede7] bg-white"
      style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
    >
      <div className="mx-auto flex h-[74px] max-w-[1560px] items-center justify-between gap-2 px-4 sm:px-8 xl:gap-4 xl:px-14">
        {/* Left Group: Logo + Nav (Greetings | Invitations | Wishes | Business | Templates) + Search Bar */}
        <div className="flex min-w-0 items-center gap-4 xl:gap-6">
          <div className="shrink-0">
            <WishyLogo />
          </div>

          {/* Desktop Nav */}
          <nav className="hidden min-w-0 items-center gap-1 lg:flex" aria-label="Primary">
            {navSections.map((sec) => {
              const isOpen = activeMenu === sec.id;
              const isCurrent = activePage === sec.id;
              return (
                <button
                  key={sec.id}
                  ref={(el) => {
                    triggerRefs.current[sec.id] = el;
                  }}
                  type="button"
                  onMouseEnter={() => openMenu(sec.id)}
                  onClick={() => setActiveMenu((prev) => (prev === sec.id ? null : sec.id))}
                  onKeyDown={(e) => handleTriggerKeyDown(e, sec.id)}
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  className={`inline-flex items-center gap-0.5 whitespace-nowrap rounded-[6px] px-3 py-2 text-[13.5px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a14e]/50 ${
                    isOpen
                      ? 'bg-[#f5efe1] text-[#0e1726] ring-1 ring-[#d8b873]'
                      : isCurrent
                        ? 'bg-[#f7f3eb] text-[#8c641c]'
                        : 'text-[#0e1726] hover:bg-[#f3f5f8]'
                  }`}
                >
                  <span>{sec.label}</span>
                </button>
              );
            })}

            <a
              href="/templates"
              onMouseEnter={() => {
                clearCloseTimer();
                setActiveMenu(null);
              }}
              className={`inline-flex items-center whitespace-nowrap rounded-[6px] px-3 py-2 text-[13.5px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a14e]/50 ${
                activePage === 'templates'
                  ? 'bg-[#f7f3eb] text-[#8c641c]'
                  : 'text-[#0e1726] hover:bg-[#f3f5f8]'
              }`}
            >
              Templates
            </a>

            {/* Search Bar directly after Templates */}
            <form
              ref={searchWrapRef}
              className="relative ml-2 flex items-center"
              onSubmit={(e) => {
                e.preventDefault();
                setActiveMenu(null);
                setSearchFocused(false);
                const q = searchQuery.trim();
                if (q) {
                  const topMatch = searchCatalogCategories(q, 1)[0];
                  if (topMatch && topMatch.name.toLowerCase() === q.toLowerCase()) {
                    window.location.href = topMatch.url;
                    return;
                  }
                }
                if (activePage !== 'templates') {
                  window.location.href = q
                    ? `/templates?q=${encodeURIComponent(q)}`
                    : '/templates';
                }
              }}
              role="search"
            >
              <label htmlFor="header-template-search" className="sr-only">
                Search templates and categories
              </label>
              <div className="flex h-[38px] w-[200px] items-center gap-2 rounded-[6px] border border-[#e3e0d7] bg-[#f8f7f4] px-3 transition focus-within:border-[#c9a14e] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#c9a14e]/15 xl:w-[260px]">
                <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={2.2} />
                <input
                  id="header-template-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    onSearchQueryChange(e.target.value);
                    setSearchFocused(true);
                  }}
                  onFocus={() => {
                    clearCloseTimer();
                    setActiveMenu(null);
                    setSearchFocused(true);
                  }}
                  placeholder="Search templates..."
                  autoComplete="off"
                  className="w-full min-w-0 bg-transparent text-[12.5px] font-medium text-[#0e1726] placeholder:text-slate-400 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchQueryChange('')}
                    aria-label="Clear search"
                    className="rounded-full p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-[#0e1726]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              {searchMatches.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-50 mt-2 min-w-[260px] overflow-hidden rounded-xl border border-[#ebe7dc] bg-white p-1.5 shadow-[0_16px_34px_-12px_rgba(14,23,38,0.2)]">
                  <p className="px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                    Categories
                  </p>
                  {searchMatches.map((cat) => (
                    <a
                      key={cat.slug}
                      href={cat.url}
                      onClick={() => setSearchFocused(false)}
                      className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[#0e1726] transition hover:bg-[#f7f3eb]"
                    >
                      <span className="truncate">{cat.name}</span>
                      <span className="shrink-0 text-[10px] font-semibold text-slate-400">
                        {cat.groupName}
                      </span>
                    </a>
                  ))}
                  <a
                    href={`/templates?q=${encodeURIComponent(searchQuery.trim())}`}
                    onClick={() => setSearchFocused(false)}
                    className="mt-1 block rounded-lg border-t border-[#efede7] px-2.5 py-1.5 text-center text-[11.5px] font-semibold text-[#9b762a] hover:bg-[#f9f6ee]"
                  >
                    Search all templates for &ldquo;{searchQuery.trim()}&rdquo;
                  </a>
                </div>
              )}
            </form>
          </nav>
        </div>

        {/* Right Controls: Pricing + Country Selector + My Work + Login */}
        <div className="hidden shrink-0 items-center gap-3 md:flex xl:gap-5">
          <a
            href="/templates"
            onMouseEnter={() => {
              clearCloseTimer();
              setActiveMenu(null);
            }}
            className="whitespace-nowrap rounded-[6px] px-2.5 py-1.5 text-[12.5px] font-semibold text-[#0e1726] transition hover:bg-[#f3f5f8] hover:text-[#b98e3b] xl:text-[13px]"
          >
            Pricing
          </a>

          <div className="relative" ref={locationRef}>
            <button
              type="button"
              onClick={() => setLocationOpen((prev) => !prev)}
              aria-expanded={locationOpen}
              aria-haspopup="listbox"
              className="inline-flex items-center gap-1 whitespace-nowrap text-[12.5px] font-semibold text-[#0e1726] transition hover:text-[#b98e3b] xl:text-[13px]"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#c59a42]" />
              <span>{selectedLocation}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                  locationOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {locationOpen && (
              <div
                role="listbox"
                className="absolute right-0 z-50 mt-3 w-48 overflow-hidden rounded-2xl border border-[#ebe7dc] bg-white p-1.5 shadow-[0_16px_34px_-12px_rgba(14,23,38,0.18)]"
              >
                {LOCATION_OPTIONS.map((option) => {
                  const active = selectedLocation === option.label;
                  return (
                    <button
                      key={option.label}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => handleSelectLocation(option)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[12px] font-medium transition ${
                        active
                          ? 'bg-[#f7f3eb] font-semibold text-[#0e1726]'
                          : 'text-slate-600 hover:bg-[#f7f5f0] hover:text-[#0e1726]'
                      }`}
                    >
                      <span>{option.label}</span>
                      <span className="text-[10.5px] font-semibold text-[#9e7426]">
                        {option.currency}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <a
            href="/my-work"
            className="whitespace-nowrap text-[12.5px] font-semibold text-[#0e1726] transition hover:text-[#b98e3b] xl:text-[13px]"
          >
            My Work
          </a>

          {currentUser ? (
            <div className="inline-flex shrink-0 items-center gap-1.5">
              <span
                title={currentUser.username}
                className="inline-flex max-w-[120px] items-center gap-1 rounded-[6px] bg-slate-100 px-2.5 py-1.5 text-[12px] font-semibold text-slate-800"
              >
                <User className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                <span className="truncate">{currentUser.username}</span>
              </span>
              <button
                type="button"
                onClick={() => logoutCustomer()}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-[6px] border border-slate-300 bg-white px-2.5 py-1.5 text-[12px] font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          ) : (
            <a
              href="/login"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] bg-[#0e1726] px-3.5 py-2 text-[12px] font-semibold text-white shadow-sm transition hover:bg-[#1a2740] xl:px-4"
            >
              <LogIn className="h-3.5 w-3.5 text-[#dfb663]" strokeWidth={2.2} />
              Login
            </a>
          )}
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => {
              if (activePage === 'home') {
                onSearchClick();
              } else {
                setMobileOpen(true);
              }
            }}
            aria-label="Search templates"
            className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-[#f5f4f0] text-[#0e1726]"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-[#e6e3da] text-[#0e1726]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Desktop Full-Width Mega Menu Dropdown with Internal Scroll */}
      {activeSectionObj && (
        <div
          onMouseEnter={clearCloseTimer}
          onMouseLeave={scheduleCloseMenu}
          className="absolute left-0 right-0 top-full z-40 hidden lg:block"
        >
          <MegaMenuPanel
            section={activeSectionObj}
            panelRef={panelRef}
            onNavigate={() => setActiveMenu(null)}
          />
        </div>
      )}

      {/* Mobile Slide-In Side Drawer with Accordions */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-[#0e1726]/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed right-0 top-0 flex h-full w-[88vw] max-w-[360px] flex-col bg-white shadow-2xl">
            <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-[#efede7] px-5">
              <WishyLogo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-[#e6e3da] text-[#0e1726]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mobile Search */}
            <form
              className="border-b border-[#efede7] px-4 py-3"
              onSubmit={(e) => {
                e.preventDefault();
                const q = searchQuery.trim();
                setMobileOpen(false);
                window.location.href = q
                  ? `/templates?q=${encodeURIComponent(q)}`
                  : '/templates';
              }}
            >
              <div className="flex items-center gap-2 rounded-[6px] border border-[#e3e0d7] bg-[#f8f7f4] px-3 py-2">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchQueryChange(e.target.value)}
                  placeholder="Search templates or categories..."
                  className="w-full bg-transparent text-[13px] text-[#0e1726] placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </form>

            {/* Mobile Accordion Links */}
            <nav className="flex-1 overflow-y-auto px-3 py-3" aria-label="Mobile navigation">
              {navSections.map((sec) => {
                const secOpen = mobileSection === sec.id;
                return (
                  <div key={sec.id} className="mt-1">
                    <button
                      type="button"
                      aria-expanded={secOpen}
                      onClick={() => {
                        setMobileSection((prev) => (prev === sec.id ? null : sec.id));
                        setMobileGroup(null);
                      }}
                      className={`flex w-full items-center justify-between rounded-[6px] px-3 py-2.5 text-left text-[14px] font-semibold transition ${
                        secOpen
                          ? 'bg-[#f5efe1] text-[#0e1726]'
                          : 'text-[#0e1726] hover:bg-[#f7f5f0]'
                      }`}
                    >
                      <span>{sec.label}</span>
                      <ChevronDown
                        className={`h-4 w-4 text-slate-500 transition-transform ${
                          secOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {secOpen && (
                      <div className="mt-1 space-y-1 pl-3 pr-1 pb-2">
                        <a
                          href={sec.url}
                          onClick={() => setMobileOpen(false)}
                          className="block rounded-[6px] px-3 py-1.5 text-[12px] font-semibold text-[#9b762a] hover:bg-[#f9f6ee]"
                        >
                          View all {sec.label}
                        </a>
                        {sec.groups.map((group) => {
                          const gKey = `${sec.id}:${group.slug}`;
                          const grpOpen = mobileGroup === gKey;
                          return (
                            <div key={gKey} className="rounded-[6px] border border-[#f0ede6]">
                              <button
                                type="button"
                                aria-expanded={grpOpen}
                                onClick={() =>
                                  setMobileGroup((prev) => (prev === gKey ? null : gKey))
                                }
                                className="flex w-full items-center justify-between px-3 py-2 text-left text-[13px] font-bold text-[#9b762a]"
                              >
                                <span>{group.name}</span>
                                <ChevronDown
                                  className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                                    grpOpen ? 'rotate-180' : ''
                                  }`}
                                />
                              </button>
                              {grpOpen && (
                                <ul className="space-y-1 border-t border-[#f3f0ea] px-3 py-2">
                                  {group.categories.map((cat) => (
                                    <li key={cat.slug}>
                                      <a
                                        href={cat.url}
                                        onClick={() => setMobileOpen(false)}
                                        className="block py-1 text-[13px] text-[#4e5968] hover:text-[#0e1726]"
                                      >
                                        {cat.name}
                                      </a>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              <a
                href="/templates"
                onClick={() => setMobileOpen(false)}
                className={`mt-1 block rounded-[6px] px-3 py-2.5 text-[14px] font-semibold transition ${
                  activePage === 'templates'
                    ? 'bg-[#f7f3eb] text-[#8c641c]'
                    : 'text-[#0e1726] hover:bg-[#f7f5f0]'
                }`}
              >
                Templates
              </a>

              <a
                href="/templates"
                onClick={() => setMobileOpen(false)}
                className="mt-1 block rounded-[6px] px-3 py-2.5 text-[14px] font-semibold text-[#0e1726] hover:bg-[#f7f5f0]"
              >
                Pricing
              </a>
            </nav>

            {/* Mobile Footer Controls */}
            <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-[#efede7] bg-[#fcfbf8] p-4">
              <select
                value={selectedLocation}
                onChange={(e) => {
                  const match = LOCATION_OPTIONS.find((o) => o.label === e.target.value);
                  if (match) handleSelectLocation(match);
                }}
                aria-label="Select location"
                className="rounded-[6px] border border-[#e6e3da] bg-white px-3 py-2 text-xs font-semibold text-[#0e1726]"
              >
                {LOCATION_OPTIONS.map((option) => (
                  <option key={option.label} value={option.label}>
                    {option.label} ({option.currency})
                  </option>
                ))}
              </select>
              <a
                href="/templates"
                onClick={() => setMobileOpen(false)}
                className="rounded-[6px] border border-[#e2dfd6] bg-white px-3.5 py-2 text-xs font-semibold text-[#0e1726]"
              >
                My Work
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setLoginOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#0e1726] px-4 py-2 text-xs font-semibold text-white"
              >
                <LogIn className="h-3.5 w-3.5 text-[#dfb663]" />
                Login
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Clean Login Modal */}
      {loginOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0e1726]/45 p-4 backdrop-blur-sm"
          onClick={() => setLoginOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="wishy-login-title"
        >
          <div
            className="relative w-full max-w-sm rounded-[24px] border border-[#ebe7dc] bg-white p-7 shadow-[0_24px_60px_-18px_rgba(14,23,38,0.35)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLoginOpen(false)}
              aria-label="Close login modal"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-[#f5f4f0] hover:text-[#0e1726]"
            >
              <X className="h-4 w-4" />
            </button>

            <h2
              id="wishy-login-title"
              className="text-[24px] font-semibold tracking-[-0.02em] text-[#0e1726]"
              style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
            >
              Welcome back
            </h2>
            <p className="mt-1 text-[13px] text-slate-500">
              Sign in to access your saved invitations &amp; downloads.
            </p>

            <form
              className="mt-5 space-y-3.5"
              onSubmit={(e) => {
                e.preventDefault();
                setLoginOpen(false);
              }}
            >
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1 block text-[12px] font-semibold text-[#0e1726]"
                >
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#e3e0d7] bg-white px-3.5 py-2.5 text-[13px] text-[#0e1726] placeholder:text-slate-400 focus:border-[#c9a14e] focus:outline-none focus:ring-2 focus:ring-[#c9a14e]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1 block text-[12px] font-semibold text-[#0e1726]"
                >
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#e3e0d7] bg-white px-3.5 py-2.5 text-[13px] text-[#0e1726] placeholder:text-slate-400 focus:border-[#c9a14e] focus:outline-none focus:ring-2 focus:ring-[#c9a14e]/15"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-[6px] bg-[#0e1726] py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#1a2740]"
              >
                Continue
              </button>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}

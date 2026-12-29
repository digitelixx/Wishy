import { ChevronDown, LogIn, MapPin, Menu, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  EVENT_INVITATIONS_COLUMNS,
  FESTIVAL_GREETINGS_COLUMNS,
  type MegaMenuGroup,
} from '../data/navMenus';

export type Currency = 'INR' | 'USD';
type MegaMenuKey = 'events' | 'festivals' | null;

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
  onSelectOccasion: (label: string, section: 'Event Invitations' | 'Festival Greetings') => void;
  activePage?: 'home' | 'templates';
}

export function WishyLogo({ size = 'header' }: { size?: 'header' | 'footer' }) {
  return (
    <a
      href="/"
      className="group inline-flex items-center focus:outline-none"
      aria-label="Wishy Greetings home"
    >
      <img
        src="/images/wishy-logo.png"
        alt="Wishy Greetings"
        className={`w-auto object-contain transition duration-200 group-hover:opacity-90 ${
          size === 'footer' ? 'h-12 sm:h-14' : 'h-12 sm:h-[54px]'
        }`}
      />
    </a>
  );
}

function MegaMenuPanel({
  columns,
  sectionLabel,
  onSelect,
}: {
  columns: MegaMenuGroup[][];
  sectionLabel: 'Event Invitations' | 'Festival Greetings';
  onSelect: (label: string, section: 'Event Invitations' | 'Festival Greetings') => void;
}) {
  const hasTwoColumnGroup = columns.some((col) =>
    col.some((group) => group.twoColumn)
  );

  return (
    <div className="mx-auto max-w-[1560px] px-6 py-6 sm:px-10 lg:px-14">
      <div
        className={`grid gap-x-7 gap-y-5 ${
          hasTwoColumnGroup
            ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5'
            : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5'
        }`}
      >
        {columns.map((columnGroups, colIndex) => {
          const isWide = columnGroups.some((g) => g.twoColumn);
          return (
            <div
              key={colIndex}
              className={`space-y-5 ${isWide ? 'lg:col-span-2' : ''}`}
            >
              {columnGroups.map((group) => (
                <div key={group.title}>
                  <h3 className="mb-2 text-[13px] font-bold tracking-[-0.005em] text-[#0e1726]">
                    {group.title}
                  </h3>
                  <ul
                    className={
                      group.twoColumn
                        ? 'grid grid-cols-2 gap-x-5 gap-y-1.5'
                        : 'space-y-1.5'
                    }
                  >
                    {group.items.map((item) => (
                      <li key={item}>
                        <button
                          type="button"
                          onClick={() => onSelect(item, sectionLabel)}
                          className="text-left text-[12.5px] font-normal leading-[1.35] text-[#4e5968] transition hover:text-[#0e1726] hover:underline hover:underline-offset-2"
                        >
                          {item}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          );
        })}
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
  onCategoryJump,
  onSelectOccasion,
  activePage = 'home',
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<MegaMenuKey>(null);
  const [activeMenu, setActiveMenu] = useState<MegaMenuKey>(null);
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState('India');
  const [loginOpen, setLoginOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const locationRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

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
    }, 120);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setActiveMenu(null);
      }
      if (
        locationRef.current &&
        !locationRef.current.contains(event.target as Node)
      ) {
        setLocationOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveMenu(null);
        setLocationOpen(false);
        setLoginOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      clearCloseTimer();
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSelectLocation = (option: { label: string; currency: Currency }) => {
    setSelectedLocation(option.label);
    onCurrencyChange(option.currency);
    setLocationOpen(false);
  };

  const handleSelectItem = (
    label: string,
    section: 'Event Invitations' | 'Festival Greetings'
  ) => {
    setActiveMenu(null);
    setMobileOpen(false);
    setMobileSection(null);
    onSelectOccasion(label, section);
  };

  return (
    <header
      ref={headerRef}
      onMouseLeave={scheduleCloseMenu}
      className="sticky top-0 z-50 border-b border-[#efede7] bg-white"
      style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
    >
      <div className="mx-auto flex h-[76px] max-w-[1560px] items-center justify-between gap-4 px-6 sm:px-10 lg:gap-6 lg:px-14">
        {/* Logo */}
        <div className="shrink-0">
          <WishyLogo />
        </div>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          <a
            href="/templates"
            onMouseEnter={() => {
              clearCloseTimer();
              setActiveMenu(null);
            }}
            onClick={() => onCategoryJump('All')}
            className={`whitespace-nowrap rounded-[6px] px-3.5 py-2 text-[13.5px] font-semibold text-[#0e1726] transition ${
              activePage === 'templates'
                ? 'bg-[#f7f3eb] text-[#8c641c]'
                : 'hover:bg-[#f3f5f8]'
            }`}
          >
            Templates
          </a>

          <button
            type="button"
            onMouseEnter={() => openMenu('events')}
            onClick={() =>
              setActiveMenu((prev) => (prev === 'events' ? null : 'events'))
            }
            aria-expanded={activeMenu === 'events'}
            className={`whitespace-nowrap rounded-[6px] px-3.5 py-2 text-[13.5px] font-semibold text-[#0e1726] transition ${
              activeMenu === 'events' ? 'bg-[#f1f4f8]' : 'hover:bg-[#f3f5f8]'
            }`}
          >
            Event Invitations
          </button>

          <button
            type="button"
            onMouseEnter={() => openMenu('festivals')}
            onClick={() =>
              setActiveMenu((prev) =>
                prev === 'festivals' ? null : 'festivals'
              )
            }
            aria-expanded={activeMenu === 'festivals'}
            className={`whitespace-nowrap rounded-[6px] px-3.5 py-2 text-[13.5px] font-semibold text-[#0e1726] transition ${
              activeMenu === 'festivals' ? 'bg-[#f1f4f8]' : 'hover:bg-[#f3f5f8]'
            }`}
          >
            Festival Greetings
          </button>

          <a
            href="#templates-section"
            onMouseEnter={() => {
              clearCloseTimer();
              setActiveMenu(null);
            }}
            onClick={() => onCategoryJump('All')}
            className="whitespace-nowrap rounded-[6px] px-3.5 py-2 text-[13.5px] font-semibold text-[#0e1726] transition hover:bg-[#f3f5f8]"
          >
            Pricing
          </a>

          {/* Search Bar directly after Pricing */}
          <form
            className="ml-2 flex items-center"
            onSubmit={(e) => {
              e.preventDefault();
              setActiveMenu(null);
              if (activePage !== 'templates') {
                const q = searchQuery.trim();
                window.location.href = q
                  ? `/templates?q=${encodeURIComponent(q)}`
                  : '/templates';
              }
            }}
            role="search"
          >
            <label htmlFor="header-template-search" className="sr-only">
              Search templates
            </label>
            <div className="flex h-[38px] w-[220px] items-center gap-2 rounded-[6px] border border-[#e3e0d7] bg-[#f8f7f4] px-3.5 transition focus-within:border-[#c9a14e] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#c9a14e]/15 xl:w-[270px]">
              <Search
                className="h-3.5 w-3.5 shrink-0 text-slate-400"
                strokeWidth={2.2}
              />
              <input
                id="header-template-search"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                onFocus={() => {
                  clearCloseTimer();
                  setActiveMenu(null);
                }}
                placeholder="Search templates..."
                className="w-full bg-transparent text-[12.5px] font-medium text-[#0e1726] placeholder:text-slate-400 focus:outline-none"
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
          </form>
        </nav>

        {/* Right Controls: Clean borderless India + My Work + Login pill */}
        <div className="hidden items-center gap-5 md:flex">
          {/* Location Selector (borderless text trigger) */}
          <div className="relative" ref={locationRef}>
            <button
              type="button"
              onClick={() => setLocationOpen((prev) => !prev)}
              aria-expanded={locationOpen}
              aria-haspopup="listbox"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0e1726] transition hover:text-[#b98e3b]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#c59a42]" />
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
            href="#templates-section"
            className="whitespace-nowrap text-[13px] font-semibold text-[#0e1726] transition hover:text-[#b98e3b]"
          >
            My Work
          </a>

          <button
            type="button"
            onClick={() => setLoginOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#0e1726] px-4 py-2 text-[12px] font-semibold text-white shadow-sm transition hover:bg-[#1a2740]"
          >
            <LogIn className="h-3.5 w-3.5 text-[#dfb663]" strokeWidth={2.2} />
            Login
          </button>
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={onSearchClick}
            aria-label="Search templates"
            className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-[#f5f4f0] text-[#0e1726]"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-[#e6e3da] text-[#0e1726]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Desktop Full-Width Mega Menu Dropdown (fits cleanly in one viewport!) */}
      {activeMenu && (
        <div
          onMouseEnter={clearCloseTimer}
          onMouseLeave={scheduleCloseMenu}
          className="absolute left-0 right-0 top-full z-40 hidden border-b border-[#ebe8e0] bg-white shadow-[0_24px_50px_-20px_rgba(14,23,38,0.14)] lg:block"
        >
          {activeMenu === 'events' ? (
            <MegaMenuPanel
              columns={EVENT_INVITATIONS_COLUMNS}
              sectionLabel="Event Invitations"
              onSelect={handleSelectItem}
            />
          ) : (
            <MegaMenuPanel
              columns={FESTIVAL_GREETINGS_COLUMNS}
              sectionLabel="Festival Greetings"
              onSelect={handleSelectItem}
            />
          )}
        </div>
      )}

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="max-h-[calc(100vh-74px)] overflow-y-auto border-t border-[#efede7] bg-white px-5 pb-6 pt-3 md:hidden">
          <nav className="flex flex-col gap-1">
            <a
              href="#templates-section"
              onClick={() => {
                onCategoryJump('All');
                setMobileOpen(false);
              }}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#0e1726] hover:bg-[#f7f5f0]"
            >
              Templates
            </a>

            {/* Event Invitations Accordion */}
            <div>
              <button
                type="button"
                onClick={() =>
                  setMobileSection((prev) =>
                    prev === 'events' ? null : 'events'
                  )
                }
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[#0e1726] hover:bg-[#f7f5f0]"
              >
                <span>Event Invitations</span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-500 transition-transform ${
                    mobileSection === 'events' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {mobileSection === 'events' && (
                <div className="space-y-4 px-3 pb-3 pt-2">
                  {EVENT_INVITATIONS_COLUMNS.flat().map((group) => (
                    <div key={group.title}>
                      <h4 className="mb-1.5 text-xs font-bold text-[#0e1726]">
                        {group.title}
                      </h4>
                      <div className="flex flex-col gap-1.5 pl-1">
                        {group.items.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() =>
                              handleSelectItem(item, 'Event Invitations')
                            }
                            className="text-left text-[13px] text-[#4e5968] hover:text-[#0e1726]"
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Festival Greetings Accordion */}
            <div>
              <button
                type="button"
                onClick={() =>
                  setMobileSection((prev) =>
                    prev === 'festivals' ? null : 'festivals'
                  )
                }
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[#0e1726] hover:bg-[#f7f5f0]"
              >
                <span>Festival Greetings</span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-500 transition-transform ${
                    mobileSection === 'festivals' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {mobileSection === 'festivals' && (
                <div className="space-y-4 px-3 pb-3 pt-2">
                  {FESTIVAL_GREETINGS_COLUMNS.flat().map((group) => (
                    <div key={group.title}>
                      <h4 className="mb-1.5 text-xs font-bold text-[#0e1726]">
                        {group.title}
                      </h4>
                      <div className="flex flex-col gap-1.5 pl-1">
                        {group.items.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() =>
                              handleSelectItem(item, 'Festival Greetings')
                            }
                            className="text-left text-[13px] text-[#4e5968] hover:text-[#0e1726]"
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <a
              href="#templates-section"
              onClick={() => {
                onCategoryJump('All');
                setMobileOpen(false);
              }}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#0e1726] hover:bg-[#f7f5f0]"
            >
              Pricing
            </a>
          </nav>

          <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-[#efede7] pt-4">
            <select
              value={selectedLocation}
              onChange={(e) => {
                const match = LOCATION_OPTIONS.find(
                  (o) => o.label === e.target.value
                );
                if (match) handleSelectLocation(match);
              }}
              aria-label="Select location"
              className="rounded-[6px] border border-[#e6e3da] bg-white px-3.5 py-2 text-xs font-semibold text-[#0e1726] focus:outline-none"
            >
              {LOCATION_OPTIONS.map((option) => (
                <option key={option.label} value={option.label}>
                  {option.label} ({option.currency})
                </option>
              ))}
            </select>
            <a
              href="#templates-section"
              onClick={() => setMobileOpen(false)}
              className="rounded-[6px] border border-[#e2dfd6] bg-white px-4 py-2 text-xs font-semibold text-[#0e1726]"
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
        </div>
      )}

      {/* Clean Login Modal */}
      {loginOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0e1726]/45 p-4 backdrop-blur-sm"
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

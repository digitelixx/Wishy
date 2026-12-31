import { useEffect, useState } from 'react';
import { EventInvitationsSection } from './EventInvitationsSection';
import { ExploreTrendingSection } from './ExploreTrendingSection';
import { ExploreWhatsTrendingSection } from './ExploreWhatsTrendingSection';
import { FestivalGreetingsSection } from './FestivalGreetingsSection';
import { Header, WishyLogo, type Currency } from './Header';
import { HeroSection } from './HeroSection';
import { TrendingSection } from './TrendingSection';
import { UpcomingSpecialEventsSection } from './UpcomingSpecialEventsSection';
import { WishesBusinessSection } from './WishesBusinessSection';

interface PublicTemplate {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  categoryName: string | null;
  previewUrl: string | null;
  width: number;
  height: number;
  tier: 'free' | 'premium';
  priceCents: number;
}

const API_BASE = (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV
  ? '/admin/__api'
  : (
      (import.meta as unknown as { env?: { PUBLIC_API_URL?: string } }).env
        ?.PUBLIC_API_URL ?? 'http://localhost:8787'
    ).replace(/\/+$/, '');

export function HomeApp() {
  const [currency, setCurrency] = useState<Currency>('INR');
  const [templates, setTemplates] = useState<PublicTemplate[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/api/public/templates`)
      .then((res) => res.json())
      .then((json: { success: boolean; data?: PublicTemplate[] }) => {
        if (json.success && json.data) {
          setTemplates(json.data);
        }
      })
      .catch(() => {});
  }, []);

  const focusSearch = () => {
    const el = document.getElementById('header-template-search');
    if (el) {
      el.focus();
    } else {
      window.location.href = '/templates';
    }
  };

  const handleExploreSeason = (query: string) => {
    const trimmed = query.trim();
    window.location.href = trimmed
      ? `/templates?q=${encodeURIComponent(trimmed)}`
      : '/templates';
  };

  const handleSelectOccasion = (label: string, _section: string) => {
    window.location.href = `/templates?q=${encodeURIComponent(label)}`;
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0e1726]">
      <Header
        currency={currency}
        onCurrencyChange={setCurrency}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onSearchClick={focusSearch}
        onCategoryJump={() => {}}
        onSelectOccasion={handleSelectOccasion}
      />

      <main className="flex-1">
        <HeroSection />

        <TrendingSection
          onExploreSeason={handleExploreSeason}
          templates={templates}
        />

        <EventInvitationsSection onSelectCategory={handleExploreSeason} />

        <UpcomingSpecialEventsSection onExplore={handleExploreSeason} />

        <FestivalGreetingsSection onSelectCategory={handleExploreSeason} />

        <ExploreWhatsTrendingSection
          onExplore={handleExploreSeason}
          currency={currency}
        />

        <WishesBusinessSection />

        <div className="flex flex-col justify-center border-t border-[#efede7] bg-white py-12 lg:h-[calc(100svh-74px)] lg:min-h-[460px] lg:max-h-[800px] lg:overflow-hidden lg:py-0">
          <ExploreTrendingSection
            onExploreCategory={handleExploreSeason}
            templates={templates}
          />
        </div>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#efede7] bg-[#fcfbf8]">
        <div className="mx-auto flex max-w-[1560px] flex-col items-center justify-between gap-4 px-6 py-8 text-center sm:flex-row sm:px-10 sm:text-left lg:px-14">
          <WishyLogo size="footer" />
          <p className="text-[12px] text-slate-500">
            Crafted for weddings, milestones, Christmas 2026 &amp; New Year 2027.
          </p>
        </div>
      </footer>
    </div>
  );
}

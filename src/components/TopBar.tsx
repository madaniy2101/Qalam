import { Instagram } from 'lucide-react';
import { AppTab } from '../types';

interface TopBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onStartQuickQuiz: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'home', label: 'Asosiy' },
  { id: 'lessons', label: 'Darslar' },
  { id: 'practice', label: 'Mashqlar' },
  { id: 'letters', label: 'Harflar' },
  { id: 'reading', label: "O'qish" },
  { id: 'dictionary', label: "Lug'at" },
  { id: 'translate', label: 'Tarjima' },
];

export function TopBar({ activeTab, onSelectTab, onStartQuickQuiz }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E6E5] bg-[#FFFFFF]/95 backdrop-blur-sm">
      <div className="border-b border-[#E2E6E5]/80 bg-[#F6F8F7]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-1.5 text-[11px] sm:px-6">
          <span className="truncate font-medium text-[#475569]">Instagram sahifalarimiz</span>
          <div className="flex items-center gap-3">
            <a
              href="https://www.instagram.com/uluvmun/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 font-semibold text-[#0F172A] transition-colors hover:text-[#0F6A5B]"
            >
              <Instagram className="h-3.5 w-3.5 text-[#0F6A5B]" />
              <span>@uluvmun</span>
            </a>
            <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
            <a
              href="https://www.instagram.com/attarjamat/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 font-semibold text-[#0F172A] transition-colors hover:text-[#0F6A5B]"
            >
              <Instagram className="h-3.5 w-3.5 text-[#0F6A5B]" />
              <span>@attarjamat</span>
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="cursor-pointer whitespace-nowrap shrink-0 text-xl font-bold tracking-tight text-[#0F172A] transition-colors hover:text-[#0F6A5B] focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          Qalam
        </button>

        <nav aria-label="Asosiy bo'limlar" className="hidden items-center gap-6 md:flex lg:gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative cursor-pointer whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#0F6A5B]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-3.5 left-0 h-0.5 bg-[#0F6A5B]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onStartQuickQuiz}
          className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-[#0F6A5B] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0B5549] focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Test boshlash
        </button>
      </div>

      {/* Compact single-row mobile navigation */}
      <nav
        aria-label="Mobil bo'limlar"
        className="flex items-center justify-between gap-1 overflow-x-auto border-t border-[#E2E6E5] px-2 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative cursor-pointer whitespace-nowrap shrink-0 px-2 py-2.5 text-xs font-semibold transition-colors ${
                isActive ? 'text-[#0F6A5B]' : 'text-[#475569]'
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute right-1 bottom-0 left-1 h-0.5 bg-[#0F6A5B]"
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

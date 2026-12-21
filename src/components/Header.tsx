import { useEffect, useRef } from 'react';
import { Moon, Search, Sun, X } from 'lucide-react';

export type ActiveTab = 'discover' | 'catalog' | 'publish';

interface HeaderProps {
  activeTab: ActiveTab;
  onNavigate: (path: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  toolCount: number;
}

export function Header({
  activeTab,
  onNavigate,
  searchQuery,
  onSearchChange,
  isDark,
  onToggleTheme,
  toolCount,
}: HeaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navItems: { id: ActiveTab; label: string; path: string }[] = [
    { id: 'discover', label: 'Discover', path: '#/' },
    { id: 'catalog', label: `All Tools`, path: '#/tools' },
    { id: 'publish', label: 'Publish', path: '#/publish' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/80 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#09090b]/80">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:px-6">
        {/* Minimal Brand */}
        <button
          type="button"
          onClick={() => onNavigate('#/')}
          className="flex shrink-0 items-center gap-2.5 text-left transition hover:opacity-80 focus:outline-none"
        >
          <img
            src="./favicon.svg"
            alt="BRTools"
            className="h-7 w-7 rounded-[22%] shadow-xs"
          />
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-neutral-900 dark:text-white">
            BRTools
          </span>
        </button>

        {/* Centered clean links */}
        <nav
          className="hidden items-center gap-1 pl-4 md:flex"
          aria-label="Main navigation"
        >
          {navItems.map(({ id, label, path }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(path)}
                title={id === 'catalog' ? `${toolCount} tools` : undefined}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${
                  active
                    ? 'bg-neutral-900/[0.07] text-neutral-950 dark:bg-white/[0.12] dark:text-white'
                    : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        {/* Right: Pill search + Theme button */}
        <div className="ml-auto flex flex-1 items-center justify-end gap-2">
          <div className="relative w-full max-w-[260px] sm:max-w-[300px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              ref={inputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activeTab === 'publish' && e.target.value.trim()) {
                  onNavigate('#/tools');
                }
              }}
              placeholder="Search tools"
              aria-label="Search tools"
              className="w-full rounded-full bg-neutral-100 py-1.5 pl-8.5 pr-8 text-[13px] text-neutral-900 placeholder:text-neutral-400 transition focus:bg-neutral-200/70 focus:outline-none dark:bg-white/[0.08] dark:text-white dark:placeholder:text-neutral-500 dark:focus:bg-white/[0.12]"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => onSearchChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-700 dark:hover:bg-white/15 dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/[0.08] dark:hover:text-white"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <div className="no-scrollbar flex items-center gap-1 overflow-x-auto border-t border-black/[0.05] px-4 py-1.5 md:hidden dark:border-white/[0.06]">
        {navItems.map(({ id, label, path }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(path)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                active
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </header>
  );
}

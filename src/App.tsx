import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ChevronDown, PackageSearch, RefreshCw } from 'lucide-react';
import {
  TOOL_CATEGORIES,
  type CatalogData,
  type StorageType,
  type ToolCategory,
} from './types/catalog';
import { getAvailableStorageTypes, getLatestVersion } from './lib/format';
import { Header, type ActiveTab } from './components/Header';
import { FeaturedSpotlight } from './components/FeaturedSpotlight';
import { ToolCard } from './components/ToolCard';
import { ToolDetailPage } from './pages/ToolDetailPage';
import { PublishGuidePage } from './pages/PublishGuidePage';

type Route =
  | { view: 'discover' }
  | { view: 'catalog' }
  | { view: 'publish' }
  | { view: 'tool'; id: string };

type SortMode = 'featured' | 'recent' | 'name' | 'size';

function parseHash(hash: string): Route {
  const cleaned = hash.replace(/^#/, '') || '/';
  if (cleaned === '/' || cleaned === '') return { view: 'discover' };
  if (cleaned === '/tools') return { view: 'catalog' };
  if (cleaned === '/publish') return { view: 'publish' };
  const match = cleaned.match(/^\/tool\/([a-z0-9-]+)$/);
  if (match) return { view: 'tool', id: match[1] };
  return { view: 'discover' };
}

export function App() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  const [catalog, setCatalog] = useState<CatalogData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<'All' | ToolCategory>('All');
  const [storageFilter, setStorageFilter] = useState<'All' | StorageType>('All');
  const [sortMode, setSortMode] = useState<SortMode>('featured');

  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains('dark'),
  );

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const loadCatalog = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`./catalog.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to load catalog.json`);
      }
      const data = (await response.json()) as CatalogData;
      setCatalog(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load store catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCatalog();
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('brtools-theme', next ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  };

  const navigate = (path: string) => {
    window.location.hash = path;
  };

  const openTool = (toolId: string) => {
    navigate(`#/tool/${toolId}`);
  };

  const tools = catalog?.tools ?? [];
  const hasSampleData = tools.some((t) => t.sample);

  const featuredTools = useMemo(() => tools.filter((t) => t.featured), [tools]);

  const recentlyUpdatedTools = useMemo(
    () =>
      [...tools]
        .sort((a, b) =>
          getLatestVersion(b).releaseDate.localeCompare(getLatestVersion(a).releaseDate),
        )
        .slice(0, 3),
    [tools],
  );

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = tools.filter((tool) => {
      if (category !== 'All' && tool.category !== category) return false;
      if (storageFilter !== 'All') {
        const types = getAvailableStorageTypes(getLatestVersion(tool));
        if (!types.has(storageFilter)) return false;
      }
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.tagline.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        tool.owner.name.toLowerCase().includes(q) ||
        (tool.tags ?? []).some((tag) => tag.toLowerCase().includes(q))
      );
    });

    list.sort((a, b) => {
      if (sortMode === 'recent') {
        return getLatestVersion(b).releaseDate.localeCompare(getLatestVersion(a).releaseDate);
      }
      if (sortMode === 'name') {
        return a.name.localeCompare(b.name);
      }
      if (sortMode === 'size') {
        return getLatestVersion(b).sizeBytes - getLatestVersion(a).sizeBytes;
      }
      if (Boolean(b.featured) !== Boolean(a.featured)) return b.featured ? 1 : -1;
      return a.name.localeCompare(b.name);
    });

    return list;
  }, [tools, searchQuery, category, storageFilter, sortMode]);

  const activeTab: ActiveTab =
    route.view === 'publish' ? 'publish' : route.view === 'catalog' ? 'catalog' : 'discover';

  const selectedTool =
    route.view === 'tool' ? tools.find((t) => t.id === route.id) : undefined;

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || category !== 'All' || storageFilter !== 'All';

  const resetFilters = () => {
    setSearchQuery('');
    setCategory('All');
    setStorageFilter('All');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activeTab={activeTab}
        onNavigate={navigate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        toolCount={tools.length}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {loading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-44 animate-pulse rounded-3xl bg-white/80 dark:bg-[#141416]"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-3xl border border-red-200/80 bg-white p-8 text-center dark:border-red-900/50 dark:bg-[#141416]">
            <AlertTriangle className="mx-auto h-7 w-7 text-red-500" />
            <h2 className="mt-3 text-base font-semibold text-neutral-900 dark:text-white">
              Could not load catalog
            </h2>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{error}</p>
            <button
              type="button"
              onClick={() => void loadCatalog()}
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-5 py-2 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {!loading && !error && route.view === 'publish' && <PublishGuidePage />}

        {!loading && !error && route.view === 'tool' && (
          selectedTool ? (
            <ToolDetailPage tool={selectedTool} onBack={() => navigate('#/')} />
          ) : (
            <div className="rounded-3xl border border-black/[0.06] bg-white p-14 text-center dark:border-white/[0.08] dark:bg-[#141416]">
              <PackageSearch className="mx-auto h-9 w-9 text-neutral-300 dark:text-neutral-600" />
              <h2 className="mt-4 text-lg font-semibold text-neutral-900 dark:text-white">
                Tool not found
              </h2>
              <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                No tool with id <code className="font-mono">{route.id}</code> exists in the
                catalog.
              </p>
              <button
                type="button"
                onClick={() => navigate('#/')}
                className="mt-6 rounded-full bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Back to Discover
              </button>
            </div>
          )
        )}

        {!loading && !error && (route.view === 'discover' || route.view === 'catalog') && (
          <div className="space-y-12">
            {route.view === 'discover' && !hasActiveFilters && featuredTools.length > 0 && (
              <FeaturedSpotlight tools={featuredTools} onOpen={openTool} />
            )}

            {/* Recently Updated */}
            {route.view === 'discover' && !hasActiveFilters && (
              <section className="space-y-4">
                <div className="flex items-baseline justify-between gap-2 px-1">
                  <h2 className="text-[22px] font-semibold tracking-[-0.025em] text-neutral-950 dark:text-white">
                    Recently Updated
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigate('#/tools')}
                    className="text-[13px] font-medium text-blue-600 transition hover:opacity-75 dark:text-blue-400"
                  >
                    See All
                  </button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {recentlyUpdatedTools.map((tool) => (
                    <ToolCard key={`recent-${tool.id}`} tool={tool} onOpen={openTool} />
                  ))}
                </div>
              </section>
            )}

            {/* Browse / All Tools */}
            <section className="space-y-5">
              <div className="flex flex-col gap-4 px-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-[22px] font-semibold tracking-[-0.025em] text-neutral-950 dark:text-white">
                    {route.view === 'catalog' ? 'All Tools' : 'Explore'}
                  </h2>
                  <p className="mt-0.5 text-[13px] text-neutral-500 dark:text-neutral-400">
                    {filteredTools.length} {filteredTools.length === 1 ? 'tool' : 'tools'}
                    {hasActiveFilters ? ' found' : ' available'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Apple-style segmented host control */}
                  <div className="inline-flex items-center rounded-full bg-neutral-200/70 p-0.5 dark:bg-white/[0.08]">
                    {(
                      [
                        { id: 'All', label: 'All' },
                        { id: 'sharepoint', label: 'SharePoint' },
                        { id: 'gitlab', label: 'GitLab' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setStorageFilter(item.id)}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                          storageFilter === item.id
                            ? 'bg-white text-neutral-950 shadow-xs dark:bg-neutral-800 dark:text-white'
                            : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  {/* Minimal sort control */}
                  <div className="relative">
                    <select
                      aria-label="Sort tools"
                      value={sortMode}
                      onChange={(e) => setSortMode(e.target.value as SortMode)}
                      className="appearance-none rounded-full bg-neutral-200/70 py-1.5 pl-3.5 pr-8 text-xs font-medium text-neutral-800 transition hover:bg-neutral-200 focus:outline-none dark:bg-white/[0.08] dark:text-neutral-200 dark:hover:bg-white/[0.12]"
                    >
                      <option value="featured" className="dark:bg-neutral-900">
                        Featured
                      </option>
                      <option value="recent" className="dark:bg-neutral-900">
                        Newest
                      </option>
                      <option value="name" className="dark:bg-neutral-900">
                        Name (A–Z)
                      </option>
                      <option value="size" className="dark:bg-neutral-900">
                        Largest
                      </option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500" />
                  </div>
                </div>
              </div>

              {/* Clean category bar */}
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-1 pb-1">
                {(['All', ...TOOL_CATEGORIES] as const).map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${
                        active
                          ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                          : 'text-neutral-600 hover:bg-neutral-200/70 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-white/[0.08] dark:hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="ml-2 shrink-0 text-[13px] font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Cards */}
              {filteredTools.length === 0 ? (
                <div className="rounded-3xl border border-black/[0.055] bg-white p-14 text-center dark:border-white/[0.07] dark:bg-[#141416]">
                  <PackageSearch className="mx-auto h-9 w-9 text-neutral-300 dark:text-neutral-600" />
                  <h3 className="mt-3 text-base font-semibold text-neutral-900 dark:text-white">
                    No matching tools
                  </h3>
                  <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                    Try adjusting your search or filters.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 rounded-full bg-neutral-900 px-5 py-2 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredTools.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} onOpen={openTool} />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <footer className="mt-16 border-t border-black/[0.055] py-7 dark:border-white/[0.07]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-[12px] text-neutral-400 sm:flex-row sm:px-6 dark:text-neutral-500">
          <div>
            BRTools Internal Store
            {hasSampleData ? ' · Demo catalog with sample entries' : ''}
          </div>
          <div className="flex items-center gap-4">
            <span>Binaries served externally via SharePoint &amp; GitLab</span>
            <button
              type="button"
              onClick={() => navigate('#/publish')}
              className="font-medium text-neutral-600 transition hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            >
              Publish Guide
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

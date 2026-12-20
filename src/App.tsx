import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Clock, Filter, PackageSearch, RefreshCw, Sparkles } from 'lucide-react';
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

  const storageCounts = useMemo(() => {
    let sharepoint = 0;
    let gitlab = 0;
    for (const t of tools) {
      const types = getAvailableStorageTypes(getLatestVersion(t));
      if (types.has('sharepoint')) sharepoint++;
      if (types.has('gitlab')) gitlab++;
    }
    return { sharepoint, gitlab };
  }, [tools]);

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

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {loading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-5 w-5" />
              <span>Could not load store catalog</span>
            </div>
            <p className="mt-2 text-sm opacity-90">{error}</p>
            <button
              type="button"
              onClick={() => void loadCatalog()}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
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
            <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
              <PackageSearch className="mx-auto h-10 w-10 text-slate-400" />
              <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                Tool not found
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                No tool with id <code className="font-mono">{route.id}</code> exists in the
                catalog.
              </p>
              <button
                type="button"
                onClick={() => navigate('#/')}
                className="mt-5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Back to Store
              </button>
            </div>
          )
        )}

        {!loading && !error && (route.view === 'discover' || route.view === 'catalog') && (
          <div className="space-y-8">
            {route.view === 'discover' && !hasActiveFilters && featuredTools.length > 0 && (
              <FeaturedSpotlight tools={featuredTools} onOpen={openTool} />
            )}

            {/* Quick Stats / Recently Updated on Discover */}
            {route.view === 'discover' && !hasActiveFilters && (
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                      Recently Updated
                    </h2>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      <strong className="text-teal-700 dark:text-teal-400">
                        {storageCounts.sharepoint}
                      </strong>{' '}
                      on SharePoint
                    </span>
                    <span>&middot;</span>
                    <span>
                      <strong className="text-orange-700 dark:text-orange-400">
                        {storageCounts.gitlab}
                      </strong>{' '}
                      on GitLab
                    </span>
                  </div>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {recentlyUpdatedTools.map((tool) => (
                    <ToolCard key={`recent-${tool.id}`} tool={tool} onOpen={openTool} />
                  ))}
                </div>
              </section>
            )}

            {/* Filter Toolbar + All Tools Grid */}
            <section className="space-y-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                    {route.view === 'catalog' ? (
                      <>
                        <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        <span>All Tools</span>
                      </>
                    ) : (
                      <span>Browse Store</span>
                    )}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Showing {filteredTools.length} of {tools.length} tool
                    {tools.length === 1 ? '' : 's'}
                    {hasActiveFilters ? ' matching current filters' : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Storage host filter */}
                  <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
                    {(
                      [
                        { id: 'All', label: 'All Hosts' },
                        { id: 'sharepoint', label: 'SharePoint' },
                        { id: 'gitlab', label: 'GitLab' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setStorageFilter(item.id)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                          storageFilter === item.id
                            ? 'bg-slate-900 text-white dark:bg-blue-600'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  {/* Sort */}
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                    <Filter className="h-3.5 w-3.5" />
                    <select
                      aria-label="Sort tools"
                      value={sortMode}
                      onChange={(e) => setSortMode(e.target.value as SortMode)}
                      className="bg-transparent font-medium text-slate-800 focus:outline-none dark:text-slate-100"
                    >
                      <option value="featured" className="dark:bg-slate-900">
                        Featured
                      </option>
                      <option value="recent" className="dark:bg-slate-900">
                        Newest
                      </option>
                      <option value="name" className="dark:bg-slate-900">
                        Name (A–Z)
                      </option>
                      <option value="size" className="dark:bg-slate-900">
                        Size (Largest)
                      </option>
                    </select>
                  </label>
                </div>
              </div>

              {/* Category Chips */}
              <div className="flex flex-wrap items-center gap-2">
                {(['All', ...TOOL_CATEGORIES] as const).map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600'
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
                    className="ml-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    Clear filters
                  </button>
                )}
              </div>

              {/* Cards */}
              {filteredTools.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900/50">
                  <PackageSearch className="mx-auto h-10 w-10 text-slate-400" />
                  <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
                    No matching tools
                  </h3>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Try adjusting your search query, category, or binary host filter.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredTools.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} onOpen={openTool} />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <footer className="mt-12 border-t border-slate-200/80 bg-white/70 py-6 dark:border-slate-800/80 dark:bg-slate-950/70">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8 dark:text-slate-400">
          <div>
            <strong>BRTools Internal Store</strong> &middot; Binaries served externally via
            SharePoint &amp; GitLab Registry
          </div>
          <div className="flex items-center gap-3">
            {catalog?.generatedAt && (
              <span>
                Catalog updated{' '}
                {new Date(catalog.generatedAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            )}
            <button
              type="button"
              onClick={() => navigate('#/publish')}
              className="font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Publish a Tool
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

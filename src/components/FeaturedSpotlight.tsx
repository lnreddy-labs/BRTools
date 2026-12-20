import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Sparkles,
} from 'lucide-react';
import type { ToolManifest } from '../types/catalog';
import { formatBytes, getLatestVersion, resolveAssetUrl } from '../lib/format';
import { StorageBadge } from './StorageBadge';

interface FeaturedSpotlightProps {
  tools: ToolManifest[];
  onOpen: (toolId: string) => void;
}

export function FeaturedSpotlight({ tools, onOpen }: FeaturedSpotlightProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (tools.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % tools.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [tools.length]);

  if (tools.length === 0) return null;

  const tool = tools[activeIndex % tools.length];
  const latest = getLatestVersion(tool);
  const accent = tool.accentColor ?? '#2563eb';
  const screenshot = tool.screenshots?.[0];

  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.09] dark:opacity-[0.18]"
        style={{
          background: `radial-gradient(circle at 12% 20%, ${accent}, transparent 52%), radial-gradient(circle at 90% 80%, #4f46e5, transparent 48%)`,
        }}
      />
      <div className="store-grid-pattern pointer-events-none absolute inset-0 opacity-50" />

      <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:p-10">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600/10 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
              <Sparkles className="h-3.5 w-3.5" />
              Featured Tool
            </span>
            <StorageBadge
              type={latest.storageType}
              mirrorCount={latest.mirrors?.length ?? 0}
            />
            {tool.sample && (
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300">
                Sample entry
              </span>
            )}
          </div>

          <div className="mt-5 flex items-center gap-4">
            <img
              src={resolveAssetUrl(tool.icon)}
              alt={`${tool.name} icon`}
              className="h-16 w-16 shrink-0 rounded-2xl border border-white/60 shadow-md dark:border-slate-700"
            />
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                {tool.name}
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {tool.category} &middot; {tool.owner.name} &middot; v{latest.version} &middot;{' '}
                {formatBytes(latest.sizeBytes)}
              </p>
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {tool.tagline}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={latest.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98]"
            >
              <Download className="h-4 w-4" />
              <span>Download Zip ({formatBytes(latest.sizeBytes)})</span>
              <ArrowUpRight className="h-4 w-4 opacity-80" />
            </a>
            <button
              type="button"
              onClick={() => onOpen(tool.id)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/90 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              View Details &amp; Checksum
            </button>
          </div>
        </div>

        <div className="hidden lg:block">
          {screenshot ? (
            <button
              type="button"
              onClick={() => onOpen(tool.id)}
              className="group block w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-900 shadow-lg transition hover:scale-[1.01] dark:border-slate-700"
            >
              <img
                src={resolveAssetUrl(screenshot.src)}
                alt={screenshot.caption}
                className="aspect-video w-full object-cover"
              />
            </button>
          ) : (
            <div className="flex aspect-video items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-100/70 dark:border-slate-700 dark:bg-slate-800/40">
              <img
                src={resolveAssetUrl(tool.icon)}
                alt={tool.name}
                className="h-24 w-24 opacity-80"
              />
            </div>
          )}
        </div>
      </div>

      {tools.length > 1 && (
        <div className="relative flex items-center justify-between border-t border-slate-200/60 px-6 py-3 sm:px-8 dark:border-slate-800/80">
          <div className="flex items-center gap-2">
            {tools.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Show featured tool ${item.name}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === activeIndex % tools.length
                    ? 'w-7 bg-blue-600'
                    : 'w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700 dark:hover:bg-slate-600'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous featured tool"
              onClick={() => setActiveIndex((prev) => (prev - 1 + tools.length) % tools.length)}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next featured tool"
              onClick={() => setActiveIndex((prev) => (prev + 1) % tools.length)}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

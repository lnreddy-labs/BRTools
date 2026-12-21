import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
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
    }, 9000);
    return () => window.clearInterval(timer);
  }, [tools.length]);

  if (tools.length === 0) return null;

  const tool = tools[activeIndex % tools.length];
  const latest = getLatestVersion(tool);
  const screenshot = tool.screenshots?.[0];

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-black/[0.06] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-white/[0.08] dark:bg-[#141416]">
      <div className="grid gap-8 p-7 sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-12">
        <div>
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-blue-600 dark:text-blue-400">
              Featured
            </span>
            <span className="h-1 w-1 rounded-full bg-neutral-300 dark:bg-neutral-700" />
            <StorageBadge
              type={latest.storageType}
              mirrorCount={latest.mirrors?.length ?? 0}
              subtle
            />
          </div>

          <div className="mt-5 flex items-center gap-4">
            <img
              src={resolveAssetUrl(tool.icon)}
              alt={`${tool.name} icon`}
              className="h-16 w-16 shrink-0 rounded-[22%] shadow-[0_4px_14px_rgba(0,0,0,0.08)]"
            />
            <div className="min-w-0">
              <h1 className="truncate text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-[34px] sm:leading-tight dark:text-white">
                {tool.name}
              </h1>
              <p className="mt-0.5 text-[13px] text-neutral-500 dark:text-neutral-400">
                {tool.category} &middot; v{latest.version} &middot; {formatBytes(latest.sizeBytes)}
              </p>
            </div>
          </div>

          <p className="mt-5 max-w-lg text-[16px] leading-[1.55] text-neutral-600 dark:text-neutral-300">
            {tool.tagline}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href={latest.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-2.5 text-[14px] font-medium text-white transition hover:bg-blue-700 active:scale-[0.98]"
            >
              Download
            </a>
            <button
              type="button"
              onClick={() => onOpen(tool.id)}
              className="inline-flex items-center justify-center rounded-full bg-neutral-100 px-5 py-2.5 text-[14px] font-medium text-neutral-800 transition hover:bg-neutral-200/80 active:scale-[0.98] dark:bg-white/[0.08] dark:text-neutral-100 dark:hover:bg-white/[0.14]"
            >
              Details
            </button>
          </div>
        </div>

        <div className="hidden lg:block">
          {screenshot ? (
            <button
              type="button"
              onClick={() => onOpen(tool.id)}
              className="block w-full overflow-hidden rounded-2xl border border-black/[0.06] bg-neutral-950 shadow-[0_12px_36px_rgba(0,0,0,0.12)] transition duration-300 hover:scale-[1.015] dark:border-white/[0.08]"
            >
              <img
                src={resolveAssetUrl(screenshot.src)}
                alt={screenshot.caption}
                className="aspect-video w-full object-cover"
              />
            </button>
          ) : (
            <div className="flex aspect-video items-center justify-center rounded-2xl bg-neutral-100 dark:bg-white/[0.04]">
              <img
                src={resolveAssetUrl(tool.icon)}
                alt={tool.name}
                className="h-24 w-24 rounded-[22%] shadow-lg"
              />
            </div>
          )}
        </div>
      </div>

      {tools.length > 1 && (
        <div className="flex items-center justify-between px-7 pb-5 sm:px-10">
          <div className="flex items-center gap-1.5">
            {tools.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Show featured tool ${item.name}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeIndex % tools.length
                    ? 'w-6 bg-neutral-900 dark:bg-white'
                    : 'w-1.5 bg-neutral-300 hover:bg-neutral-400 dark:bg-neutral-700 dark:hover:bg-neutral-500'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous featured tool"
              onClick={() => setActiveIndex((prev) => (prev - 1 + tools.length) % tools.length)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next featured tool"
              onClick={() => setActiveIndex((prev) => (prev + 1) % tools.length)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

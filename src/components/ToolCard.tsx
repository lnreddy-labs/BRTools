import { ArrowUpRight, Download } from 'lucide-react';
import type { ToolManifest } from '../types/catalog';
import {
  formatBytes,
  getLatestVersion,
  isRecentlyUpdated,
  resolveAssetUrl,
} from '../lib/format';
import { StorageBadge } from './StorageBadge';

interface ToolCardProps {
  tool: ToolManifest;
  onOpen: (toolId: string) => void;
}

export function ToolCard({ tool, onOpen }: ToolCardProps) {
  const latest = getLatestVersion(tool);
  const isNew = isRecentlyUpdated(latest.releaseDate, 14);
  const mirrorCount = latest.mirrors?.length ?? 0;

  return (
    <article
      onClick={() => onOpen(tool.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(tool.id);
        }
      }}
      role="button"
      tabIndex={0}
      className="group relative flex cursor-pointer flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/60"
    >
      <div className="flex items-start gap-4">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-slate-100 bg-slate-100 shadow-xs dark:border-slate-800 dark:bg-slate-800">
          <img
            src={resolveAssetUrl(tool.icon)}
            alt={`${tool.name} icon`}
            className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-base font-semibold text-slate-900 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
              {tool.name}
            </h3>
            {isNew && (
              <span className="shrink-0 rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                New
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
            {tool.category} &middot; {tool.owner.name}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <StorageBadge type={latest.storageType} mirrorCount={mirrorCount} compact />
            {tool.sample && (
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300">
                Sample
              </span>
            )}
          </div>
        </div>
      </div>

      <p className="mt-4 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {tool.tagline}
      </p>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5 dark:border-slate-800">
        <div className="min-w-0 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono font-medium text-slate-700 dark:text-slate-200">
            v{latest.version}
          </span>
          <span className="mx-1.5">&middot;</span>
          <span>{formatBytes(latest.sizeBytes)}</span>
        </div>

        <a
          href={latest.downloadUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          title={`Open external download on ${latest.storageType}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 active:scale-[0.97]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Get</span>
          <ArrowUpRight className="h-3 w-3 opacity-80" />
        </a>
      </div>
    </article>
  );
}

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
      className="group flex cursor-pointer flex-col rounded-3xl border border-black/[0.055] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition duration-200 hover:border-black/[0.1] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-white/[0.07] dark:bg-[#141416] dark:hover:border-white/[0.14]"
    >
      <div className="flex items-center gap-3.5">
        <img
          src={resolveAssetUrl(tool.icon)}
          alt={`${tool.name} icon`}
          className="h-12 w-12 shrink-0 rounded-[22%] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition duration-200 group-hover:scale-[1.04]"
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-[15px] font-semibold tracking-[-0.015em] text-neutral-950 dark:text-white">
              {tool.name}
            </h3>
            {isNew && (
              <span
                title="Updated in the last 14 days"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500"
              />
            )}
          </div>
          <p className="truncate text-[12px] text-neutral-500 dark:text-neutral-400">
            {tool.category} &middot; {tool.owner.name}
          </p>
        </div>

        <a
          href={latest.downloadUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          title={`Download from ${latest.storageType}`}
          className="shrink-0 rounded-full bg-neutral-100 px-4 py-1.5 text-[12px] font-semibold text-blue-600 transition hover:bg-blue-600 hover:text-white active:scale-[0.96] dark:bg-white/[0.09] dark:text-blue-400 dark:hover:bg-blue-500 dark:hover:text-white"
        >
          Get
        </a>
      </div>

      <p className="mt-3.5 line-clamp-2 flex-1 text-[13.5px] leading-[1.5] text-neutral-600 dark:text-neutral-400">
        {tool.tagline}
      </p>

      <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-black/[0.045] dark:border-white/[0.06]">
        <StorageBadge type={latest.storageType} mirrorCount={mirrorCount} subtle />
        <span className="text-[12px] text-neutral-400 dark:text-neutral-500">
          v{latest.version} &middot; {formatBytes(latest.sizeBytes)}
        </span>
      </div>
    </article>
  );
}

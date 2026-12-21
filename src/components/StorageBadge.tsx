import type { StorageType } from '../types/catalog';
import { STORAGE_META } from '../lib/storage';

interface StorageBadgeProps {
  type: StorageType;
  mirrorCount?: number;
  subtle?: boolean;
}

export function StorageBadge({ type, mirrorCount = 0, subtle = false }: StorageBadgeProps) {
  const meta = STORAGE_META[type];

  if (subtle) {
    return (
      <span
        title={meta.authHint}
        className="inline-flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400"
      >
        <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
        <span>{meta.shortLabel}</span>
        {mirrorCount > 0 && (
          <span className="text-neutral-400 dark:text-neutral-500">+{mirrorCount}</span>
        )}
      </span>
    );
  }

  return (
    <span
      title={meta.authHint}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${meta.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {meta.label}
      {mirrorCount > 0 && <span className="opacity-70">+{mirrorCount} mirror{mirrorCount > 1 ? 's' : ''}</span>}
    </span>
  );
}

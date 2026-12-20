import type { StorageType } from '../types/catalog';
import { STORAGE_META } from '../lib/storage';

interface StorageBadgeProps {
  type: StorageType;
  mirrorCount?: number;
  compact?: boolean;
}

export function StorageBadge({ type, mirrorCount = 0, compact = false }: StorageBadgeProps) {
  const meta = STORAGE_META[type];
  return (
    <span
      title={meta.authHint}
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
      } ${meta.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {compact ? meta.shortLabel : meta.label}
      {mirrorCount > 0 && (
        <span className="opacity-75">+{mirrorCount} mirror{mirrorCount > 1 ? 's' : ''}</span>
      )}
    </span>
  );
}

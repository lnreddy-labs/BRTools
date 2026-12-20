import type { StorageType } from '../types/catalog';

export interface StorageMeta {
  id: StorageType;
  label: string;
  shortLabel: string;
  authHint: string;
  badgeClass: string;
  dotClass: string;
}

export const STORAGE_META: Record<StorageType, StorageMeta> = {
  sharepoint: {
    id: 'sharepoint',
    label: 'SharePoint',
    shortLabel: 'SharePoint',
    authHint: 'Hosted externally on SharePoint — uses your Microsoft 365 login.',
    badgeClass:
      'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800/70',
    dotClass: 'bg-teal-500',
  },
  gitlab: {
    id: 'gitlab',
    label: 'GitLab Registry',
    shortLabel: 'GitLab',
    authHint: 'Hosted externally in GitLab Generic Package Registry — uses your GitLab login.',
    badgeClass:
      'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800/70',
    dotClass: 'bg-orange-500',
  },
  direct: {
    id: 'direct',
    label: 'Direct URL',
    shortLabel: 'Direct',
    authHint: 'Hosted on an external corporate binary host separate from this portal.',
    badgeClass:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    dotClass: 'bg-slate-500',
  },
};

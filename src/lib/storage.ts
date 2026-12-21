import type { StorageType } from '../types/catalog';

export interface StorageMeta {
  id: StorageType;
  label: string;
  shortLabel: string;
  authHint: string;
  dotClass: string;
  textClass: string;
  badgeClass: string;
}

export const STORAGE_META: Record<StorageType, StorageMeta> = {
  sharepoint: {
    id: 'sharepoint',
    label: 'SharePoint',
    shortLabel: 'SharePoint',
    authHint: 'Hosted externally on SharePoint — uses your Microsoft 365 login.',
    dotClass: 'bg-teal-500',
    textClass: 'text-teal-700 dark:text-teal-400',
    badgeClass:
      'bg-teal-500/[0.08] text-teal-700 dark:bg-teal-400/[0.12] dark:text-teal-300',
  },
  gitlab: {
    id: 'gitlab',
    label: 'GitLab Registry',
    shortLabel: 'GitLab',
    authHint: 'Hosted externally in GitLab Generic Package Registry — uses your GitLab login.',
    dotClass: 'bg-orange-500',
    textClass: 'text-orange-700 dark:text-orange-400',
    badgeClass:
      'bg-orange-500/[0.08] text-orange-700 dark:bg-orange-400/[0.12] dark:text-orange-300',
  },
  direct: {
    id: 'direct',
    label: 'Direct URL',
    shortLabel: 'Direct',
    authHint: 'Hosted on an external corporate binary host separate from this portal.',
    dotClass: 'bg-neutral-400',
    textClass: 'text-neutral-600 dark:text-neutral-400',
    badgeClass:
      'bg-neutral-500/[0.08] text-neutral-700 dark:bg-white/[0.08] dark:text-neutral-300',
  },
};

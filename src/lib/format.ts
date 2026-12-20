import type { ToolManifest, ToolVersion } from '../types/catalog';

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, exp);
  const decimals = exp >= 3 ? 2 : exp >= 2 ? 1 : 0;
  return `${value.toFixed(decimals)} ${units[exp]}`;
}

export function formatDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function isRecentlyUpdated(isoDate: string, withinDays = 14): boolean {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return false;
  const now = new Date();
  const diffMs = now.getTime() - parsed.getTime();
  return diffMs >= -86_400_000 && diffMs <= withinDays * 86_400_000;
}

export function getLatestVersion(tool: ToolManifest): ToolVersion {
  return (
    tool.versions.find((v) => v.version === tool.latestVersion) ?? tool.versions[0]
  );
}

export function resolveAssetUrl(assetPath: string): string {
  if (/^https?:\/\//i.test(assetPath)) return assetPath;
  return `./${assetPath.replace(/^\.?\//, '')}`;
}

export function getVerifyCommand(version: ToolVersion, toolId: string): string {
  const fileName = version.fileName || `${toolId}-${version.version}.zip`;
  return `Get-FileHash ".\\${fileName}" -Algorithm SHA256 | Select-Object -ExpandProperty Hash`;
}

export function getAvailableStorageTypes(version: ToolVersion): Set<string> {
  const types = new Set<string>([version.storageType]);
  if (version.mirrors) {
    for (const mirror of version.mirrors) {
      types.add(mirror.storageType);
    }
  }
  return types;
}

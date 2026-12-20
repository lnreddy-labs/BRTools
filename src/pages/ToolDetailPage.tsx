import { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  HardDrive,
  Info,
  Mail,
  ShieldCheck,
  Tag,
  Terminal,
  X,
} from 'lucide-react';
import type { ToolManifest } from '../types/catalog';
import {
  formatBytes,
  formatDate,
  getLatestVersion,
  getVerifyCommand,
  resolveAssetUrl,
} from '../lib/format';
import { STORAGE_META } from '../lib/storage';
import { StorageBadge } from '../components/StorageBadge';
import { CopyButton } from '../components/CopyButton';

interface ToolDetailPageProps {
  tool: ToolManifest;
  onBack: () => void;
}

export function ToolDetailPage({ tool, onBack }: ToolDetailPageProps) {
  const latest = getLatestVersion(tool);
  const [expandedVersion, setExpandedVersion] = useState<string>(latest.version);
  const [lightboxSrc, setLightboxSrc] = useState<{ src: string; caption: string } | null>(null);
  const latestStorage = STORAGE_META[latest.storageType];
  const verifyCmd = getVerifyCommand(latest, tool.id);
  const shareUrl = window.location.href;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Store</span>
        </button>

        <CopyButton text={shareUrl} label="Copy Store Link" copiedLabel="Link Copied" />
      </div>

      {/* Hero header */}
      <section className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <img
              src={resolveAssetUrl(tool.icon)}
              alt={`${tool.name} icon`}
              className="h-24 w-24 shrink-0 rounded-3xl border border-slate-200/80 shadow-md dark:border-slate-700"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                  {tool.name}
                </h1>
                {tool.sample && (
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300">
                    Sample Entry
                  </span>
                )}
              </div>

              <p className="mt-1.5 max-w-2xl text-base text-slate-600 dark:text-slate-300">
                {tool.tagline}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {tool.category}
                </span>
                {tool.platforms.map((p) => (
                  <span
                    key={p}
                    className="rounded-full border border-slate-200 px-2.5 py-1 dark:border-slate-700"
                  >
                    {p}
                  </span>
                ))}
                <StorageBadge
                  type={latest.storageType}
                  mirrorCount={latest.mirrors?.length ?? 0}
                />
              </div>
            </div>
          </div>

          {/* Primary Download CTA */}
          <div className="flex w-full flex-col gap-2.5 sm:w-auto lg:min-w-[260px]">
            <a
              href={latest.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98]"
            >
              <Download className="h-4 w-4" />
              <span>Download v{latest.version}</span>
              <ArrowUpRight className="h-4 w-4 opacity-80" />
            </a>
            <div className="flex items-center justify-between px-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <HardDrive className="h-3.5 w-3.5" />
                {formatBytes(latest.sizeBytes)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(latest.releaseDate)}
              </span>
            </div>

            {latest.mirrors && latest.mirrors.length > 0 && (
              <div className="mt-1 space-y-1.5 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Alternate Mirror
                </div>
                {latest.mirrors.map((mirror, idx) => (
                  <a
                    key={idx}
                    href={mirror.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/50 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-blue-600"
                  >
                    <span className="truncate">
                      {mirror.label || STORAGE_META[mirror.storageType].label}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* External host notice */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
          <div className="min-w-0 flex-1">
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              Separate Download Host:
            </span>{' '}
            {latestStorage.authHint}
            <div className="mt-1 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {latest.downloadUrl}
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.65fr_1fr]">
        {/* Left column */}
        <div className="space-y-6">
          {/* Screenshots */}
          {tool.screenshots && tool.screenshots.length > 0 && (
            <section className="rounded-3xl border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Preview</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-1">
                {tool.screenshots.map((shot) => (
                  <figure key={shot.src} className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setLightboxSrc(shot)}
                      className="block w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 transition hover:opacity-95 dark:border-slate-700"
                    >
                      <img
                        src={resolveAssetUrl(shot.src)}
                        alt={shot.caption}
                        className="aspect-video w-full object-cover"
                      />
                    </button>
                    <figcaption className="text-xs text-slate-500 dark:text-slate-400">
                      {shot.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          {/* Description */}
          <section className="rounded-3xl border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">About</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {tool.description}
            </p>

            {latest.installInstructions && (
              <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <Terminal className="h-3.5 w-3.5" />
                  Install / Extract Instructions
                </div>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">
                  {latest.installInstructions}
                </p>
              </div>
            )}

            {tool.tags && tool.tags.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Tag className="h-3.5 w-3.5 text-slate-400" />
                {tool.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Version History */}
          <section className="rounded-3xl border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Version History &amp; Release Notes
            </h2>
            <div className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {tool.versions.map((ver) => {
                const isExpanded = expandedVersion === ver.version;
                const isCurrent = ver.version === tool.latestVersion;
                return (
                  <div key={ver.version} className="p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setExpandedVersion(isExpanded ? '' : ver.version)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                              v{ver.version}
                            </span>
                            {isCurrent && (
                              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                                Latest
                              </span>
                            )}
                            <StorageBadge type={ver.storageType} compact />
                          </div>
                          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {formatDate(ver.releaseDate)} &middot; {formatBytes(ver.sizeBytes)}
                          </div>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                        )}
                      </button>

                      <a
                        href={ver.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:text-blue-400"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download</span>
                      </a>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 space-y-3 border-t border-slate-100 pt-3 dark:border-slate-800/70">
                        <div className="whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {ver.releaseNotes}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-semibold">SHA-256:</span>
                          <code className="max-w-full break-all rounded bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                            {ver.sha256}
                          </code>
                          <CopyButton text={ver.sha256} label="Copy" />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right column */}
        <aside className="space-y-6">
          {/* Integrity Verification */}
          <section className="rounded-3xl border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Verify Download
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              After downloading the zip, verify its SHA-256 hash matches the catalog before
              extracting or running binaries.
            </p>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  SHA-256 (v{latest.version})
                </span>
                <CopyButton text={latest.sha256} label="Copy hash" />
              </div>
              <code className="block break-all rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                {latest.sha256}
              </code>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  PowerShell Verify
                </span>
                <CopyButton text={verifyCmd} label="Copy command" />
              </div>
              <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-950 p-3 text-[11px] text-slate-200 dark:border-slate-800">
                <code>{verifyCmd}</code>
              </pre>
            </div>
          </section>

          {/* Publisher & Links */}
          <section className="rounded-3xl border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Publisher &amp; Support
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Owner</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">
                  {tool.owner.name}
                  {tool.owner.team ? ` (${tool.owner.team})` : ''}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Contact</dt>
                <dd>
                  <a
                    href={`mailto:${tool.owner.contact}`}
                    className="inline-flex items-center gap-1.5 text-blue-600 hover:underline dark:text-blue-400"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>{tool.owner.contact}</span>
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Package ID</dt>
                <dd className="font-mono text-xs text-slate-700 dark:text-slate-300">{tool.id}</dd>
              </div>
            </dl>

            {(tool.repoUrl || tool.issueTrackerUrl || tool.docsUrl) && (
              <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                {tool.repoUrl && (
                  <a
                    href={tool.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <span>Source Repository</span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                  </a>
                )}
                {tool.issueTrackerUrl && (
                  <a
                    href={tool.issueTrackerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <span>Report Bug / Request Feature</span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                  </a>
                )}
                {tool.docsUrl && (
                  <a
                    href={tool.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <span>Documentation</span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                  </a>
                )}
              </div>
            )}
          </section>
        </aside>
      </div>

      {/* Lightbox modal */}
      {lightboxSrc && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxSrc(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl rounded-2xl bg-slate-900 p-3 shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close preview"
              onClick={() => setLightboxSrc(null)}
              className="absolute right-4 top-4 rounded-full bg-black/60 p-2 text-white hover:bg-black/80"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={resolveAssetUrl(lightboxSrc.src)}
              alt={lightboxSrc.caption}
              className="w-full rounded-xl"
            />
            <p className="mt-2 px-1 text-center text-xs text-slate-300">{lightboxSrc.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
}

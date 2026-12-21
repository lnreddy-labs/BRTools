import { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Mail,
  ShieldCheck,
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
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 rounded-full py-1.5 pl-1 pr-3 text-[13px] font-medium text-neutral-500 transition hover:bg-neutral-200/60 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-white/[0.08] dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Store</span>
        </button>

        <CopyButton text={shareUrl} label="Share" copiedLabel="Copied" />
      </div>

      {/* Apple App Store-style Hero Card */}
      <section className="rounded-[28px] border border-black/[0.06] bg-white p-7 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-9 dark:border-white/[0.08] dark:bg-[#141416]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <img
              src={resolveAssetUrl(tool.icon)}
              alt={`${tool.name} icon`}
              className="h-24 w-24 shrink-0 rounded-[22%] shadow-[0_8px_24px_rgba(0,0,0,0.1)]"
            />
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-[32px] sm:leading-tight dark:text-white">
                {tool.name}
              </h1>
              <p className="mt-1 text-[15px] text-neutral-500 dark:text-neutral-400">
                {tool.owner.name}
                {tool.owner.team ? ` · ${tool.owner.team}` : ''}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a
                  href={latest.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-6 py-2 text-[14px] font-medium text-white transition hover:bg-blue-700 active:scale-[0.98]"
                >
                  <span>Download</span>
                  <ArrowUpRight className="h-4 w-4 opacity-80" />
                </a>
                {latest.mirrors?.map((mirror, idx) => (
                  <a
                    key={idx}
                    href={mirror.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-4 py-2 text-[13px] font-medium text-neutral-700 transition hover:bg-neutral-200/80 dark:bg-white/[0.08] dark:text-neutral-200 dark:hover:bg-white/[0.14]"
                  >
                    <span>{mirror.label || STORAGE_META[mirror.storageType].shortLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Hairline 4-column summary strip (Apple App Store style) */}
        <dl className="mt-8 grid grid-cols-2 gap-y-4 border-t border-black/[0.06] pt-6 sm:grid-cols-4 sm:divide-x sm:divide-black/[0.06] dark:border-white/[0.08] dark:sm:divide-white/[0.08]">
          <div className="sm:pr-6">
            <dt className="text-[11px] font-medium uppercase tracking-[0.06em] text-neutral-400">
              Version
            </dt>
            <dd className="mt-1 font-mono text-[15px] font-semibold text-neutral-900 dark:text-white">
              {latest.version}
            </dd>
          </div>
          <div className="sm:px-6">
            <dt className="text-[11px] font-medium uppercase tracking-[0.06em] text-neutral-400">
              Size
            </dt>
            <dd className="mt-1 text-[15px] font-semibold text-neutral-900 dark:text-white">
              {formatBytes(latest.sizeBytes)}
            </dd>
          </div>
          <div className="sm:px-6">
            <dt className="text-[11px] font-medium uppercase tracking-[0.06em] text-neutral-400">
              Updated
            </dt>
            <dd className="mt-1 text-[15px] font-semibold text-neutral-900 dark:text-white">
              {formatDate(latest.releaseDate)}
            </dd>
          </div>
          <div className="sm:pl-6">
            <dt className="text-[11px] font-medium uppercase tracking-[0.06em] text-neutral-400">
              Hosted On
            </dt>
            <dd className="mt-1.5">
              <StorageBadge type={latest.storageType} />
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-[12px] text-neutral-400 dark:text-neutral-500">
          {latestStorage.authHint} Download URL is external and separate from this portal.
          {tool.sample ? ' · Sample demo entry.' : ''}
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Left column */}
        <div className="space-y-6">
          {tool.screenshots && tool.screenshots.length > 0 && (
            <section className="rounded-3xl border border-black/[0.06] bg-white p-6 sm:p-7 dark:border-white/[0.08] dark:bg-[#141416]">
              <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-neutral-950 dark:text-white">
                Preview
              </h2>
              <div className="mt-4 space-y-2">
                {tool.screenshots.map((shot) => (
                  <figure key={shot.src} className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setLightboxSrc(shot)}
                      className="block w-full overflow-hidden rounded-2xl border border-black/[0.06] bg-neutral-950 shadow-sm transition hover:opacity-95 dark:border-white/[0.08]"
                    >
                      <img
                        src={resolveAssetUrl(shot.src)}
                        alt={shot.caption}
                        className="aspect-video w-full object-cover"
                      />
                    </button>
                    <figcaption className="text-[12px] text-neutral-400 dark:text-neutral-500">
                      {shot.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          <section className="rounded-3xl border border-black/[0.06] bg-white p-6 sm:p-7 dark:border-white/[0.08] dark:bg-[#141416]">
            <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-neutral-950 dark:text-white">
              About
            </h2>
            <p className="mt-3 whitespace-pre-line text-[14.5px] leading-[1.65] text-neutral-600 dark:text-neutral-300">
              {tool.description}
            </p>

            {latest.installInstructions && (
              <div className="mt-5 rounded-2xl bg-[#f5f5f7] p-4 dark:bg-white/[0.05]">
                <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-400">
                  Install Instructions
                </div>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-neutral-700 dark:text-neutral-200">
                  {latest.installInstructions}
                </p>
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-black/[0.06] bg-white p-6 sm:p-7 dark:border-white/[0.08] dark:bg-[#141416]">
            <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-neutral-950 dark:text-white">
              Version History
            </h2>
            <div className="mt-4 divide-y divide-black/[0.06] dark:divide-white/[0.07]">
              {tool.versions.map((ver) => {
                const isExpanded = expandedVersion === ver.version;
                const isCurrent = ver.version === tool.latestVersion;
                return (
                  <div key={ver.version} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setExpandedVersion(isExpanded ? '' : ver.version)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[14px] font-semibold text-neutral-950 dark:text-white">
                              v{ver.version}
                            </span>
                            {isCurrent && (
                              <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                                Current
                              </span>
                            )}
                            <StorageBadge type={ver.storageType} subtle />
                          </div>
                          <div className="mt-0.5 text-[12px] text-neutral-400 dark:text-neutral-500">
                            {formatDate(ver.releaseDate)} &middot; {formatBytes(ver.sizeBytes)}
                          </div>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 shrink-0 text-neutral-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0 text-neutral-400" />
                        )}
                      </button>

                      <a
                        href={ver.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 rounded-full bg-neutral-100 px-3.5 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-600 hover:text-white dark:bg-white/[0.08] dark:text-blue-400 dark:hover:bg-blue-500 dark:hover:text-white"
                      >
                        Get
                      </a>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 space-y-3 pl-0.5">
                        <div className="whitespace-pre-line text-[13.5px] leading-relaxed text-neutral-600 dark:text-neutral-300">
                          {ver.releaseNotes}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-neutral-400">
                          <span>SHA-256:</span>
                          <code className="max-w-full break-all rounded-md bg-neutral-100 px-2 py-0.5 text-neutral-600 dark:bg-white/[0.06] dark:text-neutral-300">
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
          <section className="rounded-3xl border border-black/[0.06] bg-white p-6 dark:border-white/[0.08] dark:bg-[#141416]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-[15px] font-semibold text-neutral-950 dark:text-white">
                Verify Checksum
              </h2>
            </div>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-neutral-500 dark:text-neutral-400">
              Confirm the downloaded zip matches this SHA-256 hash before extracting.
            </p>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[11px] font-medium text-neutral-400">SHA-256</span>
                <CopyButton text={latest.sha256} label="Copy" />
              </div>
              <code className="block break-all rounded-xl bg-[#f5f5f7] p-3 text-[11px] text-neutral-700 dark:bg-black/40 dark:text-neutral-300">
                {latest.sha256}
              </code>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[11px] font-medium text-neutral-400">PowerShell</span>
                <CopyButton text={verifyCmd} label="Copy" />
              </div>
              <pre className="overflow-x-auto rounded-xl bg-neutral-950 p-3 text-[11px] text-neutral-200">
                <code>{verifyCmd}</code>
              </pre>
            </div>
          </section>

          <section className="rounded-3xl border border-black/[0.06] bg-white p-6 dark:border-white/[0.08] dark:bg-[#141416]">
            <h2 className="text-[15px] font-semibold text-neutral-950 dark:text-white">
              Information
            </h2>
            <dl className="mt-4 divide-y divide-black/[0.05] text-[13px] dark:divide-white/[0.06]">
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-neutral-400">Category</dt>
                <dd className="font-medium text-neutral-800 dark:text-neutral-200">
                  {tool.category}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-neutral-400">Platform</dt>
                <dd className="font-medium text-neutral-800 dark:text-neutral-200">
                  {tool.platforms.join(', ')}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-neutral-400">Package ID</dt>
                <dd className="font-mono text-[12px] text-neutral-700 dark:text-neutral-300">
                  {tool.id}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-neutral-400">Contact</dt>
                <dd>
                  <a
                    href={`mailto:${tool.owner.contact}`}
                    className="inline-flex items-center gap-1 text-blue-600 hover:underline dark:text-blue-400"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span className="truncate">{tool.owner.contact}</span>
                  </a>
                </dd>
              </div>
            </dl>

            {(tool.repoUrl || tool.issueTrackerUrl || tool.docsUrl) && (
              <div className="mt-4 flex flex-col gap-1.5 border-t border-black/[0.05] pt-4 dark:border-white/[0.06]">
                {tool.repoUrl && (
                  <a
                    href={tool.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium text-blue-600 transition hover:bg-neutral-100 dark:text-blue-400 dark:hover:bg-white/[0.06]"
                  >
                    <span>Source Repository</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-70" />
                  </a>
                )}
                {tool.issueTrackerUrl && (
                  <a
                    href={tool.issueTrackerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium text-blue-600 transition hover:bg-neutral-100 dark:text-blue-400 dark:hover:bg-white/[0.06]"
                  >
                    <span>Report Issue</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-70" />
                  </a>
                )}
                {tool.docsUrl && (
                  <a
                    href={tool.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium text-blue-600 transition hover:bg-neutral-100 dark:text-blue-400 dark:hover:bg-white/[0.06]"
                  >
                    <span>Documentation</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-70" />
                  </a>
                )}
              </div>
            )}
          </section>
        </aside>
      </div>

      {/* Lightbox */}
      {lightboxSrc && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxSrc(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl rounded-3xl bg-neutral-950 p-3 shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close preview"
              onClick={() => setLightboxSrc(null)}
              className="absolute right-5 top-5 rounded-full bg-black/60 p-2 text-white backdrop-blur hover:bg-black/80"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={resolveAssetUrl(lightboxSrc.src)}
              alt={lightboxSrc.caption}
              className="w-full rounded-2xl"
            />
            <p className="mt-2.5 px-2 text-center text-xs text-neutral-400">
              {lightboxSrc.caption}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

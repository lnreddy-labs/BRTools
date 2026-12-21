import { useMemo, useState } from 'react';
import { TOOL_CATEGORIES, type StorageType, type ToolCategory } from '../types/catalog';
import { CopyButton } from '../components/CopyButton';

const SHAREPOINT_CMD = `.\\scripts\\publish-sharepoint.ps1 \`
  -ZipPath ".\\dist\\my-tool-1.0.0.zip" \`
  -ToolId "my-tool" \`
  -Version "1.0.0" \`
  -TenantId "<entra-tenant-id>" \`
  -ClientId "<app-registration-client-id>" \`
  -ClientSecret $env:SP_CLIENT_SECRET \`
  -SiteId "<sharepoint-site-id>" \`
  -DriveId "<document-library-drive-id>"`;

const GITLAB_CMD = `.\\scripts\\publish-gitlab.ps1 \`
  -ZipPath ".\\dist\\my-tool-1.0.0.zip" \`
  -ToolId "my-tool" \`
  -Version "1.0.0" \`
  -GitLabUrl "https://gitlab.company.example" \`
  -ProjectId "123" \`
  -Token $env:GITLAB_TOKEN`;

const PACKAGE_CMD = `.\\scripts\\package-tool.ps1 \`
  -SourceDir ".\\build\\MyTool" \`
  -ToolId "my-tool" \`
  -Version "1.0.0" \`
  -OutDir ".\\release"`;

const INPUT_CLASS =
  'mt-1.5 w-full rounded-xl bg-[#f5f5f7] px-3.5 py-2 text-[13.5px] text-neutral-900 placeholder:text-neutral-400 transition focus:bg-neutral-200/70 focus:outline-none dark:bg-white/[0.06] dark:text-white dark:focus:bg-white/[0.1]';

export function PublishGuidePage() {
  const [id, setId] = useState('my-tool');
  const [name, setName] = useState('My Internal Tool');
  const [tagline, setTagline] = useState('Short one-line summary of what this tool does');
  const [category, setCategory] = useState<ToolCategory>('Utilities');
  const [ownerName, setOwnerName] = useState('Platform Team');
  const [ownerContact, setOwnerContact] = useState('platform@company.example');
  const [version, setVersion] = useState('1.0.0');
  const [storageType, setStorageType] = useState<StorageType>('sharepoint');
  const [downloadUrl, setDownloadUrl] = useState(
    'https://company.sharepoint.com/sites/BRTools/Releases/my-tool/1.0.0/my-tool-1.0.0.zip?download=1',
  );
  const [sizeBytes, setSizeBytes] = useState('52428800');
  const [sha256, setSha256] = useState(
    '0000000000000000000000000000000000000000000000000000000000000000',
  );
  const [releaseNotes, setReleaseNotes] = useState('- Initial internal release');

  const today = new Date().toISOString().slice(0, 10);

  const generatedJson = useMemo(() => {
    const cleanId = id.trim() || 'my-tool';
    const parsedSize = Number.parseInt(sizeBytes, 10);
    const manifest = {
      id: cleanId,
      name: name.trim() || 'My Internal Tool',
      tagline: tagline.trim() || 'Short description of this tool',
      description: 'Replace with a detailed description and usage notes.',
      category,
      tags: ['windows'],
      owner: {
        name: ownerName.trim() || 'Owner Name',
        contact: ownerContact.trim() || 'owner@company.example',
      },
      icon: `icons/${cleanId}.svg`,
      platforms: ['Windows x64'],
      latestVersion: version.trim() || '1.0.0',
      versions: [
        {
          version: version.trim() || '1.0.0',
          releaseDate: today,
          storageType,
          downloadUrl: downloadUrl.trim(),
          fileName: `${cleanId}-${version.trim() || '1.0.0'}.zip`,
          sizeBytes: Number.isFinite(parsedSize) && parsedSize > 0 ? parsedSize : 1,
          sha256: sha256.trim(),
          releaseNotes,
          installInstructions: 'Extract the zip to a local folder and launch the executable.',
        },
      ],
    };
    return JSON.stringify(manifest, null, 2);
  }, [
    id,
    name,
    tagline,
    category,
    ownerName,
    ownerContact,
    version,
    storageType,
    downloadUrl,
    sizeBytes,
    sha256,
    releaseNotes,
    today,
  ]);

  const handleStoragePreset = (nextType: StorageType) => {
    setStorageType(nextType);
    const slug = id.trim() || 'my-tool';
    const ver = version.trim() || '1.0.0';
    if (nextType === 'sharepoint') {
      setDownloadUrl(
        `https://company.sharepoint.com/sites/BRTools/Releases/${slug}/${ver}/${slug}-${ver}.zip?download=1`,
      );
    } else if (nextType === 'gitlab') {
      setDownloadUrl(
        `https://gitlab.company.example/api/v4/projects/<PROJECT_ID>/packages/generic/${slug}/${ver}/${slug}-${ver}.zip`,
      );
    } else {
      setDownloadUrl(`https://files.company.example/brtools/${slug}/${ver}/${slug}-${ver}.zip`);
    }
  };

  return (
    <div className="space-y-8">
      <section className="space-y-6 px-1">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-neutral-950 dark:text-white">
            Publish a Tool
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-neutral-500 dark:text-neutral-400">
            Zipped binaries stay completely separate from this portal — host them in SharePoint
            for M365 SSO, in GitLab Package Registry, or mirror both.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {/* Step 1 */}
          <div className="flex flex-col rounded-3xl border border-black/[0.06] bg-white p-6 dark:border-white/[0.08] dark:bg-[#141416]">
            <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-400">
              Step 1
            </div>
            <h2 className="mt-1 text-[16px] font-semibold text-neutral-950 dark:text-white">
              Package &amp; Hash
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-500 dark:text-neutral-400">
              Zip your build output and compute byte size plus SHA-256. Never overwrite existing
              versions.
            </p>
            <div className="mt-auto pt-4">
              <div className="mb-2 flex justify-end">
                <CopyButton text={PACKAGE_CMD} label="Copy" />
              </div>
              <pre className="h-[172px] overflow-x-auto rounded-2xl bg-neutral-950 p-3.5 text-[11px] leading-relaxed text-neutral-200">
                <code>{PACKAGE_CMD}</code>
              </pre>
            </div>
          </div>

          {/* Step 2A */}
          <div className="flex flex-col rounded-3xl border border-black/[0.06] bg-white p-6 dark:border-white/[0.08] dark:bg-[#141416]">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-teal-600 dark:text-teal-400">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
              Step 2A
            </div>
            <h2 className="mt-1 text-[16px] font-semibold text-neutral-950 dark:text-white">
              Upload to SharePoint
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-500 dark:text-neutral-400">
              Chunked Graph API upload session handles 1 GB+ zips and appends{' '}
              <code>?download=1</code>.
            </p>
            <div className="mt-auto pt-4">
              <div className="mb-2 flex justify-end">
                <CopyButton text={SHAREPOINT_CMD} label="Copy" />
              </div>
              <pre className="h-[172px] overflow-x-auto rounded-2xl bg-neutral-950 p-3.5 text-[11px] leading-relaxed text-neutral-200">
                <code>{SHAREPOINT_CMD}</code>
              </pre>
            </div>
          </div>

          {/* Step 2B */}
          <div className="flex flex-col rounded-3xl border border-black/[0.06] bg-white p-6 dark:border-white/[0.08] dark:bg-[#141416]">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-orange-600 dark:text-orange-400">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
              Step 2B
            </div>
            <h2 className="mt-1 text-[16px] font-semibold text-neutral-950 dark:text-white">
              Upload to GitLab
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-500 dark:text-neutral-400">
              Push immutable packages to GitLab Generic Registry locally or via{' '}
              <code>CI_JOB_TOKEN</code>.
            </p>
            <div className="mt-auto pt-4">
              <div className="mb-2 flex justify-end">
                <CopyButton text={GITLAB_CMD} label="Copy" />
              </div>
              <pre className="h-[172px] overflow-x-auto rounded-2xl bg-neutral-950 p-3.5 text-[10.5px] leading-relaxed text-neutral-200">
                <code>{GITLAB_CMD}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Manifest Generator */}
      <section className="rounded-[28px] border border-black/[0.06] bg-white p-6 sm:p-8 dark:border-white/[0.08] dark:bg-[#141416]">
        <div>
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-neutral-950 dark:text-white">
            Manifest Generator
          </h2>
          <p className="mt-1 text-[13px] text-neutral-500 dark:text-neutral-400">
            Save the output to <code>catalog/tools/{id.trim() || 'my-tool'}.json</code> and open a
            merge request.
          </p>
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1.12fr]">
          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                Tool ID
              </span>
              <input
                value={id}
                onChange={(e) => setId(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                Display Name
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                Tagline
              </span>
              <input
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                Category
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ToolCategory)}
                className={INPUT_CLASS}
              >
                {TOOL_CATEGORIES.map((c) => (
                  <option key={c} value={c} className="dark:bg-neutral-900">
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                Version
              </span>
              <input
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className={`${INPUT_CLASS} font-mono`}
              />
            </label>

            <label className="block">
              <span className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                Owner Name
              </span>
              <input
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>

            <label className="block">
              <span className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                Contact Email
              </span>
              <input
                value={ownerContact}
                onChange={(e) => setOwnerContact(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>

            <div className="sm:col-span-2">
              <span className="block text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                Binary Host
              </span>
              <div className="mt-1.5 inline-flex items-center rounded-full bg-neutral-100 p-0.5 dark:bg-white/[0.06]">
                {(['sharepoint', 'gitlab', 'direct'] as StorageType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleStoragePreset(type)}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                      storageType === type
                        ? 'bg-white text-neutral-950 shadow-xs dark:bg-neutral-800 dark:text-white'
                        : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                    }`}
                  >
                    {type === 'gitlab'
                      ? 'GitLab'
                      : type === 'sharepoint'
                        ? 'SharePoint'
                        : 'Direct'}
                  </button>
                ))}
              </div>
            </div>

            <label className="block sm:col-span-2">
              <span className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                External Download URL
              </span>
              <input
                value={downloadUrl}
                onChange={(e) => setDownloadUrl(e.target.value)}
                className={`${INPUT_CLASS} font-mono text-[12px]`}
              />
            </label>

            <label className="block">
              <span className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                Size (bytes)
              </span>
              <input
                value={sizeBytes}
                onChange={(e) => setSizeBytes(e.target.value.replace(/\D/g, ''))}
                className={`${INPUT_CLASS} font-mono text-[12px]`}
              />
            </label>

            <label className="block">
              <span className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                SHA-256
              </span>
              <input
                value={sha256}
                onChange={(e) => setSha256(e.target.value.trim())}
                className={`${INPUT_CLASS} font-mono text-[12px]`}
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                Release Notes
              </span>
              <textarea
                rows={2}
                value={releaseNotes}
                onChange={(e) => setReleaseNotes(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>
          </div>

          <div className="flex min-w-0 flex-col">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[12px] text-neutral-500 dark:text-neutral-400">
                catalog/tools/{id.trim() || 'my-tool'}.json
              </span>
              <CopyButton text={generatedJson} label="Copy JSON" />
            </div>
            <pre className="flex-1 overflow-auto rounded-2xl bg-neutral-950 p-5 text-[11.5px] leading-relaxed text-neutral-200">
              <code>{generatedJson}</code>
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}

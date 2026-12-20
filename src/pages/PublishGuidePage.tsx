import { useMemo, useState } from 'react';
import { Cloud, GitBranch, Package, Terminal, Wand2 } from 'lucide-react';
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
      <section className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Publish a Tool to BRTools Store
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Binaries are hosted separately from this internal web portal — either in your{' '}
          <strong>SharePoint Document Library</strong> (recommended when coworkers lack GitLab
          seats) or in the <strong>GitLab Generic Package Registry</strong>. You can also attach
          both as primary + mirror.
        </p>

        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          {/* Step 1 */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Package className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              1. Package &amp; Hash
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Zip your build folder and calculate the exact byte size and SHA-256 checksum. Never
              overwrite an existing version zip.
            </p>
            <div className="mt-auto pt-3">
              <div className="mb-1 flex justify-end">
                <CopyButton text={PACKAGE_CMD} label="Copy" />
              </div>
              <pre className="h-[172px] overflow-x-auto rounded-xl bg-slate-950 p-3 text-[11px] text-slate-200">
                <code>{PACKAGE_CMD}</code>
              </pre>
            </div>
          </div>

          {/* Step 2A */}
          <div className="flex flex-col rounded-2xl border border-teal-200/80 bg-teal-50/50 p-4 dark:border-teal-900/70 dark:bg-teal-950/30">
            <div className="flex items-center gap-2 text-sm font-semibold text-teal-900 dark:text-teal-200">
              <Cloud className="h-4 w-4 text-teal-600 dark:text-teal-400" />
              2A. Upload to SharePoint
            </div>
            <p className="mt-2 text-xs leading-relaxed text-teal-800/80 dark:text-teal-200/70">
              Uses chunked Graph API upload sessions so zips up to 1 GB+ upload reliably. Append{' '}
              <code>?download=1</code> to direct library links.
            </p>
            <div className="mt-auto pt-3">
              <div className="mb-1 flex justify-end">
                <CopyButton text={SHAREPOINT_CMD} label="Copy" />
              </div>
              <pre className="h-[172px] overflow-x-auto rounded-xl bg-slate-950 p-3 text-[11px] text-slate-200">
                <code>{SHAREPOINT_CMD}</code>
              </pre>
            </div>
          </div>

          {/* Step 2B */}
          <div className="flex flex-col rounded-2xl border border-orange-200/80 bg-orange-50/50 p-4 dark:border-orange-900/70 dark:bg-orange-950/30">
            <div className="flex items-center gap-2 text-sm font-semibold text-orange-900 dark:text-orange-200">
              <GitBranch className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              2B. Upload to GitLab
            </div>
            <p className="mt-2 text-xs leading-relaxed text-orange-800/80 dark:text-orange-200/70">
              Upload immutable versioned zips to GitLab Generic Package Registry manually or from{' '}
              <code>.gitlab-ci.yml</code> via <code>CI_JOB_TOKEN</code>.
            </p>
            <div className="mt-auto pt-3">
              <div className="mb-1 flex justify-end">
                <CopyButton text={GITLAB_CMD} label="Copy" />
              </div>
              <pre className="h-[172px] overflow-x-auto rounded-xl bg-slate-950 p-3 text-[11px] text-slate-200">
                <code>{GITLAB_CMD}</code>
              </pre>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
          <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
          <div>
            <strong>Step 3:</strong> Save the manifest JSON as{' '}
            <code>catalog/tools/&lt;tool-id&gt;.json</code>, add your icon under{' '}
            <code>public/icons/</code>, and open a Merge Request in GitLab. CI runs{' '}
            <code>npm run catalog:validate</code> and rebuilds the internal portal automatically.
          </div>
        </div>
      </section>

      {/* Interactive Manifest Generator */}
      <section className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <Wand2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Manifest JSON Generator
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Fill in your release metadata to generate a valid{' '}
          <code>catalog/tools/{id.trim() || 'my-tool'}.json</code> file ready to commit.
        </p>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Tool ID (kebab-case)
              </span>
              <input
                value={id}
                onChange={(e) => setId(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Display Name
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Tagline
              </span>
              <input
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Category
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ToolCategory)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {TOOL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Version (semver)
              </span>
              <input
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Owner Name
              </span>
              <input
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Owner Contact Email
              </span>
              <input
                value={ownerContact}
                onChange={(e) => setOwnerContact(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>

            <div className="sm:col-span-2">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Binary Host
              </span>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {(['sharepoint', 'gitlab', 'direct'] as StorageType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleStoragePreset(type)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold capitalize transition ${
                      storageType === type
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {type === 'gitlab'
                      ? 'GitLab Registry'
                      : type === 'sharepoint'
                        ? 'SharePoint'
                        : 'Direct URL'}
                  </button>
                ))}
              </div>
            </div>

            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                External Download URL
              </span>
              <input
                value={downloadUrl}
                onChange={(e) => setDownloadUrl(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Zip Size (bytes)
              </span>
              <input
                value={sizeBytes}
                onChange={(e) => setSizeBytes(e.target.value.replace(/\D/g, ''))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                SHA-256 Checksum
              </span>
              <input
                value={sha256}
                onChange={(e) => setSha256(e.target.value.trim())}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Release Notes
              </span>
              <textarea
                rows={2}
                value={releaseNotes}
                onChange={(e) => setReleaseNotes(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>
          </div>

          <div className="flex flex-col">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
                catalog/tools/{id.trim() || 'my-tool'}.json
              </span>
              <CopyButton text={generatedJson} label="Copy JSON" />
            </div>
            <pre className="flex-1 overflow-auto rounded-2xl border border-slate-200 bg-slate-950 p-4 text-xs leading-relaxed text-emerald-300 dark:border-slate-800">
              <code>{generatedJson}</code>
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}

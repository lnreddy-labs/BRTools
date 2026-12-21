# BRTools — Internal Tool Store

> **Live Demo (sample data):** [https://lnreddy-labs.github.io/BRTools/](https://lnreddy-labs.github.io/BRTools/) — real company links, credentials, and binaries are hosted internally and never committed to this repo.

A fast, static web storefront (Microsoft Store / Play Store style) for sharing internal company tools. The portal itself is deployed internally, while **zip binaries stay completely separate** in either:

- **SharePoint Document Library** (recommended when non-dev coworkers don't have GitLab accounts — uses Microsoft 365 SSO)
- **GitLab Generic Package Registry** (ideal for engineering tools and fully automated CI/CD publishing)
- **Both at once** (primary host + optional alternate `mirrors[]` entry on any release!)

---

## Quick Start (Local Dev)

```powershell
npm install
npm run dev
```

Open the URL printed by Vite (default `http://localhost:5173`).

> The starter entries in `catalog/tools/*.json` are flagged `"sample": true` so you can preview the full UI right away. Replace or delete them as you add your real tools.

---

## Production Build

```powershell
npm run build
```

This validates all manifests in `catalog/tools/*.json`, generates `public/catalog.json`, type-checks with TypeScript, and outputs a self-contained static bundle to `dist/`.

Because the app uses relative asset paths (`base: './'`) and hash routing (`#/tool/<id>`), `dist/` works both at the root (`/`) and under any subpath (`/brtools/`).

---

## Publishing a Tool

### 1. Zip and hash your build
```powershell
.\scripts\package-tool.ps1 -SourceDir ".\build\MyTool" -ToolId "my-tool" -Version "1.0.0" -OutDir ".\release"
```

### 2A. Upload to SharePoint (supports 1 GB+ via chunked Graph upload)
Requires an Entra ID App Registration with `Sites.Selected` write permission on your dedicated BRTools SharePoint site:
```powershell
.\scripts\publish-sharepoint.ps1 `
  -ZipPath ".\release\my-tool-1.0.0.zip" `
  -ToolId "my-tool" `
  -Version "1.0.0" `
  -TenantId "<tenant-id>" `
  -ClientId "<client-id>" `
  -ClientSecret $env:SP_CLIENT_SECRET `
  -SiteId "<site-id>" `
  -DriveId "<drive-id>"
```

### 2B. Upload to GitLab Generic Package Registry
```powershell
.\scripts\publish-gitlab.ps1 `
  -ZipPath ".\release\my-tool-1.0.0.zip" `
  -ToolId "my-tool" `
  -Version "1.0.0" `
  -GitLabUrl "https://gitlab.company.example" `
  -ProjectId "123" `
  -Token $env:GITLAB_TOKEN
```

### 3. Add/update the manifest & validate
1. Open the built-in **Publish Guide** page in the portal (`#/publish`) to generate valid JSON, or paste the output from the scripts into `catalog/tools/<tool-id>.json`.
2. Add your tool icon under `public/icons/<tool-id>.svg` (or `.png`).
3. Validate locally:
   ```powershell
   npm run catalog:validate
   ```
4. Commit and open a Merge Request in GitLab.

---

## Deploying Internally

Copy the contents of `dist/` to your internal web server:
- **IIS:** Copy `deploy/web.config` into the site root alongside `index.html`.
- **Nginx:** Adapt `deploy/nginx.conf` to your server name and root path.

Both configs disable caching for `catalog.json` and `index.html` so newly published tools show up immediately without asking coworkers to hard-refresh.

---

## Project Structure

```text
BRTools/
├── catalog/
│   ├── schema.json          # JSON Schema for tool manifests
│   └── tools/*.json         # One manifest per tool
├── public/
│   ├── icons/               # Local tool icons (no external CDN needed)
│   └── screenshots/         # Local preview screenshots
├── scripts/
│   ├── build-catalog.mjs    # Validates manifests & builds public/catalog.json
│   ├── package-tool.ps1     # Zip + SHA-256 + byte size helper
│   ├── publish-gitlab.ps1   # Upload to GitLab Generic Package Registry
│   └── publish-sharepoint.ps1 # Chunked Graph API upload (1 GB+)
├── deploy/
│   ├── nginx.conf           # Internal Nginx config
│   └── web.config           # Internal IIS config
├── src/                     # React + TypeScript + Tailwind v4 storefront
└── .gitlab-ci.yml           # Validate, build, and deploy pipeline
```

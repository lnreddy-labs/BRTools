import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const toolsDir = path.join(rootDir, 'catalog', 'tools');
const outputFile = path.join(rootDir, 'public', 'catalog.json');
const checkOnly = process.argv.includes('--check');

const VALID_CATEGORIES = new Set([
  'Diagnostics',
  'Engineering',
  'Productivity',
  'Media',
  'Automation',
  'Utilities',
]);
const VALID_STORAGE_TYPES = new Set(['sharepoint', 'gitlab', 'direct']);
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SHA256_RE = /^[a-fA-F0-9]{64}$/;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function isValidHttpUrl(value) {
  if (typeof value !== 'string') return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function validateTool(tool, fileName, errors) {
  const push = (msg) => errors.push(`${fileName}: ${msg}`);

  if (!tool || typeof tool !== 'object' || Array.isArray(tool)) {
    push('Root value must be a JSON object.');
    return false;
  }

  const requiredStrings = ['id', 'name', 'tagline', 'description', 'category', 'icon', 'latestVersion'];
  for (const field of requiredStrings) {
    if (typeof tool[field] !== 'string' || !tool[field].trim()) {
      push(`Missing or empty string field "${field}".`);
    }
  }

  if (typeof tool.id === 'string' && !SLUG_RE.test(tool.id)) {
    push(`"id" ("${tool.id}") must be lowercase kebab-case (a-z, 0-9, hyphens).`);
  }

  const expectedFile = `${tool.id}.json`;
  if (typeof tool.id === 'string' && fileName !== expectedFile) {
    push(`Filename should match tool id: expected "${expectedFile}".`);
  }

  if (typeof tool.category === 'string' && !VALID_CATEGORIES.has(tool.category)) {
    push(`Invalid "category" ("${tool.category}"). Allowed: ${[...VALID_CATEGORIES].join(', ')}.`);
  }

  if (tool.accentColor && !HEX_COLOR_RE.test(tool.accentColor)) {
    push(`"accentColor" must be a 6-digit hex color (e.g. #2563eb).`);
  }

  if (!tool.owner || typeof tool.owner !== 'object' || !tool.owner.name || !tool.owner.contact) {
    push('"owner" must include non-empty "name" and "contact".');
  }

  if (!Array.isArray(tool.platforms) || tool.platforms.length === 0) {
    push('"platforms" must be a non-empty array of strings.');
  }

  for (const urlField of ['repoUrl', 'issueTrackerUrl', 'docsUrl']) {
    if (tool[urlField] !== undefined && !isValidHttpUrl(tool[urlField])) {
      push(`"${urlField}" must be a valid http(s) URL.`);
    }
  }

  if (typeof tool.latestVersion === 'string' && !SEMVER_RE.test(tool.latestVersion)) {
    push(`"latestVersion" ("${tool.latestVersion}") must be valid semver (e.g. 1.2.0).`);
  }

  if (!Array.isArray(tool.versions) || tool.versions.length === 0) {
    push('"versions" must be a non-empty array.');
    return false;
  }

  const seenVersions = new Set();
  for (let i = 0; i < tool.versions.length; i++) {
    const v = tool.versions[i];
    const prefix = `versions[${i}]`;

    if (!v || typeof v !== 'object') {
      push(`${prefix} must be an object.`);
      continue;
    }

    if (typeof v.version !== 'string' || !SEMVER_RE.test(v.version)) {
      push(`${prefix}.version must be valid semver.`);
    } else if (seenVersions.has(v.version)) {
      push(`${prefix}.version ("${v.version}") is duplicated.`);
    } else {
      seenVersions.add(v.version);
    }

    if (typeof v.releaseDate !== 'string' || !DATE_RE.test(v.releaseDate)) {
      push(`${prefix}.releaseDate must use YYYY-MM-DD format.`);
    }

    if (!VALID_STORAGE_TYPES.has(v.storageType)) {
      push(`${prefix}.storageType must be one of: ${[...VALID_STORAGE_TYPES].join(', ')}.`);
    }

    if (!isValidHttpUrl(v.downloadUrl)) {
      push(`${prefix}.downloadUrl must be a valid http(s) URL.`);
    }

    if (!Number.isInteger(v.sizeBytes) || v.sizeBytes <= 0) {
      push(`${prefix}.sizeBytes must be a positive integer.`);
    }

    if (typeof v.sha256 !== 'string' || !SHA256_RE.test(v.sha256)) {
      push(`${prefix}.sha256 must be a 64-character hexadecimal string.`);
    }

    if (typeof v.releaseNotes !== 'string' || !v.releaseNotes.trim()) {
      push(`${prefix}.releaseNotes must be a non-empty string.`);
    }

    if (v.mirrors !== undefined) {
      if (!Array.isArray(v.mirrors)) {
        push(`${prefix}.mirrors must be an array.`);
      } else {
        v.mirrors.forEach((m, mi) => {
          if (!m || !VALID_STORAGE_TYPES.has(m.storageType)) {
            push(`${prefix}.mirrors[${mi}].storageType must be one of: ${[...VALID_STORAGE_TYPES].join(', ')}.`);
          }
          if (!m || !isValidHttpUrl(m.downloadUrl)) {
            push(`${prefix}.mirrors[${mi}].downloadUrl must be a valid http(s) URL.`);
          }
        });
      }
    }
  }

  if (typeof tool.latestVersion === 'string' && !seenVersions.has(tool.latestVersion)) {
    push(`"latestVersion" ("${tool.latestVersion}") does not match any entry in "versions".`);
  }

  return true;
}

if (!fs.existsSync(toolsDir)) {
  console.error(`Missing catalog directory: ${toolsDir}`);
  process.exit(1);
}

const files = fs
  .readdirSync(toolsDir)
  .filter((f) => f.endsWith('.json'))
  .sort();

const errors = [];
const tools = [];
const seenIds = new Set();

for (const file of files) {
  const fullPath = path.join(toolsDir, file);
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  } catch (err) {
    errors.push(`${file}: Invalid JSON (${err.message}).`);
    continue;
  }

  validateTool(parsed, file, errors);

  if (parsed && typeof parsed.id === 'string') {
    if (seenIds.has(parsed.id)) {
      errors.push(`${file}: Duplicate tool id "${parsed.id}".`);
    } else {
      seenIds.add(parsed.id);
    }
  }

  // Sort versions newest release date first.
  if (parsed && Array.isArray(parsed.versions)) {
    parsed.versions.sort((a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || ''));
  }

  tools.push(parsed);
}

if (errors.length > 0) {
  console.error(`\nCatalog validation failed with ${errors.length} error(s):\n`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  console.error('');
  process.exit(1);
}

// Sort featured first, then alphabetically by name.
tools.sort((a, b) => {
  if (Boolean(b.featured) !== Boolean(a.featured)) {
    return b.featured ? 1 : -1;
  }
  return a.name.localeCompare(b.name);
});

const catalog = {
  schemaVersion: '1.0',
  generatedAt: new Date().toISOString(),
  toolCount: tools.length,
  tools,
};

if (!checkOnly) {
  fs.mkdirSync(path.dirname(outputFile), { recursive: true });
  fs.writeFileSync(outputFile, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
  console.log(`Catalog validated and written to public/catalog.json (${tools.length} tool(s)).`);
} else {
  console.log(`Catalog validation passed (${tools.length} tool(s)).`);
}

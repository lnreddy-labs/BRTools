export type StorageType = 'sharepoint' | 'gitlab' | 'direct';

export type ToolCategory =
  | 'Diagnostics'
  | 'Engineering'
  | 'Productivity'
  | 'Media'
  | 'Automation'
  | 'Utilities';

export interface ToolOwner {
  name: string;
  contact: string;
  team?: string;
}

export interface ToolScreenshot {
  src: string;
  caption: string;
}

export interface ToolMirror {
  label?: string;
  storageType: StorageType;
  downloadUrl: string;
}

export interface ToolVersion {
  version: string;
  releaseDate: string; // YYYY-MM-DD
  storageType: StorageType;
  downloadUrl: string;
  fileName?: string;
  sizeBytes: number;
  sha256: string;
  releaseNotes: string;
  installInstructions?: string;
  mirrors?: ToolMirror[];
}

export interface ToolManifest {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: ToolCategory;
  tags?: string[];
  owner: ToolOwner;
  icon: string;
  accentColor?: string;
  screenshots?: ToolScreenshot[];
  platforms: string[];
  featured?: boolean;
  sample?: boolean;
  repoUrl?: string;
  issueTrackerUrl?: string;
  docsUrl?: string;
  latestVersion: string;
  versions: ToolVersion[];
}

export interface CatalogData {
  schemaVersion: string;
  generatedAt: string;
  toolCount: number;
  tools: ToolManifest[];
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  'Diagnostics',
  'Engineering',
  'Productivity',
  'Media',
  'Automation',
  'Utilities',
];

export type EinkDeviceId = 'remarkable2' | 'rmpp' | 'scribe' | 'supernote' | 'ipad';
export type NotebookTemplateId = 'dot5' | 'dot3' | 'grid5' | 'cornell' | 'iso' | 'lined';
export type TabSide = 'right' | 'left';

export interface EinkDeviceSpec {
  id: EinkDeviceId;
  name: string;
  shortName: string;
  widthMm: number;
  heightMm: number;
  note: string;
}

export const EINK_DEVICES: Record<EinkDeviceId, EinkDeviceSpec> = {
  remarkable2: {
    id: 'remarkable2',
    name: 'reMarkable 2',
    shortName: 'reMarkable 2',
    widthMm: 157,
    heightMm: 209,
    note: '10.3" monochrome · 1404×1872 (3:4)',
  },
  rmpp: {
    id: 'rmpp',
    name: 'reMarkable Paper Pro',
    shortName: 'Paper Pro',
    widthMm: 179,
    heightMm: 238,
    note: '11.8" color E-Ink · 1620×2160 (3:4)',
  },
  scribe: {
    id: 'scribe',
    name: 'Kindle Scribe',
    shortName: 'Kindle Scribe',
    widthMm: 155,
    heightMm: 207,
    note: '10.2" 300 PPI · Send to Kindle PDF',
  },
  supernote: {
    id: 'supernote',
    name: 'Supernote Manta / A5X',
    shortName: 'Supernote',
    widthMm: 157,
    heightMm: 210,
    note: '10.3"–10.7" · Native PDF links',
  },
  ipad: {
    id: 'ipad',
    name: 'iPad / GoodNotes / Notability',
    shortName: 'iPad / GoodNotes',
    widthMm: 165,
    heightMm: 220,
    note: '3:4 portrait · Read-Only mode tabs',
  },
};

export interface NotebookTemplateSpec {
  id: NotebookTemplateId;
  label: string;
  badge: string;
  desc: string;
}

export const NOTEBOOK_TEMPLATES: NotebookTemplateSpec[] = [
  { id: 'dot5', label: '5 mm Dot Grid', badge: 'Bullet Journal', desc: 'Classic 5 mm minimalist dot matrix.' },
  { id: 'dot3', label: '3 mm Fine Dot', badge: 'Dense E-Ink', desc: 'Compact 3 mm dot grid for neat handwriting.' },
  { id: 'grid5', label: '5 mm Square Grid', badge: 'Math / Eng', desc: '5 mm squares with subtle 25 mm major guides.' },
  { id: 'cornell', label: 'Cornell Grid Notes', badge: 'Study / Meetings', desc: 'Left cue column, 5 mm note grid & bottom summary.' },
  { id: 'iso', label: '30° Isometric 3D', badge: 'Sketch / CAD', desc: '30° isometric grid for 3D diagrams & architecture.' },
  { id: 'lined', label: '7 mm Clean Ruled', badge: 'Daily Notes', desc: 'Crisp 7 mm ruled lines for distraction-free writing.' },
];

export const EINK_CONTRAST_PRESETS = [
  { name: 'E-Ink Crisp', line: '#475569', accent: '#0F172A' },
  { name: 'E-Ink Bold', line: '#1E293B', accent: '#020617' },
  { name: 'Soft Gray', line: '#94A3B8', accent: '#334155' },
  { name: 'Slate Blue (Color / iPad)', line: '#60A5FA', accent: '#1D4ED8' },
  { name: 'Sage (Paper Pro / iPad)', line: '#34D399', accent: '#065F46' },
] as const;

export const DEFAULT_SECTION_TITLES = [
  'Inbox & Quick Notes',
  'Projects & Roadmap',
  'Meeting Notes',
  'Daily Log',
  'Ideas & Sketches',
  'Reading & Research',
  'Goals & Habits',
  'Finance & Admin',
  'Reference',
  'Templates',
  'Archive A',
  'Archive B',
];

export interface HyperlinkedNotebookConfig {
  device: EinkDeviceId;
  template: NotebookTemplateId;
  title: string;
  subtitle: string;
  sectionCount: 6 | 8 | 12;
  pagesPerSection: 4 | 8 | 10;
  sectionTitles: string[];
  blankIndexTitles?: boolean;
  tabSide: TabSide;
  lineColor: string;
  accentColor: string;
}

export type GridCategory = 'math' | 'draw' | 'write' | 'craft' | 'plan';

export type PaperId =
  | 'letter'
  | 'a4'
  | 'a5'
  | 'legal'
  | 'tabloid'
  | 'a3'
  | 'archc'
  | 'archd'
  | 'remarkable'
  | 'supernote'
  | 'scribe'
  | 'ipad';
export type Orientation = 'p' | 'l';
export type MarginPreset = 'standard' | 'narrow' | 'full';
export type PosterTilePreset = '1x1' | '2x2' | '3x2' | '3x3';
export type HeaderSlot = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export interface PaperSpec {
  id: PaperId;
  name: string;
  label: string;
  widthMm: number;
  heightMm: number;
  category?: 'print' | 'digital';
}

export interface GridConfig {
  styleId: string;
  sizeMm: number;
  paper: PaperId;
  orient: Orientation;
  color: string;
  weight: number;
  major: boolean;
  header: boolean;
  showName?: boolean;
  showDate?: boolean;
  namePos?: HeaderSlot;
  datePos?: HeaderSlot;
  nameValue?: string;
  dateValue?: string;
  headerTitle?: string;
  hexCoords?: boolean;
  calibration?: boolean;
  bindingMargin?: boolean;
  bindingSide?: 'left' | 'right';
  duplexMirror?: boolean;
  twoUpA5?: boolean;
  opacity?: number;
  quadrantLabels?: boolean;
  marginMm?: number;
}

export type DrawCommand =
  | {
      kind: 'line';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      width: number;
      color: string;
      dashMm?: number;
      opacity?: number;
      clip?: boolean;
    }
  | {
      kind: 'rect';
      x: number;
      y: number;
      w: number;
      h: number;
      stroke?: string;
      strokeWidth?: number;
      fill?: string;
      opacity?: number;
      rx?: number;
      clip?: boolean;
    }
  | {
      kind: 'circle';
      cx: number;
      cy: number;
      r: number;
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
      clip?: boolean;
    }
  | {
      kind: 'polygon';
      points: [number, number][];
      stroke: string;
      strokeWidth: number;
      fill?: string;
      clip?: boolean;
    }
  | {
      kind: 'triangle';
      points: [[number, number], [number, number], [number, number]];
      fill: string;
      clip?: boolean;
    }
  | {
      kind: 'text';
      x: number;
      y: number;
      text: string;
      size: number;
      color: string;
      anchor?: 'start' | 'middle' | 'end';
      italic?: boolean;
    };

export interface GridScene {
  widthMm: number;
  heightMm: number;
  clipBox: { x: number; y: number; w: number; h: number };
  commands: DrawCommand[];
  info: string;
}

export interface StyleDefinition {
  id: string;
  slug: string;
  name: string;
  shortDesc: string;
  cat: GridCategory;
  defaultColor?: string;
  defaultSizeMm?: number;
  defaultPaper?: PaperId;
  defaultOrient?: Orientation;
  keywords?: string[];
  seoTitle: string;
  seoDescription: string;
  uses: string[];
  faq: { q: string; a: string }[];
}

export interface PresetVariant {
  id: string;
  label: string;
  styleId: string;
  sizeMm?: number;
}

export interface PresetPageDefinition {
  slug: string;
  tier: 'P0' | 'P1' | 'P2';
  h1: string;
  lead: string;
  seoTitle: string;
  seoDescription: string;
  breadcrumb: string;
  config: Partial<GridConfig>;
  gridLabel: string;
  variants?: PresetVariant[];
  spacingChoices?: { label: string; mm: number }[];
  staticPdfLetter?: string;
  staticPdfA4?: string;
  extraStaticPdfs?: { label: string; href: string; styleId?: string }[];
  previewImage?: string;
  previewAlt?: string;
  uses: string[];
  aboutTitle: string;
  aboutParagraphs: string[];
  faq: { q: string; a: string }[];
  relatedSlugs: string[];
}

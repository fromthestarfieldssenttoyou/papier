export type PresetThemeId =
  | 'pink'
  | 'grey'
  | 'blue'
  | 'mint'
  | 'coral'
  | 'peach'
  | 'butter'
  | 'lilac';

export interface ThemeSwatch {
  id: string;
  name: string;
  swatchColor: string;
  tintBg: string;
  tintLight: string;
  tintBorder: string;
  ledgeColor: string;
  pillBg: string;
  pillHover: string;
  textAccent: string;
  isCustom?: boolean;
}

export type CoverTemplate =
  | 'polaroid-ribbon'
  | 'floral'
  | 'gingham'
  | 'matcha'
  | 'clouds'
  | 'custom';

export type PaperTexture = 'cream-ruled' | 'dot-grid' | 'grid' | 'blank';

export type FontFamilyOption = 'cardo' | 'sans' | 'handwritten';

export type DecorationCategory =
  | 'washi'
  | 'sticky'
  | 'sticker'
  | 'label'
  | 'clip'
  | 'doodle'
  | 'upload';

export interface PageDecoration {
  id: string;
  category: DecorationCategory;
  templateKey: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  text?: string;
  bgColor?: string;
  textColor?: string;
  imageUrl?: string;
}

export interface NotePage {
  id: string;
  title: string;
  contentHtml: string;
  paperTexture: PaperTexture;
  fontFamily: FontFamilyOption;
  fontSize: number;
  lineHeight: number;
  paragraphSpacing: number;
  decorations: PageDecoration[];
  updatedAt: string;
}

export interface Notebook {
  id: string;
  title: string;
  subtitle: string;
  spineColor: string;
  coverTemplate: CoverTemplate;
  coverPhotoUrl?: string;
  isFavorite: boolean;
  pages: NotePage[];
  createdAt: string;
  updatedAt: string;
}

export interface DriveSyncConfig {
  folderId: string | null;
  folderName: string;
  autoSync: boolean;
  lastSyncedAt: string | null;
  backupFileId: string | null;
}

export interface DriveFolderItem {
  id: string;
  name: string;
  modifiedTime?: string;
}

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
}

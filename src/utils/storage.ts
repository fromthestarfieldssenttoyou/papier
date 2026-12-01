import {DriveSyncConfig, Notebook, ThemeSwatch} from '../types/papier';

const DB_NAME = 'papier_notes_db';
const DB_VERSION = 1;
const STORE_NAME = 'app_state';

const THEME_KEY = 'papier_theme_id_v1';
const CUSTOM_SWATCHES_KEY = 'papier_custom_swatches_v1';
const DRIVE_CONFIG_KEY = 'papier_drive_config_v1';
const LOCAL_NOTEBOOKS_FALLBACK_KEY = 'papier_notebooks_fallback_v1';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB not supported'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadNotebooksFromStorage(): Promise<Notebook[] | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get('notebooks');
      req.onsuccess = () => resolve((req.result as Notebook[]) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = localStorage.getItem(LOCAL_NOTEBOOKS_FALLBACK_KEY);
      return raw ? (JSON.parse(raw) as Notebook[]) : null;
    } catch {
      return null;
    }
  }
}

export async function saveNotebooksToStorage(notebooks: Notebook[]): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(notebooks, 'notebooks');
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      localStorage.setItem(LOCAL_NOTEBOOKS_FALLBACK_KEY, JSON.stringify(notebooks));
    } catch {
      // Ignore quota errors on fallback
    }
  }
}

export function loadActiveThemeId(): string {
  try {
    return localStorage.getItem(THEME_KEY) || 'pink';
  } catch {
    return 'pink';
  }
}

export function saveActiveThemeId(themeId: string): void {
  try {
    localStorage.setItem(THEME_KEY, themeId);
  } catch {
    // ignore
  }
}

export function loadCustomSwatches(): ThemeSwatch[] {
  try {
    const raw = localStorage.getItem(CUSTOM_SWATCHES_KEY);
    return raw ? (JSON.parse(raw) as ThemeSwatch[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomSwatches(swatches: ThemeSwatch[]): void {
  try {
    localStorage.setItem(CUSTOM_SWATCHES_KEY, JSON.stringify(swatches));
  } catch {
    // ignore
  }
}

export function loadDriveConfig(): DriveSyncConfig {
  try {
    const raw = localStorage.getItem(DRIVE_CONFIG_KEY);
    if (raw) {
      return JSON.parse(raw) as DriveSyncConfig;
    }
  } catch {
    // ignore
  }
  return {
    folderId: null,
    folderName: 'My Drive (Root)',
    autoSync: false,
    lastSyncedAt: null,
    backupFileId: null,
  };
}

export function saveDriveConfig(config: DriveSyncConfig): void {
  try {
    localStorage.setItem(DRIVE_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
}

export async function compressImageFile(file: File, maxDimension = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const isPng = file.type === 'image/png';
        resolve(canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', 0.85));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

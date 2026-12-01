import {initializeApp, getApps, getApp} from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import {DriveFileItem, DriveFolderItem, Notebook} from '../types/papier';

export const SCOPES = ['https://www.googleapis.com/auth/drive'];

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}

// Keep access token strictly in memory (never in localStorage or sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: (user: User | null) => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.(user);
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.(null);
    }
  });
};

export const googleSignIn = async (): Promise<{
  user: User;
  accessToken: string;
} | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to obtain Google Drive access token.');
    }
    cachedAccessToken = credential.accessToken;
    return {user: result.user, accessToken: cachedAccessToken};
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = (): string | null => cachedAccessToken;

export const logout = async (): Promise<void> => {
  await auth.signOut();
  cachedAccessToken = null;
};

async function driveFetch(url: string, token: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.headers || {}),
    },
  });
  if (res.status === 401) {
    cachedAccessToken = null;
    throw new Error('Google Drive session expired. Please sign in again.');
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Google Drive error (${res.status}): ${text || res.statusText}`);
  }
  return res;
}

export async function listDriveFolders(
  token: string,
  parentId = 'root'
): Promise<DriveFolderItem[]> {
  const q = encodeURIComponent(
    `mimeType = 'application/vnd.google-apps.folder' and '${parentId}' in parents and trashed = false`
  );
  const fields = encodeURIComponent('files(id, name, modifiedTime)');
  const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&orderBy=name&pageSize=50`;
  const res = await driveFetch(url, token);
  const data = (await res.json()) as {files?: DriveFolderItem[]};
  return data.files || [];
}

export async function createDriveFolder(
  token: string,
  name: string,
  parentId = 'root'
): Promise<DriveFolderItem> {
  const res = await driveFetch('https://www.googleapis.com/drive/v3/files?fields=id,name', token, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      name: name.trim() || 'Papier Notes',
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId],
    }),
  });
  return (await res.json()) as DriveFolderItem;
}

export async function listFilesInDriveFolder(
  token: string,
  folderId: string | null
): Promise<DriveFileItem[]> {
  const parent = folderId || 'root';
  const q = encodeURIComponent(`'${parent}' in parents and trashed = false`);
  const fields = encodeURIComponent('files(id, name, mimeType, modifiedTime)');
  const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&orderBy=modifiedTime desc&pageSize=30`;
  const res = await driveFetch(url, token);
  const data = (await res.json()) as {files?: DriveFileItem[]};
  return data.files || [];
}

export async function findBackupFileInFolder(
  token: string,
  folderId: string | null
): Promise<DriveFileItem | null> {
  const parent = folderId || 'root';
  const q = encodeURIComponent(
    `name = 'papier-notes-backup.json' and '${parent}' in parents and trashed = false`
  );
  const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,mimeType,modifiedTime)&pageSize=5`;
  const res = await driveFetch(url, token);
  const data = (await res.json()) as {files?: DriveFileItem[]};
  return data.files && data.files.length > 0 ? data.files[0] : null;
}

export async function uploadJsonBackup(
  token: string,
  folderId: string | null,
  notebooks: Notebook[],
  existingFileId?: string | null
): Promise<DriveFileItem> {
  const payload = JSON.stringify(
    {
      app: 'Papier Notes',
      version: 1,
      exportedAt: new Date().toISOString(),
      notebooks,
    },
    null,
    2
  );

  const metadata: Record<string, unknown> = {
    name: 'papier-notes-backup.json',
    mimeType: 'application/json',
  };
  if (!existingFileId && folderId) {
    metadata.parents = [folderId];
  }

  const boundary = 'papier_notes_multipart_boundary';
  const body =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: application/json\r\n\r\n` +
    `${payload}\r\n` +
    `--${boundary}--`;

  const url = existingFileId
    ? `https://www.googleapis.com/upload/drive/v3/files/${existingFileId}?uploadType=multipart&fields=id,name,mimeType,modifiedTime`
    : `https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,modifiedTime`;

  const res = await driveFetch(url, token, {
    method: existingFileId ? 'PATCH' : 'POST',
    headers: {
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body,
  });

  return (await res.json()) as DriveFileItem;
}

export async function downloadJsonBackup(
  token: string,
  fileId: string
): Promise<Notebook[]> {
  const res = await driveFetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    token
  );
  const parsed = (await res.json()) as {notebooks?: Notebook[]} | Notebook[];
  if (Array.isArray(parsed)) {
    return parsed;
  }
  if (parsed && Array.isArray(parsed.notebooks)) {
    return parsed.notebooks;
  }
  throw new Error('Selected Drive file does not contain valid Papier Notes data.');
}

export async function uploadPdfToDrive(
  token: string,
  folderId: string | null,
  fileName: string,
  pdfBlob: Blob
): Promise<DriveFileItem> {
  const metadata: Record<string, unknown> = {
    name: fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`,
    mimeType: 'application/pdf',
  };
  if (folderId) {
    metadata.parents = [folderId];
  }

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], {type: 'application/json'})
  );
  form.append('file', pdfBlob);

  const res = await driveFetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,modifiedTime',
    token,
    {
      method: 'POST',
      body: form,
    }
  );
  return (await res.json()) as DriveFileItem;
}

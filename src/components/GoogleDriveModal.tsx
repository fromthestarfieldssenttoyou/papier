import React, {useEffect, useState} from 'react';
import {User} from 'firebase/auth';
import {
  Check,
  ChevronRight,
  Cloud,
  CloudDownload,
  CloudUpload,
  Folder,
  FolderPlus,
  LogOut,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  createDriveFolder,
  downloadJsonBackup,
  findBackupFileInFolder,
  listDriveFolders,
  listFilesInDriveFolder,
  uploadJsonBackup,
} from '../services/googleDrive';
import {
  DriveFileItem,
  DriveFolderItem,
  DriveSyncConfig,
  Notebook,
  ThemeSwatch,
} from '../types/papier';

interface GoogleDriveModalProps {
  theme: ThemeSwatch;
  user: User | null;
  accessToken: string | null;
  driveConfig: DriveSyncConfig;
  notebooks: Notebook[];
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onUpdateDriveConfig: (config: DriveSyncConfig) => void;
  onRestoreNotebooks: (restored: Notebook[]) => void;
  onClose: () => void;
}

export const GoogleDriveModal: React.FC<GoogleDriveModalProps> = ({
  theme,
  user,
  accessToken,
  driveConfig,
  notebooks,
  onSignIn,
  onSignOut,
  onUpdateDriveConfig,
  onRestoreNotebooks,
  onClose,
}) => {
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [folders, setFolders] = useState<DriveFolderItem[]>([]);
  const [folderFiles, setFolderFiles] = useState<DriveFileItem[]>([]);
  const [browsingParentId, setBrowsingParentId] = useState<string>('root');
  const [breadcrumb, setBreadcrumb] = useState<{id: string; name: string}[]>([
    {id: 'root', name: 'My Drive'},
  ]);
  const [newFolderName, setNewFolderName] = useState('Papier Notes');
  const [showNewFolderInput, setShowNewFolderInput] = useState(false);
  const [isLoadingFolders, setIsLoadingFolders] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Mandatory explicit confirmation dialogs before mutating Drive data or overwriting local notes
  const [pendingAction, setPendingAction] = useState<
    | {type: 'overwrite-backup'; existingFileId: string}
    | {type: 'restore-backup'; fileId: string; fileName: string}
    | {type: 'enable-autosync'}
    | null
  >(null);

  const loadCurrentFolder = async (parentId: string) => {
    if (!accessToken) return;
    setIsLoadingFolders(true);
    setErrorMessage(null);
    try {
      const [subfolders, files] = await Promise.all([
        listDriveFolders(accessToken, parentId),
        listFilesInDriveFolder(accessToken, parentId === 'root' ? null : parentId),
      ]);
      setFolders(subfolders);
      setFolderFiles(files);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to browse Google Drive.'
      );
    } finally {
      setIsLoadingFolders(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      loadCurrentFolder(browsingParentId);
    }
  }, [accessToken, browsingParentId]);

  const handleLoginClick = async () => {
    setIsLoggingIn(true);
    setErrorMessage(null);
    try {
      await onSignIn();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken || !newFolderName.trim()) return;
    setErrorMessage(null);
    try {
      const created = await createDriveFolder(
        accessToken,
        newFolderName.trim(),
        browsingParentId
      );
      setShowNewFolderInput(false);
      setNewFolderName('Papier Notes');
      onUpdateDriveConfig({
        ...driveConfig,
        folderId: created.id,
        folderName: created.name,
        backupFileId: null,
      });
      await loadCurrentFolder(browsingParentId);
      setStatusMessage(`Created and selected folder "${created.name}".`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not create Drive folder.'
      );
    }
  };

  const handleSelectCurrentFolder = () => {
    const current = breadcrumb[breadcrumb.length - 1];
    onUpdateDriveConfig({
      ...driveConfig,
      folderId: current.id === 'root' ? null : current.id,
      folderName: current.name,
      backupFileId: null,
    });
    setStatusMessage(`Selected sync folder: ${current.name}`);
  };

  const executeBackupUpload = async (existingFileId: string | null) => {
    if (!accessToken) return;
    setIsSyncing(true);
    setErrorMessage(null);
    try {
      const uploaded = await uploadJsonBackup(
        accessToken,
        driveConfig.folderId,
        notebooks,
        existingFileId
      );
      onUpdateDriveConfig({
        ...driveConfig,
        backupFileId: uploaded.id,
        lastSyncedAt: new Date().toISOString(),
      });
      setStatusMessage(
        `Saved ${notebooks.length} notebooks to "${driveConfig.folderName}" (${uploaded.name}).`
      );
      await loadCurrentFolder(browsingParentId);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Manual upload to Google Drive failed.'
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const handleManualUploadClick = async () => {
    if (!accessToken) return;
    setErrorMessage(null);
    try {
      const existing = await findBackupFileInFolder(
        accessToken,
        driveConfig.folderId
      );
      if (existing) {
        setPendingAction({type: 'overwrite-backup', existingFileId: existing.id});
      } else {
        await executeBackupUpload(null);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not check Drive folder.'
      );
    }
  };

  const handleRestoreClick = (file: DriveFileItem) => {
    setPendingAction({
      type: 'restore-backup',
      fileId: file.id,
      fileName: file.name,
    });
  };

  const handleToggleAutoSync = () => {
    if (driveConfig.autoSync) {
      onUpdateDriveConfig({...driveConfig, autoSync: false});
      setStatusMessage('Auto-sync turned off.');
    } else {
      setPendingAction({type: 'enable-autosync'});
    }
  };

  const confirmPendingAction = async () => {
    if (!pendingAction) return;
    const action = pendingAction;
    setPendingAction(null);

    if (action.type === 'overwrite-backup') {
      await executeBackupUpload(action.existingFileId);
    } else if (action.type === 'restore-backup' && accessToken) {
      setIsSyncing(true);
      setErrorMessage(null);
      try {
        const restored = await downloadJsonBackup(accessToken, action.fileId);
        onRestoreNotebooks(restored);
        setStatusMessage(
          `Restored ${restored.length} notebooks from "${action.fileName}".`
        );
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Could not restore backup.'
        );
      } finally {
        setIsSyncing(false);
      }
    } else if (action.type === 'enable-autosync') {
      onUpdateDriveConfig({...driveConfig, autoSync: true});
      setStatusMessage(
        `Auto-sync enabled for "${driveConfig.folderName}". Changes will sync automatically.`
      );
    }
  };

  const backupFiles = folderFiles.filter((f) => f.name.endsWith('.json'));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#5D5551]/30 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#5D5551] bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#B7B1AD]/70 pb-3">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#5D5551]"
              style={{backgroundColor: theme.tintBg}}
            >
              <Cloud className="h-4 w-4 text-[#5D5551]" />
            </span>
            <div>
              <h2
                className="text-base font-bold text-[#4A433F]"
                style={{fontFamily: 'var(--font-serif-paper)'}}
              >
                Google Drive Sync
              </h2>
              <p className="text-[11px] text-[#8E847E]">
                Choose a Drive folder, upload backups or PDFs, and toggle auto-sync
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#5D5551] hover:bg-[#F3F1EF] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Sign-in / Account Section */}
        <div className="mt-4 rounded-2xl border border-[#B7B1AD] bg-[#FAF9F8] p-4">
          {!accessToken ? (
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-semibold text-[#5D5551]">
                  Sign in with Google
                </p>
                <p className="text-xs text-[#8E847E]">
                  Connect your Google Drive account to browse folders and sync notebooks.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLoginClick}
                disabled={isLoggingIn}
                className="gsi-material-button shrink-0"
              >
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg
                      version="1.1"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 48 48"
                      style={{display: 'block'}}
                    >
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents">
                    {isLoggingIn ? 'Signing in...' : 'Sign in with Google'}
                  </span>
                </div>
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#8E847E]">Connected as</p>
                <p className="text-sm font-semibold text-[#5D5551]">
                  {user?.displayName || user?.email || 'Google Account'}
                </p>
                {user?.email && (
                  <p className="text-xs text-[#8E847E]">{user.email}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#5D5551] bg-white px-3.5 text-xs font-medium text-[#5D5551] hover:bg-[#F3F1EF] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        {/* Folder Selection & Sync Controls (when signed in) */}
        {accessToken && (
          <div className="mt-4 space-y-4">
            {/* Active Sync Target & Auto-Sync */}
            <div
              className="rounded-2xl border border-[#5D5551] p-4"
              style={{backgroundColor: theme.tintLight}}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-medium text-[#8E847E]">
                    Selected Drive Folder
                  </span>
                  <div className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-[#5D5551]">
                    <Folder className="h-4 w-4" />
                    <span>{driveConfig.folderName}</span>
                  </div>
                  {driveConfig.lastSyncedAt && (
                    <p className="mt-0.5 text-[11px] text-[#8E847E]">
                      Last synced: {new Date(driveConfig.lastSyncedAt).toLocaleString()}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isSyncing}
                    onClick={handleManualUploadClick}
                    style={{backgroundColor: theme.pillBg}}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#5D5551] px-4 text-xs font-semibold text-[#5D5551] hover:opacity-90 disabled:opacity-55 cursor-pointer"
                  >
                    <CloudUpload className="h-3.5 w-3.5" />
                    <span>{isSyncing ? 'Uploading...' : 'Manual Upload'}</span>
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[#B7B1AD]/50 pt-3">
                <div>
                  <p className="text-xs font-semibold text-[#5D5551]">
                    Auto-Sync Notebooks
                  </p>
                  <p className="text-[11px] text-[#8E847E]">
                    Automatically save changes to Google Drive while signed in
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleAutoSync}
                  aria-pressed={driveConfig.autoSync}
                  style={{
                    backgroundColor: driveConfig.autoSync ? theme.swatchColor : '#FFFFFF',
                  }}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#5D5551] px-3.5 text-xs font-medium text-[#5D5551] cursor-pointer"
                >
                  {driveConfig.autoSync && <Check className="h-3.5 w-3.5" />}
                  <span>{driveConfig.autoSync ? 'Auto-Sync On' : 'Off'}</span>
                </button>
              </div>
            </div>

            {/* Folder Browser */}
            <div className="rounded-2xl border border-[#B7B1AD] bg-white p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#B7B1AD]/50 pb-2.5">
                <div className="flex flex-wrap items-center gap-1 text-xs">
                  {breadcrumb.map((crumb, idx) => (
                    <React.Fragment key={crumb.id}>
                      {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-[#9C928D]" />}
                      <button
                        type="button"
                        onClick={() => {
                          setBreadcrumb((b) => b.slice(0, idx + 1));
                          setBrowsingParentId(crumb.id);
                        }}
                        className="rounded px-1.5 py-0.5 font-medium text-[#5D5551] hover:bg-[#F3F1EF] cursor-pointer"
                      >
                        {crumb.name}
                      </button>
                    </React.Fragment>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => loadCurrentFolder(browsingParentId)}
                    title="Refresh folders"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#B7B1AD] text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isLoadingFolders ? 'animate-spin' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNewFolderInput((p) => !p)}
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-[#B7B1AD] px-3 text-xs font-medium text-[#5D5551] hover:border-[#5D5551] cursor-pointer"
                  >
                    <FolderPlus className="h-3.5 w-3.5" />
                    <span>New Folder</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSelectCurrentFolder}
                    style={{backgroundColor: theme.pillBg}}
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-[#5D5551] px-3 text-xs font-medium text-[#5D5551] cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Use This Folder</span>
                  </button>
                </div>
              </div>

              {showNewFolderInput && (
                <form onSubmit={handleCreateFolder} className="mt-2.5 flex gap-2">
                  <input
                    type="text"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="Folder name..."
                    className="h-9 flex-1 rounded-xl border border-[#B7B1AD] px-3 text-xs text-[#5D5551] focus:border-[#5D5551] focus:outline-none"
                  />
                  <button
                    type="submit"
                    style={{backgroundColor: theme.pillBg}}
                    className="h-9 rounded-full border border-[#5D5551] px-4 text-xs font-medium text-[#5D5551] cursor-pointer"
                  >
                    Create
                  </button>
                </form>
              )}

              <div className="mt-2.5 max-h-44 space-y-1 overflow-y-auto">
                {folders.length === 0 && !isLoadingFolders ? (
                  <p className="py-4 text-center text-xs text-[#8E847E]">
                    No subfolders here. You can use this folder or create a new one.
                  </p>
                ) : (
                  folders.map((folder) => (
                    <div
                      key={folder.id}
                      className="flex items-center justify-between rounded-xl border border-transparent px-2.5 py-2 hover:border-[#B7B1AD] hover:bg-[#FAF9F8]"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setBreadcrumb((b) => [...b, {id: folder.id, name: folder.name}]);
                          setBrowsingParentId(folder.id);
                        }}
                        className="flex flex-1 items-center gap-2 text-left text-xs font-medium text-[#5D5551] cursor-pointer"
                      >
                        <Folder className="h-4 w-4 text-[#8E847E]" />
                        <span className="truncate">{folder.name}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateDriveConfig({
                            ...driveConfig,
                            folderId: folder.id,
                            folderName: folder.name,
                            backupFileId: null,
                          });
                          setStatusMessage(`Selected sync folder: ${folder.name}`);
                        }}
                        className="rounded-full border border-[#B7B1AD] px-2.5 py-1 text-[11px] text-[#5D5551] hover:border-[#5D5551] cursor-pointer"
                      >
                        Select
                      </button>
                    </div>
                  ))
                )}
              </div>

              {backupFiles.length > 0 && (
                <div className="mt-3 border-t border-[#B7B1AD]/50 pt-2.5">
                  <p className="mb-1.5 text-[11px] font-medium text-[#8E847E]">
                    Saved Backups in This Folder
                  </p>
                  <div className="space-y-1.5">
                    {backupFiles.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between rounded-xl border border-[#B7B1AD]/70 bg-[#FAF9F8] px-3 py-2 text-xs"
                      >
                        <span className="truncate font-medium text-[#5D5551]">
                          {file.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRestoreClick(file)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#5D5551] bg-white px-2.5 py-1 text-[11px] font-medium text-[#5D5551] hover:bg-[#F3F1EF] cursor-pointer"
                        >
                          <CloudDownload className="h-3 w-3" />
                          <span>Restore</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Confirmation Dialog for Mutating / Overwriting Operations */}
        {pendingAction && (
          <div className="mt-4 rounded-2xl border border-[#5D5551] bg-[#FEF9E8] p-4">
            <p className="text-xs font-semibold text-[#5D5551]">
              {pendingAction.type === 'overwrite-backup' &&
                `Overwrite existing "papier-notes-backup.json" in "${driveConfig.folderName}"?`}
              {pendingAction.type === 'restore-backup' &&
                `Restore "${pendingAction.fileName}" and replace your current local shelf?`}
              {pendingAction.type === 'enable-autosync' &&
                `Enable auto-sync to automatically update "papier-notes-backup.json" in "${driveConfig.folderName}"?`}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={confirmPendingAction}
                className="rounded-full border border-[#5D5551] bg-white px-4 py-1.5 text-xs font-semibold text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                className="rounded-full border border-[#B7B1AD] px-4 py-1.5 text-xs text-[#5D5551] hover:bg-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {statusMessage && (
          <p
            className="mt-3 rounded-xl border border-[#B7B1AD] px-3 py-2 text-xs font-medium text-[#5D5551]"
            style={{backgroundColor: theme.tintBg}}
          >
            {statusMessage}
          </p>
        )}

        {errorMessage && (
          <p className="mt-3 rounded-xl border border-[#B45353] bg-[#FEE2E2] px-3 py-2 text-xs text-[#991B1B]">
            {errorMessage}
          </p>
        )}
      </div>
    </div>
  );
};

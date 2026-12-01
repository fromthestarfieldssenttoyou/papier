import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {User} from 'firebase/auth';
import {BookOpen, Cloud, Sparkles, Star} from 'lucide-react';
import {GoogleDriveModal} from './components/GoogleDriveModal';
import {NotebookModal} from './components/NotebookModal';
import {NoteEditorView} from './components/NoteEditorView';
import {OfflineIndicator} from './components/OfflineIndicator';
import {RetroHeaderCard} from './components/RetroHeaderCard';
import {ShelfView} from './components/ShelfView';
import {StickerDrawer} from './components/StickerDrawer';
import {ThemeSwatchBar} from './components/ThemeSwatchBar';
import {StickerTemplate} from './constants/stickers';
import {
  createCustomSwatch,
  PRESET_THEME_SWATCHES,
} from './constants/themes';
import {SEED_NOTEBOOKS} from './data/seedNotebooks';
import {
  findBackupFileInFolder,
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
  uploadJsonBackup,
  uploadPdfToDrive,
} from './services/googleDrive';
import {
  CoverTemplate,
  DriveSyncConfig,
  Notebook,
  PageDecoration,
  ThemeSwatch,
} from './types/papier';
import {
  loadActiveThemeId,
  loadCustomSwatches,
  loadDriveConfig,
  loadNotebooksFromStorage,
  saveActiveThemeId,
  saveCustomSwatches,
  saveDriveConfig,
  saveNotebooksToStorage,
} from './utils/storage';

type BottomTab = 'shelf' | 'favorites' | 'stickers' | 'drive';

export default function App() {
  const [notebooks, setNotebooks] = useState<Notebook[]>(SEED_NOTEBOOKS);
  const [isLoaded, setIsLoaded] = useState(false);

  const [customSwatches, setCustomSwatches] = useState<ThemeSwatch[]>(() =>
    loadCustomSwatches()
  );
  const [activeThemeId, setActiveThemeId] = useState<string>(() =>
    loadActiveThemeId()
  );

  const [activeNotebookId, setActiveNotebookId] = useState<string | null>(null);
  const [bottomTab, setBottomTab] = useState<BottomTab>('shelf');

  // Modals
  const [isNotebookModalOpen, setIsNotebookModalOpen] = useState(false);
  const [editingNotebook, setEditingNotebook] = useState<Notebook | null>(null);
  const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);

  // Sticker target feedback when adding from Stickers tab
  const [stickerTargetNotebookId, setStickerTargetNotebookId] = useState<string>(
    SEED_NOTEBOOKS[0].id
  );
  const [stickerNotice, setStickerNotice] = useState<string | null>(null);

  // Google Drive Auth & Sync State
  const [driveUser, setDriveUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [driveConfig, setDriveConfig] = useState<DriveSyncConfig>(() =>
    loadDriveConfig()
  );

  const autoSyncTimerRef = useRef<number | null>(null);

  // Load persisted notebooks from IndexedDB
  useEffect(() => {
    let mounted = true;
    loadNotebooksFromStorage().then((saved) => {
      if (!mounted) return;
      if (saved && saved.length > 0) {
        setNotebooks(saved);
        setStickerTargetNotebookId(saved[0].id);
      }
      setIsLoaded(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Save notebooks whenever changed after initial load
  useEffect(() => {
    if (!isLoaded) return;
    saveNotebooksToStorage(notebooks);
  }, [notebooks, isLoaded]);

  // Initialize Firebase Auth listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setDriveUser(user);
        setAccessToken(token);
      },
      (user) => {
        setDriveUser(user);
        setAccessToken(getAccessToken());
      }
    );
    return () => unsubscribe();
  }, []);

  // Debounced Google Drive Auto-Sync
  useEffect(() => {
    if (!isLoaded || !driveConfig.autoSync || !accessToken) return;

    if (autoSyncTimerRef.current) {
      window.clearTimeout(autoSyncTimerRef.current);
    }

    autoSyncTimerRef.current = window.setTimeout(async () => {
      try {
        let fileId = driveConfig.backupFileId;
        if (!fileId) {
          const existing = await findBackupFileInFolder(
            accessToken,
            driveConfig.folderId
          );
          fileId = existing?.id || null;
        }
        const uploaded = await uploadJsonBackup(
          accessToken,
          driveConfig.folderId,
          notebooks,
          fileId
        );
        const nextConfig: DriveSyncConfig = {
          ...driveConfig,
          backupFileId: uploaded.id,
          lastSyncedAt: new Date().toISOString(),
        };
        setDriveConfig(nextConfig);
        saveDriveConfig(nextConfig);
      } catch {
        // Silent background retry on next edit; manual errors surface in Drive modal
      }
    }, 2500);

    return () => {
      if (autoSyncTimerRef.current) {
        window.clearTimeout(autoSyncTimerRef.current);
      }
    };
  }, [notebooks, isLoaded, driveConfig.autoSync, driveConfig.folderId, accessToken]);

  const allSwatches = useMemo(
    () => [...PRESET_THEME_SWATCHES, ...customSwatches],
    [customSwatches]
  );

  const activeTheme = useMemo(
    () =>
      allSwatches.find((s) => s.id === activeThemeId) || PRESET_THEME_SWATCHES[0],
    [allSwatches, activeThemeId]
  );

  const handleSelectTheme = (id: string) => {
    setActiveThemeId(id);
    saveActiveThemeId(id);
  };

  const handleAddCustomTheme = (hexColor: string, name: string) => {
    const custom = createCustomSwatch(hexColor, name);
    const exists = allSwatches.some((s) => s.id === custom.id);
    if (!exists) {
      const updated = [...customSwatches, custom];
      setCustomSwatches(updated);
      saveCustomSwatches(updated);
    }
    handleSelectTheme(custom.id);
  };

  const handleUpdateDriveConfig = (cfg: DriveSyncConfig) => {
    setDriveConfig(cfg);
    saveDriveConfig(cfg);
  };

  const handleSignIn = async () => {
    const result = await googleSignIn();
    if (result) {
      setDriveUser(result.user);
      setAccessToken(result.accessToken);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setDriveUser(null);
    setAccessToken(null);
    handleUpdateDriveConfig({...driveConfig, autoSync: false});
  };

  const handleUploadPdfToDrive = async (pdfBlob: Blob, fileName: string) => {
    if (!accessToken) {
      setIsDriveModalOpen(true);
      throw new Error('Please sign in to Google Drive first.');
    }
    await uploadPdfToDrive(accessToken, driveConfig.folderId, fileName, pdfBlob);
    handleUpdateDriveConfig({
      ...driveConfig,
      lastSyncedAt: new Date().toISOString(),
    });
  };

  const handleSaveNotebookModal = (data: {
    title: string;
    subtitle: string;
    spineColor: string;
    coverTemplate: CoverTemplate;
    coverPhotoUrl?: string;
    isFavorite: boolean;
  }) => {
    const now = new Date().toISOString();
    if (editingNotebook) {
      setNotebooks((prev) =>
        prev.map((nb) =>
          nb.id === editingNotebook.id ? {...nb, ...data, updatedAt: now} : nb
        )
      );
    } else {
      const newNotebook: Notebook = {
        id: `nb-${Date.now()}`,
        title: data.title,
        subtitle: data.subtitle,
        spineColor: data.spineColor,
        coverTemplate: data.coverTemplate,
        coverPhotoUrl: data.coverPhotoUrl,
        isFavorite: data.isFavorite,
        createdAt: now,
        updatedAt: now,
        pages: [
          {
            id: `pg-${Date.now()}`,
            title: 'Page 1',
            contentHtml: `<h1>${data.title}</h1><p>Start writing on your stationery sheet...</p>`,
            paperTexture: 'cream-ruled',
            fontFamily: 'cardo',
            fontSize: 18,
            lineHeight: 1.75,
            paragraphSpacing: 12,
            decorations: [],
            updatedAt: now,
          },
        ],
      };
      setNotebooks((prev) => [newNotebook, ...prev]);
    }
    setIsNotebookModalOpen(false);
    setEditingNotebook(null);
  };

  const handleDeleteNotebook = (notebookId: string) => {
    setNotebooks((prev) => prev.filter((nb) => nb.id !== notebookId));
    if (activeNotebookId === notebookId) {
      setActiveNotebookId(null);
    }
    setIsNotebookModalOpen(false);
    setEditingNotebook(null);
  };

  const handleToggleFavorite = (notebookId: string) => {
    setNotebooks((prev) =>
      prev.map((nb) =>
        nb.id === notebookId ? {...nb, isFavorite: !nb.isFavorite} : nb
      )
    );
  };

  const handleUpdateNotebook = useCallback((updated: Notebook) => {
    setNotebooks((prev) =>
      prev.map((nb) => (nb.id === updated.id ? updated : nb))
    );
  }, []);

  const handlePlaceStickerFromCatalog = (
    tpl?: StickerTemplate,
    customImageUrl?: string
  ) => {
    const targetNb =
      notebooks.find((n) => n.id === stickerTargetNotebookId) || notebooks[0];
    if (!targetNb || targetNb.pages.length === 0) return;

    const firstPage = targetNb.pages[0];
    const maxZ = firstPage.decorations.reduce(
      (m, d) => Math.max(m, d.zIndex),
      1
    );
    const dec: PageDecoration = tpl
      ? {
          id: `dec-${Date.now()}`,
          category: tpl.category,
          templateKey: tpl.key,
          x: 340,
          y: 110,
          width: tpl.defaultWidth,
          height: tpl.defaultHeight,
          rotation: tpl.category === 'washi' ? -4 : 0,
          zIndex: maxZ + 1,
          text: tpl.defaultText,
          bgColor: tpl.bgColor,
          textColor: tpl.textColor,
        }
      : {
          id: `dec-img-${Date.now()}`,
          category: 'upload',
          templateKey: 'custom-photo',
          x: 320,
          y: 120,
          width: 170,
          height: 170,
          rotation: -2,
          zIndex: maxZ + 1,
          imageUrl: customImageUrl,
        };

    const now = new Date().toISOString();
    const updatedNb: Notebook = {
      ...targetNb,
      updatedAt: now,
      pages: targetNb.pages.map((p, i) =>
        i === 0 ? {...p, decorations: [...p.decorations, dec], updatedAt: now} : p
      ),
    };
    handleUpdateNotebook(updatedNb);
    setStickerNotice(
      `Placed onto "${targetNb.title}" (${firstPage.title}).`
    );
    setTimeout(() => setStickerNotice(null), 3000);
  };

  const activeNotebook = notebooks.find((n) => n.id === activeNotebookId) || null;
  const totalPages = notebooks.reduce((sum, nb) => sum + nb.pages.length, 0);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#5D5551]">
      {/* Website Top Navigation Bar */}
      <header className="no-print sticky top-0 z-40 border-b border-[#B7B1AD] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveNotebookId(null);
              setBottomTab('shelf');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src="/icon.svg"
              alt="Papier Notes"
              className="h-8 w-8 rounded-lg border border-[#5D5551]"
            />
            <span
              className="text-lg font-bold tracking-tight text-[#4A433F]"
              style={{fontFamily: 'var(--font-serif-paper)'}}
            >
              Papier Notes
            </span>
          </button>

          {/* Zone 2: Single-Line Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#7D736E]"
          >
            <button
              type="button"
              onClick={() => {
                setActiveNotebookId(null);
                setBottomTab('shelf');
              }}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                !activeNotebook && bottomTab === 'shelf'
                  ? 'border-b-2 border-[#5D5551] text-[#3C3633]'
                  : 'hover:text-[#3C3633]'
              }`}
            >
              Bookshelf
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveNotebookId(null);
                setBottomTab('favorites');
              }}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                !activeNotebook && bottomTab === 'favorites'
                  ? 'border-b-2 border-[#5D5551] text-[#3C3633]'
                  : 'hover:text-[#3C3633]'
              }`}
            >
              Favorites
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveNotebookId(null);
                setBottomTab('stickers');
              }}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                !activeNotebook && bottomTab === 'stickers'
                  ? 'border-b-2 border-[#5D5551] text-[#3C3633]'
                  : 'hover:text-[#3C3633]'
              }`}
            >
              Stickers
            </button>
            <button
              type="button"
              onClick={() => setIsDriveModalOpen(true)}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                isDriveModalOpen
                  ? 'border-b-2 border-[#5D5551] text-[#3C3633]'
                  : 'hover:text-[#3C3633]'
              }`}
            >
              Google Drive
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditingNotebook(null);
                setIsNotebookModalOpen(true);
              }}
              style={{backgroundColor: activeTheme.pillBg}}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#5D5551] px-4 py-2 text-xs font-semibold text-[#5D5551] transition-colors hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>+ New Notebook</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#B7B1AD] text-[#5D5551] md:hidden cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Responsive Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-[#B7B1AD]/60 bg-white px-4 py-3 md:hidden">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveNotebookId(null);
                  setBottomTab('shelf');
                  setMobileMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#B7B1AD] px-3.5 py-1.5 text-xs font-medium text-[#5D5551]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Bookshelf</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveNotebookId(null);
                  setBottomTab('favorites');
                  setMobileMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#B7B1AD] px-3.5 py-1.5 text-xs font-medium text-[#5D5551]"
              >
                <Star className="h-3.5 w-3.5" />
                <span>Favorites</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveNotebookId(null);
                  setBottomTab('stickers');
                  setMobileMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#B7B1AD] px-3.5 py-1.5 text-xs font-medium text-[#5D5551]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Stickers</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsDriveModalOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#B7B1AD] px-3.5 py-1.5 text-xs font-medium text-[#5D5551]"
              >
                <Cloud className="h-3.5 w-3.5" />
                <span>Google Drive</span>
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 pt-6 pb-14 sm:px-8">
        {/* Retro Mini-Window Header Card */}
        <RetroHeaderCard
          theme={activeTheme}
          notebookCount={notebooks.length}
          pageCount={totalPages}
          isDriveConnected={!!accessToken}
          driveUserEmail={driveUser?.email}
          onOpenDriveModal={() => setIsDriveModalOpen(true)}
          activeViewTitle={
            activeNotebook ? 'papier_editor.exe' : 'papier_shelf.exe'
          }
        />

        {/* Full-Width Circular Pastel Theme Swatch Bar */}
        <ThemeSwatchBar
          swatches={allSwatches}
          activeThemeId={activeTheme.id}
          onSelectTheme={handleSelectTheme}
          onAddCustomTheme={handleAddCustomTheme}
        />

        {/* Active View: Note Editor OR Shelf / Stickers */}
        {activeNotebook ? (
          <NoteEditorView
            notebook={activeNotebook}
            theme={activeTheme}
            isDriveConnected={!!accessToken}
            onUpdateNotebook={handleUpdateNotebook}
            onDone={() => setActiveNotebookId(null)}
            onUploadPdfToDrive={handleUploadPdfToDrive}
            onOpenDriveModal={() => setIsDriveModalOpen(true)}
          />
        ) : bottomTab === 'stickers' ? (
          <div className="space-y-4 rounded-2xl border border-[#5D5551] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#B7B1AD]/60 pb-3">
              <div>
                <h2
                  className="text-lg font-bold text-[#4A433F]"
                  style={{fontFamily: 'var(--font-serif-paper)'}}
                >
                  Stationery &amp; Sticker Studio
                </h2>
                <p className="text-xs text-[#8E847E]">
                  Pick a target notebook and tap any sticker, washi tape, or memo to add it
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-[#5D5551]">
                  Target Notebook:
                </label>
                <select
                  value={stickerTargetNotebookId}
                  onChange={(e) => setStickerTargetNotebookId(e.target.value)}
                  className="h-9 rounded-full border border-[#5D5551] bg-white px-3 text-xs font-medium text-[#5D5551] focus:outline-none cursor-pointer"
                >
                  {notebooks.map((nb) => (
                    <option key={nb.id} value={nb.id}>
                      {nb.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {stickerNotice && (
              <div
                className="flex items-center justify-between rounded-xl border border-[#5D5551] px-4 py-2 text-xs font-medium text-[#5D5551]"
                style={{backgroundColor: activeTheme.tintBg}}
              >
                <span>{stickerNotice}</span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveNotebookId(stickerTargetNotebookId);
                    setBottomTab('shelf');
                  }}
                  className="underline cursor-pointer"
                >
                  Open Notebook
                </button>
              </div>
            )}

            <StickerDrawer
              theme={activeTheme}
              onAddTemplate={(tpl) => handlePlaceStickerFromCatalog(tpl)}
              onAddUploadedImage={(url) =>
                handlePlaceStickerFromCatalog(undefined, url)
              }
            />
          </div>
        ) : (
          <ShelfView
            notebooks={notebooks}
            theme={activeTheme}
            filterFavoritesOnly={bottomTab === 'favorites'}
            onChangeFilterFavorites={(fav) =>
              setBottomTab(fav ? 'favorites' : 'shelf')
            }
            onOpenNotebook={(nb) => setActiveNotebookId(nb.id)}
            onCreateNotebook={() => {
              setEditingNotebook(null);
              setIsNotebookModalOpen(true);
            }}
            onEditNotebook={(nb) => {
              setEditingNotebook(nb);
              setIsNotebookModalOpen(true);
            }}
            onToggleFavorite={handleToggleFavorite}
          />
        )}
      </main>

      {/* Clean Editorial Website Footer */}
      <footer className="no-print border-t border-[#B7B1AD]/70 bg-[#FAF9F8]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-[#857B76] sm:flex-row sm:px-8">
          <p>
            <strong
              className="font-semibold text-[#5D5551]"
              style={{fontFamily: 'var(--font-serif-paper)'}}
            >
              Papier Notes
            </strong>{' '}
            · Minimalist Digital Stationery, PDF Export &amp; Google Drive Sync
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                setActiveNotebookId(null);
                setBottomTab('shelf');
              }}
              className="hover:text-[#3C3633] cursor-pointer"
            >
              Bookshelf
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveNotebookId(null);
                setBottomTab('stickers');
              }}
              className="hover:text-[#3C3633] cursor-pointer"
            >
              Stickers
            </button>
            <button
              type="button"
              onClick={() => setIsDriveModalOpen(true)}
              className="hover:text-[#3C3633] cursor-pointer"
            >
              Google Drive
            </button>
          </div>
        </div>
      </footer>

      {/* Modals & Offline Banner */}
      <OfflineIndicator />

      {isNotebookModalOpen && (
        <NotebookModal
          theme={activeTheme}
          existingNotebook={editingNotebook}
          onClose={() => {
            setIsNotebookModalOpen(false);
            setEditingNotebook(null);
          }}
          onSave={handleSaveNotebookModal}
          onDelete={handleDeleteNotebook}
        />
      )}

      {isDriveModalOpen && (
        <GoogleDriveModal
          theme={activeTheme}
          user={driveUser}
          accessToken={accessToken}
          driveConfig={driveConfig}
          notebooks={notebooks}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onUpdateDriveConfig={handleUpdateDriveConfig}
          onRestoreNotebooks={(restored) => {
            setNotebooks(restored);
            setActiveNotebookId(null);
          }}
          onClose={() => setIsDriveModalOpen(false)}
        />
      )}
    </div>
  );
}

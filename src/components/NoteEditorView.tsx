import React, {useCallback, useEffect, useRef, useState} from 'react';
import DOMPurify from 'dompurify';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  CloudUpload,
  Download,
  FileDown,
  Heading1,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Plus,
  Printer,
  Redo2,
  Sparkles,
  Trash2,
  Underline,
  Undo2,
} from 'lucide-react';
import {StickerTemplate} from '../constants/stickers';
import {
  FontFamilyOption,
  Notebook,
  NotePage,
  PageDecoration,
  PaperTexture,
  ThemeSwatch,
} from '../types/papier';
import {generatePdfFromElements} from '../utils/pdfExport';
import {DecorationGraphic} from './DecorationGraphic';
import {DecorationItem} from './DecorationItem';
import {StickerDrawer} from './StickerDrawer';

interface NoteEditorViewProps {
  notebook: Notebook;
  theme: ThemeSwatch;
  isDriveConnected: boolean;
  onUpdateNotebook: (updated: Notebook) => void;
  onDone: () => void;
  onUploadPdfToDrive: (pdfBlob: Blob, fileName: string) => Promise<void>;
  onOpenDriveModal: () => void;
}

interface Snapshot {
  contentHtml: string;
  decorations: PageDecoration[];
}

const PAPER_TEXTURE_OPTIONS: {id: PaperTexture; label: string; className: string}[] = [
  {id: 'cream-ruled', label: 'Cream Ruled', className: 'paper-cream-ruled'},
  {id: 'dot-grid', label: 'Dot Grid', className: 'paper-dot-grid'},
  {id: 'grid', label: 'Grid', className: 'paper-grid'},
  {id: 'blank', label: 'Blank', className: 'paper-blank'},
];

const FONT_OPTIONS: {id: FontFamilyOption; label: string; cssFamily: string}[] = [
  {id: 'cardo', label: 'Cardo Serif', cssFamily: 'var(--font-serif-paper)'},
  {id: 'sans', label: 'Clean Sans', cssFamily: 'var(--font-sans-paper)'},
  {id: 'handwritten', label: 'Handwritten', cssFamily: 'var(--font-hand-paper)'},
];

function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: [
      'p',
      'br',
      'b',
      'strong',
      'i',
      'em',
      'u',
      'h1',
      'h2',
      'h3',
      'ul',
      'ol',
      'li',
      'div',
      'span',
    ],
    ALLOWED_ATTR: ['style', 'align'],
  });
}

export const NoteEditorView: React.FC<NoteEditorViewProps> = ({
  notebook,
  theme,
  isDriveConnected,
  onUpdateNotebook,
  onDone,
  onUploadPdfToDrive,
  onOpenDriveModal,
}) => {
  const [activePageId, setActivePageId] = useState<string>(
    notebook.pages[0]?.id || ''
  );
  const [selectedDecorationId, setSelectedDecorationId] = useState<string | null>(
    null
  );
  const [showStickerDrawer, setShowStickerDrawer] = useState<boolean>(true);
  const [showExportMenu, setShowExportMenu] = useState<boolean>(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  // History per page session
  const [undoStack, setUndoStack] = useState<Snapshot[]>([]);
  const [redoStack, setRedoStack] = useState<Snapshot[]>([]);

  const editorRef = useRef<HTMLDivElement>(null);
  const activeSheetRef = useRef<HTMLDivElement>(null);
  const fullExportRefs = useRef<(HTMLDivElement | null)[]>([]);

  const activePage: NotePage =
    notebook.pages.find((p) => p.id === activePageId) || notebook.pages[0];

  // Sync contentEditable DOM when switching pages
  useEffect(() => {
    if (editorRef.current && activePage) {
      const sanitized = sanitizeHtml(activePage.contentHtml);
      if (editorRef.current.innerHTML !== sanitized) {
        editorRef.current.innerHTML = sanitized;
      }
    }
    setSelectedDecorationId(null);
    setUndoStack([]);
    setRedoStack([]);
  }, [activePage?.id]);

  const updateActivePage = useCallback(
    (updater: (page: NotePage) => NotePage, recordSnapshot = false) => {
      if (!activePage) return;
      if (recordSnapshot) {
        setUndoStack((prev) => [
          ...prev.slice(-24),
          {
            contentHtml: activePage.contentHtml,
            decorations: JSON.parse(JSON.stringify(activePage.decorations)),
          },
        ]);
        setRedoStack([]);
      }

      const now = new Date().toISOString();
      const updatedPages = notebook.pages.map((pg) =>
        pg.id === activePage.id ? {...updater(pg), updatedAt: now} : pg
      );
      onUpdateNotebook({
        ...notebook,
        pages: updatedPages,
        updatedAt: now,
      });
    },
    [activePage, notebook, onUpdateNotebook]
  );

  const handleUndo = () => {
    if (!activePage || undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((r) => [
      ...r,
      {
        contentHtml: activePage.contentHtml,
        decorations: JSON.parse(JSON.stringify(activePage.decorations)),
      },
    ]);
    setUndoStack((u) => u.slice(0, -1));
    updateActivePage(
      (pg) => ({
        ...pg,
        contentHtml: prev.contentHtml,
        decorations: prev.decorations,
      }),
      false
    );
    if (editorRef.current) {
      editorRef.current.innerHTML = prev.contentHtml;
    }
  };

  const handleRedo = () => {
    if (!activePage || redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [
      ...u,
      {
        contentHtml: activePage.contentHtml,
        decorations: JSON.parse(JSON.stringify(activePage.decorations)),
      },
    ]);
    setRedoStack((r) => r.slice(0, -1));
    updateActivePage(
      (pg) => ({
        ...pg,
        contentHtml: next.contentHtml,
        decorations: next.decorations,
      }),
      false
    );
    if (editorRef.current) {
      editorRef.current.innerHTML = next.contentHtml;
    }
  };

  const execFormat = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    if (editorRef.current) {
      const cleaned = sanitizeHtml(editorRef.current.innerHTML);
      updateActivePage((pg) => ({...pg, contentHtml: cleaned}), true);
    }
  };

  const handleContentInput = () => {
    if (!editorRef.current) return;
    const cleaned = sanitizeHtml(editorRef.current.innerHTML);
    updateActivePage((pg) => ({...pg, contentHtml: cleaned}), true);
  };

  const handleAddPage = () => {
    const newId = `pg-${Date.now()}`;
    const now = new Date().toISOString();
    const newPage: NotePage = {
      id: newId,
      title: `Page ${notebook.pages.length + 1}`,
      contentHtml: `<p>Begin writing on a fresh sheet...</p>`,
      paperTexture: activePage?.paperTexture || 'cream-ruled',
      fontFamily: activePage?.fontFamily || 'cardo',
      fontSize: activePage?.fontSize || 18,
      lineHeight: activePage?.lineHeight || 1.75,
      paragraphSpacing: activePage?.paragraphSpacing || 12,
      decorations: [],
      updatedAt: now,
    };
    onUpdateNotebook({
      ...notebook,
      pages: [...notebook.pages, newPage],
      updatedAt: now,
    });
    setActivePageId(newId);
  };

  const handleDeletePage = (pageId: string) => {
    if (notebook.pages.length <= 1) return;
    const remaining = notebook.pages.filter((p) => p.id !== pageId);
    onUpdateNotebook({
      ...notebook,
      pages: remaining,
      updatedAt: new Date().toISOString(),
    });
    if (activePageId === pageId && remaining[0]) {
      setActivePageId(remaining[0].id);
    }
  };

  const handleAddStickerTemplate = (tpl: StickerTemplate) => {
    if (!activePage) return;
    const maxZ = activePage.decorations.reduce((m, d) => Math.max(m, d.zIndex), 1);
    const offset = (activePage.decorations.length % 5) * 22;
    const dec: PageDecoration = {
      id: `dec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category: tpl.category,
      templateKey: tpl.key,
      x: 340 + offset,
      y: 80 + offset,
      width: tpl.defaultWidth,
      height: tpl.defaultHeight,
      rotation: tpl.category === 'washi' ? -4 : 0,
      zIndex: maxZ + 1,
      text: tpl.defaultText,
      bgColor: tpl.bgColor,
      textColor: tpl.textColor,
    };
    updateActivePage(
      (pg) => ({...pg, decorations: [...pg.decorations, dec]}),
      true
    );
    setSelectedDecorationId(dec.id);
  };

  const handleAddUploadedImage = (dataUrl: string) => {
    if (!activePage) return;
    const maxZ = activePage.decorations.reduce((m, d) => Math.max(m, d.zIndex), 1);
    const dec: PageDecoration = {
      id: `dec-img-${Date.now()}`,
      category: 'upload',
      templateKey: 'custom-photo',
      x: 320,
      y: 120,
      width: 170,
      height: 170,
      rotation: -2,
      zIndex: maxZ + 1,
      imageUrl: dataUrl,
    };
    updateActivePage(
      (pg) => ({...pg, decorations: [...pg.decorations, dec]}),
      true
    );
    setSelectedDecorationId(dec.id);
  };

  const handleExportCurrentPagePdf = async () => {
    if (!activeSheetRef.current || !activePage) return;
    setSelectedDecorationId(null);
    setIsExporting(true);
    setShowExportMenu(false);
    setExportStatus('Preparing page PDF...');
    try {
      await new Promise((r) => setTimeout(r, 80));
      await generatePdfFromElements(
        [activeSheetRef.current],
        `${notebook.title}-${activePage.title}`,
        true
      );
      setExportStatus('Page PDF downloaded.');
    } catch {
      setExportStatus('Could not export PDF. Try Print / Save as PDF.');
    } finally {
      setIsExporting(false);
      setTimeout(() => setExportStatus(null), 3500);
    }
  };

  const handleExportNotebookPdf = async (uploadToDrive = false) => {
    setSelectedDecorationId(null);
    setIsExporting(true);
    setShowExportMenu(false);
    setExportStatus(
      uploadToDrive ? 'Generating PDF for Google Drive...' : 'Generating notebook PDF...'
    );
    try {
      await new Promise((r) => setTimeout(r, 120));
      const nodes = fullExportRefs.current.filter(
        (el): el is HTMLDivElement => el !== null
      );
      const blob = await generatePdfFromElements(
        nodes,
        notebook.title,
        !uploadToDrive
      );
      if (uploadToDrive) {
        await onUploadPdfToDrive(blob, `${notebook.title}.pdf`);
        setExportStatus('Notebook PDF uploaded to Google Drive!');
      } else {
        setExportStatus('Complete notebook PDF downloaded.');
      }
    } catch (err) {
      setExportStatus(
        err instanceof Error ? err.message : 'PDF export failed.'
      );
    } finally {
      setIsExporting(false);
      setTimeout(() => setExportStatus(null), 4000);
    }
  };

  const handlePrintPdf = () => {
    setSelectedDecorationId(null);
    setShowExportMenu(false);
    setTimeout(() => window.print(), 80);
  };

  if (!activePage) return null;

  const activeFontCss =
    FONT_OPTIONS.find((f) => f.id === activePage.fontFamily)?.cssFamily ||
    'var(--font-serif-paper)';

  const activePaperClass =
    PAPER_TEXTURE_OPTIONS.find((p) => p.id === activePage.paperTexture)
      ?.className || 'paper-cream-ruled';

  return (
    <div className="space-y-4">
      {/* Top Action Strip: Full-width pastel-tinted outlined pill buttons + PDF & Stickers */}
      <div className="no-print flex flex-col gap-3 rounded-2xl border border-[#5D5551] bg-white p-3.5">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={onDone}
            style={{backgroundColor: theme.pillBg}}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#5D5551] px-5 text-sm font-medium text-[#5D5551] transition-colors hover:opacity-90 cursor-pointer"
          >
            <Check className="h-4 w-4" />
            <span>Done</span>
          </button>

          <button
            type="button"
            onClick={handleAddPage}
            style={{backgroundColor: theme.pillBg}}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#5D5551] px-5 text-sm font-medium text-[#5D5551] transition-colors hover:opacity-90 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>+ New Page</span>
          </button>
        </div>

        {/* Notebook Title, Page Switcher & Export / Stickers Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#B7B1AD]/50 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="text-base font-bold text-[#4A433F]"
              style={{fontFamily: 'var(--font-serif-paper)'}}
            >
              {notebook.title}
            </span>
            <span className="text-xs text-[#B7B1AD]">/</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {notebook.pages.map((pg, idx) => {
                const isActive = pg.id === activePage.id;
                return (
                  <div key={pg.id} className="inline-flex items-center">
                    <button
                      type="button"
                      onClick={() => setActivePageId(pg.id)}
                      style={{
                        backgroundColor: isActive ? theme.tintBg : '#FFFFFF',
                      }}
                      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#5D5551] text-[#5D5551]'
                          : 'border-[#B7B1AD] text-[#7D736E] hover:border-[#5D5551]'
                      }`}
                    >
                      <span className="tabular-nums">{idx + 1}.</span>
                      <span className="max-w-[110px] truncate">{pg.title}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowStickerDrawer((prev) => !prev)}
              style={{
                backgroundColor: showStickerDrawer ? theme.tintBg : '#FFFFFF',
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#5D5551] px-3.5 text-xs font-medium text-[#5D5551] transition-colors hover:bg-[#FAF8F7] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{showStickerDrawer ? 'Hide Stickers' : 'Stickers'}</span>
            </button>

            <div className="relative">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => setShowExportMenu((prev) => !prev)}
                style={{backgroundColor: theme.pillBg}}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#5D5551] px-3.5 text-xs font-medium text-[#5D5551] transition-colors hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                <FileDown className="h-3.5 w-3.5" />
                <span>{isExporting ? 'Exporting...' : 'Export PDF'}</span>
              </button>

              {showExportMenu && (
                <div className="absolute right-0 z-40 mt-2 w-60 rounded-2xl border border-[#5D5551] bg-white p-1.5 shadow-lg">
                  <button
                    type="button"
                    onClick={handleExportCurrentPagePdf}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Current Page PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportNotebookPdf(false)}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    <span>Download Full Notebook PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintPdf}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Print / Browser Save PDF</span>
                  </button>
                  <div className="my-1 border-t border-[#B7B1AD]/50" />
                  {isDriveConnected ? (
                    <button
                      type="button"
                      onClick={() => handleExportNotebookPdf(true)}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
                    >
                      <CloudUpload className="h-3.5 w-3.5" />
                      <span>Upload Notebook PDF to Drive</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setShowExportMenu(false);
                        onOpenDriveModal();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#7D736E] hover:bg-[#FAF8F7] cursor-pointer"
                    >
                      <CloudUpload className="h-3.5 w-3.5" />
                      <span>Connect Drive to Upload PDF</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {exportStatus && (
          <div
            className="rounded-xl border border-[#B7B1AD] px-3 py-1.5 text-xs font-medium text-[#5D5551]"
            style={{backgroundColor: theme.tintLight}}
          >
            {exportStatus}
          </div>
        )}
      </div>

      {/* Rich-Text Formatting & Sheet Customization Toolbar */}
      <div className="no-print flex flex-wrap items-center gap-2 rounded-2xl border border-[#B7B1AD] bg-white p-3">
        {/* Undo / Redo */}
        <div className="flex items-center gap-1 border-r border-[#B7B1AD]/60 pr-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            title="Undo"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#5D5551] hover:border-[#B7B1AD] hover:bg-[#FAF8F7] disabled:opacity-35 cursor-pointer"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            title="Redo"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#5D5551] hover:border-[#B7B1AD] hover:bg-[#FAF8F7] disabled:opacity-35 cursor-pointer"
          >
            <Redo2 className="h-4 w-4" />
          </button>
        </div>

        {/* Font Family & Size */}
        <div className="flex items-center gap-1.5 border-r border-[#B7B1AD]/60 pr-2">
          <select
            aria-label="Font family"
            value={activePage.fontFamily}
            onChange={(e) =>
              updateActivePage((pg) => ({
                ...pg,
                fontFamily: e.target.value as FontFamilyOption,
              }))
            }
            className="h-8 rounded-lg border border-[#B7B1AD] bg-white px-2 text-xs text-[#5D5551] focus:border-[#5D5551] focus:outline-none cursor-pointer"
          >
            {FONT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Font size"
            value={activePage.fontSize}
            onChange={(e) =>
              updateActivePage((pg) => ({
                ...pg,
                fontSize: Number(e.target.value),
              }))
            }
            className="h-8 rounded-lg border border-[#B7B1AD] bg-white px-2 text-xs text-[#5D5551] tabular-nums focus:border-[#5D5551] focus:outline-none cursor-pointer"
          >
            {[14, 16, 18, 20, 22, 24, 28].map((sz) => (
              <option key={sz} value={sz}>
                {sz}px
              </option>
            ))}
          </select>
        </div>

        {/* Headings & Inline Style */}
        <div className="flex items-center gap-1 border-r border-[#B7B1AD]/60 pr-2">
          <button
            type="button"
            onClick={() => execFormat('formatBlock', '<h1>')}
            title="Heading 1"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
          >
            <Heading1 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => execFormat('formatBlock', '<h2>')}
            title="Heading 2"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
          >
            <Heading2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => execFormat('formatBlock', '<p>')}
            title="Body Paragraph"
            className="flex h-8 px-2 items-center justify-center rounded-lg text-[11px] font-medium text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
          >
            P
          </button>
          <button
            type="button"
            onClick={() => execFormat('bold')}
            title="Bold"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => execFormat('italic')}
            title="Italic"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
          >
            <Italic className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => execFormat('underline')}
            title="Underline"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
          >
            <Underline className="h-4 w-4" />
          </button>
        </div>

        {/* Alignment */}
        <div className="flex items-center gap-1 border-r border-[#B7B1AD]/60 pr-2">
          <button
            type="button"
            onClick={() => execFormat('justifyLeft')}
            title="Align Left"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
          >
            <AlignLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => execFormat('justifyCenter')}
            title="Align Center"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
          >
            <AlignCenter className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => execFormat('justifyRight')}
            title="Align Right"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
          >
            <AlignRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => execFormat('justifyFull')}
            title="Justify"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
          >
            <AlignJustify className="h-4 w-4" />
          </button>
        </div>

        {/* Lists */}
        <div className="flex items-center gap-1 border-r border-[#B7B1AD]/60 pr-2">
          <button
            type="button"
            onClick={() => execFormat('insertUnorderedList')}
            title="Bullet List"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => execFormat('insertOrderedList')}
            title="Numbered List"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
          >
            <ListOrdered className="h-4 w-4" />
          </button>
        </div>

        {/* Line Spacing & Paragraph Spacing */}
        <div className="flex flex-wrap items-center gap-3 border-r border-[#B7B1AD]/60 pr-2 text-[11px] text-[#5D5551]">
          <label className="flex items-center gap-1.5">
            <span>Line:</span>
            <input
              type="range"
              min="1.3"
              max="2.4"
              step="0.05"
              value={activePage.lineHeight}
              onChange={(e) =>
                updateActivePage((pg) => ({
                  ...pg,
                  lineHeight: Number(e.target.value),
                }))
              }
              className="w-14 accent-[#5D5551] cursor-pointer"
            />
            <span className="w-7 tabular-nums">{activePage.lineHeight.toFixed(1)}</span>
          </label>
          <label className="flex items-center gap-1.5">
            <span>Para:</span>
            <input
              type="range"
              min="4"
              max="28"
              step="2"
              value={activePage.paragraphSpacing}
              onChange={(e) =>
                updateActivePage((pg) => ({
                  ...pg,
                  paragraphSpacing: Number(e.target.value),
                }))
              }
              className="w-14 accent-[#5D5551] cursor-pointer"
            />
            <span className="w-7 tabular-nums">{activePage.paragraphSpacing}px</span>
          </label>
        </div>

        {/* Paper Texture Picker */}
        <div className="flex flex-wrap items-center gap-1">
          {PAPER_TEXTURE_OPTIONS.map((tex) => {
            const active = activePage.paperTexture === tex.id;
            return (
              <button
                key={tex.id}
                type="button"
                onClick={() =>
                  updateActivePage((pg) => ({...pg, paperTexture: tex.id}))
                }
                style={{backgroundColor: active ? theme.tintBg : '#FFFFFF'}}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#5D5551] text-[#5D5551]'
                    : 'border-[#B7B1AD] text-[#7D736E] hover:border-[#5D5551]'
                }`}
              >
                {tex.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workspace: Writing Sheet + Optional Sticker Drawer */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Writing Sheet Column */}
        <div
          className={`no-print ${
            showStickerDrawer ? 'lg:col-span-8' : 'lg:col-span-12'
          }`}
        >
          {/* Sheet Header Meta */}
          <div className="mb-2 flex items-center justify-between px-1">
            <input
              type="text"
              value={activePage.title}
              onChange={(e) =>
                updateActivePage((pg) => ({...pg, title: e.target.value}))
              }
              placeholder="Page title..."
              className="w-64 rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-[#5D5551] focus:border-[#B7B1AD] focus:bg-white focus:outline-none"
            />
            {notebook.pages.length > 1 && (
              <button
                type="button"
                onClick={() => handleDeletePage(activePage.id)}
                className="inline-flex items-center gap-1 rounded-full border border-[#B7B1AD] px-2.5 py-1 text-[11px] text-[#8E847E] hover:border-[#B45353] hover:text-[#991B1B] cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                <span>Delete Page</span>
              </button>
            )}
          </div>

          {/* Interactive Stationery Sheet */}
          <div className="overflow-x-auto pb-4">
            <div
              ref={activeSheetRef}
              onClick={() => setSelectedDecorationId(null)}
              className={`relative mx-auto min-h-[760px] w-full min-w-[340px] max-w-[740px] overflow-hidden rounded-2xl border border-[#5D5551] shadow-[0_6px_22px_rgba(93,85,81,0.08)] ${activePaperClass}`}
            >
              {/* Subtle left notebook margin binding detail */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-9 w-[1px] bg-[#E2B5C1]/55"
              />

              {/* Editable Rich-Text Layer */}
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={handleContentInput}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedDecorationId(null);
                }}
                style={
                  {
                    fontFamily: activeFontCss,
                    fontSize: `${activePage.fontSize}px`,
                    lineHeight: activePage.lineHeight,
                    '--paragraph-spacing': `${activePage.paragraphSpacing}px`,
                  } as React.CSSProperties
                }
                className="papier-prose relative z-0 min-h-[720px] px-12 py-10 text-[#463F3B]"
              />

              {/* Interactive Decorations Layer */}
              {activePage.decorations.map((dec) => (
                <DecorationItem
                  key={dec.id}
                  decoration={dec}
                  theme={theme}
                  isSelected={selectedDecorationId === dec.id}
                  onSelect={() => setSelectedDecorationId(dec.id)}
                  onChange={(updatedDec) =>
                    updateActivePage((pg) => ({
                      ...pg,
                      decorations: pg.decorations.map((d) =>
                        d.id === updatedDec.id ? updatedDec : d
                      ),
                    }))
                  }
                  onBringForward={() =>
                    updateActivePage(
                      (pg) => ({
                        ...pg,
                        decorations: pg.decorations.map((d) =>
                          d.id === dec.id ? {...d, zIndex: d.zIndex + 1} : d
                        ),
                      }),
                      true
                    )
                  }
                  onSendBackward={() =>
                    updateActivePage(
                      (pg) => ({
                        ...pg,
                        decorations: pg.decorations.map((d) =>
                          d.id === dec.id
                            ? {...d, zIndex: Math.max(1, d.zIndex - 1)}
                            : d
                        ),
                      }),
                      true
                    )
                  }
                  onDuplicate={() => {
                    const maxZ = activePage.decorations.reduce(
                      (m, d) => Math.max(m, d.zIndex),
                      1
                    );
                    const clone: PageDecoration = {
                      ...dec,
                      id: `dec-${Date.now()}`,
                      x: dec.x + 22,
                      y: dec.y + 22,
                      zIndex: maxZ + 1,
                    };
                    updateActivePage(
                      (pg) => ({
                        ...pg,
                        decorations: [...pg.decorations, clone],
                      }),
                      true
                    );
                    setSelectedDecorationId(clone.id);
                  }}
                  onDelete={() => {
                    updateActivePage(
                      (pg) => ({
                        ...pg,
                        decorations: pg.decorations.filter(
                          (d) => d.id !== dec.id
                        ),
                      }),
                      true
                    );
                    setSelectedDecorationId(null);
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Sticker & Decoration Studio Sidebar */}
        {showStickerDrawer && (
          <div className="lg:col-span-4 lg:sticky lg:top-4">
            <StickerDrawer
              theme={theme}
              onAddTemplate={handleAddStickerTemplate}
              onAddUploadedImage={handleAddUploadedImage}
              onClose={() => setShowStickerDrawer(false)}
            />
          </div>
        )}
      </div>

      {/* Off-screen Full Notebook Render Container (used for Multi-Page PDF Export & Native Print) */}
      <div
        aria-hidden="true"
        className="print-only-sheet pointer-events-none fixed -left-[99999px] top-0 opacity-0 print:static print:opacity-100"
      >
        {notebook.pages.map((pg, idx) => {
          const pgFont =
            FONT_OPTIONS.find((f) => f.id === pg.fontFamily)?.cssFamily ||
            'var(--font-serif-paper)';
          const pgTexture =
            PAPER_TEXTURE_OPTIONS.find((p) => p.id === pg.paperTexture)
              ?.className || 'paper-cream-ruled';

          return (
            <div
              key={pg.id}
              ref={(el) => {
                fullExportRefs.current[idx] = el;
              }}
              className={`relative mx-auto mb-6 min-h-[960px] w-[720px] overflow-hidden rounded-xl border border-[#5D5551] print:mb-0 print:border-none ${pgTexture} ${
                idx < notebook.pages.length - 1 ? 'print-page-break' : ''
              }`}
            >
              <div className="pointer-events-none absolute inset-y-0 left-9 w-[1px] bg-[#E2B5C1]/55" />
              <div className="border-b border-[#B7B1AD]/40 px-12 pt-5 pb-2 text-xs text-[#8E847E]">
                {notebook.title} — {pg.title}
              </div>
              <div
                style={
                  {
                    fontFamily: pgFont,
                    fontSize: `${pg.fontSize}px`,
                    lineHeight: pg.lineHeight,
                    '--paragraph-spacing': `${pg.paragraphSpacing}px`,
                  } as React.CSSProperties
                }
                className="papier-prose relative z-0 px-12 py-8 text-[#463F3B]"
                dangerouslySetInnerHTML={{__html: sanitizeHtml(pg.contentHtml)}}
              />
              {pg.decorations.map((dec) => (
                <div
                  key={dec.id}
                  style={{
                    position: 'absolute',
                    left: `${dec.x}px`,
                    top: `${dec.y}px`,
                    width: `${dec.width}px`,
                    height: `${dec.height}px`,
                    zIndex: dec.zIndex,
                    transform: `rotate(${dec.rotation}deg)`,
                  }}
                >
                  <DecorationGraphic decoration={dec} />
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};

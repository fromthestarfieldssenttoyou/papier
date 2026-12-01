import React, {useRef, useState} from 'react';
import {ImagePlus, Trash2, X} from 'lucide-react';
import {COVER_TEMPLATES, SPINE_COLORS} from '../constants/themes';
import {CoverTemplate, Notebook, ThemeSwatch} from '../types/papier';
import {compressImageFile} from '../utils/storage';

interface NotebookModalProps {
  theme: ThemeSwatch;
  existingNotebook?: Notebook | null;
  onClose: () => void;
  onSave: (data: {
    title: string;
    subtitle: string;
    spineColor: string;
    coverTemplate: CoverTemplate;
    coverPhotoUrl?: string;
    isFavorite: boolean;
  }) => void;
  onDelete?: (notebookId: string) => void;
}

export const NotebookModal: React.FC<NotebookModalProps> = ({
  theme,
  existingNotebook,
  onClose,
  onSave,
  onDelete,
}) => {
  const [title, setTitle] = useState(existingNotebook?.title || '');
  const [subtitle, setSubtitle] = useState(existingNotebook?.subtitle || '');
  const [spineColor, setSpineColor] = useState(
    existingNotebook?.spineColor || SPINE_COLORS[0].color
  );
  const [coverTemplate, setCoverTemplate] = useState<CoverTemplate>(
    existingNotebook?.coverTemplate || 'polaroid-ribbon'
  );
  const [coverPhotoUrl, setCoverPhotoUrl] = useState<string | undefined>(
    existingNotebook?.coverPhotoUrl
  );
  const [isFavorite, setIsFavorite] = useState(existingNotebook?.isFavorite || false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await compressImageFile(file, 720);
      setCoverPhotoUrl(dataUrl);
      setCoverTemplate('custom');
    } catch {
      setUploadError('Could not load that image. Try a PNG or JPG file.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title: title.trim() || 'untitled notebook',
      subtitle: subtitle.trim(),
      spineColor,
      coverTemplate: coverPhotoUrl ? 'custom' : coverTemplate,
      coverPhotoUrl,
      isFavorite,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#5D5551]/30 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#5D5551] bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#B7B1AD]/70 pb-3">
          <h2
            className="text-lg font-bold text-[#4A433F]"
            style={{fontFamily: 'var(--font-serif-paper)'}}
          >
            {existingNotebook ? 'Customize Notebook' : 'New Stationery Notebook'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#5D5551] hover:bg-[#F3F1EF] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#5D5551]">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. my planner <3"
                maxLength={40}
                required
                className="h-10 w-full rounded-xl border border-[#B7B1AD] bg-white px-3 text-sm text-[#5D5551] focus:border-[#5D5551] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#5D5551]">Subtitle</label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="e.g. Daily & Weekly"
                maxLength={40}
                className="h-10 w-full rounded-xl border border-[#B7B1AD] bg-white px-3 text-sm text-[#5D5551] focus:border-[#5D5551] focus:outline-none"
              />
            </div>
          </div>

          {/* Spine / Cover Color */}
          <div>
            <span className="mb-2 block text-xs font-medium text-[#5D5551]">
              Paper Cover &amp; Spine Tint
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              {SPINE_COLORS.map((s) => (
                <button
                  key={s.color}
                  type="button"
                  onClick={() => setSpineColor(s.color)}
                  title={s.name}
                  className={`h-8 w-8 rounded-full border transition-transform hover:scale-105 cursor-pointer ${
                    spineColor === s.color
                      ? 'border-[#5D5551] ring-2 ring-[#5D5551]/25'
                      : 'border-[#B7B1AD]'
                  }`}
                  style={{backgroundColor: s.color}}
                />
              ))}
            </div>
          </div>

          {/* Built-in Cover Templates */}
          <div>
            <span className="mb-2 block text-xs font-medium text-[#5D5551]">Cover Template</span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {COVER_TEMPLATES.map((tpl) => {
                const selected = !coverPhotoUrl && coverTemplate === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setCoverPhotoUrl(undefined);
                      setCoverTemplate(tpl.id);
                    }}
                    style={{
                      backgroundColor: selected ? theme.tintBg : '#FFFFFF',
                    }}
                    className={`rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#5D5551]'
                        : 'border-[#B7B1AD] hover:border-[#5D5551]'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[#5D5551]">{tpl.label}</div>
                    <div className="mt-0.5 text-[11px] text-[#8E847E]">{tpl.description}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Uploaded Cover Photo */}
          <div>
            <span className="mb-2 block text-xs font-medium text-[#5D5551]">
              Custom Cover Photo
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#5D5551] bg-white px-4 py-1.5 text-xs font-medium text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                <span>{coverPhotoUrl ? 'Replace Cover Photo' : 'Upload Cover Photo'}</span>
              </button>

              {coverPhotoUrl && (
                <div className="flex items-center gap-2">
                  <img
                    src={coverPhotoUrl}
                    alt="Cover preview"
                    className="h-10 w-10 rounded-md border border-[#B7B1AD] object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setCoverPhotoUrl(undefined);
                      setCoverTemplate('polaroid-ribbon');
                    }}
                    className="text-xs text-[#8E847E] underline hover:text-[#5D5551] cursor-pointer"
                  >
                    Remove photo
                  </button>
                </div>
              )}
            </div>
            {uploadError && <p className="mt-1 text-xs text-[#B45353]">{uploadError}</p>}
          </div>

          {/* Favorite Toggle */}
          <label className="flex items-center gap-2.5 text-xs font-medium text-[#5D5551] cursor-pointer">
            <input
              type="checkbox"
              checked={isFavorite}
              onChange={(e) => setIsFavorite(e.target.checked)}
              className="h-4 w-4 rounded border-[#5D5551] accent-[#5D5551]"
            />
            <span>Pin to Favorites shelf</span>
          </label>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#B7B1AD]/70 pt-4">
            {existingNotebook && onDelete ? (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onDelete(existingNotebook.id)}
                    className="min-h-[38px] rounded-full border border-[#B45353] bg-[#FEE2E2] px-3.5 text-xs font-medium text-[#991B1B] cursor-pointer"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[38px] rounded-full border border-[#B7B1AD] px-3 text-xs text-[#5D5551] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#B7B1AD] px-3.5 text-xs font-medium text-[#8E847E] hover:border-[#B45353] hover:text-[#991B1B] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              )
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-full border border-[#B7B1AD] bg-white px-4 text-xs font-medium text-[#5D5551] hover:bg-[#FAF8F7] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{backgroundColor: theme.pillBg}}
                className="min-h-[40px] rounded-full border border-[#5D5551] px-5 text-xs font-semibold text-[#5D5551] transition-colors hover:opacity-90 cursor-pointer"
              >
                {existingNotebook ? 'Save Changes' : 'Create Notebook'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

import React, {useRef, useState} from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Edit3,
  RotateCw,
  Trash2,
} from 'lucide-react';
import {PageDecoration, ThemeSwatch} from '../types/papier';
import {DecorationGraphic} from './DecorationGraphic';

interface DecorationItemProps {
  decoration: PageDecoration;
  theme: ThemeSwatch;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (updated: PageDecoration) => void;
  onBringForward: () => void;
  onSendBackward: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export const DecorationItem: React.FC<DecorationItemProps> = ({
  decoration,
  theme,
  isSelected,
  onSelect,
  onChange,
  onBringForward,
  onSendBackward,
  onDuplicate,
  onDelete,
}) => {
  const [isEditingText, setIsEditingText] = useState(false);
  const itemRef = useRef<HTMLDivElement>(null);

  const isTextEditable =
    decoration.category === 'sticky' || decoration.category === 'label';

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isEditingText) return;
    e.stopPropagation();
    onSelect();

    const startX = e.clientX;
    const startY = e.clientY;
    const origX = decoration.x;
    const origY = decoration.y;

    const handleMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      onChange({
        ...decoration,
        x: Math.max(-40, Math.round(origX + dx)),
        y: Math.max(-20, Math.round(origY + dy)),
      });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleResizeStart = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const origW = decoration.width;
    const origH = decoration.height;

    const handleMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      onChange({
        ...decoration,
        width: Math.max(36, Math.min(480, Math.round(origW + dx))),
        height: Math.max(24, Math.min(480, Math.round(origH + dy))),
      });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleRotateStart = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    const rect = itemRef.current?.getBoundingClientRect();
    if (!rect) return;
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const handleMove = (moveEvent: PointerEvent) => {
      const angleRad = Math.atan2(
        moveEvent.clientY - centerY,
        moveEvent.clientX - centerX
      );
      const deg = Math.round((angleRad * 180) / Math.PI + 90);
      onChange({
        ...decoration,
        rotation: deg,
      });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  return (
    <div
      ref={itemRef}
      onPointerDown={handleDragStart}
      onDoubleClick={(e) => {
        e.stopPropagation();
        if (isTextEditable) {
          setIsEditingText(true);
        }
      }}
      style={{
        left: `${decoration.x}px`,
        top: `${decoration.y}px`,
        width: `${decoration.width}px`,
        height: `${decoration.height}px`,
        zIndex: decoration.zIndex,
        transform: `rotate(${decoration.rotation}deg)`,
        touchAction: 'none',
      }}
      className={`absolute select-none ${
        isEditingText ? 'cursor-text' : 'cursor-grab active:cursor-grabbing'
      } ${
        isSelected
          ? 'ring-2 ring-[#5D5551] ring-offset-2 ring-offset-transparent rounded-md'
          : 'hover:ring-1 hover:ring-[#B7B1AD] rounded-md'
      }`}
    >
      <DecorationGraphic
        decoration={decoration}
        isEditingText={isEditingText}
        onTextChange={(val) => onChange({...decoration, text: val})}
        onFinishEditing={() => setIsEditingText(false)}
      />

      {isSelected && (
        <>
          {/* Rotation Handle */}
          <button
            type="button"
            onPointerDown={handleRotateStart}
            title="Drag to rotate"
            aria-label="Rotate decoration"
            className="no-print absolute -top-8 left-1/2 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full border border-[#5D5551] bg-white text-[#5D5551] shadow-xs hover:bg-[#FAF8F7] cursor-grab"
          >
            <RotateCw className="h-3 w-3" />
          </button>

          {/* Resize Handle (bottom-right) */}
          <button
            type="button"
            onPointerDown={handleResizeStart}
            title="Drag to resize"
            aria-label="Resize decoration"
            style={{backgroundColor: theme.swatchColor}}
            className="no-print absolute -right-2 -bottom-2 h-4 w-4 rounded-full border border-[#5D5551] shadow-xs cursor-nwse-resize"
          />

          {/* Floating Layer & Edit Action Toolbar */}
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="no-print absolute -bottom-11 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[#5D5551] bg-white px-2 py-1 shadow-md whitespace-nowrap"
          >
            {isTextEditable && (
              <button
                type="button"
                onClick={() => setIsEditingText((prev) => !prev)}
                title="Edit text"
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#5D5551] hover:bg-[#F3F1EF] cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onBringForward}
              title="Bring Forward"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#5D5551] hover:bg-[#F3F1EF] cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onSendBackward}
              title="Send Backward"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#5D5551] hover:bg-[#F3F1EF] cursor-pointer"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onDuplicate}
              title="Duplicate"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#5D5551] hover:bg-[#F3F1EF] cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onDelete}
              title="Remove"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

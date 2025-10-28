import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'lucide-react';
import { ColorPalette, ColorReference } from '../types';
import { resolveColor } from '../services/colorResolver';
import ColorPickerPopover from './ColorPickerPopover';
import { stringToRgba, toOpaqueHex } from '../services/colorUtils';

interface ColorInputProps {
  value: ColorReference | string;
  onChange: (value: ColorReference | string) => void;
  palette: ColorPalette;
  showAlpha?: boolean;
}

const ColorInput: React.FC<ColorInputProps> = ({ value, onChange, palette, showAlpha = true }) => {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [popoverPosition, setPopoverPosition] = useState<{ top: number; left: number } | null>(null);
  const inputRef = useRef<HTMLDivElement>(null);

  // Internally, always work with a ColorReference object for consistency.
  const colorRefValue: ColorReference = typeof value === 'string'
    ? { type: 'solid', ...stringToRgba(value) }
    : value;

  const resolvedValueAsString = resolveColor(colorRefValue, palette);
  const isPaletteColor = colorRefValue.type === 'palette';

  const { r, g, b } = stringToRgba(resolvedValueAsString);
  const solidColorString = `rgb(${r}, ${g}, ${b})`;

  const handleOpenPopover = () => {
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      const popoverWidth = 256; // as defined in CSS
      const popoverHeight = 420; // approximate height
      const gap = 16;
      
      let top = rect.top;
      let left = rect.left - popoverWidth - gap;

      if (left < gap) left = rect.right + gap;
      if (top + popoverHeight > window.innerHeight) {
        top = window.innerHeight - popoverHeight - gap;
      }
      if (top < gap) top = gap;

      setPopoverPosition({ top, left });
      setIsPopoverOpen(true);
    }
  };
  
  const handlePopoverChange = (newColorRef: ColorReference) => {
    // If the original value was a string, we are editing a palette color,
    // which must be saved as an opaque hex string.
    if (typeof value === 'string') {
      const resolved = resolveColor(newColorRef, palette);
      onChange(toOpaqueHex(resolved));
    } else {
      // Otherwise, we are editing a regular element color.
      onChange(newColorRef);
    }
  };
  
  const handleTextInputChange = (newColorString: string) => {
    const newColorRef: ColorReference = { type: 'solid', ...stringToRgba(newColorString) };
    handlePopoverChange(newColorRef);
  }

  return (
    <div className="relative" ref={inputRef}>
      <div className="relative flex items-center gap-2 bg-gray-700 rounded-md focus-within:ring-2 focus-within:ring-purple-500">
        <button
          type="button"
          onClick={handleOpenPopover}
          className="w-10 h-10 flex-shrink-0 rounded-l-md border-r border-gray-600 flex overflow-hidden"
          title="Open Color Picker"
        >
          <div className="w-1/2 h-full" style={{ backgroundColor: solidColorString }} />
          <div className="w-1/2 h-full checkerboard-bg relative">
            <div className="absolute inset-0" style={{ backgroundColor: resolvedValueAsString }} />
          </div>
        </button>
        <input
          type="text"
          value={resolvedValueAsString}
          onFocus={handleOpenPopover}
          onChange={(e) => handleTextInputChange(e.target.value)}
          className="w-full bg-transparent p-2 text-sm focus:outline-none"
          placeholder="e.g. #ff0000 or rgba(255,0,0,0.5)"
        />
        {isPaletteColor && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2 text-purple-400" title={`Linked to palette color: ${(colorRefValue as ColorReference & {type: 'palette'}).key}`}>
            <Link size={14} />
          </div>
        )}
      </div>

      {isPopoverOpen && popoverPosition && createPortal(
        <ColorPickerPopover
          position={popoverPosition}
          value={colorRefValue}
          onChange={handlePopoverChange}
          onClose={() => setIsPopoverOpen(false)}
          palette={palette}
          showAlpha={showAlpha}
        />,
        document.body
      )}
    </div>
  );
};

export default ColorInput;
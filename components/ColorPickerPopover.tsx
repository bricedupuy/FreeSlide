import React, { useState, useEffect, useRef } from 'react';
import { ColorPalette, ColorReference, PaletteColor, SolidColor } from '../types';
import { resolveColor } from '../services/colorResolver';
import { stringToRgba, rgbToHex, rgbToHsl, hslToRgb } from '../services/colorUtils';
import { Palette, SlidersHorizontal } from 'lucide-react';

interface ColorPickerPopoverProps {
  position: { top: number; left: number };
  value: ColorReference;
  onChange: (value: ColorReference) => void;
  onClose: () => void;
  palette: ColorPalette;
  showAlpha: boolean;
}

const formatPaletteKey = (key: string) => {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
};

const ColorPickerPopover: React.FC<ColorPickerPopoverProps> = (props) => {
  const { position, value, onChange, onClose, palette, showAlpha } = props;
  const popoverRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'picker' | 'sliders'>('picker');
  
  // Use a ref to store the latest props, preventing stale closures in event listeners.
  const propsRef = useRef(props);
  useEffect(() => {
    propsRef.current = props;
  });

  const rgba = value.type === 'solid'
    ? value
    : { ...stringToRgba(palette[value.key]), a: value.a };

  const hsl = rgbToHsl(rgba.r, rgba.g, rgba.b);
  const resolvedColorAsString = resolveColor(value, palette);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const handlePaletteSelect = (key: keyof ColorPalette) => {
    onChange({ type: 'palette', key, a: 1 });
  };
  
  const handleSolidColorChange = (newRgb: { r: number; g: number; b: number; }) => {
    const { value, onChange } = propsRef.current;
    const currentRgba = value.type === 'solid' ? value : { ...stringToRgba(propsRef.current.palette[value.key]), a: value.a };
    onChange({ type: 'solid', ...newRgb, a: currentRgba.a });
  };
  
  const handleAlphaChange = (newAlpha: number) => {
    onChange({ ...value, a: newAlpha });
  };
  
  const handleTextChange = (colorString: string) => {
    const newRgba = stringToRgba(colorString);
    onChange({ type: 'solid', ...newRgba });
  }

  const SaturationBox = () => {
    const boxRef = useRef<HTMLDivElement>(null);
    const s = hsl.s / 100;
    const l = hsl.l / 100;
    
    const v = l + s * Math.min(l, 1 - l);
    const s_v = v === 0 ? 0 : 2 * (1 - l / v);

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        e.preventDefault();
        const box = boxRef.current;
        if (!box) return;

        const handleMove = (moveEvent: MouseEvent | React.MouseEvent<HTMLDivElement>) => {
            const { value, onChange, palette } = propsRef.current;
            const rect = box.getBoundingClientRect();
            const x = Math.max(0, Math.min(moveEvent.clientX - rect.left, rect.width));
            const y = Math.max(0, Math.min(moveEvent.clientY - rect.top, rect.height));

            const new_s_v = x / rect.width;
            const new_v = 1 - (y / rect.height);
            const new_l = new_v * (1 - new_s_v / 2);
            const new_s_l = new_l === 0 || new_l === 1 ? 0 : (new_v - new_l) / Math.min(new_l, 1 - new_l);
            
            const currentRgba = value.type === 'solid' ? value : { ...stringToRgba(palette[value.key]), a: value.a };
            const currentHsl = rgbToHsl(currentRgba.r, currentRgba.g, currentRgba.b);
            const newRgb = hslToRgb(currentHsl.h, new_s_l * 100, new_l * 100);

            onChange({ type: 'solid', ...newRgb, a: currentRgba.a });
        };
        
        handleMove(e);

        const onMouseMove = (moveEvent: MouseEvent) => handleMove(moveEvent);
        const onMouseUp = () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        };
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp, { once: true });
    };

    return (
        <div 
            ref={boxRef}
            className="saturation-box"
            style={{ '--hue': hsl.h } as React.CSSProperties}
            onMouseDown={handleMouseDown}
        >
            <div 
                className="saturation-pointer"
                style={{ top: `${100 - v * 100}%`, left: `${s_v * 100}%` }}
            />
        </div>
    );
  };
  
  const HueSlider = () => {
      const sliderRef = useRef<HTMLDivElement>(null);

      const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
          e.preventDefault();
          const slider = sliderRef.current;
          if (!slider) return;

          const handleMove = (moveEvent: MouseEvent | React.MouseEvent<HTMLDivElement>) => {
              const { value, onChange, palette } = propsRef.current;
              const rect = slider.getBoundingClientRect();
              const y = Math.max(0, Math.min(moveEvent.clientY - rect.top, rect.height));
              const newHue = (y / rect.height) * 360;

              const currentRgba = value.type === 'solid' ? value : { ...stringToRgba(palette[value.key]), a: value.a };
              const currentHsl = rgbToHsl(currentRgba.r, currentRgba.g, currentRgba.b);
              const newRgb = hslToRgb(newHue, currentHsl.s, currentHsl.l);

              onChange({ type: 'solid', ...newRgb, a: currentRgba.a });
          };

          handleMove(e);
          
          const onMouseMove = (moveEvent: MouseEvent) => handleMove(moveEvent);
          const onMouseUp = () => {
              window.removeEventListener('mousemove', onMouseMove);
              window.removeEventListener('mouseup', onMouseUp);
          };
          window.addEventListener('mousemove', onMouseMove);
          window.addEventListener('mouseup', onMouseUp, { once: true });
      };

      return (
          <div ref={sliderRef} className="hue-slider" onMouseDown={handleMouseDown}>
              <div className="hue-pointer" style={{ top: `${(hsl.h / 360) * 100}%` }} />
          </div>
      );
  };
  
  return (
    <div
      ref={popoverRef}
      className="color-picker-popover"
      style={{ top: position.top, left: position.left }}
      onMouseDown={(e) => e.stopPropagation()}
    >
        <div className="flex bg-gray-900 rounded-md p-1 mb-3">
            <button onClick={() => setActiveTab('picker')} className={`flex-1 flex items-center justify-center gap-2 text-sm py-1.5 rounded transition-colors ${activeTab === 'picker' ? 'bg-purple-600' : 'hover:bg-gray-700'}`}> <Palette size={16}/> Picker</button>
            <button onClick={() => setActiveTab('sliders')} className={`flex-1 flex items-center justify-center gap-2 text-sm py-1.5 rounded transition-colors ${activeTab === 'sliders' ? 'bg-purple-600' : 'hover:bg-gray-700'}`}> <SlidersHorizontal size={16}/> Sliders</button>
        </div>
        
        {activeTab === 'picker' && (
            <div className="flex gap-2 h-[178px]">
                <div className="flex-1 h-full"><SaturationBox /></div>
                <HueSlider />
            </div>
        )}

        {activeTab === 'sliders' && (
            <div className="space-y-2">
                <div className="grid grid-cols-[20px_1fr_40px] items-center gap-2">
                    <label className="text-sm text-center">R</label>
                    <input type="range" min="0" max="255" value={rgba.r} onChange={(e) => handleSolidColorChange({ ...rgba, r: parseInt(e.target.value) })} />
                    <input type="number" min="0" max="255" value={rgba.r} onChange={(e) => handleSolidColorChange({ ...rgba, r: parseInt(e.target.value) })} className="w-full bg-gray-700 rounded p-1 text-center text-sm"/>
                </div>
                <div className="grid grid-cols-[20px_1fr_40px] items-center gap-2">
                    <label className="text-sm text-center">G</label>
                    <input type="range" min="0" max="255" value={rgba.g} onChange={(e) => handleSolidColorChange({ ...rgba, g: parseInt(e.target.value) })} />
                    <input type="number" min="0" max="255" value={rgba.g} onChange={(e) => handleSolidColorChange({ ...rgba, g: parseInt(e.target.value) })} className="w-full bg-gray-700 rounded p-1 text-center text-sm"/>
                </div>
                <div className="grid grid-cols-[20px_1fr_40px] items-center gap-2">
                    <label className="text-sm text-center">B</label>
                    <input type="range" min="0" max="255" value={rgba.b} onChange={(e) => handleSolidColorChange({ ...rgba, b: parseInt(e.target.value) })} />
                    <input type="number" min="0" max="255" value={rgba.b} onChange={(e) => handleSolidColorChange({ ...rgba, b: parseInt(e.target.value) })} className="w-full bg-gray-700 rounded p-1 text-center text-sm"/>
                </div>
            </div>
        )}
        
        <div className="flex items-center gap-2 mt-3">
            <div className="w-10 h-10 flex-shrink-0 rounded" style={{ backgroundColor: resolvedColorAsString }} />
            <div className="flex-1">
                <input type="text" value={rgbToHex(rgba.r, rgba.g, rgba.b)} onChange={(e) => handleTextChange(e.target.value)} className="w-full bg-gray-700 rounded p-1 mb-1 text-sm"/>
                <input type="text" value={resolvedColorAsString} onChange={(e) => handleTextChange(e.target.value)} className="w-full bg-gray-700 rounded p-1 text-sm"/>
            </div>
        </div>
        
        {showAlpha && (
            <div className="mt-3">
                <label className="text-xs text-gray-400">Alpha: {Math.round(rgba.a * 100)}%</label>
                <input type="range" min="0" max="1" step="0.01" value={rgba.a} onChange={(e) => handleAlphaChange(parseFloat(e.target.value))} className="w-full"/>
            </div>
        )}
        
        <div className="pt-3 mt-3 border-t border-gray-700">
           <label className="text-xs text-gray-400">Palette</label>
           <div className="grid grid-cols-5 gap-1 mt-1">
             {Object.entries(palette).map(([name, color]) => (
                <button
                    key={name}
                    className="w-full h-8 rounded border border-gray-600"
                    style={{ backgroundColor: color }}
                    onClick={() => handlePaletteSelect(name as keyof ColorPalette)}
                    title={formatPaletteKey(name)}
                />
             ))}
           </div>
        </div>
    </div>
  );
};

export default ColorPickerPopover;
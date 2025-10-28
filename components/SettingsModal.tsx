import React, { useState, useEffect } from 'react';
import { Settings, X } from 'lucide-react';
import { PresentationSettings, ColorPalette } from '../types';
import ColorInput from './ColorInput';
// FIX: Import resolveColor to correctly handle color values when updating the palette.
import { resolveColor } from '../services/colorResolver';
import { toOpaqueHex } from '../services/colorUtils';

interface SettingsModalProps {
  settings: PresentationSettings;
  onClose: () => void;
  onSave: (newSettings: PresentationSettings) => void;
}

const presets = [
  { name: 'HD (16:9)', width: 1920, height: 1080 },
  { name: 'Classic (4:3)', width: 1024, height: 768 },
  { name: 'Vertical (9:16)', width: 1080, height: 1920 },
  { name: 'Square (1:1)', width: 1080, height: 1080 },
];

const formatPaletteKey = (key: string) => {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase());
};

const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onClose, onSave }) => {
  const [localSettings, setLocalSettings] = useState<PresentationSettings>(settings);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleSave = () => {
    onSave(localSettings);
  };

  const handlePresetSelect = (preset: {width: number, height: number}) => {
    setLocalSettings(s => ({ ...s, width: preset.width, height: preset.height }));
  };
  
  const isCurrentPreset = (preset: {width: number, height: number}) => {
    return preset.width === localSettings.width && preset.height === localSettings.height;
  };

  const handlePaletteChange = (key: keyof ColorPalette, color: string) => {
    setLocalSettings(s => ({
      ...s,
      colorPalette: {
        ...s.colorPalette,
        [key]: toOpaqueHex(color),
      }
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-2xl p-6 w-full max-w-lg border border-gray-700 max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Settings className="text-purple-400" />
            Presentation Settings
          </h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-700">
            <X size={20} />
          </button>
        </div>
        
        <div className="space-y-6 overflow-y-auto pr-2 -mr-2">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Aspect Ratio Presets</label>
            <div className="grid grid-cols-2 gap-2">
              {presets.map(p => (
                <button
                  key={p.name}
                  onClick={() => handlePresetSelect({ width: p.width, height: p.height })}
                  className={`px-3 py-2 text-sm rounded-md transition-colors ${isCurrentPreset(p) ? 'bg-purple-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Custom Dimensions</label>
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <label htmlFor="width" className="text-xs text-gray-400">Width</label>
                <input
                  id="width"
                  type="number"
                  value={localSettings.width}
                  onChange={(e) => setLocalSettings(s => ({ ...s, width: parseInt(e.target.value, 10) || 0 }))}
                  className="w-full mt-1 bg-gray-900 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <span className="pt-5">×</span>
              <div className="flex-1">
                <label htmlFor="height" className="text-xs text-gray-400">Height</label>
                <input
                  id="height"
                  type="number"
                  value={localSettings.height}
                  onChange={(e) => setLocalSettings(s => ({ ...s, height: parseInt(e.target.value, 10) || 0 }))}
                  className="w-full mt-1 bg-gray-900 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
          </div>
          
          <div>
             <label className="block text-sm font-medium text-gray-300 mb-2">Color Palette</label>
             <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                {Object.entries(localSettings.colorPalette).map(([key, color]) => (
                    <div key={key}>
                        <label className="block text-sm font-medium text-gray-400 mb-1">{formatPaletteKey(key)}</label>
                        <ColorInput 
                            value={color} 
                            onChange={(newColor) => handlePaletteChange(
                                key as keyof ColorPalette, 
                                // FIX: Resolve the color to a string before updating the palette state.
                                // The palette must contain only string color values.
                                resolveColor(newColor, localSettings.colorPalette)
                            )}
                            palette={localSettings.colorPalette}
                            showAlpha={false}
                        />
                    </div>
                ))}
             </div>
          </div>
        </div>
        
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-700 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-600 rounded-md hover:bg-gray-500 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-purple-600 rounded-md hover:bg-purple-700 transition"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
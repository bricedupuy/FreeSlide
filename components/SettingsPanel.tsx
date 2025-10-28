import React from 'react';
import { PresentationSettings, ColorPalette } from '../types';
import ColorInput from './ColorInput';
// FIX: Import resolveColor to correctly handle color values when updating the palette.
import { resolveColor } from '../services/colorResolver';
import { toOpaqueHex } from '../services/colorUtils';

interface SettingsPanelProps {
  settings: PresentationSettings;
  onUpdateSettings: (newSettings: PresentationSettings) => void;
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

const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onUpdateSettings }) => {
  
  const handleSettingsChange = (newPartialSettings: Partial<PresentationSettings>) => {
    onUpdateSettings({ ...settings, ...newPartialSettings });
  };

  const handlePresetSelect = (preset: {width: number, height: number}) => {
    handleSettingsChange({ width: preset.width, height: preset.height });
  };
  
  const isCurrentPreset = (preset: {width: number, height: number}) => {
    return preset.width === settings.width && preset.height === settings.height;
  };

  const handlePaletteChange = (key: keyof ColorPalette, color: string) => {
    const newPalette = { ...settings.colorPalette, [key]: toOpaqueHex(color) };
    handleSettingsChange({ colorPalette: newPalette });
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold border-b border-gray-600 pb-2">
        Presentation Settings
      </h3>
      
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
              value={settings.width}
              onChange={(e) => handleSettingsChange({ width: parseInt(e.target.value, 10) || 0 })}
              className="w-full mt-1 bg-gray-900 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <span className="pt-5">×</span>
          <div className="flex-1">
            <label htmlFor="height" className="text-xs text-gray-400">Height</label>
            <input
              id="height"
              type="number"
              value={settings.height}
              onChange={(e) => handleSettingsChange({ height: parseInt(e.target.value, 10) || 0 })}
              className="w-full mt-1 bg-gray-900 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>
      </div>
      
      <div>
         <label className="block text-sm font-medium text-gray-300 mb-2">Color Palette</label>
         <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            {Object.entries(settings.colorPalette).map(([key, color]) => (
                <div key={key}>
                    <label className="block text-sm font-medium text-gray-400 mb-1">{formatPaletteKey(key)}</label>
                    <ColorInput 
                        value={color} 
                        onChange={(newColor) => handlePaletteChange(
                            key as keyof ColorPalette,
                            // FIX: Resolve color to a string. The palette must store raw color strings.
                            resolveColor(newColor, settings.colorPalette)
                        )}
                        palette={settings.colorPalette}
                        showAlpha={false}
                    />
                </div>
            ))}
         </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
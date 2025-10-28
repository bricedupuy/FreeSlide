import React from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Plus, X } from 'lucide-react';
import { ShapeElement, PresentationSettings, Fill, ColorReference, GradientFill, SolidFill } from '../../types';
import ColorInput from '../ColorInput';
import { Section, Property } from './PanelUI';
import { resolveColor } from '../../services/colorResolver';


interface ShapeElementPropertiesProps {
  element: ShapeElement;
  onUpdateElement: (id: string, props: Partial<ShapeElement>) => void;
  settings: PresentationSettings;
}

const ShapeElementProperties: React.FC<ShapeElementPropertiesProps> = ({ element, onUpdateElement, settings }) => {
  const { fill } = element.properties;
  const handleFillChange = (newFill: Fill) => { onUpdateElement(element.id, { properties: { ...element.properties, fill: newFill } }); };
  const handleFillTypeChange = (type: 'solid' | 'gradient') => {
    if (fill.type === type) return;
    // FIX: Corrected SolidColor object creation for fallback colors to match the {r, g, b, a} type definition, resolving a type error.
    // Also ensured 'type' properties are cast as const for discriminated union compatibility.
    let newFill: Fill = type === 'solid'
      ? { type: 'solid' as const, color: (fill as GradientFill).stops?.[0]?.color || { type: 'solid' as const, r: 255, g: 255, b: 255, a: 1 } }
      : { type: 'gradient' as const, angle: 90, stops: [ { id: uuidv4(), color: (fill as SolidFill).color || { type: 'solid' as const, r: 255, g: 255, b: 255, a: 1 }, position: 0 }, { id: uuidv4(), color: { type: 'solid' as const, r: 0, g: 0, b: 0, a: 1 }, position: 100 } ] };
    handleFillChange(newFill);
  };
   const handleNumericChange = (prop: keyof ShapeElement, value: string, isFloat = false) => {
    const numValue = isFloat ? parseFloat(value) : parseInt(value, 10);
    onUpdateElement(element.id, { [prop]: isNaN(numValue) ? 0 : numValue });
  };
  const GradientPreview: React.FC<{ fill: GradientFill }> = ({ fill }) => {
    const sortedStops = [...fill.stops].sort((a, b) => a.position - b.position);
    const background = `linear-gradient(90deg, ${sortedStops.map(s => `${resolveColor(s.color, settings.colorPalette)} ${s.position}%`).join(', ')})`;
    return (<div className="w-full h-6 rounded" style={{ background }} />);
  };

  return (
    <Section title="Fill">
      <div className="p-1 bg-gray-900 rounded-md flex">
          <button onClick={() => handleFillTypeChange('solid')} className={`flex-1 text-sm py-1 rounded ${fill.type === 'solid' ? 'bg-purple-600' : 'hover:bg-gray-700'}`}>Solid</button>
          <button onClick={() => handleFillTypeChange('gradient')} className={`flex-1 text-sm py-1 rounded ${fill.type === 'gradient' ? 'bg-purple-600' : 'hover:bg-gray-700'}`}>Gradient</button>
      </div>
      <div className="mt-3 space-y-2">
        <Property label={`Opacity: ${Math.round(element.opacity * 100)}%`}>
            <input type="range" min="0" max="1" step="0.01" value={element.opacity} onChange={(e) => handleNumericChange('opacity', e.target.value, true)} className="w-full"/>
        </Property>
        <Property label={`Backdrop Blur: ${element.backdropBlur}px`}>
            <input type="range" min="0" max="50" value={element.backdropBlur} onChange={(e) => handleNumericChange('backdropBlur', e.target.value)} className="w-full"/>
        </Property>
      </div>
      <div className="pt-3 mt-3 border-t border-gray-700">
        {fill.type === 'solid' && (
            <Property label="Color"><ColorInput value={fill.color} onChange={(color) => handleFillChange({ ...fill, color: color as ColorReference })} palette={settings.colorPalette} /></Property>
        )}
        {fill.type === 'gradient' && (
            <div className="space-y-3">
            <Property label={`Angle: ${fill.angle}°`}><input type="range" min="0" max="360" value={fill.angle} onChange={(e) => handleFillChange({ ...fill, angle: parseInt(e.target.value) })} className="w-full"/></Property>
            <GradientPreview fill={fill} />
            <h5 className="font-medium text-sm pt-2">Color Stops</h5>
            <div className="space-y-2">
                {fill.stops.map((stop) => (
                <div key={stop.id} className="p-2 bg-gray-900 rounded-md space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="text-xs text-gray-400">Color</label>
                        <button onClick={() => { handleFillChange({ ...fill, stops: fill.stops.filter(s => s.id !== stop.id) }); }} disabled={fill.stops.length <= 2} className="text-gray-500 hover:text-red-400 disabled:opacity-30 disabled:cursor-not-allowed" title="Remove Stop"><X size={14} /></button>
                    </div>
                    <ColorInput value={stop.color} onChange={(color) => { handleFillChange({ ...fill, stops: fill.stops.map(s => s.id === stop.id ? { ...s, color: color as ColorReference } : s) }); }} palette={settings.colorPalette} />
                    <label className="text-xs text-gray-400">Position: {stop.position}%</label>
                    <input type="range" min="0" max="100" value={stop.position} onChange={(e) => { handleFillChange({ ...fill, stops: fill.stops.map(s => s.id === stop.id ? { ...s, position: parseInt(e.target.value) } : s) }); }} className="w-full"/>
                </div>
                ))}
            </div>
            {/* FIX: Corrected SolidColor object creation to match the {r, g, b, a} type definition, resolving a type error. */}
            <button onClick={() => { handleFillChange({ ...fill, stops: [...fill.stops, { id: uuidv4(), color: {type: 'solid' as const, r: 255, g: 255, b: 255, a: 1}, position: 100 }].sort((a,b) => a.position - b.position) }); }} className="w-full flex items-center justify-center gap-2 mt-2 px-3 py-1.5 text-sm bg-gray-600 hover:bg-gray-500 rounded-md transition-colors"><Plus size={14} /> Add Color Stop</button>
            </div>
        )}
      </div>
    </Section>
  );
};

export default ShapeElementProperties;
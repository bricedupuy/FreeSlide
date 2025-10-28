import React from 'react';
import { Link, Unlink } from 'lucide-react';
import { SlideElement, PresentationSettings, ColorReference } from '../../types';
import ColorInput from '../ColorInput';
import { Section, Property } from './PanelUI';

interface BorderPropertiesProps {
  element: SlideElement;
  onUpdateElement: (id: string, props: Partial<SlideElement>) => void;
  settings: PresentationSettings;
}

const BorderProperties: React.FC<BorderPropertiesProps> = ({ element, onUpdateElement, settings }) => {
  const handleChange = (prop: keyof SlideElement, value: string) => {
    const numValue = parseInt(value, 10);
    onUpdateElement(element.id, { [prop]: isNaN(numValue) ? 0 : numValue });
  };

  const handleToggleIndividualRadius = () => {
    const isIndividual = !element.individualBorderRadius;
    if (isIndividual) {
      onUpdateElement(element.id, { individualBorderRadius: true });
    } else {
      const newRadius = element.borderRadiusTopLeft;
      onUpdateElement(element.id, {
        individualBorderRadius: false,
        borderRadius: newRadius,
        borderRadiusTopLeft: newRadius,
        borderRadiusTopRight: newRadius,
        borderRadiusBottomLeft: newRadius,
        borderRadiusBottomRight: newRadius,
      });
    }
  };

  const handleIndividualRadiusChange = (prop: keyof SlideElement, value: string) => {
    const numValue = parseInt(value, 10);
    onUpdateElement(element.id, { [prop]: isNaN(numValue) ? 0 : numValue });
  };

  const handleUnifiedRadiusChange = (value: string) => {
    const newRadius = parseInt(value, 10);
    if (!isNaN(newRadius)) {
        onUpdateElement(element.id, {
            borderRadius: newRadius,
            borderRadiusTopLeft: newRadius,
            borderRadiusTopRight: newRadius,
            borderRadiusBottomLeft: newRadius,
            borderRadiusBottomRight: newRadius
        });
    }
  };

  return (
    <Section title="Border" defaultOpen={false}>
      <div className="grid grid-cols-2 gap-2">
        <Property label="Border Width">
          <input type="number" min="0" value={element.borderWidth} onChange={(e) => handleChange('borderWidth', e.target.value)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/>
        </Property>
        <Property label="Style">
          <select value={element.borderStyle} onChange={(e) => onUpdateElement(element.id, { borderStyle: e.target.value as SlideElement['borderStyle'] })} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 h-10">
            <option value="none">None</option>
            <option value="solid">Solid</option>
            <option value="dashed">Dashed</option>
            <option value="dotted">Dotted</option>
          </select>
        </Property>
      </div>
      <Property label="Border Color">
        <ColorInput value={element.borderColor} onChange={(v) => onUpdateElement(element.id, { borderColor: v as ColorReference })} palette={settings.colorPalette} />
      </Property>
      <div className="mt-2">
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-400">Border Radius</label>
          <button onClick={handleToggleIndividualRadius} title={element.individualBorderRadius ? "Link corners" : "Unlink corners"} className="p-1 text-gray-400 hover:text-white rounded-full hover:bg-gray-700">
            {element.individualBorderRadius ? <Link size={14} /> : <Unlink size={14} />}
          </button>
        </div>
        {element.individualBorderRadius ? (
          <div className="grid grid-cols-2 gap-2">
            <Property label="Top Left"><input type="number" min="0" value={element.borderRadiusTopLeft} onChange={(e) => handleIndividualRadiusChange('borderRadiusTopLeft', e.target.value)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/></Property>
            <Property label="Top Right"><input type="number" min="0" value={element.borderRadiusTopRight} onChange={(e) => handleIndividualRadiusChange('borderRadiusTopRight', e.target.value)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/></Property>
            <Property label="Bottom Left"><input type="number" min="0" value={element.borderRadiusBottomLeft} onChange={(e) => handleIndividualRadiusChange('borderRadiusBottomLeft', e.target.value)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/></Property>
            <Property label="Bottom Right"><input type="number" min="0" value={element.borderRadiusBottomRight} onChange={(e) => handleIndividualRadiusChange('borderRadiusBottomRight', e.target.value)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/></Property>
          </div>
        ) : (
          <Property label={`All Corners: ${element.borderRadius}px`}>
            <input type="range" min="0" max={Math.min(element.width, element.height) / 2} value={element.borderRadius} onChange={(e) => handleUnifiedRadiusChange(e.target.value)} className="w-full"/>
          </Property>
        )}
      </div>
    </Section>
  );
};

export default BorderProperties;

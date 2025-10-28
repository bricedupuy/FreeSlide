import React from 'react';
import { SlideElement, PresentationSettings, BoxShadow, ColorReference } from '../../types';
import ColorInput from '../ColorInput';
import { Section, Property } from './PanelUI';

interface ShadowPropertiesProps {
  element: SlideElement;
  onUpdateElement: (id: string, props: Partial<SlideElement>) => void;
  settings: PresentationSettings;
}

const ShadowProperties: React.FC<ShadowPropertiesProps> = ({ element, onUpdateElement, settings }) => {
  const { boxShadow } = element;
  
  const handleShadowChange = (prop: keyof BoxShadow, value: string | boolean | ColorReference) => {
    let newShadowProps: Partial<BoxShadow> = {};
    if (typeof value === 'string') {
      const numValue = parseInt(value, 10);
      newShadowProps = { [prop]: isNaN(numValue) ? 0 : numValue };
    } else {
      newShadowProps = { [prop]: value };
    }
    onUpdateElement(element.id, { boxShadow: { ...boxShadow, ...newShadowProps } });
  };
  
  return (
    <Section title="Shadow" defaultOpen={false}>
      <div className="grid grid-cols-2 gap-2">
        <Property label="Offset X">
          <input type="number" value={boxShadow.offsetX} onChange={(e) => handleShadowChange('offsetX', e.target.value)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/>
        </Property>
        <Property label="Offset Y">
          <input type="number" value={boxShadow.offsetY} onChange={(e) => handleShadowChange('offsetY', e.target.value)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/>
        </Property>
      </div>
       <div className="grid grid-cols-2 gap-2">
        <Property label="Blur">
          <input type="number" min="0" value={boxShadow.blurRadius} onChange={(e) => handleShadowChange('blurRadius', e.target.value)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/>
        </Property>
        <Property label="Spread">
          <input type="number" value={boxShadow.spreadRadius} onChange={(e) => handleShadowChange('spreadRadius', e.target.value)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/>
        </Property>
      </div>
      <Property label="Color">
        <ColorInput value={boxShadow.color} onChange={(v) => handleShadowChange('color', v)} palette={settings.colorPalette} />
      </Property>
      <div className="flex items-center justify-between mt-2">
        <label htmlFor="inset-shadow" className="text-sm text-gray-400">
            Inset Shadow
        </label>
        <button
            id="inset-shadow"
            role="switch"
            aria-checked={boxShadow.inset}
            onClick={() => handleShadowChange('inset', !boxShadow.inset)}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-800 ${
                boxShadow.inset ? 'bg-purple-600' : 'bg-gray-600'
            }`}
        >
            <span
            aria-hidden="true"
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                boxShadow.inset ? 'translate-x-5' : 'translate-x-0'
            }`}
            />
        </button>
      </div>
    </Section>
  );
};

export default ShadowProperties;
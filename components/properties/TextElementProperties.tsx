
import React from 'react';
import { AlignLeft, AlignCenter, AlignRight, AlignJustify, Bold, Italic, Underline, Strikethrough } from 'lucide-react';
import { TextElement, PresentationSettings, TextTransform, TextShadow, ColorReference } from '../../types';
import ColorInput from '../ColorInput';
import { Section, Property } from './PanelUI';
import { googleFonts, systemFonts } from '../../services/fontService';

interface TextElementPropertiesProps {
  element: TextElement;
  onUpdateElement: (id: string, props: Partial<TextElement>) => void;
  settings: PresentationSettings;
}

const TextElementProperties: React.FC<TextElementPropertiesProps> = ({ element, onUpdateElement, settings }) => {
  const handlePropertyChange = (prop: string, value: any) => {
    onUpdateElement(element.id, { properties: { ...element.properties, [prop]: value } });
  };
  
  const handleNumericChange = (prop: keyof TextElement, value: string, isFloat = false) => {
    const numValue = isFloat ? parseFloat(value) : parseInt(value, 10);
    onUpdateElement(element.id, { [prop]: isNaN(numValue) ? 0 : numValue });
  };

  const handleTextShadowChange = (prop: keyof TextShadow, value: string | ColorReference) => {
    const currentShadow = element.properties.textShadow || { offsetX: 0, offsetY: 0, blurRadius: 0, color: {type: 'solid', value: 'rgba(0,0,0,0.5)'} };
    if (typeof value === 'string') {
      const numValue = parseInt(value, 10);
      handlePropertyChange('textShadow', { ...currentShadow, [prop]: isNaN(numValue) ? 0 : numValue });
    } else {
      handlePropertyChange('textShadow', { ...currentShadow, color: value });
    }
  };

  const handleToggleBold = () => handlePropertyChange('fontWeight', element.properties.fontWeight === 700 ? 400 : 700);
  const handleToggleItalic = () => handlePropertyChange('fontStyle', element.properties.fontStyle === 'italic' ? 'normal' : 'italic');
  const handleToggleUnderline = () => handlePropertyChange('underline', !element.properties.underline);
  const handleToggleStrikethrough = () => handlePropertyChange('strikethrough', !element.properties.strikethrough);

  const ToggleButton: React.FC<{ title: string, isActive: boolean, onClick: () => void, children: React.ReactNode }> = ({ title, isActive, onClick, children }) => (
    <button
      onClick={onClick}
      title={title}
      className={`flex-1 p-2 rounded-md transition-colors flex items-center justify-center ${
        isActive ? 'bg-purple-600 text-white' : 'bg-gray-700 hover:bg-gray-600'
      }`}
    >
      {children}
    </button>
  );

  return (
    <>
      <Section title="Text Styling">
        <Property label="Content">
          <textarea
            value={element.properties.content}
            onChange={(e) => handlePropertyChange('content', e.target.value)}
            className="w-full h-24 bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </Property>
        
        <Property label="Font Family">
            <select 
              value={element.properties.fontFamily} 
              onChange={(e) => handlePropertyChange('fontFamily', e.target.value)} 
              className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 h-10"
            >
              <optgroup label="Google Fonts">
                {googleFonts.map(font => <option key={font} value={font}>{font}</option>)}
              </optgroup>
              <optgroup label="System Fonts">
                 {systemFonts.map(font => <option key={font} value={font}>{font}</option>)}
              </optgroup>
            </select>
        </Property>

        <div className="grid grid-cols-4 gap-1 p-1 bg-gray-900 rounded-md">
          <ToggleButton title="Align Left" isActive={element.properties.textAlign === 'left'} onClick={() => handlePropertyChange('textAlign', 'left')}><AlignLeft size={16} /></ToggleButton>
          <ToggleButton title="Align Center" isActive={element.properties.textAlign === 'center'} onClick={() => handlePropertyChange('textAlign', 'center')}><AlignCenter size={16} /></ToggleButton>
          <ToggleButton title="Align Right" isActive={element.properties.textAlign === 'right'} onClick={() => handlePropertyChange('textAlign', 'right')}><AlignRight size={16} /></ToggleButton>
          <ToggleButton title="Align Justify" isActive={element.properties.textAlign === 'justify'} onClick={() => handlePropertyChange('textAlign', 'justify')}><AlignJustify size={16} /></ToggleButton>
        </div>
        <div className="grid grid-cols-4 gap-1 p-1 bg-gray-900 rounded-md mt-2">
          <ToggleButton title="Bold" isActive={element.properties.fontWeight === 700} onClick={handleToggleBold}><Bold size={16} /></ToggleButton>
          <ToggleButton title="Italic" isActive={element.properties.fontStyle === 'italic'} onClick={handleToggleItalic}><Italic size={16} /></ToggleButton>
          <ToggleButton title="Underline" isActive={element.properties.underline} onClick={handleToggleUnderline}><Underline size={16} /></ToggleButton>
          <ToggleButton title="Strikethrough" isActive={element.properties.strikethrough} onClick={handleToggleStrikethrough}><Strikethrough size={16} /></ToggleButton>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-2">
            <Property label="Font Size"><input type="number" value={element.properties.fontSize} onChange={(e) => handlePropertyChange('fontSize', parseInt(e.target.value, 10) || 0)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/></Property>
            <Property label="Line Height"><input type="number" step="0.1" value={element.properties.lineHeight} onChange={(e) => handlePropertyChange('lineHeight', parseFloat(e.target.value) || 1.2)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/></Property>
        </div>
        <Property label="Transform">
            <select value={element.properties.textTransform} onChange={(e) => handlePropertyChange('textTransform', e.target.value as TextTransform)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 h-10">
                <option value="none">None</option><option value="uppercase">Uppercase</option><option value="lowercase">Lowercase</option><option value="capitalize">Capitalize</option>
            </select>
        </Property>
        <Property label="Font Color"><ColorInput value={element.properties.color} onChange={(v) => handlePropertyChange('color', v)} palette={settings.colorPalette} /></Property>
        <Property label="Background Color"><ColorInput value={element.properties.backgroundColor} onChange={(v) => handlePropertyChange('backgroundColor', v)} palette={settings.colorPalette} /></Property>
        <Property label={`Opacity: ${Math.round(element.opacity * 100)}%`}>
              <input type="range" min="0" max="1" step="0.01" value={element.opacity} onChange={(e) => handleNumericChange('opacity', e.target.value, true)} className="w-full"/>
        </Property>
        <Property label={`Backdrop Blur: ${element.backdropBlur}px`}>
              <input type="range" min="0" max="50" value={element.backdropBlur} onChange={(e) => handleNumericChange('backdropBlur', e.target.value)} className="w-full"/>
        </Property>
      </Section>
      <Section title="Font Border">
       <div className="grid grid-cols-2 gap-2">
         <Property label="Width"><input type="number" min="0" value={element.properties.textStrokeWidth} onChange={(e) => handlePropertyChange('textStrokeWidth', parseInt(e.target.value, 10) || 0)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/></Property>
         <Property label="Color"><ColorInput value={element.properties.textStrokeColor} onChange={(v) => handlePropertyChange('textStrokeColor', v)} palette={settings.colorPalette} /></Property>
       </div>
      </Section>
      <Section title="Text Shadow">
        <div className="grid grid-cols-3 gap-2">
            <Property label="X"><input type="number" value={element.properties.textShadow.offsetX} onChange={(e) => handleTextShadowChange('offsetX', e.target.value)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" /></Property>
            <Property label="Y"><input type="number" value={element.properties.textShadow.offsetY} onChange={(e) => handleTextShadowChange('offsetY', e.target.value)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" /></Property>
            <Property label="Blur"><input type="number" min="0" value={element.properties.textShadow.blurRadius} onChange={(e) => handleTextShadowChange('blurRadius', e.target.value)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" /></Property>
        </div>
        <Property label="Color"><ColorInput value={element.properties.textShadow.color} onChange={(v) => handleTextShadowChange('color', v)} palette={settings.colorPalette} /></Property>
      </Section>
    </>
  );
};

export default TextElementProperties;

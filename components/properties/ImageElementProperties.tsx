import React, { useRef } from 'react';
import { UploadCloud } from 'lucide-react';
import { ImageElement, ImageObjectFit } from '../../types';
import { Section, Property } from './PanelUI';

interface ImageElementPropertiesProps {
  element: ImageElement;
  onUpdateElement: (id: string, props: Partial<ImageElement>) => void;
}

const ImageElementProperties: React.FC<ImageElementPropertiesProps> = ({ element, onUpdateElement }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handlePropertyChange = (prop: string, value: any) => {
    onUpdateElement(element.id, { properties: { ...element.properties, [prop]: value } });
  };
  const handleNumericChange = (prop: keyof ImageElement, value: string, isFloat = false) => {
    const numValue = isFloat ? parseFloat(value) : parseInt(value, 10);
    onUpdateElement(element.id, { [prop]: isNaN(numValue) ? 0 : numValue });
  };
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => { handlePropertyChange('src', reader.result as string); };
      reader.readAsDataURL(file);
    }
  };

  return (
    <>
      <Section title="Image Source">
        <Property label="Image URL">
            <input type="text" value={element.properties.src.startsWith('data:') ? 'Uploaded Image' : element.properties.src} readOnly={element.properties.src.startsWith('data:')} onChange={(e) => handlePropertyChange('src', e.target.value)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/>
        </Property>
        <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden"/>
        <button onClick={() => fileInputRef.current?.click()} className="w-full flex items-center justify-center gap-2 mt-2 px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition-colors"><UploadCloud size={16} /> Upload Image</button>
      </Section>
      <Section title="Display Style">
        <Property label="Fill Option">
            <select value={element.properties.objectFit} onChange={(e) => handlePropertyChange('objectFit', e.target.value as ImageObjectFit)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                <option value="cover">Cover</option><option value="contain">Fit</option><option value="fill">Stretch</option><option value="none">None</option>
            </select>
        </Property>
      </Section>
      <Section title="Effects">
        <Property label={`Opacity: ${Math.round(element.opacity * 100)}%`}>
              <input type="range" min="0" max="1" step="0.01" value={element.opacity} onChange={(e) => handleNumericChange('opacity', e.target.value, true)} className="w-full"/>
        </Property>
        <Property label={`Backdrop Blur: ${element.backdropBlur}px`}>
              <input type="range" min="0" max="50" value={element.backdropBlur} onChange={(e) => handleNumericChange('backdropBlur', e.target.value)} className="w-full"/>
        </Property>
      </Section>
    </>
  );
};

export default ImageElementProperties;

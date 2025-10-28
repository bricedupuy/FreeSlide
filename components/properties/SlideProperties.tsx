import React, { useRef } from 'react';
import { UploadCloud, X } from 'lucide-react';
import { Slide, PresentationSettings, ColorReference, ImageObjectFit } from '../../types';
import ColorInput from '../ColorInput';
import { Section, Property } from './PanelUI';

interface SlidePropertiesProps {
  slide: Slide;
  onUpdateSlide: (id: string, props: Partial<Slide>) => void;
  settings: PresentationSettings;
}

const SlideProperties: React.FC<SlidePropertiesProps> = ({ slide, onUpdateSlide, settings }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateSlide(slide.id, {
          backgroundMedia: {
            src: reader.result as string,
            fit: slide.backgroundMedia?.fit || 'cover',
          }
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFitChange = (fit: ImageObjectFit) => {
    if (slide.backgroundMedia) {
      onUpdateSlide(slide.id, {
        backgroundMedia: { ...slide.backgroundMedia, fit }
      });
    }
  };

  const handleRemoveMedia = () => {
    onUpdateSlide(slide.id, { backgroundMedia: undefined });
  };
  
  return (
    <>
      <Section title="Slide Background">
        <Property label="Background Color">
          <ColorInput value={slide.backgroundColor} onChange={(v) => onUpdateSlide(slide.id, { backgroundColor: v as ColorReference })} palette={settings.colorPalette} />
        </Property>
      </Section>
      <Section title="Background Media">
        <input type="file" ref={fileInputRef} onChange={handleMediaUpload} accept="image/*" className="hidden"/>
        <button onClick={() => fileInputRef.current?.click()} className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition-colors">
            <UploadCloud size={16} /> {slide.backgroundMedia ? 'Change Image' : 'Upload Image'}
        </button>
        {slide.backgroundMedia && (
            <div className="mt-3 space-y-2">
                <Property label="Fit">
                    <select value={slide.backgroundMedia.fit} onChange={(e) => handleFitChange(e.target.value as ImageObjectFit)} className="w-full bg-gray-700 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                        <option value="cover">Cover</option>
                        <option value="contain">Fit</option>
                        <option value="fill">Stretch</option>
                        <option value="none">None</option>
                    </select>
                </Property>
                <button onClick={handleRemoveMedia} className="w-full flex items-center justify-center gap-2 px-3 py-1.5 text-xs bg-red-800 text-red-100 rounded-md hover:bg-red-700 transition-colors">
                    <X size={14} /> Remove Image
                </button>
            </div>
        )}
      </Section>
    </>
  );
};

export default SlideProperties;

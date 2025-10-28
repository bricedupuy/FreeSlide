import React from 'react';
import {
  AlignHorizontalJustifyStart,
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  RotateCw,
} from 'lucide-react';
import { SlideElement, PresentationSettings } from '../../types';
import { Section } from './PanelUI';

interface CommonElementPropertiesProps {
  element: SlideElement;
  onUpdateElement: (id: string, props: Partial<SlideElement>) => void;
  settings: PresentationSettings;
}

const CommonElementProperties: React.FC<CommonElementPropertiesProps> = ({ element, onUpdateElement, settings }) => {
  const handleChange = (prop: keyof SlideElement, value: string) => {
    const numValue = parseInt(value, 10);
    onUpdateElement(element.id, { [prop]: isNaN(numValue) ? 0 : numValue });
  };

  const handleAlign = (direction: 'left' | 'h-center' | 'right' | 'top' | 'v-center' | 'bottom') => {
    const { width: slideWidth, height: slideHeight } = settings;
    const { width, height } = element;
    const newProps: Partial<SlideElement> = {};
    switch (direction) {
        case 'left':    newProps.x = 0; break;
        case 'h-center':newProps.x = (slideWidth - width) / 2; break;
        case 'right':   newProps.x = slideWidth - width; break;
        case 'top':     newProps.y = 0; break;
        case 'v-center':newProps.y = (slideHeight - height) / 2; break;
        case 'bottom':  newProps.y = slideHeight - height; break;
    }
    onUpdateElement(element.id, newProps);
  };
  
  const AlignmentButton: React.FC<{ title: string, onClick: () => void, children: React.ReactNode }> = ({ title, onClick, children }) => (
      <button title={title} onClick={onClick} className="flex items-center justify-center p-2 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors">
          {children}
      </button>
  );

  return (
    <>
      <Section title="Position & Dimensions">
        <div className="grid grid-cols-6 gap-2 mb-2">
            <AlignmentButton title="Align Left" onClick={() => handleAlign('left')}><AlignHorizontalJustifyStart size={18} /></AlignmentButton>
            <AlignmentButton title="Align Horizontal Center" onClick={() => handleAlign('h-center')}><AlignHorizontalJustifyCenter size={18} /></AlignmentButton>
            <AlignmentButton title="Align Right" onClick={() => handleAlign('right')}><AlignHorizontalJustifyEnd size={18} /></AlignmentButton>
            <AlignmentButton title="Align Top" onClick={() => handleAlign('top')}><AlignVerticalJustifyStart size={18} /></AlignmentButton>
            <AlignmentButton title="Align Vertical Center" onClick={() => handleAlign('v-center')}><AlignVerticalJustifyCenter size={18} /></AlignmentButton>
            <AlignmentButton title="Align Bottom" onClick={() => handleAlign('bottom')}><AlignVerticalJustifyEnd size={18} /></AlignmentButton>
        </div>
        <div className="grid grid-cols-2 gap-2">
            <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">X</span>
                <input type="number" value={Math.round(element.x)} onChange={(e) => handleChange('x', e.target.value)} className="w-full bg-gray-700 rounded py-2 pr-2 pl-7 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/>
            </div>
            <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">Y</span>
                <input type="number" value={Math.round(element.y)} onChange={(e) => handleChange('y', e.target.value)} className="w-full bg-gray-700 rounded py-2 pr-2 pl-7 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/>
            </div>
            <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">W</span>
                <input type="number" value={Math.round(element.width)} onChange={(e) => handleChange('width', e.target.value)} className="w-full bg-gray-700 rounded py-2 pr-2 pl-7 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/>
            </div>
            <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">H</span>
                <input type="number" value={Math.round(element.height)} onChange={(e) => handleChange('height', e.target.value)} className="w-full bg-gray-700 rounded py-2 pr-2 pl-7 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"/>
            </div>
        </div>
        <div className="relative mt-2">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" title="Rotation">
                <RotateCw size={14} />
            </span>
            <input 
              type="number"
              value={Math.round(element.rotation)} 
              onChange={(e) => handleChange('rotation', e.target.value)} 
              className="w-full bg-gray-700 rounded py-2 pr-7 pl-8 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">°</span>
        </div>
      </Section>
    </>
  );
};

export default CommonElementProperties;
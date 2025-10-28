
import React, { useState } from 'react';
import { Trash2, Settings as SettingsIcon, SlidersHorizontal } from 'lucide-react';
import { Slide, SlideElement, ElementType, TextElement, ImageElement, ShapeElement, PresentationSettings } from '../types';
import SettingsPanel from './SettingsPanel';
import { TabButton } from './properties/PanelUI';
import SlideProperties from './properties/SlideProperties';
import CommonElementProperties from './properties/CommonElementProperties';
import TextElementProperties from './properties/TextElementProperties';
import ImageElementProperties from './properties/ImageElementProperties';
import ShapeElementProperties from './properties/ShapeElementProperties';
import BorderProperties from './properties/BorderProperties';
import ShadowProperties from './properties/ShadowProperties';

interface PropertiesPanelProps {
  slide?: Slide;
  element?: SlideElement;
  settings: PresentationSettings;
  onUpdateSlide: (id: string, props: Partial<Slide>) => void;
  onUpdateElement: (id: string, props: Partial<SlideElement>) => void;
  onDeleteElement: (id: string) => void;
  onUpdatePresentationSettings: (newSettings: PresentationSettings) => void;
}

const PropertiesPanel: React.FC<PropertiesPanelProps> = (props) => {
  const { slide, element, settings, onUpdateSlide, onUpdateElement, onDeleteElement, onUpdatePresentationSettings } = props;
  const [activeTab, setActiveTab] = useState<'inspector' | 'settings'>('inspector');

  const handleDelete = () => {
    if (element) {
      onDeleteElement(element.id);
    }
  };

  const renderInspector = () => (
    <>
      <h3 className="text-lg font-semibold mb-4 border-b border-gray-600 pb-2">
        {element ? `${element.type.charAt(0).toUpperCase() + element.type.slice(1)} Properties` : 'Slide Properties'}
      </h3>

      {/* Render slide-specific properties only if no element is selected */}
      {slide && !element && (
        <SlideProperties slide={slide} onUpdateSlide={onUpdateSlide} settings={settings} />
      )}

      {/* Render element-specific properties */}
      {element && (
        <div className="space-y-4">
          <CommonElementProperties element={element} onUpdateElement={onUpdateElement} settings={settings} />

          {element.type === ElementType.TEXT && <TextElementProperties element={element as TextElement} onUpdateElement={onUpdateElement} settings={settings} />}
          {element.type === ElementType.IMAGE && <ImageElementProperties element={element as ImageElement} onUpdateElement={onUpdateElement} />}
          {element.type === ElementType.SHAPE && <ShapeElementProperties element={element as ShapeElement} onUpdateElement={onUpdateElement} settings={settings} />}
          
          <BorderProperties element={element} onUpdateElement={onUpdateElement} settings={settings} />
          
          <ShadowProperties element={element} onUpdateElement={onUpdateElement} settings={settings} />

          <button
            onClick={handleDelete}
            className="w-full flex items-center justify-center gap-2 mt-6 px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          ><Trash2 size={16} /> Delete Element</button>
        </div>
      )}

      {!slide && (
        <p className="text-gray-500 text-sm">Select a slide to see its properties.</p>
      )}
    </>
  );

  return (
    <aside className="w-72 bg-gray-800 border-l border-gray-700 flex flex-col">
       <div className="flex-shrink-0 p-2 border-b border-gray-700">
         <div className="flex bg-gray-900 rounded-md p-1">
            <TabButton label="Inspector" icon={<SlidersHorizontal size={16}/>} isActive={activeTab === 'inspector'} onClick={() => setActiveTab('inspector')} />
            <TabButton label="Settings" icon={<SettingsIcon size={16}/>} isActive={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
         </div>
       </div>
       <div className="overflow-y-auto p-4">
        {activeTab === 'inspector' ? renderInspector() : <SettingsPanel settings={settings} onUpdateSettings={onUpdatePresentationSettings} />}
       </div>
    </aside>
  );
};

export default PropertiesPanel;
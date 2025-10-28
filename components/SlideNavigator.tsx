import React, { useState } from 'react';
import { Plus, Trash2, CopyPlus } from 'lucide-react';
import { Slide, PresentationSettings } from '../types';
import ElementRenderer from './ElementRenderer';
import { resolveColor } from '../services/colorResolver';

interface SlideNavigatorProps {
  slides: Slide[];
  activeSlideId: string | null;
  settings: PresentationSettings;
  onAddSlide: () => void;
  onSelectSlide: (id: string) => void;
  onDeleteSlide: (id: string) => void;
  onDuplicateSlide: (id: string) => void;
  onOpenContextMenu: (x: number, y: number, slideId: string) => void;
  onSetSlideIndex: (slideId: string, newIndex: number) => void;
}

const SlideNavigator: React.FC<SlideNavigatorProps> = (props) => {
  const { slides, activeSlideId, settings, onAddSlide, onSelectSlide, onDeleteSlide, onDuplicateSlide, onOpenContextMenu, onSetSlideIndex } = props;
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dropIndicator, setDropIndicator] = useState<{ targetId: string; position: 'top' | 'bottom' } | null>(null);

  // The navigator width is w-48 (12rem = 192px). Padding is p-2 (0.5rem * 2 = 16px).
  // Available width for the preview is 192 - 16 = 176px.
  const previewWidth = 176;
  const scale = previewWidth / settings.width;

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, slideId: string) => {
    e.dataTransfer.setData('application/freeshow-slide-id', slideId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedId(slideId);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, targetId: string) => {
    e.preventDefault();
    if (!draggedId || draggedId === targetId) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const midpoint = rect.top + rect.height / 2;
    const position = e.clientY < midpoint ? 'top' : 'bottom';
    
    if (dropIndicator?.targetId !== targetId || dropIndicator?.position !== position) {
      setDropIndicator({ targetId, position });
    }
  };

  const handleDragLeave = () => {
    setDropIndicator(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const draggedSlideId = e.dataTransfer.getData('application/freeshow-slide-id');
    
    if (!draggedSlideId || !dropIndicator) {
      cleanupDragState();
      return;
    }

    const { targetId, position } = dropIndicator;
    const fromIndex = slides.findIndex(s => s.id === draggedSlideId);
    let toIndex = slides.findIndex(s => s.id === targetId);

    if (fromIndex === -1 || toIndex === -1) {
      cleanupDragState();
      return;
    }

    // If dropping on the bottom half of the target, the new index is after the target.
    if (position === 'bottom') {
      toIndex++;
    }
    
    // Adjust index for items moved from a lower to a higher index.
    if (fromIndex < toIndex) {
      toIndex--;
    }
    
    onSetSlideIndex(draggedSlideId, toIndex);
    cleanupDragState();
  };
  
  const cleanupDragState = () => {
    setDraggedId(null);
    setDropIndicator(null);
  };
  
  return (
    <div className="p-2 flex flex-col">
      <button
        onClick={onAddSlide}
        className="w-full flex items-center justify-center gap-2 mb-4 px-3 py-2 bg-purple-600 rounded-md hover:bg-purple-700 transition-colors"
      >
        <Plus size={18} />
        New Slide
      </button>
      <div className="space-y-2" onDrop={handleDrop}>
        {slides.map((slide, index) => {
          const slidePreviewStyle: React.CSSProperties = {
            backgroundColor: resolveColor(slide.backgroundColor, settings.colorPalette),
            aspectRatio: `${settings.width} / ${settings.height}`,
          };
          if (slide.backgroundMedia?.src) {
            slidePreviewStyle.backgroundImage = `url('${slide.backgroundMedia.src}')`;
            const fit = slide.backgroundMedia.fit;
            slidePreviewStyle.backgroundSize = fit === 'fill' ? '100% 100%' : (fit === 'none' ? 'auto' : fit);
            slidePreviewStyle.backgroundPosition = 'center';
            slidePreviewStyle.backgroundRepeat = 'no-repeat';
          }
          
          return (
            <div
              key={slide.id}
              draggable={true}
              onDragStart={(e) => handleDragStart(e, slide.id)}
              onDragOver={(e) => handleDragOver(e, slide.id)}
              onDragLeave={handleDragLeave}
              onDragEnd={cleanupDragState}
              onClick={() => onSelectSlide(slide.id)}
              onContextMenu={(e) => {
                e.preventDefault();
                onOpenContextMenu(e.clientX, e.clientY, slide.id);
              }}
              className={`relative group cursor-pointer border-2 rounded-md transition-all duration-200 ${
                activeSlideId === slide.id ? 'border-purple-500' : 'border-gray-600 hover:border-purple-400'
              } ${draggedId === slide.id ? 'opacity-30' : ''}`}
            >
              {dropIndicator?.targetId === slide.id && (
                <div 
                  className={`absolute left-0 right-0 h-0.5 bg-purple-400 z-20 pointer-events-none ${
                    dropIndicator.position === 'top' ? '-top-0.5' : '-bottom-0.5'
                  }`}
                />
              )}
              <div className="absolute top-1 left-1 text-xs bg-gray-900 bg-opacity-70 px-1.5 py-0.5 rounded z-10">{index + 1}</div>
              
              <div
                className="w-full bg-gray-700 relative overflow-hidden"
                style={slidePreviewStyle}
              >
                <div
                  className="absolute top-0 left-0" // Use absolute positioning
                  style={{
                    width: settings.width,
                    height: settings.height,
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                    pointerEvents: 'none', // Prevent interaction with the preview
                  }}
                >
                  {slide.elements.map(element => (
                    <div
                      key={element.id}
                      className="absolute"
                      style={{
                        left: element.x,
                        top: element.y,
                        width: element.width,
                        height: element.height,
                        transform: `rotate(${element.rotation}deg)`,
                      }}
                    >
                      <ElementRenderer element={element} palette={settings.colorPalette} />
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDuplicateSlide(slide.id);
                }}
                title="Duplicate Slide"
                className="absolute top-1 right-8 p-1 bg-gray-800 rounded-full text-gray-400 opacity-0 group-hover:opacity-100 hover:bg-purple-600 hover:text-white transition-opacity z-10"
              >
                <CopyPlus size={14} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm('Are you sure you want to delete this slide?')) {
                    onDeleteSlide(slide.id);
                  }
                }}
                title="Delete Slide"
                className="absolute top-1 right-1 p-1 bg-gray-800 rounded-full text-gray-400 opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:text-white transition-opacity z-10"
              >
                <Trash2 size={14} />
              </button>
            </div>
          )
        })}
      </div>
    </div>
  );
};

export default SlideNavigator;

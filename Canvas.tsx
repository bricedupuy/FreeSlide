import React from 'react';
import { Rnd } from 'react-rnd';
import { Slide, SlideElement, ElementType, PresentationSettings } from '../types';
import ElementRenderer from './ElementRenderer';
import Toolbar from './Toolbar';
import { resolveColor } from '../services/colorResolver';

interface CanvasProps {
  slide: Slide;
  settings: PresentationSettings;
  selectedElementId: string | null;
  onAddElement: (type: ElementType) => void;
  onSelectElement: (id: string | null) => void;
  onUpdateElement: (id: string, props: Partial<SlideElement>) => void;
  onOpenContextMenu: (x: number, y: number, elementId: string) => void;
}

const Canvas: React.FC<CanvasProps> = ({ slide, settings, selectedElementId, onAddElement, onSelectElement, onUpdateElement, onOpenContextMenu }) => {
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onSelectElement(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col p-4">
      <Toolbar onAddElement={onAddElement} />
      <div className="flex-1 flex items-center justify-center p-4">
        <div
          id="canvas-container"
          className="relative w-full max-w-6xl shadow-2xl overflow-hidden"
          style={{ 
            backgroundColor: resolveColor(slide.backgroundColor, settings.colorPalette),
            aspectRatio: `${settings.width} / ${settings.height}`
          }}
          onClick={handleCanvasClick}
        >
          {slide.elements.map((element) => (
            element.visible && (
              <Rnd
                key={element.id}
                size={{ width: element.width, height: element.height }}
                position={{ x: element.x, y: element.y }}
                onDragStart={() => onSelectElement(element.id)}
                onDragStop={(e, d) => {
                  onUpdateElement(element.id, { x: d.x, y: d.y });
                }}
                onResizeStart={() => onSelectElement(element.id)}
                onResizeStop={(e, direction, ref, delta, position) => {
                  onUpdateElement(element.id, {
                    width: parseInt(ref.style.width, 10),
                    height: parseInt(ref.style.height, 10),
                    ...position,
                  });
                }}
                // When a text element is selected, disable dragging so the user can interact with the text.
                disableDragging={element.type === ElementType.TEXT && selectedElementId === element.id}
                className={`absolute group ${selectedElementId === element.id ? 'border-2 border-purple-500 z-10' : 'border-2 border-transparent hover:border-purple-500 hover:border-dashed'}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectElement(element.id);
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  onSelectElement(element.id);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onSelectElement(element.id);
                  onOpenContextMenu(e.clientX, e.clientY, element.id);
                }}
                bounds="parent"
              >
                <ElementRenderer 
                  element={element} 
                  palette={settings.colorPalette}
                  isSelected={selectedElementId === element.id}
                  onUpdateElement={onUpdateElement}
                />
              </Rnd>
            )
          ))}
        </div>
      </div>
    </div>
  );
};

export default Canvas;
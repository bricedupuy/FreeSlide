import React, { useState } from 'react';
import { Type as TypeIcon, Image as ImageIcon, Square, Eye, EyeOff, Trash2 } from 'lucide-react';
import { Slide, SlideElement, ElementType, TextElement } from '../../types';

interface LayersPanelProps {
  slide: Slide;
  selectedElementId?: string | null;
  onSetElementIndex: (elementId: string, newIndex: number) => void;
  onSelectElement: (id: string | null) => void;
  onUpdateElement: (id: string, props: Partial<SlideElement>) => void;
  onDeleteElement: (id: string) => void;
}

const LayersPanel: React.FC<LayersPanelProps> = ({ slide, selectedElementId, onSetElementIndex, onSelectElement, onUpdateElement, onDeleteElement }) => {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const reversedElements = [...slide.elements].reverse();

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, id: string) => {
      e.dataTransfer.setData('elementId', id);
      e.dataTransfer.effectAllowed = 'move';
      setDraggedId(id);
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>, dropTargetId: string) => {
      e.preventDefault();
      const draggedElId = e.dataTransfer.getData('elementId');
      if (!draggedElId || draggedElId === dropTargetId) {
          setDraggedId(null);
          return;
      }
      const elementsInUiOrder = [...slide.elements].reverse();
      const targetUiIndex = elementsInUiOrder.findIndex(el => el.id === dropTargetId);
      const totalElements = slide.elements.length;
      const newStateIndex = totalElements - 1 - targetUiIndex;
      onSetElementIndex(draggedElId, newStateIndex);
      setDraggedId(null);
  };

  return (
    <div className="space-y-1" onDragOver={(e) => e.preventDefault()}>
      {reversedElements.map((el) => (
        <div 
            key={el.id} draggable onDragStart={(e) => handleDragStart(e, el.id)} onDragEnd={() => setDraggedId(null)} onDrop={(e) => handleDrop(e, el.id)}
            className={`p-2 rounded-md transition-colors group flex items-center gap-2
                ${selectedElementId === el.id ? 'bg-purple-800/50' : 'bg-gray-700 hover:bg-gray-600'}
                ${draggedId === el.id ? 'opacity-50' : ''}
            `}
        >
          <div 
            className="flex-grow flex items-center gap-2 cursor-pointer" 
            onClick={() => onSelectElement(el.id)}
          >
            {el.type === ElementType.TEXT && <TypeIcon size={14} className="flex-shrink-0" />}
            {el.type === ElementType.IMAGE && <ImageIcon size={14} className="flex-shrink-0" />}
            {el.type === ElementType.SHAPE && <Square size={14} className="flex-shrink-0" />}
            <span className="truncate text-sm">
              {el.type === ElementType.TEXT ? (el as TextElement).properties.content || 'Text' : el.type.charAt(0).toUpperCase() + el.type.slice(1)}
            </span>
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <button 
              title={el.visible ? 'Hide Layer' : 'Show Layer'} 
              onClick={(e) => { e.stopPropagation(); onUpdateElement(el.id, { visible: !el.visible }); }} 
              className="p-1 rounded hover:bg-gray-500 hover:text-white"
            >
              {el.visible ? <Eye size={14} /> : <EyeOff size={14} />}
            </button>
            <button 
              title="Delete Layer" 
              onClick={(e) => {
                  e.stopPropagation();
                  onDeleteElement(el.id);
              }}
              className="p-1 rounded hover:bg-red-500 hover:text-white"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      ))}
      {reversedElements.length === 0 && <p className="text-gray-500 text-sm">This slide has no elements.</p>}
    </div>
  );
};

export default LayersPanel;
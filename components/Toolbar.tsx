import React from 'react';
import { Type, Image, Square } from 'lucide-react';
import { ElementType } from '../types';

interface ToolbarProps {
  onAddElement: (type: ElementType) => void;
}

const Toolbar: React.FC<ToolbarProps> = ({ onAddElement }) => {
  return (
    <div className="flex justify-center mb-4">
      <div className="flex items-center gap-2 p-1.5 bg-gray-900 rounded-lg border border-gray-700">
        <button
          onClick={() => onAddElement(ElementType.TEXT)}
          className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
          title="Add Text Box"
        >
          <Type size={16} />
          <span>Text</span>
        </button>
        <button
          onClick={() => onAddElement(ElementType.IMAGE)}
          className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
          title="Add Image"
        >
          <Image size={16} />
          <span>Image</span>
        </button>
        <button
          onClick={() => onAddElement(ElementType.SHAPE)}
          className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
          title="Add Shape"
        >
          <Square size={16} />
          <span>Shape</span>
        </button>
      </div>
    </div>
  );
};

export default Toolbar;

import React, { useEffect, useRef } from 'react';
import { ChevronsUp, ChevronUp, ChevronDown, ChevronsDown, Copy, ClipboardPaste, CopyPlus, Trash2 } from 'lucide-react';
import { SlideElement } from '../types';

interface ContextMenuProps {
  x: number;
  y: number;
  elementId: string;
  slideElements: SlideElement[];
  onClose: () => void;
  onMoveElementOrder: (elementId: string, direction: 'up' | 'down' | 'front' | 'back') => void;
  clipboard: SlideElement[] | null;
  onCopy: () => void;
  onPaste: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = (props) => {
  const { x, y, elementId, slideElements, onClose, onMoveElementOrder, clipboard, onCopy, onPaste, onDuplicate, onDelete } = props;
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            onClose();
        }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const elementIndex = slideElements.findIndex(el => el.id === elementId);
  const elementCount = slideElements.length;

  if (elementIndex === -1) return null;

  const isTop = elementIndex === elementCount - 1;
  const isBottom = elementIndex === 0;

  const handleAction = (action: () => void) => {
    action();
    onClose();
  };
  
  const menuStyle: React.CSSProperties = {
    top: `${y}px`,
    left: `${x}px`,
  };

  // Adjust position if menu would go off-screen.
  if (window.innerHeight - y < 250) { // approximate menu height
      menuStyle.top = `${y - 240}px`
  }
  if (window.innerWidth - x < 200) { // approximate menu width
    menuStyle.left = `${x - 192}px`
  }

  return (
    <div
      ref={menuRef}
      style={menuStyle}
      className="fixed z-50 w-48 bg-gray-900 border border-gray-700 rounded-md shadow-lg py-1 animate-fade-in-fast"
      onClick={(e) => e.stopPropagation()}
    >
      <MenuItem
        label="Copy"
        icon={<Copy size={16} />}
        onClick={() => handleAction(onCopy)}
        disabled={!elementId}
      />
      <MenuItem
        label="Paste"
        icon={<ClipboardPaste size={16} />}
        onClick={() => handleAction(onPaste)}
        disabled={!clipboard || clipboard.length === 0}
      />
      <MenuItem
        label="Duplicate"
        icon={<CopyPlus size={16} />}
        onClick={() => handleAction(onDuplicate)}
        disabled={!elementId}
      />
      <MenuItem
        label="Delete"
        icon={<Trash2 size={16} />}
        onClick={() => handleAction(onDelete)}
        disabled={!elementId}
      />

      <hr className="border-gray-700 my-1" />
      
      <MenuItem
        label="Bring to Front"
        icon={<ChevronsUp size={16} />}
        onClick={() => handleAction(() => onMoveElementOrder(elementId, 'front'))}
        disabled={isTop}
      />
      <MenuItem
        label="Bring Forward"
        icon={<ChevronUp size={16} />}
        onClick={() => handleAction(() => onMoveElementOrder(elementId, 'up'))}
        disabled={isTop}
      />
      <MenuItem
        label="Send Backward"
        icon={<ChevronDown size={16} />}
        onClick={() => handleAction(() => onMoveElementOrder(elementId, 'down'))}
        disabled={isBottom}
      />
      <MenuItem
        label="Send to Back"
        icon={<ChevronsDown size={16} />}
        onClick={() => handleAction(() => onMoveElementOrder(elementId, 'back'))}
        disabled={isBottom}
      />
    </div>
  );
};

interface MenuItemProps {
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
    disabled?: boolean;
}

const MenuItem: React.FC<MenuItemProps> = ({ label, icon, onClick, disabled }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-left text-gray-200 hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
    >
        {icon}
        <span>{label}</span>
    </button>
);

export default ContextMenu;

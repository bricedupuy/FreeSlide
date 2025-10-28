
import React, { useEffect, useRef } from 'react';
import { CopyPlus, Trash2, ArrowUp, ArrowDown, FilePlus } from 'lucide-react';
import { Slide } from '../types';

interface SlideContextMenuProps {
  x: number;
  y: number;
  slideId: string;
  slides: Slide[];
  onClose: () => void;
  onDuplicate: (slideId: string) => void;
  onDelete: (slideId: string) => void;
  onInsertSlide: (targetSlideId: string, position: 'before' | 'after') => void;
  onMoveSlideOrder: (slideId: string, direction: 'up' | 'down') => void;
}

const SlideContextMenu: React.FC<SlideContextMenuProps> = ({ x, y, slideId, slides, onClose, onDuplicate, onDelete, onInsertSlide, onMoveSlideOrder }) => {
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose]);

    const handleAction = (action: () => void) => {
        action();
        onClose();
    };
    
    const slideIndex = slides.findIndex(s => s.id === slideId);
    const isFirst = slideIndex === 0;
    const isLast = slideIndex === slides.length - 1;

    const menuStyle: React.CSSProperties = { top: `${y}px`, left: `${x}px` };

    // Adjust position if menu would go off-screen.
    if (window.innerHeight - y < 200) { // approximate menu height
        menuStyle.top = `${y - 190}px`;
    }
    if (window.innerWidth - x < 200) { // approximate menu width
        menuStyle.left = `${x - 192}px`;
    }

    return (
        <div
            ref={menuRef}
            style={menuStyle}
            className="fixed z-50 w-48 bg-gray-900 border border-gray-700 rounded-md shadow-lg py-1 animate-fade-in-fast"
            onClick={(e) => e.stopPropagation()}
        >
            <MenuItem
                label="Insert Slide Before"
                icon={<FilePlus size={16} />}
                onClick={() => handleAction(() => onInsertSlide(slideId, 'before'))}
            />
            <MenuItem
                label="Insert Slide After"
                icon={<FilePlus size={16} />}
                onClick={() => handleAction(() => onInsertSlide(slideId, 'after'))}
            />
            <MenuItem
                label="Duplicate Slide"
                icon={<CopyPlus size={16} />}
                onClick={() => handleAction(() => onDuplicate(slideId))}
            />
            
            <hr className="border-gray-700 my-1" />

            <MenuItem
                label="Move Slide Up"
                icon={<ArrowUp size={16} />}
                onClick={() => handleAction(() => onMoveSlideOrder(slideId, 'up'))}
                disabled={isFirst}
            />
            <MenuItem
                label="Move Slide Down"
                icon={<ArrowDown size={16} />}
                onClick={() => handleAction(() => onMoveSlideOrder(slideId, 'down'))}
                disabled={isLast}
            />

            <hr className="border-gray-700 my-1" />
            
            <MenuItem
                label="Delete Slide"
                icon={<Trash2 size={16} />}
                onClick={() => {
                    if (window.confirm('Are you sure you want to delete this slide?')) {
                        handleAction(() => onDelete(slideId));
                    } else {
                        onClose();
                    }
                }}
            />
        </div>
    );
};

const MenuItem: React.FC<{label: string, icon: React.ReactNode, onClick: () => void, disabled?: boolean}> = ({ label, icon, onClick, disabled }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-left text-gray-200 hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
    >
        {icon}
        <span>{label}</span>
    </button>
);

export default SlideContextMenu;

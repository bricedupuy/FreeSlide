
import React, { useState, useEffect } from 'react';
import { Download, PanelLeftClose, PanelLeftOpen, FileDown, Upload, Undo2, Redo2 } from 'lucide-react';

interface HeaderProps {
  title: string;
  onTitleChange: (title: string) => void;
  onExport: (format: 'show' | 'project') => Promise<void>;
  isSidebarVisible: boolean;
  onToggleSidebar: () => void;
  onSaveWork: () => void;
  onLoadWork: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const Header: React.FC<HeaderProps> = (props) => {
  const { 
    title, onTitleChange, onExport, isSidebarVisible, onToggleSidebar, 
    onSaveWork, onLoadWork, onUndo, onRedo, canUndo, canRedo 
  } = props;
  
  const [isEditing, setIsEditing] = useState(false);
  const [currentTitle, setCurrentTitle] = useState(title);
  const [exportingFormat, setExportingFormat] = useState<'show' | 'project' | null>(null);

  useEffect(() => {
    setCurrentTitle(title);
  }, [title]);

  const handleBlur = () => {
    onTitleChange(currentTitle);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleBlur();
    }
  };

  const handleExportClick = async (format: 'show' | 'project') => {
    if (exportingFormat) return; // Prevent double clicks
    setExportingFormat(format);
    try {
      await onExport(format);
    } catch (error) {
      console.error("Export failed:", error);
      alert(`Export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setExportingFormat(null);
    }
  };

  return (
    <header className="flex items-center justify-between p-2 bg-gray-800 border-b border-gray-700 shadow-md h-14">
      <div className="flex items-center">
        <button 
          onClick={onToggleSidebar} 
          className="p-2 rounded-md hover:bg-gray-700 transition-colors mr-2"
          title={isSidebarVisible ? "Hide Sidebar" : "Show Sidebar"}
        >
          {isSidebarVisible ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
        </button>
        <div className="w-8 h-8 bg-purple-600 rounded-md mr-3 flex items-center justify-center font-bold text-lg">F</div>
        {isEditing ? (
          <input
            type="text"
            value={currentTitle}
            onChange={(e) => setCurrentTitle(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="bg-gray-700 text-white rounded px-2 py-1 text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500"
            autoFocus
          />
        ) : (
          <h1 
            className="text-lg font-semibold cursor-pointer px-2 py-1 rounded hover:bg-gray-700"
            onClick={() => setIsEditing(true)}
          >
            {title}
          </h1>
        )}
      </div>
      <div className="flex items-center gap-2">
         <button
          onClick={onLoadWork}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-md hover:bg-blue-700 transition-colors duration-200"
          title="Load editor project from a file"
        >
          <Upload size={18} />
          Load
        </button>
        <button
          onClick={onSaveWork}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 rounded-md hover:bg-green-700 transition-colors duration-200"
          title="Save editor project to a file"
        >
          <FileDown size={18} />
          Save
        </button>

        <div className="h-6 w-px bg-gray-600 mx-2"></div>

        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="p-2 rounded-md hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 size={18} />
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          className="p-2 rounded-md hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Redo (Ctrl+Shift+Z)"
        >
          <Redo2 size={18} />
        </button>

        <div className="h-6 w-px bg-gray-600 mx-2"></div>

        <button
          onClick={() => handleExportClick('show')}
          disabled={!!exportingFormat}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 rounded-md hover:bg-purple-700 transition-colors duration-200 disabled:bg-purple-800 disabled:cursor-wait"
        >
          <Download size={18} />
          {exportingFormat === 'show' ? 'Exporting...' : 'Export .show'}
        </button>
         <button
          onClick={() => handleExportClick('project')}
          disabled={!!exportingFormat}
          className="flex items-center gap-2 px-4 py-2 bg-gray-600 rounded-md hover:bg-gray-500 transition-colors duration-200 disabled:bg-gray-700 disabled:cursor-wait"
        >
          <Download size={18} />
          {exportingFormat === 'project' ? 'Exporting...' : 'Export .project'}
        </button>
      </div>
    </header>
  );
};

export default Header;

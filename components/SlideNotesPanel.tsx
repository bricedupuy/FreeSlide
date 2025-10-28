import React, { useState, useEffect } from 'react';
import { NotebookText } from 'lucide-react';

interface SlideNotesPanelProps {
  notes: string;
  onNotesChange: (newNotes: string) => void;
}

const SlideNotesPanel: React.FC<SlideNotesPanelProps> = ({ notes, onNotesChange }) => {
  const [localNotes, setLocalNotes] = useState(notes);

  useEffect(() => {
    setLocalNotes(notes);
  }, [notes]);

  const handleBlur = () => {
    if (localNotes !== notes) {
      onNotesChange(localNotes);
    }
  };

  return (
    <div className="flex flex-col h-48 bg-gray-900 border-t border-gray-700 flex-shrink-0">
      <h3 className="text-sm font-semibold p-2 pb-1 text-gray-300 flex items-center gap-2 border-b border-gray-700">
        <NotebookText size={16} />
        Slide Notes
      </h3>
      <textarea
        value={localNotes}
        onChange={(e) => setLocalNotes(e.target.value)}
        onBlur={handleBlur}
        placeholder="Add presenter notes for this slide..."
        className="w-full h-full bg-gray-800 text-gray-200 p-3 text-sm focus:outline-none resize-none"
      />
    </div>
  );
};

export default SlideNotesPanel;

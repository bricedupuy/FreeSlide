import { Presentation } from '../types';

const downloadBlob = (blob: Blob, fileName: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

export const saveEditorProject = (presentation: Presentation) => {
  try {
    const jsonString = JSON.stringify(presentation, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const fileName = `${presentation.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'presentation'}.editor.json`;
    downloadBlob(blob, fileName);
  } catch (error) {
    console.error("Failed to save project:", error);
    alert("Failed to save project.");
  }
};

export const loadEditorProject = (): Promise<Presentation | null> => {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,*.editor.json';
    
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) {
        resolve(null); // User cancelled the file dialog
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const result = event.target?.result;
          if (typeof result !== 'string') {
            return reject(new Error('Failed to read file content.'));
          }
          const loadedState = JSON.parse(result);
          // A simple validation to check if it's likely a project file
          if (!loadedState.slides || !loadedState.settings || !loadedState.title) {
             throw new Error('Invalid project file format.');
          }
          resolve(loadedState as Presentation);
        } catch (error) {
          console.error("Failed to parse project file:", error);
          reject(new Error('Failed to parse project file. It might be corrupted or not a valid project file.'));
        }
      };
      reader.onerror = () => {
        reject(new Error('Failed to read file.'));
      };

      reader.readAsText(file);
    };
    
    input.click();
  });
};

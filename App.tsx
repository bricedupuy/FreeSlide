
import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import SlideNavigator from './components/SlideNavigator';
import Canvas from './components/Canvas';
import PropertiesPanel from './components/PropertiesPanel';
import { usePresentationState } from './hooks/usePresentationState';
import { exportProject } from './services/exportService';
import { saveEditorProject, loadEditorProject } from './services/editorProjectService';
import ContextMenu from './components/ContextMenu';
import LayersPanel from './components/properties/LayersPanel';
import GoogleFontLoader from './components/GoogleFontLoader';
import SlideNotesPanel from './components/SlideNotesPanel';
import { googleFonts } from './services/fontService';
import { ElementType } from './types';
import SlideContextMenu from './components/SlideContextMenu';

export default function App() {
  const {
    state,
    loadState,
    addSlide,
    selectSlide,
    deleteSlide,
    duplicateSlide,
    insertSlide,
    moveSlideOrder,
    setSlideIndex,
    addElement,
    updateElement,
    selectElement,
    deleteElement,
    updateSlide,
    updatePresentationTitle,
    updatePresentationSettings,
    moveElementOrder,
    setElementIndex,
    copyElement,
    pasteElement,
    duplicateElement,
    undo,
    redo,
    canUndo,
    canRedo,
  } = usePresentationState();

  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    elementId: string;
  } | null>(null);
  
  const [slideContextMenu, setSlideContextMenu] = useState<{
    x: number;
    y: number;
    slideId: string;
  } | null>(null);
  
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);

  const activeFonts = useMemo(() => {
    const fonts = new Set<string>();
    state.slides.forEach(slide => {
        slide.elements.forEach(element => {
            if (element.type === ElementType.TEXT) {
                // Only add if it's a known Google Font
                if (googleFonts.includes(element.properties.fontFamily)) {
                   fonts.add(element.properties.fontFamily);
                }
            }
        });
    });
    return Array.from(fonts);
  }, [state.slides]);


  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      // Ignore key presses if an input field is focused
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable) {
        return;
      }
      
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;

      if (isCtrlOrMeta && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      } else if (isCtrlOrMeta && e.key.toLowerCase() === 'c') {
        if (state.selectedElementId) {
          e.preventDefault();
          copyElement(state.selectedElementId);
        }
      } else if (isCtrlOrMeta && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        pasteElement();
      } else if (isCtrlOrMeta && e.key.toLowerCase() === 'd') {
        if (state.selectedElementId) {
          e.preventDefault();
          duplicateElement(state.selectedElementId);
        }
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && state.selectedElementId) {
        e.preventDefault(); // Prevents browser back navigation on Backspace
        deleteElement(state.selectedElementId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [state.selectedElementId, copyElement, pasteElement, duplicateElement, deleteElement, undo, redo]);


  const handleOpenContextMenu = (x: number, y: number, elementId: string) => {
    setSlideContextMenu(null);
    setContextMenu({ x, y, elementId });
  };

  const handleCloseContextMenu = () => {
    setContextMenu(null);
  };
  
  const handleOpenSlideContextMenu = (x: number, y: number, slideId: string) => {
    setContextMenu(null);
    setSlideContextMenu({ x, y, slideId });
  };
  
  const handleCloseSlideContextMenu = () => {
    setSlideContextMenu(null);
  };

  const handleExport = async (format: 'show' | 'project') => {
    await exportProject(state, format);
  };

  const handleSaveWork = () => {
    saveEditorProject(state);
  };

  const handleLoadWork = async () => {
    if (!window.confirm('Loading a project will replace your current work. Are you sure? This action cannot be undone.')) {
        return;
    }
    try {
        const loadedState = await loadEditorProject();
        if (loadedState) {
            loadState(loadedState);
        }
    } catch (error) {
        console.error("Failed to load project:", error);
        alert(`Error loading project: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const activeSlide = state.slides.find(s => s.id === state.activeSlideId);
  const selectedElement = activeSlide?.elements.find(e => e.id === state.selectedElementId);

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-100 font-sans">
      <GoogleFontLoader fonts={activeFonts} />
      <Header 
        title={state.title} 
        onTitleChange={updatePresentationTitle} 
        onExport={handleExport}
        isSidebarVisible={isSidebarVisible}
        onToggleSidebar={() => setIsSidebarVisible(prev => !prev)}
        onSaveWork={handleSaveWork}
        onLoadWork={handleLoadWork}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
      />
      <div className="flex flex-1 overflow-hidden">
        {/* Left Column */}
        {isSidebarVisible && (
            <aside className="w-48 bg-gray-800 border-r border-gray-700 flex flex-col">
              <div className="flex-1 overflow-y-auto">
                <SlideNavigator
                  slides={state.slides}
                  activeSlideId={state.activeSlideId}
                  settings={state.settings}
                  onAddSlide={addSlide}
                  onSelectSlide={selectSlide}
                  onDeleteSlide={deleteSlide}
                  onDuplicateSlide={duplicateSlide}
                  onOpenContextMenu={handleOpenSlideContextMenu}
                  onSetSlideIndex={setSlideIndex}
                />
              </div>
              <div className="flex-shrink-0 border-t border-gray-700">
                 <h3 className="text-md font-semibold p-2 pb-1 text-gray-300">Layers</h3>
                 <div className="overflow-y-auto max-h-64 p-2 pt-1">
                    {activeSlide && (
                      <LayersPanel
                        slide={activeSlide}
                        selectedElementId={state.selectedElementId}
                        onDeleteElement={deleteElement}
                        onSelectElement={selectElement}
                        onSetElementIndex={setElementIndex}
                        onUpdateElement={updateElement}
                      />
                    )}
                 </div>
              </div>
            </aside>
        )}

        {/* Center Column */}
        <main className="flex-1 flex flex-col bg-gray-800 overflow-hidden">
          {activeSlide && (
            <>
              <Canvas
                slide={activeSlide}
                settings={state.settings}
                selectedElementId={state.selectedElementId}
                onAddElement={addElement}
                onSelectElement={selectElement}
                onUpdateElement={updateElement}
                onOpenContextMenu={handleOpenContextMenu}
              />
              <SlideNotesPanel
                notes={activeSlide.notes || ''}
                onNotesChange={(notes) => updateSlide(activeSlide.id, { notes })}
              />
            </>
          )}
        </main>

        {/* Right Column */}
        <PropertiesPanel
          slide={activeSlide}
          element={selectedElement}
          settings={state.settings}
          onUpdateSlide={updateSlide}
          onUpdateElement={updateElement}
          onDeleteElement={deleteElement}
          onUpdatePresentationSettings={updatePresentationSettings}
        />
      </div>
      
      {contextMenu && activeSlide && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          elementId={contextMenu.elementId}
          slideElements={activeSlide.elements}
          onClose={handleCloseContextMenu}
          onMoveElementOrder={moveElementOrder}
          clipboard={state.clipboard}
          onCopy={() => copyElement(contextMenu.elementId)}
          onPaste={pasteElement}
          onDuplicate={() => duplicateElement(contextMenu.elementId)}
          onDelete={() => deleteElement(contextMenu.elementId)}
        />
      )}
      
      {slideContextMenu && (
        <SlideContextMenu
          x={slideContextMenu.x}
          y={slideContextMenu.y}
          slideId={slideContextMenu.slideId}
          slides={state.slides}
          onClose={handleCloseSlideContextMenu}
          onDuplicate={duplicateSlide}
          onDelete={deleteSlide}
          onInsertSlide={insertSlide}
          onMoveSlideOrder={moveSlideOrder}
        />
      )}
    </div>
  );
}


import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Presentation, Slide, SlideElement, ElementType, TextElement, ShapeElement, ImageElement, PresentationSettings, ColorPalette } from '../types';

const initialSlide: Slide = {
  id: uuidv4(),
  elements: [],
  backgroundColor: { type: 'palette' as const, key: 'background', a: 1 },
  notes: '',
};

const defaultColorPalette: ColorPalette = {
  primary: '#8A63D2',
  primaryVariant: '#6e4fab',
  secondary: '#40C9C9',
  secondaryVariant: '#35a6a6',
  background: '#22262b',
  surface: '#2d333b',
  onPrimary: '#FFFFFF',
  onSecondary: '#000000',
  onBackground: '#E1E1E1',
  onSurface: '#E1E1E1',
};

const defaultSettings: PresentationSettings = {
  width: 1920,
  height: 1080,
  colorPalette: defaultColorPalette,
};

const initialPresentation: Presentation = {
  title: 'Untitled Presentation',
  settings: defaultSettings,
  slides: [initialSlide],
  activeSlideId: initialSlide.id,
  selectedElementId: null,
  clipboard: null,
};

export const usePresentationState = () => {
  const [history, setHistory] = useState<Presentation[]>([initialPresentation]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const state = history[historyIndex];

  const setState = useCallback((updater: (prevState: Presentation) => Presentation) => {
    setHistory(currentHistory => {
        const currentState = currentHistory[historyIndex];
        const newState = updater(currentState);

        // Don't add to history if state is identical. This helps with minor updates
        // that don't actually change the data.
        if (newState === currentState) {
            return currentHistory;
        }
        
        // When a new action is taken after an undo, clear the "redo" history.
        const newHistory = currentHistory.slice(0, historyIndex + 1);
        newHistory.push(newState);
        
        setHistoryIndex(newHistory.length - 1);
        return newHistory;
    });
  }, [historyIndex]);

  const undo = useCallback(() => {
    setHistoryIndex(i => Math.max(0, i - 1));
  }, []);

  const redo = useCallback(() => {
    setHistoryIndex(i => Math.min(history.length - 1, i + 1));
  }, [history.length]);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const updatePresentationTitle = useCallback((title: string) => {
    setState(s => ({ ...s, title }));
  }, [setState]);

  const updatePresentationSettings = useCallback((newSettings: Partial<PresentationSettings>) => {
    setState(s => ({
      ...s,
      settings: { 
        ...s.settings, 
        ...newSettings,
        colorPalette: {
          ...s.settings.colorPalette,
          ...(newSettings.colorPalette || {}),
        }
      }
    }));
  }, [setState]);

  const addSlide = useCallback(() => {
    const newSlide: Slide = {
      id: uuidv4(),
      elements: [],
      backgroundColor: { type: 'palette' as const, key: 'background', a: 1 },
      notes: '',
    };
    setState(s => ({
      ...s,
      slides: [...s.slides, newSlide],
      activeSlideId: newSlide.id,
      selectedElementId: null,
    }));
  }, [setState]);

  const selectSlide = useCallback((id: string) => {
    // Selecting items does not create a history entry
    setHistory(currentHistory => {
        const newHistory = [...currentHistory];
        newHistory[historyIndex] = { ...currentHistory[historyIndex], activeSlideId: id, selectedElementId: null };
        return newHistory;
    });
  }, [historyIndex]);

  const deleteSlide = useCallback((id: string) => {
    setState(s => {
      const remainingSlides = s.slides.filter(slide => slide.id !== id);
      if (remainingSlides.length === 0) {
        const newSlide: Slide = { id: uuidv4(), elements: [], notes: '', backgroundColor: { type: 'palette' as const, key: 'background', a: 1 } };
        return {
          ...s,
          slides: [newSlide],
          activeSlideId: newSlide.id,
          selectedElementId: null,
        };
      }
      const newActiveSlideId = s.activeSlideId === id ? remainingSlides[0].id : s.activeSlideId;
      return {
        ...s,
        slides: remainingSlides,
        activeSlideId: newActiveSlideId,
        selectedElementId: null,
      };
    });
  }, [setState]);

  const duplicateSlide = useCallback((slideId: string) => {
    setState(s => {
        const slideIndex = s.slides.findIndex(slide => slide.id === slideId);
        if (slideIndex === -1) return s;

        const slideToDuplicate = s.slides[slideIndex];

        // Deep copy and regenerate IDs
        const newSlide: Slide = JSON.parse(JSON.stringify(slideToDuplicate));
        newSlide.id = uuidv4();
        newSlide.elements = newSlide.elements.map(el => {
            el.id = uuidv4();
            return el;
        });

        const newSlides = [...s.slides];
        newSlides.splice(slideIndex + 1, 0, newSlide);

        return {
            ...s,
            slides: newSlides,
            activeSlideId: newSlide.id, // Make the new slide active
            selectedElementId: null,
        };
    });
  }, [setState]);

  const updateSlide = useCallback((id: string, newProps: Partial<Slide>) => {
    setState(s => ({
      ...s,
      slides: s.slides.map(slide => slide.id === id ? { ...slide, ...newProps } : slide),
    }));
  }, [setState]);

  const addElement = useCallback((type: ElementType) => {
    setState(s => {
        if (!s.activeSlideId) return s;
        const { width: slideWidth, height: slideHeight } = s.settings;

        let newElement: SlideElement;

        const elementDefaults = {
          [ElementType.TEXT]: { width: 400, height: 100, fontSize: 48 },
          [ElementType.IMAGE]: { width: 800, height: 600 },
          [ElementType.SHAPE]: { width: 400, height: 400 },
        };
        
        const defaults = elementDefaults[type];
        const elWidth = defaults.width;
        const elHeight = defaults.height;

        const baseProps = {
          id: uuidv4(),
          x: (slideWidth - elWidth) / 2,
          y: (slideHeight - elHeight) / 2,
          rotation: 0,
          borderRadius: 0,
          borderRadiusTopLeft: 0,
          borderRadiusTopRight: 0,
          borderRadiusBottomLeft: 0,
          borderRadiusBottomRight: 0,
          individualBorderRadius: false,
          opacity: 1,
          backdropBlur: 0,
          visible: true,
          borderWidth: 0,
          borderStyle: 'none' as const,
          borderColor: { type: 'solid' as const, r: 255, g: 255, b: 255, a: 1 },
          boxShadow: {
            offsetX: 0,
            offsetY: 0,
            blurRadius: 0,
            spreadRadius: 0,
            color: { type: 'solid' as const, r: 0, g: 0, b: 0, a: 0.5 },
            inset: false,
          },
        };

        if (type === ElementType.TEXT) {
          newElement = {
            ...baseProps,
            type: ElementType.TEXT,
            width: elWidth, height: elHeight,
            properties: {
              content: 'New Text',
              fontSize: (defaults as { fontSize: number }).fontSize,
              color: { type: 'palette' as const, key: 'onSurface', a: 1 },
              fontFamily: 'Roboto',
              backgroundColor: { type: 'solid' as const, r: 0, g: 0, b: 0, a: 0 },
              textStrokeWidth: 0,
              textStrokeColor: { type: 'palette' as const, key: 'onBackground', a: 1 },
              textTransform: 'none',
              textShadow: { offsetX: 0, offsetY: 0, blurRadius: 0, color: { type: 'solid' as const, r: 0, g: 0, b: 0, a: 0.5 } },
              textAlign: 'center',
              fontWeight: 400,
              fontStyle: 'normal',
              lineHeight: 1.2,
              underline: false,
              strikethrough: false,
            },
          };
        } else if (type === ElementType.IMAGE) {
          newElement = {
            ...baseProps,
            type: ElementType.IMAGE,
            width: elWidth, height: elHeight,
            properties: { src: `https://picsum.photos/${elWidth}/${elHeight}?random=${Math.random()}`, alt: 'Placeholder Image', objectFit: 'cover' },
          };
        } else { // SHAPE
          newElement = {
            ...baseProps,
            type: ElementType.SHAPE,
            width: elWidth, height: elHeight,
            properties: {
              fill: {
                type: 'solid' as const,
                color: { type: 'palette' as const, key: 'primary', a: 1 },
              }
            },
          };
        }
        
        return {
          ...s,
          slides: s.slides.map(slide =>
            slide.id === s.activeSlideId
              ? { ...slide, elements: [...slide.elements, newElement] }
              : slide
          ),
          selectedElementId: newElement.id,
        };
    });
  }, [setState]);

  const updateElement = useCallback((elementId: string, newProps: Partial<SlideElement>, options?: { recordHistory?: boolean }) => {
    const { recordHistory = true } = options || {};
    
    const updater = (s: Presentation): Presentation => ({
      ...s,
      slides: s.slides.map(slide =>
        slide.id === s.activeSlideId
          ? {
              ...slide,
              elements: slide.elements.map(el => {
                if (el.id !== elementId) return el;
                
                let combinedProps = { ...el, ...newProps };
                if (newProps.boxShadow && el.boxShadow) {
                    combinedProps.boxShadow = { ...el.boxShadow, ...newProps.boxShadow };
                }
                if (newProps.properties && el.properties) {
                  const newProperties = { ...el.properties, ...newProps.properties };
                  if ('textShadow' in newProperties && 'textShadow' in el.properties && typeof newProperties.textShadow === 'object' && newProperties.textShadow !== null) {
                      newProperties.textShadow = { ... (el as TextElement).properties.textShadow, ...newProperties.textShadow };
                  }
                  combinedProps.properties = newProperties;
                }
                
                switch (combinedProps.type) {
                  case ElementType.TEXT: return combinedProps as TextElement;
                  case ElementType.IMAGE: return combinedProps as ImageElement;
                  case ElementType.SHAPE: return combinedProps as ShapeElement;
                  default: return el;
                }
              }),
            }
          : slide
      ),
    });

    setHistory(currentHistory => {
        const currentState = currentHistory[historyIndex];
        const newState = updater(currentState);

        if (newState === currentState) {
            return currentHistory;
        }

        if (recordHistory) {
            const newHistory = currentHistory.slice(0, historyIndex + 1);
            newHistory.push(newState);
            setHistoryIndex(newHistory.length - 1);
            return newHistory;
        } else {
            const newHistory = [...currentHistory];
            newHistory[historyIndex] = newState;
            return newHistory;
        }
    });
  }, [historyIndex]);

  const selectElement = useCallback((id: string | null) => {
    // Selecting items does not create a history entry
    setHistory(currentHistory => {
        const newHistory = [...currentHistory];
        newHistory[historyIndex] = { ...currentHistory[historyIndex], selectedElementId: id };
        return newHistory;
    });
  }, [historyIndex]);

  const deleteElement = useCallback((elementId: string) => {
    setState(s => ({
      ...s,
      slides: s.slides.map(slide =>
        slide.id === s.activeSlideId
          ? { ...slide, elements: slide.elements.filter(el => el.id !== elementId) }
          : slide
      ),
      selectedElementId: s.selectedElementId === elementId ? null : s.selectedElementId,
    }));
  }, [setState]);

  const moveElementOrder = useCallback((elementId: string, direction: 'up' | 'down' | 'front' | 'back') => {
    setState(s => {
      if (!s.activeSlideId) return s;

      const slideIndex = s.slides.findIndex(slide => slide.id === s.activeSlideId);
      if (slideIndex === -1) return s;
      
      const slide = s.slides[slideIndex];
      const elements = [...slide.elements];
      const elementIndex = elements.findIndex(el => el.id === elementId);

      if (elementIndex === -1) return s;

      const element = elements[elementIndex];
      elements.splice(elementIndex, 1);

      switch (direction) {
        case 'up': elements.splice(Math.min(elementIndex + 1, elements.length), 0, element); break;
        case 'down': elements.splice(Math.max(elementIndex - 1, 0), 0, element); break;
        case 'front': elements.push(element); break;
        case 'back': elements.unshift(element); break;
      }
      
      const newSlides = [...s.slides];
      newSlides[slideIndex] = { ...slide, elements };

      return { ...s, slides: newSlides };
    });
  }, [setState]);

  const setElementIndex = useCallback((elementId: string, newIndex: number) => {
    setState(s => {
      if (!s.activeSlideId) return s;
      const slideIndex = s.slides.findIndex(slide => slide.id === s.activeSlideId);
      if (slideIndex === -1) return s;

      const slide = s.slides[slideIndex];
      const elements = [...slide.elements];
      const oldIndex = elements.findIndex(el => el.id === elementId);

      if (oldIndex === -1 || oldIndex === newIndex) return s;
      
      const [element] = elements.splice(oldIndex, 1);
      elements.splice(newIndex, 0, element);

      const newSlides = [...s.slides];
      newSlides[slideIndex] = { ...slide, elements };
      return { ...s, slides: newSlides };
    });
  }, [setState]);

  const copyElement = useCallback((elementId: string) => {
    // Clipboard does not create a history entry
    setHistory(currentHistory => {
        const s = currentHistory[historyIndex];
        const activeSlide = s.slides.find(slide => slide.id === s.activeSlideId);
        const elementToCopy = activeSlide?.elements.find(el => el.id === elementId);
        if (elementToCopy) {
            const copiedElement = JSON.parse(JSON.stringify(elementToCopy));
            const newHistory = [...currentHistory];
            newHistory[historyIndex] = { ...s, clipboard: [copiedElement] };
            return newHistory;
        }
        return currentHistory;
    });
  }, [historyIndex]);

  const pasteElement = useCallback(() => {
    setState(s => {
      if (!s.clipboard || s.clipboard.length === 0 || !s.activeSlideId) return s;
      const slideIndex = s.slides.findIndex(slide => slide.id === s.activeSlideId);
      if (slideIndex === -1) return s;

      const slide = s.slides[slideIndex];
      const newElements = s.clipboard.map(el => {
        const newEl = JSON.parse(JSON.stringify(el));
        newEl.id = uuidv4();
        newEl.x += 20;
        newEl.y += 20;
        return newEl;
      });

      const newSlides = [...s.slides];
      newSlides[slideIndex] = { ...slide, elements: [...slide.elements, ...newElements] };
      const newSelectedElementId = newElements[newElements.length - 1]?.id || s.selectedElementId;
      
      return { ...s, slides: newSlides, selectedElementId: newSelectedElementId };
    });
  }, [setState]);

  const duplicateElement = useCallback((elementId: string) => {
    setState(s => {
      if (!s.activeSlideId) return s;
      const slideIndex = s.slides.findIndex(slide => slide.id === s.activeSlideId);
      if (slideIndex === -1) return s;

      const slide = s.slides[slideIndex];
      const elementToDuplicate = slide.elements.find(el => el.id === elementId);
      if (!elementToDuplicate) return s;

      const duplicatedElement = JSON.parse(JSON.stringify(elementToDuplicate));
      duplicatedElement.id = uuidv4();
      duplicatedElement.x += 20;
      duplicatedElement.y += 20;

      const elementIndex = slide.elements.findIndex(el => el.id === elementId);
      const newElements = [...slide.elements];
      newElements.splice(elementIndex + 1, 0, duplicatedElement);
      
      const newSlides = [...s.slides];
      newSlides[slideIndex] = { ...slide, elements: newElements };

      return { ...s, slides: newSlides, selectedElementId: duplicatedElement.id };
    });
  }, [setState]);

  const insertSlide = useCallback((targetSlideId: string, position: 'before' | 'after') => {
    setState(s => {
      const targetIndex = s.slides.findIndex(slide => slide.id === targetSlideId);
      if (targetIndex === -1) return s;

      const newSlide: Slide = {
        id: uuidv4(),
        elements: [],
        backgroundColor: { type: 'palette' as const, key: 'background', a: 1 },
        notes: '',
      };

      const newSlides = [...s.slides];
      const insertIndex = position === 'before' ? targetIndex : targetIndex + 1;
      newSlides.splice(insertIndex, 0, newSlide);

      return { ...s, slides: newSlides, activeSlideId: newSlide.id, selectedElementId: null };
    });
  }, [setState]);

  const moveSlideOrder = useCallback((slideId: string, direction: 'up' | 'down') => {
    setState(s => {
      const slideIndex = s.slides.findIndex(slide => slide.id === slideId);
      if (slideIndex === -1) return s;

      const newIndex = direction === 'up' ? slideIndex - 1 : slideIndex + 1;
      if (newIndex < 0 || newIndex >= s.slides.length) return s;

      const newSlides = [...s.slides];
      const [movedSlide] = newSlides.splice(slideIndex, 1);
      newSlides.splice(newIndex, 0, movedSlide);

      return { ...s, slides: newSlides };
    });
  }, [setState]);

  const setSlideIndex = useCallback((slideId: string, newIndex: number) => {
    setState(s => {
      const oldIndex = s.slides.findIndex(slide => slide.id === slideId);
      if (oldIndex === -1 || oldIndex === newIndex) return s;

      const newSlides = [...s.slides];
      const [movedSlide] = newSlides.splice(oldIndex, 1);
      newSlides.splice(newIndex, 0, movedSlide);

      return { ...s, slides: newSlides };
    });
  }, [setState]);

  const loadState = useCallback((newState: Presentation) => {
    setHistory([newState]);
    setHistoryIndex(0);
  }, []);


  return {
    state,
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
    loadState,
    undo,
    redo,
    canUndo,
    canRedo,
  };
};

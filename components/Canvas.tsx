
import React, { useState, useLayoutEffect, useRef, useEffect } from 'react';
import { Rnd, DraggableEvent, DraggableData } from 'react-rnd';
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
  onUpdateElement: (id: string, props: Partial<SlideElement>, options?: { recordHistory?: boolean }) => void;
  onOpenContextMenu: (x: number, y: number, elementId: string) => void;
}

type ResizeDirection = 'tl' | 't' | 'tr' | 'l' | 'r' | 'bl' | 'b' | 'br';

const getRotatedCursor = (handleDirection: ResizeDirection, rotation: number): string => {
  const baseAngles: Record<ResizeDirection, number> = {
    t: 0,
    tr: 45,
    r: 90,
    br: 135,
    b: 180,
    bl: 225,
    l: 270,
    tl: 315,
  };

  const finalAngle = (baseAngles[handleDirection] + rotation + 360) % 360;

  const cursorMap = [
    'n-resize',    // 0
    'ne-resize',   // 1
    'e-resize',    // 2
    'se-resize',   // 3
    's-resize',    // 4
    'sw-resize',   // 5
    'w-resize',    // 6
    'nw-resize',   // 7
  ];

  // Shift angle by 22.5 degrees to align slices with 45-degree increments.
  // Then, determine the index for the cursor map.
  const adjustedAngle = (finalAngle + 22.5 + 360) % 360;
  const index = Math.floor(adjustedAngle / 45);
  
  return cursorMap[index];
};


const Canvas: React.FC<CanvasProps> = ({ slide, settings, selectedElementId, onAddElement, onSelectElement, onUpdateElement, onOpenContextMenu }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [guides, setGuides] = useState<{ vertical: number[]; horizontal: number[] }>({ vertical: [], horizontal: [] });
  
  const historyRecordedForAction = useRef(false);

  // FIX: Use a ref to hold the latest onUpdateElement callback to prevent stale closures in event listeners.
  const onUpdateElementRef = useRef(onUpdateElement);
  useEffect(() => {
    onUpdateElementRef.current = onUpdateElement;
  }, [onUpdateElement]);

  useLayoutEffect(() => {
    const calculateScale = () => {
      if (containerRef.current) {
        const { width: containerWidth, height: containerHeight } = containerRef.current.getBoundingClientRect();
        const scaleX = containerWidth / settings.width;
        const scaleY = containerHeight / settings.height;
        const newScale = Math.min(scaleX, scaleY);
        setScale(Math.max(0.01, newScale)); // Prevent scale from being 0
      }
    };

    calculateScale();
    const resizeObserver = new ResizeObserver(calculateScale);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    return () => {
      if (containerRef.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        resizeObserver.unobserve(containerRef.current);
      }
    };
  }, [settings.width, settings.height]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onSelectElement(null);
    }
  };

  const handleDrag = (d: DraggableData, element: SlideElement, recordHistory: boolean) => {
    const snapThreshold = 5 / (scale || 1); // Guard against scale being 0
    let newX = d.x;
    let newY = d.y;
    const activeGuides = { vertical: new Set<number>(), horizontal: new Set<number>() };

    const { width: elW, height: elH } = element;
    
    const elPoints = {
        left: d.x, right: d.x + elW, top: d.y, bottom: d.y + elH,
        hCenter: d.x + elW / 2, vCenter: d.y + elH / 2,
    };

    const snapTargets = [
        { hCenter: settings.width / 2 }, { vCenter: settings.height / 2 },
        ...slide.elements.filter(el => el.id !== element.id && el.visible).map(el => ({
            left: el.x, right: el.x + el.width, top: el.y, bottom: el.y + el.height,
            hCenter: el.x + el.width / 2, vCenter: el.y + el.height / 2,
        }))
    ];

    snapTargets.forEach(target => {
      (['left', 'right', 'hCenter'] as const).forEach(key => {
        if (target[key] !== undefined && Math.abs(elPoints[key] - target[key]!) < snapThreshold) {
          newX += target[key]! - elPoints[key];
          activeGuides.vertical.add(target[key]!);
        }
      });
      (['top', 'bottom', 'vCenter'] as const).forEach(key => {
        if (target[key] !== undefined && Math.abs(elPoints[key] - target[key]!) < snapThreshold) {
          newY += target[key]! - elPoints[key];
          activeGuides.horizontal.add(target[key]!);
        }
      });
    });

    setGuides({ vertical: Array.from(activeGuides.vertical), horizontal: Array.from(activeGuides.horizontal) });
    
    if (newX !== element.x || newY !== element.y) {
      onUpdateElementRef.current(element.id, { x: newX, y: newY }, { recordHistory });
    }
  };
  
  const handleResizeStart = (startEvent: React.MouseEvent<HTMLDivElement>, element: SlideElement, direction: ResizeDirection) => {
    startEvent.preventDefault();
    startEvent.stopPropagation();
    
    const { x, y, width, height, rotation } = element;
    const initialMouseX = startEvent.clientX;
    const initialMouseY = startEvent.clientY;
    
    const angle = rotation * Math.PI / 180;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    let recordHistory = true;

    const originalCursor = document.body.style.cursor;
    document.body.style.cursor = getRotatedCursor(direction, element.rotation);

    const handleMouseMove = (moveEvent: MouseEvent) => {
        const dx = (moveEvent.clientX - initialMouseX) / (scale || 1);
        const dy = (moveEvent.clientY - initialMouseY) / (scale || 1);

        const dx_rotated = dx * cos + dy * sin;
        const dy_rotated = -dx * sin + dy * cos;
        
        let newWidth = width, newHeight = height;
        let dx_pos = 0;
        let dy_pos = 0;

        if (direction.includes('r')) {
            newWidth = width + dx_rotated;
        } else if (direction.includes('l')) {
            newWidth = width - dx_rotated;
            dx_pos += dx_rotated * cos;
            dy_pos += dx_rotated * sin;
        }

        if (direction.includes('b')) {
            newHeight = height + dy_rotated;
        } else if (direction.includes('t')) {
            newHeight = height - dy_rotated;
            dx_pos += -dy_rotated * sin;
            dy_pos += dy_rotated * cos;
        }
        
        if (newWidth < 10 || newHeight < 10) return;
        
        const newX = x + dx_pos;
        const newY = y + dy_pos;

        onUpdateElementRef.current(element.id, { width: newWidth, height: newHeight, x: newX, y: newY }, { recordHistory });
        
        if (recordHistory) recordHistory = false;
    };

    const handleMouseUp = () => {
        document.body.style.cursor = originalCursor;
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp, { once: true });
};


  const handleRadiusDragStart = (startEvent: React.MouseEvent<HTMLDivElement>, element: SlideElement, corner: 'tl' | 'tr' | 'bl' | 'br') => {
    startEvent.preventDefault();
    startEvent.stopPropagation();

    const canvasWrapper = document.getElementById('canvas-container-wrapper');
    if (canvasWrapper) canvasWrapper.classList.add('is-dragging-radius');

    const maxRadius = Math.min(element.width, element.height) / 2;
    const initialMouseX = startEvent.clientX;
    const initialMouseY = startEvent.clientY;
    
    const getInitialRadiusForCorner = () => {
        if (!element.individualBorderRadius) return element.borderRadius;
        switch(corner) {
            case 'tl': return element.borderRadiusTopLeft; case 'tr': return element.borderRadiusTopRight;
            case 'bl': return element.borderRadiusBottomLeft; case 'br': return element.borderRadiusBottomRight;
        }
    }
    const initialRadius = getInitialRadiusForCorner();
    let recordHistory = true;

    const originalCursor = document.body.style.cursor;
    document.body.style.cursor = 'pointer';

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const dx = moveEvent.clientX - initialMouseX;
      const dy = moveEvent.clientY - initialMouseY;
      
      let change;
      switch (corner) {
        case 'tl': change = dx + dy; break; case 'tr': change = -dx + dy; break;
        case 'bl': change = dx - dy; break; case 'br': change = -dx - dy; break;
        default: change = 0;
      }

      const unscaledChange = (change / (scale || 1)) / 1.5;
      let newRadius = Math.max(0, Math.min(initialRadius + unscaledChange, maxRadius));
      const roundedNewRadius = Math.round(newRadius);

      if (element.individualBorderRadius) {
        const propMap = { tl: 'borderRadiusTopLeft', tr: 'borderRadiusTopRight', bl: 'borderRadiusBottomLeft', br: 'borderRadiusBottomRight' };
        onUpdateElementRef.current(element.id, { [propMap[corner]]: roundedNewRadius } as Partial<SlideElement>, { recordHistory });
      } else {
        onUpdateElementRef.current(element.id, { borderRadius: roundedNewRadius, borderRadiusTopLeft: roundedNewRadius, borderRadiusTopRight: roundedNewRadius, borderRadiusBottomLeft: roundedNewRadius, borderRadiusBottomRight: roundedNewRadius }, { recordHistory });
      }

      if (recordHistory) recordHistory = false;
    };

    const handleMouseUp = () => {
      document.body.style.cursor = originalCursor;
      if (canvasWrapper) canvasWrapper.classList.remove('is-dragging-radius');
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp, { once: true });
  };

  const handleRotationStart = (startEvent: React.MouseEvent<HTMLDivElement>, element: SlideElement) => {
    startEvent.preventDefault();
    startEvent.stopPropagation();

    const rndElement = startEvent.currentTarget.closest('.react-rnd');
    if (!rndElement) return;

    const rect = rndElement.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let recordHistory = true;

    const originalCursor = document.body.style.cursor;
    document.body.style.cursor = 'grabbing';

    const handleMouseMove = (moveEvent: MouseEvent) => {
        const angleRad = Math.atan2(moveEvent.clientY - centerY, moveEvent.clientX - centerX);
        let newRotation = (angleRad * (180 / Math.PI) + 90 + 360) % 360;

        if (moveEvent.shiftKey) newRotation = Math.round(newRotation / 15) * 15;

        onUpdateElementRef.current(element.id, { rotation: Math.round(newRotation) }, { recordHistory });

        if (recordHistory) recordHistory = false;
    };

    const handleMouseUp = () => {
        document.body.style.cursor = originalCursor;
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp, { once: true });
  };
  
  const resizeHandles: ResizeDirection[] = ['tl', 't', 'tr', 'l', 'r', 'bl', 'b', 'br'];

  const canvasStyle: React.CSSProperties = {
    width: settings.width, height: settings.height,
    backgroundColor: resolveColor(slide.backgroundColor, settings.colorPalette),
  };

  if (slide.backgroundMedia?.src) {
    canvasStyle.backgroundImage = `url('${slide.backgroundMedia.src}')`;
    const fit = slide.backgroundMedia.fit;
    canvasStyle.backgroundSize = fit === 'fill' ? '100% 100%' : (fit === 'none' ? 'auto' : fit);
    canvasStyle.backgroundPosition = 'center';
    canvasStyle.backgroundRepeat = 'no-repeat';
  }

  return (
    <div className="flex-1 flex flex-col p-4 overflow-hidden">
      <Toolbar onAddElement={onAddElement} />
      <div ref={containerRef} className="flex-1 flex items-center justify-center overflow-hidden">
        <div 
          id="canvas-container-wrapper" 
          className="relative"
          style={{ transform: `scale(${scale})`, transformOrigin: 'center' }}
        >
          <div
            id="canvas-container"
            className="relative shadow-2xl bg-black"
            style={canvasStyle}
            onClick={handleCanvasClick}
          >
            {guides.vertical.map((v, i) => <div key={`vg-${i}`} className="alignment-guide vertical" style={{ left: `${v}px` }} />)}
            {guides.horizontal.map((h, i) => <div key={`hg-${i}`} className="alignment-guide horizontal" style={{ top: `${h}px` }} />)}

            {slide.elements.map((element) => {
               const getHandlePosition = (cornerRadius: number) => {
                const handleSize = 20, handleCenterOffset = handleSize / 2, minHandleOffset = 5;
                let targetCenter = Math.max(minHandleOffset, cornerRadius);
                return `${Math.max(0, targetCenter - handleCenterOffset)}px`;
              };

              const handlePositions = {
                tl: getHandlePosition(element.individualBorderRadius ? element.borderRadiusTopLeft : element.borderRadius),
                tr: getHandlePosition(element.individualBorderRadius ? element.borderRadiusTopRight : element.borderRadius),
                bl: getHandlePosition(element.individualBorderRadius ? element.borderRadiusBottomLeft : element.borderRadius),
                br: getHandlePosition(element.individualBorderRadius ? element.borderRadiusBottomRight : element.borderRadius),
              };
              
              const isSelected = selectedElementId === element.id;

              return element.visible && (
                <Rnd
                  key={element.id}
                  size={{ width: element.width, height: element.height }}
                  position={{ x: element.x, y: element.y }}
                  onDragStart={() => { onSelectElement(element.id); historyRecordedForAction.current = false; }}
                  onDrag={(e, d) => { handleDrag(d, element, !historyRecordedForAction.current); historyRecordedForAction.current = true; }}
                  onDragStop={() => setGuides({ vertical: [], horizontal: [] })}
                  enableResizing={{ top: false, right: false, bottom: false, left: false, topRight: false, bottomRight: false, bottomLeft: false, topLeft: false }}
                  disableDragging={ element.type === ElementType.TEXT && isSelected }
                  className={`absolute z-10 react-rnd`}
                  onClick={(e) => { e.stopPropagation(); onSelectElement(element.id); }}
                  onDoubleClick={(e) => { e.stopPropagation(); onSelectElement(element.id); }}
                  onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); onSelectElement(element.id); onOpenContextMenu(e.clientX, e.clientY, element.id); }}
                  bounds="parent"
                  scale={scale}
                >
                  <div 
                    className={`group w-full h-full relative ${isSelected ? 'border-2 border-purple-500 is-selected' : 'border-2 border-transparent hover:border-purple-500 hover:border-dashed'}`}
                    style={{ transform: `rotate(${element.rotation}deg)` }}
                  >
                    <ElementRenderer element={element} palette={settings.colorPalette} isSelected={isSelected} onUpdateElement={onUpdateElementRef.current}/>
                    {isSelected && (
                      <>
                          <div className="rotation-handle" onMouseDown={(e) => handleRotationStart(e, element)} title="Rotate Element (Hold Shift to snap)"/>
                          {resizeHandles.map(dir => (
                            <div key={dir} className={`resize-handle resize-handle-${dir}`} style={{ cursor: getRotatedCursor(dir, element.rotation) }} onMouseDown={e => handleResizeStart(e, element, dir)} />
                          ))}
                          {element.width >= 40 && element.height >= 40 && (
                            <>
                              <div onMouseDown={(e) => handleRadiusDragStart(e, element, 'tl')} className="radius-handle" style={{ top: handlePositions.tl, left: handlePositions.tl }} title="Adjust Border Radius" />
                              <div onMouseDown={(e) => handleRadiusDragStart(e, element, 'tr')} className="radius-handle" style={{ top: handlePositions.tr, right: handlePositions.tr }} title="Adjust Border Radius" />
                              <div onMouseDown={(e) => handleRadiusDragStart(e, element, 'bl')} className="radius-handle" style={{ bottom: handlePositions.bl, left: handlePositions.bl }} title="Adjust Border Radius" />
                              <div onMouseDown={(e) => handleRadiusDragStart(e, element, 'br')} className="radius-handle" style={{ bottom: handlePositions.br, right: handlePositions.br }} title="Adjust Border Radius" />
                            </>
                          )}
                      </>
                    )}
                  </div>
                </Rnd>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Canvas;

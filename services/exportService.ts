import JSZip from 'jszip';
import { Presentation, Slide, SlideElement, ElementType, TextElement, ShapeElement, ImageElement, ColorPalette, PresentationSettings } from '../types';
import { resolveColor } from './colorResolver';
import { applyOpacityToColor } from './colorUtils';

// Generates a short, random hexadecimal ID, similar to the format in the .show file example.
const generateFreeShowId = () => Math.random().toString(16).slice(2, 13);

/**
 * Creates a "resolved" version of an element where all ColorReferences
 * have been converted to final CSS color strings.
 */
const resolveElementColors = (element: SlideElement, palette: ColorPalette): any => {
  const resolvedElement = JSON.parse(JSON.stringify(element));

  resolvedElement.borderColor = resolveColor(element.borderColor, palette);
  if (resolvedElement.boxShadow) {
    resolvedElement.boxShadow.color = resolveColor(element.boxShadow.color, palette);
  }

  switch (resolvedElement.type) {
    case ElementType.TEXT: {
      const props = resolvedElement.properties;
      props.color = resolveColor(props.color, palette);
      props.backgroundColor = resolveColor(props.backgroundColor, palette);
      props.textStrokeColor = resolveColor(props.textStrokeColor, palette);
      if (props.textShadow) {
        props.textShadow.color = resolveColor(props.textShadow.color, palette);
      }
      break;
    }
    case ElementType.SHAPE: {
      const fill = resolvedElement.properties.fill;
      if (fill.type === 'solid') {
        fill.color = resolveColor(fill.color, palette);
      } else if (fill.type === 'gradient') {
        fill.stops = fill.stops.map((stop: any) => ({
          ...stop,
          color: resolveColor(stop.color, palette),
        }));
      }
      break;
    }
  }
  return resolvedElement;
};

/**
 * Builds the main CSS style string for a FreeShow item from an element's properties.
 */
const buildItemStyle = (element: SlideElement, resolvedElement: any, skipImageStyles = false): string => {
  const styles: string[] = [];
  styles.push(`top:${Math.round(element.y)}px`);
  styles.push(`left:${Math.round(element.x)}px`);
  styles.push(`height:${Math.round(element.height)}px`);
  styles.push(`width:${Math.round(element.width)}px`);
  
  if (element.borderWidth > 0 && element.borderStyle !== 'none') {
    styles.push(`border-width:${Math.round(element.borderWidth)}px`);
    styles.push(`border-style:${element.borderStyle}`);
    styles.push(`border-color:${resolvedElement.borderColor}`);
  } else {
    styles.push(`border-width:0px`);
    styles.push(`border-style:solid`);
  }

  if (element.borderRadius > 0) {
    styles.push(`border-radius:${Math.round(element.borderRadius)}px`);
  }
  if (element.rotation !== 0) {
    styles.push(`transform:rotate(${element.rotation}deg)`);
  }
  if (element.backdropBlur > 0) {
    styles.push(`backdrop-filter:blur(${Math.round(element.backdropBlur)}px)`);
  }

  const shadow = element.boxShadow;
  if (shadow && (shadow.offsetX !== 0 || shadow.offsetY !== 0 || shadow.blurRadius !== 0 || shadow.spreadRadius !== 0)) {
    const resolvedShadow = resolvedElement.boxShadow;
    const inset = resolvedShadow.inset ? 'inset ' : '';
    styles.push(`box-shadow:${inset}${Math.round(resolvedShadow.offsetX)}px ${Math.round(resolvedShadow.offsetY)}px ${Math.round(resolvedShadow.blurRadius)}px ${Math.round(resolvedShadow.spreadRadius)}px ${resolvedShadow.color}`);
  }

  switch (element.type) {
    case ElementType.TEXT:
      let bgColor = resolvedElement.properties.backgroundColor;
      if (bgColor && bgColor !== 'transparent' && !bgColor.endsWith('0)')) {
        if (element.backdropBlur > 0) {
          bgColor = applyOpacityToColor(bgColor, element.opacity);
        }
        styles.push(`background-color:${bgColor}`);
      }
      break;
    case ElementType.SHAPE:
      const fill = resolvedElement.properties.fill;
      if (fill.type === 'solid') {
        let shapeBgColor = fill.color;
        if (element.backdropBlur > 0) {
          shapeBgColor = applyOpacityToColor(shapeBgColor, element.opacity);
        }
        styles.push(`background-color:${shapeBgColor}`);
      } else { // gradient
        const sortedStops = [...fill.stops].sort((a,b) => a.position - b.position);
        const stops = sortedStops.map((s: any) => {
          let stopColor = s.color;
          if (element.backdropBlur > 0) {
            stopColor = applyOpacityToColor(stopColor, element.opacity);
          }
          return `${stopColor} ${s.position}%`;
        }).join(', ');
        styles.push(`background-image:linear-gradient(${fill.angle}deg, ${stops})`);
      }
      break;
    case ElementType.IMAGE:
      if (skipImageStyles) break;
      const imgProps = resolvedElement.properties;
      styles.push(`background-image:url('${imgProps.src}')`);
      styles.push(`background-repeat:no-repeat`);
      styles.push(`background-position:center`);
      let backgroundSize = 'cover';
      if (imgProps.objectFit === 'contain') backgroundSize = 'contain';
      if (imgProps.objectFit === 'fill') backgroundSize = '100% 100%';
      if (imgProps.objectFit === 'none') backgroundSize = 'auto';
      styles.push(`background-size:${backgroundSize}`);
      break;
  }

  return styles.join(';') + ';';
};

/**
 * Builds the inline text style string for a text element's content.
 */
const buildTextStyle = (element: TextElement, resolvedElement: any): string => {
  const styles: string[] = [];
  const props = element.properties;
  const resolvedProps = resolvedElement.properties;

  styles.push(`font-size:${Math.round(props.fontSize)}px`);
  styles.push(`font-family:'${props.fontFamily}'`);
  styles.push(`color:${resolvedProps.color}`);
  styles.push(`font-weight:${props.fontWeight}`);
  styles.push(`line-height:${props.lineHeight}`);
  
  if (props.fontStyle !== 'normal') {
    styles.push(`font-style:${props.fontStyle}`);
  }

  const decorations = [];
  if (props.underline) decorations.push('underline');
  if (props.strikethrough) decorations.push('line-through');
  if (decorations.length > 0) {
    styles.push(`text-decoration:${decorations.join(' ')}`);
  }

  if (props.textTransform && props.textTransform !== 'none') {
    styles.push(`text-transform:${props.textTransform}`);
  }

  if (props.textStrokeWidth > 0) {
    styles.push(`-webkit-text-stroke-width:${props.textStrokeWidth.toFixed(2)}px`);
    styles.push(`-webkit-text-stroke-color:${resolvedProps.textStrokeColor}`);
  }

  const shadow = props.textShadow;
  if (shadow && (shadow.offsetX !== 0 || shadow.offsetY !== 0 || shadow.blurRadius !== 0)) {
    const resolvedShadowColor = resolvedProps.textShadow.color;
    styles.push(`text-shadow:${Math.round(shadow.offsetX)}px ${Math.round(shadow.offsetY)}px ${Math.round(shadow.blurRadius)}px ${resolvedShadowColor}`);
  }

  return styles.join(';') + ';';
};

/**
 * Maps a single SlideElement from our editor's format to the FreeShow item format.
 */
const mapElementToFreeShowItem = (
    element: SlideElement, 
    palette: ColorPalette, 
    settings: PresentationSettings,
    options: { format: 'show' | 'project', inlineMediaIdMap?: Map<string, string> }
): object => {
  const { format, inlineMediaIdMap } = options;

  const resolvedElement = resolveElementColors(element, palette);

  const targetWidth = 1920;
  const targetHeight = 1080;
  const scaleX = targetWidth / settings.width;
  const scaleY = targetHeight / settings.height;

  const scaledElement = JSON.parse(JSON.stringify(element));
  
  scaledElement.x = element.x * scaleX;
  scaledElement.y = element.y * scaleY;
  scaledElement.width = element.width * scaleX;
  scaledElement.height = element.height * scaleY;
  
  const avgScale = Math.sqrt(scaleX * scaleY);
  scaledElement.borderRadius = element.borderRadius * avgScale;
  scaledElement.backdropBlur = element.backdropBlur * avgScale;
  scaledElement.borderWidth = element.borderWidth * avgScale;
  
  if (scaledElement.boxShadow) {
    scaledElement.boxShadow.offsetX *= scaleX;
    scaledElement.boxShadow.offsetY *= scaleY;
    scaledElement.boxShadow.blurRadius *= avgScale;
    scaledElement.boxShadow.spreadRadius *= avgScale;
  }
  
  if (scaledElement.type === ElementType.TEXT) {
    const textProps = scaledElement.properties as TextElement['properties'];
    const originalTextProps = element.properties as TextElement['properties'];
    textProps.fontSize = originalTextProps.fontSize * scaleY;
    textProps.textStrokeWidth = originalTextProps.textStrokeWidth * avgScale;
    textProps.textShadow.offsetX = originalTextProps.textShadow.offsetX * scaleX;
    textProps.textShadow.offsetY = originalTextProps.textShadow.offsetY * scaleY;
    textProps.textShadow.blurRadius = originalTextProps.textShadow.blurRadius * avgScale;
  }
  
  if (element.type === ElementType.IMAGE && format === 'project' && inlineMediaIdMap) {
    const imgElement = element as ImageElement;
    const styleString = buildItemStyle(scaledElement, resolvedElement, true); // skip image styles
    const filename = inlineMediaIdMap.get(imgElement.properties.src);
    
    if (!filename) {
        const fallbackStyle = buildItemStyle(scaledElement, resolvedElement, false);
        return { type: "text", style: fallbackStyle, lines: [{ align: "", text: [{ value: "", style: "" }] }] };
    }

    return {
        style: styleString,
        type: 'media',
        src: filename,
        fit: imgElement.properties.objectFit,
        flipped: false,
        flippedY: false,
    };
  }

  const item: any = {
    type: "text",
    style: buildItemStyle(scaledElement, resolvedElement),
  };

  if (element.type === ElementType.TEXT) {
    item.align = "align-items:center;";
    item.lines = [{
      align: element.properties.textAlign,
      text: [{
        value: element.properties.content,
        style: buildTextStyle(scaledElement as TextElement, resolvedElement)
      }]
    }];
  } else {
    // This case handles SHAPE elements and IMAGE elements for .show format
    item.lines = [{
      align: "",
      text: [{ value: "", style: "" }]
    }];
  }

  return item;
};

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

export const exportProject = async (presentation: Presentation, format: 'show' | 'project') => {
  const now = Date.now();
  const layoutId = generateFreeShowId();
  const slideIdMap = new Map<string, string>();
  presentation.slides.forEach(slide => slideIdMap.set(slide.id, generateFreeShowId()));

  const mediaSrcMap = new Map<string, string>(); // Maps src URL to a unique media ID
  const media: Record<string, any> = {};

  if (format === 'project') {
    const zip = new JSZip();
    const mediaPromises: Promise<void>[] = [];
    const fileList: string[] = [];
    const inlineMediaIdMap = new Map<string, string>(); // src -> filename

    const allSrcs = new Set<string>();
    presentation.slides.forEach(slide => {
      if (slide.backgroundMedia?.src) allSrcs.add(slide.backgroundMedia.src);
      slide.elements.forEach(el => {
        if (el.type === ElementType.IMAGE) allSrcs.add((el as ImageElement).properties.src);
      });
    });

    allSrcs.forEach(src => {
        if (!mediaSrcMap.has(src)) {
            const mediaId = generateFreeShowId();
            mediaSrcMap.set(src, mediaId);

            let extension = 'png';
            if (src.startsWith('data:image/')) {
                const mimeMatch = src.match(/^data:(image\/[a-z]+);base64,/);
                if (mimeMatch) extension = mimeMatch[1].split('/')[1];
            } else {
                const urlMatch = src.match(/\.([a-z0-9]+)(?:[?#]|$)/i);
                if (urlMatch) extension = urlMatch[1].toLowerCase();
            }
            const filename = `${mediaId}.${extension}`;
            
            inlineMediaIdMap.set(src, filename);
            fileList.push(filename);

            // Populate top-level media object for background media
            const isBackground = presentation.slides.some(s => s.backgroundMedia?.src === src);
            if (isBackground) {
                media[mediaId] = { path: filename, name: `background-${mediaId}` };
            }

            mediaPromises.push(
              (async () => {
                try {
                  const response = await fetch(src);
                  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                  const blob = await response.blob();
                  zip.file(filename, blob);
                } catch (error) {
                  console.error(`Could not process image from ${src}:`, error);
                  const index = fileList.indexOf(filename);
                  if (index > -1) fileList.splice(index, 1);
                  delete media[mediaId];
                  inlineMediaIdMap.delete(src);
                  mediaSrcMap.delete(src);
                }
              })()
            );
        }
    });
    
    await Promise.all(mediaPromises);

     const freeShowSlidesArray = presentation.slides.map(slide => {
        const newSlideId = slideIdMap.get(slide.id)!;
        const slideData = {
        group: ".", color: "", settings: {}, notes: slide.notes || "",
        items: slide.elements.filter(el => el.visible).map(el => {
            return mapElementToFreeShowItem(el, presentation.settings.colorPalette, presentation.settings, { format: 'project', inlineMediaIdMap });
        }),
        globalGroup: "none", children: [],
        };
        return [newSlideId, slideData];
    });
    
    const freeShowSlidesObject = Object.fromEntries(freeShowSlidesArray);

    const showId = generateFreeShowId();
    const showObject = {
        name: presentation.title,
        private: false,
        category: "presentation",
        settings: { activeLayout: layoutId, template: null },
        timestamps: { created: now, modified: now, used: now },
        quickAccess: {},
        meta: {},
        slides: freeShowSlidesObject,
        layouts: { 
            [layoutId]: { 
                name: "Default", 
                notes: "", 
                slides: presentation.slides.map(slide => {
                    const slideExport: {id: string, background?: string} = { id: slideIdMap.get(slide.id)! };
                    if (slide.backgroundMedia?.src && mediaSrcMap.has(slide.backgroundMedia.src)) {
                        slideExport.background = mediaSrcMap.get(slide.backgroundMedia.src);
                    }
                    return slideExport;
                }) 
            } 
        },
    };
    
    const unixTimestamp = Math.round(now / 1000);
    const projectData = {
        project: {
            name: presentation.title,
            created: unixTimestamp,
            modified: unixTimestamp,
            parent: "/",
            shows: [{ id: showId }],
        },
        shows: {
            [showId]: showObject
        },
        media: media,
        overlays: {},
        files: fileList,
    };
    
    const fileName = `${presentation.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'presentation'}.project`;
    zip.file('data.json', JSON.stringify(projectData, null, 2));
    const blob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(blob, fileName);
    
  } else { // .show format
    presentation.slides.forEach(slide => {
      // Process inline images
      slide.elements.forEach(element => {
        if (element.type === ElementType.IMAGE) {
          const imgElement = element as ImageElement;
          const src = imgElement.properties.src;
          if (src && !mediaSrcMap.has(src)) {
            const mediaId = generateFreeShowId();
            mediaSrcMap.set(src, mediaId);
            media[mediaId] = { type: 'image', name: imgElement.properties.alt || 'Imported Image', path: src, settings: {}, timestamps: { created: now, modified: now, used: now }, meta: {} };
          }
        }
      });
      // Process background media
      if (slide.backgroundMedia?.src) {
        const src = slide.backgroundMedia.src;
        if (src && !mediaSrcMap.has(src)) {
          const mediaId = generateFreeShowId();
          mediaSrcMap.set(src, mediaId);
          media[mediaId] = { type: 'image', name: 'Background Image', path: src, settings: {}, timestamps: { created: now, modified: now, used: now }, meta: {} };
        }
      }
    });

    const freeShowSlidesArray = presentation.slides.map(slide => {
        const newSlideId = slideIdMap.get(slide.id)!;
        const slideData = {
            group: ".", color: "", settings: {}, notes: slide.notes || "",
            items: slide.elements.filter(el => el.visible).map(el => mapElementToFreeShowItem(el, presentation.settings.colorPalette, presentation.settings, { format: 'show' })),
            globalGroup: "none", children: [],
        };
        return [newSlideId, slideData];
    });

    const freeShowSlidesObject = Object.fromEntries(freeShowSlidesArray);

    const projectData = {
        name: presentation.title, private: false, category: "presentation",
        settings: { activeLayout: layoutId, template: null },
        timestamps: { created: now, modified: now, used: now },
        quickAccess: {}, meta: {},
        slides: freeShowSlidesObject,
        layouts: { 
            [layoutId]: { 
                name: "Default", 
                notes: "", 
                slides: presentation.slides.map(slide => {
                    const slideExport: {id: string, background?: string} = { id: slideIdMap.get(slide.id)! };
                    if (slide.backgroundMedia?.src && mediaSrcMap.has(slide.backgroundMedia.src)) {
                        slideExport.background = mediaSrcMap.get(slide.backgroundMedia.src);
                    }
                    return slideExport;
                })
            } 
        },
        media: media,
    };

    const fileName = `${presentation.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'presentation'}.show`;
    const topLevelId = generateFreeShowId();
    const finalExportObject = [topLevelId, projectData];
    const jsonString = JSON.stringify(finalExportObject, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    downloadBlob(blob, fileName);
  }
};

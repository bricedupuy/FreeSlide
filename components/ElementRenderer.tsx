import React from 'react';
import { SlideElement, ElementType, TextElement, ImageElement, ShapeElement, TextShadow, ColorPalette, BoxShadow } from '../types';
import { applyOpacityToColor } from '../services/colorUtils';
import { resolveColor } from '../services/colorResolver';

interface ElementRendererProps {
  element: SlideElement;
  palette: ColorPalette;
  isSelected?: boolean;
  onUpdateElement?: (id: string, props: Partial<SlideElement>) => void;
}

const formatTextShadow = (shadow: TextShadow, palette: ColorPalette): string => {
  if (!shadow || (shadow.offsetX === 0 && shadow.offsetY === 0 && shadow.blurRadius === 0)) {
    return 'none';
  }
  const resolvedColor = resolveColor(shadow.color, palette);
  return `${shadow.offsetX}px ${shadow.offsetY}px ${shadow.blurRadius}px ${resolvedColor}`;
};

const formatBoxShadow = (shadow: BoxShadow, palette: ColorPalette): string => {
  if (!shadow || (shadow.offsetX === 0 && shadow.offsetY === 0 && shadow.blurRadius === 0 && shadow.spreadRadius === 0)) {
    return 'none';
  }
  const resolvedColor = resolveColor(shadow.color, palette);
  const inset = shadow.inset ? 'inset ' : '';
  return `${inset}${shadow.offsetX}px ${shadow.offsetY}px ${shadow.blurRadius}px ${shadow.spreadRadius}px ${resolvedColor}`;
};


const ElementRenderer: React.FC<ElementRendererProps> = ({ element, palette, isSelected = false, onUpdateElement }) => {
  if (!element.visible) {
    return null;
  }
  
  const baseStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    borderWidth: `${element.borderWidth}px`,
    borderStyle: element.borderStyle,
    borderColor: resolveColor(element.borderColor, palette),
    backdropFilter: element.backdropBlur > 0 ? `blur(${element.backdropBlur}px)` : 'none',
    WebkitBackdropFilter: element.backdropBlur > 0 ? `blur(${element.backdropBlur}px)` : 'none', // For Safari
    boxShadow: formatBoxShadow(element.boxShadow, palette),
    overflow: 'hidden',
    boxSizing: 'border-box',
  };
  
  if (element.individualBorderRadius) {
    baseStyle.borderTopLeftRadius = `${element.borderRadiusTopLeft}px`;
    baseStyle.borderTopRightRadius = `${element.borderRadiusTopRight}px`;
    baseStyle.borderBottomLeftRadius = `${element.borderRadiusBottomLeft}px`;
    baseStyle.borderBottomRightRadius = `${element.borderRadiusBottomRight}px`;
  } else {
    baseStyle.borderRadius = `${element.borderRadius}px`;
  }

  switch (element.type) {
    case ElementType.TEXT: {
      const textElement = element as TextElement;

      const handleTextChange = (e: React.FocusEvent<HTMLDivElement>) => {
        if (onUpdateElement) {
          const newContent = e.currentTarget.innerText;
          if (newContent !== textElement.properties.content) {
            onUpdateElement(element.id, {
              properties: { ...textElement.properties, content: newContent },
            });
          }
        }
      };
      
      const decorations = [];
      if (textElement.properties.underline) decorations.push('underline');
      if (textElement.properties.strikethrough) decorations.push('line-through');
      const textDecoration = decorations.length > 0 ? decorations.join(' ') : 'none';

      const style: React.CSSProperties = {
        ...baseStyle,
        padding: '10px',
        opacity: element.opacity,
        fontSize: `${textElement.properties.fontSize}px`,
        color: resolveColor(textElement.properties.color, palette),
        fontFamily: textElement.properties.fontFamily,
        backgroundColor: resolveColor(textElement.properties.backgroundColor, palette),
        textTransform: textElement.properties.textTransform,
        textShadow: formatTextShadow(textElement.properties.textShadow, palette),
        WebkitTextStroke: `${textElement.properties.textStrokeWidth}px ${resolveColor(textElement.properties.textStrokeColor, palette)}`,
        
        // New styles
        textAlign: textElement.properties.textAlign,
        fontWeight: textElement.properties.fontWeight,
        fontStyle: textElement.properties.fontStyle,
        textDecoration: textDecoration,
        lineHeight: textElement.properties.lineHeight,

        // Flex properties for alignment
        display: 'flex',
        alignItems: 'center', // Vertical alignment
        justifyContent: { // Horizontal alignment of the text content block
          left: 'flex-start',
          center: 'center',
          right: 'flex-end',
          justify: 'center' // Not a direct mapping, but `textAlign` will handle it.
        }[textElement.properties.textAlign],
        
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        outline: isSelected ? 'none' : undefined, // Remove focus outline since Rnd provides one
      };

      return (
        <div 
          style={style}
          contentEditable={isSelected}
          onBlur={handleTextChange}
          suppressContentEditableWarning={true}
        >
          {textElement.properties.content}
        </div>
      );
    }
    case ElementType.IMAGE: {
      const imageElement = element as ImageElement;
      const style: React.CSSProperties = {
        ...baseStyle,
        opacity: element.opacity,
        objectFit: imageElement.properties.objectFit,
      };
      return (
        <img
          src={imageElement.properties.src}
          alt={imageElement.properties.alt}
          style={style}
          draggable={false}
        />
      );
    }
    case ElementType.SHAPE: {
      const shapeElement = element as ShapeElement;
      const { fill } = shapeElement.properties;
      const backgroundProperties: React.CSSProperties = {};

      if (fill.type === 'solid') {
        const resolvedColor = resolveColor(fill.color, palette);
        backgroundProperties.backgroundColor = applyOpacityToColor(resolvedColor, element.opacity);
      } else {
        const sortedStops = [...fill.stops].sort((a, b) => a.position - b.position);
        const colorStops = sortedStops
          .map(stop => `${applyOpacityToColor(resolveColor(stop.color, palette), element.opacity)} ${stop.position}%`)
          .join(', ');
        backgroundProperties.backgroundImage = `linear-gradient(${fill.angle}deg, ${colorStops})`;
      }

      const style: React.CSSProperties = {
        ...baseStyle,
        ...backgroundProperties,
      };

      return (
        <div
          style={style}
        />
      );
    }
    default:
      return null;
  }
};

export default ElementRenderer;
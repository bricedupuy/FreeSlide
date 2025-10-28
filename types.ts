export enum ElementType {
  TEXT = 'text',
  IMAGE = 'image',
  SHAPE = 'shape',
}

export interface SolidColor {
  type: 'solid';
  r: number;
  g: number;
  b: number;
  a: number; // 0-1
}

export interface PaletteColor {
  type: 'palette';
  key: keyof ColorPalette;
  a: number; // 0-1
}

export type ColorReference = SolidColor | PaletteColor;


export interface BoxShadow {
  offsetX: number;
  offsetY: number;
  blurRadius: number;
  spreadRadius: number;
  color: ColorReference;
  inset: boolean;
}

interface BaseElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  borderRadius: number;
  borderRadiusTopLeft: number;
  borderRadiusTopRight: number;
  borderRadiusBottomLeft: number;
  borderRadiusBottomRight: number;
  individualBorderRadius: boolean;
  opacity: number;
  backdropBlur: number;
  visible: boolean;
  borderWidth: number;
  borderStyle: 'none' | 'solid' | 'dashed' | 'dotted';
  borderColor: ColorReference;
  boxShadow: BoxShadow;
}

export type TextTransform = 'none' | 'uppercase' | 'lowercase' | 'capitalize';

export interface TextShadow {
  offsetX: number;
  offsetY: number;
  blurRadius: number;
  color: ColorReference;
}

export interface TextElement extends BaseElement {
  type: ElementType.TEXT;
  properties: {
    content: string;
    fontSize: number;
    color: ColorReference;
    fontFamily: string;
    backgroundColor: ColorReference;
    textStrokeWidth: number;
    textStrokeColor: ColorReference;
    textTransform: TextTransform;
    textShadow: TextShadow;
    textAlign: 'left' | 'center' | 'right' | 'justify';
    fontWeight: number; // 400 for normal, 700 for bold
    fontStyle: 'normal' | 'italic';
    lineHeight: number; // e.g. 1.5
    underline: boolean;
    strikethrough: boolean;
  };
}

export type ImageObjectFit = 'cover' | 'contain' | 'fill' | 'none';

export interface ImageElement extends BaseElement {
  type: ElementType.IMAGE;
  properties: {
    src: string;
    alt: string;
    objectFit: ImageObjectFit;
  };
}

// New types for shape fills
export interface ColorStop {
  id: string;
  color: ColorReference;
  position: number; // 0-100
}

export interface SolidFill {
  type: 'solid';
  color: ColorReference;
}

export interface GradientFill {
  type: 'gradient';
  angle: number;
  stops: ColorStop[];
}

export type Fill = SolidFill | GradientFill;

export interface ShapeElement extends BaseElement {
  type: ElementType.SHAPE;
  properties: {
    fill: Fill;
  };
}


export type SlideElement = TextElement | ImageElement | ShapeElement;

export interface Slide {
  id: string;
  elements: SlideElement[];
  backgroundColor: ColorReference;
  backgroundMedia?: {
    src: string;
    fit: ImageObjectFit;
  };
  notes: string;
}

export interface ColorPalette {
  primary: string;
  primaryVariant: string;
  secondary: string;
  secondaryVariant: string;
  background: string;
  surface: string;
  onPrimary: string;
  onSecondary: string;
  onBackground: string;
  onSurface: string;
}

export interface PresentationSettings {
  width: number;
  height: number;
  colorPalette: ColorPalette;
}

export interface Presentation {
  title: string;
  settings: PresentationSettings;
  slides: Slide[];
  activeSlideId: string | null;
  selectedElementId: string | null;
  clipboard: SlideElement[] | null;
}

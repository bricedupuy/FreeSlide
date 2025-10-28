import { ColorReference, ColorPalette } from '../types';
import { stringToRgba } from './colorUtils';

export const resolveColor = (colorRef: ColorReference, palette: ColorPalette): string => {
  if (colorRef.type === 'palette') {
    const baseColor = palette[colorRef.key] || '#FF00FF'; // Return a fallback color if key is invalid
    const { r, g, b } = stringToRgba(baseColor);
    return `rgba(${r}, ${g}, ${b}, ${colorRef.a})`;
  }
  // It's a SolidColor object
  const { r, g, b, a } = colorRef;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};

export const stringToRgba = (color: string): { r: number, g: number, b: number, a: number } => {
  // Return a default for empty or invalid strings to prevent canvas errors
  if (!color || typeof color !== 'string') {
    return { r: 0, g: 0, b: 0, a: 0 };
  }
  
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { r: 0, g: 0, b: 0, a: 1 };
  
  // Set a transparent background
  ctx.clearRect(0, 0, 1, 1);
  
  try {
    ctx.fillStyle = color;
  } catch (e) {
    // If the color is invalid, default to transparent black
    ctx.fillStyle = 'rgba(0,0,0,0)';
  }
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  return { r, g, b, a: a / 255 };
};

export const rgbaToString = (rgba: { r: number, g: number, b: number, a: number }): string => {
  return `rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, ${rgba.a})`;
};


export const rgbToHex = (r: number, g: number, b: number): string => {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(x).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
};

export const applyOpacityToColor = (color: string, opacity: number): string => {
  const { r, g, b, a } = stringToRgba(color);
  const finalAlpha = a * opacity;
  return `rgba(${r}, ${g}, ${b}, ${finalAlpha})`;
};

export const toOpaqueHex = (color: string): string => {
  const { r, g, b } = stringToRgba(color);
  return rgbToHex(r, g, b);
};

export const rgbToHsl = (r: number, g: number, b: number): { h: number, s: number, l: number } => {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
};

export const hslToRgb = (h: number, s: number, l: number): { r: number, g: number, b: number } => {
  s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;

  if (0 <= h && h < 60) { [r, g, b] = [c, x, 0]; }
  else if (60 <= h && h < 120) { [r, g, b] = [x, c, 0]; }
  else if (120 <= h && h < 180) { [r, g, b] = [0, c, x]; }
  else if (180 <= h && h < 240) { [r, g, b] = [0, x, c]; }
  else if (240 <= h && h < 300) { [r, g, b] = [x, 0, c]; }
  else if (300 <= h && h < 360) { [r, g, b] = [c, 0, x]; }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
};

/** Formatiert sRGB-Kanäle im Bereich 0–255 als Hex-Farbe. */
export function rgbToHex(rgb: number[]): string {
  return '#' + rgb.map(value => Math.round(value).toString(16).padStart(2, '0')).join('');
}

/**
 * Konvertiert opake Hex- oder numerische OKLCH-Farben aus der CSS-Palette nach sRGB.
 * Die Palette bleibt im sRGB-Gamut, damit native Android-Farben und Kontraste übereinstimmen.
 */
export function cssColorToHex(color: string): string {
  const value = color.trim();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
  if (hex) {
    const digits = hex[1].toLowerCase();
    return `#${digits.length === 3 ? [...digits].map(digit => digit + digit).join('') : digits}`;
  }

  const match = /^oklch\(\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+))(%?)\s+([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s+([+-]?(?:\d+(?:\.\d*)?|\.\d+))(?:deg)?\s*\)$/i.exec(value);
  if (!match) throw new Error(`Unsupported opaque CSS color: ${color}`);

  const lightness = Number(match[1]) / (match[2] ? 100 : 1);
  const chroma = Number(match[3]);
  const hue = Number(match[4]) * Math.PI / 180;
  if (![lightness, chroma, hue].every(Number.isFinite) || lightness < 0 || lightness > 1 || chroma < 0) {
    throw new RangeError(`Invalid OKLCH color: ${color}`);
  }

  // OKLCH → Oklab → lineares sRGB.
  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];

  // Rundung der OKLCH-Token kann Kanäle minimal über die sRGB-Grenze verschieben.
  const tolerance = 0.00001;
  if (linear.some(channel => !Number.isFinite(channel) || channel < -tolerance || channel > 1 + tolerance)) {
    throw new RangeError(`CSS color is outside the sRGB gamut: ${color}`);
  }
  const rgb = linear.map(channel => {
    const clamped = Math.max(0, Math.min(1, channel));
    const encoded = clamped <= 0.0031308
      ? 12.92 * clamped
      : 1.055 * clamped ** (1 / 2.4) - 0.055;
    return encoded * 255;
  });
  return rgbToHex(rgb);
}

export interface RGBA {
  r: number;
  g: number;
  b: number;
  a: number;
}

export function parseColor(cssColor: string): RGBA | null {
  const match = cssColor.match(
    /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/,
  );
  if (!match) return null;
  return {
    r: Number(match[1]),
    g: Number(match[2]),
    b: Number(match[3]),
    a: match[4] !== undefined ? Number(match[4]) : 1,
  };
}

export function blendOver(fg: RGBA, bg: RGBA): RGBA {
  const alpha = fg.a;
  return {
    r: Math.round(fg.r * alpha + bg.r * (1 - alpha)),
    g: Math.round(fg.g * alpha + bg.g * (1 - alpha)),
    b: Math.round(fg.b * alpha + bg.b * (1 - alpha)),
    a: 1,
  };
}

export function getEffectiveBackgroundColor(el: Element | null): RGBA {
  const layers: RGBA[] = [];
  let current: Node | null = el;

  while (current && current instanceof Element) {
    const bgStr = window.getComputedStyle(current).backgroundColor;
    const parsed = parseColor(bgStr);
    if (parsed && parsed.a > 0) {
      layers.unshift(parsed);
      if (parsed.a === 1) break;
    }
    current =
      current.parentElement ||
      (current.getRootNode() instanceof ShadowRoot
        ? (current.getRootNode() as ShadowRoot).host
        : null);
  }

  // Default canvas base is white
  return layers.reduce<RGBA>((acc, layer) => blendOver(layer, acc), {
    r: 255,
    g: 255,
    b: 255,
    a: 1,
  });
}

function channelLuminance(channel8Bit: number): number {
  const sRGB = channel8Bit / 255;
  return sRGB <= 0.03928 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance({ r, g, b }: RGBA): number {
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

export function getContrastRatio(fg: RGBA, bg: RGBA): number {
  const compositedFg = fg.a < 1 ? blendOver(fg, bg) : fg;
  const l1 = getRelativeLuminance(compositedFg);
  const l2 = getRelativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getHexContrastRatio(foreground: string, background: string) {
  function parseHex(hex: string): RGBA {
    const value = Number.parseInt(hex.slice(1), 16);
    return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255, a: 1 };
  }

  return getContrastRatio(parseHex(foreground), parseHex(background));
}

export function evaluateElementContrast(
  el: Element | null,
  pseudoElement?: string,
): number {
  if (!el) return 1;
  const style = window.getComputedStyle(el, pseudoElement);
  const fg = parseColor(style.color) ?? { r: 0, g: 0, b: 0, a: 1 };
  const bg = getEffectiveBackgroundColor(el);
  return getContrastRatio(fg, bg);
}

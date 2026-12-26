import type { MtColorFormat } from "./ColorPicker.types";

export interface MtRgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface MtHsv {
  h: number;
  s: number;
  v: number;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const HEX_PATTERN = /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;

const FUNCTION_PATTERN = /^(rgba?|hsla?)\((.+)\)$/i;

const TOKEN_PATTERN = /^([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(%|deg|grad|rad|turn)?$/i;

const DEGREES_PER_UNIT: Record<string, number> = {
  deg: 1,
  grad: 0.9,
  rad: 180 / Math.PI,
  turn: 360,
};

const HUE_UNITS = ["", ...Object.keys(DEGREES_PER_UNIT)];

const parseHex = (value: string): MtRgba | null => {
  const match = HEX_PATTERN.exec(value);

  if (!match) return null;

  let digits = match[1]!;

  if (digits.length <= 4) {
    digits = [...digits].map((digit) => digit + digit).join("");
  }

  const channel = (index: number) =>
    Number.parseInt(digits.slice(index, index + 2), 16);

  return {
    r: channel(0),
    g: channel(2),
    b: channel(4),
    a: digits.length === 8 ? channel(6) / 255 : 1,
  };
};

interface ColorToken {
  number: number;
  unit: string;
}

const parseToken = (
  value: string | undefined,
  units: string[],
): ColorToken | null => {
  const match = TOKEN_PATTERN.exec(value ?? "");
  const unit = match?.[2]?.toLowerCase() ?? "";

  if (!match || !units.includes(unit)) return null;

  return { number: Number(match[1]), unit };
};

const splitArguments = (value: string): string[] | null => {
  if (value.includes(",")) {
    const parts = value.split(",").map((part) => part.trim());

    return parts.length === 3 || parts.length === 4 ? parts : null;
  }

  const [channels = "", ...alpha] = value.split("/");
  const parts = channels.trim().split(/\s+/);

  if (parts.length !== 3 || alpha.length > 1) return null;

  return [...parts, ...alpha.map((part) => part.trim())];
};

const parseAlpha = (value: string | undefined) => {
  if (value === undefined) return 1;

  const token = parseToken(value, ["", "%"]);

  if (!token) return null;

  return clamp(token.unit === "%" ? token.number / 100 : token.number, 0, 1);
};

const parseFunction = (value: string): MtRgba | null => {
  const match = FUNCTION_PATTERN.exec(value);
  const parts = match && splitArguments(match[2]!);

  if (!parts) return null;

  const isHsl = match[1]!.toLowerCase().startsWith("hsl");
  const first = parseToken(parts[0], isHsl ? HUE_UNITS : ["", "%"]);
  const second = parseToken(parts[1], ["", "%"]);
  const third = parseToken(parts[2], ["", "%"]);
  const a = parseAlpha(parts[3]);

  if (!first || !second || !third || a === null) return null;

  if (isHsl) {
    const hue = first.number * (DEGREES_PER_UNIT[first.unit] ?? 1);

    return { ...hslToRgb(hue, second.number, third.number), a };
  }

  const toChannel = ({ number, unit }: ColorToken) =>
    clamp(unit === "%" ? (number / 100) * 255 : number, 0, 255);

  return { r: toChannel(first), g: toChannel(second), b: toChannel(third), a };
};

const parseNamedColor = (value: string): MtRgba | null => {
  if (typeof document === "undefined") return null;

  const context = document.createElement("canvas").getContext("2d");

  if (!context) return null;

  const sentinel = "#010203";

  context.fillStyle = sentinel;
  context.fillStyle = value;

  const resolved = context.fillStyle;

  if (resolved === sentinel && value.toLowerCase() !== sentinel) return null;

  return parseHex(resolved) ?? parseFunction(resolved);
};

export function parseColor(value: string | null | undefined): MtRgba | null {
  const trimmed = value?.trim();

  if (!trimmed) return null;

  return (
    parseHex(trimmed) ?? parseFunction(trimmed) ?? parseNamedColor(trimmed)
  );
}

export function hslToRgb(h: number, s: number, l: number) {
  const saturation = clamp(s, 0, 100) / 100;
  const lightness = clamp(l, 0, 100) / 100;
  const chroma = saturation * Math.min(lightness, 1 - lightness);
  const hue = ((h % 360) + 360) % 360;

  const channel = (offset: number) => {
    const k = (offset + hue / 30) % 12;
    const value = lightness - chroma * Math.max(-1, Math.min(k - 3, 9 - k, 1));

    return value * 255;
  };

  return { r: channel(0), g: channel(8), b: channel(4) };
}

export function hsvToRgb({ h, s, v }: MtHsv) {
  const saturation = s / 100;
  const brightness = v / 100;

  const channel = (offset: number) => {
    const k = (offset + h / 60) % 6;
    const value =
      brightness - brightness * saturation * Math.max(0, Math.min(k, 4 - k, 1));

    return value * 255;
  };

  return { r: channel(5), g: channel(3), b: channel(1) };
}

export function rgbToHsv({ r, g, b }: MtRgba): MtHsv {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const delta = max - Math.min(red, green, blue);

  let hue = 0;

  if (delta !== 0 && max === red) hue = ((green - blue) / delta) % 6;
  else if (delta !== 0 && max === green) hue = (blue - red) / delta + 2;
  else if (delta !== 0) hue = (red - green) / delta + 4;

  hue *= 60;

  if (hue < 0) hue += 360;

  return {
    h: hue,
    s: max === 0 ? 0 : (delta / max) * 100,
    v: max * 100,
  };
}

const toHexPair = (value: number) =>
  Math.round(clamp(value, 0, 255))
    .toString(16)
    .padStart(2, "0");

const roundTo = (value: number, digits: number) =>
  Math.round(value * 10 ** digits) / 10 ** digits;

const rgbToHsl = ({ r, g, b }: MtRgba) => {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const lightness = (max + min) / 2;
  const delta = max - min;
  const saturation =
    delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
  const { h } = rgbToHsv({ r, g, b, a: 1 });

  return { h, s: saturation * 100, l: lightness * 100 };
};

export function formatColor(
  color: MtRgba,
  format: MtColorFormat,
  withAlpha: boolean,
): string {
  const alpha = withAlpha ? roundTo(color.a, 2) : 1;
  const hasAlpha = alpha < 1;

  if (format === "rgb") {
    const channels = [color.r, color.g, color.b].map(Math.round).join(", ");

    return hasAlpha ? `rgba(${channels}, ${alpha})` : `rgb(${channels})`;
  }

  if (format === "hsl") {
    const { h, s, l } = rgbToHsl(color);
    const channels = `${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%`;

    return hasAlpha ? `hsla(${channels}, ${alpha})` : `hsl(${channels})`;
  }

  const hex = `#${toHexPair(color.r)}${toHexPair(color.g)}${toHexPair(color.b)}`;
  const alphaPair = withAlpha ? toHexPair(color.a * 255) : "ff";

  return alphaPair === "ff" ? hex : `${hex}${alphaPair}`;
}

export function isSameColor(a: MtRgba, b: MtRgba): boolean {
  return (
    Math.round(a.r) === Math.round(b.r) &&
    Math.round(a.g) === Math.round(b.g) &&
    Math.round(a.b) === Math.round(b.b) &&
    roundTo(a.a, 2) === roundTo(b.a, 2)
  );
}

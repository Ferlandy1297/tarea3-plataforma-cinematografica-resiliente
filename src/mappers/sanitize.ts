export function sanitizeText(value: unknown, fallback: string): string {
  if (typeof value !== "string") {
    return fallback;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length > 0 ? trimmedValue : fallback;
}

export function sanitizeNumber(value: unknown, fallback: number): number {
  const numericValue = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
}

export function sanitizePositiveId(value: unknown, fallback: number): number {
  const numericValue = Math.trunc(sanitizeNumber(value, fallback));
  return numericValue > 0 ? numericValue : fallback;
}

export function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const numericValue = sanitizeNumber(value, fallback);

  if (numericValue < min) {
    return min;
  }

  if (numericValue > max) {
    return max;
  }

  return numericValue;
}

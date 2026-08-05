export function delay(ms: number): Promise<void> {
  return new Promise((resolve: () => void) => {
    window.setTimeout(resolve, ms);
  });
}

export function randomDelay(min = 700, max = 1000): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function shouldFail(probability: number): boolean {
  return Math.random() < probability;
}

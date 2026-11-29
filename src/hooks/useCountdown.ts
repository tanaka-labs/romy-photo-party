/** Abortable sleep used by the capture sequence. */
export function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('aborted', 'AbortError'));
    const t = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(t);
      reject(new DOMException('aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/** Runs an n-second countdown, calling onTick(remaining) each second (n … 1). */
export async function runCountdown(seconds: number, onTick: (n: number) => void, signal: AbortSignal, tickMs = 1000) {
  for (let n = seconds; n >= 1; n--) {
    onTick(n);
    await sleep(tickMs, signal);
  }
}

export const isAbort = (e: unknown) => (e as DOMException)?.name === 'AbortError';

/** Browser capability helpers shared by the inline (hero) and journey robot stages. */

export function isLowPower() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) ||
    (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 2) ||
    nav.connection?.saveData === true
  );
}

/** Resolves to the model URL if the GLB exists, otherwise undefined (procedural robot is used). */
export async function checkModel(url: string): Promise<string | undefined> {
  try {
    const r = await fetch(url, { method: "HEAD" });
    const type = r.headers.get("content-type") ?? "";
    return r.ok && !type.includes("text/html") ? url : undefined;
  } catch {
    return undefined;
  }
}

/** Runs `cb` once the browser is idle (never blocks first paint). Returns a cancel function. */
export function whenIdle(cb: () => void, timeout = 1200) {
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(cb, { timeout });
    return () => w.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(cb, 300);
  return () => clearTimeout(id);
}

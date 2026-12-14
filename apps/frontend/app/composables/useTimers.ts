/**
 * Timeouts and intervals that are cleared automatically when the calling
 * component unmounts. Used by the demo simulation and auto-advancing screens.
 */
export function useTimers() {
  const timeouts = new Set<ReturnType<typeof setTimeout>>();
  const intervals = new Set<ReturnType<typeof setInterval>>();

  function after(ms: number, callback: () => void) {
    const id = setTimeout(() => {
      timeouts.delete(id);
      callback();
    }, ms);
    timeouts.add(id);
  }

  function every(ms: number, callback: () => void) {
    const id = setInterval(callback, ms);
    intervals.add(id);
    return () => {
      clearInterval(id);
      intervals.delete(id);
    };
  }

  function clearAll() {
    timeouts.forEach(clearTimeout);
    intervals.forEach(clearInterval);
    timeouts.clear();
    intervals.clear();
  }

  if (getCurrentScope()) onScopeDispose(clearAll);

  return { after, every, clearAll };
}

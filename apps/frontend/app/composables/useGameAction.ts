/**
 * Runs a game request with a pending flag and a user-facing error message,
 * so buttons can show a spinner and pages can show what went wrong.
 */
export function useGameAction() {
  const pending = ref(false);
  const error = ref<string | null>(null);

  async function run<T>(action: () => Promise<T>): Promise<T | undefined> {
    if (pending.value) return undefined;
    pending.value = true;
    error.value = null;
    try {
      return await action();
    } catch (caught) {
      error.value = describeGameError(caught);
      return undefined;
    } finally {
      pending.value = false;
    }
  }

  return { run, pending: readonly(pending), error };
}

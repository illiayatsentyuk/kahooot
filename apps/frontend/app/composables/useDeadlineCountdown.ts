const TICK_MS = 250;

/**
 * Whole seconds left until a server deadline. `clockOffset` is server time
 * minus local time, so the countdown matches the server even if the device
 * clock is off.
 */
export function useDeadlineCountdown(
  deadline: MaybeRefOrGetter<number | null>,
  clockOffset: MaybeRefOrGetter<number>,
) {
  const now = ref(Date.now());
  let intervalId: ReturnType<typeof setInterval> | undefined;

  onMounted(() => {
    intervalId = setInterval(() => (now.value = Date.now()), TICK_MS);
  });
  onBeforeUnmount(() => clearInterval(intervalId));

  return computed(() => {
    const target = toValue(deadline);
    if (!target) return 0;
    const serverNow = now.value + toValue(clockOffset);
    return Math.max(0, Math.ceil((target - serverNow) / 1000));
  });
}

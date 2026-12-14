/**
 * Restores the host session after a reload and keeps host screens in step with
 * the game phase, e.g. after the browser back button.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const host = useHostGame();
  if (!host.view.value) await host.resume();

  const expected = HOST_PHASE_ROUTES[host.phase.value];
  if (to.path !== expected) return navigateTo(expected, { replace: true });
});

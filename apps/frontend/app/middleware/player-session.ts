/**
 * Restores the player session after a reload and keeps player screens in step
 * with the game phase, e.g. after the browser back button.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const player = usePlayerGame();
  if (!player.view.value) await player.resume();

  const expected = PLAYER_PHASE_ROUTES[player.phase.value];
  if (to.path !== expected) return navigateTo(expected, { replace: true });
});

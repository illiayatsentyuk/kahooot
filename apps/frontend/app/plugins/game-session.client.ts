import { getGameSocket } from "~/services/realtime/game-socket";
import type { HostView, PlayerView } from "~/types/realtime";

/** Host screens that follow the game phase; the editor and preview do not. */
const HOST_GAME_ROUTES = new Set(Object.values(HOST_PHASE_ROUTES).slice(1));
/** Player screens that follow the game phase; the join form does not. */
const PLAYER_GAME_ROUTES = new Set(Object.values(PLAYER_PHASE_ROUTES).slice(1));

/**
 * Wires server pushes into the host and player state, restores sessions after
 * a reconnect and moves the open screen along when the game phase changes.
 */
export default defineNuxtPlugin(() => {
  const host = useHostGame();
  const player = usePlayerGame();
  const router = useRouter();
  const socket = getGameSocket();

  socket.on("host:state", (view: HostView) => host.applyView(view));
  socket.on("player:state", (view: PlayerView) => player.applyView(view));

  socket.on("player:kicked", () => {
    player.reset();
    void navigateTo({ path: "/", query: { reason: "kicked" } });
  });

  socket.on("room:closed", () => {
    const path = router.currentRoute.value.path;
    if (HOST_GAME_ROUTES.has(path)) {
      host.reset();
      void navigateTo("/host/create");
    } else if (PLAYER_GAME_ROUTES.has(path)) {
      player.reset();
      void navigateTo({ path: "/", query: { reason: "closed" } });
    }
  });

  // socket.io gives the reconnected client a new socket; re-authenticate it.
  socket.io.on("reconnect", () => {
    if (host.state.value.credentials) void host.resume();
    if (player.state.value.credentials) void player.resume();
  });

  watch(host.phase, (phase) => {
    // Leaving a game (kick, room closed) navigates explicitly with a reason.
    if (phase === "idle") return;
    const path = router.currentRoute.value.path;
    const expected = HOST_PHASE_ROUTES[phase];
    if (HOST_GAME_ROUTES.has(path) && path !== expected) void navigateTo(expected);
  });

  watch(player.phase, (phase) => {
    // Leaving a game (kick, room closed) navigates explicitly with a reason.
    if (phase === "idle") return;
    const path = router.currentRoute.value.path;
    const expected = PLAYER_PHASE_ROUTES[phase];
    if (PLAYER_GAME_ROUTES.has(path) && path !== expected) void navigateTo(expected);
  });
});

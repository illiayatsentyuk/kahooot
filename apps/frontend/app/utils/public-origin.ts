const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/**
 * Origin other devices can open. When the page itself was opened through
 * localhost, swap in the machine's LAN address (dev only, from `lanHost`).
 */
export function getPublicOrigin(): string {
  if (!import.meta.client) return "";
  const { protocol, hostname, port, origin } = window.location;
  const { lanHost } = useRuntimeConfig().public;
  if (!lanHost || !LOOPBACK_HOSTS.has(hostname)) return origin;
  return `${protocol}//${lanHost}${port ? `:${port}` : ""}`;
}

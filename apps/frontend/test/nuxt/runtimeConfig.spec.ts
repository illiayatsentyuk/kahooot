import { describe, expect, it } from "vitest";

describe("Nuxt runtime", () => {
  it("exposes public runtime config", () => {
    const config = useRuntimeConfig();

    expect(config.public).toBeDefined();
    expect(config.public.apiBaseUrl).toEqual(expect.any(String));
    expect(config.public.authRefreshPath).toEqual(expect.any(String));
  });
});

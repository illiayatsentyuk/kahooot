import axios from "axios";

export function createApiClient(baseURL: string) {
  const instance = axios.create({
    baseURL,
    headers: {
      "Content-Type": "application/json",
    },
    withCredentials: true,
  });

  let refreshPromise: Promise<void> | null = null;

  instance.interceptors.response.use(
    (res) => res,
    async (error) => {
      const originalRequest = error.config;

      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        if (!refreshPromise) {
          refreshPromise = instance
            .post("/auth/refresh")
            .then(() => undefined)
            .catch((err) => {
              throw err;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        await refreshPromise;
        return instance(originalRequest);
      }

      return Promise.reject(error);
    },
  );

  return instance;
}

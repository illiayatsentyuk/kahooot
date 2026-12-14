import type { AxiosResponse } from "axios";

export type ApiClientResponseData<T> = {
  success: boolean;
  data: T;
};

export type ApiClientResponse<T> = AxiosResponse<ApiClientResponseData<T>>;

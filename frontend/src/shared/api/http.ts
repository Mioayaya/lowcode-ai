import axios from "axios";
import type { Method } from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

type RequestMethodType = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface IApiResponseType<T> {
  code: string;
  message: string;
  data?: T;
  requestId?: string;
}

export class ApiError extends Error {
  code: string;
  status: number;
  requestId?: string;

  constructor(message: string, code: string, status: number, requestId?: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.requestId = requestId;
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
  validateStatus: () => true,
});

export const requestJson = async <T>(
  path: string,
  options: {
    method?: RequestMethodType;
    body?: unknown;
    token?: string | null;
  } = {},
): Promise<T> => {
  const response = await apiClient.request<IApiResponseType<T>>({
    url: path,
    method: (options.method ?? "GET") as Method,
    data: options.body,
    headers: {
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
  });

  const payload = response.data;

  if (response.status < 200 || response.status >= 300 || payload.code !== "OK") {
    throw new ApiError(
      payload.message || "Request failed",
      payload.code || "REQUEST_FAILED",
      response.status,
      payload.requestId,
    );
  }

  return payload.data as T;
};

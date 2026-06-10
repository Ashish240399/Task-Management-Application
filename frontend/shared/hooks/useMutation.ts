"use client";

import axios, { type AxiosRequestConfig, type Method } from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { appConfig } from "../config/appConfig";

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
type MethodsWithBody = "POST" | "PUT" | "PATCH";
type MethodsWithoutBody = "GET" | "DELETE";

type UseMutationOptions = {
  isProtected?: boolean;
  headers?: Record<string, string>;
};

type MutationResult<TData, TBody, M extends HttpMethod> = {
  mutate: M extends MethodsWithBody
    ? (body?: TBody) => Promise<TData | null>
    : () => Promise<TData | null>;
  data: TData | null;
  error: unknown;
  loading: boolean;
  reset: () => void;
};

const METHODS_WITH_BODY: MethodsWithBody[] = ["POST", "PUT", "PATCH"];

function useMutation<TData>(
  path: string,
  method: MethodsWithoutBody,
  options?: UseMutationOptions,
): MutationResult<TData, never, typeof method>;

function useMutation<TData, TBody>(
  path: string,
  method: MethodsWithBody,
  options?: UseMutationOptions,
): MutationResult<TData, TBody, typeof method>;

function useMutation<TData, TBody = unknown>(
  path: string,
  method: HttpMethod,
  options?: UseMutationOptions,
): MutationResult<TData, TBody, HttpMethod> {
  const isProtected = options?.isProtected ?? true;
  const [data, setData] = useState<TData | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => abortControllerRef.current?.abort();
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  const mutate = useCallback(
    async (body?: TBody): Promise<TData | null> => {
      abortControllerRef.current?.abort();

      const controller = new AbortController();
      abortControllerRef.current = controller;

      const token = isProtected ? localStorage.getItem("token") : null;

      setLoading(true);
      setError(null);

      const config: AxiosRequestConfig = {
        method: method as Method,
        url: `${appConfig.baseUrl}${path}`,
        signal: controller.signal,
        headers: {
          ...(isProtected && token
            ? { Authorization: `Bearer ${token}` }
            : {}),
          ...options?.headers,
        },
        ...(METHODS_WITH_BODY.includes(method as MethodsWithBody) &&
        body !== undefined
          ? { data: body }
          : {}),
      };

      try {
        const res = await axios.request<TData>(config);

        if (controller.signal.aborted) return null;

        setData(res.data);
        return res.data;
      } catch (err) {
        if (controller.signal.aborted) return null;

        setError(err);
        return null;
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    },
    [path, method, isProtected, options],
  );

  return { mutate, data, error, loading, reset };
}

export default useMutation;
export type { HttpMethod, UseMutationOptions };

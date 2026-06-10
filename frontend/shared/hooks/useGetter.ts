"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { appConfig } from "../config/appConfig";

type UseGetterOptions = {
  headers?: Record<string, string>;
};

const useGetter = <T>(
  path: string,
  isProtected = true,
  options?: UseGetterOptions,
) => {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const token = isProtected ? localStorage.getItem("token") : null;

    setLoading(true);
    setError(null);
    setData(null);

    axios
      .get<T>(`${appConfig.baseUrl}${path}`, {
        signal: controller.signal,
        headers: {
          ...(isProtected && token
            ? { Authorization: `Bearer ${token}` }
            : {}),
          ...options?.headers,
        },
      })
      .then((res) => setData(res.data))
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [path, isProtected, options]);

  return { data, error, loading };
};

export default useGetter;

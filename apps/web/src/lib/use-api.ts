'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from './api';

/** Small GET hook with loading, error and reload. Pass null to skip. */
export function useApi<T>(path: string | null, headers?: Record<string, string>) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<ApiError>();
  const [loading, setLoading] = useState(path !== null);
  const [version, setVersion] = useState(0);
  const headerKey = JSON.stringify(headers ?? {});

  useEffect(() => {
    if (path === null) return;
    let live = true;
    setLoading(true);
    setError(undefined);
    api<T>(path, { headers: JSON.parse(headerKey) })
      .then((d) => live && setData(d))
      .catch((e: ApiError) => live && setError(e))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [path, headerKey, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, loading, reload, setData };
}

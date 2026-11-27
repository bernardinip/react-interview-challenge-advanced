import { useEffect, useState } from "react";

export type FetchHookReturn<TData, TError = Error> = [
  TData | undefined,
  boolean,
  TError | undefined
];

export function useFetch<TData, TParams = unknown, TError = Error>(
  callback: (params: TParams) => Promise<TData>,
  params: TParams
): FetchHookReturn<TData, TError>;

export function useFetch<TData, TError = Error>(
  callback: () => Promise<TData>
): FetchHookReturn<TData, TError>;

export function useFetch<TData, TParams = unknown, TError = Error>(
  callback: (params?: TParams) => Promise<TData>,
  params?: TParams
): FetchHookReturn<TData, TError> {
  const [data, setData] = useState<TData>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<TError>();

  // TODO 1
  useEffect(() => {
    let ignore = false;

    const fetchData = async () => {
      setData(undefined);
      setError(undefined);
      setLoading(true);

      try {
        const result = await callback(params);
        if (!ignore) setData(result);
      } catch (err) {
        const normalized = err instanceof Error ? err : new Error(String(err));
        if (!ignore) setError(normalized as TError);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchData();

    return () => {
      ignore = true;
    };
  }, [callback, params]);
  return [data, loading, error];
}

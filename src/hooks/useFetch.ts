import { useState } from "react";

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

  // TODO 1. implement data fetching and loading logic

  return [data, loading, error];
}

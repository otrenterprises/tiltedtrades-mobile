import { useRef, useLayoutEffect, useCallback } from "react";

/**
 * Creates a memoized callback that retains a stable reference, even when the
 * original callback function changes. This is useful for optimizing child
 * components that rely on callback props, preventing unnecessary re-renders.
 *
 * The returned callback is guaranteed to have a stable identity across re-renders.
 * When the callback is invoked, it will always execute the most recent version
 * of the function passed to the hook.
 *
 * @template T The type of the callback function.
 * @param {T} callback The callback function to memoize.
 * @returns {T} A memoized version of the callback with a stable reference.
 */
export function useMemoizedCallback<T extends (...args: any[]) => any>(callback: T): T {
  const callbackRef = useRef<T>(callback);

  useLayoutEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const memoizedCallback = useCallback((...args: Parameters<T>): ReturnType<T> => {
    return callbackRef.current(...args);
  }, []);

  return memoizedCallback as T;
}

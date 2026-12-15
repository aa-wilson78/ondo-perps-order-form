import { useRef } from 'react';

/** Keeps the last non-empty value so content can animate out instead of vanishing first. */
export function useLatched<T>(value: T | undefined | null): T | undefined {
  const last = useRef<T | undefined>(undefined);
  if (value !== undefined && value !== null) last.current = value;
  return last.current;
}

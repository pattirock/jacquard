import { useId as useReactId } from "react";

/**
 * Stable id that is the same on the server and on the client (React `useId`), unless the
 * consumer passes their own. Parts derive related ids from it (`${id}-trigger`, `${id}-content`)
 * so ARIA references (`aria-controls`, `aria-labelledby`) always point at real elements.
 */
export function useId(override?: string): string {
  const generated = useReactId();
  return override ?? generated;
}

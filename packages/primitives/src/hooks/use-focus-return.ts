import { useEffect, useRef, type RefObject } from "react";

export interface UseFocusReturnOptions {
  /** Whether the layer is open. Default: true. */
  enabled?: boolean;
  /**
   * Called just before focus goes back. Call `event.preventDefault()` to handle focus yourself
   * (for example to focus a different element).
   */
  onReturnFocus?: (event: Event) => void;
}

/**
 * Gives focus back to the element that had it before a layer opened (dialog, menu, popup).
 *
 * - The element is remembered while rendering, on the render where `enabled` becomes true.
 *   An effect would be too late: `autoFocus` and focus moves into the layer happen before
 *   effects run and would hide the original element. The capture is idempotent, so Strict Mode
 *   double renders are harmless, and it is skipped on the server.
 * - Focus returns when `enabled` becomes false or the layer unmounts, but only if focus is still
 *   inside the layer or was lost to `<body>`. If the user moved focus to something else (clicking
 *   another control), it is not taken back.
 * - Nothing happens if the original element left the document.
 */
export function useFocusReturn(
  layerRef: RefObject<HTMLElement | null>,
  { enabled = true, onReturnFocus }: UseFocusReturnOptions = {},
) {
  const remembered = useRef<{ captured: boolean; element: HTMLElement | null }>({
    captured: false,
    element: null,
  });
  const latest = useRef(onReturnFocus);
  useEffect(() => {
    latest.current = onReturnFocus;
  });

  if (enabled && !remembered.current.captured && typeof document !== "undefined") {
    const active = document.activeElement;
    remembered.current = {
      captured: true,
      element: active instanceof HTMLElement && active !== document.body ? active : null,
    };
  }

  useEffect(() => {
    if (!enabled) return;
    const layer = layerRef.current;
    return () => {
      const { element } = remembered.current;
      remembered.current = { captured: false, element: null };
      if (!element || !element.isConnected) return;

      const active = document.activeElement;
      const focusIsLost = !active || active === document.body;
      if (!focusIsLost && !layer?.contains(active)) return;

      const event = new Event("focusreturn", { cancelable: true });
      latest.current?.(event);
      if (!event.defaultPrevented) element.focus();
    };
  }, [enabled, layerRef]);
}
